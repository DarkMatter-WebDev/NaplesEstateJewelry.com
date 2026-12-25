import { describe, expect, it } from 'vitest';
import { buildAdminToday, orderWaiting, parseOrderWaiting, timeLeft, type TodayOrder } from '@/lib/admin-today';
import type { MarketplaceSaleRecord } from '@/lib/marketplace-sale-records';

const now = new Date('2026-12-25T18:00:00Z');
const dayStart = '2026-12-25T05:00:00.000Z';
const inHours = (hours: number) => new Date(now.getTime() + hours * 3_600_000).toISOString();

const order = (over: Partial<TodayOrder> = {}): TodayOrder => ({
  total: 100, refund_amount: 0, payment_status: 'paid', order_status: 'completed',
  fulfillment_status: 'picked_up', shipping_method: 'pickup', created_at: '2026-12-01T15:00:00Z', ...over,
} as TodayOrder);

const build = (over: Partial<Parameters<typeof buildAdminToday>[0]> = {}) =>
  buildAdminToday({ now, dayStart, orders: [], marketplace: [], offerEnds: [], messages: 0, bought: 0, ...over });

describe('orderWaiting', () => {
  it('follows the tag on the Orders list', () => {
    expect(orderWaiting(order({ payment_status: 'authorized', fulfillment_status: 'pending' }))).toBe('review');
    expect(orderWaiting(order({ fulfillment_status: 'pending', shipping_method: 'shipping' }))).toBe('ship');
    expect(orderWaiting(order({ fulfillment_status: 'packed', shipping_method: 'local_delivery' }))).toBe('deliver');
    expect(orderWaiting(order({ fulfillment_status: 'pending' }))).toBe('pickup');
  });

  it('is null for done, unpaid, cancelled and refunded orders', () => {
    expect(orderWaiting(order())).toBeNull();
    expect(orderWaiting(order({ payment_status: 'unpaid', fulfillment_status: 'pending' }))).toBeNull();
    expect(orderWaiting(order({ order_status: 'cancelled', fulfillment_status: 'pending' }))).toBeNull();
    expect(orderWaiting(order({ payment_status: 'refunded', fulfillment_status: 'pending' }))).toBeNull();
  });

  it('reads the address safely', () => {
    expect(parseOrderWaiting('ship')).toBe('ship');
    expect(parseOrderWaiting('offers')).toBeNull();
    expect(parseOrderWaiting(['ship'])).toBeNull();
  });
});

describe('timeLeft', () => {
  it('gives the soonest, rounded down', () => {
    expect(timeLeft([inHours(9.9)], now)).toBe('9 h left');
    expect(timeLeft([inHours(30), inHours(9.9)], now)).toBe('first: 9 h left');
    expect(timeLeft([inHours(0.5)], now)).toBe('30 min left');
    expect(timeLeft([inHours(-1)], now)).toBe('time is up');
    expect(timeLeft([null], now)).toBeNull();
  });
});

describe('buildAdminToday', () => {
  it('is empty on a quiet day', () => {
    expect(build()).toEqual({ day: 'Fri, Dec 25', items: [], waiting: 0, sold: { amount: 0, count: 0 }, bought: 0 });
  });

  it('puts what runs out first, leaves zeros out and adds up the flag', () => {
    const today = build({
      orders: [
        order({ fulfillment_status: 'pending', shipping_method: 'shipping' }),
        order({ fulfillment_status: 'pending', shipping_method: 'shipping' }),
        order({ payment_status: 'authorized', fulfillment_status: 'pending', hold_expires_at: inHours(19.2) }),
      ],
      offerEnds: [inHours(9.1)],
      messages: 3,
      bought: 2,
    });
    expect(today.items.map(({ label, count, timeLeft: left }) => [label, count, left])).toEqual([
      ['Payment to approve', 1, '19 h left'],
      ['Offer to answer', 1, '9 h left'],
      ['To ship', 2, null],
      ['New messages', 3, null],
    ]);
    expect(today.waiting).toBe(7);
    expect(today.bought).toBe(2);
  });

  it('counts only paid sales from the Naples day, eBay and Etsy included', () => {
    const sale = (soldAt: string) => ({ soldAt, total: 50, status: 'sold' }) as MarketplaceSaleRecord;
    const today = build({
      orders: [
        order({ created_at: '2026-12-25T05:00:00Z' }),
        order({ created_at: '2026-12-25T04:59:59Z' }),
        order({ created_at: '2026-12-25T15:00:00Z', payment_status: 'authorized' }),
      ],
      marketplace: [sale('2026-12-25T12:00:00Z'), sale('2026-12-24T12:00:00Z')],
    });
    expect(today.sold).toEqual({ amount: 150, count: 2 });
  });
});
