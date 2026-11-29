import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  AVAILABILITY_LINK_HOURS_DEFAULT,
  COUNTER_LINK_HOURS_DEFAULT,
  LINK_HOURS_MAX,
  LINK_HOURS_MIN,
  LINK_HOUR_PRESETS,
  REMOTE_LINK_HOURS_DEFAULT,
  formatLinkHours,
  legacyRemoteLinkDays,
  linkDeadline,
  linkHoursOrDefault,
  linkHoursProblem,
  parseLinkHours,
} from '@/lib/link-hours';
import {
  OFFER_COUNTER_BACKS_MAX,
  availabilityLinkExpiresAt,
  buyerEmailForStatus,
  counterAmountMessage,
  counterAmountProblem,
  counterBackMessage,
  counterBackProblem,
  counterBacksLeft,
  counterCeiling,
  counterExpiresAt,
  isCancelledLink,
  LINK_CANCELLED_MARK,
  offerDeleteBlock,
  offerStatusLabel,
  offerThreadSteps,
  ownerOfferTextBody,
} from '@/lib/offers';
import { buildLinkCancelledEmail, buildOfferBuyerEmail, buildOwnerOfferEmail } from '@/lib/offer-emails';
import { formatRemoteDue, invoiceLinkHours } from '@/lib/remote-sale';

const read = (...parts: string[]) => readFileSync(join(process.cwd(), ...parts), 'utf8');

// Owner, 2026-11-29: "make sure all custom buy-it-now links have a variable
// custom set expiry … as little as one hour and everything in between (whole
// hours, no minutes)".
describe('Buy-link length: whole hours 1–720', () => {
  it('takes whole hours from 1 to 720 and nothing else — never rounds', () => {
    expect(LINK_HOURS_MIN).toBe(1);
    expect(LINK_HOURS_MAX).toBe(720);
    for (const ok of [1, 2, 23, 36, 720]) expect(parseLinkHours(ok)).toBe(ok);
    expect(parseLinkHours('36')).toBe(36);
    expect(parseLinkHours(' 36 ')).toBe(36);
    for (const bad of [0, 721, 1.5, -1, '1.5', '36h', '', ' ', null, undefined, NaN, '1e2']) expect(parseLinkHours(bad)).toBeNull();
    expect(linkHoursProblem(0)).toBe('Whole hours from 1 to 720 (30 days).');
    expect(linkHoursProblem(5)).toBeNull();
  });

  it('a missing value (an older page) falls back; a bad one does not', () => {
    expect(linkHoursOrDefault(undefined, 72)).toBe(72);
    expect(linkHoursOrDefault(null, 48)).toBe(48);
    expect(linkHoursOrDefault('', 48)).toBe(48);
    expect(linkHoursOrDefault(1, 72)).toBe(1);
    expect(linkHoursOrDefault(1.5, 72)).toBeNull();
    expect(linkHoursOrDefault(0, 72)).toBeNull();
  });

  it('the chips, the starting choices, and the words', () => {
    expect([...LINK_HOUR_PRESETS]).toEqual([1, 24, 48, 72, 168]);
    expect(LINK_HOUR_PRESETS.map(formatLinkHours)).toEqual(['1 hour', '24 hours', '48 hours', '3 days', '7 days']);
    expect(formatLinkHours(36)).toBe('36 hours');
    expect(formatLinkHours(100)).toBe('100 hours');
    expect(formatLinkHours(720)).toBe('30 days');
    expect([COUNTER_LINK_HOURS_DEFAULT, AVAILABILITY_LINK_HOURS_DEFAULT, REMOTE_LINK_HOURS_DEFAULT]).toEqual([72, 48, 168]);
  });

  it('every deadline is exactly that many hours from the send', () => {
    const sent = new Date('2026-11-29T21:15:00Z');
    expect(linkDeadline(sent, 1).toISOString()).toBe('2026-11-29T22:15:00.000Z');
    expect(counterExpiresAt(sent, 5).toISOString()).toBe('2026-11-30T02:15:00.000Z');
    expect(counterExpiresAt(sent).toISOString()).toBe('2026-12-02T21:15:00.000Z');
    expect(availabilityLinkExpiresAt(sent, 2).toISOString()).toBe('2026-11-29T23:15:00.000Z');
    expect(availabilityLinkExpiresAt(sent).toISOString()).toBe('2026-12-01T21:15:00.000Z');
  });

  it('Remote Sale: link_hours first, else the older link_days; link_days only ever 3 / 7 / 14', () => {
    expect(invoiceLinkHours({ link_hours: 5, link_days: 7 })).toBe(5);
    expect(invoiceLinkHours({ link_hours: null, link_days: 14 })).toBe(336);
    expect(invoiceLinkHours({})).toBe(168);
    expect([1, 72, 120, 121, 168, 252, 253, 720].map(legacyRemoteLinkDays)).toEqual([3, 3, 3, 7, 7, 7, 14, 14]);
    // The date alone hid a 1-hour link's real end — the time is shown now.
    expect(formatRemoteDue('2026-11-29T21:15:00Z')).toBe('Nov 29, 4:15 PM');
  });
});

// Owner, 2026-11-29: "allow them to counteroffer back, like ebay's back and
// forth... dont let them counteroffer the same or lower than previous offers".
describe('buyer counter-backs', () => {
  // Owner, 2026-11-29 (2): "dont limit their counteroffer to be less than my
  // counter... if they want to offer more than my counter, let them".
  it('must be above their last offer — and may be at or above the counter', () => {
    expect(counterBackProblem(null, 1200)).toBe('missing');
    expect(counterBackProblem(1200, 1200)).toBe('not_above_last');
    expect(counterBackProblem(1100, 1200)).toBe('not_above_last');
    expect(counterBackProblem(1200.01, 1200)).toBeNull();
    expect(counterBackProblem(1325, 1200)).toBeNull();
    expect(counterBackProblem(1450, 1200)).toBeNull();
    expect(counterBackProblem(1600, 1200)).toBeNull();
    expect(counterBackMessage('not_above_last', 1200, false)).toBe('Your counter-offer has to be more than your last offer of $1,200.00.');
    expect(counterBackMessage('not_above_last', 1200, true)).toContain('mayor que su última oferta de $1,200.00');
  });

  it('a counter-back at or above your counter: no "come down" rule left, and the owner email says Accept', () => {
    // Their $1,500 beat your $1,450: the next counter is capped by today's price only.
    expect(counterAmountProblem(1550, 1500, 1600, 1450)).toBeNull();
    expect(counterCeiling(1600, 1450, 1500)).toBe(1600);
    const email = buildOwnerOfferEmail({
      offerId: 'c', productTitle: 'Chain', inventoryNumber: null, amount: 1500, listedPrice: 1600, total: 1590,
      shippingMethod: 'local-pickup', customerName: 'Mary Smith', customerEmail: 'm@example.com', customerPhone: '(239) 555-0100',
      message: null, expiresAt: null, adminUrl: 'https://x/admin/offers',
      counterBack: { yourCounter: 1450, round: 2, steps: [{ who: 'buyer', amount: 1200 }, { who: 'owner', amount: 1450 }, { who: 'buyer', amount: 1500 }] },
    });
    expect(email.text).toContain('That is at or above your last counter of $1,450.00 — Accept charges it.');
  });

  it('three counter-backs at most', () => {
    expect(OFFER_COUNTER_BACKS_MAX).toBe(3);
    expect([1, 2, 3, 4, 5].map(counterBacksLeft)).toEqual([3, 2, 1, 0, 0]);
  });

  it('the owner\'s next counter comes down: below the last counter as well as today\'s price', () => {
    expect(counterAmountProblem(1400, 1325, 1500, 1450)).toBeNull();
    expect(counterAmountProblem(1450, 1325, 1500, 1450)).toBe('not_below_last_counter');
    expect(counterAmountProblem(1325, 1325, 1500, 1450)).toBe('not_above_offer');
    expect(counterAmountProblem(1490, 1325, 1500)).toBeNull();
    expect(counterAmountMessage('not_below_last_counter', 1325, 1500, 1450)).toBe('The counter must be below your last counter of $1,450.00.');
    expect(counterCeiling(1500, 1450)).toBe(1450);
    expect(counterCeiling(1400, 1450)).toBe(1400);
    expect(counterCeiling(null, null)).toBeNull();
  });

  it('the back-and-forth reads oldest first; a first offer has none', () => {
    const first = { id: 'a', parentId: null, amount: 1200, counterAmount: 1450, round: 1 };
    expect(offerThreadSteps([], { amount: 1200, counter_amount: null, status: 'open' })).toBeNull();
    expect(offerThreadSteps([first], { amount: 1325, counter_amount: null, status: 'open' })).toEqual([
      { who: 'buyer', amount: 1200 }, { who: 'owner', amount: 1450 }, { who: 'buyer', amount: 1325 },
    ]);
    expect(offerThreadSteps([first], { amount: 1325, counter_amount: 1400, status: 'countered' })).toEqual([
      { who: 'buyer', amount: 1200 }, { who: 'owner', amount: 1450 }, { who: 'buyer', amount: 1325 }, { who: 'owner', amount: 1400 },
    ]);
  });

  it('a replaced counter: its own label, no buyer email, and it can be deleted', () => {
    expect(offerStatusLabel('counter_answered')).toBe('They countered back');
    expect(buyerEmailForStatus('counter_answered')).toBeNull();
    expect(offerDeleteBlock({ status: 'counter_answered', hold_status: 'released' })).toBeNull();
  });

  it('the counter email offers the counter-back only while one is allowed', () => {
    const base = {
      kind: 'countered' as const, isEs: false, customerName: 'Mary Smith', productTitle: '14K Rope Chain', productUrl: 'https://x/shop/1',
      amount: 1200, total: 1268.4, expiresAt: null, counterAmount: 1450, counterUrl: 'https://x/offer/counter/t', counterExpiresAt: '2026-12-02T21:15:00Z',
    };
    const yes = buildOfferBuyerEmail({ ...base, counterBackAllowed: true });
    expect(yes.text).toContain('Rather make us a counter-offer? You can from the same page, before Wed Dec 2, 4:15 PM.');
    expect(yes.html).toContain('Rather make us a counter-offer?');
    const no = buildOfferBuyerEmail({ ...base, counterBackAllowed: false });
    expect(no.text).not.toContain('counter-offer? You can');
    expect(buildOfferBuyerEmail({ ...base, isEs: true, counterBackAllowed: true }).text).toContain('¿Prefiere hacernos una contraoferta?');
  });

  it('the owner hears "countered back", with the back-and-forth and the next range', () => {
    const email = buildOwnerOfferEmail({
      offerId: 'b', productTitle: '14K Rope Chain', inventoryNumber: '212', amount: 1325, listedPrice: 1500, total: 1400.5,
      shippingMethod: 'local-pickup', customerName: 'Mary Smith', customerEmail: 'm@example.com', customerPhone: '(239) 555-0100',
      message: null, expiresAt: '2026-12-02T21:20:00Z', adminUrl: 'https://x/admin/offers',
      counterBack: { yourCounter: 1450, round: 2, steps: [{ who: 'buyer', amount: 1200 }, { who: 'owner', amount: 1450 }, { who: 'buyer', amount: 1325 }] },
    });
    expect(email.subject).toBe('Mary countered back: $1,325.00 on 14K Rope Chain');
    expect(email.text).toContain('Mary $1,200.00 → You $1,450.00 → Mary $1,325.00. Your next counter must be between $1,325.00 and $1,450.00.');
    const text = ownerOfferTextBody({ amount: 1325, title: '14K Rope Chain', inventoryNumber: '212', listedPrice: 1500, customerName: 'Mary Smith', shippingMethod: 'local-pickup', expiresAt: '2026-12-02T21:20:00Z', adminUrl: 'https://x/admin/offers', yourCounter: 1450 });
    expect(text.startsWith('NEJ counter-back: $1,325.00 on 14K Rope Chain (#212) (your counter $1,450.00).')).toBe(true);
    // A first offer reads exactly as before.
    expect(ownerOfferTextBody({ amount: 1200, title: 'X', inventoryNumber: null, listedPrice: 1500, customerName: 'M', shippingMethod: 'local-pickup', expiresAt: null, adminUrl: 'u' }).startsWith('NEJ offer: $1,200.00 on X, listed $1,500.00.')).toBe(true);
  });
});

describe('wiring', () => {
  const server = read('src', 'lib', 'offers-server.ts');

  it('the thread columns are read on their own, so every offer read works before the SQL', () => {
    const columns = server.slice(server.indexOf('export const OFFER_COLUMNS'), server.indexOf('].join'));
    expect(columns).not.toContain('parent_offer_id');
    expect(columns).not.toMatch(/'round'/);
    expect(server).toContain(".select('id, parent_offer_id, round').in('id', unique)");
  });

  it('a counter-back keeps the negotiation\'s email, links to its parent, and closes the answered counter once held', () => {
    expect(server).toContain('const email = parent ? parent.offer.customer_email : String(customer.email ?? \'\').trim();');
    expect(server).toContain('...(parent ? { parent_offer_id: parent.offer.id, round: parent.round + 1 } : {}),');
    const authorize = server.slice(server.indexOf('export async function authorizeOffer('), server.indexOf('// Notifications'));
    expect(authorize).toContain(".update({ status: 'counter_answered', notified_status: 'counter_answered', decided_at: now.toISOString() })");
    expect(authorize).toContain(".in('status', ['countered', 'counter_expired'])");
  });

  it('every link takes hours; a fresh-link email gets its own key (Resend would drop a repeat)', () => {
    expect(server).toContain('counter_expires_at: counterExpiresAt(sentAt, hours).toISOString(),');
    expect(server).toContain('counter_expires_at: availabilityLinkExpiresAt(sentAt, hours).toISOString(),');
    expect(server).toContain('idempotencyKey: `offer-${updated.id}-resend-');
    expect(server).toContain('idempotencyKey: `offer-${updated.id}-deadline-');
    const route = read('src', 'app', 'api', 'admin', 'offers', '[id]', 'route.ts');
    expect(route).toContain("await changeLinkDeadline(service, id, { hours: body?.hours, notify: body?.notify })");
    expect(route).toContain('await sendAvailabilityLink(service, id, { note: body?.note, hours: body?.hours })');
    const remote = read('src', 'app', 'api', 'admin', 'remote-sales', '[id]', 'route.ts');
    expect(remote).toContain("if (action === 'resend' || action === 'deadline') {");
  });

  it('the picker is on all three links and every "Change deadline"', () => {
    const panel = read('src', 'components', 'admin', 'OffersPanel.tsx');
    expect(panel.match(/<LinkHoursPicker /g)?.length).toBe(3);
    expect(read('src', 'components', 'admin', 'instant-sale', 'RemoteSaleForm.tsx')).toContain('<LinkHoursPicker label="Link good for"');
    expect(read('src', 'components', 'admin', 'instant-sale', 'RemoteInvoiceCard.tsx')).toContain('<LinkHoursPicker label="New deadline — from now"');
  });

  it('the buyer page: the counter-back choice and the hold go through the offer route with the token', () => {
    const client = read('src', 'components', 'offers', 'OfferCheckoutClient.tsx');
    expect(client).toContain("counterToken: counterBack ? counter?.token ?? null : null,");
    expect(read('src', 'app', 'api', 'offers', 'route.ts')).toContain('counterToken: typeof body.counterToken === \'string\'');
    expect(read('src', 'app', '[locale]', 'offer', 'counter', '[token]', 'page.tsx')).toContain('counterBack: counterBack?.allowed');
    expect(read('src', 'app', 'api', 'paypal', 'create-order', 'route.ts')).toContain("lookup.state === 'answered'");
  });

  it('the SQL adds the thread, the new status and the hours column', () => {
    const sql = read('..', 'supabase', 'offer-counter-back-link-hours-2026-11.sql');
    expect(sql).toContain('add column if not exists parent_offer_id uuid references public.product_offers(id) on delete set null');
    expect(sql).toMatch(/'counter_expired', 'counter_answered', 'item_sold'/);
    expect(sql).toContain('check (link_hours is null or link_hours between 1 and 720)');
  });
});

// Owner, 2026-11-29: "add a button within the change deadline area .. that
// allows admin to cancel buy link (basically cancels the counteroffer)... and
// also gives them a checkbox for the option to email customer letting them know".
describe('Cancel Buy link', () => {
  it('a cancelled link is an ended link with a mark — no new status, Reopen still works, deletable', () => {
    expect(LINK_CANCELLED_MARK).toBe('counter_cancelled');
    expect(isCancelledLink({ status: 'counter_expired', notified_status: 'counter_cancelled' })).toBe(true);
    expect(isCancelledLink({ status: 'counter_expired', notified_status: 'counter_expired' })).toBe(false);
    expect(isCancelledLink({ status: 'countered', notified_status: 'counter_cancelled' })).toBe(false);
    expect(offerDeleteBlock({ status: 'counter_expired', hold_status: 'released' })).toBeNull();
  });

  it('the email: no longer available, not charged — counter and availability words, EN + ES', () => {
    const base = { isEs: false, customerName: 'Mary Smith', productTitle: '14K Rope Chain', productUrl: 'https://x/shop/1', price: 1450 };
    const counter = buildLinkCancelledEmail({ ...base, kind: 'offer' });
    expect(counter.subject).toBe('This counter-offer is no longer available — 14K Rope Chain');
    expect(counter.text).toContain("We're writing to let you know the counter-offer of $1,450.00 we sent you on 14K Rope Chain is no longer available, so its link has been closed.");
    expect(counter.text).toContain('You have not been charged.');
    const availability = buildLinkCancelledEmail({ ...base, kind: 'availability' });
    expect(availability.subject).toBe('This Buy link is no longer available — 14K Rope Chain');
    expect(availability.text).toContain('the Buy link at $1,450.00 we sent you for 14K Rope Chain');
    const es = buildLinkCancelledEmail({ ...base, isEs: true, kind: 'offer' });
    expect(es.subject).toBe('Esta contraoferta ya no está disponible — 14K Rope Chain');
    expect(es.text).toContain('No se le cobró nada.');
  });

  it('wiring: only a live link; the email only when ticked; reopening clears the mark', () => {
    const server = read('src', 'lib', 'offers-server.ts');
    const fn = server.slice(server.indexOf('export async function cancelBuyLink('));
    expect(fn).toContain("if (offer.status !== 'countered') {");
    expect(fn).toContain(".update({ status: 'counter_expired', counter_expires_at: now, decided_at: now, notified_status: LINK_CANCELLED_MARK })");
    expect(fn).toContain('if (input.notify !== true) return { ok: true, offer: cancelled, emailed: null };');
    expect(server).toContain(": { notified_status: 'countered' }),");
    expect(read('src', 'app', 'api', 'admin', 'offers', '[id]', 'route.ts')).toContain("await cancelBuyLink(service, id, { notify: body?.notify })");
    const panel = read('src', 'components', 'admin', 'OffersPanel.tsx');
    expect(panel).toContain('Cancel Buy link');
    expect(panel).toContain("Email {first} that it&apos;s no longer available");
    expect(panel).toContain("notify: action === 'deadline' ? deadlineNotify : action === 'cancel-link' ? cancelNotify : undefined,");
    expect(panel).toContain("{isCancelledLink(offer) ? 'Link cancelled' : offerStatusLabel(offer.status, offer.kind)}");
  });
});
