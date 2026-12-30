import type { Order } from '@/types/sales';
import { easternDayKey } from '@/lib/buy-receipts';

/**
 * What one closed row says on Admin → Orders (owner, 2026-12-23): the date,
 * the customer, the first item bought, and a tag only when something is left
 * to do or the order is no longer a sale.
 */
export interface OrderLineTag {
  label: string;
  tone: 'todo' | 'alert' | 'muted' | 'dispute';
}

type TagOrder = Pick<Order, 'payment_status' | 'order_status' | 'fulfillment_status' | 'shipping_method'>;

/** ⛔ Never read `order_status: 'completed'` as "nothing left to do": the site sets it the moment an order is paid. */
export function orderLineTag(order: TagOrder, disputeOpen = false, disputeRefunded = false): OrderLineTag | null {
  // The result says more than "Dispute", even while PayPal still lists the case (2026-12-28).
  if (disputeRefunded) return { label: 'Disputed & refunded', tone: 'dispute' };
  // Before the rest: PayPal can mark a disputed order refunded while the case is still open.
  if (disputeOpen) return { label: 'Dispute', tone: 'dispute' };
  const { payment_status: payment, order_status: status, fulfillment_status: fulfillment } = order;
  if (payment === 'refunded' || status === 'refunded') return { label: 'Refunded', tone: 'muted' };
  if (status === 'cancelled' || fulfillment === 'cancelled') return { label: 'Cancelled', tone: 'muted' };
  if (payment === 'voided') return { label: 'Not charged', tone: 'muted' };
  if (payment === 'authorized') return { label: 'Review', tone: 'alert' };
  if (payment === 'failed') return { label: 'Payment failed', tone: 'alert' };
  if (payment === 'unpaid' || payment === 'pending') return { label: 'Unpaid', tone: 'alert' };
  if (fulfillment === 'pending' || fulfillment === 'packed') {
    if (order.shipping_method === 'pickup') return { label: 'For pickup', tone: 'todo' };
    if (order.shipping_method === 'local_delivery') return { label: 'To deliver', tone: 'todo' };
    return { label: 'To ship', tone: 'todo' };
  }
  return null;
}

/** The first item, and how many other items there are. */
export function orderLineItems(titles: readonly (string | null | undefined)[]): { first: string; more: number } {
  const first = titles.find((title) => title?.trim())?.trim();
  return { first: first ?? 'No items', more: Math.max(titles.length - 1, 0) };
}

/** An order item's title, with the count when more than one was bought. */
export function orderItemTitle(item: { title_snapshot: string; quantity?: number }): string {
  return (item.quantity ?? 1) > 1 ? `${item.quantity} × ${item.title_snapshot}` : item.title_snapshot;
}

/** `Dec 22`, plus the year when it is not this one. Naples days, like the period buttons. */
export function orderLineDate(at: string, today: string): { day: string; year: string | null } {
  const [year, month, day] = easternDayKey(at).split('-');
  const name = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(Number(year), Number(month) - 1, 1)));
  return { day: `${name} ${Number(day)}`, year: year === today.slice(0, 4) ? null : year };
}
