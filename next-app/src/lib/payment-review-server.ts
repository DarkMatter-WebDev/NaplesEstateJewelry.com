import 'server-only';
import { refreshPieces } from '@/lib/shop-refresh';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  authorizePayPalOrder,
  capturePayPalAuthorization,
  getPayPalOrder,
  getPayPalOrderCapture,
  paypalErrorInfo,
  isPayPalCaptureDecline,
  voidPayPalAuthorization,
  type PayPalAuthorizationResult,
  parsePayPalAuthorizeResponse,
} from '@/lib/paypal';
import {
  DEFAULT_PAYMENT_REVIEW_SETTINGS,
  extractPaymentChecks,
  holdExpiresAt,
  parseNetlifyGeo,
  reminderDue,
  scoreRisk,
  settingsFromRow,
  shouldAlertOwner,
  shouldAutoCapture,
  type CheckoutContext,
  type PaymentChecks,
  type PaymentReviewSettings,
  type RiskResult,
} from '@/lib/payment-review';
import { buildHoldReleasedEmail, buildOwnerReviewEmail, buildPendingReviewEmail } from '@/lib/payment-review-emails';
import { withSavedBilling } from '@/lib/order-billing';
import { finalizePaidOrder } from '@/lib/order-finalize';
import { scheduleProductStatusHooks } from '@/lib/product-status-hooks';
import { getSiteUrl } from '@/lib/order-email-branding';
import { ownerNotificationRecipient } from '@/lib/order-owner-notification';
import { logOrderEmail } from '@/lib/email-copies';
import { loadOrderLanguage } from '@/lib/order-language-server';
import { deviceLabel } from '@/lib/bank-check';
import { getClientIp } from '@/lib/rate-limit';

/**
 * Payment review — server side (owner, 2026-12-17). Pure rules live in
 * `lib/payment-review.ts`; the flow is `project-docs/features/payment-review.md`.
 *
 *   buyer approves in PayPal → `holdApprovedOrder` (authorize, hold the pieces,
 *   score, emails) → owner: `approveHeldOrder` (capture) or `rejectHeldOrder`
 *   (void) → `sweepPaymentReview` releases what nobody decided.
 *
 * ⛔ Money first, database second, and every PayPal call is idempotent
 * (`authorize-<order>`, `capture-auth-<auth>`, `void-<auth>`). A failure after
 * PayPal moved money is recorded and surfaced, never retried blindly.
 * ⛔ Two admin clicks (or a click racing the sweep) cannot both act: each action
 * first CLAIMS the order (`review_status` pending → capturing / releasing) with
 * a conditional update; whoever loses the claim gets "already in progress".
 */

const CURRENCY = 'USD';
const AMOUNT_TOLERANCE = 0.01;
/** A claim older than this (a crashed request) may be taken again. */
const STALE_CLAIM_MS = 5 * 60_000;

type Service = SupabaseClient;

export type Actor = { id: string | null; label: string };
export const SYSTEM_ACTOR: Actor = { id: null, label: 'Automatic' };

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export async function loadPaymentReviewSettings(service: Service): Promise<PaymentReviewSettings> {
  const { data, error } = await service.from('payment_review_settings').select('*').eq('id', true).maybeSingle();
  if (error || !data) return { ...DEFAULT_PAYMENT_REVIEW_SETTINGS };
  return settingsFromRow(data as Record<string, unknown>);
}

export async function paymentReviewReady(service: Service): Promise<boolean> {
  const { data, error } = await service.rpc('payment_review_ready');
  return !error && data === true;
}

// ---------------------------------------------------------------------------
// Checkout context + bot check (create-order)
// ---------------------------------------------------------------------------

/** Cloudflare Turnstile siteverify. Inert ('off') until TURNSTILE_SECRET_KEY is set. */
export async function verifyCheckoutBotToken(token: unknown, ip: string): Promise<'passed' | 'failed' | 'missing' | 'off'> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return 'off';
  if (typeof token !== 'string' || !token) return 'missing';
  try {
    const form = new URLSearchParams({ secret, response: token });
    if (ip && ip !== 'unknown') form.set('remoteip', ip);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
    return data?.success ? 'passed' : 'failed';
  } catch {
    // Cloudflare unreachable: never block a buyer on our dependency's outage.
    return 'missing';
  }
}

/**
 * The checks on a payment that was just held. The /authorize answer leaves out
 * the card's 3-D Secure result (seen in the sandbox 2026-12-17), and may leave
 * out the card's country; the order read-back carries both. Shared with offers.
 */
export async function heldPaymentChecks(authorizeResponse: unknown, paypalOrderId: string): Promise<PaymentChecks> {
  const checks = extractPaymentChecks(authorizeResponse);
  if (checks.source !== 'card' || (checks.threeDS && checks.cardCountry)) return checks;
  const readBack = await getPayPalOrder(paypalOrderId).then(extractPaymentChecks).catch(() => null);
  return readBack ? { ...checks, threeDS: checks.threeDS ?? readBack.threeDS, cardCountry: checks.cardCountry ?? readBack.cardCountry } : checks;
}

export function checkoutContextFromRequest(req: Request, botCheck: CheckoutContext['botCheck']): CheckoutContext {
  const ip = getClientIp(req);
  const geo = parseNetlifyGeo(req.headers.get('x-nf-geo'));
  const userAgent = req.headers.get('user-agent')?.trim().slice(0, 400) || null;
  return {
    ip: ip === 'unknown' ? null : ip,
    country: geo.country ?? (req.headers.get('x-country')?.trim() || null),
    region: geo.region,
    city: geo.city,
    device: deviceLabel(userAgent),
    userAgent,
    botCheck,
  };
}

/** Saved at create-order. Silently skipped before the SQL adds the column. */
export async function saveCheckoutContext(service: Service, orderId: string, context: CheckoutContext): Promise<void> {
  const { error } = await service.from('orders').update({ checkout_context: context }).eq('id', orderId);
  if (error && !/checkout_context/.test(error.message ?? '')) {
    console.error('[payment-review] checkout context not saved:', error.message);
  }
}

// ---------------------------------------------------------------------------
// Events (the audit trail)
// ---------------------------------------------------------------------------

export async function logPaymentEvent(
  service: Service,
  orderId: string,
  kind: string,
  actor: Actor,
  detail: Record<string, unknown> | null = null,
): Promise<void> {
  const { error } = await service.from('payment_events').insert({
    order_id: orderId,
    kind,
    actor_id: actor.id,
    actor_label: actor.label,
    detail,
  });
  if (error) console.error('[payment-review] event not logged:', kind, error.message);
}

// ---------------------------------------------------------------------------
// Email + text helpers
// ---------------------------------------------------------------------------

export async function sendEmail(input: { to: string; subject: string; html: string; text: string; idempotencyKey: string; replyTo?: string }): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) return false;
  try {
    const { Resend } = await import('resend');
    const resend = new Resend(resendKey);
    const { error } = await resend.emails.send(
      {
        from: 'Naples Estate Jewelry <noreply@naplesestatejewelry.com>',
        to: input.to,
        ...(input.replyTo ? { replyTo: input.replyTo } : {}),
        subject: input.subject,
        html: input.html,
        text: input.text,
      },
      { idempotencyKey: input.idempotencyKey },
    );
    if (error) {
      console.error('[payment-review] email error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[payment-review] email error:', err);
    return false;
  }
}

/** True when the text went out. */
export async function textOwner(body: string): Promise<boolean> {
  try {
    const { twilioConfigured, DEFAULT_FORWARD_TO } = await import('@/lib/text-alerts/config');
    if (!twilioConfigured()) return false;
    const { sendTwilioMessage } = await import('@/lib/text-alerts/twilio');
    await sendTwilioMessage({ to: process.env.TWILIO_FORWARD_TO?.trim() || DEFAULT_FORWARD_TO, body });
    return true;
  } catch (error) {
    console.error('[payment-review] owner text error:', error);
    return false;
  }
}

function formatHoldEnd(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
  return `${day}, ${time}`;
}

function adminOrderUrl(orderId: string): string {
  return `${getSiteUrl()}/admin/orders/${orderId}`;
}

type OrderForEmail = {
  id: string;
  order_number: string;
  customer_name: string | null;
  customer_email: string | null;
  total: number | string | null;
  authorized_amount?: number | string | null;
  payment_checks?: unknown;
};

async function loadOrderForEmail(service: Service, orderId: string): Promise<(OrderForEmail & { isEs: boolean }) | null> {
  const { data } = await service
    .from('orders')
    .select('id, order_number, customer_name, customer_email, total, authorized_amount, payment_checks')
    .eq('id', orderId)
    .maybeSingle();
  if (!data) return null;
  const isEs = (await loadOrderLanguage(service, orderId)) === 'es';
  return { ...(data as OrderForEmail), isEs };
}

function paymentLabelFrom(checks: unknown) {
  const c = (checks && typeof checks === 'object' ? checks : {}) as Partial<PaymentChecks>;
  return { cardBrand: c.cardBrand ?? null, cardLast4: c.cardLast4 ?? null, source: c.source ?? 'paypal' };
}

async function sendBuyerReviewEmail(service: Service, orderId: string, kind: 'pending' | 'cancelled'): Promise<void> {
  const order = await loadOrderForEmail(service, orderId);
  if (!order?.customer_email) return;
  const amount = Number(order.authorized_amount ?? order.total ?? 0);
  const built = (kind === 'pending' ? buildPendingReviewEmail : buildHoldReleasedEmail)({
    isEs: order.isEs,
    customerName: order.customer_name ?? '',
    orderNumber: order.order_number,
    amount,
    payment: paymentLabelFrom(order.payment_checks),
  });
  const sent = await sendEmail({
    to: order.customer_email,
    subject: built.subject,
    html: built.html,
    text: built.text,
    idempotencyKey: `payment-review-${orderId}-${kind}`,
  });
  if (!sent) return;
  await logOrderEmail(service, {
    order_id: orderId,
    email_type: 'payment_review',
    recipient: order.customer_email,
    subject: built.subject,
    status: kind,
    sent_by: null,
    sent_by_email: 'Automatic — payment review',
  }, built);
  await logPaymentEvent(service, orderId, 'email', SYSTEM_ACTOR, { email: kind === 'pending' ? 'Order received — pending review' : 'Order cancelled — hold released' });
}

async function notifyOwnerOfHold(
  service: Service,
  order: { id: string; order_number: string; customer_name: string | null; total: number },
  risk: RiskResult,
  holdEndsIso: string,
  settings: PaymentReviewSettings,
  kind: 'new' | 'reminder',
  reminderNumber = 0,
): Promise<void> {
  const built = buildOwnerReviewEmail({
    kind,
    orderNumber: order.order_number,
    customerName: order.customer_name ?? 'Customer',
    amount: order.total,
    riskLevel: risk.level,
    reasons: risk.signals.map((s) => `+${s.points} ${s.label}`),
    holdEndsLabel: formatHoldEnd(holdEndsIso),
    adminUrl: adminOrderUrl(order.id),
  });
  await sendEmail({
    to: ownerNotificationRecipient(),
    subject: built.subject,
    html: built.html,
    text: built.text,
    idempotencyKey: `payment-review-${order.id}-owner-${kind}-${reminderNumber}`,
  });
  if (kind === 'new') {
    await service.from('admin_notifications').insert({
      type: 'order',
      title: `Payment held for review — ${order.order_number} (${risk.level} risk)`,
      body: `${order.customer_name ?? 'Customer'} · $${order.total.toFixed(2)} held, not charged. Approve & capture or reject before ${formatHoldEnd(holdEndsIso)}.`,
      order_id: order.id,
    });
    // Text only for what the owner asked to be alerted about (2026-12-17):
    // High risk, or above the alert amount. Reminders are email only.
    if (shouldAlertOwner(risk.level, order.total, settings)) {
      await textOwner(
        `NEJ: payment HELD for review — ${order.order_number}, $${order.total.toFixed(2)}, ${risk.level} risk. Review: ${adminOrderUrl(order.id)}`,
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Risk inputs
// ---------------------------------------------------------------------------

type HeldOrderRow = {
  id: string;
  order_number: string;
  total: number | string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  shipping_method: string | null;
  shipping_address: Record<string, unknown> | null;
  billing_address: Record<string, unknown> | null;
  checkout_context: CheckoutContext | null;
};

export function normalizeFlagValue(kind: 'email' | 'phone' | 'address', value: string | null | undefined): string | null {
  if (!value) return null;
  if (kind === 'email') return value.trim().toLowerCase() || null;
  if (kind === 'phone') {
    const digits = value.replace(/\D/g, '');
    const ten = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
    return ten.length >= 7 ? ten : null;
  }
  const v = value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return v || null;
}

function addressKey(address: Record<string, unknown> | null): string | null {
  if (!address) return null;
  const line1 = String(address.line1 ?? address.address_line1 ?? '');
  const postal = String(address.postalCode ?? address.postal_code ?? '').slice(0, 5);
  if (!line1.trim() || !postal) return null;
  return normalizeFlagValue('address', `${line1} ${postal}`);
}

async function gatherRiskInputs(service: Service, order: HeldOrderRow) {
  const email = order.customer_email?.trim().toLowerCase() ?? '';
  const ip = order.checkout_context?.ip ?? null;
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const dayAgo = new Date(Date.now() - 24 * 3600_000).toISOString();

  // Attempts = order rows created (each checkout try makes or reuses one).
  let attemptsLastHour = 1;
  {
    const { count } = await service
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', hourAgo)
      .ilike('customer_email', email || '__none__');
    attemptsLastHour = Math.max(attemptsLastHour, count ?? 0);
    if (ip) {
      const { count: ipCount } = await service
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', hourAgo)
        .eq('checkout_context->>ip', ip);
      attemptsLastHour = Math.max(attemptsLastHour, ipCount ?? 0);
    }
  }

  const addrKey = addressKey(order.shipping_address);
  const { data: recent } = await service
    .from('orders')
    .select('id, customer_email, shipping_address, checkout_context')
    .in('payment_status', ['authorized', 'paid'])
    .gte('created_at', dayAgo)
    .neq('id', order.id)
    .limit(200);
  const otherOrdersLastDay = (recent ?? []).filter((row) => {
    const r = row as { customer_email: string | null; shipping_address: Record<string, unknown> | null; checkout_context: CheckoutContext | null };
    if (email && r.customer_email?.trim().toLowerCase() === email) return true;
    if (ip && r.checkout_context?.ip === ip) return true;
    return Boolean(addrKey && addressKey(r.shipping_address) === addrKey);
  }).length;

  const flagKeys: Array<{ kind: 'email' | 'phone' | 'address'; value: string | null }> = [
    { kind: 'email', value: normalizeFlagValue('email', order.customer_email) },
    { kind: 'phone', value: normalizeFlagValue('phone', order.customer_phone) },
    { kind: 'address', value: addrKey },
  ];
  const flagged: string[] = [];
  for (const key of flagKeys) {
    if (!key.value) continue;
    const { data } = await service.from('flagged_customers').select('id').eq('kind', key.kind).eq('value', key.value).limit(1);
    if (data && data.length) flagged.push(key.kind);
  }

  let firstOrder = true;
  if (email) {
    const { count } = await service
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .ilike('customer_email', email)
      .in('payment_status', ['paid', 'partially_refunded', 'refunded'])
      .neq('id', order.id);
    firstOrder = !count;
  }
  return { attemptsLastHour, otherOrdersLastDay, flagged, firstOrder };
}

// ---------------------------------------------------------------------------
// 1. Hold (checkout approve → authorize)
// ---------------------------------------------------------------------------

export type HoldOutcome =
  | { kind: 'held'; orderId: string; orderNumber: string; autoCaptured: boolean }
  | { kind: 'already'; orderId: string; orderNumber: string; paid: boolean }
  | { kind: 'declined'; orderId: string }
  | { kind: 'conflict'; orderId: string }
  | { kind: 'mismatch'; orderId: string }
  | { kind: 'unknown'; orderId: string; message: string }
  | { kind: 'error'; orderId: string; message: string };

/**
 * The buyer approved in PayPal. Authorize (hold the money), take the pieces off
 * sale for this order, score it, tell the buyer and the owner. Idempotent: a
 * second call for the same PayPal order returns `already`.
 */
export async function holdApprovedOrder(
  service: Service,
  input: { paypalOrderId: string; order: { id: string; order_number: string; total: number | string; payment_status: string | null } },
): Promise<HoldOutcome> {
  const { order, paypalOrderId } = input;
  const orderId = order.id;

  if (order.payment_status === 'authorized' || order.payment_status === 'paid') {
    return { kind: 'already', orderId, orderNumber: order.order_number, paid: order.payment_status === 'paid' };
  }

  let authorization: PayPalAuthorizationResult;
  try {
    authorization = await authorizePayPalOrder(paypalOrderId);
  } catch (err) {
    const { issues, debugId } = paypalErrorInfo((err as { raw?: unknown })?.raw);
    console.error('PayPal authorize issue:', JSON.stringify({ order: order.order_number, issues, debugId }));
    try {
      const recovered = await getPayPalOrder(paypalOrderId).then(parsePayPalAuthorizeResponse);
      if (recovered.authorizationId && (recovered.status === 'CREATED' || recovered.status === 'PENDING')) {
        authorization = recovered;
      } else if (isPayPalCaptureDecline(issues, recovered.status) || recovered.status === 'DENIED') {
        return { kind: 'declined', orderId };
      } else {
        return { kind: 'error', orderId, message: 'Payment could not be authorized.' };
      }
    } catch {
      if (isPayPalCaptureDecline(issues, null)) return { kind: 'declined', orderId };
      return { kind: 'unknown', orderId, message: 'PayPal did not confirm the payment status.' };
    }
  }

  if (!authorization.authorizationId || !['CREATED', 'PENDING'].includes(authorization.status)) {
    if (['DENIED', 'VOIDED', 'EXPIRED', 'DECLINED', 'FAILED'].includes(authorization.status)) {
      return { kind: 'declined', orderId };
    }
    return { kind: 'error', orderId, message: `Authorization status ${authorization.status}.` };
  }
  const authorizationId = authorization.authorizationId;

  // Amount + currency must match the order before anything is held for it.
  const expected = Number(order.total);
  const amountOk = authorization.amount != null && Math.abs(authorization.amount - expected) <= AMOUNT_TOLERANCE;
  if (!amountOk || authorization.currency !== CURRENCY) {
    await voidPayPalAuthorization(authorizationId).catch(() => null);
    await service.from('orders').update({
      payment_status: 'failed',
      internal_notes: `PayPal authorization amount mismatch — ${authorization.amount} ${authorization.currency}, expected ${expected} ${CURRENCY}. Hold released (never charged).`,
    }).eq('id', orderId).neq('payment_status', 'authorized');
    await service.from('admin_notifications').insert({
      type: 'order',
      title: `PayPal amount mismatch on ${order.order_number}`,
      body: `Authorized ${authorization.amount} ${authorization.currency}, expected ${expected} ${CURRENCY}. The hold was released; nothing was charged.`,
      order_id: orderId,
    });
    return { kind: 'mismatch', orderId };
  }

  const settings = await loadPaymentReviewSettings(service);
  const now = new Date();
  const holdUntil = holdExpiresAt(now, settings).toISOString();

  const { data: holdData, error: holdError } = await service.rpc('hold_paypal_order', {
    p_order_id: orderId,
    p_authorization_id: authorizationId,
    p_amount: authorization.amount,
    p_payment_response: authorization.raw as object,
    p_hold_until: holdUntil,
  });
  if (holdError) {
    // Nothing is held for this order. Release the money so the buyer is never
    // left with a hold we cannot honour; if the RPC did commit after all, the
    // release puts the pieces back.
    console.error('hold_paypal_order RPC error:', holdError);
    const voided = await voidPayPalAuthorization(authorizationId).catch(() => null);
    if (voided?.released) {
      await service.rpc('release_held_paypal_order', {
        p_order_id: orderId, p_reason: 'voided', p_actor_id: null, p_actor_label: 'Automatic — hold could not be saved', p_authorization_status: 'VOIDED',
      });
    }
    return { kind: 'error', orderId, message: 'The order could not be completed. You were not charged.' };
  }
  const hold = (Array.isArray(holdData) ? holdData[0] : holdData) as { order_number?: string; already_held?: boolean; item_conflict?: boolean } | null;
  const orderNumber = hold?.order_number ?? order.order_number;

  if (hold?.item_conflict) {
    // Another buyer's hold took the piece first. Release this buyer's money now.
    const voided = await voidPayPalAuthorization(authorizationId).catch(() => null);
    await service.from('orders').update({ authorization_status: voided?.released ? 'VOIDED' : 'CREATED' }).eq('id', orderId);
    if (!voided?.released) {
      await service.from('admin_notifications').insert({
        type: 'order',
        title: `Release the PayPal hold on ${orderNumber}`,
        body: `The item(s) were already taken by another order, and the automatic release of authorization ${authorizationId} failed. Void it in PayPal so the buyer is not held.`,
        order_id: orderId,
      });
    }
    return { kind: 'conflict', orderId };
  }
  if (hold?.already_held) {
    const { data: current } = await service.from('orders').select('payment_status').eq('id', orderId).maybeSingle();
    return { kind: 'already', orderId, orderNumber, paid: current?.payment_status === 'paid' };
  }

  // ---- Held. Score it (best effort: a scoring failure never undoes the hold).
  let risk: RiskResult = { level: 'moderate', score: 0, signals: [{ key: 'unscored', points: 0, label: 'Risk could not be scored — review by hand' }], passed: [] };
  let checks: PaymentChecks | null = null;
  try {
    checks = await heldPaymentChecks(authorization.raw, paypalOrderId);
    const { data: row } = await service
      .from('orders')
      .select('id, order_number, total, customer_name, customer_email, customer_phone, shipping_method, shipping_address, billing_address, checkout_context')
      .eq('id', orderId)
      .maybeSingle();
    if (row) {
      const held = row as HeldOrderRow;
      // PayPal does not send the billing address back: use the one saved at checkout.
      checks = withSavedBilling(checks, held.billing_address);
      const extra = await gatherRiskInputs(service, held);
      const address = held.shipping_address ?? {};
      risk = scoreRisk({
        total: Number(held.total),
        shippingMethod: held.shipping_method,
        shippingState: String(address.state ?? '') || null,
        shippingPostal: String(address.postalCode ?? address.postal_code ?? '') || null,
        shippingCountry: String(address.country ?? '') || null,
        checks,
        context: held.checkout_context,
        ...extra,
      }, settings);
    }
  } catch (err) {
    console.error('[payment-review] risk scoring failed:', err);
  }

  await service.from('orders').update({
    risk_level: risk.level,
    risk_score: risk.score,
    risk_signals: { signals: risk.signals, passed: risk.passed },
    payment_checks: checks,
  }).eq('id', orderId);
  await logPaymentEvent(service, orderId, 'risk_scored', SYSTEM_ACTOR, { level: risk.level, score: risk.score });

  const { data: items } = await service.from('order_items').select('product_id').eq('order_id', orderId);
  const productIds = (items ?? []).map((item) => item.product_id).filter((id): id is string => Boolean(id));
  refreshPieces(productIds);
  // The held pieces read Sold / quantity 0 now → eBay + Etsy take them down.
  scheduleProductStatusHooks(productIds);

  if (shouldAutoCapture(risk.level, expected, settings)) {
    const approved = await approveHeldOrder(service, orderId, { id: null, label: 'Automatic — low risk, under the auto-capture amount' });
    if (approved.ok) return { kind: 'held', orderId, orderNumber, autoCaptured: true };
  }

  await sendBuyerReviewEmail(service, orderId, 'pending');
  const { data: owner } = await service.from('orders').select('customer_name').eq('id', orderId).maybeSingle();
  await notifyOwnerOfHold(service, { id: orderId, order_number: orderNumber, customer_name: owner?.customer_name ?? null, total: expected }, risk, holdUntil, settings, 'new');
  return { kind: 'held', orderId, orderNumber, autoCaptured: false };
}

// ---------------------------------------------------------------------------
// Claim (one action at a time)
// ---------------------------------------------------------------------------

async function claim(service: Service, orderId: string, to: 'capturing' | 'releasing'): Promise<boolean> {
  const nowIso = new Date().toISOString();
  const { data } = await service
    .from('orders')
    .update({ review_status: to, reviewed_at: nowIso })
    .eq('id', orderId)
    .eq('payment_status', 'authorized')
    .eq('review_status', 'pending')
    .select('id')
    .maybeSingle();
  if (data) return true;
  // A claim left behind by a request that died may be taken again.
  const staleBefore = new Date(Date.now() - STALE_CLAIM_MS).toISOString();
  const { data: stale } = await service
    .from('orders')
    .update({ review_status: to, reviewed_at: nowIso })
    .eq('id', orderId)
    .eq('payment_status', 'authorized')
    .in('review_status', ['capturing', 'releasing'])
    .lt('reviewed_at', staleBefore)
    .select('id')
    .maybeSingle();
  return Boolean(stale);
}

async function unclaim(service: Service, orderId: string): Promise<void> {
  await service.from('orders').update({ review_status: 'pending' }).eq('id', orderId).eq('payment_status', 'authorized');
}

export type ReviewActionResult = { ok: true; message: string } | { ok: false; status: number; error: string };

// ---------------------------------------------------------------------------
// 2. Approve & capture
// ---------------------------------------------------------------------------

export async function approveHeldOrder(service: Service, orderId: string, actor: Actor): Promise<ReviewActionResult> {
  const { data: order } = await service
    .from('orders')
    .select('id, order_number, total, payment_status, paypal_authorization_id, paypal_order_id, authorized_amount')
    .eq('id', orderId)
    .maybeSingle();
  if (!order) return { ok: false, status: 404, error: 'Order not found.' };
  if (order.payment_status === 'paid') return { ok: true, message: 'Already captured.' };
  if (order.payment_status !== 'authorized' || !order.paypal_authorization_id) {
    return { ok: false, status: 409, error: 'This order has no payment held for review.' };
  }
  if (!(await claim(service, orderId, 'capturing'))) {
    return { ok: false, status: 409, error: 'Another action on this payment is already in progress. Reload the page.' };
  }

  let captureId: string | null = null;
  let captureStatus = '';
  let captureRaw: unknown = null;
  let capturedAmount: number | null = null;
  try {
    const capture = await capturePayPalAuthorization(order.paypal_authorization_id, order.order_number);
    captureId = capture.captureId;
    captureStatus = capture.status;
    captureRaw = capture.raw;
    capturedAmount = capture.capturedAmount;
  } catch (err) {
    const issue = String((err as { paypalIssue?: string })?.paypalIssue ?? '').toUpperCase();
    // Already captured (a retry after a lost response): read the capture back.
    if (/ALREADY_CAPTURED|CAPTURED/.test(issue) && order.paypal_order_id) {
      const recovered = await getPayPalOrderCapture(order.paypal_order_id).catch(() => null);
      if (recovered?.captureId) {
        captureId = recovered.captureId;
        captureStatus = recovered.status;
        captureRaw = recovered.raw;
        capturedAmount = recovered.capturedAmount;
      }
    }
    if (!captureId) {
      const message = err instanceof Error ? err.message : 'PayPal capture failed.';
      await logPaymentEvent(service, orderId, 'capture_failed', actor, { error: message, issue });
      if (/VOIDED|EXPIRED/.test(issue)) {
        // PayPal no longer holds the money — put the pieces back.
        await service.rpc('release_held_paypal_order', {
          p_order_id: orderId, p_reason: 'expired', p_actor_id: actor.id, p_actor_label: `${actor.label} (PayPal: authorization ${issue.toLowerCase()})`, p_authorization_status: /VOIDED/.test(issue) ? 'VOIDED' : 'EXPIRED',
        });
        await afterRelease(service, orderId, true);
        return { ok: false, status: 409, error: 'PayPal says this authorization has expired or was voided, so it cannot be captured. The hold is released and the piece is back on sale.' };
      }
      await unclaim(service, orderId);
      return { ok: false, status: 502, error: `PayPal refused the capture: ${message}. Nothing was charged. Try again, or Reject & release.` };
    }
  }

  // Record the money movement before the database finishes the sale.
  await service.from('orders').update({
    paypal_capture_id: captureId,
    payment_reference: captureId,
    authorization_status: captureStatus === 'COMPLETED' ? 'CAPTURED' : 'PARTIALLY_CAPTURED',
  }).eq('id', orderId);

  if (captureStatus !== 'COMPLETED') {
    await logPaymentEvent(service, orderId, 'capture_pending', actor, { capture_id: captureId, status: captureStatus });
    return { ok: true, message: `PayPal accepted the capture but reports it ${captureStatus}. The order turns Paid when PayPal completes it.` };
  }
  if (capturedAmount != null && Math.abs(capturedAmount - Number(order.total)) > AMOUNT_TOLERANCE) {
    await service.from('admin_notifications').insert({
      type: 'order',
      title: `Captured amount differs on ${order.order_number}`,
      body: `Captured ${capturedAmount}, order total ${order.total}. Check before fulfilling.`,
      order_id: orderId,
    });
  }

  const { error: rpcError } = await service.rpc('capture_paypal_order', {
    p_order_id: orderId,
    p_capture_id: captureId,
    p_payment_response: captureRaw as object,
  });
  if (rpcError) {
    console.error('capture_paypal_order (held) RPC error:', rpcError);
    await logPaymentEvent(service, orderId, 'capture_recorded_pending', actor, { capture_id: captureId, error: rpcError.message });
    return { ok: false, status: 500, error: `PayPal captured the money (capture ${captureId}) but the order update failed. Do not capture again — reload; the PayPal webhook will finish it.` };
  }
  await logPaymentEvent(service, orderId, 'approved', actor, { capture_id: captureId, amount: capturedAmount });
  await service.from('orders').update({ reviewed_by: actor.id }).eq('id', orderId);

  // Today's receipt ("Order confirmed") + the owner's new-order email.
  await finalizePaidOrder(service, orderId);
  const { data: soldItems } = await service.from('order_items').select('product_id').eq('order_id', orderId);
  refreshPieces((soldItems ?? []).map((item) => item.product_id));
  return { ok: true, message: `Captured ${captureId}. The receipt is on its way to the buyer.` };
}

// ---------------------------------------------------------------------------
// 3. Reject & release (and the expiry path)
// ---------------------------------------------------------------------------

async function afterRelease(service: Service, orderId: string, emailBuyer: boolean): Promise<void> {
  const { data: items } = await service.from('order_items').select('product_id').eq('order_id', orderId);
  const productIds = (items ?? []).map((item) => item.product_id).filter((id): id is string => Boolean(id));
  refreshPieces(productIds);
  // Back to Available → the eBay/Etsy hooks relist what THEY took down.
  scheduleProductStatusHooks(productIds);
  if (emailBuyer) await sendBuyerReviewEmail(service, orderId, 'cancelled');
}

export async function flagCustomer(service: Service, orderId: string, actor: Actor): Promise<void> {
  const { data: order } = await service
    .from('orders')
    .select('customer_email, customer_phone, shipping_address')
    .eq('id', orderId)
    .maybeSingle();
  if (!order) return;
  const rows = [
    { kind: 'email', value: normalizeFlagValue('email', order.customer_email) },
    { kind: 'phone', value: normalizeFlagValue('phone', order.customer_phone) },
    { kind: 'address', value: addressKey(order.shipping_address as Record<string, unknown> | null) },
  ].filter((row) => row.value).map((row) => ({ ...row, order_id: orderId, created_by: actor.id }));
  if (rows.length === 0) return;
  await service.from('flagged_customers').upsert(rows, { onConflict: 'kind,value', ignoreDuplicates: true });
  await logPaymentEvent(service, orderId, 'flagged', actor, { kinds: rows.map((r) => r.kind) });
}

export async function rejectHeldOrder(
  service: Service,
  orderId: string,
  actor: Actor,
  options: { reason: 'rejected' | 'expired'; flag?: boolean },
): Promise<ReviewActionResult> {
  const { data: order } = await service
    .from('orders')
    .select('id, order_number, payment_status, paypal_authorization_id')
    .eq('id', orderId)
    .maybeSingle();
  if (!order) return { ok: false, status: 404, error: 'Order not found.' };
  if (order.payment_status === 'voided') return { ok: true, message: 'Already released.' };
  if (order.payment_status !== 'authorized' || !order.paypal_authorization_id) {
    return { ok: false, status: 409, error: 'This order has no payment held for review.' };
  }
  if (!(await claim(service, orderId, 'releasing'))) {
    return { ok: false, status: 409, error: 'Another action on this payment is already in progress. Reload the page.' };
  }

  const voided = await voidPayPalAuthorization(order.paypal_authorization_id).catch((err) => ({
    released: false as const, captured: false, error: err instanceof Error ? err.message : 'void failed',
  }));
  if (!voided.released) {
    await unclaim(service, orderId);
    await logPaymentEvent(service, orderId, 'release_failed', actor, { error: voided.error, captured: voided.captured });
    if (voided.captured) {
      return { ok: false, status: 409, error: 'PayPal says this payment was already captured, so it cannot be released. Reload the order; use Refund if needed.' };
    }
    return { ok: false, status: 502, error: `PayPal did not release the hold: ${voided.error}. Try again.` };
  }

  const { error: releaseError } = await service.rpc('release_held_paypal_order', {
    p_order_id: orderId,
    p_reason: options.reason,
    p_actor_id: actor.id,
    p_actor_label: actor.label,
    p_authorization_status: options.reason === 'expired' ? 'VOIDED_AT_EXPIRY' : 'VOIDED',
  });
  if (releaseError) {
    console.error('release_held_paypal_order RPC error:', releaseError);
    return { ok: false, status: 500, error: 'PayPal released the hold, but the order update failed. Reload and press Reject again — it is safe to repeat.' };
  }
  if (options.flag) await flagCustomer(service, orderId, actor);
  await afterRelease(service, orderId, true);
  return { ok: true, message: 'Hold released. The buyer was not charged and the piece is back on sale.' };
}

/** PayPal itself voided / expired the authorization (webhook). */
export async function releaseFromPayPal(service: Service, orderId: string, status: 'VOIDED' | 'EXPIRED'): Promise<boolean> {
  const { data, error } = await service.rpc('release_held_paypal_order', {
    p_order_id: orderId,
    p_reason: status === 'EXPIRED' ? 'expired' : 'voided',
    p_actor_id: null,
    p_actor_label: `PayPal (authorization ${status.toLowerCase()})`,
    p_authorization_status: status,
  });
  if (error) throw error;
  const row = (Array.isArray(data) ? data[0] : data) as { released?: boolean } | null;
  if (row?.released) await afterRelease(service, orderId, true);
  return Boolean(row?.released);
}

// ---------------------------------------------------------------------------
// 4. Notes
// ---------------------------------------------------------------------------

export async function saveReviewNote(service: Service, orderId: string, note: string, actor: Actor): Promise<ReviewActionResult> {
  const trimmed = note.trim().slice(0, 2000);
  const { data, error } = await service.from('orders').update({ review_note: trimmed || null }).eq('id', orderId).select('id').maybeSingle();
  if (error || !data) return { ok: false, status: 500, error: error?.message ?? 'Order not found.' };
  await logPaymentEvent(service, orderId, 'note', actor, { length: trimmed.length });
  return { ok: true, message: 'Note saved.' };
}

// ---------------------------------------------------------------------------
// 5. Sweep (pg_cron every 15 min)
// ---------------------------------------------------------------------------

export type PaymentReviewSweepSummary = { checked: number; reminders: number; released: number; failed: number };

export async function sweepPaymentReview(service: Service, now: Date = new Date()): Promise<PaymentReviewSweepSummary> {
  const summary: PaymentReviewSweepSummary = { checked: 0, reminders: 0, released: 0, failed: 0 };
  const settings = await loadPaymentReviewSettings(service);
  const { data: held, error } = await service
    .from('orders')
    .select('id, order_number, total, customer_name, authorized_at, hold_expires_at, hold_reminders_sent, risk_level, risk_score, risk_signals')
    .eq('payment_status', 'authorized')
    .limit(100);
  if (error) throw new Error(error.message);

  for (const row of held ?? []) {
    summary.checked += 1;
    const holdEnds = row.hold_expires_at ? new Date(row.hold_expires_at) : null;
    if (holdEnds && holdEnds.getTime() <= now.getTime()) {
      const result = await rejectHeldOrder(service, row.id, { id: null, label: 'Automatic — hold ran out' }, { reason: 'expired' });
      if (result.ok) summary.released += 1;
      else summary.failed += 1;
      continue;
    }
    if (row.authorized_at && holdEnds) {
      const due = reminderDue(new Date(row.authorized_at), Number(row.hold_reminders_sent ?? 0), holdEnds, now);
      if (due) {
        const { data: bumped } = await service
          .from('orders')
          .update({ hold_reminders_sent: due })
          .eq('id', row.id)
          .lt('hold_reminders_sent', due)
          .select('id')
          .maybeSingle();
        if (bumped) {
          const stored = (row.risk_signals ?? {}) as { signals?: RiskResult['signals']; passed?: RiskResult['passed'] };
          await notifyOwnerOfHold(
            service,
            { id: row.id, order_number: row.order_number, customer_name: row.customer_name, total: Number(row.total) },
            { level: (row.risk_level ?? 'moderate') as RiskResult['level'], score: Number(row.risk_score ?? 0), signals: stored.signals ?? [], passed: stored.passed ?? [] },
            row.hold_expires_at,
            settings,
            'reminder',
            due,
          );
          await logPaymentEvent(service, row.id, 'reminder', SYSTEM_ACTOR, { reminder: due });
          summary.reminders += 1;
        }
      }
    }
  }
  return summary;
}

// ---------------------------------------------------------------------------
// 6. Admin read
// ---------------------------------------------------------------------------

export async function loadPaymentReview(service: Service, orderId: string) {
  const { data: order, error } = await service
    .from('orders')
    .select('id, payment_status, payment_method, total, paypal_order_id, paypal_authorization_id, paypal_capture_id, authorization_status, authorized_amount, authorized_at, hold_expires_at, captured_at, review_status, reviewed_at, review_note, risk_level, risk_score, risk_signals, payment_checks, checkout_context, hold_reminders_sent')
    .eq('id', orderId)
    .maybeSingle();
  if (error) return { ready: false as const, error: error.message };
  if (!order) return { ready: true as const, order: null, events: [] };
  const { data: events } = await service
    .from('payment_events')
    .select('id, created_at, kind, actor_label, detail')
    .eq('order_id', orderId)
    .order('created_at', { ascending: true })
    .limit(200);
  return { ready: true as const, order, events: events ?? [] };
}
