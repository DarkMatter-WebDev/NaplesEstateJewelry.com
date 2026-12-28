import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import { loadOrderLanguage } from '@/lib/order-language-server';
import { loadDeliveryEmailSetting } from '@/lib/order-delivery-emails-server';
import { scanAllowsDeliveryEmail } from '@/lib/order-delivery-emails';
import {
  createTracker,
  easyPostApiKey,
  retrieveTracker,
  type EasyPostTracker,
  type EasyPostTrackingDetail,
} from '@/lib/easypost';
import { buildDeliveryUpdateEmailContent, type DeliveryEmailKind } from '@/lib/order-fulfillment-email';
import { logOrderEmail } from '@/lib/email-copies';
import { uspsConfigured, uspsExpectedDate, uspsServiceStandardDate } from '@/lib/usps-tracking';
import { acceptanceIsFresh, acceptanceScan, destinationZip, standardDayIsAhead, standardsMailClass } from '@/lib/usps-service-standards';
import { describeShippingService } from '@/lib/shipping-service';
import { ADDRESS } from '@/lib/business-location';
import {
  compactTrackingNumber,
  deliveredWhere,
  carrierStamp,
  easternDayKey,
  easyPostCarrier,
  type ExpectedDateSource,
  FINAL_TRACKING_STATUSES,
  formatScanPlace,
  formatScanTime,
  sameTrackingNumber,
  scanInstant,
  trackerExpectedDate,
  type OrderTrackingRow,
} from '@/lib/shipment-tracking';

// Delivery tracking emails (owner, 2026-11-05, mockup 4): the server half.
//
//   Mark Shipped ──► registerOrderTracking ──► EasyPost tracker
//   EasyPost webhook ─┐
//   hourly pg_cron ───┴► applyTrackerUpdate ──► expected-date / out-for-delivery / delivered email
//
// ⛔ The webhook is a nudge, not the record: every update re-reads the tracker
// from EasyPost with our own key before anything is written or sent, and the
// hourly sweep (`sweepOrderTracking`) catches anything a webhook missed —
// Netlify can freeze a function mid-flight (see after-is-best-effort).
// ⛔ Each email is CLAIMED with a conditional update before it is sent, so a
// webhook retry racing the sweep can never send it twice; a failed send
// releases the claim and the next pass retries.

const TABLE = 'order_tracking';
/** "Delivery date updated" emails per order, at most (owner, 2026-12-13). */
const DATE_UPDATE_EMAIL_CAP = 2;
const SENDER = 'Naples Estate Jewelry <noreply@naplesestatejewelry.com>';
const REPLY_TO = 'info@naplesestatejewelry.com';
/** Shown as "Automatic (…)" in the order's email history (emailInitiatorLabel). */
const AUTOMATIC_SENDER_LABEL = 'Automatic (delivery tracking)';

/** Orders shipped within this many days are registered / re-checked by the sweep. */
const SWEEP_WINDOW_DAYS = 30;
/** Don't send "out for delivery" for a scan older than this (a stale tracker). */
const OUT_FOR_DELIVERY_MAX_AGE_MS = 24 * 3600_000;
/** Don't send "delivered" for a delivery older than this (registered late). */
const DELIVERED_MAX_AGE_MS = 7 * 24 * 3600_000;

const ORDER_COLUMNS = 'id, order_number, customer_name, customer_email, fulfillment_status, shipping_method, shipping_carrier, tracking_number, deleted_at';

interface TrackedOrder {
  id: string;
  order_number: string;
  customer_name: string | null;
  customer_email: string | null;
  fulfillment_status: string;
  shipping_method: string | null;
  shipping_carrier: string | null;
  tracking_number: string | null;
  deleted_at?: string | null;
}

export interface TrackingResult {
  ok: boolean;
  reason?: string;
  status?: string | null;
  emailsSent?: DeliveryEmailKind[];
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String((error as { message?: string })?.message ?? error);
}

function isValidEmail(value: string | null | undefined): value is string {
  return Boolean(value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()));
}

function isShippedWithTracking(order: TrackedOrder | null): order is TrackedOrder {
  return Boolean(
    order
      && !order.deleted_at
      && order.fulfillment_status === 'shipped'
      && order.shipping_method === 'shipping'
      && compactTrackingNumber(order.tracking_number),
  );
}

async function loadOrder(service: SupabaseClient, orderId: string): Promise<TrackedOrder | null> {
  const { data, error } = await service.from('orders').select(ORDER_COLUMNS).eq('id', orderId).maybeSingle();
  if (error) throw new Error(`Could not load order ${orderId}: ${error.message}`);
  return (data as TrackedOrder | null) ?? null;
}

async function loadRow(service: SupabaseClient, orderId: string): Promise<OrderTrackingRow | null> {
  const { data, error } = await service.from(TABLE).select('*').eq('order_id', orderId).maybeSingle();
  if (error) throw new Error(`Could not read ${TABLE}: ${error.message}`);
  return (data as OrderTrackingRow | null) ?? null;
}

/** Admin order page: this order's tracking row, or null (none yet, or the SQL has not run). */
export async function loadOrderTracking(client: SupabaseClient, orderId: string): Promise<OrderTrackingRow | null> {
  const { data, error } = await client.from(TABLE).select('*').eq('order_id', orderId).maybeSingle();
  if (error || !data) return null;
  return data as OrderTrackingRow;
}

/** Latest detail (by its own timestamp — EasyPost may deliver them out of order), optionally of one status. */
function latestDetail(details: EasyPostTrackingDetail[], status?: string): EasyPostTrackingDetail | null {
  let best: EasyPostTrackingDetail | null = null;
  let bestMs = -Infinity;
  details.forEach((detail, index) => {
    if (status && detail.status !== status) return;
    const ms = scanInstant(detail.datetime);
    // Unreadable stamps fall back to array order (later = newer).
    const key = Number.isNaN(ms) ? index - 1e15 : ms;
    if (key >= bestMs) {
      best = detail;
      bestMs = key;
    }
  });
  return best;
}

/**
 * Register (or refresh) the order's package with EasyPost. Called right after
 * the owner marks an order Shipped, from "Check tracking now", and by the
 * sweep for any shipped order that has no tracker yet. Never throws for an
 * EasyPost problem — the error is stored on the row and the sweep retries.
 */
export async function registerOrderTracking(service: SupabaseClient, orderId: string): Promise<TrackingResult> {
  if (!easyPostApiKey()) return { ok: false, reason: 'EasyPost is not connected (EASYPOST_API_KEY is not set).' };

  const order = await loadOrder(service, orderId);
  if (!isShippedWithTracking(order)) {
    return { ok: false, reason: 'The order is not marked Shipped with a tracking number.' };
  }

  let row = await loadRow(service, orderId);
  if (row && !sameTrackingNumber(row.tracking_number, order.tracking_number)) {
    // The owner changed the number: start over for the new package.
    const { error } = await service.from(TABLE).delete().eq('order_id', orderId);
    if (error) throw new Error(`Could not reset ${TABLE}: ${error.message}`);
    row = null;
  }

  if (row?.easypost_tracker_id) {
    try {
      const tracker = await retrieveTracker(row.easypost_tracker_id);
      return await applyTrackerUpdate(service, tracker);
    } catch (error) {
      await service.from(TABLE).update({ register_error: errorText(error), checked_at: new Date().toISOString() }).eq('order_id', orderId);
      return { ok: false, reason: errorText(error) };
    }
  }

  const now = new Date().toISOString();
  try {
    const tracker = await createTracker(compactTrackingNumber(order.tracking_number), easyPostCarrier(order.shipping_carrier));
    const { error } = await service.from(TABLE).upsert({
      order_id: orderId,
      tracking_number: order.tracking_number!.trim(),
      carrier: order.shipping_carrier?.trim() || null,
      easypost_tracker_id: tracker.id,
      register_error: null,
      updated_at: now,
    }, { onConflict: 'order_id' });
    if (error) throw new Error(`Could not save ${TABLE}: ${error.message}`);
    return await applyTrackerUpdate(service, tracker);
  } catch (error) {
    await service.from(TABLE).upsert({
      order_id: orderId,
      tracking_number: order.tracking_number!.trim(),
      carrier: order.shipping_carrier?.trim() || null,
      register_error: errorText(error),
      checked_at: now,
      updated_at: now,
    }, { onConflict: 'order_id' });
    return { ok: false, reason: errorText(error) };
  }
}

/**
 * Store what EasyPost knows about a package and send the email it calls for.
 * `tracker` must come from EasyPost with OUR key (retrieveTracker / createTracker),
 * never straight from a webhook body.
 */
export async function applyTrackerUpdate(service: SupabaseClient, tracker: EasyPostTracker): Promise<TrackingResult> {
  const { data: rowData, error: rowError } = await service
    .from(TABLE)
    .select('*')
    .eq('easypost_tracker_id', tracker.id)
    .maybeSingle();
  if (rowError) throw new Error(`Could not read ${TABLE}: ${rowError.message}`);
  const row = rowData as OrderTrackingRow | null;
  if (!row) return { ok: false, reason: 'No order uses this tracker.' };

  const carrier = tracker.carrier || row.carrier;
  const details = (Array.isArray(tracker.tracking_details) ? tracker.tracking_details : [])
    .map((detail) => ({ ...detail, datetime: carrierStamp(detail.datetime, carrier) }));
  const latest = latestDetail(details);
  const outForDelivery = latestDetail(details, 'out_for_delivery');
  const delivered = latestDetail(details, 'delivered');
  const status = tracker.status ?? null;
  const now = new Date().toISOString();

  const { error: updateError } = await service.from(TABLE).update({
    status,
    status_detail: tracker.status_detail ?? null,
    public_url: tracker.public_url ?? null,
    last_event_message: latest?.message ?? null,
    last_event_at: latest?.datetime ?? null,
    last_event_city: latest?.tracking_location?.city ?? null,
    last_event_state: latest?.tracking_location?.state ?? null,
    last_event_zip: latest?.tracking_location?.zip ?? null,
    out_for_delivery_at: outForDelivery?.datetime ?? row.out_for_delivery_at,
    delivered_at: delivered?.datetime ?? row.delivered_at,
    delivered_message: delivered?.message ?? row.delivered_message,
    register_error: null,
    checked_at: now,
    updated_at: now,
  }).eq('order_id', row.order_id);
  if (updateError) throw new Error(`Could not update ${TABLE}: ${updateError.message}`);

  // Expected delivery date (2026-11-19). Its own best-effort write: until
  // supabase/order-tracking-expected-date-2026-11.sql runs the columns do not
  // exist, and that must never stop the update above or the other emails.
  //
  // USPS fallback (owner, 2026-12-13): EasyPost relays no day for USPS
  // packages, so when the carrier is USPS and EasyPost has none, ask USPS
  // itself (usps-tracking.ts) — a DATE only; the decision and the send below
  // are the same for both sources. An order keeps whichever source FIRST
  // gave it a day (`est_delivery_source`, supabase/order-tracking-date-update-
  // 2026-12.sql): a switch EasyPost ↔ USPS must never read as a carrier
  // change. Until that column exists the fallback still fills gaps (EasyPost
  // wins whenever it has a day) but cannot lock the source.
  //
  // USPS's own day first (owner 2026-12-13 (19), "build A"; "I'd rather not
  // assume from the predicted"): for a USPS package that has no source yet,
  // USPS is asked BEFORE EasyPost's day is taken — its Tracking API (labels
  // under the shop's own Mailer ID), else its Service Standard counted from
  // the acceptance scan (any label). Once an order holds a USPS day it keeps
  // it until USPS itself gives another; EasyPost's day never leaks in. A USPS
  // package still waiting for its first scan takes no day at all (USPS's
  // standard starts at acceptance), so EasyPost cannot lock the source early.
  const easyPostDate = trackerExpectedDate(tracker);
  const sourceReady = 'est_delivery_source' in row;
  const storedSource: ExpectedDateSource | null = sourceReady ? (row.est_delivery_source ?? null) : null;
  // Late package (12-13 (22)): a USPS day that has PASSED while the package is
  // still moving was missed — the lock is dropped so a newer day (USPS's or
  // EasyPost's) can replace it, and the standard is never asked again.
  const uspsDayMissed = storedSource === 'usps' && !!row.est_delivery_date
    && !standardDayIsAhead(row.est_delivery_date, easternDayKey(Date.now()));
  let expectedDate: string | null = storedSource === 'usps' && !uspsDayMissed ? (row.est_delivery_date ?? null) : easyPostDate; // locked to USPS: EasyPost's day never leaks in
  let dateSource: ExpectedDateSource | null = uspsDayMissed
    ? (easyPostDate ? 'easypost' : storedSource)
    : storedSource ?? (easyPostDate ? 'easypost' : null);
  const isUsps = tracker.carrier === 'USPS' || easyPostCarrier(row.carrier) === 'USPS';
  const wantsUsps = storedSource !== 'easypost';
  if (isUsps && wantsUsps && uspsConfigured() && (status === 'in_transit' || status === 'pre_transit')) {
    const uspsDate = (await uspsExpectedDate(row.tracking_number))
      // The standard is computed once per order: only while it has no day yet.
      ?? (row.est_delivery_date ? null : await uspsStandardForOrder(service, row.order_id, details));
    if (uspsDate) {
      expectedDate = uspsDate;
      dateSource = 'usps';
    } else if (!storedSource && !row.est_delivery_date && status === 'pre_transit') {
      expectedDate = null;
      dateSource = null;
    }
  }
  const expectedColumnsReady = 'expected_email_at' in row;
  // 2026-12-13: absent until supabase/order-tracking-date-update-2026-12.sql runs.
  const updateColumnsReady = 'expected_emailed_date' in row;
  if (expectedColumnsReady && expectedDate && (expectedDate !== row.est_delivery_date || (sourceReady && dateSource !== storedSource))) {
    const patch: Record<string, unknown> = { est_delivery_date: expectedDate };
    if (sourceReady && dateSource && dateSource !== storedSource) patch.est_delivery_source = dateSource;
    const { error } = await service.from(TABLE).update(patch).eq('order_id', row.order_id);
    if (error) console.error('[tracking] est_delivery_date not saved:', error.message);
  }

  const order = await loadOrder(service, row.order_id);
  // Only while the order is still shipped with THIS number (the owner may have
  // un-marked it, edited the number, or moved it to the recycle bin).
  if (!isShippedWithTracking(order) || !sameTrackingNumber(order.tracking_number, row.tracking_number)) {
    return { ok: true, status, reason: 'Order no longer shipped with this number — no email.' };
  }
  if (!isValidEmail(order.customer_email)) return { ok: true, status, reason: 'No customer email on the order.' };

  // "Send customer shipping updates" (2026-11-24): off = no automatic email
  // for this order (the row above is still updated, so the page shows where
  // the package is); turned back on = only scans from that moment on.
  const setting = await loadDeliveryEmailSetting(service, order.id);
  if (!setting.on) return { ok: true, status, reason: 'Shipping updates are off for this order — no email.' };

  const sent: DeliveryEmailKind[] = [];
  const nowMs = Date.now();
  const recent = (raw: string | null | undefined, maxAgeMs: number) => {
    const ms = scanInstant(raw);
    return Number.isNaN(ms) || nowMs - ms <= maxAgeMs;
  };

  // Once per order, the first time an in-transit tracker carries a date that
  // has not passed (Eastern) — never when the package is already out for
  // delivery / delivered (those emails cover it), never again when it moves.
  if (
    expectedColumnsReady
    && status === 'in_transit'
    && expectedDate
    && expectedDate >= easternDayKey(nowMs)
    && !row.expected_email_at
    && !row.out_for_delivery_email_at
    && !row.delivered_email_at
    && scanAllowsDeliveryEmail(setting, latest?.datetime)
  ) {
    if (await sendDeliveryEmail(service, order, row, 'expected_delivery', {
      when: formatScanTime(latest?.datetime),
      place: formatScanPlace(latest?.tracking_location?.city, latest?.tracking_location?.state, latest?.tracking_location?.zip),
      where: null,
      message: latest?.message ?? null,
      expectedDate,
    }, updateColumnsReady
      // Remember the day the customer was told, so a later change is noticed.
      ? { set: { expected_emailed_date: expectedDate }, release: { expected_emailed_date: null } }
      : undefined,
    )) sent.push('expected_delivery');
  }

  // "Delivery date updated" (owner 2026-12-13, mockup 1): after the expected-
  // date email, when the carrier moves the day — earlier or later — while the
  // package is still in transit. At most DATE_UPDATE_EMAIL_CAP per order. The
  // claim matches on the day the customer was LAST told
  // (`expected_emailed_date`), so two passes racing on one change can never
  // both send, and the same day is never announced twice in a row. `row` is
  // the row BEFORE this pass, so an expected-date email sent just above never
  // gets an update in the same pass. ⛔ When a second date source arrives (the
  // USPS fallback), an order keeps whichever source first gave it a date — a
  // source switch is not a carrier change.
  const toldDay = row.expected_emailed_date ?? null;
  const updateCount = row.expected_update_count ?? 0;
  if (
    updateColumnsReady
    && status === 'in_transit'
    && expectedDate
    && toldDay
    && expectedDate !== toldDay
    && expectedDate >= easternDayKey(nowMs)
    && row.expected_email_at
    && updateCount < DATE_UPDATE_EMAIL_CAP
    && !row.out_for_delivery_email_at
    && !row.delivered_email_at
    && scanAllowsDeliveryEmail(setting, latest?.datetime)
  ) {
    if (await sendDeliveryEmail(service, order, row, 'date_updated', {
      when: formatScanTime(latest?.datetime),
      place: formatScanPlace(latest?.tracking_location?.city, latest?.tracking_location?.state, latest?.tracking_location?.zip),
      where: null,
      message: latest?.message ?? null,
      expectedDate,
      previousExpectedDate: toldDay,
    }, {
      match: { column: 'expected_emailed_date', value: toldDay },
      set: { expected_emailed_date: expectedDate, expected_update_count: updateCount + 1 },
      release: { expected_emailed_date: toldDay, expected_update_count: updateCount, expected_update_email_at: row.expected_update_email_at ?? null },
      keySuffix: expectedDate,
    })) sent.push('date_updated');
  }

  if (
    status === 'out_for_delivery'
    && !row.out_for_delivery_email_at
    && recent(outForDelivery?.datetime, OUT_FOR_DELIVERY_MAX_AGE_MS)
    && scanAllowsDeliveryEmail(setting, (outForDelivery ?? latest)?.datetime)
  ) {
    const scan = outForDelivery ?? latest;
    if (await sendDeliveryEmail(service, order, row, 'out_for_delivery', {
      when: formatScanTime(scan?.datetime),
      place: formatScanPlace(scan?.tracking_location?.city, scan?.tracking_location?.state, scan?.tracking_location?.zip),
      where: null,
    })) sent.push('out_for_delivery');
  }

  if (
    status === 'delivered'
    && !row.delivered_email_at
    && recent(delivered?.datetime, DELIVERED_MAX_AGE_MS)
    && scanAllowsDeliveryEmail(setting, (delivered ?? latest)?.datetime)
  ) {
    const scan = delivered ?? latest;
    if (await sendDeliveryEmail(service, order, row, 'delivered', {
      when: formatScanTime(scan?.datetime),
      place: null,
      where: deliveredWhere(scan?.message),
    })) sent.push('delivered');
  }

  return { ok: true, status, emailsSent: sent };
}

/**
 * USPS's Service Standard day for one order (12-13 (19), option A), or null.
 * Inputs: the acceptance scan (date + time + ZIP; the shop's ZIP when the scan
 * has none), the customer's ZIP, and the mail class from the bought label, the
 * Carrier box or the paid service (`standardsMailClass`). Best effort: a
 * missing input or an unrun SQL answers null — never an error into the sweep.
 */
async function uspsStandardForOrder(
  service: SupabaseClient,
  orderId: string,
  details: EasyPostTrackingDetail[],
): Promise<string | null> {
  const accepted = acceptanceScan(details);
  if (!accepted) return null;
  // Late-package guard (12-13 (22)): only a fresh acceptance, only a day still ahead.
  const todayKey = easternDayKey(Date.now());
  if (!acceptanceIsFresh(accepted.date, todayKey)) return null;
  const { data: order, error } = await service
    .from('orders')
    .select('shipping_address, shipping_carrier, shipping_method, shipping_fee, subtotal, payment_method')
    .eq('id', orderId)
    .maybeSingle();
  if (error || !order) return null;
  const toZip = destinationZip((order as { shipping_address?: unknown }).shipping_address);
  if (!toZip) return null;

  // The label bought from the order page, when there is one (absent until
  // supabase/order-labels-2026-12.sql runs — then this read just fails).
  const { data: label } = await service
    .from('order_labels')
    .select('service, weight_oz')
    .eq('order_id', orderId)
    .eq('status', 'bought')
    .order('bought_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  const labelRow = (label ?? null) as { service?: string | null; weight_oz?: number | string | null } | null;

  const o = order as { shipping_carrier?: string | null; shipping_method?: string | null; shipping_fee?: number | string | null; subtotal?: number | string | null; payment_method?: string | null };
  const mailClass = standardsMailClass({
    labelService: labelRow?.service ?? null,
    carrierText: o.shipping_carrier ?? null,
    serviceKind: describeShippingService({
      shipping_method: o.shipping_method,
      shipping_fee: o.shipping_fee,
      subtotal: o.subtotal,
      payment_method: o.payment_method ?? null,
    }).kind,
  });
  if (!mailClass) return null;
  const weightOz = Number(labelRow?.weight_oz);
  const day = await uspsServiceStandardDate({
    originZip: accepted.zip ?? ADDRESS.postalCode,
    destinationZip: toZip,
    acceptanceDate: accepted.date,
    acceptanceTime: accepted.time,
    mailClass,
    weightLb: Number.isFinite(weightOz) && weightOz > 0 ? weightOz / 16 : null,
  });
  return standardDayIsAhead(day, todayKey) ? day : null;
}

/** Where each automatic email is claimed (set before sending, cleared on a failed send). */
const EMAIL_CLAIM_COLUMN: Record<DeliveryEmailKind, string> = {
  expected_delivery: 'expected_email_at',
  date_updated: 'expected_update_email_at',
  out_for_delivery: 'out_for_delivery_email_at',
  delivered: 'delivered_email_at',
};

/** How one send is claimed beyond "the claim column is still NULL". */
interface EmailClaim {
  /** Extra columns written with the claim … */
  set?: Record<string, unknown>;
  /** … and put back when the send fails (the claim column itself goes back to NULL unless listed here). */
  release?: Record<string, unknown>;
  /** date_updated: the claim wins only while this column still holds this value (the day last told). */
  match?: { column: string; value: string };
  /** Extra part of the Resend idempotency key (date_updated: the new day — each change is its own email). */
  keySuffix?: string;
}

async function sendDeliveryEmail(
  service: SupabaseClient,
  order: TrackedOrder,
  row: OrderTrackingRow,
  kind: DeliveryEmailKind,
  scan: Parameters<typeof buildDeliveryUpdateEmailContent>[2],
  claim?: EmailClaim,
): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    console.error('[tracking] RESEND_API_KEY is not set — delivery email not sent.');
    return false;
  }
  const column = EMAIL_CLAIM_COLUMN[kind];

  // Claim first: only the caller whose conditional update changes the row
  // sends — NULL → now() on the claim column, or (date_updated) "the day last
  // told is still the one we compared against".
  const claimedAt = new Date().toISOString();
  const claimUpdate = service
    .from(TABLE)
    .update({ ...(claim?.set ?? {}), [column]: claimedAt })
    .eq('order_id', row.order_id);
  const { data: claimed, error: claimError } = await (claim?.match
    ? claimUpdate.eq(claim.match.column, claim.match.value)
    : claimUpdate.is(column, null)
  ).select('order_id');
  if (claimError) throw new Error(`Could not claim the ${kind} email: ${claimError.message}`);
  if (!claimed || claimed.length === 0) return false;

  const recipient = order.customer_email!.trim();
  // In the customer's language (2026-11-21).
  const content = buildDeliveryUpdateEmailContent(order, kind, scan, await loadOrderLanguage(service, order.id));
  try {
    const { Resend } = await import('resend');
    const resend = new Resend(resendKey);
    const result = await resend.emails.send(
      {
        from: SENDER,
        replyTo: REPLY_TO,
        to: recipient,
        subject: content.subject,
        html: content.html,
        text: content.text,
      },
      { idempotencyKey: `order-${order.id}-${kind}-${row.easypost_tracker_id ?? compactTrackingNumber(row.tracking_number)}${claim?.keySuffix ? `-${claim.keySuffix}` : ''}` },
    );
    if (result.error || !result.data?.id) {
      throw new Error(result.error?.message ?? 'Resend did not return an accepted email ID.');
    }
  } catch (error) {
    console.error(`[tracking] ${kind} email failed for ${order.order_number}:`, errorText(error));
    // Release the claim so the next webhook or sweep retries.
    await service.from(TABLE).update({ [column]: null, ...(claim?.release ?? {}) }).eq('order_id', row.order_id).eq(column, claimedAt);
    return false;
  }

  const { error: logError } = await logOrderEmail(service, {
    order_id: order.id,
    email_type: 'fulfillment_update',
    recipient,
    subject: content.subject,
    status: kind,
    sent_by: null,
    sent_by_email: AUTOMATIC_SENDER_LABEL,
  }, { html: content.html, text: content.text });
  if (logError) console.error('[tracking] order_emails insert failed:', logError);
  return true;
}

export interface TrackingSweepResult {
  ok: boolean;
  skipped?: string;
  registered: number;
  refreshed: number;
  emailsSent: number;
  errors: string[];
}

/**
 * Hourly safety net (pg_cron `nej-order-tracking-sweep`):
 * 1. every shipped order from the last 30 days with a tracking number but no
 *    working tracker gets registered;
 * 2. every tracker still on its way — or delivered with the email not yet
 *    sent — is re-read from EasyPost and applied.
 */
export async function sweepOrderTracking(service: SupabaseClient): Promise<TrackingSweepResult> {
  const result: TrackingSweepResult = { ok: true, registered: 0, refreshed: 0, emailsSent: 0, errors: [] };
  if (!easyPostApiKey()) return { ...result, skipped: 'EASYPOST_API_KEY is not set.' };

  const since = new Date(Date.now() - SWEEP_WINDOW_DAYS * 24 * 3600_000).toISOString();

  const { data: orders, error: ordersError } = await service
    .from('orders')
    .select('id, tracking_number')
    .eq('fulfillment_status', 'shipped')
    .eq('shipping_method', 'shipping')
    .not('tracking_number', 'is', null)
    .is('deleted_at', null)
    .gte('updated_at', since)
    .limit(100);
  if (ordersError) throw new Error(`Could not list shipped orders: ${ordersError.message}`);

  const shipped = ((orders ?? []) as Array<{ id: string; tracking_number: string | null }>)
    .filter((order) => compactTrackingNumber(order.tracking_number));
  const rowsById = new Map<string, OrderTrackingRow>();
  if (shipped.length > 0) {
    const { data: rows, error: rowsError } = await service
      .from(TABLE)
      .select('*')
      .in('order_id', shipped.map((order) => order.id));
    if (rowsError) throw new Error(`Could not read ${TABLE}: ${rowsError.message}`);
    for (const row of (rows ?? []) as OrderTrackingRow[]) rowsById.set(row.order_id, row);
  }

  const handled = new Set<string>();
  for (const order of shipped.slice(0, 25)) {
    const row = rowsById.get(order.id);
    if (row?.easypost_tracker_id && sameTrackingNumber(row.tracking_number, order.tracking_number)) continue;
    handled.add(order.id);
    try {
      const outcome = await registerOrderTracking(service, order.id);
      if (outcome.ok) result.registered += 1;
      else if (outcome.reason) result.errors.push(`${order.id}: ${outcome.reason}`);
      result.emailsSent += outcome.emailsSent?.length ?? 0;
    } catch (error) {
      result.errors.push(`${order.id}: ${errorText(error)}`);
    }
  }

  const { data: active, error: activeError } = await service
    .from(TABLE)
    .select('*')
    .not('easypost_tracker_id', 'is', null)
    .gte('created_at', since)
    .order('checked_at', { ascending: true, nullsFirst: true })
    .limit(60);
  if (activeError) throw new Error(`Could not list ${TABLE}: ${activeError.message}`);

  const nowMs = Date.now();
  const due = ((active ?? []) as OrderTrackingRow[]).filter((row) => !handled.has(row.order_id) && (
    !FINAL_TRACKING_STATUSES.has(String(row.status ?? ''))
    // Delivered but the email has not gone (a failed send) — retry while it is still news.
    || (row.status === 'delivered' && !row.delivered_email_at && nowMs - scanInstant(row.delivered_at) <= DELIVERED_MAX_AGE_MS)
  ));

  for (const row of due.slice(0, 40)) {
    try {
      const tracker = await retrieveTracker(row.easypost_tracker_id!);
      const outcome = await applyTrackerUpdate(service, tracker);
      result.refreshed += 1;
      result.emailsSent += outcome.emailsSent?.length ?? 0;
    } catch (error) {
      result.errors.push(`${row.order_id}: ${errorText(error)}`);
    }
  }

  result.ok = result.errors.length === 0;
  return result;
}
