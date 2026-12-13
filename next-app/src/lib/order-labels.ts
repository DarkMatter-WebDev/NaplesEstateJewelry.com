// USPS labels bought from the order page (owner, 2026-12-13, mockup 1): the
// pure half, shared by the admin block, the API routes and the tests. The
// EasyPost calls live in `order-labels-server.ts`.
//
// Why EasyPost and not USPS's own Labels API: the site already talks to
// EasyPost for delivery tracking, EasyPost sells the label through the owner's
// USPS business account (a "USPS Ship" carrier account linked once in the
// EasyPost dashboard), and it sells insurance on the same call. ⛔ The
// postage is NOT charged to PayPal — EasyPost takes a card or a bank account
// only (docs.easypost.com/docs/users/billing, read 2026-12-13).

import type { ShippingServiceKind } from '@/lib/shipping-service';
import { addressFields } from '@/lib/order-edit';

export type LabelPackageKey = 'padded_envelope' | 'small_box' | 'own_box';
export type LabelSignatureKey = 'adult' | 'signature' | 'none';
export type LabelShipDay = 'today' | 'tomorrow';
/** EasyPost's USPS service keys the block offers, in display order. */
export type LabelServiceKey = 'Express' | 'Priority' | 'GroundAdvantage';

export interface LabelPackageOption {
  key: LabelPackageKey;
  label: string;
  detail: string;
  /** EasyPost's `parcel.predefined_package`; null = the owner's own box (dimensions required). */
  predefinedPackage: string | null;
}

export const LABEL_PACKAGES: readonly LabelPackageOption[] = [
  { key: 'padded_envelope', label: 'Padded flat‑rate envelope', detail: 'Priority or Express', predefinedPackage: 'FlatRatePaddedEnvelope' },
  { key: 'small_box', label: 'Small flat‑rate box', detail: 'Priority Mail', predefinedPackage: 'SmallFlatRateBox' },
  { key: 'own_box', label: 'Own box', detail: 'size and weight', predefinedPackage: null },
];

export interface LabelSignatureOption {
  key: LabelSignatureKey;
  label: string;
  /** EasyPost `options.delivery_confirmation`. */
  easyPost: 'ADULT_SIGNATURE' | 'SIGNATURE' | 'NO_SIGNATURE';
}

export const LABEL_SIGNATURES: readonly LabelSignatureOption[] = [
  { key: 'adult', label: 'Adult signature', easyPost: 'ADULT_SIGNATURE' },
  { key: 'signature', label: 'Signature', easyPost: 'SIGNATURE' },
  { key: 'none', label: 'None', easyPost: 'NO_SIGNATURE' },
];

export const LABEL_SERVICE_LABELS: Record<LabelServiceKey, string> = {
  Express: 'Priority Mail Express',
  Priority: 'Priority Mail',
  GroundAdvantage: 'Ground Advantage',
};

const SERVICE_ORDER: LabelServiceKey[] = ['Express', 'Priority', 'GroundAdvantage'];

/** Default weight when the owner has not typed one: a padded envelope with a small box inside. */
export const DEFAULT_WEIGHT_OZ = 8;
/** EasyPost insures up to this per package by default; USPS's own cap is the same. */
export const INSURANCE_MAX_VALUE = 5000;
/** Orders at/above this subtotal travel Registered Mail at the counter — no label here. */
export const LABEL_MAX_SUBTOTAL = 5000;
/** EasyPost's published rate: 1% of the declared value, $1 minimum (easypost.com/pricing). */
export const INSURANCE_RATE = 0.01;
export const INSURANCE_MIN_FEE = 1;

export interface LabelDefaults {
  packageKey: LabelPackageKey;
  service: LabelServiceKey;
  signature: LabelSignatureKey;
}

/**
 * What the customer paid for decides the preset: Express 1–2 Day Insured →
 * padded envelope + Express + adult signature; Insured Shipping → small box +
 * Priority + signature. Anything else starts as a Priority padded envelope.
 */
export function labelDefaultsFor(kind: ShippingServiceKind): LabelDefaults {
  if (kind === 'express') return { packageKey: 'padded_envelope', service: 'Express', signature: 'adult' };
  if (kind === 'priority') return { packageKey: 'small_box', service: 'Priority', signature: 'signature' };
  return { packageKey: 'padded_envelope', service: 'Priority', signature: 'signature' };
}

/** The estimate the block shows before buying; EasyPost's own charge is stored after. */
export function estimateInsuranceFee(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.max(INSURANCE_MIN_FEE, Math.round(value * INSURANCE_RATE * 100) / 100);
}

/** The merchandise value to insure: items minus the order discount, never above the cap, whole cents. */
export function defaultInsuredValue(order: { subtotal: number | string | null; discount?: number | string | null }): number {
  const subtotal = Number(order.subtotal);
  const discount = Number(order.discount ?? 0);
  if (!Number.isFinite(subtotal)) return 0;
  const value = subtotal - (Number.isFinite(discount) ? discount : 0);
  return Math.min(INSURANCE_MAX_VALUE, Math.max(0, Math.round(value * 100) / 100));
}

/** Only EasyPost's USPS services the shop uses, Express first, then by price inside a service. */
export function serviceSortKey(service: string): number {
  const index = SERVICE_ORDER.indexOf(service as LabelServiceKey);
  return index === -1 ? SERVICE_ORDER.length : index;
}

export function isOfferedService(service: string | null | undefined): service is LabelServiceKey {
  return SERVICE_ORDER.includes(service as LabelServiceKey);
}

export function labelServiceLabel(service: string | null | undefined): string {
  return isOfferedService(service) ? LABEL_SERVICE_LABELS[service] : (service ?? 'USPS');
}

/** "USPS Priority Mail Express" — what goes into `orders.shipping_carrier` so the emails read right. */
export function labelCarrierText(service: string | null | undefined): string {
  return `USPS ${labelServiceLabel(service)}`;
}

/** The request the block sends for rates and keeps for the buy. */
export interface LabelQuoteInput {
  packageKey: LabelPackageKey;
  weightOz: number;
  /** Own box only, inches. */
  lengthIn?: number | null;
  widthIn?: number | null;
  heightIn?: number | null;
  signature: LabelSignatureKey;
  shipDay: LabelShipDay;
  insuredValue: number;
}

export type LabelQuoteProblem = { field: keyof LabelQuoteInput; message: string };

/** Server-side check of what the browser sent (and the same rule in the block before it asks). */
export function validateLabelQuote(input: Record<string, unknown> | null | undefined): { ok: true; input: LabelQuoteInput } | { ok: false; problem: LabelQuoteProblem } {
  const packageOption = LABEL_PACKAGES.find((p) => p.key === input?.packageKey);
  if (!packageOption) return { ok: false, problem: { field: 'packageKey', message: 'Pick a package.' } };
  const weightOz = Number(input?.weightOz);
  if (!Number.isFinite(weightOz) || weightOz <= 0 || weightOz > 70 * 16) {
    return { ok: false, problem: { field: 'weightOz', message: 'Enter the weight (up to 70 lb).' } };
  }
  const dims = [input?.lengthIn, input?.widthIn, input?.heightIn].map((d) => Number(d));
  if (packageOption.predefinedPackage === null) {
    if (dims.some((d) => !Number.isFinite(d) || d <= 0 || d > 108)) {
      return { ok: false, problem: { field: 'lengthIn', message: 'Enter the box size in inches (L × W × H).' } };
    }
  }
  if (!LABEL_SIGNATURES.some((s) => s.key === input?.signature)) {
    return { ok: false, problem: { field: 'signature', message: 'Pick a signature option.' } };
  }
  if (input?.shipDay !== 'today' && input?.shipDay !== 'tomorrow') {
    return { ok: false, problem: { field: 'shipDay', message: 'Pick the ship date.' } };
  }
  const insuredValue = Number(input?.insuredValue);
  if (!Number.isFinite(insuredValue) || insuredValue < 0 || insuredValue > INSURANCE_MAX_VALUE) {
    return { ok: false, problem: { field: 'insuredValue', message: `Insured value must be $0 to $${INSURANCE_MAX_VALUE.toLocaleString('en-US')}.` } };
  }
  return {
    ok: true,
    input: {
      packageKey: packageOption.key,
      weightOz: Math.round(weightOz * 100) / 100,
      lengthIn: packageOption.predefinedPackage === null ? dims[0] : null,
      widthIn: packageOption.predefinedPackage === null ? dims[1] : null,
      heightIn: packageOption.predefinedPackage === null ? dims[2] : null,
      signature: input.signature as LabelSignatureKey,
      shipDay: input.shipDay as LabelShipDay,
      insuredValue: Math.round(insuredValue * 100) / 100,
    },
  };
}

/** One USPS rate as the block shows it. */
export interface LabelRateOption {
  id: string;
  service: LabelServiceKey;
  serviceLabel: string;
  amount: number;
  /** EasyPost's delivery_days / delivery_date, when USPS gave one. */
  deliveryDays: number | null;
  deliveryDate: string | null;
  guaranteed: boolean;
}

export interface LabelQuoteResult {
  shipmentId: string;
  rates: LabelRateOption[];
  /** USPS's view of the address: verified, or why not. */
  address: { verified: boolean; message: string | null; line: string };
  insurance: { value: number; fee: number };
  /** EasyPost/USPS notes that are not errors (a service not available, etc.). */
  messages: string[];
}

/** One row of `order_labels` (supabase/order-labels-2026-12.sql). */
export interface OrderLabelRow {
  id: string;
  order_id: string;
  status: 'bought' | 'voided';
  mode: string | null;
  easypost_shipment_id: string;
  easypost_rate_id: string | null;
  carrier: string | null;
  service: string | null;
  service_label: string | null;
  tracking_number: string | null;
  label_url: string | null;
  label_file_type: string | null;
  postage: number | string | null;
  insurance_value: number | string | null;
  insurance_fee: number | string | null;
  signature: string | null;
  package_key: string | null;
  predefined_package: string | null;
  weight_oz: number | string | null;
  length_in: number | string | null;
  width_in: number | string | null;
  height_in: number | string | null;
  ship_date: string | null;
  to_address: Record<string, unknown> | null;
  bought_at: string;
  bought_by: string | null;
  voided_at: string | null;
  refund_status: string | null;
  refund_error: string | null;
  created_at: string;
}

export function labelTotal(row: Pick<OrderLabelRow, 'postage' | 'insurance_fee'>): number {
  return Math.round(((Number(row.postage) || 0) + (Number(row.insurance_fee) || 0)) * 100) / 100;
}

/** Sort rates Express → Priority → Ground Advantage, cheapest first inside a service. */
export function sortLabelRates<T extends { service: string; amount: number }>(rates: T[]): T[] {
  return [...rates].sort((a, b) => serviceSortKey(a.service) - serviceSortKey(b.service) || a.amount - b.amount);
}

/** The rate to preselect: the shipping method's service when USPS offered it, else the first. */
export function preselectRate(rates: LabelRateOption[], preferred: LabelServiceKey): LabelRateOption | null {
  return rates.find((rate) => rate.service === preferred) ?? rates[0] ?? null;
}

/** The order fields the label block and the server read. */
export interface LabelOrderRow {
  id: string;
  order_number: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  payment_status: string | null;
  fulfillment_status: string | null;
  shipping_method: string | null;
  shipping_carrier?: string | null;
  tracking_number?: string | null;
  shipping_address: Record<string, unknown> | null;
  subtotal: number | string | null;
  discount: number | string | null;
  deleted_at?: string | null;
  is_gift?: boolean | null;
  gift_recipient_name?: string | null;
}

/** Why this order cannot get a label here, or null when it can. */
export function labelBlocker(order: LabelOrderRow): string | null {
  if (order.deleted_at) return 'This order is in the Recycle Bin.';
  if (order.shipping_method !== 'shipping') return 'Only shipping orders get a USPS label.';
  if (String(order.payment_status ?? '').toLowerCase() !== 'paid') return 'The order is not paid yet.';
  if (Number(order.subtotal) >= LABEL_MAX_SUBTOTAL) return 'Orders of $5,000 and up travel Registered Mail — buy that label at the counter.';
  const address = addressFields(order.shipping_address);
  if (!address.line1 || !address.city || !address.state || !address.postalCode) return 'The order has no complete shipping address — fix it with Edit order first.';
  const country = address.country.trim().toLowerCase();
  if (country && !['us', 'usa', 'united states', 'united states of america'].includes(country)) return 'USPS labels here are for US addresses only.';
  return null;
}
