/**
 * Payment review (owner, 2026-12-17) — pure rules, no I/O.
 *
 * Every online payment is a PayPal AUTHORIZATION (a hold). The owner reviews
 * the order and presses Approve & capture or Reject & release; an undecided
 * hold is released by the sweep when `hold_expires_at` passes. This file holds
 * what can be tested without PayPal or a database: the settings shape and
 * defaults, the risk score, what PayPal reported about the card, and the hold
 * clock. The server side is `lib/payment-review-server.ts`; the flow is in
 * `project-docs/features/payment-review.md`.
 *
 * ⛔ The risk reasons are for the OWNER only. Nothing here may reach a buyer
 * screen or email: telling a fraudster which check tripped teaches them to
 * avoid it.
 * ⛔ No signal ever rejects an order on its own. The score only ranks orders
 * for the owner; the decision is always a person pressing a button (or, with
 * review_all off, an automatic capture of a LOW order under the line).
 */

export type PaymentReviewSettings = {
  reviewAll: boolean;
  autoCaptureUnder: number | null;
  reviewLine: number;
  maxOnlineOrder: number | null;
  moderateFrom: number;
  highFrom: number;
  scaAlways: boolean;
  holdHours: number;
  alertHigh: boolean;
  alertOver: number | null;
  signatureFrom: number | null;
  botCheck: boolean;
};

/** The owner's answers on mockup 1 (2026-12-17). Also the fallback before the SQL runs. */
export const DEFAULT_PAYMENT_REVIEW_SETTINGS: PaymentReviewSettings = {
  reviewAll: true,
  autoCaptureUnder: null,
  reviewLine: 2500,
  maxOnlineOrder: 10000,
  moderateFrom: 3,
  highFrom: 6,
  scaAlways: true,
  holdHours: 72,
  alertHigh: true,
  alertOver: 2500,
  signatureFrom: 500,
  botCheck: true,
};

/** PayPal guarantees an authorization's funds for 3 days (the honor period). */
export const MAX_HOLD_HOURS = 72;
/** Reminder emails to the owner, hours after the hold started. */
export const HOLD_REMINDER_HOURS = [24, 48] as const;

function num(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** A settings row (snake_case, from the DB) → settings, every value clamped. */
export function settingsFromRow(row: Record<string, unknown> | null | undefined): PaymentReviewSettings {
  const d = DEFAULT_PAYMENT_REVIEW_SETTINGS;
  if (!row) return { ...d };
  const moderateFrom = Math.max(1, Math.round(num(row.moderate_from) ?? d.moderateFrom));
  const highFrom = Math.max(moderateFrom + 1, Math.round(num(row.high_from) ?? d.highFrom));
  const holdHours = Math.min(MAX_HOLD_HOURS, Math.max(1, Math.round(num(row.hold_hours) ?? d.holdHours)));
  return {
    reviewAll: row.review_all === undefined ? d.reviewAll : row.review_all !== false,
    autoCaptureUnder: num(row.auto_capture_under),
    reviewLine: num(row.review_line) ?? d.reviewLine,
    maxOnlineOrder: row.max_online_order === undefined ? d.maxOnlineOrder : num(row.max_online_order),
    moderateFrom,
    highFrom,
    scaAlways: row.sca_always === undefined ? d.scaAlways : row.sca_always !== false,
    holdHours,
    alertHigh: row.alert_high === undefined ? d.alertHigh : row.alert_high !== false,
    alertOver: row.alert_over === undefined ? d.alertOver : num(row.alert_over),
    signatureFrom: row.signature_from === undefined ? d.signatureFrom : num(row.signature_from),
    botCheck: row.bot_check === undefined ? d.botCheck : row.bot_check !== false,
  };
}

/** Settings → the DB row (for the admin save). */
export function settingsToRow(settings: PaymentReviewSettings): Record<string, unknown> {
  return {
    review_all: settings.reviewAll,
    auto_capture_under: settings.autoCaptureUnder,
    review_line: settings.reviewLine,
    max_online_order: settings.maxOnlineOrder,
    moderate_from: settings.moderateFrom,
    high_from: settings.highFrom,
    sca_always: settings.scaAlways,
    hold_hours: settings.holdHours,
    alert_high: settings.alertHigh,
    alert_over: settings.alertOver,
    signature_from: settings.signatureFrom,
    bot_check: settings.botCheck,
  };
}

/** Parse the admin form body. Returns an error string for the first bad field. */
export function parseSettingsInput(body: unknown): { settings: PaymentReviewSettings } | { error: string } {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const money = (key: string, allowNull: boolean): number | null | 'bad' => {
    const v = b[key];
    if (v === null || v === undefined || v === '') return allowNull ? null : 'bad';
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 'bad';
  };
  const reviewLine = money('reviewLine', false);
  const maxOnlineOrder = money('maxOnlineOrder', true);
  const autoCaptureUnder = money('autoCaptureUnder', true);
  const alertOver = money('alertOver', true);
  const signatureFrom = money('signatureFrom', true);
  if (reviewLine === 'bad' || reviewLine === null) return { error: 'Review line must be a dollar amount.' };
  if (maxOnlineOrder === 'bad') return { error: 'Largest online order must be a dollar amount or blank.' };
  if (autoCaptureUnder === 'bad') return { error: 'Auto-capture amount must be a dollar amount or blank.' };
  if (alertOver === 'bad') return { error: 'Alert amount must be a dollar amount or blank.' };
  if (signatureFrom === 'bad') return { error: 'Signature amount must be a dollar amount or blank.' };
  const moderateFrom = Math.round(Number(b.moderateFrom));
  const highFrom = Math.round(Number(b.highFrom));
  if (!Number.isFinite(moderateFrom) || moderateFrom < 1) return { error: 'Moderate must start at 1 point or more.' };
  if (!Number.isFinite(highFrom) || highFrom <= moderateFrom) return { error: 'High must start above Moderate.' };
  const holdHours = Math.round(Number(b.holdHours));
  if (!Number.isFinite(holdHours) || holdHours < 1 || holdHours > MAX_HOLD_HOURS) {
    return { error: `Hold length must be 1 to ${MAX_HOLD_HOURS} hours (PayPal's guaranteed window).` };
  }
  const reviewAll = b.reviewAll !== false;
  if (!reviewAll && (autoCaptureUnder === null || autoCaptureUnder <= 0)) {
    return { error: 'Set the amount under which Low-risk orders are captured automatically.' };
  }
  return {
    settings: {
      reviewAll,
      autoCaptureUnder,
      reviewLine,
      maxOnlineOrder,
      moderateFrom,
      highFrom,
      scaAlways: b.scaAlways !== false,
      holdHours,
      alertHigh: b.alertHigh !== false,
      alertOver,
      signatureFrom,
      botCheck: b.botCheck !== false,
    },
  };
}

/** True when this total is over the largest online order (checkout asks for a bank wire). */
export function exceedsOnlineLimit(total: number, settings: Pick<PaymentReviewSettings, 'maxOnlineOrder'>): boolean {
  return settings.maxOnlineOrder !== null && settings.maxOnlineOrder > 0 && total > settings.maxOnlineOrder + 0.005;
}

// ---------------------------------------------------------------------------
// What PayPal reported about the payment
// ---------------------------------------------------------------------------

export type PaymentChecks = {
  /** paypal | venmo | card | apple_pay | google_pay | unknown */
  source: string;
  cardBrand: string | null;
  cardLast4: string | null;
  cardType: string | null;
  cardCountry: string | null;
  billingState: string | null;
  billingPostal: string | null;
  billingCountry: string | null;
  payerEmail: string | null;
  payerCountry: string | null;
  payerStatus: string | null;
  threeDS: { enrollment: string | null; authentication: string | null; liabilityShift: string | null } | null;
  avsCode: string | null;
  cvvCode: string | null;
  responseCode: string | null;
  sellerProtection: string | null;
  authorizationStatus: string | null;
  authorizationStatusReason: string | null;
};

function obj(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function str(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

/**
 * Read the checks out of the PayPal ORDER returned by `/authorize` (or a GET of
 * the order). Only brand + last 4 of a card are ever kept — PayPal never sends
 * the full number or the security code, and this never asks for them.
 */
export function extractPaymentChecks(rawOrder: unknown): PaymentChecks {
  const order = obj(rawOrder);
  const source = obj(order.payment_source);
  const sourceName = ['card', 'paypal', 'venmo', 'apple_pay', 'google_pay'].find((key) => key in source) ?? 'unknown';
  const sourceBody = obj(source[sourceName]);
  const card = sourceName === 'card' ? sourceBody : obj(sourceBody.card);
  const billing = obj(card.billing_address);
  const authResult = obj(card.authentication_result);
  const threeDSRaw = obj(authResult.three_d_secure);
  // `{ data_only: false }` alone (a card that is not enrolled) counts as not run.
  const hasThreeDS = Boolean(str(threeDSRaw.enrollment_status) || str(threeDSRaw.authentication_status) || str(authResult.liability_shift));
  const payer = obj(order.payer);
  const payerAddress = obj(payer.address);
  const paypalAddress = obj(sourceBody.address);

  const unit = obj((Array.isArray(order.purchase_units) ? order.purchase_units : [])[0]);
  const payments = obj(unit.payments);
  const authorizations = Array.isArray(payments.authorizations) ? payments.authorizations : [];
  const authorization = obj(authorizations[0]);
  const processor = obj(authorization.processor_response);
  const protection = obj(authorization.seller_protection);
  const statusDetails = obj(authorization.status_details);

  return {
    source: sourceName,
    cardBrand: str(card.brand),
    cardLast4: str(card.last_digits),
    cardType: str(card.type),
    // PayPal's field is `bin_country_code` (seen on a live order 2026-12-27); the
    // old name was never sent, so the foreign-card check never ran.
    cardCountry: (str(obj(card.bin_details).bin_country_code) ?? str(obj(card.bin_details).issuing_country_code))?.toUpperCase() ?? null,
    billingState: str(billing.admin_area_1),
    billingPostal: str(billing.postal_code),
    billingCountry: str(billing.country_code),
    payerEmail: str(sourceBody.email_address) ?? str(payer.email_address),
    payerCountry: str(paypalAddress.country_code) ?? str(payerAddress.country_code),
    payerStatus: str(sourceBody.account_status),
    threeDS: hasThreeDS
      ? {
          enrollment: str(threeDSRaw.enrollment_status),
          authentication: str(threeDSRaw.authentication_status),
          liabilityShift: str(authResult.liability_shift),
        }
      : null,
    avsCode: str(processor.avs_code),
    cvvCode: str(processor.cvv_code),
    responseCode: str(processor.response_code),
    sellerProtection: str(protection.status),
    authorizationStatus: str(authorization.status),
    authorizationStatusReason: str(statusDetails.reason),
  };
}

// ---------------------------------------------------------------------------
// Risk score
// ---------------------------------------------------------------------------

export type RiskLevel = 'low' | 'moderate' | 'high';
export type RiskSignal = { key: string; points: number; label: string; detail?: string };
export type RiskResult = { level: RiskLevel; score: number; signals: RiskSignal[]; passed: RiskSignal[] };

export type CheckoutContext = {
  ip: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  /** "iPhone · Safari" (lib/bank-check.ts) and the browser's own text it came from (2026-12-27). */
  device?: string | null;
  userAgent?: string | null;
  /** Turnstile: 'passed' | 'failed' | 'missing' | 'off' */
  botCheck?: string | null;
};

export type RiskInput = {
  total: number;
  shippingMethod: string | null;
  shippingState: string | null;
  shippingPostal: string | null;
  shippingCountry: string | null;
  checks: PaymentChecks;
  context: CheckoutContext | null;
  /** Checkout attempts (orders created) from this IP / email in the last hour, this one included. */
  attemptsLastHour: number;
  /** OTHER held/paid orders from this IP, email or shipping address in the last 24 h. */
  otherOrdersLastDay: number;
  /** Which of email / phone / address the owner has flagged before. */
  flagged: string[];
  /** First order from this email (no earlier paid order). */
  firstOrder: boolean;
};

const US_STATE_NAMES: Record<string, string> = {
  ALABAMA: 'AL', ALASKA: 'AK', ARIZONA: 'AZ', ARKANSAS: 'AR', CALIFORNIA: 'CA', COLORADO: 'CO', CONNECTICUT: 'CT',
  DELAWARE: 'DE', 'DISTRICT OF COLUMBIA': 'DC', FLORIDA: 'FL', GEORGIA: 'GA', HAWAII: 'HI', IDAHO: 'ID', ILLINOIS: 'IL',
  INDIANA: 'IN', IOWA: 'IA', KANSAS: 'KS', KENTUCKY: 'KY', LOUISIANA: 'LA', MAINE: 'ME', MARYLAND: 'MD',
  MASSACHUSETTS: 'MA', MICHIGAN: 'MI', MINNESOTA: 'MN', MISSISSIPPI: 'MS', MISSOURI: 'MO', MONTANA: 'MT',
  NEBRASKA: 'NE', NEVADA: 'NV', 'NEW HAMPSHIRE': 'NH', 'NEW JERSEY': 'NJ', 'NEW MEXICO': 'NM', 'NEW YORK': 'NY',
  'NORTH CAROLINA': 'NC', 'NORTH DAKOTA': 'ND', OHIO: 'OH', OKLAHOMA: 'OK', OREGON: 'OR', PENNSYLVANIA: 'PA',
  'RHODE ISLAND': 'RI', 'SOUTH CAROLINA': 'SC', 'SOUTH DAKOTA': 'SD', TENNESSEE: 'TN', TEXAS: 'TX', UTAH: 'UT',
  VERMONT: 'VT', VIRGINIA: 'VA', WASHINGTON: 'WA', 'WEST VIRGINIA': 'WV', WISCONSIN: 'WI', WYOMING: 'WY',
};

/** "Florida" / "fl" / "US-FL" → "FL". Null when unreadable. */
export function stateCode(value: string | null | undefined): string | null {
  if (!value) return null;
  const v = value.trim().toUpperCase().replace(/^US-/, '');
  if (/^[A-Z]{2}$/.test(v)) return v;
  return US_STATE_NAMES[v] ?? null;
}

const AVS_NO_MATCH = new Set(['N', 'C']);
const AVS_PARTIAL = new Set(['A', 'Z', 'W', 'B', 'P', 'I']);
const AVS_UNAVAILABLE = new Set(['U', 'R', 'S', 'G', 'E']);
const AVS_MATCH = new Set(['Y', 'X', 'D', 'F', 'M']);

export function scoreRisk(input: RiskInput, settings: Pick<PaymentReviewSettings, 'reviewLine' | 'moderateFrom' | 'highFrom'>): RiskResult {
  const signals: RiskSignal[] = [];
  const passed: RiskSignal[] = [];
  const add = (key: string, points: number, label: string, detail?: string) => signals.push({ key, points, label, detail });
  const ok = (key: string, label: string, detail?: string) => passed.push({ key, points: 0, label, detail });
  const c = input.checks;
  const isCard = c.source === 'card' || c.source === 'google_pay' || c.source === 'apple_pay';
  const shipping = input.shippingMethod !== 'pickup' && Boolean(input.shippingState);
  const shipState = stateCode(input.shippingState);
  const billState = stateCode(c.billingState);

  if (input.flagged.length > 0) {
    add('flagged', 6, `Matches a customer you flagged before (${input.flagged.join(', ')})`);
  }

  // Billing vs shipping.
  if (shipping && billState && shipState) {
    if (billState !== shipState) {
      add('bill_ship_state', 3, 'Ships to a different state than the billing address',
        `Billing: ${[c.billingPostal, billState].filter(Boolean).join(' ')} · Shipping: ${[input.shippingPostal, shipState].filter(Boolean).join(' ')}`);
    } else if (c.billingPostal && input.shippingPostal && c.billingPostal.slice(0, 5) !== input.shippingPostal.slice(0, 5)) {
      add('bill_ship_zip', 1, 'Ships to a different ZIP than the billing address (same state)');
    } else {
      ok('bill_ship', 'Shipping address matches the billing address');
    }
  }

  // Card checks (AVS / CVV), card payments only.
  if (isCard) {
    const avs = (c.avsCode ?? '').toUpperCase();
    if (AVS_NO_MATCH.has(avs)) add('avs_no_match', 3, "Billing street and ZIP did not match the bank's record (AVS)", `PayPal code ${avs}`);
    else if (AVS_PARTIAL.has(avs)) add('avs_partial', 1, 'Only part of the billing address matched the bank (AVS)', `PayPal code ${avs}`);
    else if (AVS_UNAVAILABLE.has(avs)) add('avs_unavailable', 1, 'The bank could not check the billing address (AVS)', `PayPal code ${avs}`);
    else if (AVS_MATCH.has(avs)) ok('avs', "Billing street and ZIP matched the bank's record (AVS)", `PayPal code ${avs}`);

    const cvv = (c.cvvCode ?? '').toUpperCase();
    if (cvv === 'N') add('cvv_no_match', 4, 'Card security code (CVV) did NOT match', 'PayPal code N');
    else if (['P', 'S', 'U', 'X'].includes(cvv)) add('cvv_unavailable', 1, 'Card security code could not be checked', `PayPal code ${cvv}`);
    else if (cvv === 'M') ok('cvv', 'Card security code (CVV) matched', 'PayPal code M');

    if (c.cardCountry && c.cardCountry !== 'US') add('card_foreign', 2, `Card issued outside the U.S. (${c.cardCountry})`);
  }

  // 3-D Secure. Not run at all is normal for U.S. cards — no points.
  if (c.threeDS) {
    const shift = (c.threeDS.liabilityShift ?? '').toUpperCase();
    const auth = (c.threeDS.authentication ?? '').toUpperCase();
    if (shift === 'POSSIBLE' || shift === 'YES') {
      ok('three_ds', auth === 'A' ? "Card's bank was asked but did not confirm the buyer (3-D Secure)" : "Card's bank verified the buyer (3-D Secure)", `Liability shift ${shift}`);
    } else if (auth === 'U' || auth === 'A' || shift === 'UNKNOWN') {
      add('three_ds_inconclusive', 2, "Card's bank security check (3-D Secure) did not finish",
        `Enrollment ${c.threeDS.enrollment ?? '—'} · authentication ${auth || '—'} · liability shift ${shift || '—'}`);
    } else if (shift === 'NO') {
      add('three_ds_no_shift', 1, '3-D Secure gave no liability shift',
        `Enrollment ${c.threeDS.enrollment ?? '—'} · authentication ${auth || '—'}`);
    }
  }

  // PayPal account (PayPal / Venmo payments).
  if (c.source === 'paypal') {
    if (c.payerStatus && c.payerStatus !== 'VERIFIED') add('paypal_unverified', 1, 'PayPal account is not verified');
    else if (c.payerStatus === 'VERIFIED') ok('paypal_verified', 'PayPal account is verified');
    if (c.payerCountry && c.payerCountry !== 'US') add('paypal_foreign', 2, `PayPal account country is ${c.payerCountry}`);
  }
  if (c.billingCountry && c.billingCountry !== 'US') add('billing_foreign', 2, `Billing address is outside the U.S. (${c.billingCountry})`);

  // PayPal's own warnings.
  const authStatus = (c.authorizationStatus ?? '').toUpperCase();
  if (authStatus === 'PENDING') {
    add('paypal_pending', 2, 'PayPal marked the authorization PENDING', c.authorizationStatusReason ?? undefined);
  }
  if (c.responseCode && c.responseCode !== '0000' && c.responseCode !== '00') {
    add('processor_response', 1, 'Card processor returned a non-standard response', `Code ${c.responseCode}`);
  }

  // Internet location.
  const ctx = input.context;
  if (ctx?.country && ctx.country !== 'US') {
    add('ip_foreign', 2, `Visitor's internet location is outside the U.S. (${[ctx.city, ctx.country].filter(Boolean).join(', ')})`);
  } else if (ctx?.region && ctx.country === 'US') {
    const ipState = stateCode(ctx.region);
    const known = [billState, shipState].filter(Boolean);
    if (ipState && known.length > 0 && !known.includes(ipState)) {
      add('ip_state', 1, "Visitor's internet location is in another state",
        `${[ctx.city, ipState].filter(Boolean).join(', ')} · billing ${billState ?? '—'} · shipping ${shipState ?? '—'}`);
    } else if (ipState) {
      ok('ip_state', `Visitor's internet location: ${[ctx.city, ipState].filter(Boolean).join(', ')}`);
    }
  }

  // Bot check.
  if (ctx?.botCheck === 'failed') add('bot_failed', 3, 'Bot check failed at checkout');
  else if (ctx?.botCheck === 'missing') add('bot_missing', 1, 'Bot check did not run in the buyer\'s browser');
  else if (ctx?.botCheck === 'passed') ok('bot', 'Bot check passed');

  // Velocity.
  if (input.attemptsLastHour >= 4) add('attempts', 3, `${input.attemptsLastHour} payment attempts in the last hour`);
  else if (input.attemptsLastHour >= 2) add('attempts', 1, `${input.attemptsLastHour} payment attempts in the last hour`);
  else ok('attempts', '1 payment attempt in the last hour');
  if (input.otherOrdersLastDay >= 2) add('orders_day', 2, `${input.otherOrdersLastDay} other orders from the same internet address, email or shipping address in 24 h`);
  else if (input.otherOrdersLastDay === 1) add('orders_day', 1, '1 other order from the same internet address, email or shipping address in 24 h');

  // Value.
  if (input.total > settings.reviewLine * 2) add('value', 2, `Order total ${money(input.total)} is more than twice your ${money(settings.reviewLine)} review line`);
  else if (input.total > settings.reviewLine) add('value', 1, `Order total ${money(input.total)} is above your ${money(settings.reviewLine)} review line`);

  if (input.firstOrder && input.flagged.length === 0) ok('history', 'No earlier order from this email — none ever flagged');
  else if (!input.firstOrder && input.flagged.length === 0) ok('history', 'Has bought here before');

  const score = signals.reduce((sum, s) => sum + s.points, 0);
  const level: RiskLevel = score >= settings.highFrom ? 'high' : score >= settings.moderateFrom ? 'moderate' : 'low';
  return { level, score, signals, passed };
}

function money(value: number): string {
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Netlify's `x-nf-geo` header (base64 JSON) → country / region / city. */
export function parseNetlifyGeo(header: string | null | undefined): Pick<CheckoutContext, 'country' | 'region' | 'city'> {
  const empty = { country: null, region: null, city: null };
  if (!header) return empty;
  try {
    const text = header.trim().startsWith('{') ? header : Buffer.from(header, 'base64').toString('utf8');
    const geo = JSON.parse(text) as Record<string, unknown>;
    const country = obj(geo.country);
    const subdivision = obj(geo.subdivision);
    return {
      country: str(country.code),
      region: str(subdivision.code) ?? str(subdivision.name),
      city: str(geo.city),
    };
  } catch {
    return empty;
  }
}

// ---------------------------------------------------------------------------
// Hold clock + whether to capture automatically
// ---------------------------------------------------------------------------

export function holdExpiresAt(authorizedAt: Date, settings: Pick<PaymentReviewSettings, 'holdHours'>): Date {
  const hours = Math.min(MAX_HOLD_HOURS, Math.max(1, settings.holdHours));
  return new Date(authorizedAt.getTime() + hours * 3600_000);
}

/** Which reminder (1 = 24 h, 2 = 48 h) is due now, or null. */
export function reminderDue(authorizedAt: Date, remindersSent: number, holdEnds: Date, now: Date): number | null {
  const ageHours = (now.getTime() - authorizedAt.getTime()) / 3600_000;
  for (let index = HOLD_REMINDER_HOURS.length - 1; index >= 0; index -= 1) {
    const at = HOLD_REMINDER_HOURS[index];
    if (ageHours >= at && remindersSent < index + 1 && holdEnds.getTime() > now.getTime()) return index + 1;
  }
  return null;
}

/** With review_all off, a LOW order under the line is captured right away. Never anything else. */
export function shouldAutoCapture(level: RiskLevel, total: number, settings: Pick<PaymentReviewSettings, 'reviewAll' | 'autoCaptureUnder'>): boolean {
  if (settings.reviewAll) return false;
  if (level !== 'low') return false;
  return settings.autoCaptureUnder !== null && total < settings.autoCaptureUnder;
}

/** Owner alert: High risk (when on), or a total above alertOver. */
export function shouldAlertOwner(level: RiskLevel, total: number, settings: Pick<PaymentReviewSettings, 'alertHigh' | 'alertOver'>): boolean {
  if (settings.alertHigh && level === 'high') return true;
  return settings.alertOver !== null && total > settings.alertOver;
}

/** Order statuses an admin may NOT ship / label / mark ready while true. */
export function paymentBlocksFulfillment(paymentStatus: string | null | undefined, paymentMethod?: string | null): boolean {
  const status = String(paymentStatus ?? '').toLowerCase();
  if (status === 'authorized' || status === 'voided') return true;
  // An online (PayPal) order must be captured. In-store / invoice-paid-another-way
  // orders carry their own payment methods and keep today's behaviour.
  const method = String(paymentMethod ?? '').toLowerCase();
  if (method === 'paypal' && status !== 'paid' && status !== 'partially_refunded') return true;
  return false;
}

/** Labels for the new payment states (admin). */
export function paymentStatusLabel(status: string | null | undefined): string {
  switch (String(status ?? '').toLowerCase()) {
    case 'authorized': return 'Held · review';
    case 'voided': return 'Released';
    case 'paid': return 'Paid';
    case 'partially_refunded': return 'Partly refunded';
    case 'refunded': return 'Refunded';
    case 'failed': return 'Failed';
    case 'pending': return 'Pending';
    case 'unpaid': return 'Unpaid';
    default: return String(status ?? '');
  }
}
