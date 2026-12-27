import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { applePayBillingRequest, cardBillingRequest, googlePayBillingRequest } from '@/lib/card-billing';
import { addressDifference, billingNotProvided, billingView, cardCheckLines, savedBillingFromRequest, withSavedBilling } from '@/lib/order-billing';
import { DEFAULT_PAYMENT_REVIEW_SETTINGS, extractPaymentChecks, scoreRisk } from '@/lib/payment-review';

// Billing address on every order (owner, 2026-12-27, billing mockup 1).

const ship = { line1: '1200 Sample Avenue', line2: 'Unit 4', city: 'Naples', state: 'FL', postal_code: '34102', country: 'United States' };
const other = { line1: '88 Example Rd', line2: null, city: 'Atlanta', state: 'GA', postal_code: '30303', country: 'United States' };
const typed = cardBillingRequest({ addressLine1: '88 Example Rd', adminArea2: 'Atlanta', adminArea1: 'GA', postalCode: '30303', countryCode: 'US' }, false);
const base = { shippingMethod: 'priority-insured', shippingAddress: ship, isGift: false };

describe('savedBillingFromRequest', () => {
  it('"same as shipping" still saves a full address, with its source', () => {
    expect(savedBillingFromRequest({ ...base, paymentMethod: 'card', billing: { source: 'same_as_shipping' } })).toEqual({ ...ship, source: 'same_as_shipping' });
  });
  it('never copies shipping on a gift or a pickup, where the box is not offered', () => {
    const billing = { source: 'same_as_shipping' };
    expect(savedBillingFromRequest({ ...base, isGift: true, paymentMethod: 'card', billing })).toBeNull();
    expect(savedBillingFromRequest({ ...base, shippingMethod: 'local-pickup', paymentMethod: 'card', billing })).toBeNull();
  });
  it('saves a typed address; an incomplete or missing one is unknown, not guessed', () => {
    expect(savedBillingFromRequest({ ...base, paymentMethod: 'card', billing: typed })).toEqual({ ...other, source: 'typed' });
    expect(savedBillingFromRequest({ ...base, paymentMethod: 'card', billing: { ...typed, city: '' } })).toBeNull();
    expect(savedBillingFromRequest({ ...base, paymentMethod: 'card', billing: undefined })).toBeNull();
    expect(savedBillingFromRequest({ ...base, paymentMethod: undefined, billing: typed })).toBeNull();
  });
  it('PayPal / Venmo is "not provided", even if the browser sends an address', () => {
    expect(savedBillingFromRequest({ ...base, paymentMethod: 'paypal', billing: typed })).toEqual({ source: 'not_provided', method: 'paypal' });
  });
  it('Apple Pay and Google Pay save the address they give, or "not provided"', () => {
    const apple = applePayBillingRequest({ addressLines: ['88 Example Rd'], locality: 'Atlanta', administrativeArea: 'GA', postalCode: '30303', countryCode: 'US' });
    expect(savedBillingFromRequest({ ...base, paymentMethod: 'apple_pay', billing: apple })).toEqual({ ...other, source: 'apple_pay' });
    expect(savedBillingFromRequest({ ...base, paymentMethod: 'apple_pay', billing: applePayBillingRequest(undefined) })).toEqual({ source: 'not_provided', method: 'apple_pay' });
    const google = googlePayBillingRequest({ info: { billingAddress: { address1: '1 Rue X', locality: 'Paris', postalCode: '75001', countryCode: 'fr' } } });
    expect(savedBillingFromRequest({ ...base, paymentMethod: 'google_pay', billing: google })).toMatchObject({ line1: '1 Rue X', country: 'FR', source: 'google_pay' });
    expect(savedBillingFromRequest({ ...base, paymentMethod: 'google_pay', billing: googlePayBillingRequest({}) })).toEqual({ source: 'not_provided', method: 'google_pay' });
  });
  it('keeps only address fields, whatever else is sent', () => {
    const saved = savedBillingFromRequest({ ...base, paymentMethod: 'card', billing: { ...typed, number: '4111111111111111', cvv: '123' } });
    expect(Object.keys(saved ?? {}).sort()).toEqual(['city', 'country', 'line1', 'line2', 'postal_code', 'source', 'state']);
  });
});

describe('addressDifference', () => {
  it('names what differs, the biggest first', () => {
    expect(addressDifference(ship, other)).toBe('Different state: billing GA, shipping FL.');
    expect(addressDifference(ship, { ...ship, city: 'Marco Island' })).toBe('Different city: billing Marco Island, shipping Naples.');
    expect(addressDifference(ship, { ...ship, postal_code: '34109' })).toBe('Different ZIP code: billing 34109, shipping 34102.');
    expect(addressDifference(ship, { ...ship, line2: 'Unit 5' })).toBe('Different street address or unit.');
    expect(addressDifference(ship, { ...ship, country: 'CA' })).toBe('Different country: billing CA, shipping US.');
  });
  it('the same place written another way matches', () => {
    expect(addressDifference(ship, { line1: '1200 sample ave.', line2: '#4', city: 'NAPLES', state: 'Florida', postal_code: '34102-1234', country: 'US' })).toBeNull();
    expect(addressDifference(ship, { ...ship, line1: '1200 Sample Ave Apt 4', line2: null })).toBeNull();
  });
  it('nothing to compare is no warning', () => {
    expect(addressDifference(ship, null)).toBeNull();
    expect(addressDifference(ship, billingNotProvided('paypal'))).toBeNull();
    expect(addressDifference({ line1: null, country: 'United States' }, other)).toBeNull();
  });
});

describe('billingView + cardCheckLines', () => {
  it('older orders read "not recorded"; methods that share none read "not provided"', () => {
    expect(billingView(null, 'card')).toMatchObject({ status: 'not_recorded', lines: [] });
    expect(billingView(billingNotProvided('paypal'), null)).toMatchObject({ status: 'not_provided', note: 'Paid with PayPal, which didn’t share one' });
    expect(billingView(billingNotProvided('paypal'), 'venmo').note).toContain('Venmo');
    expect(billingView(billingNotProvided('in_store'), null).note).toBe('In-store sale');
    expect(billingView({ ...ship, source: 'same_as_shipping' }, 'card')).toEqual({ status: 'saved', lines: ['1200 Sample Avenue', 'Unit 4', 'Naples, FL 34102'], note: 'Customer chose “same as shipping”' });
  });
  it('says AVS and CVV in words', () => {
    const read = (avsCode: string | null, cvvCode: string | null, source = 'card') => cardCheckLines({ avsCode, cvvCode, source }, true).map((l) => `${l.tone}:${l.text}`);
    expect(read('Y', 'M')).toEqual(['good:Street and ZIP match the bank', 'good:Security code matches']);
    expect(read('Z', 'N')).toEqual(['warn:Only the ZIP matches the bank', 'warn:Security code does not match']);
    expect(read('N', 'P')).toEqual(['warn:Address does not match the bank', 'warn:Security code could not be checked']);
    expect(read(null, null, 'paypal')).toEqual(['none:No card check on this payment']);
    expect(cardCheckLines(null, true)[0].text).toBe('Not recorded');
    expect(cardCheckLines(null, false)[0].text).toBe('No card check on this payment');
  });
});

describe('payment review reads what PayPal really sends', () => {
  const raw = {
    payment_source: { card: { brand: 'VISA', last_digits: '1111', bin_details: { bin_country_code: 'GB' } } },
    purchase_units: [{ payments: { authorizations: [{ status: 'CREATED', processor_response: { avs_code: 'Y', cvv_code: 'M', response_code: '0000' } }] } }],
  };
  const score = (billing: unknown) => scoreRisk({
    total: 400, shippingMethod: 'shipping', shippingState: 'FL', shippingPostal: '34102', shippingCountry: 'US',
    checks: withSavedBilling(extractPaymentChecks(raw), billing), context: null, attemptsLastHour: 1, otherOrdersLastDay: 0, flagged: [], firstOrder: true,
  }, DEFAULT_PAYMENT_REVIEW_SETTINGS);

  it('a card from another country is seen (bin_country_code)', () => {
    expect(score(null).signals.map((s) => s.key)).toEqual(['card_foreign']);
  });
  it('billing against shipping uses the address saved on the order', () => {
    expect(score(other).signals.map((s) => s.key)).toContain('bill_ship_state');
    expect(score(ship).passed.map((s) => s.key)).toContain('bill_ship');
    expect(score(billingNotProvided('paypal')).passed.map((s) => s.key)).not.toContain('bill_ship');
  });
});

describe('every payment path saves it', () => {
  const read = (...p: string[]) => readFileSync(join(process.cwd(), 'src', ...p), 'utf8');
  it('checkout, pay links and offers', () => {
    expect(read('app', 'api', 'paypal', 'create-order', 'route.ts').match(/billing_address: orderBillingAddress/g)).toHaveLength(2);
    expect(read('app', 'api', 'pay', '[token]', 'create-order', 'route.ts')).toContain('billing_address: savedBillingFromRequest(');
    expect(read('lib', 'offers-server.ts')).toContain('billing_address: await loadOfferBilling(service, offer.id)');
  });
  it('no path writes a bare null any more', () => {
    for (const file of ['in-store-sales', 'remote-sales', 'trade-in-sales']) {
      expect(read('app', 'api', 'admin', file, 'route.ts')).not.toContain('billing_address: null');
    }
  });
});
