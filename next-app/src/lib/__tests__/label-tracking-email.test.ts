import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const send = vi.fn();
vi.mock('resend', () => ({ Resend: class { emails = { send }; } }));

import OrderLabelPurchase from '@/components/admin/OrderLabelPurchase';
import { sendLabelTrackingEmail } from '@/lib/order-update-email-server';

// Buying a label emails the customer the tracking number by itself (owner,
// 2026-12-31): before, a window waited for a click behind the label's PDF tab.
const admin = { id: 'admin-1', email: 'owner@example.com' };

function client(order: Record<string, unknown> | null) {
  const saved: Record<string, unknown>[] = [];
  const row = { data: order, error: null };
  const read = { eq: () => ({ single: async () => row, maybeSingle: async () => row }) };
  return {
    saved,
    client: {
      from: () => ({
        select: () => read,
        insert: (value: Record<string, unknown>) => {
          saved.push(value);
          return { select: () => ({ single: async () => ({ data: { id: 'mail-1' }, error: null }), maybeSingle: async () => ({ data: { id: 'mail-1' }, error: null }) }) };
        },
      }),
    } as unknown as SupabaseClient,
  };
}
const order = { order_number: 'NEJ-1', customer_name: 'Ann Lee', customer_email: 'ann@example.com', shipping_carrier: 'USPS Priority Mail', tracking_number: '9410836208192274676430' };

beforeEach(() => {
  vi.stubEnv('RESEND_API_KEY', 'test');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  send.mockReset();
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe('the email sent when a label is bought', () => {
  it('goes to the customer with the number, and is kept in Email History', async () => {
    send.mockResolvedValue({ data: { id: 'r1' }, error: null });
    const db = client(order);
    const result = await sendLabelTrackingEmail(db.client, 'o1', admin);
    expect(result).toMatchObject({ sent: true, email: { recipient: 'ann@example.com', status: 'shipped' } });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0].to).toBe('ann@example.com');
    expect(send.mock.calls[0][0].text.replace(/\s/g, '')).toContain('9410836208192274676430');
    expect(db.saved[0]).toMatchObject({ order_id: 'o1', email_type: 'fulfillment_update', status: 'shipped', recipient: 'ann@example.com' });
  });

  it('a refused email is reported, never thrown, and not logged as sent', async () => {
    send.mockResolvedValue({ data: null, error: { message: 'down' } });
    const db = client(order);
    expect(await sendLabelTrackingEmail(db.client, 'o1', admin)).toEqual({ sent: false, error: 'Could not send update email.' });
    expect(db.saved).toEqual([]);
  });

  it('no customer email: nothing is sent', async () => {
    expect(await sendLabelTrackingEmail(client({ ...order, customer_email: null }).client, 'o1', admin)).toMatchObject({ sent: false });
    expect(send).not.toHaveBeenCalled();
  });

  it('a silent email service does not hold back the label', async () => {
    vi.useFakeTimers();
    send.mockReturnValue(new Promise(() => {}));
    const waiting = sendLabelTrackingEmail(client(order).client, 'o1', admin);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await waiting).toMatchObject({ sent: false, error: expect.stringContaining('check Email History') });
  });

  it('the route emails after the buy, and only skips when told to', () => {
    const route = readFileSync('src/app/api/admin/orders/[id]/label/route.ts', 'utf8');
    expect(route).toContain('body?.emailCustomer === false ? null : await sendLabelTrackingEmail(service, id, user)');
    expect(route.indexOf('await buyOrderLabel(')).toBeLessThan(route.indexOf('await sendLabelTrackingEmail('));
  });
});

describe('what the Bought label says', () => {
  const label = { id: 'l1', bought_at: '2026-12-31T20:00:00Z', service: 'Priority', tracking_number: '94', postage: 9, insurance_fee: 0, insurance_value: 0, weight_oz: 8, easypost_shipment_id: 'shp_1' };
  const render = (emails: unknown[]) => renderToStaticMarkup(createElement(OrderLabelPurchase, {
    order: { ...order, id: 'o1', fulfillment_status: 'shipped', payment_status: 'paid', shipping_method: 'shipping', shipping_address: {}, subtotal: 100, discount: 0, shipping_fee: 25 },
    gift: null, initialLabel: label, enabled: true, keyMode: 'production', onBought: () => {}, onVoided: () => {}, onSendEmail: () => {}, emails,
  } as never));
  const mail = { email_type: 'fulfillment_update', status: 'shipped', recipient: 'ann@example.com' };

  it('sent, or not yet with a button', () => {
    expect(render([{ ...mail, created_at: '2026-12-31T20:00:05Z' }])).toContain('Tracking email sent to ann@example.com');
    const none = render([]);
    expect(none).toContain('The customer has not been emailed the tracking number.');
    expect(none).toContain('Send tracking email');
  });

  it('an email about an earlier, voided label does not count', () => {
    expect(render([{ ...mail, created_at: '2026-12-30T20:00:00Z' }])).toContain('has not been emailed');
  });
});
