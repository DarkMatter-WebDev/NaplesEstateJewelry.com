import { describe, expect, it } from 'vitest';
import { orderItemTitle, orderLineDate, orderLineItems, orderLineTag } from '@/lib/order-line';

type TagOrder = Parameters<typeof orderLineTag>[0];
const label = (over: Partial<TagOrder>) =>
  orderLineTag({ payment_status: 'paid', order_status: 'completed', fulfillment_status: 'shipped', shipping_method: 'shipping', ...over })?.label ?? null;

describe('One-line orders (2026-12-23)', () => {
  it('has no tag when the order is paid and handed over', () => {
    expect(label({})).toBeNull();
    expect(label({ fulfillment_status: 'picked_up', shipping_method: 'pickup' })).toBeNull();
    expect(label({ payment_status: 'partially_refunded' })).toBeNull();
  });

  it('says what is left to do even though a paid order is already "completed"', () => {
    expect(label({ fulfillment_status: 'pending' })).toBe('To ship');
    expect(label({ fulfillment_status: 'packed' })).toBe('To ship');
    expect(label({ fulfillment_status: 'pending', shipping_method: 'pickup' })).toBe('For pickup');
    expect(label({ fulfillment_status: 'pending', shipping_method: 'local_delivery' })).toBe('To deliver');
  });

  it('puts the money before the shipping', () => {
    expect(label({ payment_status: 'unpaid', fulfillment_status: 'pending', order_status: 'open' })).toBe('Unpaid');
    expect(label({ payment_status: 'pending', fulfillment_status: 'pending' })).toBe('Unpaid');
    expect(label({ payment_status: 'authorized', fulfillment_status: 'pending' })).toBe('Review');
    expect(label({ payment_status: 'failed' })).toBe('Payment failed');
  });

  it('never lets a dead order look like a finished sale', () => {
    expect(label({ payment_status: 'refunded' })).toBe('Refunded');
    expect(label({ order_status: 'refunded' })).toBe('Refunded');
    expect(label({ order_status: 'cancelled', payment_status: 'unpaid' })).toBe('Cancelled');
    expect(label({ payment_status: 'voided' })).toBe('Not charged');
  });

  it('a sale lost to a dispute says so, open or closed (2026-12-28)', () => {
    const shipped = { payment_status: 'paid', order_status: 'completed', fulfillment_status: 'shipped', shipping_method: 'shipping' } as TagOrder;
    for (const open of [true, false]) expect(orderLineTag(shipped, open, true)).toEqual({ label: 'Disputed & refunded', tone: 'dispute' });
    expect(orderLineTag(shipped, true)?.label).toBe('Dispute');
  });

  it('names the first item and counts the rest', () => {
    expect(orderLineItems(['Ring'])).toEqual({ first: 'Ring', more: 0 });
    expect(orderLineItems(['Ring', 'Brooch', 'Chain'])).toEqual({ first: 'Ring', more: 2 });
    expect(orderLineItems([])).toEqual({ first: 'No items', more: 0 });
    expect(orderItemTitle({ title_snapshot: 'Spoon', quantity: 3 })).toBe('3 × Spoon');
    expect(orderItemTitle({ title_snapshot: 'Spoon' })).toBe('Spoon');
  });

  it('dates by the Naples day and adds the year only when it is not this one', () => {
    expect(orderLineDate('2026-12-23T03:30:00Z', '2026-12-23')).toEqual({ day: 'Dec 22', year: null });
    expect(orderLineDate('2026-12-31T20:00:00Z', '2027-01-02')).toEqual({ day: 'Dec 31', year: '2026' });
  });
});
