import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { orderLineTag } from '@/lib/order-line';
import { disputeAlert, disputeAlertKeys, disputeHistory, disputeView, normalizePayPalDispute, refundLock, type PayPalDispute } from '@/lib/paypal-disputes';

// PayPal disputes (owner, 2026-12-27, dispute mockup 1 + extra locks).

const mocks = vi.hoisted(() => ({ list: vi.fn(), get: vi.fn(), sendEmail: vi.fn(), textOwner: vi.fn() }));
vi.mock('@/lib/paypal', () => ({ listPayPalDisputes: mocks.list, getPayPalDispute: mocks.get }));
vi.mock('@/lib/payment-review-server', () => ({ sendEmail: mocks.sendEmail, textOwner: mocks.textOwner }));
import { recordDisputeEvent, refundBlockedByDispute } from '@/lib/paypal-disputes-server';

const dispute = (over: Partial<PayPalDispute> = {}): PayPalDispute => ({
  dispute_id: 'PP-1', order_id: 'o1', status: 'WAITING_FOR_SELLER_RESPONSE', stage: 'CHARGEBACK', channel: 'EXTERNAL', reason: 'UNAUTHORISED', outcome: null,
  amount: '1299.00', money_held: true, respond_by: '2027-01-02T04:59:59.000Z', opened_at: '2026-12-22T10:12:18Z', paypal_at: '2026-12-22T10:19:32Z', history: [], alerts: {}, ...over,
});
const shipped = { order_number: 'NEJ-1', customer_name: 'Jane Sample', fulfillment_status: 'shipped', shipping_method: 'shipping' };
const waiting = { ...shipped, fulfillment_status: 'pending' };
const closed = (outcome: string | null) => dispute({ status: 'RESOLVED', outcome });
const raw = { dispute_id: 'PP-1', status: 'UNDER_REVIEW', create_time: '2026-12-22T10:12:18Z', update_time: '2026-12-22T10:16:00Z', dispute_amount: { value: '1299.00', currency_code: 'USD' }, disputed_transactions: [{ seller_transaction_id: 'CAP' }] };

describe('reading PayPal', () => {
  it('keeps what the shop needs and nothing about the buyer', () => {
    const read = normalizePayPalDispute({ ...raw, fund_movements: [{ reason: 'HOLD_PLACED', party: 'SELLER' }], disputed_transactions: [{ seller_transaction_id: 'CAP', buyer: { name: 'Private' } }] });
    expect(read).toMatchObject({ dispute_id: 'PP-1', amount: 1299, money_held: true, capture_id: 'CAP', respond_by: null, paypal_at: '2026-12-22T10:16:00Z' });
    expect(JSON.stringify(read)).not.toContain('Private');
    expect(normalizePayPalDispute({ status: 'OPEN' })).toBeNull();
  });
});

// The shape PayPal really sent on 2026-12-28: decided and paid, status still UNDER_REVIEW.
const move = (type: string, reason: string, value: string) => ({ type, reason, party: 'SELLER', amount: { value, currency_code: 'USD' } });
const settled = {
  ...raw,
  adjudications: [{ type: 'RECOVER_FROM_SELLER', reason: 'INELIGIBLE_SELLER_PROTECTION_POLICY', adjudication_time: '2026-12-28T04:00:41Z' }],
  fund_movements: [move('DEBIT', 'HOLD_PLACED', '1260.00'), move('CREDIT', 'HOLD_RELEASED', '1260.00'), move('DEBIT', 'DISPUTE_SETTLEMENT', '1299.00'), move('DEBIT', 'CHARGEBACK_FEE', '20.00')],
};
const decided = (over: Partial<PayPalDispute> = {}) => dispute({ status: 'UNDER_REVIEW', outcome: 'DECIDED_FOR_CUSTOMER', money_held: false, respond_by: null, ...over });

describe('decided for the customer while PayPal still says under review', () => {
  it('is read from the decision and the money together', () => {
    expect(normalizePayPalDispute(settled)).toMatchObject({ status: 'UNDER_REVIEW', outcome: 'DECIDED_FOR_CUSTOMER', amount: 1299, money_held: false });
    // One without the other is not a decision.
    expect(normalizePayPalDispute({ ...settled, adjudications: [] })?.outcome).toBeNull();
    expect(normalizePayPalDispute({ ...settled, fund_movements: [move('DEBIT', 'HOLD_PLACED', '1260.00')] })).toMatchObject({ outcome: null, money_held: true });
    // Given back, or a newer decision the other way.
    expect(normalizePayPalDispute({ ...settled, fund_movements: [...settled.fund_movements, move('CREDIT', 'DISPUTE_SETTLEMENT', '1299.00')] })?.outcome).toBeNull();
    expect(normalizePayPalDispute({ ...settled, adjudications: [{ type: 'PAYOUT_TO_SELLER', adjudication_time: '2026-12-29T04:00:00Z' }, ...settled.adjudications] })?.outcome).toBeNull();
    // PayPal's own result wins once it closes.
    expect(normalizePayPalDispute({ ...settled, status: 'RESOLVED', dispute_outcome: { outcome_code: 'RESOLVED_SELLER_FAVOUR' } })?.outcome).toBe('RESOLVED_SELLER_FAVOUR');
    expect(normalizePayPalDispute({ ...settled, status: 'RESOLVED' })?.outcome).toBeNull();
  });
  it('says so in the box and the history', () => {
    expect(disputeView(decided(), shipped)).toEqual({ tone: 'red', heading: 'PayPal decided for the customer', lead: 'PayPal took back $1,299.00. Don’t refund it again.' });
    expect(disputeView(decided(), waiting)).toMatchObject({ heading: 'Dispute open: don’t ship this order', lead: expect.stringContaining('PayPal decided for the customer') });
    expect(disputeView(decided({ status: 'WAITING_FOR_SELLER_RESPONSE' }), shipped).heading).toContain('answer in PayPal');
    const history = [{ event: '1', at: '2026-12-27T15:00:00Z', status: 'UNDER_REVIEW', outcome: null }, { event: '2', at: '2026-12-28T04:03:59Z', status: 'UNDER_REVIEW', outcome: 'DECIDED_FOR_CUSTOMER' }];
    expect(disputeHistory(decided({ history })).at(-1)?.text).toBe('PayPal decided for the customer');
  });
  it('alerts once when decided, again when closed', () => {
    expect(disputeAlertKeys(decided({ alerts: { opened: 'x' } }))).toEqual({ kind: 'decided', keys: ['decided'] });
    expect(disputeAlertKeys(decided())).toEqual({ kind: 'decided', keys: ['decided', 'opened'] });
    expect(disputeAlertKeys(decided({ alerts: { opened: 'x', decided: 'x' } }))).toBeNull();
    expect(disputeAlertKeys({ ...closed('RESOLVED_BUYER_FAVOUR'), alerts: { opened: 'x', decided: 'x' } })?.kind).toBe('closed');
    const alert = disputeAlert('decided', decided(), shipped, 'URL');
    expect(alert.text).toBe("NEJ: PayPal DECIDED FOR THE CUSTOMER on NEJ-1 and took back $1,299.00. Don't refund it again. URL");
    expect(alert).toMatchObject({ heading: 'PayPal decided for the customer', lead: 'PayPal took back $1,299.00. Don’t refund it again.', warning: null });
    expect(disputeAlert('decided', decided(), waiting, 'URL').text).toContain("Don't ship it.");
    expect(disputeAlert('decided', decided(), waiting, 'URL').text).toMatch(/^[\x20-\x7e]+$/);
  });
  it('refunds stay locked', () => {
    expect(refundLock([decided()])?.detail).toContain('already took the money');
  });
});

describe('the box', () => {
  it('says what to do, with the date in Naples time and only when PayPal gives one', () => {
    expect(disputeView(dispute(), shipped)).toMatchObject({ tone: 'red', heading: 'Dispute open: answer in PayPal by Jan 1' });
    expect(disputeView(dispute({ respond_by: null }), shipped).heading).toBe('Dispute open: answer in PayPal');
    expect(disputeView(dispute(), waiting)).toMatchObject({ tone: 'red', heading: 'Dispute open: don’t ship this order', lead: 'It hasn’t shipped. Answer in PayPal by Jan 1.' });
    expect(disputeView(dispute(), { ...waiting, shipping_method: 'pickup' }).heading).toContain('hand over');
    expect(disputeView(dispute({ status: 'UNDER_REVIEW' }), shipped)).toMatchObject({ tone: 'amber', heading: 'Dispute open: PayPal is reviewing' });
    expect(disputeView(dispute({ status: 'UNDER_REVIEW', money_held: false }), shipped).lead).not.toContain('on hold');
    expect(disputeView(closed('RESOLVED_SELLER_FAVOUR'), shipped)).toMatchObject({ tone: 'green', lead: 'You keep the $1,299.00.' });
    expect(disputeView(closed('RESOLVED_BUYER_FAVOUR'), shipped)).toMatchObject({ tone: 'grey', heading: 'Dispute closed: the customer got the money' });
    expect(disputeView(closed(null), shipped).heading).toBe('Dispute closed: check the result in PayPal');
  });
  it('history has no repeats and never claims an alert that was not sent', () => {
    const at = (event: string, status: string, outcome: string | null = null) => ({ event, at: `2026-12-2${event}T10:00:00Z`, status, outcome });
    const history = [at('2', 'UNDER_REVIEW'), at('3', 'WAITING_FOR_SELLER_RESPONSE'), at('4', 'UNDER_REVIEW'), at('5', 'UNDER_REVIEW'), at('6', 'RESOLVED', 'RESOLVED_SELLER_FAVOUR')];
    expect(disputeHistory(dispute({ history, alerts: { opened: 'not sent' } })).map((l) => l.text)).toEqual(['Dispute opened.', 'PayPal needs your answer', 'PayPal is reviewing', 'Closed, you won']);
    expect(disputeHistory(dispute({ history, alerts: { opened: '2026-12-22' } }))[0].text).toBe('Dispute opened. Alert sent to you.');
  });
  it('the tag comes before every other, even Refunded', () => {
    expect(orderLineTag({ payment_status: 'refunded', order_status: 'refunded', fulfillment_status: 'shipped', shipping_method: 'shipping' }, true)).toEqual({ label: 'Dispute', tone: 'dispute' });
  });
});

describe('refund lock', () => {
  it('open, lost and unclear cases lock; only a win unlocks', () => {
    expect(refundLock([])).toBeNull();
    for (const outcome of ['RESOLVED_SELLER_FAVOUR', 'CANCELED_BY_BUYER']) expect(refundLock([closed(outcome)])).toBeNull();
    for (const outcome of ['RESOLVED_BUYER_FAVOUR', 'RESOLVED_WITH_PAYOUT', 'NONE', 'SOMETHING_NEW', null]) expect(refundLock([closed(outcome)])).not.toBeNull();
    for (const status of ['OPEN', 'UNDER_REVIEW', 'WAITING_FOR_BUYER_RESPONSE', 'OTHER']) expect(refundLock([dispute({ status })])).not.toBeNull();
    expect(refundLock([closed('RESOLVED_SELLER_FAVOUR'), dispute()])).not.toBeNull();
  });
  const service = (rows: unknown[] | null) => ({ from: () => ({ select: () => ({ eq: async () => ({ data: rows }) }) }) }) as never;
  beforeEach(() => { vi.resetAllMocks(); vi.spyOn(console, 'error').mockImplementation(() => {}); });
  it('asks PayPal: a dispute the site has not heard of still blocks', async () => {
    mocks.list.mockResolvedValue([raw]);
    expect(await refundBlockedByDispute(service(null), 'o1', 'CAP')).toMatchObject({ status: 409 });
  });
  it('looks up how a closed case ended, and PayPal beats an out-of-date copy', async () => {
    mocks.list.mockResolvedValue([{ ...raw, status: 'RESOLVED' }]);
    mocks.get.mockResolvedValue({ ...raw, status: 'RESOLVED', dispute_outcome: { outcome_code: 'RESOLVED_SELLER_FAVOUR' } });
    expect(await refundBlockedByDispute(service([dispute()]), 'o1', 'CAP')).toBeNull();
    mocks.get.mockResolvedValue({ ...raw, status: 'RESOLVED', dispute_outcome: { outcome_code: 'RESOLVED_BUYER_FAVOUR' } });
    expect(await refundBlockedByDispute(service([]), 'o1', 'CAP')).toMatchObject({ status: 409 });
  });
  it('an open case already decided still blocks, and says why', async () => {
    mocks.list.mockResolvedValue([raw]);
    const refused = await refundBlockedByDispute(service([decided()]), 'o1', 'CAP');
    expect(refused).toMatchObject({ status: 409, error: expect.stringContaining('already took the money') });
  });
  it('cannot ask PayPal = no refund', async () => {
    mocks.list.mockRejectedValue(new Error('down'));
    expect(await refundBlockedByDispute(service([]), 'o1', 'CAP')).toMatchObject({ status: 503 });
  });
  it('no dispute = the refund goes ahead', async () => {
    mocks.list.mockResolvedValue([]);
    expect(await refundBlockedByDispute(service([]), 'o1', 'CAP')).toBeNull();
  });
});

describe('alerts', () => {
  it('opened, needs an answer, closed; nothing else, and nothing twice', () => {
    expect(disputeAlertKeys(dispute())).toMatchObject({ kind: 'opened', keys: ['opened', expect.stringContaining('answer:')] });
    expect(disputeAlertKeys(dispute({ status: 'UNDER_REVIEW' }))).toEqual({ kind: 'opened', keys: ['opened'] });
    expect(disputeAlertKeys(dispute({ status: 'UNDER_REVIEW', alerts: { opened: 'x' } }))).toBeNull();
    const asked = disputeAlertKeys(dispute({ alerts: { opened: 'x' } }));
    expect(asked?.kind).toBe('answer');
    expect(disputeAlertKeys(dispute({ alerts: { opened: 'x', [asked!.keys[0]]: 'x' } }))).toBeNull();
    expect(disputeAlertKeys({ ...closed('NONE'), alerts: { opened: 'x' } })?.kind).toBe('closed');
    expect(disputeAlertKeys({ ...closed('NONE'), alerts: { opened: 'x', closed: 'x' } })).toBeNull();
  });
  it('words', () => {
    expect(disputeAlert('opened', dispute(), shipped, 'URL').text).toBe("NEJ: DISPUTE opened on NEJ-1, $1,299.00. Don't refund it on the site. Answer in PayPal by Jan 1. URL");
    expect(disputeAlert('opened', dispute(), waiting, 'URL').text).toContain("Don't ship it.");
    expect(disputeAlert('closed', closed('RESOLVED_SELLER_FAVOUR'), shipped, 'URL').text).toBe('NEJ: dispute CLOSED on NEJ-1, $1,299.00. You won, you keep the money. URL');
    // A curly quote would double the text message's length.
    for (const kind of ['opened', 'answer', 'closed'] as const) expect(disputeAlert(kind, dispute(), waiting, 'URL').text).toMatch(/^[\x20-\x7e]+$/);
  });

  const service = (row: PayPalDispute, calls: string[]) => ({
    rpc: async (name: string, args: Record<string, unknown>) => { calls.push(`${name}:${args.p_key ?? args.p_event_id}`); return { data: name === 'record_paypal_dispute' ? row : true, error: null }; },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: shipped }) }) }) }),
  }) as never;
  beforeEach(() => vi.resetAllMocks());
  it('sends one text and one email', async () => {
    mocks.sendEmail.mockResolvedValue(true); mocks.textOwner.mockResolvedValue(true);
    await recordDisputeEvent(service(dispute(), []), 'o1', 'e1', raw);
    expect(mocks.sendEmail).toHaveBeenCalledTimes(1);
    expect(mocks.textOwner).toHaveBeenCalledTimes(1);
  });
  it('neither went out = given back and thrown, so PayPal sends the update again', async () => {
    mocks.sendEmail.mockResolvedValue(false); mocks.textOwner.mockResolvedValue(false);
    const calls: string[] = [];
    await expect(recordDisputeEvent(service(dispute(), calls), 'o1', 'e1', raw)).rejects.toThrow('not sent');
    expect(calls.filter((c) => c.startsWith('release'))).toHaveLength(2);
  });
});

describe('wiring', () => {
  const read = (...p: string[]) => readFileSync(join(process.cwd(), 'src', ...p), 'utf8');
  it('a dispute never overwrites the payment record or repeats the old note', () => {
    const webhook = read('app', 'api', 'paypal', 'webhook', 'route.ts');
    expect(webhook).toContain('await recordDisputeEvent(service, internalOrderId, eventId, resource)');
    expect(webhook).not.toContain("p_event: 'dispute'");
  });
  it('the refund route checks before the money moves', () => {
    const route = read('app', 'api', 'admin', 'orders', '[id]', 'refund', 'route.ts');
    expect(route.indexOf('await refundBlockedByDispute(')).toBeGreaterThan(0);
    expect(route.indexOf('await refundBlockedByDispute(')).toBeLessThan(route.indexOf('await refundPayPalCapture('));
  });
});
