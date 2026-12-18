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

// UPS (owner 2026-12-13 (25), mockup 1 → "Any value, remind"): the same
// block with a USPS / UPS switch. UPS goes through EasyPost's own UPS account
// ("UPS Wallet" — no UPS account of the owner's), own box only (UPS has no
// flat-rate), EasyPost insurance up to $5,000 like USPS, NO $5,000 stop, and a
// hand-off reminder at $1,000+ (UPS U.S. Tariff: a pre-printed label of $1,000+
// is not accepted at a drop box / The UPS Store; a driver or Customer Center
// needs a signed high-value shipment summary). EasyPost cannot set UPS's own
// declared value, so the label carries EasyPost's insurance only.

export type LabelCarrier = 'USPS' | 'UPS';
export const LABEL_CARRIERS: readonly LabelCarrier[] = ['USPS', 'UPS'];
export type LabelPackageKey = 'padded_envelope' | 'small_box' | 'own_box';
export type LabelSignatureKey = 'adult' | 'signature' | 'none';
export type LabelShipDay = 'today' | 'tomorrow';
/** EasyPost's USPS service keys the block offers, in display order. */
export type UspsServiceKey = 'Express' | 'Priority' | 'GroundAdvantage';
/** EasyPost's UPS service keys the block offers, in display order. */
export type UpsServiceKey = 'NextDayAir' | 'NextDayAirSaver' | '2ndDayAir' | '3DaySelect' | 'Ground';
export type LabelServiceKey = UspsServiceKey | UpsServiceKey;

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

/** Packages each carrier takes: UPS has no flat-rate, so own box only. */
export function packagesFor(carrier: LabelCarrier): readonly LabelPackageOption[] {
  return carrier === 'UPS' ? LABEL_PACKAGES.filter((p) => p.predefinedPackage === null) : LABEL_PACKAGES;
}

export const LABEL_SERVICE_LABELS: Record<LabelServiceKey, string> = {
  Express: 'Priority Mail Express',
  Priority: 'Priority Mail',
  GroundAdvantage: 'Ground Advantage',
  NextDayAir: 'UPS Next Day Air',
  NextDayAirSaver: 'UPS Next Day Air Saver',
  '2ndDayAir': 'UPS 2nd Day Air',
  '3DaySelect': 'UPS 3 Day Select',
  Ground: 'UPS Ground',
};

const SERVICE_ORDER: Record<LabelCarrier, LabelServiceKey[]> = {
  USPS: ['Express', 'Priority', 'GroundAdvantage'],
  UPS: ['NextDayAir', 'NextDayAirSaver', '2ndDayAir', '3DaySelect', 'Ground'],
};
const ALL_SERVICES: LabelServiceKey[] = [...SERVICE_ORDER.USPS, ...SERVICE_ORDER.UPS];

/** Which carrier a stored service key belongs to (USPS for anything unknown, as before UPS). */
export function serviceCarrier(service: string | null | undefined): LabelCarrier {
  return SERVICE_ORDER.UPS.includes(service as LabelServiceKey) ? 'UPS' : 'USPS';
}

/** At/above this merchandise value a UPS package needs the driver / Customer Center hand-off (UPS U.S. Tariff). */
export const UPS_HIGH_VALUE = 1000;

/** The merchandise value (items minus the order discount, NOT capped) — what UPS's $1,000 rule reads. */
export function orderGoodsValue(order: { subtotal: number | string | null; discount?: number | string | null }): number {
  const subtotal = Number(order.subtotal);
  const discount = Number(order.discount ?? 0);
  if (!Number.isFinite(subtotal)) return 0;
  return Math.max(0, Math.round((subtotal - (Number.isFinite(discount) ? discount : 0)) * 100) / 100);
}

/** True when a UPS label for this order must be handed to a driver / Customer Center with a signed summary. */
export function upsNeedsHandoff(goodsValue: number): boolean {
  return Number.isFinite(goodsValue) && goodsValue >= UPS_HIGH_VALUE;
}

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

/** Only the services the shop uses, fastest first, then by price inside a service. */
export function serviceSortKey(service: string): number {
  const index = ALL_SERVICES.indexOf(service as LabelServiceKey);
  return index === -1 ? ALL_SERVICES.length : index;
}

/** A service the block offers — for one carrier when given, else for either. */
export function isOfferedService(service: string | null | undefined, carrier?: LabelCarrier): service is LabelServiceKey {
  return (carrier ? SERVICE_ORDER[carrier] : ALL_SERVICES).includes(service as LabelServiceKey);
}

export function labelServiceLabel(service: string | null | undefined): string {
  return isOfferedService(service) ? LABEL_SERVICE_LABELS[service] : (service ?? 'USPS');
}

/** "USPS Priority Mail Express" / "UPS 2nd Day Air" — what goes into `orders.shipping_carrier` so the emails and tracking read right. */
export function labelCarrierText(service: string | null | undefined): string {
  if (isOfferedService(service, 'UPS')) return LABEL_SERVICE_LABELS[service];
  return `USPS ${labelServiceLabel(service)}`;
}

/** The UPS service to preselect from what the customer paid for. */
export function upsPreferredService(kind: ShippingServiceKind): UpsServiceKey {
  return kind === 'express' ? 'NextDayAirSaver' : '2ndDayAir';
}

/** The request the block sends for rates and keeps for the buy. */
export interface LabelQuoteInput {
  /** USPS unless the owner switched to UPS (an old client that sends none means USPS). */
  carrier: LabelCarrier;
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
  const rawCarrier = input?.carrier ?? 'USPS';
  if (!LABEL_CARRIERS.includes(rawCarrier as LabelCarrier)) return { ok: false, problem: { field: 'carrier', message: 'Pick USPS or UPS.' } };
  const carrier = rawCarrier as LabelCarrier;
  const packageOption = packagesFor(carrier).find((p) => p.key === input?.packageKey);
  if (!packageOption) {
    return { ok: false, problem: { field: 'packageKey', message: carrier === 'UPS' ? 'UPS needs your own box: enter its size and weight.' : 'Pick a package.' } };
  }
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
      carrier,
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

/** One USPS or UPS rate as the block shows it. */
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

/**
 * Why this order cannot get a label here, or null when it can. The $5,000
 * stop is USPS's only (Registered Mail at the counter); UPS takes any value
 * ("Any value, remind" — the block shows the hand-off and the insurance cap).
 */
export function labelBlocker(order: LabelOrderRow, carrier: LabelCarrier = 'USPS'): string | null {
  if (order.deleted_at) return 'This order is in the Recycle Bin.';
  if (order.shipping_method !== 'shipping') return 'Only shipping orders get a label.';
  if (String(order.payment_status ?? '').toLowerCase() === 'authorized') return 'The payment is held for review — Approve & capture it first.';
  if (String(order.payment_status ?? '').toLowerCase() !== 'paid') return 'The order is not paid yet.';
  if (carrier === 'USPS' && Number(order.subtotal) >= LABEL_MAX_SUBTOTAL) return 'Orders of $5,000 and up travel Registered Mail — buy that label at the counter, or switch to UPS.';
  const address = addressFields(order.shipping_address);
  if (!address.line1 || !address.city || !address.state || !address.postalCode) return 'The order has no complete shipping address — fix it with Edit order first.';
  const country = address.country.trim().toLowerCase();
  if (country && !['us', 'usa', 'united states', 'united states of america'].includes(country)) return 'Labels here are for US addresses only.';
  return null;
}
