import type { SupabaseClient, User } from '@supabase/supabase-js';
import { guestOrderEmail, LISTED_PAYMENT_STATUSES, literalLike, orderProgress, type AccountOrder, type TrackingScan } from '@/lib/account-orders';
import type { Order } from '@/types/sales';

const LIMIT = 50;

// ⛔ Never internal_notes, payment references or user_id: everything returned
// here is sent to the customer's browser.
const COLUMNS = [
  'id', 'order_number', 'customer_name', 'customer_email', 'customer_phone', 'subtotal', 'tax', 'shipping_fee', 'discount', 'total',
  'payment_status', 'fulfillment_status', 'order_status', 'shipping_method', 'shipping_carrier', 'tracking_number',
  'shipping_address', 'billing_address', 'customer_notes', 'refund_amount', 'created_at',
  'order_items(id, order_id, product_id, inventory_number, title_snapshot, item_year_snapshot, metal_snapshot, purity_snapshot, gram_weight_snapshot, price_snapshot, quantity, discount, image_snapshot, created_at)',
].join(', ');

function publicInventory(value: unknown): string | null {
  const text = String(value ?? '').trim().replace(/^#\s*/, '');
  return /^\d+$/.test(text) ? text : null;
}

/**
 * The signed-in customer's orders: those placed while signed in, plus guest and
 * in-store orders under the same CONFIRMED email (`guestOrderEmail`). Matching
 * happens here, on every read; ⛔ no order row is ever changed to link it.
 * `service` skips row security, so both reads filter by this user themselves.
 * Throws when the orders cannot be read: the page must not say "No orders yet".
 */
export async function loadAccountOrders(
  service: SupabaseClient,
  user: Pick<User, 'id' | 'email' | 'email_confirmed_at'>,
  { isAdmin, isEs }: { isAdmin: boolean; isEs: boolean },
): Promise<AccountOrder[]> {
  const listed = () => service.from('orders').select(COLUMNS)
    .is('deleted_at', null)
    .in('payment_status', [...LISTED_PAYMENT_STATUSES])
    .order('created_at', { ascending: false })
    .limit(LIMIT);
  const email = guestOrderEmail(user, isAdmin);
  const [own, guest] = await Promise.all([
    listed().eq('user_id', user.id),
    email ? listed().is('user_id', null).ilike('customer_email', literalLike(email)) : null,
  ]);
  if (own.error) throw new Error(own.error.message);
  if (guest?.error) throw new Error(guest.error.message);

  const guestRows = ((guest?.data ?? []) as unknown as Order[]).filter((order) => order.customer_email?.trim().toLowerCase() === email);
  const orders = [...((own.data ?? []) as unknown as Order[]), ...guestRows]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, LIMIT);
  if (orders.length === 0) return [];

  const ids = orders.map((order) => order.id);
  const productIds = [...new Set(orders.flatMap((order) => order.order_items ?? []).map((item) => item.product_id).filter((id): id is string => Boolean(id)))];
  // Extras: without them the order still shows, only with less detail.
  const [scans, invoices, products] = await Promise.all([
    service.from('order_tracking')
      .select('order_id, tracking_number, carrier, status, last_event_at, last_event_city, last_event_state, delivered_at, created_at')
      .in('order_id', ids),
    service.from('invoices').select('order_id, invoice_number, created_at').in('order_id', ids).order('created_at', { ascending: true }),
    productIds.length ? service.from('products').select('id, inventory_number').in('id', productIds) : null,
  ]);
  const scanBy = new Map((scans.data ?? []).map((row) => [String(row.order_id), row as unknown as TrackingScan]));
  const invoiceBy = new Map((invoices.data ?? []).map((row) => [String(row.order_id), String(row.invoice_number)]));
  const inventoryBy = new Map((products?.data ?? []).map((row) => [String(row.id), publicInventory(row.inventory_number)]));

  return orders.map((order) => ({
    id: order.id,
    order_number: order.order_number,
    customer_name: order.customer_name,
    customer_email: order.customer_email,
    customer_phone: order.customer_phone,
    subtotal: order.subtotal,
    tax: order.tax,
    shipping_fee: order.shipping_fee,
    discount: order.discount,
    total: order.total,
    payment_status: order.payment_status,
    shipping_method: order.shipping_method,
    shipping_address: order.shipping_address,
    billing_address: order.billing_address,
    customer_notes: order.customer_notes,
    refund_amount: order.refund_amount,
    created_at: order.created_at,
    order_items: (order.order_items ?? []).map((item) => ({
      ...item,
      inventory_number: publicInventory(item.inventory_number) ?? (item.product_id ? inventoryBy.get(item.product_id) ?? null : null),
    })),
    invoice_number: invoiceBy.get(order.id) ?? null,
    progress: orderProgress(order, scanBy.get(order.id) ?? null, isEs),
  }));
}
