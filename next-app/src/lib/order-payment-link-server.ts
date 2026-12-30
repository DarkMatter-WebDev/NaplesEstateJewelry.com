import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getPayPalOrder, paypalConfigured } from '@/lib/paypal';
import { loadOrderLanguage } from '@/lib/order-language-server';
import { upsertOrderInvoice } from '@/lib/order-invoices';
import { normalizePhoneNumber } from '@/lib/phone';
import { legacyRemoteLinkDays } from '@/lib/link-hours';
import { formatRemoteDue, remoteLinkExpiry } from '@/lib/remote-sale';
import { cardData, findRemoteInvoiceById, newPayToken, sendRemoteInvoiceEmail, type RemoteInvoiceBundle } from '@/lib/remote-sale-server';
import {
  STILL_PAYING_MS,
  canSendPaymentLink,
  isWebOrderLinkToken,
  readPaymentAttempt,
  webOrderLinkToken,
  type OrderPaymentLinkState,
  type PaymentAttempt,
  type PaymentLinkOrder,
  type PaymentLinkRequest,
} from '@/lib/order-payment-link';
import type { OrderChange } from '@/lib/order-edit';
import { isProductPurchasable } from '@/types/product';

// The reads and writes behind "Send payment link" (lib/order-payment-link.ts).
// Service client only: `remote_sale_invoices` is private.

const COLUMNS =
  'id, order_number, customer_name, customer_email, customer_phone, subtotal, discount, tax, shipping_fee, total, payment_method, payment_status, order_status, internal_notes, deleted_at, paypal_capture_id, paypal_order_id, shipping_method, shipping_address, created_at, order_items(product_id, title_snapshot, image_snapshot, quantity, created_at)';

type OrderRow = PaymentLinkOrder & {
  id: string;
  order_number: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  subtotal: number;
  discount: number | null;
  tax: number;
  shipping_fee: number;
  paypal_order_id: string | null;
  shipping_method: string | null;
  shipping_address: { state?: string | null } | null;
  created_at: string;
  order_items: { product_id: string | null; title_snapshot: string; image_snapshot: string | null; quantity: number | null; created_at: string }[];
};

/** PayPal says why a payment failed; the site does not keep it. Unknown when PayPal does not answer. */
async function lastAttempt(order: OrderRow): Promise<PaymentAttempt> {
  const unknown = { declined: order.payment_status === 'failed', method: null, at: null };
  if (!order.paypal_order_id || !paypalConfigured()) return unknown;
  try {
    return readPaymentAttempt(await getPayPalOrder(order.paypal_order_id), order.payment_status);
  } catch (error) {
    console.error('[payment-link] PayPal lookup failed:', error instanceof Error ? error.message : error);
    return unknown;
  }
}

async function itemsAvailable(service: SupabaseClient, order: OrderRow): Promise<boolean> {
  const wanted = new Map<string, number>();
  for (const item of order.order_items) {
    if (item.product_id) wanted.set(item.product_id, (wanted.get(item.product_id) ?? 0) + Math.max(1, Number(item.quantity ?? 1)));
  }
  if (wanted.size === 0) return true;
  const { data } = await service.from('products').select('id, status, quantity').in('id', [...wanted.keys()]);
  const rows = (data ?? []) as { id: string; status: string; quantity: number | null }[];
  return rows.length === wanted.size
    && rows.every((row) => isProductPurchasable(row.status, row.quantity) && Number(row.quantity ?? 1) >= (wanted.get(row.id) ?? 1));
}

async function findLink(service: SupabaseClient, orderId: string): Promise<RemoteInvoiceBundle | null> {
  const { data } = await service.from('remote_sale_invoices').select('id').eq('order_id', orderId).maybeSingle();
  const id = (data as { id: string } | null)?.id;
  return id ? findRemoteInvoiceById(service, id) : null;
}

/** Null when this order takes no payment link: paid, held, deleted, a Remote sale, or still at the checkout. */
export async function loadPaymentLinkState(service: SupabaseClient, orderId: string): Promise<OrderPaymentLinkState | null> {
  const { data, error } = await service.from('orders').select(COLUMNS).eq('id', orderId).maybeSingle();
  if (error || !data) return null;
  const order = data as unknown as OrderRow;
  if (!canSendPaymentLink(order)) return null;

  const [attempt, available, language, found] = await Promise.all([
    lastAttempt(order),
    itemsAvailable(service, order),
    loadOrderLanguage(service, orderId),
    findLink(service, orderId),
  ]);
  if (found && !isWebOrderLinkToken(found.invoice.pay_token)) return null;
  const live = found && (found.state === 'open' || found.state === 'expired') ? found : null;
  const cancelled = order.order_status === 'cancelled';
  if (!live && !attempt.declined && !cancelled && Date.now() - new Date(order.created_at).getTime() < STILL_PAYING_MS) return null;

  return {
    orderId: order.id,
    orderNumber: order.order_number,
    customerName: order.customer_name ?? '',
    email: order.customer_email ?? '',
    phone: order.customer_phone ?? '',
    isEs: language === 'es',
    items: [...order.order_items]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((item) => ({ title: Number(item.quantity ?? 1) > 1 ? `${item.quantity} × ${item.title_snapshot}` : item.title_snapshot, image: item.image_snapshot })),
    itemsTotal: Math.round((Number(order.subtotal) - Number(order.discount ?? 0)) * 100) / 100,
    shippingFee: Number(order.shipping_fee),
    tax: Number(order.tax),
    total: Number(order.total),
    ships: order.shipping_method === 'shipping',
    shipState: order.shipping_address?.state ?? null,
    available,
    attempt,
    link: live
      ? {
        ...cardData(live),
        sentAt: live.invoice.last_sent_at,
        ways: { online: live.invoice.pay_online, zelle: live.invoice.pay_zelle, phone: live.invoice.pay_phone, check: live.invoice.pay_check },
      }
      : null,
  };
}

/** Kept in the order's Change history. */
export async function notePaymentLink(service: SupabaseClient, orderId: string, byEmail: string | null, changes: OrderChange[]): Promise<void> {
  const { error } = await service.from('order_changes').insert({ order_id: orderId, changed_by_email: byEmail, source: 'edit', changes, money_changed: false });
  if (error) console.error('[payment-link] history not saved:', error.message);
}

export type SendPaymentLinkResult =
  | { ok: true; state: OrderPaymentLinkState | null; emailed: boolean; emailError: string | null }
  | { ok: false; status: number; error: string };

/**
 * Puts a pay link on the order, then emails it (`via: 'text'` emails nothing:
 * the owner's own phone sends the text). The order stays the same one, reopened
 * if closing the PayPal window had cancelled it.
 */
export async function sendPaymentLink(
  service: SupabaseClient,
  request: PaymentLinkRequest,
  admin: { id: string; email: string | null },
): Promise<SendPaymentLinkResult> {
  const { orderId } = request;
  const before = await loadPaymentLinkState(service, orderId);
  if (!before) return { ok: false, status: 409, error: 'This order cannot take a payment link: it is paid, held, deleted, or the customer is still paying. Reload the page.' };
  if (before.link) return { ok: false, status: 409, error: 'This order already has a payment link. Reload the page to see it.' };
  if (!before.available) return { ok: false, status: 409, error: 'The item has sold, so no link was sent.' };

  const phone = request.phone ? normalizePhoneNumber(request.phone) ?? before.phone : before.phone;
  const email = request.email || before.email;
  const { data: reopened, error: orderError } = await service
    .from('orders')
    .update({ order_status: 'open', fulfillment_status: 'pending', payment_status: 'unpaid', customer_email: email || null, customer_phone: phone || null })
    .eq('id', orderId)
    // A payment that landed since the check above is never touched.
    .in('payment_status', ['unpaid', 'failed'])
    .is('paypal_capture_id', null)
    .is('deleted_at', null)
    .select('id')
    .maybeSingle();
  if (orderError || !reopened) return { ok: false, status: 409, error: 'The order changed while the link was being made. Reload the page and look again.' };

  const now = new Date();
  // One row per order: after "Turn off link" the same row gets a new token, so the old link stays dead.
  const { data: row, error: linkError } = await service
    .from('remote_sale_invoices')
    .upsert({
      order_id: orderId,
      pay_token: webOrderLinkToken(newPayToken()),
      expires_at: remoteLinkExpiry(now, request.hours).toISOString(),
      link_hours: request.hours,
      link_days: legacyRemoteLinkDays(request.hours),
      pay_online: true,
      pay_zelle: request.ways.zelle,
      pay_check: request.ways.check,
      pay_phone: request.ways.phone,
      message: request.message,
      sent_count: 0,
      last_sent_at: now.toISOString(),
      cancelled_at: null,
      created_by: admin.id,
      created_by_email: admin.email,
    }, { onConflict: 'order_id' })
    .select('id')
    .single();
  if (linkError || !row) {
    console.error('[payment-link] link not saved:', linkError?.message);
    return { ok: false, status: 500, error: 'The link could not be saved. Nothing was sent; try again.' };
  }
  await upsertOrderInvoice(service, orderId);

  let emailed = false;
  let emailError: string | null = null;
  const found = await findRemoteInvoiceById(service, (row as { id: string }).id);
  if (!found) return { ok: false, status: 500, error: 'The link was made but could not be read back. Reload the page.' };
  if (request.via === 'email') {
    const sent = await sendRemoteInvoiceEmail(service, found.invoice, found.order, admin);
    emailed = sent.ok;
    if (sent.ok) await service.from('remote_sale_invoices').update({ sent_count: 1, last_sent_at: new Date().toISOString() }).eq('id', found.invoice.id);
    else emailError = sent.error;
  }

  const until = formatRemoteDue(found.invoice.expires_at);
  await notePaymentLink(service, orderId, admin.email, [
    ...(email !== before.email ? [{ label: 'Email', before: before.email || '—', after: email }] : []),
    ...(phone !== before.phone ? [{ label: 'Phone', before: before.phone || '—', after: phone }] : []),
    { label: 'Payment link', before: '—', after: emailed ? `Emailed to ${email}, works until ${until}` : `Made to text or copy, works until ${until}` },
  ]);
  return { ok: true, state: await loadPaymentLinkState(service, orderId), emailed, emailError };
}
