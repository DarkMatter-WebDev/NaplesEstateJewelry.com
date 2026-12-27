import { billingNotProvided } from '@/lib/order-billing';
import { NextResponse } from 'next/server';
import { saveOrderLanguage } from '@/lib/order-language-server';
import { normalizeOrderLanguage } from '@/lib/order-language';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { buildAddressObject, generateOrderNumber } from '@/lib/sales';
import { buildSaleItemPayloads, bullionInternalNote, bullionNotReadyError, createOrderErrorStatus, markBullionLines } from '@/lib/instant-sale-server';
import { IN_STORE_SHIPPING_LABELS, saleDiscountNote } from '@/lib/in-store-sale';
import { normalizeRemoteSaleInput, remoteLinkExpiry } from '@/lib/remote-sale';
import { legacyRemoteLinkDays } from '@/lib/link-hours';
import { upsertOrderInvoice } from '@/lib/order-invoices';
import {
  cardData,
  findRemoteInvoiceById,
  newPayToken,
  REMOTE_INVOICE_COLUMNS,
  sendRemoteInvoiceEmail,
  wireInvoiceColumnsReady,
  type RemoteInvoiceRow,
} from '@/lib/remote-sale-server';
import { customerLabelNotReadyError, markCustomerSendsLabel } from '@/lib/customer-label-server';
import { WIRE_SQL_FILE } from '@/lib/wire-details-server';
import { formatCurrency } from '@/types/sales';
import { applyOrderExemption, resolveSaleCertificate } from '@/lib/tax-exempt-server';
import { exemptShortTag, snapshotFromCertificate } from '@/lib/tax-exempt';

/**
 * POST: Instant Sale → Remote sale → "Email invoice" (owner, mockup v2,
 * 2026-10-21). Creates a normal UNPAID order through the checkout's own
 * `create_paypal_order` RPC (payment_method `invoice`; listed items are only
 * checked, never reserved), one `remote_sale_invoices` row with the private pay
 * link, the invoice row, then emails the invoice. A failed email leaves the
 * invoice in place — "Resend email" on its card tries again.
 * SQL: supabase/remote-sales-2026-10.sql.
 */
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;

  const body = await req.json().catch(() => null);
  const input = normalizeRemoteSaleInput(body);
  if ('error' in input) return NextResponse.json({ error: input.error }, { status: 400 });
  const sale = input.value;

  const service = createServiceClient();
  const lines = await buildSaleItemPayloads(service, sale.items);
  if ('error' in lines) return NextResponse.json({ error: lines.error }, { status: lines.status });
  // "Bullion — no sales tax" (2026-11-24): refused before anything is written if the SQL has not run.
  const bullionBlocked = await bullionNotReadyError(service, sale.items);
  if (bullionBlocked) return NextResponse.json({ error: bullionBlocked }, { status: 503 });
  // Wire transfer + "Customer sends label" (2026-12-11): refused before anything is written if their SQL has not run.
  if (sale.pay.wire && !(await wireInvoiceColumnsReady(service))) {
    return NextResponse.json({ error: `Wire transfer needs a one-time database update first (${WIRE_SQL_FILE}). Untick it, or run the SQL and try again.` }, { status: 503 });
  }
  const labelBlocked = await customerLabelNotReadyError(service, sale.delivery);
  if (labelBlocked) return NextResponse.json({ error: labelBlocked }, { status: 503 });

  // "Tax-exempt sale" (owner, 2026-10-27): settled before the order exists.
  const certificate = sale.taxExempt
    ? await resolveSaleCertificate(service, sale.taxExempt, {
      source: 'remote_sale',
      approvedBy: admin.user.email ?? null,
      customer: { name: sale.customer.name, email: sale.customer.email, phone: sale.customer.phone },
    })
    : null;
  if (certificate && 'error' in certificate) return NextResponse.json({ error: certificate.error }, { status: 400 });

  const { delivery } = sale;
  const shipped = delivery.method === 'ship';
  const deliveryNote = delivery.method === 'ship'
    ? `Ship · ${IN_STORE_SHIPPING_LABELS[delivery.shipping]} ${formatCurrency(delivery.shippingFee)}${delivery.address ? '' : ' · address from the customer'}`
    : null;
  const exemptNote = certificate ? `Tax-exempt · ${exemptShortTag({ certType: certificate.cert_type, certNumber: certificate.cert_number })}` : null;
  const internalNotes = [`Remote sale · invoice · sent by ${admin.user.email ?? 'admin'}`, deliveryNote, exemptNote, saleDiscountNote({ amount: sale.discount, percent: sale.discountPercent }), bullionInternalNote(lines.payloads), sale.note]
    .filter(Boolean)
    .join(' | ');
  const orderNumber = generateOrderNumber();
  const orderPayload = {
    order_number: orderNumber,
    user_id: null,
    customer_name: sale.customer.name,
    customer_email: sale.customer.email,
    customer_phone: sale.customer.phone,
    subtotal: sale.subtotal,
    tax: sale.tax,
    shipping_fee: sale.shippingFee,
    discount: sale.discount,
    total: sale.total,
    payment_method: 'invoice',
    shipping_method: shipped ? 'shipping' : 'pickup',
    shipping_address: delivery.address
      ? buildAddressObject({
        line1: delivery.address.line1,
        line2: delivery.address.line2 ?? undefined,
        city: delivery.address.city,
        state: delivery.address.state,
        postalCode: delivery.address.postalCode,
        country: 'United States',
      })
      : null,
    billing_address: billingNotProvided('invoice'),
    internal_notes: internalNotes,
    customer_notes: null,
  };

  const { data: created, error: createError } = await service.rpc('create_paypal_order', {
    order_payload: orderPayload,
    items_payload: lines.payloads,
  });
  if (createError) {
    console.error('remote sale create_paypal_order error:', createError);
    return NextResponse.json({ error: createError.message ?? 'Could not create the order.' }, { status: createOrderErrorStatus(createError.message) });
  }
  const createdRow = Array.isArray(created) ? created[0] : created;
  const orderId = createdRow?.order_id as string | undefined;
  if (!orderId) return NextResponse.json({ error: 'Could not create the order.' }, { status: 500 });
  // Before the invoice email, so it says which lines are bullion (and the pay page re-figures tax with them).
  await markBullionLines(service, orderId, lines.payloads);
  // "Customer sends label" (2026-12-11): before the email, so its shipping box says so.
  if (delivery.method === 'ship' && delivery.shipping === 'customer_label') await markCustomerSendsLabel(service, orderId);

  // "Receipt language" (2026-11-21): the invoice email, its Pay link and the receipt.
  await saveOrderLanguage(service, orderId, normalizeOrderLanguage((body as Record<string, unknown> | null)?.receiptLanguage));

  // Noted before the invoice email, so the email and the pay page drop the tax.
  if (certificate) {
    await applyOrderExemption(service, orderId, snapshotFromCertificate(certificate, {
      approvedVia: 'remote_sale',
      taxNotCharged: sale.taxNotCharged,
      approvedBy: admin.user.email ?? null,
    }));
  }

  const now = new Date();
  // The link's length in whole hours (owner, 2026-11-29). link_days only allows
  // 3 / 7 / 14 and stays for older rows; before the 2026-11-29 SQL adds
  // link_hours the insert is retried without it (the deadline itself is exact
  // either way — only Resend's period falls back to link_days).
  const invoiceRow = {
    order_id: orderId,
    pay_token: newPayToken(),
    expires_at: remoteLinkExpiry(now, sale.linkHours).toISOString(),
    link_days: legacyRemoteLinkDays(sale.linkHours),
    link_hours: sale.linkHours,
    pay_online: sale.pay.online,
    pay_zelle: sale.pay.zelle,
    pay_check: sale.pay.check,
    pay_phone: sale.pay.phone,
    // Wire transfer (2026-12-11): the keys are sent only when ticked, so an
    // invoice without it still saves before the wire SQL has run.
    ...(sale.pay.wire ? { pay_wire: true, wire_instructions: sale.wireInstructions } : {}),
    message: sale.message,
    sent_count: 0,
    created_by: admin.user.id,
    created_by_email: admin.user.email ?? null,
  };
  let { data: invoice, error: invoiceError } = await service
    .from('remote_sale_invoices')
    .insert(invoiceRow)
    .select(REMOTE_INVOICE_COLUMNS)
    .single();
  if (invoiceError && /link_hours/.test(invoiceError.message ?? '')) {
    const withoutHours: Partial<typeof invoiceRow> = { ...invoiceRow };
    delete withoutHours.link_hours;
    ({ data: invoice, error: invoiceError } = await service
      .from('remote_sale_invoices')
      .insert(withoutHours)
      .select(REMOTE_INVOICE_COLUMNS)
      .single());
  }
  if (invoiceError || !invoice) {
    console.error('remote_sale_invoices insert error:', invoiceError);
    // No invoice row = no way to pay: take the order back out of the open list.
    await service.from('orders').update({ order_status: 'cancelled', fulfillment_status: 'cancelled' }).eq('id', orderId);
    const missing = /remote_sale_invoices/.test(invoiceError?.message ?? '') && /does not exist|schema cache/i.test(invoiceError?.message ?? '');
    return NextResponse.json(
      { error: missing ? 'Could not save the invoice — the Remote sale SQL has not been run yet (supabase/remote-sales-2026-10.sql).' : 'Could not save the invoice. Nothing was emailed.' },
      { status: 500 },
    );
  }

  // Sent from a draft: the invoice replaces it (owner, 2026-10-21 "Save draft").
  const draftId = typeof (body as Record<string, unknown> | null)?.draftId === 'string' ? String((body as Record<string, unknown>).draftId) : '';
  if (/^[0-9a-f-]{36}$/i.test(draftId)) {
    const { error: draftError } = await service.from('remote_sale_drafts').delete().eq('id', draftId);
    if (draftError) console.error('remote_sale_drafts delete after send error:', draftError);
  }

  await upsertOrderInvoice(service, orderId);
  const found = await findRemoteInvoiceById(service, (invoice as unknown as RemoteInvoiceRow).id);
  if (!found) return NextResponse.json({ error: 'The invoice was saved but could not be read back.' }, { status: 500 });

  const sent = await sendRemoteInvoiceEmail(service, found.invoice, found.order, { id: admin.user.id, email: admin.user.email ?? null });
  if (sent.ok) {
    await service
      .from('remote_sale_invoices')
      .update({ sent_count: 1, last_sent_at: new Date().toISOString() })
      .eq('id', found.invoice.id);
    found.invoice.sent_count = 1;
  }

  return NextResponse.json({
    invoice: cardData(found),
    emailed: sent.ok,
    emailError: sent.ok ? null : sent.error,
  });
}
