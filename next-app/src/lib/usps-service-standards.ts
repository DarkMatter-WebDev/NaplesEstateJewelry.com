// USPS Service Standards v3 — the PURE half (owner, 2026-12-13 (19): "build A").
//
// USPS's own "Expected Delivery" / Express "Scheduled Delivery by" day is its
// SERVICE STANDARD for origin ZIP + destination ZIP + mail class + the moment
// USPS accepted the package (usps.com/service-standards; proven 12-13 on
// Express 9471…4960: tools.usps.com and the standard both said Wed 12-16 while
// EasyPost had no day). The standard needs no tracking number and no Mailer
// ID, so it works for EVERY label — PayPal, EasyPost or the counter.
//
// Spec: developers.usps.com/standardsv3 → OpenAPI "Service Standards 3.1.13"
// (GET /service-standards/v3/estimates; scope `service-standards`, in the
// app's Default Access product). The network call lives in usps-tracking.ts
// (server-only, shares the OAuth token); the decision and the send stay in
// order-tracking-server.ts.
//
// ⛔ A DATE only, read as USPS gives it (local time at the destination) —
// never shifted by a time zone.

import { dayKeyOf, scanInstant, scanLocalParts } from '@/lib/shipment-tracking';
import type { ShippingServiceKind } from '@/lib/shipping-service';

export type UspsMailClass = 'PRIORITY_MAIL_EXPRESS' | 'PRIORITY_MAIL' | 'USPS_GROUND_ADVANTAGE';

/**
 * Which USPS mail class the package went by, most reliable source first:
 * (1) the label bought from the order page (`order_labels.service`, EasyPost's
 * key), (2) what the Carrier box says ("USPS Priority Mail Express"), (3) what
 * the customer paid for (`describeShippingService`). Null when it cannot be
 * told — then no standard is asked for (never a guess). Registered Mail has no
 * USPS standard worth promising, so it always answers null.
 */
export function standardsMailClass(input: {
  labelService?: string | null;
  carrierText?: string | null;
  serviceKind?: ShippingServiceKind | null;
}): UspsMailClass | null {
  const label = String(input.labelService ?? '').toLowerCase().replace(/[^a-z]/g, '');
  if (label === 'express') return 'PRIORITY_MAIL_EXPRESS';
  if (label === 'priority') return 'PRIORITY_MAIL';
  if (label === 'groundadvantage') return 'USPS_GROUND_ADVANTAGE';

  const carrier = String(input.carrierText ?? '').toLowerCase().replace(/[^a-z]/g, '');
  if (carrier.includes('registered')) return null;
  if (carrier.includes('express')) return 'PRIORITY_MAIL_EXPRESS';
  if (carrier.includes('ground')) return 'USPS_GROUND_ADVANTAGE';
  if (carrier.includes('priority')) return 'PRIORITY_MAIL';

  if (input.serviceKind === 'express') return 'PRIORITY_MAIL_EXPRESS';
  if (input.serviceKind === 'priority') return 'PRIORITY_MAIL';
  return null;
}

/** One EasyPost tracking detail, as far as this file needs it. */
export interface StandardsScan {
  status?: string | null;
  message?: string | null;
  datetime?: string | null;
  tracking_location?: { zip?: string | null } | null;
}

/** Data-only events: the label existing is not USPS holding the package. */
const NOT_PHYSICAL = /label|electronic|awaiting|pre-?shipment|shipment information|shipping info/i;
/** USPS taking the package in — the moment the standard is counted from. */
const ACCEPTANCE = /accept|in possession|picked up|drop(ped)? off/i;

export interface AcceptanceScan {
  /** "YYYY-MM-DD" in the scan's own local time. */
  date: string;
  /** "HHMM" (24 h) in the scan's own local time — USPS compares it with the cut-off. */
  time: string;
  /** The scan's 5-digit ZIP, or null (the caller falls back to the shop's). */
  zip: string | null;
}

/**
 * The scan USPS counts the standard from: the earliest physical acceptance
 * ("Accepted at USPS Origin Facility", "USPS in possession of item", "Picked
 * up"), else the earliest physical in-transit scan. ⛔ A later scan ("Departed
 * Post Office" at 4:10 PM for a 1 PM drop-off) can fall after the cut-off and
 * add a day, so a real acceptance always wins. Null = no physical scan yet.
 */
export function acceptanceScan(details: readonly StandardsScan[] | null | undefined): AcceptanceScan | null {
  const physical = (details ?? [])
    .filter((d) => d && !NOT_PHYSICAL.test(String(d.message ?? '')))
    .map((d) => ({ d, ms: scanInstant(d.datetime) }))
    .filter((x) => !Number.isNaN(x.ms))
    .sort((a, b) => a.ms - b.ms);
  const pick = physical.find((x) => ACCEPTANCE.test(String(x.d.message ?? '')))
    ?? physical.find((x) => x.d.status === 'in_transit');
  if (!pick) return null;
  const parts = scanLocalParts(pick.d.datetime);
  if (!parts) return null;
  const zip = /^\d{5}/.exec(String(pick.d.tracking_location?.zip ?? '').trim())?.[0] ?? null;
  return { date: parts.day, time: parts.hhmm, zip };
}

/** The destination 5-digit ZIP from an order's `shipping_address` (any of the shapes the site has stored). */
export function destinationZip(address: unknown): string | null {
  if (!address || typeof address !== 'object') return null;
  const a = address as Record<string, unknown>;
  const raw = a.postal_code ?? a.postalCode ?? a.zip ?? a.zipCode;
  return /^\d{5}/.exec(String(raw ?? '').trim())?.[0] ?? null;
}

/** The calendar day before a "YYYY-MM-DD" key (pure date arithmetic, no time zone). */
export function dayBeforeKey(dayKey: string): string {
  const ms = Date.parse(`${dayKey}T12:00:00Z`);
  if (Number.isNaN(ms)) return dayKey;
  return new Date(ms - 24 * 3600_000).toISOString().slice(0, 10);
}

/**
 * Late-package guard (owner 2026-12-13 (22), "Yes, fix it"): the standard says
 * when USPS SHOULD deliver, counted from acceptance — not where a delayed
 * package really is. So it is only asked for while the package was accepted
 * today or yesterday (Eastern), before any delay can have built up.
 * (James Peterson's CITNC: accepted Fri 12-12, USPS's own page moved to Wed
 * 12-16 with a delay alert.)
 */
export function acceptanceIsFresh(acceptanceDate: string, todayKey: string): boolean {
  return acceptanceDate >= dayBeforeKey(todayKey);
}

/** A standard day is only promised while it is still ahead (today counts). */
export function standardDayIsAhead(day: string | null | undefined, todayKey: string): day is string {
  return typeof day === 'string' && day >= todayKey;
}

/** What we read from GET /service-standards/v3/estimates (an array of Estimate). */
export interface StandardsEstimate {
  mailClass?: string | null;
  notes?: string | null;
  destinationType?: string | null;
  delivery?: StandardsDelivery | StandardsDelivery[] | null;
}

interface StandardsDelivery {
  expectedDeliveryDateTime?: string | null;
  /** Deprecated by USPS in favour of expectedDeliveryDateTime; read only as a fallback. */
  scheduledDeliveryDateTime?: string | null;
  guaranteedDelivery?: boolean | null;
  holdForPickupLocation?: unknown;
}

/**
 * USPS's day, "YYYY-MM-DD", from an estimates answer: the entries for this
 * mail class at a street address; Ground Advantage picks the weight band by
 * the `notes` field when two come back. When USPS lists more than one delivery
 * option the LATEST day is used — never promise a customer an earlier day than
 * USPS's slowest option. Null when nothing readable came back.
 */
export function standardsDateFromPayload(
  payload: unknown,
  mailClass: UspsMailClass,
  weightLb?: number | null,
): string | null {
  const list = Array.isArray(payload) ? (payload as StandardsEstimate[]) : [];
  let entries = list.filter((e) => e && typeof e === 'object'
    && (!e.mailClass || e.mailClass === mailClass)
    && (!e.destinationType || e.destinationType === 'STREET'));
  if (entries.some((e) => e.notes)) {
    const band = typeof weightLb === 'number' && weightLb >= 1 ? 'WEIGHT_GREATER_THAN_OR_EQUAL_TO_1_POUND' : 'WEIGHT_LESS_THAN_1_POUND';
    if (typeof weightLb !== 'number') return null; // two answers and no weight: no guess
    entries = entries.filter((e) => !e.notes || e.notes === band);
  }
  let best: string | null = null;
  for (const entry of entries) {
    const deliveries = Array.isArray(entry.delivery) ? entry.delivery : entry.delivery ? [entry.delivery] : [];
    for (const d of deliveries) {
      if (!d || typeof d !== 'object' || d.holdForPickupLocation) continue;
      const day = dayKeyOf(d.expectedDeliveryDateTime) ?? dayKeyOf(d.scheduledDeliveryDateTime);
      if (day && (!best || day > best)) best = day;
    }
  }
  return best;
}
