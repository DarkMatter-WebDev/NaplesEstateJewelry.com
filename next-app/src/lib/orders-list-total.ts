import type { MarketplaceSaleRecord } from '@/lib/marketplace-sale-records';
import type { Order } from '@/types/sales';

/**
 * "Total sales" under Admin → Orders (owner, 2026-12-23: "paid orders only").
 * A site order counts at its full total (tax, shipping and any trade-in credit
 * included), less whatever was partly refunded. An eBay / Etsy sale counts at
 * its item price — the only figure kept. Everything else is only counted, so
 * the band can say what was left out.
 */
export interface OrdersListTotal {
  sales: number;
  counted: number;
  /** Taken off for partial refunds. */
  partialRefunds: number;
  /** Counted eBay / Etsy sales the marketplace sent no price for. */
  withoutPrice: number;
  unpaid: number;
  held: number;
  cancelled: number;
  refunded: number;
  /** PayPal gave all the money back over a dispute (2026-12-28). */
  disputed: number;
}

export type OrdersTotalOrder = Pick<Order, 'total' | 'refund_amount' | 'payment_status' | 'order_status'> & { id?: string };

/** Order id to the dollars PayPal gave back over disputes (`returnedByDisputes`). */
export type DisputeReturns = Readonly<Record<string, number>>;

type LeftOut = 'unpaid' | 'held' | 'cancelled' | 'refunded' | 'disputed';

/**
 * The payment as the admin should read it (owner, 2026-12-28): a sale lost to
 * a dispute never reads "Paid". ⛔ Worked out from the dispute each time, never
 * written to the order: the order is evidence, and PayPal can still reverse it.
 */
export function shownPayment(order: Pick<Order, 'total' | 'refund_amount' | 'payment_status'>, returned = 0): string {
  if (!(returned > 0)) return order.payment_status;
  const left = cents(order.total) - cents(order.refund_amount);
  if (returned * 100 >= left - 0.5) return 'disputed_refunded';
  return order.payment_status === 'refunded' ? 'refunded' : 'disputed_partly_refunded';
}

/** Why an order is not a sale, or null when it is one. */
function leftOutReason(order: OrdersTotalOrder, returned: number): LeftOut | null {
  const { payment_status: payment, order_status: status } = order;
  if (shownPayment(order, returned) === 'disputed_refunded') return 'disputed';
  if (payment === 'refunded' || status === 'refunded') return 'refunded';
  if (status === 'cancelled' || payment === 'voided') return 'cancelled';
  if (payment === 'authorized') return 'held';
  return payment === 'paid' || payment === 'partially_refunded' ? null : 'unpaid';
}

const cents = (value: number | string | null | undefined) => Math.round((Number(value) || 0) * 100);

export function ordersListTotal(orders: readonly OrdersTotalOrder[], records: readonly MarketplaceSaleRecord[], disputeReturns: DisputeReturns = {}): OrdersListTotal {
  const result: OrdersListTotal = { sales: 0, counted: 0, partialRefunds: 0, withoutPrice: 0, unpaid: 0, held: 0, cancelled: 0, refunded: 0, disputed: 0 };
  let sales = 0;
  let refunds = 0;
  for (const order of orders) {
    const returned = disputeReturns[order.id ?? ''] ?? 0;
    const reason = leftOutReason(order, returned);
    if (reason) {
      result[reason] += 1;
      continue;
    }
    const total = cents(order.total);
    const refund = Math.min((order.payment_status === 'partially_refunded' ? cents(order.refund_amount) : 0) + cents(returned), total);
    sales += total - refund;
    refunds += refund;
    result.counted += 1;
  }
  for (const record of records) {
    if (record.status !== 'sold') {
      result[record.status] += 1;
      continue;
    }
    sales += cents(record.total);
    result.counted += 1;
    if (record.total == null) result.withoutPrice += 1;
  }
  result.sales = sales / 100;
  result.partialRefunds = refunds / 100;
  return result;
}

/** "5 paid orders · 1 unpaid and 1 refunded not counted". */
export function ordersCountedLine(total: OrdersListTotal): string {
  const parts = (['unpaid', 'held', 'cancelled', 'refunded', 'disputed'] as const)
    .filter((reason) => total[reason] > 0)
    .map((reason) => `${total[reason]} ${reason === 'disputed' ? 'disputed & refunded' : reason}`);
  const last = parts.pop();
  const list = parts.length > 0 ? `${parts.join(', ')} and ${last}` : last;
  return `${total.counted} paid ${total.counted === 1 ? 'order' : 'orders'}${list ? ` · ${list} not counted` : ''}`;
}
