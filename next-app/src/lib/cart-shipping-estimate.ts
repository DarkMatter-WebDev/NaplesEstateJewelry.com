// The cart drawer's shipping drop-down and tax estimate (owner, 2026-12-20, mockup 3 "Build it").
//
// The drawer shows what checkout will charge a Florida buyer, worked out by the SAME
// rules: the shipping tier for the cart's value (lib/checkout-shipping.ts) and Florida
// tax on the items plus shipping (lib/checkout-pricing.ts). It never decides what is
// charged — checkout's server quote does. A buyer outside Florida sees their no-tax total
// on its own line.
//
// The method picked in the drawer is remembered for the tab and comes up already
// selected at checkout (and a change at checkout shows in the drawer). One store, read
// through `useShippingChoice()` in both places.

import { useSyncExternalStore } from 'react';
import { calculateFlSalesTax, round2 } from '@/lib/checkout-pricing';
import {
  DEFAULT_SHIPPING_METHOD,
  getCheckoutShippingFee,
  isCheckoutShippingMethod,
  isShippingMethodAvailable,
  usesRegisteredMail,
  type CheckoutShippingMethod,
} from '@/lib/checkout-shipping';

export type CartShippingOption = { value: CheckoutShippingMethod; fee: number };

export type CartShippingEstimate = {
  /** The methods offered at this cart value, in checkout's order (Express drops out at $5,000+). */
  options: CartShippingOption[];
  /** The picked method if it is offered at this value, else checkout's default. */
  method: CheckoutShippingMethod;
  fee: number;
  /** Florida tax on items + shipping, as checkout charges a Florida address or pickup. */
  tax: number;
  total: number;
  /** Shipped outside Florida: no sales tax. Null for pickup (always taxed). */
  outsideFloridaTotal: number | null;
};

/** The drawer lists the cheapest way to have it sent first, as in the owner's mockup; pickup last. */
const DRAWER_ORDER: readonly CheckoutShippingMethod[] = ['priority-insured', 'express-overnight-insured', 'local-pickup'];

export function cartShippingEstimate(subtotal: number, picked: string | null | undefined): CartShippingEstimate {
  const value = Math.max(0, Number.isFinite(subtotal) ? subtotal : 0);
  const options = DRAWER_ORDER
    .filter((method) => isShippingMethodAvailable(method, value))
    .map((method) => ({ value: method, fee: getCheckoutShippingFee(method, value) ?? 0 }));
  const method = options.find((option) => option.value === picked)?.value ?? DEFAULT_SHIPPING_METHOD;
  const fee = getCheckoutShippingFee(method, value) ?? 0;
  const tax = calculateFlSalesTax(value, fee);
  return {
    options,
    method,
    fee,
    tax,
    total: round2(value + fee + tax),
    outsideFloridaTotal: method === 'local-pickup' ? null : round2(value + fee),
  };
}

/** The drawer's short names (checkout keeps its own longer ones). */
export function cartShippingLabel(method: CheckoutShippingMethod, isEs: boolean): string {
  if (method === 'local-pickup') return isEs ? 'Recogida en Naples' : 'Local Pickup, Naples';
  if (method === 'express-overnight-insured') return isEs ? 'Express 1–2 días' : 'Express 1–2 Day';
  return isEs ? 'Envío asegurado' : 'Insured Shipping';
}

/** "$29" for whole dollars, "$29.50" otherwise, "Free" for $0. */
export function cartShippingPrice(fee: number, isEs: boolean): string {
  if (!(fee > 0)) return isEs ? 'Gratis' : 'Free';
  return Number.isInteger(fee) ? `$${fee.toLocaleString('en-US')}` : `$${fee.toFixed(2)}`;
}

/** The small line under the drop-down. Pickup's address is passed in from business-location. */
export function cartShippingNote(method: CheckoutShippingMethod, subtotal: number, isEs: boolean, pickupStreet: string): string {
  if (method === 'local-pickup') {
    return isEs ? `Recoge en nuestra sala de exhibición en Naples, ${pickupStreet}.` : `Pick up at our Naples showroom, ${pickupStreet}.`;
  }
  if (method === 'express-overnight-insured') {
    return isEs ? 'USPS Priority Mail Express, totalmente asegurado.' : 'USPS Priority Mail Express, fully insured.';
  }
  if (usesRegisteredMail(method, subtotal)) {
    return isEs ? 'USPS Registered Mail, totalmente asegurado, 2 a 10 días hábiles.' : 'USPS Registered Mail, fully insured, 2–10 business days.';
  }
  return isEs ? 'USPS Priority Mail, totalmente asegurado.' : 'USPS Priority Mail, fully insured.';
}

// ---------------------------------------------------------------------------
// The remembered choice: this tab only (sessionStorage), with an in-memory copy
// for a browser that refuses storage. Null until the buyer picks something.

export const SHIPPING_CHOICE_KEY = 'nej-shipping-choice';
let memoryChoice: CheckoutShippingMethod | null = null;
const listeners = new Set<() => void>();

function readChoice(): CheckoutShippingMethod | null {
  try {
    const stored = window.sessionStorage.getItem(SHIPPING_CHOICE_KEY);
    if (stored && isCheckoutShippingMethod(stored)) return stored;
  } catch {
    // Storage refused (private mode, blocked): the in-memory copy stands in.
  }
  return memoryChoice;
}

export function setShippingChoice(method: string): void {
  if (!isCheckoutShippingMethod(method)) return;
  memoryChoice = method;
  try {
    window.sessionStorage.setItem(SHIPPING_CHOICE_KEY, method);
  } catch {
    // Kept in memory for this page.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The picked method (or null) and its setter. Null on the server and on the first paint. */
export function useShippingChoice(): [CheckoutShippingMethod | null, (method: string) => void] {
  const choice = useSyncExternalStore(subscribe, readChoice, () => null);
  return [choice, setShippingChoice];
}
