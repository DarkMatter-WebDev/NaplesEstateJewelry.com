import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// "Send payment link" on a failed website order (owner, payment-link mockup 1, 2026-12-30).

const fake = vi.hoisted(() => ({
  tables: {} as Record<string, unknown>,
  writes: [] as { table: string; kind: string; values: Record<string, unknown> }[],
  paypal: null as unknown,
  invoice: null as null | Record<string, unknown>,
  emails: 0,
  emailOk: true,
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/paypal', () => ({
  paypalConfigured: () => true,
  getPayPalOrder: async () => { if (!fake.paypal) throw new Error('PayPal is down'); return fake.paypal; },
}));
vi.mock('@/lib/order-language-server', () => ({ loadOrderLanguage: async () => 'en' }));
vi.mock('@/lib/order-invoices', () => ({ upsertOrderInvoice: async () => null }));
vi.mock('@/lib/admin-auth', () => ({ requireAdmin: async () => ({ user: { id: 'admin', email: 'owner@example.com' } }) }));
vi.mock('@/lib/instant-sale-server', () => ({ recordOfflinePayment: vi.fn() }));
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: () => service }));
vi.mock('@/lib/remote-sale-server', () => ({
  newPayToken: () => 'n'.repeat(32),
  findRemoteInvoiceById: async () => fake.invoice && { invoice: fake.invoice, order: { id: ORDER_ID, total: 188 }, items: [], state: fake.invoice.cancelled_at ? 'cancelled' : 'open' },
  cardData: () => ({ id: 'link', state: 'open', payUrl: 'https://www.naplesestatejewelry.com/pay/web-x', expiresAt: '2027-01-06T14:40:00Z', sentCount: 0 }),
  sendRemoteInvoiceEmail: async () => { fake.emails += 1; return fake.emailOk ? { ok: true } : { ok: false, error: 'No mail today.' }; },
}));

import {
  DEFAULT_LINK_WAYS,
  amountLine,
  attemptLine,
  canSendPaymentLink,
  defaultLinkMessage,
  isWebOrderLinkToken,
  linkSmsHref,
  linkTextMessage,
  parsePaymentLinkRequest,
  readPaymentAttempt,
  webOrderLinkToken,
} from '../order-payment-link';
import { loadPaymentLinkState, sendPaymentLink } from '../order-payment-link-server';
import { saleFormKind } from '../sale-edit';
import { orderLineTag } from '../order-line';
import { POST } from '@/app/api/admin/remote-sales/[id]/route';

const ORDER_ID = '11111111-1111-4111-8111-111111111111';
const read = (...path: string[]) => readFileSync(join(process.cwd(), 'src', ...path), 'utf8');

const service = {
  from(table: string) {
    let kind = 'select';
    const chain: Record<string, unknown> = {};
    const result = () => {
      if (kind === 'upsert' && table === 'remote_sale_invoices') {
        fake.invoice = { id: 'link', ...fake.writes[fake.writes.length - 1].values };
        return { data: { id: 'link' }, error: null };
      }
      if (table === 'remote_sale_invoices') return { data: fake.invoice ? { id: 'link' } : null, error: null };
      return { data: fake.tables[table] ?? null, error: null };
    };
    for (const name of ['select', 'eq', 'in', 'is', 'limit', 'order']) chain[name] = () => chain;
    for (const name of ['update', 'upsert', 'insert']) {
      chain[name] = (values: Record<string, unknown>) => { kind = name; fake.writes.push({ table, kind: name, values }); return chain; };
    }
    chain.maybeSingle = chain.single = async () => result();
    chain.then = (resolve: (value: unknown) => unknown) => Promise.resolve(result()).then(resolve);
    return chain;
  },
} as never;

const declined = {
  payment_source: { apple_pay: { card: { brand: 'AMEX', last_digits: '1234' } } },
  purchase_units: [{ payments: { authorizations: [{ status: 'DENIED', create_time: '2026-12-29T16:44:00Z' }] } }],
};
const order = {
  id: ORDER_ID, order_number: 'NEJ-1', customer_name: 'Mary Collins', customer_email: 'mary@example.com', customer_phone: '(239) 404-8505',
  subtotal: 163, discount: 0, tax: 0, shipping_fee: 25, total: 188, payment_method: 'paypal', payment_status: 'unpaid', order_status: 'open',
  internal_notes: null, deleted_at: null, paypal_capture_id: null, paypal_order_id: 'PP1', shipping_method: 'shipping', shipping_address: { state: 'DC' },
  created_at: '2026-12-29T16:41:00Z',
  order_items: [{ product_id: 'p1', title_snapshot: 'Silver Salt Cellars', image_snapshot: null, quantity: 1, created_at: 'a' }],
};
const request = { orderId: ORDER_ID, via: 'email' as const, email: 'mary@example.com', phone: '(239) 404-8505', ways: DEFAULT_LINK_WAYS, hours: 168, message: 'Hi' };
const admin = { id: 'admin', email: 'owner@example.com' };

beforeEach(() => {
  fake.tables = { orders: order, products: [{ id: 'p1', status: 'available', quantity: 1 }] };
  fake.writes = [];
  fake.paypal = declined;
  fake.invoice = null;
  fake.emails = 0;
  fake.emailOk = true;
});

describe('which orders can take a link', () => {
  it('an unpaid or failed website order only', () => {
    expect(canSendPaymentLink(order)).toBe(true);
    expect(canSendPaymentLink({ ...order, payment_status: 'failed' })).toBe(true);
    for (const payment_status of ['paid', 'authorized', 'voided', 'refunded']) expect(canSendPaymentLink({ ...order, payment_status })).toBe(false);
    expect(canSendPaymentLink({ ...order, paypal_capture_id: 'CAP' })).toBe(false);
    expect(canSendPaymentLink({ ...order, deleted_at: '2026-12-30' })).toBe(false);
    expect(canSendPaymentLink({ ...order, payment_method: 'invoice' })).toBe(false);
    expect(canSendPaymentLink({ ...order, internal_notes: 'Remote sale · Zelle' })).toBe(false);
  });

  it('not while the customer may still be at the checkout', async () => {
    fake.tables.orders = { ...order, created_at: new Date().toISOString() };
    fake.paypal = { payment_source: { paypal: {} } };
    expect(await loadPaymentLinkState(service, ORDER_ID)).toBeNull();
    fake.paypal = declined;
    expect(await loadPaymentLinkState(service, ORDER_ID)).not.toBeNull();
  });
});

describe('the website order stays a website order', () => {
  const token = webOrderLinkToken('a'.repeat(32));

  it('the token carries the mark, fits the table and the page, and a Remote sale token never matches', () => {
    expect(isWebOrderLinkToken(token)).toBe(true);
    expect(token).toMatch(/^[A-Za-z0-9_-]{32,64}$/);
    expect(isWebOrderLinkToken(`web-${'a'.repeat(28)}`)).toBe(false);
    expect(isWebOrderLinkToken(null)).toBe(false);
  });

  it('Edit order keeps its small window, even once recorded as paid by Zelle', () => {
    expect(saleFormKind({ payment_method: 'paypal', web_link: true })).toBeNull();
    expect(saleFormKind({ payment_method: 'remote_zelle', web_link: true })).toBeNull();
    expect(saleFormKind({ payment_method: 'paypal', remote_invoice: true })).toBe('remote');
  });

  it('is left out of the Instant Sale list, whose Cancel invoice cancels the order', () => {
    expect(read('lib', 'remote-sale-server.ts')).toContain(".not('pay_token', 'like', 'web-%')");
  });

  it('Turn off link never cancels the order; a Remote sale invoice still does', async () => {
    const press = () => POST(new Request('http://x', { method: 'POST', body: JSON.stringify({ action: 'cancel' }) }), { params: Promise.resolve({ id: 'link' }) });
    const orderWrites = () => fake.writes.filter((write) => write.table === 'orders');
    fake.invoice = { id: 'link', pay_token: token, cancelled_at: null };
    expect((await press()).status).toBe(200);
    expect(fake.writes[0]).toMatchObject({ table: 'remote_sale_invoices', values: { cancelled_at: expect.any(String) } });
    expect(orderWrites()).toEqual([]);
    fake.invoice = { id: 'link', pay_token: 'r'.repeat(32), cancelled_at: null };
    await press();
    expect(orderWrites()).toHaveLength(1);
  });

  it('an old checkout tab closing leaves a live link on, and the link never reuses the declined PayPal order', () => {
    const cancel = read('app', 'api', 'paypal', 'cancel-order', 'route.ts');
    expect(cancel.indexOf("from('remote_sale_invoices')")).toBeGreaterThan(0);
    expect(cancel.indexOf("from('remote_sale_invoices')")).toBeLessThan(cancel.indexOf("order_status: 'cancelled'"));
    expect(read('app', 'api', 'pay', '[token]', 'create-order', 'route.ts')).toContain('body?.newPayPalOrder === true || webOrder');
  });
});

describe('what happened to the payment', () => {
  it('reads the decline off PayPal', () => {
    const attempt = readPaymentAttempt(declined);
    expect(attemptLine(attempt)).toBe('Apple Pay, American Express ending 1234, declined Dec 29 at 11:44 AM.');
    expect(attemptLine(readPaymentAttempt({ payment_source: { card: { brand: 'VISA', last_digits: '1111' } } }, 'failed'))).toBe('Visa ending 1111, declined.');
  });

  it('never calls an unfinished payment declined', () => {
    expect(attemptLine(readPaymentAttempt({ payment_source: { paypal: {} } }))).toBe('The customer started to pay but did not finish.');
  });

  it('still works when PayPal does not answer', async () => {
    fake.paypal = null;
    expect((await loadPaymentLinkState(service, ORDER_ID))?.attempt).toEqual({ declined: false, method: null, at: null });
  });

  it('the Orders list says "Payment failed"', () => {
    expect(orderLineTag({ payment_status: 'failed', order_status: 'open', fulfillment_status: 'pending', shipping_method: 'shipping' })).toEqual({ label: 'Payment failed', tone: 'alert' });
  });
});

describe('the wording', () => {
  const state = { customerName: 'Mary Collins', isEs: false, attempt: readPaymentAttempt(declined), items: [{ title: 'Silver Salt Cellars', image: null }], total: 188 };

  it('the message names only the ways that are ticked', () => {
    expect(defaultLinkMessage(state, DEFAULT_LINK_WAYS)).toBe('Hi Mary, your card did not go through and you were not charged. Here is a direct link to finish your order. You can use a different card, PayPal or Zelle.');
    expect(defaultLinkMessage(state, { ...DEFAULT_LINK_WAYS, zelle: false })).toContain('You can use a different card or PayPal.');
    expect(defaultLinkMessage({ ...state, attempt: { declined: false, method: null, at: null } }, DEFAULT_LINK_WAYS)).toContain('your order was not finished');
    for (const isEs of [true, false]) expect(defaultLinkMessage({ ...state, isEs }, { online: true, zelle: true, phone: true, check: true }).length).toBeLessThanOrEqual(300);
  });

  it('the text has the link, the total and the last day', () => {
    const text = linkTextMessage(state, { payUrl: 'https://naplesestatejewelry.com/pay/web-abc', expiresAt: '2027-01-06T14:40:00Z', ways: DEFAULT_LINK_WAYS });
    expect(text).toBe("Hi Mary, it's Chris at Naples Estate Jewelry. Your card did not go through and you were not charged. Here is a direct link for the Silver Salt Cellars, $188.00: naplesestatejewelry.com/pay/web-abc It works until Jan 6. You can use a different card, PayPal or Zelle.");
    expect(linkSmsHref('239-404-8505', 'Hi & bye')).toBe('sms:+12394048505?&body=Hi%20%26%20bye');
    expect(linkSmsHref('12', 'Hi')).toBeNull();
  });

  it('shows the money the way the mockup does', () => {
    expect(amountLine({ itemsTotal: 163, shippingFee: 25, tax: 0, ships: true, shipState: 'DC' })).toBe('$163.00 + $25.00 insured shipping, no tax to DC');
    expect(amountLine({ itemsTotal: 100, shippingFee: 0, tax: 6, ships: false, shipState: null })).toBe('$100.00 + $6.00 tax');
  });
});

describe('sending', () => {
  it('checks what the window sends', () => {
    expect(parsePaymentLinkRequest(request)).toEqual({ value: request });
    const problem = (change: object) => (parsePaymentLinkRequest({ ...request, ...change }) as { error?: string }).error;
    expect(problem({ email: '' })).toContain('email');
    expect(problem({ email: '', via: 'text' })).toBeUndefined();
    expect(problem({ via: 'text', phone: '' })).toContain('cell');
    expect(problem({ via: 'text', phone: '12' })).toContain('10 digits');
    expect(problem({ phone: '12' })).toBeUndefined();
    expect(problem({ hours: 0 })).toBeTruthy();
    expect(problem({ ways: { zelle: true } })).toContain('Pay online');
    expect(problem({ message: 'x'.repeat(301) })).toContain('300');
  });

  it('emails the link on the same order and opens it again', async () => {
    fake.tables.orders = { ...order, order_status: 'cancelled' };
    const result = await sendPaymentLink(service, request, admin);
    expect(result).toMatchObject({ ok: true, emailed: true });
    expect(fake.emails).toBe(1);
    expect(fake.writes.find((write) => write.table === 'orders')?.values).toMatchObject({ order_status: 'open', fulfillment_status: 'pending', payment_status: 'unpaid' });
    const link = fake.writes.find((write) => write.kind === 'upsert')!.values;
    expect(isWebOrderLinkToken(link.pay_token as string)).toBe(true);
    expect(link).toMatchObject({ order_id: ORDER_ID, cancelled_at: null, link_hours: 168, link_days: 7, pay_online: true, pay_zelle: true, pay_phone: true, pay_check: false });
  });

  it('Text the link emails nobody', async () => {
    expect(await sendPaymentLink(service, { ...request, via: 'text' }, admin)).toMatchObject({ ok: true, emailed: false, emailError: null });
    expect(fake.emails).toBe(0);
  });

  it('says so when the email fails, and keeps the link', async () => {
    fake.emailOk = false;
    expect(await sendPaymentLink(service, request, admin)).toMatchObject({ ok: true, emailed: false, emailError: 'No mail today.' });
  });

  it('refuses a sold item, a paid order and a second link, writing nothing', async () => {
    fake.tables.products = [{ id: 'p1', status: 'sold', quantity: 0 }];
    expect(await sendPaymentLink(service, request, admin)).toMatchObject({ ok: false, error: expect.stringContaining('sold') });
    fake.tables.products = [{ id: 'p1', status: 'available', quantity: 1 }];
    fake.tables.orders = { ...order, payment_status: 'paid' };
    expect(await sendPaymentLink(service, request, admin)).toMatchObject({ ok: false });
    fake.tables.orders = order;
    fake.invoice = { id: 'link', pay_token: webOrderLinkToken('b'.repeat(32)), cancelled_at: null };
    expect(await sendPaymentLink(service, request, admin)).toMatchObject({ ok: false, error: expect.stringContaining('already') });
    expect(fake.writes).toEqual([]);
    expect(fake.emails).toBe(0);
  });
});
