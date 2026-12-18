import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { getPayPalOrder, paypalConfigured, paypalThreeDSecureFailed } from '@/lib/paypal';
import { finalizePaidOrder } from '@/lib/order-finalize';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { holdApprovedOrder } from '@/lib/payment-review-server';

/**
 * POST /api/paypal/capture-order — the buyer approved the payment in PayPal.
 *
 * ⛔ Payment review (owner, 2026-12-17): this route NO LONGER CHARGES anyone.
 * Every checkout PayPal order is AUTHORIZE-intent; this route turns the
 * approval into an authorization (a hold), takes the pieces off sale for the
 * order and answers `pendingReview: true`. The owner captures it from the
 * order page (`/api/admin/orders/[id]/payment-review`), or it is released.
 * The URL keeps its old name so every pay button (checkout, Buy links, Meta
 * checkout, invoice pay links) keeps working unchanged.
 *
 * Answers:
 *   200 { success, pendingReview, orderId, orderNumber }      held (or already held / paid)
 *   402 { code: 'card_declined' }                              nothing held, try again
 *   409 { code: 'item_taken' }                                 another buyer's hold won; this hold released
 *   409 { code: 'payment_mismatch' }                           released, never charged
 *   502 { paymentStatusUnknown }                               do not pay again
 */
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`capture-order:${ip}`, 30, 3600))) {
    return NextResponse.json({ error: 'Too many requests. Please try again in a bit.', code: 'too_many_attempts' }, { status: 429 });
  }
  if (!paypalConfigured()) {
    return NextResponse.json({ error: 'PayPal is not configured.' }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const paypalOrderId = body && typeof body.paypalOrderId === 'string' ? body.paypalOrderId : null;
  if (!paypalOrderId) {
    return NextResponse.json({ error: 'Missing paypalOrderId' }, { status: 400 });
  }

  const service = createServiceClient();
  const { data: order, error: orderError } = await service
    .from('orders')
    .select('id, order_number, total, payment_status')
    .eq('paypal_order_id', paypalOrderId)
    .maybeSingle();
  if (orderError || !order) {
    return NextResponse.json({ error: 'Order not found for this payment.' }, { status: 404 });
  }

  if (order.payment_status === 'paid') {
    await finalizePaidOrder(service, order.id);
    return NextResponse.json({ success: true, orderId: order.id, orderNumber: order.order_number, alreadyPaid: true });
  }
  if (order.payment_status === 'authorized') {
    return NextResponse.json({ success: true, pendingReview: true, orderId: order.id, orderNumber: order.order_number });
  }
  if (order.payment_status === 'partially_refunded' || order.payment_status === 'refunded' || order.payment_status === 'voided') {
    return NextResponse.json({ error: 'This order is closed.' }, { status: 409 });
  }

  const declined = () =>
    NextResponse.json({ error: 'Your payment was declined.', code: 'card_declined', orderId: order.id }, { status: 402 });

  // Card form / Google Pay: a 3-D Secure check that ran and FAILED is a decline
  // before anything is held (2026-10-28 rule, unchanged). A failed lookup does
  // not block; the risk score still shows what PayPal reported.
  const paymentMethod = body && typeof body.paymentMethod === 'string' ? body.paymentMethod : null;
  if (paymentMethod === 'card' || paymentMethod === 'google_pay') {
    try {
      if (paypalThreeDSecureFailed(await getPayPalOrder(paypalOrderId))) {
        console.error('PayPal authorize issue:', JSON.stringify({ order: order.order_number, issues: ['3DS_FAILED'], paymentMethod }));
        return declined();
      }
    } catch (lookupError) {
      console.error('PayPal 3-D Secure lookup error:', lookupError);
    }
  }

  const outcome = await holdApprovedOrder(service, { paypalOrderId, order });
  switch (outcome.kind) {
    case 'held':
      return NextResponse.json({
        success: true,
        pendingReview: !outcome.autoCaptured,
        orderId: outcome.orderId,
        orderNumber: outcome.orderNumber,
      });
    case 'already':
      return NextResponse.json({
        success: true,
        pendingReview: !outcome.paid,
        orderId: outcome.orderId,
        orderNumber: outcome.orderNumber,
      });
    case 'declined':
      return declined();
    case 'conflict':
      return NextResponse.json(
        { error: 'Another buyer just reserved this piece. You were not charged.', code: 'item_taken', itemTaken: true, orderId: order.id },
        { status: 409 },
      );
    case 'mismatch':
      return NextResponse.json(
        { error: 'The payment did not match the order, so it was released. You were not charged.', code: 'payment_mismatch', orderId: order.id },
        { status: 409 },
      );
    case 'unknown':
      return NextResponse.json(
        { error: 'PayPal did not confirm the payment status. Do not submit it again until it is reviewed.', paymentStatusUnknown: true, orderId: order.id },
        { status: 502 },
      );
    default:
      return NextResponse.json({ error: outcome.message, orderId: order.id }, { status: 502 });
  }
}
