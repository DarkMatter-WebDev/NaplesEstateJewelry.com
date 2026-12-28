import type { createServiceClient } from '@/lib/supabase/service';
import { escapeHtml } from '@/lib/marketing-email-html';
import { frame, p } from '@/lib/offer-emails';
import { getSiteUrl } from '@/lib/order-email-branding';
import { ownerNotificationRecipient } from '@/lib/order-owner-notification';
import { getPayPalDispute, listPayPalDisputes } from '@/lib/paypal';
import { sendEmail, textOwner } from '@/lib/payment-review-server';
import {
  DISPUTE_COLUMNS, disputeAlert, disputeAlertKeys, isDisputeOpen, normalizePayPalDispute, refundLock,
  type DisputeAlertOrder, type PayPalDispute,
} from '@/lib/paypal-disputes';

type Service = ReturnType<typeof createServiceClient>;

/**
 * A CUSTOMER.DISPUTE.* webhook: save the case, then tell the owner when it
 * opened, needs an answer, was decided or closed. Throws when the case could not be saved or
 * no alert went out, so the webhook answers 500 and PayPal sends it again.
 * ⛔ Never writes `orders.payment_response` (it is the payment's own record).
 */
export async function recordDisputeEvent(service: Service, orderId: string | null, eventId: string, resource: unknown): Promise<void> {
  const normalized = normalizePayPalDispute(resource);
  if (!normalized) throw new Error('Dispute event without a case number or time.');
  const { data, error } = await service.rpc('record_paypal_dispute', { p_order_id: orderId, p_event_id: eventId, p_dispute: normalized });
  if (error || !data) throw new Error(`Dispute not saved (run supabase/paypal-disputes-2026-12.sql?): ${error?.message ?? 'no row'}`);
  await alertOwner(service, data as PayPalDispute);
}

async function alertOwner(service: Service, dispute: PayPalDispute): Promise<void> {
  const alert = disputeAlertKeys(dispute);
  if (!alert) return;
  const claimed: string[] = [];
  for (const key of alert.keys) {
    const { data, error } = await service.rpc('claim_paypal_dispute_alert', { p_dispute_id: dispute.dispute_id, p_key: key });
    if (error) throw new Error(`Dispute alert not claimed: ${error.message}`);
    if (data === true) claimed.push(key);
    // Another delivery is already sending this one.
    else if (key === alert.keys[0]) return;
  }

  let order: DisputeAlertOrder = null;
  if (dispute.order_id) {
    const { data } = await service.from('orders').select('order_number, customer_name, fulfillment_status, shipping_method').eq('id', dispute.order_id).maybeSingle();
    order = data as DisputeAlertOrder;
  }
  const url = dispute.order_id ? `${getSiteUrl()}/admin/orders/${dispute.order_id}` : 'https://www.paypal.com/resolutioncenter/';
  const built = disputeAlert(alert.kind, dispute, order, url);
  const html = frame('PayPal dispute', built.heading, [
    p(escapeHtml(built.lead)),
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:6px 0 16px;border:1px solid #eadfbd;background:#fbf8ef;">${built.rows
      .map(([k, v]) => `<tr><td style="padding:8px 12px;font-size:14px;color:#746b5b;">${escapeHtml(k)}</td><td style="padding:8px 12px;font-size:14px;font-weight:700;text-align:right;">${escapeHtml(v)}</td></tr>`)
      .join('')}</table>`,
    built.warning ? p(escapeHtml(built.warning)) : '',
    p(`<a href="${escapeHtml(url)}" style="color:#735c00;font-weight:700;">${dispute.order_id ? 'Open the order' : 'Open PayPal'}</a>`),
  ].join(''), false);
  const plain = [built.heading, '', built.lead, '', ...built.rows.map(([k, v]) => `${k}: ${v}`), '', ...(built.warning ? [built.warning, ''] : []), url].join('\n');

  const [emailed, texted] = await Promise.all([
    sendEmail({ to: ownerNotificationRecipient(), subject: built.subject, html, text: plain, idempotencyKey: `paypal-dispute-${dispute.dispute_id}-${alert.keys[0]}` }),
    textOwner(built.text),
  ]);
  if (!emailed && !texted) {
    for (const key of claimed) await service.rpc('release_paypal_dispute_alert', { p_dispute_id: dispute.dispute_id, p_key: key });
    throw new Error('Dispute alert not sent.');
  }
}

/**
 * Why this capture must not be refunded, or null. Asks PayPal itself, so a
 * dispute whose webhook has not arrived still counts. ⛔ When PayPal cannot be
 * asked the answer is a refusal, never a refund.
 */
export async function refundBlockedByDispute(service: Service, orderId: string, captureId: string): Promise<{ error: string; status: number } | null> {
  const { data } = await service.from('paypal_disputes').select(DISPUTE_COLUMNS).eq('order_id', orderId);
  const known = new Map(((data ?? []) as unknown as PayPalDispute[]).map((d) => [d.dispute_id, { status: d.status, outcome: d.outcome }]));
  try {
    for (const raw of await listPayPalDisputes(captureId)) {
      let current = normalizePayPalDispute(raw);
      if (!current) throw new Error('Unreadable dispute.');
      // The list leaves out how a closed case ended.
      if (!isDisputeOpen(current) && !current.outcome) current = normalizePayPalDispute(await getPayPalDispute(current.dispute_id)) ?? current;
      // It leaves out a decision on an open case too, so keep the saved one: both lock, this one says why.
      const saved = isDisputeOpen(current) ? known.get(current.dispute_id)?.outcome : null;
      known.set(current.dispute_id, { status: current.status, outcome: current.outcome ?? saved ?? null });
    }
  } catch (error) {
    console.error('PayPal dispute check before refund failed:', error);
    return { error: 'Could not check PayPal for an open dispute, so nothing was refunded. Try again in a minute.', status: 503 };
  }
  const lock = refundLock([...known.values()]);
  return lock ? { error: `${lock.title} ${lock.detail}`, status: 409 } : null;
}
