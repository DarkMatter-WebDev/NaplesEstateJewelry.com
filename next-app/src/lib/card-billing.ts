import { normalizeUsState, normalizeUsZip } from '@/lib/us-address';

/**
 * The billing address sent with a card from our own card boxes (PayPal Advanced
 * Checkout, 2026-10-28) — shared by the checkout pay box and the Make an Offer
 * hold box (2026-10-29), so both ask the same thing the same way:
 *  - Local Pickup: the full address in the boxes (there is no shipping address
 *    to copy; ZIP only until 2026-12-27);
 *  - "Billing address same as shipping" ticked: the shipping address;
 *  - unticked: the street / city / state / ZIP the buyer typed.
 */

export type BillingForm = { line1: string; line2: string; city: string; state: string; zip: string };

export const EMPTY_BILLING_FORM: BillingForm = { line1: '', line2: '', city: '', state: '', zip: '' };

export type CardBillingAddress = {
  addressLine1?: string;
  addressLine2?: string;
  adminArea1?: string;
  adminArea2?: string;
  postalCode?: string;
  countryCode?: string;
};

/** Local pickup: `local-pickup` on the checkout and offers, `pickup` on a pay link. */
export function isPickupMethod(shippingMethod: string): boolean {
  return shippingMethod === 'local-pickup' || shippingMethod === 'pickup';
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function buildCardBillingAddress(input: {
  shippingMethod: string;
  customer: Record<string, unknown>;
  billingSame: boolean;
  billing: BillingForm;
  isEs: boolean;
}): { value: CardBillingAddress } | { error: string } {
  const { billing, isEs: es } = input;
  if (input.billingSame && !isPickupMethod(input.shippingMethod)) {
    const c = input.customer;
    const line2 = text(c.address_line2);
    return {
      value: {
        addressLine1: text(c.address_line1),
        ...(line2 ? { addressLine2: line2 } : {}),
        adminArea2: text(c.city),
        adminArea1: normalizeUsState(c.state) ?? text(c.state),
        postalCode: normalizeUsZip(c.postal_code) ?? text(c.postal_code),
        countryCode: 'US',
      },
    };
  }
  const state = normalizeUsState(billing.state);
  const zip = normalizeUsZip(billing.zip);
  const missing = [
    !billing.line1.trim() && (es ? 'dirección' : 'street'),
    !billing.city.trim() && (es ? 'ciudad' : 'city'),
    !state && (es ? 'estado' : 'state'),
    !zip && (es ? 'código postal' : 'ZIP code'),
  ].filter(Boolean);
  if (missing.length > 0 || !state || !zip) {
    return { error: es ? `Complete la dirección de facturación: ${missing.join(', ')}.` : `Complete the billing address: ${missing.join(', ')}.` };
  }
  return {
    value: {
      addressLine1: billing.line1.trim(),
      ...(billing.line2.trim() ? { addressLine2: billing.line2.trim() } : {}),
      adminArea2: billing.city.trim(),
      adminArea1: state,
      postalCode: zip,
      countryCode: 'US',
    },
  };
}

/** Which card box PayPal says is wrong, in words, or null when the form is valid. */
export function cardFieldsProblem(
  state: { isFormValid: boolean; fields: Record<string, { isValid: boolean } | undefined> },
  isEs: boolean,
): string | null {
  if (state.isFormValid) return null;
  const field = (key: string) => state.fields[key];
  const bad = [
    !field('cardNumberField')?.isValid && (isEs ? 'número de tarjeta' : 'card number'),
    !field('cardExpiryField')?.isValid && (isEs ? 'vencimiento' : 'expiration date'),
    !field('cardCvvField')?.isValid && (isEs ? 'código de seguridad' : 'security code'),
    field('cardNameField') && !field('cardNameField')?.isValid && (isEs ? 'nombre en la tarjeta' : 'name on card'),
  ].filter(Boolean);
  return isEs
    ? `Revise: ${bad.length > 0 ? bad.join(', ') : 'los datos de la tarjeta'}.`
    : `Please check the ${bad.length > 0 ? bad.join(', ') : 'card details'}.`;
}

// ---- What create-order is told, so the address is saved on the order (lib/order-billing.ts) ----

export type BillingSource = 'same_as_shipping' | 'typed' | 'apple_pay' | 'google_pay' | 'edited' | 'not_provided';

/** What the pay buttons send with create-order. */
export type BillingRequest = {
  source: BillingSource;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
};

function obj(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

/** The card form's address, as sent to PayPal, plus how the buyer gave it. */
export function cardBillingRequest(address: CardBillingAddress, sameAsShipping: boolean): BillingRequest {
  return {
    source: sameAsShipping ? 'same_as_shipping' : 'typed',
    line1: address.addressLine1,
    line2: address.addressLine2,
    city: address.adminArea2,
    state: address.adminArea1,
    postalCode: address.postalCode,
    country: address.countryCode,
  };
}

/** Apple Pay's `payment.billingContact`. */
export function applePayBillingRequest(contact: unknown): BillingRequest {
  const c = obj(contact);
  const lines = Array.isArray(c.addressLines) ? c.addressLines.map(text).filter(Boolean) : [];
  return {
    source: 'apple_pay',
    line1: lines[0],
    line2: lines.slice(1).join(', '),
    city: text(c.locality),
    state: text(c.administrativeArea),
    postalCode: text(c.postalCode),
    country: text(c.countryCode),
  };
}

/** Google Pay's `paymentMethodData`; the address is there only when Google was asked for it. */
export function googlePayBillingRequest(paymentMethodData: unknown): BillingRequest {
  const a = obj(obj(obj(paymentMethodData).info).billingAddress);
  return {
    source: 'google_pay',
    line1: text(a.address1),
    line2: [text(a.address2), text(a.address3)].filter(Boolean).join(', '),
    city: text(a.locality),
    state: text(a.administrativeArea),
    postalCode: text(a.postalCode),
    country: text(a.countryCode),
  };
}
