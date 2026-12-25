import { ordersListTotal, type OrdersTotalOrder } from '@/lib/orders-list-total';
import { orderLineTag } from '@/lib/order-line';
import type { MarketplaceSaleRecord } from '@/lib/marketplace-sale-records';
import type { Order } from '@/types/sales';

/**
 * The "Today" button on Admin → Products (owner, mockup 2, 2026-12-25): what is
 * waiting on the owner, and what was sold and bought today. Orders are sorted by
 * the same tag the Orders list shows, so the two can never disagree.
 */
export const ORDER_WAITING = ['review', 'ship', 'deliver', 'pickup'] as const;
export type OrderWaiting = (typeof ORDER_WAITING)[number];
export type TodayKey = OrderWaiting | 'offers' | 'messages';

export interface TodayItem {
  key: TodayKey;
  label: string;
  count: number;
  /** Only for what runs out by itself: a held payment, an open offer. */
  timeLeft: string | null;
}

export interface AdminToday {
  /** "Fri, Dec 25", the Naples day. */
  day: string;
  /** Zeros are left out. */
  items: TodayItem[];
  /** Everything waiting: the number on the red flag. */
  waiting: number;
  sold: { amount: number; count: number };
  /** Receipts only. ⛔ No dollars: a customer may see this screen (owner, 2026-12-25). */
  bought: number;
}

export type TodayOrder = OrdersTotalOrder
  & Pick<Order, 'fulfillment_status' | 'shipping_method' | 'created_at'>
  & { hold_expires_at?: string | null };

const WAITING_BY_TAG: Record<string, OrderWaiting> = {
  Review: 'review',
  'To ship': 'ship',
  'To deliver': 'deliver',
  'For pickup': 'pickup',
};

export const ORDER_WAITING_LABEL: Record<OrderWaiting, string> = {
  review: 'Payment review',
  ship: 'To ship',
  deliver: 'To deliver',
  pickup: 'Waiting for pickup',
};

/** What an order still needs from the owner, or null. */
export function orderWaiting(order: Parameters<typeof orderLineTag>[0]): OrderWaiting | null {
  return WAITING_BY_TAG[orderLineTag(order)?.label ?? ''] ?? null;
}

export function parseOrderWaiting(value: unknown): OrderWaiting | null {
  return ORDER_WAITING.find((option) => option === value) ?? null;
}

const HOUR = 3_600_000;

/** Time to the soonest of these moments; "first" when others follow it. Rounded down, never up. */
export function timeLeft(ends: readonly (string | null | undefined)[], now: Date): string | null {
  const times = ends.map((end) => Date.parse(end ?? '')).filter(Number.isFinite);
  if (times.length === 0) return null;
  const left = Math.min(...times) - now.getTime();
  if (left <= 0) return 'time is up';
  const text = left < HOUR ? `${Math.max(1, Math.floor(left / 60_000))} min left` : `${Math.floor(left / HOUR)} h left`;
  return ends.length > 1 ? `first: ${text}` : text;
}

export function buildAdminToday(input: {
  now: Date;
  /** Naples midnight. */
  dayStart: string;
  orders: readonly TodayOrder[];
  marketplace: readonly MarketplaceSaleRecord[];
  offerEnds: readonly (string | null)[];
  messages: number;
  bought: number;
}): AdminToday {
  const { now, orders, offerEnds, messages, bought } = input;
  const start = Date.parse(input.dayStart);
  const waitingOrders = (key: OrderWaiting) => orders.filter((order) => orderWaiting(order) === key);
  const held = waitingOrders('review');
  const item = (key: TodayKey, count: number, one: string, many = one, left: string | null = null): TodayItem =>
    ({ key, count, label: count === 1 ? one : many, timeLeft: left });
  const items = [
    item('review', held.length, 'Payment to approve', 'Payments to approve', timeLeft(held.map((order) => order.hold_expires_at), now)),
    item('offers', offerEnds.length, 'Offer to answer', 'Offers to answer', timeLeft(offerEnds, now)),
    item('ship', waitingOrders('ship').length, 'To ship'),
    item('deliver', waitingOrders('deliver').length, 'To deliver'),
    item('pickup', waitingOrders('pickup').length, 'Waiting for pickup'),
    item('messages', messages, 'New message', 'New messages'),
  ].filter(({ count }) => count > 0);
  const sold = ordersListTotal(
    orders.filter((order) => Date.parse(order.created_at) >= start),
    input.marketplace.filter((record) => Date.parse(record.soldAt) >= start),
  );
  return {
    day: new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'America/New_York' }).format(now),
    items,
    waiting: items.reduce((sum, { count }) => sum + count, 0),
    sold: { amount: sold.sales, count: sold.counted },
    bought,
  };
}
