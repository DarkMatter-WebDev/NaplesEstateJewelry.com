import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { guestOrderEmail, LISTED_PAYMENT_STATUSES, literalLike, orderDay, orderProgress, safeNextPath, type TrackingScan } from '@/lib/account-orders';
import { loadAccountOrders } from '@/lib/account-orders-server';

type Row = Parameters<typeof orderProgress>[0];
const order = (over: Partial<Row> = {}): Row => ({
  payment_status: 'paid', order_status: 'completed', fulfillment_status: 'shipped', shipping_method: 'shipping',
  shipping_carrier: 'USPS', tracking_number: '9400000000000000000000', created_at: '2026-12-22T15:00:00Z', ...over,
});
const scan = (over: Partial<TrackingScan> = {}): TrackingScan => ({
  tracking_number: '9400 0000 0000 0000 0000 00', carrier: 'USPS', status: 'in_transit', last_event_at: '2026-12-24T10:00:00-05:00',
  last_event_city: 'FORT MYERS', last_event_state: 'FL', delivered_at: null, created_at: '2026-12-23T18:00:00Z', ...over,
});

describe('order status for customers', () => {
  it('a moving package: plain words, steps with dates, place and tracking link', () => {
    const p = orderProgress(order(), scan(), false);
    expect(p.line).toBe('On its way · USPS');
    expect(p.steps.map((s) => [s.label, s.date, s.done])).toEqual([
      ['Order placed', 'Dec 22', true], ['Shipped', 'Dec 23', true], ['On its way', 'Dec 24', true], ['Delivered', null, false],
    ]);
    expect(p.place).toBe('Fort Myers, FL');
    expect(p.trackingUrl).toContain('9400000000000000000000');
  });
  it('delivered, in both languages', () => {
    const done = scan({ status: 'delivered', delivered_at: '2026-12-26T14:00:00-05:00' });
    expect(orderProgress(order(), done, false).line).toBe('Delivered Dec 26');
    expect(orderProgress(order(), done, true).line).toBe('Entregado 26 dic');
  });
  it('without scans, or with scans for another number, it stops at Shipped with no invented date', () => {
    for (const s of [null, scan({ tracking_number: '1Z999', status: 'delivered' })]) {
      const p = orderProgress(order(), s, false);
      expect(p.line).toBe('Shipped · USPS');
      expect(p.steps.filter((x) => x.done)).toHaveLength(2);
      expect(p.steps[1].date).toBeNull();
    }
    // Followed only after it was delivered: the ship day is unknown.
    expect(orderProgress(order(), scan({ created_at: '2026-12-30T00:00:00Z' }), false).steps[1].date).toBeNull();
  });
  it('pickup, local delivery, not shipped yet', () => {
    expect(orderProgress(order({ shipping_method: 'pickup', fulfillment_status: 'picked_up' }), null, false)).toMatchObject({ line: 'Picked up at our store', tone: 'done', trackingUrl: null });
    expect(orderProgress(order({ shipping_method: 'local_delivery' }), null, false).line).toBe('On its way');
    expect(orderProgress(order({ fulfillment_status: 'pending', tracking_number: null }), null, false).line).toBe('Preparing your order');
  });
  it('a held, released, cancelled or refunded order never reads as on its way or paid', () => {
    expect(orderProgress(order({ payment_status: 'authorized', fulfillment_status: 'pending' }), null, false).line).toBe('Payment in review');
    expect(orderProgress(order({ payment_status: 'voided' }), null, false).line).toBe('Cancelled, not charged');
    expect(orderProgress(order({ order_status: 'cancelled' }), scan(), false).line).toBe('Cancelled');
    expect(orderProgress(order({ payment_status: 'refunded' }), scan(), false)).toMatchObject({ line: 'Refunded', steps: [] });
  });
  it('days are the shop’s own', () => expect(orderDay('2026-12-23T03:00:00Z', false, true)).toBe('Dec 22, 2026'));
});

describe('which orders an account may see', () => {
  it('matches guest orders on a confirmed email only, and never for an admin', () => {
    expect(guestOrderEmail({ email: 'Buyer@Example.com', email_confirmed_at: '2026-12-27' }, false)).toBe('buyer@example.com');
    expect(guestOrderEmail({ email: 'buyer@example.com', email_confirmed_at: undefined }, false)).toBeNull();
    expect(guestOrderEmail({ email: 'info@example.com', email_confirmed_at: '2026-12-27' }, true)).toBeNull();
    expect(literalLike('a_b%c@x.com')).toBe('a\\_b\\%c@x.com');
    for (const s of ['unpaid', 'pending', 'failed']) expect(LISTED_PAYMENT_STATUSES as readonly string[]).not.toContain(s);
  });

  function fake(rows: Record<string, unknown>[], fail = false) {
    const calls: string[][] = [];
    const service = { from: (table: string) => {
      const call = [table]; calls.push(call);
      const query: Record<string, unknown> = {};
      for (const m of ['select', 'is', 'in', 'order', 'limit', 'eq', 'ilike']) query[m] = (...args: unknown[]) => { call.push(`${m}:${JSON.stringify(args)}`); return query; };
      query.then = (ok: (v: unknown) => unknown) => ok({
        data: table === 'orders' ? (call.some((c) => c.startsWith('ilike')) ? rows : []) : [], error: fail ? { message: 'down' } : null,
      });
      return query;
    } };
    return { service: service as never, calls };
  }
  const user = { id: 'u1', email: 'a_b@x.com', email_confirmed_at: '2026-12-27' };

  it('always limits by this user, hides deleted and unpaid, and drops a near-match email', async () => {
    const base = { ...order(), id: '1', order_number: 'N1', order_items: [], internal_notes: 'secret', user_id: null };
    const { service, calls } = fake([{ ...base, customer_email: 'A_B@x.com' }, { ...base, id: '2', customer_email: 'acb@x.com' }]);
    const result = await loadAccountOrders(service, user, { isAdmin: false, isEs: false });
    expect(result.map((o) => o.id)).toEqual(['1']);
    expect(JSON.stringify(result)).not.toMatch(/secret|user_id|payment_reference/);
    const reads = calls.filter((c) => c[0] === 'orders').map((c) => c.join(' '));
    expect(reads).toHaveLength(2);
    expect(reads[0]).toContain('eq:["user_id","u1"]');
    expect(reads[1]).toContain('is:["user_id",null]');
    for (const r of reads) expect(r).toContain('is:["deleted_at",null] in:["payment_status"');
  });
  it('a failed read is an error, never "No orders yet"', async () => {
    await expect(loadAccountOrders(fake([], true).service, user, { isAdmin: false, isEs: false })).rejects.toThrow('down');
  });
  it('nothing here writes to an order', () => {
    expect(readFileSync(join(process.cwd(), 'src/lib/account-orders-server.ts'), 'utf8')).not.toMatch(/\.(update|insert|upsert|delete|rpc)\(/);
  });
});

describe('back to checkout after creating an account', () => {
  it('accepts only paths on this site', () => {
    expect(safeNextPath('/es/checkout')).toBe('/es/checkout');
    expect(safeNextPath('/account?taxExempt=start')).toBe('/account?taxExempt=start');
    for (const bad of ['//evil.com', '/\\evil.com', 'https://evil.com', 'checkout', '', null]) expect(safeNextPath(bad)).toBeNull();
  });
  it('checkout passes itself along, and the email link comes back to it', () => {
    const src = (path: string) => readFileSync(join(process.cwd(), 'src', path), 'utf8');
    expect(src('components/checkout/CheckoutGate.tsx')).toContain('/account/sign-up?next=${encodeURIComponent(checkoutHref)}');
    expect(src('app/[locale]/account/sign-up/page.tsx')).toContain('emailRedirectTo: `${window.location.origin}${next}`');
    expect(src('app/[locale]/account/sign-in/page.tsx')).toContain('safeNextPath(');
  });
});
