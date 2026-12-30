import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { recordOfflinePayment } from '@/lib/instant-sale-server';
import { REMOTE_PAYMENT_METHODS, normalizeSalePayments, remotePaymentMethodValue, salePaymentReference } from '@/lib/in-store-sale';
import { invoiceLinkHours, remoteLinkExpiry, saleWireReceipt, wireReceiptColumn, wireReceiptReference } from '@/lib/remote-sale';
import { legacyRemoteLinkDays, linkHoursProblem, parseLinkHours } from '@/lib/link-hours';
import { isWebOrderLinkToken } from '@/lib/order-payment-link';
import { notePaymentLink } from '@/lib/order-payment-link-server';
import { cardData, findRemoteInvoiceById, sendRemoteInvoiceEmail } from '@/lib/remote-sale-server';

/**
 * POST { action } on one remote-sale invoice (the card on Admin → Instant Sale):
 *   resend — a fresh link period (the invoice's own length from now —
 *            `link_hours`, else the older `link_days`; the link itself stays
 *            the same) and the invoice email again;
 *   deadline — `{ hours, notify }` (owner, 2026-11-29): the link now works for
 *            `hours` (whole hours 1–720) from now, which also reopens an
 *            expired one; `notify` emails the invoice again with the new time
 *            (the same link);
 *   cancel — the invoice and its unpaid order are cancelled; the link stops.
 *            A website order's payment link (2026-12-30) only stops: its order stays;
 *   record — paid outside the site (Zelle, check, …): recorded exactly like an
 *            in-store sale (items sold, listings end, receipt emailed), with
 *            payment_method `remote_<method>`. Fulfillment stays pending: the
 *            customer has not collected it yet. `payments: [{ method,
 *            amount }, …]` records a split (owner, 2026-11-16) that must add
 *            up to the invoice total → `remote_split`. `paidBy: 'wire'` is
 *            "Mark paid by wire" (owner, 2026-12-11): `paidOn` (YYYY-MM-DD,
 *            the day the wire landed) and an optional `memo` (the bank's
 *            reference) go into the reference and `payment_response.wire`,
 *            and the paid receipt names them.
 * A paid invoice is never touched here; paid online it closed itself.
 */
export const runtime = 'nodejs';
export const maxDuration = 60;

interface Props {
  params: Promise<{ id: string }>;
}

export async function POST(req: Request, { params }: Props) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const { id } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const action = String(body?.action ?? '');

  const service = createServiceClient();
  const found = await findRemoteInvoiceById(service, id);
  if (!found) return NextResponse.json({ error: 'That invoice was not found.' }, { status: 404 });
  if (found.state === 'paid') return NextResponse.json({ error: 'This invoice is already paid.', invoice: cardData(found) }, { status: 409 });
  if (found.state === 'held') return NextResponse.json({ error: 'The customer paid online — the payment is held for your review on the order page.', invoice: cardData(found) }, { status: 409 });
  if (found.state === 'cancelled') return NextResponse.json({ error: 'This invoice was cancelled.', invoice: cardData(found) }, { status: 409 });

  if (action === 'resend' || action === 'deadline') {
    let hours: number;
    if (action === 'deadline') {
      const picked = parseLinkHours(body?.hours);
      if (picked == null) return NextResponse.json({ error: linkHoursProblem(body?.hours) }, { status: 400 });
      hours = picked;
    } else {
      // link_hours is read on its own: before the 2026-11-29 SQL the column is not there.
      const { data: lengthRow } = await service.from('remote_sale_invoices').select('link_hours').eq('id', id).maybeSingle();
      hours = invoiceLinkHours({ link_hours: (lengthRow as { link_hours?: number | null } | null)?.link_hours ?? null, link_days: found.invoice.link_days });
    }
    const expiresAt = remoteLinkExpiry(new Date(), hours).toISOString();
    let { error } = await service
      .from('remote_sale_invoices')
      .update(action === 'deadline' ? { expires_at: expiresAt, link_hours: hours, link_days: legacyRemoteLinkDays(hours) } : { expires_at: expiresAt })
      .eq('id', id);
    if (error && action === 'deadline' && /link_hours/.test(error.message ?? '')) {
      ({ error } = await service.from('remote_sale_invoices').update({ expires_at: expiresAt }).eq('id', id));
    }
    if (error) return NextResponse.json({ error: 'Could not update the invoice.' }, { status: 500 });
    found.invoice.expires_at = expiresAt;
    if (action === 'deadline' && body?.notify !== true) {
      const refreshed = await findRemoteInvoiceById(service, id);
      return NextResponse.json({ invoice: refreshed ? cardData(refreshed) : null, emailed: false });
    }
    const sent = await sendRemoteInvoiceEmail(service, found.invoice, found.order, { id: admin.user.id, email: admin.user.email ?? null });
    if (!sent.ok) return NextResponse.json({ error: sent.error }, { status: 502 });
    const sentCount = found.invoice.sent_count + 1;
    await service.from('remote_sale_invoices').update({ sent_count: sentCount, last_sent_at: new Date().toISOString() }).eq('id', id);
    const refreshed = await findRemoteInvoiceById(service, id);
    return NextResponse.json({ invoice: refreshed ? cardData(refreshed) : null });
  }

  if (action === 'cancel') {
    const { error } = await service.from('remote_sale_invoices').update({ cancelled_at: new Date().toISOString() }).eq('id', id);
    if (error) return NextResponse.json({ error: 'Could not cancel the invoice.' }, { status: 500 });
    if (isWebOrderLinkToken(found.invoice.pay_token)) {
      await notePaymentLink(service, found.order.id, admin.user.email ?? null, [{ label: 'Payment link', before: 'On', after: 'Turned off' }]);
      return NextResponse.json({ cancelled: true });
    }
    // Conditional on still unpaid, so a payment racing in is never cancelled.
    await service
      .from('orders')
      .update({ order_status: 'cancelled', fulfillment_status: 'cancelled' })
      .eq('id', found.order.id)
      .eq('payment_status', 'unpaid');
    return NextResponse.json({ cancelled: true });
  }

  if (action === 'record') {
    const payment = normalizeSalePayments(body, Number(found.order.total), { methods: REMOTE_PAYMENT_METHODS });
    if ('error' in payment) return NextResponse.json({ error: payment.error }, { status: 400 });
    const { paidBy, payments } = payment.value;
    // A wire among the payments carries the day it landed (`wire: { paidOn, memo }` from the chips, or the two fields from "Mark paid by wire").
    const wire = saleWireReceipt(body, payments);
    if ('error' in wire) return NextResponse.json({ error: wire.error }, { status: 400 });
    const wireReceipt = wire.value;
    const paid = await recordOfflinePayment(service, {
      orderId: found.order.id,
      orderNumber: found.order.order_number,
      listedIds: found.items.flatMap((item) => (item.product_id ? [item.product_id] : [])),
      paidBy,
      payments,
      paymentMethodValue: remotePaymentMethodValue(paidBy),
      reference: wireReceipt && paidBy === 'wire' ? wireReceiptReference(wireReceipt) : salePaymentReference('Invoice', paidBy, payments),
      captureIdPrefix: 'remote',
      pickedUp: false,
      note: null,
      recordedBy: admin.user.email ?? null,
      sendCustomerReceipt: true,
      wire: wireReceiptColumn(wireReceipt),
    });
    if (!paid.ok) return NextResponse.json({ error: paid.error }, { status: paid.status });
    return NextResponse.json({ recorded: true, receiptEmailed: paid.receiptEmailed, wire: wireReceipt });
  }

  return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
}
