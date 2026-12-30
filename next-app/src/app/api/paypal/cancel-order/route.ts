import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

// Called when the buyer abandons the PayPal window (closes it / clicks cancel)
// before approving payment. The order row was already created by create-order
// (as unpaid/pending/open, no product reservation), so without this it lingers
// in the admin as if it were a live, actionable sale. We soft-cancel it here.
//
// This is intentionally NON-destructive and fully reversible: we only flip the
// order/fulfillment status to 'cancelled' and never touch payment_status. If a
// real payment somehow lands afterwards (delayed capture / webhook race), the
// capture RPC still marks it paid and flips order_status back to 'completed',
// so a genuinely-paid order can never be lost by a cancel signal.
export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`cancel-order:${ip}`, 60, 3600))) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const orderId = body && typeof body.orderId === 'string' && body.orderId ? body.orderId : null;
  if (!orderId) {
    return NextResponse.json({ error: 'Missing orderId' }, { status: 400 });
  }

  let service;
  try {
    service = createServiceClient();
  } catch {
    return NextResponse.json({ ok: true });
  }

  const { data: order, error } = await service
    .from('orders')
    .select('id, payment_status, paypal_capture_id, paypal_authorization_id')
    .eq('id', orderId)
    .maybeSingle();

  // Unknown/missing order — treat as a no-op so the fire-and-forget client call
  // never surfaces an error to the buyer.
  if (error || !order) {
    return NextResponse.json({ ok: true });
  }

  // Never cancel anything that was paid or has a capture id — that's a real sale
  // (or one under manual review). Leave it exactly as-is.
  // A HELD order (payment review) is never cancelled from the browser.
  if (order.payment_status === 'paid' || order.payment_status === 'authorized' || order.paypal_capture_id || order.paypal_authorization_id) {
    return NextResponse.json({ ok: true, alreadyPaid: true });
  }

  // The owner sent a payment link on this order (2026-12-30): an old checkout tab
  // closing must not switch that link off.
  const { data: link } = await service.from('remote_sale_invoices').select('id').eq('order_id', orderId).is('cancelled_at', null).limit(1);
  if ((link ?? []).length > 0) return NextResponse.json({ ok: true });

  // Conditional update guards against a capture racing in between the select and
  // the write: if the row became paid/captured, these predicates no longer match
  // and nothing is changed.
  await service
    .from('orders')
    .update({ order_status: 'cancelled', fulfillment_status: 'cancelled' })
    .eq('id', orderId)
    .not('payment_status', 'in', '(paid,authorized)')
    .is('paypal_capture_id', null)
    .is('paypal_authorization_id', null);

  return NextResponse.json({ ok: true });
}
