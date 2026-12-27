import { addressFields, addressIsEmpty, type EditableAddress } from '@/lib/order-edit';
import { isPickupMethod } from '@/lib/card-billing';
import type { PaymentChecks } from '@/lib/payment-review';
import { isUnitedStatesCountry, normalizeUsState, normalizeUsZip } from '@/lib/us-address';

/**
 * The billing address saved on every order (owner, 2026-12-27, billing mockup 1).
 * Pure rules, no I/O. `orders.billing_address` keeps the address sent to PayPal
 * plus `source`, where it came from. How it works:
 * project-docs/features/billing-address.md.
 *
 * ⛔ Never copy the shipping address in unless the buyer ticked "same as
 * shipping". A method that shares none is saved as `not_provided`; NULL means
 * an order from before this was saved ("Not recorded"). Nothing is guessed.
 * ⛔ Addresses only: no card number or security code ever passes through here.
 */

export type SavedBilling = Record<string, string | null>;

const MAX_FIELD = 160;

function obj(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}
function text(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, MAX_FIELD) : '';
}

export function billingNotProvided(method: 'paypal' | 'apple_pay' | 'google_pay' | 'in_store' | 'invoice' | 'manual'): SavedBilling {
  return { source: 'not_provided', method };
}

/**
 * The value for `orders.billing_address`, from the browser's request. NULL = we
 * do not know (a page left open from before this was added).
 */
export function savedBillingFromRequest(input: {
  billing: unknown;
  paymentMethod: unknown;
  shippingMethod: string;
  shippingAddress: Record<string, unknown> | null;
  isGift: boolean;
}): SavedBilling | null {
  const method = input.paymentMethod;
  if (method === 'paypal') return billingNotProvided('paypal');
  if (method !== 'card' && method !== 'apple_pay' && method !== 'google_pay') return null;

  const b = obj(input.billing);
  const country = text(b.country);
  const inUs = !country || isUnitedStatesCountry(country);
  const address = {
    line1: text(b.line1) || null,
    line2: text(b.line2) || null,
    city: text(b.city) || null,
    state: (inUs ? normalizeUsState(b.state) : null) ?? (text(b.state) || null),
    postal_code: (inUs ? normalizeUsZip(b.postalCode) : null) ?? (text(b.postalCode) || null),
    country: inUs ? 'United States' : country.toUpperCase(),
  };

  if (method !== 'card') {
    const usable = address.line1 || address.city || address.postal_code;
    return usable ? { ...address, source: method } : billingNotProvided(method);
  }

  if (b.source === 'same_as_shipping') {
    // Only where the page offers the box: never on a pickup, never on a gift.
    const shipping = addressFields(input.shippingAddress);
    if (isPickupMethod(input.shippingMethod) || input.isGift || !shipping.line1) return null;
    return {
      line1: shipping.line1,
      line2: shipping.line2 || null,
      city: shipping.city || null,
      state: shipping.state || null,
      postal_code: shipping.postalCode || null,
      country: shipping.country || 'United States',
      source: 'same_as_shipping',
    };
  }
  if (!address.line1 || !address.city || !address.state || !address.postal_code) return null;
  return { ...address, source: 'typed' };
}

// ---------------------------------------------------------------------------
// Payment review: PayPal does not send the billing address back, so the checks
// read the one saved on the order.
// ---------------------------------------------------------------------------

export function withSavedBilling(checks: PaymentChecks, billing: unknown): PaymentChecks {
  const a = addressFields(billing);
  if (addressIsEmpty(a)) return checks;
  return {
    ...checks,
    billingState: checks.billingState ?? (a.state || null),
    billingPostal: checks.billingPostal ?? (a.postalCode || null),
    billingCountry: checks.billingCountry ?? (!a.country || isUnitedStatesCountry(a.country) ? 'US' : a.country.toUpperCase()),
  };
}

// ---------------------------------------------------------------------------
// The admin Customer box
// ---------------------------------------------------------------------------

const STREET_WORDS: Record<string, string> = {
  street: 'st', avenue: 'ave', av: 'ave', road: 'rd', drive: 'dr', lane: 'ln', court: 'ct', boulevard: 'blvd',
  place: 'pl', circle: 'cir', terrace: 'ter', parkway: 'pkwy', highway: 'hwy', trail: 'trl', square: 'sq',
  north: 'n', south: 's', east: 'e', west: 'w', northeast: 'ne', northwest: 'nw', southeast: 'se', southwest: 'sw',
};
/** "Unit 4", "Apt 4", "#4" and "Suite 4" all read as "4". */
const UNIT_WORDS = new Set(['apt', 'apartment', 'unit', 'suite', 'ste', 'no', 'number']);

function streetKey(a: EditableAddress): string {
  return `${a.line1} ${a.line2}`
    .toLowerCase()
    .replace(/[.']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter((word) => word && !UNIT_WORDS.has(word))
    .map((word) => STREET_WORDS[word] ?? word)
    .join(' ');
}
const plain = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const stateKey = (value: string) => normalizeUsState(value) ?? value.trim().toUpperCase();
const countryKey = (value: string) => (!value || isUnitedStatesCountry(value) ? 'US' : value.trim().toUpperCase());

/** What differs, in words ("Different state: billing GA, shipping FL."), or null when they match or cannot be compared. */
export function addressDifference(shippingAddress: unknown, billingAddress: unknown): string | null {
  const ship = addressFields(shippingAddress);
  const bill = addressFields(billingAddress);
  if (addressIsEmpty(ship) || addressIsEmpty(bill)) return null;
  const say = (what: string, b: string, s: string) => `Different ${what}: billing ${b}, shipping ${s}.`;
  if (countryKey(bill.country) !== countryKey(ship.country)) return say('country', countryKey(bill.country), countryKey(ship.country));
  if (bill.state && ship.state && stateKey(bill.state) !== stateKey(ship.state)) return say('state', stateKey(bill.state), stateKey(ship.state));
  if (bill.city && ship.city && plain(bill.city) !== plain(ship.city)) return say('city', bill.city, ship.city);
  if (bill.postalCode && ship.postalCode && bill.postalCode.slice(0, 5) !== ship.postalCode.slice(0, 5)) {
    return say('ZIP code', bill.postalCode.slice(0, 5), ship.postalCode.slice(0, 5));
  }
  if (bill.line1 && ship.line1 && streetKey(bill) !== streetKey(ship)) return 'Different street address or unit.';
  return null;
}

/** Address lines for the screen; the country only when it is not the U.S. */
export function addressLines(value: unknown): string[] {
  const a = addressFields(value);
  if (addressIsEmpty(a)) return [];
  const cityLine = [[a.city, a.state].filter(Boolean).join(', '), a.postalCode].filter(Boolean).join(' ');
  return [a.line1, a.line2, cityLine, countryKey(a.country) === 'US' ? '' : a.country].filter(Boolean);
}

const METHOD_NAMES: Record<string, string> = { paypal: 'PayPal', venmo: 'Venmo', apple_pay: 'Apple Pay', google_pay: 'Google Pay' };

export type BillingView = { lines: string[]; status: 'saved' | 'not_provided' | 'not_recorded'; note: string };

export function billingView(billingAddress: unknown, paidWith: string | null): BillingView {
  if (!billingAddress || typeof billingAddress !== 'object') {
    return { lines: [], status: 'not_recorded', note: 'Placed before billing addresses were saved' };
  }
  const b = obj(billingAddress);
  const lines = addressLines(b);
  if (lines.length > 0) {
    const note = b.source === 'same_as_shipping' ? 'Customer chose “same as shipping”'
      : b.source === 'typed' ? 'Typed by the customer'
        : b.source === 'apple_pay' ? 'From Apple Pay'
          : b.source === 'google_pay' ? 'From Google Pay'
            : b.source === 'edited' ? 'Changed in Edit order'
              : '';
    return { lines, status: 'saved', note };
  }
  if (b.source === 'edited') return { lines: [], status: 'not_provided', note: 'Removed in Edit order' };
  if (b.source !== 'not_provided') return { lines: [], status: 'not_recorded', note: '' };
  if (b.method === 'in_store') return { lines: [], status: 'not_provided', note: 'In-store sale' };
  if (paidWith === 'card') return { lines: [], status: 'not_provided', note: 'Paid by card in PayPal’s window, which didn’t share one' };
  const name = METHOD_NAMES[paidWith ?? ''] ?? METHOD_NAMES[String(b.method ?? '')];
  return { lines: [], status: 'not_provided', note: name ? `Paid with ${name}, which didn’t share one` : 'Not paid by card online' };
}

export type CardCheckLine = { tone: 'good' | 'warn' | 'none'; text: string; code?: string };

/** AVS and CVV in words. PayPal's letter codes: developer.paypal.com → processor response codes. */
export function cardCheckLines(checks: Partial<PaymentChecks> | null, isPayPalOrder: boolean): CardCheckLine[] {
  const none = (value: string): CardCheckLine[] => [{ tone: 'none', text: value }];
  if (!isPayPalOrder) return none('No card check on this payment');
  if (!checks) return none('Not recorded');
  const avs = (checks.avsCode ?? '').toUpperCase();
  const cvv = (checks.cvvCode ?? '').toUpperCase();
  if (!avs && !cvv) {
    return none(checks.source === 'paypal' || checks.source === 'venmo' ? 'No card check on this payment' : 'PayPal sent no result');
  }
  const lines: CardCheckLine[] = [];
  if (avs) {
    const code = `AVS ${avs}`;
    if ('YXDFM'.includes(avs)) lines.push({ tone: 'good', text: 'Street and ZIP match the bank', code });
    else if ('ZWP'.includes(avs)) lines.push({ tone: 'warn', text: 'Only the ZIP matches the bank', code });
    else if ('AB'.includes(avs)) lines.push({ tone: 'warn', text: 'Only the street matches the bank', code });
    else if ('NC'.includes(avs)) lines.push({ tone: 'warn', text: 'Address does not match the bank', code });
    else lines.push({ tone: 'warn', text: 'The bank could not check the address', code });
  }
  if (cvv) {
    const code = `CVV ${cvv}`;
    if (cvv === 'M') lines.push({ tone: 'good', text: 'Security code matches', code });
    else if (cvv === 'N') lines.push({ tone: 'warn', text: 'Security code does not match', code });
    else lines.push({ tone: 'warn', text: 'Security code could not be checked', code });
  }
  return lines;
}
