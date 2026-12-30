import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { createPayPalOrder, paypalConfigured } from '@/lib/paypal';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { buildAddressObject } from '@/lib/sales';
import { upsertOrderInvoice } from '@/lib/order-invoices';
import { saveOrderLanguage } from '@/lib/order-language-server';
import { normalizePayPageCustomer, payPageTotals } from '@/lib/remote-sale';
import { loadBullionTaxFree } from '@/lib/bullion-sale-server';
import { loadOrderTaxExemption } from '@/lib/tax-exempt-server';
import { findRemoteInvoiceByToken } from '@/lib/remote-sale-server';
import { isWebOrderLinkToken } from '@/lib/order-payment-link';
import { loadOrderGift } from '@/lib/order-gift-server';
import { isProductPurchasable } from '@/types/product';
import { savedBillingFromRequest } from '@/lib/order-billing';
import { exceedsOnlineLimit } from '@/lib/payment-review';
import {
  checkoutContextFromRequest,
  loadPaymentReviewSettings,
  saveCheckoutContext,
  verifyCheckoutBotToken,
} from '@/lib/payment-review-server';

/**
 * POST /api/pay/<token>/create-order — the customer pressed PayPal or Debit or
 * Credit Card on a remote-sale invoice's pay page (owner, 2026-10-21).
 *
 * The invoice IS the order (created unpaid when it was emailed). This route
 * writes the customer's details onto it, re-checks that every listed item is
 * still for sale (nothing was reserved), sets the tax for their address (the
 * web checkout rule), and opens a PayPal order for that exact total. The
 * buttons then call the normal `/api/paypal/capture-order`, which finds the
 * order by `paypal_order_id` and finishes it like any web sale.
 */
export const runtime = 'nodejs';
export const maxDuration = 60;

interface Props {
  params: Promise<{ token: string }>;
}

export async function POST(req: Request, { params }: Props) {
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`pay-invoice:${ip}`, 20, 3600))) {
    return NextResponse.json({ error: 'Too many requests. Please try again in a bit.' }, { status: 429 });
  }
  if (!paypalConfigured()) return NextResponse.json({ error: 'PayPal is not configured.' }, { status: 503 });

  const { token } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const isEs = body?.locale === 'es';

  const service = createServiceClient();
  const found = await findRemoteInvoiceByToken(service, decodeURIComponent(token));
  if (!found || !found.invoice.pay_online) {
    return NextResponse.json({ error: isEs ? 'Esta factura no se puede pagar en línea.' : 'This invoice cannot be paid online.' }, { status: 404 });
  }
  if (found.state !== 'open') {
    const message = found.state === 'paid'
      ? (isEs ? 'Esta factura ya está pagada.' : 'This invoice has already been paid.')
      : found.state === 'held'
        ? (isEs ? 'Ya recibimos su pago para esta factura; está pendiente de revisión.' : 'We already received your payment for this invoice; it is pending review.')
      : found.state === 'expired'
        ? (isEs ? 'Este enlace de pago venció. Llámenos y se lo enviamos de nuevo.' : 'This payment link has expired. Call us and we will send it again.')
        : (isEs ? 'Esta factura fue cancelada.' : 'This invoice was cancelled.');
    return NextResponse.json({ error: message, code: `invoice_${found.state}` }, { status: 409 });
  }

  const { order, items } = found;
  // A payment link on a website order (2026-12-30): it was already tried at the checkout.
  const webOrder = isWebOrderLinkToken(found.invoice.pay_token);
  const ships = order.shipping_method === 'shipping';
  const customer = normalizePayPageCustomer(body?.customer, ships, isEs);
  if ('error' in customer) return NextResponse.json({ error: customer.error }, { status: 400 });

  // Nothing is reserved: a listed piece may have sold since the invoice went out.
  const listedIds = items.flatMap((item) => (item.product_id ? [item.product_id] : []));
  if (listedIds.length > 0) {
    const { data: products } = await service.from('products').select('id, title, status, quantity').in('id', listedIds);
    const sold = (products ?? []).filter((p) => !isProductPurchasable(p.status as string, p.quantity as number | null)
      || items.some((item) => item.product_id === p.id && Number(item.quantity ?? 1) > Number(p.quantity ?? 1)));
    if (sold.length > 0 || (products ?? []).length !== listedIds.length) {
      return NextResponse.json(
        { error: isEs ? 'Lo sentimos, una pieza de esta factura ya se vendió. No se le cobró nada; llámenos.' : 'Sorry, a piece on this invoice has already sold. You have not been charged — please call us.', code: 'invoice_item_sold' },
        { status: 409 },
      );
    }
  }

  // Payment review (2026-12-17): same bot check, limit and hold as the web checkout.
  const reviewSettings = await loadPaymentReviewSettings(service);
  const botCheck = reviewSettings.botCheck ? await verifyCheckoutBotToken(body?.botToken, ip) : 'off';
  if (botCheck === 'failed') {
    return NextResponse.json({ error: 'Bot check failed.', code: 'bot_check_failed' }, { status: 403 });
  }

  const address = customer.value.address;
  // A tax-exempt invoice (owner, 2026-10-27) stays at $0 tax for any address.
  const exemption = await loadOrderTaxExemption(service, order.id);
  // Bullion lines (2026-11-24) stay out of the tax at any address.
  const taxFree = await loadBullionTaxFree(service, order.id);
  // The invoice's "Discount" (2026-12-11) stays the same dollars at any address.
  const totals = payPageTotals(
    { subtotal: Number(order.subtotal), discount: Number(order.discount ?? 0), shipping_fee: Number(order.shipping_fee), shipping_method: order.shipping_method, tax_exempt: Boolean(exemption) },
    address?.state ?? null,
    taxFree,
  );
  const shippingAddress = address
    ? buildAddressObject({
      line1: address.line1,
      line2: address.line2 ?? undefined,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: 'United States',
    })
    : null;
  const { data: updated, error: updateError } = await service
    .from('orders')
    .update({
      customer_name: customer.value.name,
      customer_email: customer.value.email,
      customer_phone: customer.value.phone,
      ...(shippingAddress ? { shipping_address: shippingAddress } : {}),
      // The address the card is checked against (2026-12-27).
      billing_address: savedBillingFromRequest({
        billing: body?.billing,
        paymentMethod: body?.paymentMethod,
        shippingMethod: ships ? 'shipping' : 'pickup',
        shippingAddress,
        isGift: webOrder && Boolean(await loadOrderGift(service, order.id)),
      }),
      tax: totals.tax,
      total: totals.total,
      payment_status: 'unpaid',
    })
    .eq('id', order.id)
    // 'failed' with no capture = a declined card (PayPal's DECLINED webhook);
    // the buyer may try another card on the same link (2026-10-28). A failed
    // order that DID capture (item conflict) keeps its capture id and is skipped.
    .in('payment_status', ['unpaid', 'failed'])
    .is('paypal_capture_id', null)
    .select('id')
    .maybeSingle();
  if (exceedsOnlineLimit(totals.total, reviewSettings)) {
    return NextResponse.json({ error: 'Over the online payment limit.', code: 'over_online_limit' }, { status: 409 });
  }
  if (updateError || !updated) {
    console.error('pay-invoice order update error:', updateError);
    return NextResponse.json({ error: isEs ? 'No se pudo iniciar el pago.' : 'Could not start payment.' }, { status: 500 });
  }
  // The language of the page they pay on is the language of their receipt (2026-11-21).
  await saveOrderLanguage(service, order.id, isEs ? 'es' : 'en');
  await upsertOrderInvoice(service, order.id);
  await saveCheckoutContext(service, order.id, checkoutContextFromRequest(req, botCheck));

  // After a declined payment the retry must get a NEW PayPal order, not the
  // declined one back (lib/paypal.ts requestIdSalt, 2026-10-28).
  // A website order's link always asks for a new one: its first PayPal order is the one that failed.
  let requestIdSalt: string | null = null;
  if (body?.newPayPalOrder === true || webOrder) {
    const { data: current } = await service.from('orders').select('paypal_order_id').eq('id', order.id).maybeSingle();
    requestIdSalt = (current?.paypal_order_id as string | null | undefined) ?? null;
  }

  try {
    const paypalOrder = await createPayPalOrder({
      currency: 'USD',
      subtotal: totals.subtotal,
      // PayPal's breakdown: item_total − discount + tax + shipping = the amount (lib/paypal.ts).
      discount: totals.discount,
      tax: totals.tax,
      shipping: totals.shippingFee,
      total: totals.total,
      items: items.map((item) => ({
        name: item.title_snapshot,
        quantity: String(Math.max(1, Number(item.quantity ?? 1))),
        unitAmount: Number(item.price_snapshot),
        sku: item.inventory_number ?? undefined,
      })),
      referenceId: order.id,
      shippingAddress: address
        ? {
          fullName: customer.value.name,
          addressLine1: address.line1,
          addressLine2: address.line2,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          countryCode: 'US',
        }
        : null,
      requestIdSalt,
      intent: 'AUTHORIZE',
      scaAlways: reviewSettings.scaAlways && body?.paymentMethod === 'card',
    });
    const { error: linkError } = await service.from('orders').update({ paypal_order_id: paypalOrder.id }).eq('id', order.id);
    if (linkError) throw new Error(`Could not link the PayPal order: ${linkError.message}`);
    return NextResponse.json({ paypalOrderId: paypalOrder.id, orderId: order.id });
  } catch (err) {
    console.error('pay-invoice PayPal create error:', err);
    // The invoice stays open — unlike an abandoned web checkout, it is never cancelled here.
    return NextResponse.json({ error: isEs ? 'No se pudo iniciar el pago con PayPal.' : 'Could not start PayPal checkout.' }, { status: 502 });
  }
}
