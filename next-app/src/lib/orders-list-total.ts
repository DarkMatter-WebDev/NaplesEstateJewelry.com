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
}

export type OrdersTotalOrder = Pick<Order, 'total' | 'refund_amount' | 'payment_status' | 'order_status'>;

type LeftOut = 'unpaid' | 'held' | 'cancelled' | 'refunded';

/** Why an order is not a sale, or null when it is one. */
function leftOutReason({ payment_status: payment, order_status: status }: OrdersTotalOrder): LeftOut | null {
  if (payment === 'refunded' || status === 'refunded') return 'refunded';
  if (status === 'cancelled' || payment === 'voided') return 'cancelled';
  if (payment === 'authorized') return 'held';
  return payment === 'paid' || payment === 'partially_refunded' ? null : 'unpaid';
}

const cents = (value: number | string | null | undefined) => Math.round((Number(value) || 0) * 100);

export function ordersListTotal(orders: readonly OrdersTotalOrder[], records: readonly MarketplaceSaleRecord[]): OrdersListTotal {
  const result: OrdersListTotal = { sales: 0, counted: 0, partialRefunds: 0, withoutPrice: 0, unpaid: 0, held: 0, cancelled: 0, refunded: 0 };
  let sales = 0;
  let refunds = 0;
  for (const order of orders) {
    const reason = leftOutReason(order);
    if (reason) {
      result[reason] += 1;
      continue;
    }
    const total = cents(order.total);
    const refund = order.payment_status === 'partially_refunded' ? Math.min(cents(order.refund_amount), total) : 0;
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
  const parts = (['unpaid', 'held', 'cancelled', 'refunded'] as const)
    .filter((reason) => total[reason] > 0)
    .map((reason) => `${total[reason]} ${reason}`);
  const last = parts.pop();
  const list = parts.length > 0 ? `${parts.join(', ')} and ${last}` : last;
  return `${total.counted} paid ${total.counted === 1 ? 'order' : 'orders'}${list ? ` · ${list} not counted` : ''}`;
}
