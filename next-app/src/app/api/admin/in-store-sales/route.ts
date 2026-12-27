import { billingNotProvided } from '@/lib/order-billing';
import { NextResponse } from 'next/server';
import { customerLabelNotReadyError, markCustomerSendsLabel } from '@/lib/customer-label-server';
import { saveOrderLanguage } from '@/lib/order-language-server';
import { normalizeOrderLanguage } from '@/lib/order-language';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { buildAddressObject, generateOrderNumber } from '@/lib/sales';
import {
  buildSaleItemPayloads,
  bullionInternalNote,
  bullionNotReadyError,
  createOrderErrorStatus,
  markBullionLines,
  recordOfflinePayment,
} from '@/lib/instant-sale-server';
import {
  IN_STORE_PAYMENT_LABELS,
  IN_STORE_SHIPPING_LABELS,
  formatSalePayments,
  inStorePaymentMethodValue,
  normalizeInStoreSaleInput,
  saleDiscountNote,
  salePaymentReference,
} from '@/lib/in-store-sale';
import { saleWireReceipt, wireReceiptColumn, wireReceiptReference } from '@/lib/remote-sale';
import { formatCurrency } from '@/types/sales';
import { loadPaperReceipt } from '@/lib/order-receipt-paper-server';
import { queueSalePrint } from '@/lib/sale-print-requests-server';
import { applyOrderExemption, resolveSaleCertificate } from '@/lib/tax-exempt-server';
import { exemptShortTag, snapshotFromCertificate } from '@/lib/tax-exempt';

/**
 * POST: record a sale made in the showroom (the card was taken on Zettle).
 *
 * Reuses the two RPCs a web sale uses, in the same order, so a listed item is
 * sold exactly the way checkout sells it (row lock, quantity, sold_price,
 * marketplace + Deep Field hooks, invoice + receipt):
 *   1. `create_paypal_order` — the order + line rows (payment_method set here
 *      to `in_store_<method>`);
 *   2. `capture_paypal_order` — marks it paid and flips the product to sold.
 *      It stamps `payment_method = 'paypal'` and a capture id because that is
 *      its only caller until now, so step 3 restores the in-store values.
 *   3. one update: payment_method back to in-store, no PayPal capture id, the
 *      reference "In store · …", and for a PICKUP fulfillment picked_up (the
 *      buyer left with it).
 * Steps 2–3 and the receipt live in `lib/instant-sale-server.ts`, shared with
 * the Remote sale's "Record payment".
 * A SHIPPED sale (owner, 2026-10-20) is stored like a shipped web order:
 * shipping_method 'shipping', the address, the fee, and fulfillment left
 * `pending` so it waits under Orders until Mark Shipped + tracking.
 * Several items + a photo each + "Email copy" (owner, 2026-10-21). No new SQL.
 * `print: true` ("Record & print receipt", 2026-10-21) also returns the
 * one-page paper (`lib/order-receipt-paper.ts`) for the form to print.
 * `sendToStation: true` ("Record & send to desktop printer", 2026-10-26) also
 * queues that paper for the Print Station (`lib/sale-print-requests.ts`).
 * Split payment (owner, 2026-11-16): `payments: [{ method, amount }, …]` in
 * place of `paidBy`, adding up to the total computed here — saved as
 * `in_store_split` with the parts in payment_response. No new SQL.
 */
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;

  const body = await req.json().catch(() => null);
  const input = normalizeInStoreSaleInput(body);
  if ('error' in input) return NextResponse.json({ error: input.error }, { status: 400 });
  const sale = input.value;

  // Wire transfer (2026-12-11, everywhere): a wire among the payments carries the day it landed.
  const wire = saleWireReceipt(body, sale.payments);
  if ('error' in wire) return NextResponse.json({ error: wire.error }, { status: 400 });

  const service = createServiceClient();
  const paidByLabel = sale.paidBy === 'split' ? `Split · ${formatSalePayments(sale.payments)}` : IN_STORE_PAYMENT_LABELS[sale.paidBy];

  const lines = await buildSaleItemPayloads(service, sale.items);
  if ('error' in lines) return NextResponse.json({ error: lines.error }, { status: lines.status });
  // "Bullion — no sales tax" (2026-11-24): refused before anything is written if the SQL has not run.
  const bullionBlocked = await bullionNotReadyError(service, sale.items);
  if (bullionBlocked) return NextResponse.json({ error: bullionBlocked }, { status: 503 });
  // "Customer sends label" (2026-12-11): refused before anything is written if its SQL has not run.
  const labelBlocked = await customerLabelNotReadyError(service, sale.delivery);
  if (labelBlocked) return NextResponse.json({ error: labelBlocked }, { status: 503 });

  // "Tax-exempt sale" (owner, 2026-10-27): the certificate is settled BEFORE
  // any order exists, so a problem with it leaves nothing half-recorded.
  const certificate = sale.taxExempt
    ? await resolveSaleCertificate(service, sale.taxExempt, {
      source: 'in_store',
      approvedBy: admin.user.email ?? null,
      customer: { name: sale.customer.name, email: sale.customer.email, phone: sale.customer.phone },
    })
    : null;
  if (certificate && 'error' in certificate) return NextResponse.json({ error: certificate.error }, { status: 400 });

  const orderNumber = generateOrderNumber();
  const { delivery } = sale;
  const shipped = delivery.method === 'ship';
  // The order page names a postage service from the fee; "No charge" and a
  // typed amount match no tier, so the note says what was chosen.
  const deliveryNote = delivery.method === 'ship'
    ? `Ship · ${IN_STORE_SHIPPING_LABELS[delivery.shipping]} ${formatCurrency(delivery.shippingFee)}`
    : null;
  const exemptNote = certificate ? `Tax-exempt · ${exemptShortTag({ certType: certificate.cert_type, certNumber: certificate.cert_number })}` : null;
  const internalNotes = [`In-store sale · ${paidByLabel} · recorded by ${admin.user.email ?? 'admin'}`, deliveryNote, exemptNote, saleDiscountNote({ amount: sale.discount, percent: sale.discountPercent }), bullionInternalNote(lines.payloads), sale.note]
    .filter(Boolean)
    .join(' | ');
  const shippingAddress = delivery.address
    ? buildAddressObject({
      line1: delivery.address.line1,
      line2: delivery.address.line2 ?? undefined,
      city: delivery.address.city,
      state: delivery.address.state,
      postalCode: delivery.address.postalCode,
      country: 'United States',
    })
    : null;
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
    payment_method: inStorePaymentMethodValue(sale.paidBy),
    // The same narrowed values web checkout stores (`shippingMethodForDb`).
    shipping_method: shipped ? 'shipping' : 'pickup',
    shipping_address: shippingAddress,
    billing_address: billingNotProvided('in_store'),
    internal_notes: internalNotes,
    customer_notes: null,
  };

  const { data: created, error: createError } = await service.rpc('create_paypal_order', {
    order_payload: orderPayload,
    items_payload: lines.payloads,
  });
  if (createError) {
    console.error('in-store sale create_paypal_order error:', createError);
    return NextResponse.json({ error: createError.message ?? 'Could not create the order.' }, { status: createOrderErrorStatus(createError.message) });
  }
  const createdRow = Array.isArray(created) ? created[0] : created;
  const orderId = createdRow?.order_id as string | undefined;
  if (!orderId) return NextResponse.json({ error: 'Could not create the order.' }, { status: 500 });
  // Before the payment step emails the receipt, so it says which lines were bullion.
  await markBullionLines(service, orderId, lines.payloads);
  // "Customer sends label" (2026-12-11): before the receipt, so its shipping box says so.
  if (delivery.method === 'ship' && delivery.shipping === 'customer_label') await markCustomerSendsLabel(service, orderId);

  // "Receipt language" (2026-11-21): before the payment step emails the receipt.
  await saveOrderLanguage(service, orderId, normalizeOrderLanguage((body as Record<string, unknown> | null)?.receiptLanguage));

  // Noted on the order BEFORE the payment step emails the receipt, so the
  // receipt carries the certificate line.
  if (certificate) {
    await applyOrderExemption(service, orderId, snapshotFromCertificate(certificate, {
      approvedVia: 'in_store',
      taxNotCharged: sale.taxNotCharged,
      approvedBy: admin.user.email ?? null,
    }));
  }

  const paid = await recordOfflinePayment(service, {
    orderId,
    orderNumber,
    listedIds: lines.listedIds,
    paidBy: sale.paidBy,
    payments: sale.payments,
    paymentMethodValue: inStorePaymentMethodValue(sale.paidBy),
    reference: wire.value && sale.paidBy === 'wire' ? wireReceiptReference(wire.value, 'In store') : salePaymentReference('In store', sale.paidBy, sale.payments),
    captureIdPrefix: 'in-store',
    // A shipped sale stays `pending` (as created) until Mark Shipped.
    pickedUp: !shipped,
    note: sale.note,
    recordedBy: admin.user.email ?? null,
    sendCustomerReceipt: sale.emailCopy,
    wire: wireReceiptColumn(wire.value),
  });
  if (!paid.ok) return NextResponse.json({ error: paid.error, orderId }, { status: paid.status });

  const flags = (body as Record<string, unknown> | null) ?? {};
  const sendToStation = Boolean(flags.sendToStation);
  const wantsPaper = Boolean(flags.print) || sendToStation;
  const paper = wantsPaper ? await loadPaperReceipt(service, orderId) : null;
  // "Record & send to desktop printer" (2026-10-26). The sale is recorded either
  // way; a failed send comes back as `stationError` for the form to show.
  const queued = sendToStation
    ? await queueSalePrint(admin.supabase, service, { orderId, requestedBy: admin.user.email ?? null, paper })
    : null;
  return NextResponse.json({
    orderId,
    orderNumber,
    receiptEmailed: paid.receiptEmailed,
    shipped,
    paper,
    stationRequest: queued && 'request' in queued ? queued.request : null,
    stationError: queued && 'error' in queued ? queued.error : null,
  });
}
