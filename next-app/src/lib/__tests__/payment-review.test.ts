import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PAYMENT_REVIEW_SETTINGS,
  exceedsOnlineLimit,
  extractPaymentChecks,
  holdExpiresAt,
  parseNetlifyGeo,
  parseSettingsInput,
  paymentBlocksFulfillment,
  reminderDue,
  scoreRisk,
  shouldAlertOwner,
  shouldAutoCapture,
  stateCode,
  type PaymentChecks,
  type RiskInput,
} from '@/lib/payment-review';

// Payment review (owner, 2026-12-17): every online payment is a HOLD the owner
// approves; these are the pure rules behind the risk score and the settings.

const S = DEFAULT_PAYMENT_REVIEW_SETTINGS;

function checks(patch: Partial<PaymentChecks> = {}): PaymentChecks {
  return {
    source: 'card', cardBrand: 'VISA', cardLast4: '1111', cardType: 'CREDIT', cardCountry: 'US',
    billingState: 'FL', billingPostal: '34102', billingCountry: 'US',
    payerEmail: null, payerCountry: null, payerStatus: null,
    threeDS: null, avsCode: 'Y', cvvCode: 'M', responseCode: '0000',
    sellerProtection: 'NOT_ELIGIBLE', authorizationStatus: 'CREATED', authorizationStatusReason: null,
    ...patch,
  };
}
function input(patch: Partial<RiskInput> = {}): RiskInput {
  return {
    total: 400, shippingMethod: 'shipping', shippingState: 'Florida', shippingPostal: '34102', shippingCountry: 'US',
    checks: checks(), context: { ip: '1.2.3.4', country: 'US', region: 'FL', city: 'Naples', botCheck: 'passed' },
    attemptsLastHour: 1, otherOrdersLastDay: 0, flagged: [], firstOrder: true,
    ...patch,
  };
}

describe('scoreRisk', () => {
  it('a clean Florida card order is Low with no warning signs', () => {
    const r = scoreRisk(input(), S);
    expect(r.level).toBe('low');
    expect(r.score).toBe(0);
    expect(r.signals).toEqual([]);
    expect(r.passed.length).toBeGreaterThan(0);
  });

  it('no single weak sign makes an order High', () => {
    const singles: Array<Partial<RiskInput>> = [
      { checks: checks({ avsCode: 'N' }) },
      { checks: checks({ cvvCode: 'N' }) },
      { checks: checks({ cardCountry: 'GB' }) },
      { checks: checks({ billingState: 'NY' }) },
      { context: { ip: null, country: 'NG', region: null, city: null, botCheck: 'passed' } },
      { context: { ip: null, country: 'US', region: 'FL', city: null, botCheck: 'failed' } },
      { attemptsLastHour: 6 },
      { otherOrdersLastDay: 3 },
      { total: 9000 },
    ];
    for (const patch of singles) {
      const r = scoreRisk(input(patch), S);
      expect(r.level, JSON.stringify(patch)).not.toBe('high');
    }
  });

  it('several signs together reach High, and a flagged customer alone is High', () => {
    const r = scoreRisk(input({
      checks: checks({ avsCode: 'N', billingState: 'NY', cardCountry: 'GB' }),
      context: { ip: null, country: 'NG', region: null, city: null, botCheck: 'passed' },
    }), S);
    expect(r.level).toBe('high');
    expect(r.signals.map((s) => s.key)).toEqual(expect.arrayContaining(['bill_ship_state', 'avs_no_match']));
    expect(scoreRisk(input({ flagged: ['email'] }), S).level).toBe('high');
  });

  it('pickup orders are not scored on a shipping-state mismatch', () => {
    const r = scoreRisk(input({ shippingMethod: 'pickup', checks: checks({ billingState: 'NY' }) }), S);
    expect(r.signals.find((s) => s.key === 'bill_ship_state')).toBeUndefined();
  });

  it('the thresholds come from settings', () => {
    const r = scoreRisk(input({ checks: checks({ avsCode: 'N' }) }), { ...S, moderateFrom: 10, highFrom: 20 });
    expect(r.level).toBe('low');
  });
});

describe('extractPaymentChecks', () => {
  it('keeps only brand + last 4 of a card and reads the processor codes', () => {
    const c = extractPaymentChecks({
      payment_source: { card: { brand: 'VISA', last_digits: '4242', type: 'CREDIT', bin_details: { issuing_country_code: 'US' }, billing_address: { admin_area_1: 'FL', postal_code: '34102', country_code: 'US' } } },
      purchase_units: [{ payments: { authorizations: [{ id: 'A1', status: 'CREATED', processor_response: { avs_code: 'Y', cvv_code: 'M', response_code: '0000' }, seller_protection: { status: 'ELIGIBLE' } }] } }],
    });
    expect(c).toMatchObject({ source: 'card', cardBrand: 'VISA', cardLast4: '4242', avsCode: 'Y', cvvCode: 'M', sellerProtection: 'ELIGIBLE', authorizationStatus: 'CREATED' });
    expect(JSON.stringify(c)).not.toMatch(/\b\d{13,19}\b/);
  });

  it('a bare { data_only } 3-D Secure answer counts as not run; a real one is kept', () => {
    expect(extractPaymentChecks({ payment_source: { card: { last_digits: '1111', authentication_result: { data_only: false } } } }).threeDS).toBeNull();
    expect(extractPaymentChecks({ payment_source: { card: { authentication_result: { liability_shift: 'POSSIBLE', three_d_secure: { enrollment_status: 'Y', authentication_status: 'Y' } } } } }).threeDS)
      .toEqual({ enrollment: 'Y', authentication: 'Y', liabilityShift: 'POSSIBLE' });
  });

  it('reads a PayPal wallet payer', () => {
    const c = extractPaymentChecks({ payment_source: { paypal: { email_address: 'b@x.com', account_status: 'VERIFIED', address: { country_code: 'US' } } } });
    expect(c).toMatchObject({ source: 'paypal', payerEmail: 'b@x.com', payerStatus: 'VERIFIED', payerCountry: 'US', threeDS: null });
  });
});

describe('settings', () => {
  it('defaults: review everything, $10,000 online limit, 72 h hold, signature from $500', () => {
    expect(S).toMatchObject({ reviewAll: true, maxOnlineOrder: 10000, holdHours: 72, signatureFrom: 500, alertOver: 2500, scaAlways: true });
  });

  it('parseSettingsInput rejects a hold over 72 h, High not above Moderate, and auto-capture with no amount', () => {
    const base = { ...S, reviewLine: '2500', maxOnlineOrder: '10000', moderateFrom: '3', highFrom: '6', holdHours: '72' };
    expect('settings' in parseSettingsInput(base)).toBe(true);
    expect(parseSettingsInput({ ...base, holdHours: '96' })).toHaveProperty('error');
    expect(parseSettingsInput({ ...base, highFrom: '3' })).toHaveProperty('error');
    expect(parseSettingsInput({ ...base, reviewAll: false, autoCaptureUnder: '' })).toHaveProperty('error');
    const blank = parseSettingsInput({ ...base, maxOnlineOrder: '' });
    expect('settings' in blank && blank.settings.maxOnlineOrder).toBeNull();
  });

  it('exceedsOnlineLimit: over $10,000 asks for a wire; blank = no limit', () => {
    expect(exceedsOnlineLimit(10000, S)).toBe(false);
    expect(exceedsOnlineLimit(10000.01, S)).toBe(true);
    expect(exceedsOnlineLimit(50000, { maxOnlineOrder: null })).toBe(false);
  });
});

describe('hold clock, auto-capture, alerts, fulfillment lock', () => {
  const t0 = new Date('2026-12-17T15:00:00Z');
  const hours = (h: number) => new Date(t0.getTime() + h * 3600_000);

  it('the hold never runs past 72 h', () => {
    expect(holdExpiresAt(t0, { holdHours: 72 }).getTime()).toBe(hours(72).getTime());
    expect(holdExpiresAt(t0, { holdHours: 500 }).getTime()).toBe(hours(72).getTime());
  });

  it('reminders at 24 h and 48 h, once each, never after the hold ends', () => {
    const end = hours(72);
    expect(reminderDue(t0, 0, end, hours(23))).toBeNull();
    expect(reminderDue(t0, 0, end, hours(25))).toBe(1);
    expect(reminderDue(t0, 1, end, hours(30))).toBeNull();
    expect(reminderDue(t0, 1, end, hours(49))).toBe(2);
    expect(reminderDue(t0, 2, end, hours(60))).toBeNull();
    expect(reminderDue(t0, 0, end, hours(73))).toBeNull();
  });

  it('auto-capture only when review-all is off, Low, and under the amount', () => {
    expect(shouldAutoCapture('low', 100, S)).toBe(false);
    const on = { reviewAll: false, autoCaptureUnder: 250 };
    expect(shouldAutoCapture('low', 100, on)).toBe(true);
    expect(shouldAutoCapture('low', 300, on)).toBe(false);
    expect(shouldAutoCapture('moderate', 100, on)).toBe(false);
  });

  it('alerts on High or over $2,500', () => {
    expect(shouldAlertOwner('high', 100, S)).toBe(true);
    expect(shouldAlertOwner('low', 2600, S)).toBe(true);
    expect(shouldAlertOwner('moderate', 2400, S)).toBe(false);
  });

  it('a held or released payment blocks fulfillment; in-store orders keep today\'s behaviour', () => {
    expect(paymentBlocksFulfillment('authorized', 'paypal')).toBe(true);
    expect(paymentBlocksFulfillment('voided', 'paypal')).toBe(true);
    expect(paymentBlocksFulfillment('paid', 'paypal')).toBe(false);
    expect(paymentBlocksFulfillment('unpaid', 'cash')).toBe(false);
  });
});

describe('helpers', () => {
  it('stateCode and parseNetlifyGeo', () => {
    expect(stateCode('Florida')).toBe('FL');
    expect(stateCode('fl')).toBe('FL');
    const header = Buffer.from(JSON.stringify({ city: 'Naples', country: { code: 'US' }, subdivision: { code: 'FL' } })).toString('base64');
    expect(parseNetlifyGeo(header)).toEqual({ country: 'US', region: 'FL', city: 'Naples' });
    expect(parseNetlifyGeo('garbage')).toEqual({ country: null, region: null, city: null });
  });
});

describe('wiring', () => {
  const read = (...p: string[]) => readFileSync(join(process.cwd(), ...p), 'utf8');
  it('every checkout PayPal order is AUTHORIZE-intent and the SDK matches', () => {
    const route = read('src', 'app', 'api', 'paypal', 'create-order', 'route.ts');
    expect(route.match(/intent: 'AUTHORIZE'/g)?.length).toBeGreaterThanOrEqual(2);
    expect(read('src', 'app', 'api', 'pay', '[token]', 'create-order', 'route.ts')).toContain("intent: 'AUTHORIZE'");
    expect(read('src', 'components', 'checkout', 'paypal-sdk.ts')).toContain("intent: 'authorize'");
  });
  it('approve / reject need an explicit confirm and a signed-in admin — no email link approves', () => {
    const route = read('src', 'app', 'api', 'admin', 'orders', '[id]', 'payment-review', 'route.ts');
    expect(route).toContain('requireAdmin()');
    expect(route).toContain("body?.confirm !== true");
    expect(read('src', 'lib', 'payment-review-emails.ts')).not.toMatch(/action=approve|approve\?token/);
  });
});
