import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import type { FulfillmentStatus } from '@/types/sales';
import { buildFulfillmentUpdateEmailContent } from '@/lib/order-fulfillment-email';
import { isDeliveryTrackingConfigured } from '@/lib/easypost';
import { logOrderEmail } from '@/lib/email-copies';
import { loadOrderLanguage } from '@/lib/order-language-server';
import { loadDeliveryEmailSetting } from '@/lib/order-delivery-emails-server';

/**
 * Sends the customer's order update email (Shipped, with the tracking number;
 * Ready for pickup …) and keeps it in the order's Email History. One sender for
 * both ways it goes out: the owner's click (`email-update` route) and, since
 * 2026-12-31, "Buy label" on the order page (`label` route).
 */

export interface SentUpdateEmail {
  id: string | null;
  email_type: 'fulfillment_update';
  recipient: string;
  subject: string;
  status: FulfillmentStatus;
  sent_by_email: string | null;
  created_at: string;
}

export type UpdateEmailResult =
  | { ok: true; email: SentUpdateEmail }
  | { ok: false; error: string; status: number };

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function sendOrderUpdateEmail(
  client: SupabaseClient,
  orderId: string,
  recipient: string,
  status: FulfillmentStatus,
  sentBy: { id: string; email?: string | null },
): Promise<UpdateEmailResult> {
  if (!isValidEmail(recipient)) return { ok: false, error: 'A valid recipient email is required.', status: 400 };
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) return { ok: false, error: 'Email sending is not configured. Missing RESEND_API_KEY.', status: 500 };

  let orderResult = await client
    .from('orders')
    .select('order_number, customer_name, shipping_carrier, tracking_number')
    .eq('id', orderId)
    .single();
  if (orderResult.error && /shipping_carrier|tracking_number/i.test(orderResult.error.message)) {
    orderResult = await client
      .from('orders')
      .select('order_number, customer_name')
      .eq('id', orderId)
      .single() as typeof orderResult;
  }
  const { data: order, error: orderError } = orderResult;
  if (orderError || !order) return { ok: false, error: orderError?.message ?? 'Order not found.', status: 404 };

  const content = buildFulfillmentUpdateEmailContent({
    ...order,
    shipping_carrier: order.shipping_carrier ?? null,
    tracking_number: order.tracking_number ?? null,
  }, status, {
    // The follow-up promise only when this order's shipping updates are on (2026-11-24).
    deliveryUpdates: isDeliveryTrackingConfigured() && (await loadDeliveryEmailSetting(client, orderId)).on,
    // The customer's language (2026-11-21): Spanish when the order is set to Español.
    language: await loadOrderLanguage(client, orderId),
  });

  try {
    const { Resend } = await import('resend');
    const resend = new Resend(resendKey);
    const result = await resend.emails.send({
      from: 'Naples Estate Jewelry <noreply@naplesestatejewelry.com>',
      // Shipping/fulfillment updates invite customer replies — route them to a
      // monitored mailbox rather than the unattended no-reply sender.
      replyTo: 'info@naplesestatejewelry.com',
      to: recipient,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });
    if (result.error || !result.data?.id) {
      throw new Error(result.error?.message ?? 'Resend did not return an accepted email ID.');
    }
  } catch (error) {
    console.error('Fulfillment update email error:', error);
    return { ok: false, error: 'Could not send update email.', status: 500 };
  }

  // Record the sent email for the order's history (best-effort — see email-invoice).
  const sentAt = new Date().toISOString();
  const { error: logError, id: logId } = await logOrderEmail(client, {
    order_id: orderId,
    email_type: 'fulfillment_update',
    recipient,
    subject: content.subject,
    status,
    sent_by: sentBy.id,
    sent_by_email: sentBy.email ?? null,
  }, { html: content.html, text: content.text });
  if (logError) console.error('order_emails insert (update) failed:', logError);

  return {
    ok: true,
    email: { id: logId ?? null, email_type: 'fulfillment_update', recipient, subject: content.subject, status, sent_by_email: sentBy.email ?? null, created_at: sentAt },
  };
}

/** What "Buy label" says about the customer's tracking email; null = the box was unticked. */
export type LabelEmailResult = { sent: true; email: SentUpdateEmail } | { sent: false; error: string } | null;

const LABEL_EMAIL_WAIT_MS = 10_000;

/**
 * The tracking email right after a label is bought. Never throws and never
 * waits long: the label IS bought, so its answer must always reach the page.
 */
export async function sendLabelTrackingEmail(client: SupabaseClient, orderId: string, sentBy: { id: string; email?: string | null }): Promise<LabelEmailResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const send = async (): Promise<LabelEmailResult> => {
    const { data, error } = await client.from('orders').select('customer_email').eq('id', orderId).maybeSingle();
    if (error) return { sent: false, error: 'The order could not be read.' };
    const recipient = String(data?.customer_email ?? '').trim();
    if (!recipient) return { sent: false, error: 'This order has no customer email.' };
    const result = await sendOrderUpdateEmail(client, orderId, recipient, 'shipped', sentBy);
    return result.ok ? { sent: true, email: result.email } : { sent: false, error: result.error };
  };
  try {
    return await Promise.race([
      send(),
      new Promise<LabelEmailResult>((resolve) => {
        timer = setTimeout(() => resolve({ sent: false, error: 'The email service took too long to answer, so it may still arrive. Reload the page and check Email History before sending again.' }), LABEL_EMAIL_WAIT_MS);
      }),
    ]);
  } catch (error) {
    console.error('Label tracking email error:', error);
    return { sent: false, error: 'Could not send update email.' };
  } finally {
    clearTimeout(timer);
  }
}
