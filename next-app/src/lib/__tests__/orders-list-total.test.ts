import { describe, expect, it } from 'vitest';
import { buyReceiptPeriodRange, isInBuyReceiptPeriod } from '@/lib/buy-receipt-periods';
import type { MarketplaceSaleRecord } from '@/lib/marketplace-sale-records';
import { returnedByDisputes } from '@/lib/paypal-disputes';
import { orderStatusLabel } from '@/types/sales';
import { ordersCountedLine, ordersListTotal, shownPayment, type OrdersTotalOrder } from '@/lib/orders-list-total';
import { readAllRows } from '@/lib/read-all-rows';

const order = (total: number, over: Partial<OrdersTotalOrder> = {}): OrdersTotalOrder =>
  ({ total, refund_amount: null, payment_status: 'paid', order_status: 'completed', ...over });
const sale = (total: number | null, status: MarketplaceSaleRecord['status'] = 'sold'): MarketplaceSaleRecord =>
  ({ key: `ebay:${total}${status}`, channel: 'ebay', externalOrderId: '1', items: ['Ring'], soldAt: '2026-12-01T12:00:00Z', total, siteTotal: null, status });

describe('Total sales under Orders (2026-12-23)', () => {
  it('adds paid site orders and sold eBay / Etsy records to the cent', () => {
    const total = ordersListTotal([order(0.1), order(0.2, { order_status: 'open' })], [sale(100)]);
    expect(total).toMatchObject({ sales: 100.3, counted: 3 });
    expect(ordersCountedLine(total)).toBe('3 paid orders');
  });

  it('leaves out unpaid, held, cancelled and refunded, and says how many', () => {
    const total = ordersListTotal([
      order(10),
      order(1, { payment_status: 'unpaid' }),
      order(1, { payment_status: 'pending' }),
      order(1, { payment_status: 'failed' }),
      order(1, { payment_status: 'authorized' }),
      order(1, { payment_status: 'voided' }),
      order(1, { payment_status: 'unpaid', order_status: 'cancelled' }),
      order(1, { order_status: 'cancelled' }),
      order(1, { payment_status: 'refunded', refund_amount: 1 }),
      order(1, { order_status: 'refunded' }),
    ], [sale(5, 'refunded'), sale(5, 'cancelled')]);
    expect(total).toMatchObject({ sales: 10, counted: 1, unpaid: 3, held: 1, cancelled: 4, refunded: 3 });
    expect(ordersCountedLine(total)).toBe('1 paid order · 3 unpaid, 1 held, 4 cancelled and 3 refunded not counted');
  });

  it('takes a partial refund off, never below zero, and reports a sale without a price', () => {
    const partly = (total: number, refund: number) => order(total, { payment_status: 'partially_refunded', refund_amount: refund });
    expect(ordersListTotal([partly(100, 30.25), partly(10, 99)], [sale(null)]))
      .toMatchObject({ sales: 69.75, counted: 3, partialRefunds: 40.25, withoutPrice: 1 });
  });

  it('a sale lost to a PayPal dispute is not counted and never reads as paid (2026-12-28)', () => {
    const orders = [order(8299, { id: 'lost' }), order(100, { id: 'open' }), order(50, { id: 'part' })];
    const total = ordersListTotal(orders, [], { lost: 8299, part: 20 });
    expect(total).toMatchObject({ sales: 130, counted: 2, disputed: 1, partialRefunds: 20 });
    expect(ordersCountedLine(total)).toBe('2 paid orders · 1 disputed & refunded not counted');
    expect(orderStatusLabel(shownPayment(orders[0], 8299))).toBe('Disputed & Refunded');
    expect(shownPayment(orders[0], 0)).toBe('paid');
    expect(shownPayment(orders[2], 20)).toBe('disputed_partly_refunded');
    // Part refunded by the shop, the rest taken by PayPal; and PayPal later marking the same order refunded.
    expect(shownPayment(order(100, { payment_status: 'partially_refunded', refund_amount: 40 }), 60)).toBe('disputed_refunded');
    expect(shownPayment(order(100, { payment_status: 'refunded', refund_amount: 100 }), 100)).toBe('disputed_refunded');
  });

  it('only a dispute the customer won gives money back', () => {
    const at = (status: string, outcome: string | null, amount: number | string | null = '10.50') => returnedByDisputes([{ status, outcome, amount }]);
    expect(at('UNDER_REVIEW', 'DECIDED_FOR_CUSTOMER')).toBe(10.5);
    expect(at('WAITING_FOR_SELLER_RESPONSE', 'DECIDED_FOR_CUSTOMER')).toBe(10.5);
    expect(at('RESOLVED', 'RESOLVED_BUYER_FAVOUR')).toBe(10.5);
    expect(at('RESOLVED', 'ACCEPTED', null)).toBe(Infinity);
    for (const [status, outcome] of [['UNDER_REVIEW', null], ['RESOLVED', 'RESOLVED_SELLER_FAVOUR'], ['RESOLVED', 'RESOLVED_WITH_PAYOUT'], ['RESOLVED', null]] as const) expect(at(status, outcome)).toBe(0);
    expect(shownPayment(order(100), Infinity)).toBe('disputed_refunded');
  });

  it('uses Naples days for the period, whatever way the date is written', () => {
    const november = buyReceiptPeriodRange('2026-11', '2026-12-23');
    expect(isInBuyReceiptPeriod('2026-12-01T04:59:59+00:00', november)).toBe(true); // 11:59 PM, Nov 30
    expect(isInBuyReceiptPeriod('2026-12-01T05:00:00+00:00', november)).toBe(false);
    expect(isInBuyReceiptPeriod('2026-11-01T03:59:59Z', november)).toBe(false); // 11:59 PM, Oct 31
    expect(isInBuyReceiptPeriod('2020-01-01T00:00:00Z', buyReceiptPeriodRange('all', '2026-12-23'))).toBe(true);
  });
});

describe('readAllRows', () => {
  const rows = Array.from({ length: 2_000 }, (_, i) => i);

  it('keeps asking until a request comes back short', async () => {
    const asked: number[] = [];
    const result = await readAllRows(async (from, to) => { asked.push(from); return { data: rows.slice(from, to + 1), error: null }; });
    expect(result.data).toEqual(rows);
    expect(asked).toEqual([0, 1_000, 2_000]);
  });

  it('gives an error, never a part of the list', async () => {
    const error = { message: 'column missing' };
    expect(await readAllRows(async (from) => (from ? { data: null, error } : { data: rows.slice(0, 1_000), error: null }))).toEqual({ data: null, error });
  });
});
