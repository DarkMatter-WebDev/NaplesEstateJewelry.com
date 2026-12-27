import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import { adminUpdateProductsStatus } from '@/app/actions/admin-products';
import { upsertOrderInvoice } from '@/lib/order-invoices';
import { loadOrderGift } from '@/lib/order-gift-server';
import { loadBullionLineIds } from '@/lib/bullion-sale-server';
import { getProductImages, getProductMetal, getProductWeight, getSnapshotPrice } from '@/lib/sales';
import { fetchSpotData } from '@/lib/spot-price';
import { BULLION_SQL_FILE, bullionColumnReady, recordOfflinePayment } from '@/lib/instant-sale-server';
import {
  IN_STORE_PAYMENT_LABELS,
  formatSalePayments,
  inStorePaymentMethodValue,
  remotePaymentMethodValue,
  SALE_TRADE_CREDIT,
  salePaymentReference,
  SPLIT_PAYMENTS_COLUMN,
  TRADE_IN_COLUMN,
  withBullionFlags,
  readSaleTradeIn,
  type SalePaidBy,
} from '@/lib/in-store-sale';
import { formatLinkHours, legacyRemoteLinkDays } from '@/lib/link-hours';
import { orderLanguageName, type OrderLanguage } from '@/lib/order-language';
import { loadOrderLanguage, saveOrderLanguage } from '@/lib/order-language-server';
import { WIRE_RECEIPT_COLUMN, invoiceLinkHours, remoteLinkExpiry, wireReceiptColumn, wireReceiptReference } from '@/lib/remote-sale';
import { REMOTE_ORDER_LABEL_COLUMN, findRemoteInvoiceById, payOptionsOf, selectInvoiceRows, sendRemoteInvoiceEmail, type RemoteInvoiceRow } from '@/lib/remote-sale-server';
import { inStoreNoteHead, readSaleEditExtras, remotePayOptionsText, rewriteSaleNote, saleFreeNote, saleRecordedBy, type SaleEditExtras } from '@/lib/sale-edit';
import { exemptShortTag, snapshotFromCertificate } from '@/lib/tax-exempt';
import { applyOrderExemption, resolveSaleCertificate } from '@/lib/tax-exempt-server';
import {
  addressLine,
  addressObject,
  describeChanges,
  editRefusal,
  editStateFromOrder,
  editTotals,
  editTradeNoTax,
  isPaidStatus,
  keepFixedMoney,
  moneyChanged,
  orderEditRules,
  paymentsChanged,
  readEditBody,
  refundPaymentStatus,
  settlePayments,
  totalsChanges,
  wireChanged,
  type OrderChange,
  type OrderEditState,
  type OrderRowForEdit,
} from '@/lib/order-edit';
import type { Product } from '@/types/product';

/**
 * Admin → Orders → Edit order / Fix name — the save. Rules in `lib/order-edit.ts`.
 *
 * Order of writes (no database transaction is available from the client
 * library): items first, then the order row, then listings, invoice, buyers,
 * follow-ups and the history. Each later step only follows a successful
 * earlier one, and the reply names any step that failed so nothing is silent.
 *
 * Reopened sale forms (owner, 2026-12-11, lib/sale-edit.ts): the same save with
 * `sale: {…}` on the body — the free note (the automatic note is rewritten to
 * match), the receipt language, a certificate for a sale that had none, and
 * on a Remote sale the invoice's own options (+ "Save & resend invoice"). A
 * "Paid by" picked on an UNPAID order RECORDS the payment (decision 2) with
 * `recordOfflinePayment` — exactly what the invoice card's Record payment does.
 */

const ORDER_COLUMNS = [
  'id', 'order_number', 'customer_name', 'customer_email', 'customer_phone',
  'subtotal', 'tax', 'shipping_fee', 'discount', 'total',
  'payment_status', 'order_status', 'payment_method', 'refund_amount', 'deleted_at', 'tax_exempt', 'tax_exempt_snapshot',
  'shipping_method', 'shipping_address', 'billing_address', 'customer_notes', 'internal_notes', 'payment_response',
  SPLIT_PAYMENTS_COLUMN, TRADE_IN_COLUMN, WIRE_RECEIPT_COLUMN,
  'order_items(id, product_id, inventory_number, title_snapshot, price_snapshot, quantity, discount, metal_snapshot, purity_snapshot, gram_weight_snapshot, image_snapshot)',
].join(', ');

export type LoadedOrder = OrderRowForEdit & {
  id: string;
  order_number: string;
  tax_exempt_snapshot: unknown;
  payment_response: unknown;
  internal_notes: string | null;
  created_at?: string;
};

function likeExact(email: string): string {
  return email.replace(/[\\%_]/g, (char) => `\\${char}`);
}

export async function loadOrderForEdit(client: SupabaseClient, orderId: string): Promise<{ order: LoadedOrder; state: OrderEditState } | null> {
  const { data, error } = await client.from('orders').select(ORDER_COLUMNS).eq('id', orderId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const order = data as unknown as LoadedOrder;
  order.order_items = withBullionFlags(order.order_items ?? [], await loadBullionLineIds(client, orderId));
  // A Remote sale's order (its invoice row exists) keeps the `remote_` prefix however it is paid; false when the table is missing.
  order.remote_invoice = await hasRemoteInvoice(client, orderId);
  const gift = await loadOrderGift(client, orderId).catch(() => null);
  return { order, state: editStateFromOrder(order, gift) };
}

async function hasRemoteInvoice(client: SupabaseClient, orderId: string): Promise<boolean> {
  try {
    const { data, error } = await client.from('remote_sale_invoices').select('id').eq('order_id', orderId).limit(1);
    return !error && (data ?? []).length > 0;
  } catch {
    return false;
  }
}

/** The order's live (not cancelled) invoice row, newest first; null when none or before the SQL. */
export async function loadRemoteInvoiceRow(service: SupabaseClient, orderId: string): Promise<RemoteInvoiceRow | null> {
  try {
    const { data } = await selectInvoiceRows((columns) => service
      .from('remote_sale_invoices')
      .select(columns)
      .eq('order_id', orderId)
      .is('cancelled_at', null)
      .order('created_at', { ascending: false })
      .limit(1));
    return ((data ?? []) as unknown as RemoteInvoiceRow[])[0] ?? null;
  } catch {
    return null;
  }
}

/** "Save & resend invoice": a fresh invoice email, counted on the row. */
async function resendInvoice(service: SupabaseClient, row: RemoteInvoiceRow, byEmail: string | null): Promise<{ ok: true } | { ok: false; error: string }> {
  const found = await findRemoteInvoiceById(service, row.id);
  if (!found) return { ok: false, error: 'The invoice could not be read back.' };
  const sent = await sendRemoteInvoiceEmail(service, found.invoice, found.order, { id: null, email: byEmail });
  if (!sent.ok) return sent;
  await service.from('remote_sale_invoices').update({ sent_count: found.invoice.sent_count + 1, last_sent_at: new Date().toISOString() }).eq('id', row.id);
  return { ok: true };
}

export type OrderEditResult =
  | {
    ok: true;
    changes: OrderChange[];
    historySaved: boolean;
    warnings: string[];
    emailChanged: boolean;
    /** An unpaid order's payment was recorded by this save (owner decision 2, 2026-12-11). */
    recorded: boolean;
    /** …and the paid receipt went out. */
    receiptEmailed: boolean;
    /** "Save & resend invoice": true sent, false failed (a warning says why), null not asked. */
    invoiceEmailed: boolean | null;
  }
  | { ok: false; status: number; error: string };

export type OrderEditOptions = {
  /** The Trade-in screen's own save: the trade-credit part is re-figured with the buy receipt, not kept. */
  tradeEditable?: boolean;
  /** The Trade-in screen's own save: the gold's new value (the most its ticked items can be untaxed). */
  tradeValue?: number;
  /** The Trade-in screen's own save: the automatic note's leading segments, written anew. */
  tradeHead?: string[];
};

/** Listing columns for a piece added to an unpaid order. */
const ADD_PRODUCT_COLUMNS = '*';

export async function applyOrderEdit(
  service: SupabaseClient,
  orderId: string,
  body: unknown,
  byEmail: string | null,
  source: 'edit' | 'fix_name' = 'edit',
  options: OrderEditOptions = {},
): Promise<OrderEditResult> {
  const loaded = await loadOrderForEdit(service, orderId);
  if (!loaded) return { ok: false, status: 404, error: 'Order not found.' };
  const { order, state: before } = loaded;

  const read = readEditBody(body);
  if ('error' in read) return { ok: false, status: 400, error: read.error };
  const extrasRead = readSaleEditExtras(body);
  if ('error' in extrasRead) return { ok: false, status: 400, error: extrasRead.error };
  const extras: SaleEditExtras | null = extrasRead.value;
  const rules = orderEditRules(order);
  let after: OrderEditState = keepFixedMoney(rules, before, { ...read.state, isGift: before.isGift }, { tradeEditable: options.tradeEditable });

  // Items must be this order's own (or new); a listing number can never be swapped in.
  const ownIds = new Set(before.items.map((item) => item.id));
  for (const item of after.items) {
    if (item.id && !ownIds.has(item.id)) return { ok: false, status: 400, error: 'An item does not belong to this order. Reload the page and try again.' };
  }
  // Existing lines keep their saved listing link; the bullion mark is the window's (2026-11-26).
  const beforeById = new Map(before.items.map((item) => [item.id as string, item]));
  after.items = after.items.map((item) => {
    const was = item.id ? beforeById.get(item.id) : undefined;
    const kept = was ? { ...item, productId: was.productId, inventoryNumber: was.inventoryNumber } : item;
    // "Trade-in — no sales tax" (2026-12-20) is the Trade-in screen's; any other save leaves it as saved.
    return options.tradeEditable ? kept : { ...kept, tradeNoTax: was?.tradeNoTax && !kept.bullion ? true : undefined };
  });
  if (before.tradeValue !== undefined) after.tradeValue = options.tradeValue ?? before.tradeValue;
  // Lines left out of the request stay as they are.
  for (const was of before.items) {
    if (!after.items.some((item) => item.id === was.id)) after.items.push({ ...was });
  }

  // A certificate for a sale that had no exemption yet (a reopened form's Tax-exempt box).
  let taxExempt = Boolean(order.tax_exempt);
  let certificate: Exclude<Awaited<ReturnType<typeof resolveSaleCertificate>>, { error: string }> | null = null;
  if (extras?.taxExempt && !taxExempt) {
    const resolved = await resolveSaleCertificate(service, extras.taxExempt, {
      source: extras.kind === 'remote' ? 'remote_sale' : 'in_store',
      approvedBy: byEmail,
      customer: { name: after.customerName || null, email: after.customerEmail || null, phone: after.customerPhone || null },
    });
    if ('error' in resolved) return { ok: false, status: 400, error: resolved.error };
    certificate = resolved;
    taxExempt = true;
  }

  const money = moneyChanged(before, after) || certificate !== null;
  // Unchanged numbers keep the order's saved totals (a name fix never re-figures an old order's tax).
  const totals = money
    ? editTotals(after, taxExempt)
    : { subtotal: Number(order.subtotal), discount: Number(order.discount), shippingFee: Number(order.shipping_fee), tax: Number(order.tax), total: Number(order.total), taxNotCharged: 0 };
  after = { ...after, payments: settlePayments(after.payments, totals.total) };
  const refusal = editRefusal(rules, after, totals);
  if (refusal) return { ok: false, status: 409, error: refusal };

  // Not paid yet + a method picked = this save records the payment (owner decision 2, 2026-12-11).
  const recording = rules.recordsPayment && after.payments.length > 0;
  const prefixLabel = rules.paymentPrefix === 'remote' ? 'Invoice' : 'In store';
  const payments = paymentsChanged(before, after) || wireChanged(before, after);
  const refund = rules.refundEditable && Math.round(before.refundAmount * 100) !== Math.round(after.refundAmount * 100);
  const changes = [...describeChanges(before, after, rules.emptyPaidBy), ...(money ? totalsChanges(order, totals) : [])];
  if (certificate) changes.push({ label: 'Tax-exempt', before: 'No', after: exemptShortTag({ certType: certificate.cert_type, certNumber: certificate.cert_number }) });
  const warnings: string[] = [];

  // The reopened form's own fields: the free note, the receipt language, the invoice's options.
  let languageBefore: OrderLanguage | null = null;
  let invoiceRow: RemoteInvoiceRow | null = null;
  let invoiceHoursBefore: number | null = null;
  if (extras) {
    const savedNote = saleFreeNote(order.internal_notes);
    if (savedNote !== extras.note) changes.push({ label: 'Note', before: savedNote || '—', after: extras.note || '—' });
    languageBefore = await loadOrderLanguage(service, orderId);
    if (languageBefore !== extras.receiptLanguage) changes.push({ label: 'Receipt language', before: orderLanguageName(languageBefore), after: orderLanguageName(extras.receiptLanguage) });
    if (extras.invoice) {
      invoiceRow = await loadRemoteInvoiceRow(service, orderId);
      if (invoiceRow) {
        const inv = extras.invoice;
        const waysBefore = remotePayOptionsText(payOptionsOf(invoiceRow));
        const waysAfter = remotePayOptionsText(inv.pay);
        if (waysBefore !== waysAfter) changes.push({ label: 'Ways to pay', before: waysBefore, after: waysAfter });
        if ((invoiceRow.wire_instructions ?? null) !== (inv.pay.wire ? inv.wireInstructions : null) && (inv.pay.wire || invoiceRow.pay_wire === true)) {
          changes.push({ label: 'Wire instructions', before: invoiceRow.wire_instructions ? 'as saved' : '—', after: inv.pay.wire ? 'updated' : '—' });
        }
        // link_hours is read on its own: before the 2026-11-29 SQL the column is not there.
        const { data: lengthRow } = await service.from('remote_sale_invoices').select('link_hours').eq('id', invoiceRow.id).maybeSingle();
        invoiceHoursBefore = invoiceLinkHours({ link_hours: (lengthRow as { link_hours?: number | null } | null)?.link_hours ?? null, link_days: invoiceRow.link_days });
        if (invoiceHoursBefore !== inv.linkHours) changes.push({ label: 'Link good for', before: formatLinkHours(invoiceHoursBefore), after: formatLinkHours(inv.linkHours) });
        if ((invoiceRow.message ?? '').trim() !== (inv.message ?? '').trim()) changes.push({ label: 'Message on the invoice', before: invoiceRow.message?.trim() || '—', after: inv.message?.trim() || '—' });
      } else {
        warnings.push('The invoice row was not found, so its options were not saved.');
      }
    }
  }
  const wantsResend = Boolean(extras?.invoice?.resend) && invoiceRow !== null && !rules.paid && !recording;

  if (changes.length === 0) {
    let invoiceEmailed: boolean | null = null;
    if (wantsResend && invoiceRow) {
      const sent = await resendInvoice(service, invoiceRow, byEmail);
      invoiceEmailed = sent.ok;
      if (!sent.ok) warnings.push(`The invoice was not resent: ${sent.error}`);
    }
    return { ok: true, changes: [], historySaved: true, warnings, emailChanged: false, recorded: false, receiptEmailed: false, invoiceEmailed };
  }

  // A bullion mark needs its column (order-items-bullion-2026-11.sql) — refused before anything is written.
  const bullionTouched = after.items.some((item) => {
    const was = item.id ? beforeById.get(item.id) : undefined;
    return !item.removed && (was ? was.bullion !== item.bullion : item.bullion);
  });
  if (bullionTouched && !(await bullionColumnReady(service))) {
    return { ok: false, status: 409, error: `Bullion — no sales tax needs a one-time database update first (${BULLION_SQL_FILE}).` };
  }

  // ---- 1. Items --------------------------------------------------------------
  const addedProductIds: string[] = [];
  const removedProductIds: string[] = [];
  /** The live lines ticked "Trade-in — no sales tax", new ones included. */
  const tradeNoTaxIds = after.items.flatMap((item) => (item.id && item.tradeNoTax && !item.removed ? [item.id] : []));
  for (const item of after.items) {
    const was = item.id ? beforeById.get(item.id) : undefined;
    if (was && item.removed) {
      const { error } = await service.from('order_items').delete().eq('id', item.id as string).eq('order_id', orderId);
      if (error) return { ok: false, status: 500, error: `Could not remove "${was.title}": ${error.message}` };
      if (was.productId) removedProductIds.push(was.productId);
      continue;
    }
    if (was) {
      const update: Record<string, unknown> = {};
      if (was.title.trim() !== item.title.trim()) update.title_snapshot = item.title.trim();
      if (was.price !== item.price) update.price_snapshot = item.price;
      if (was.quantity !== item.quantity) update.quantity = item.quantity;
      if (was.discount !== item.discount) update.discount = item.discount;
      if (was.bullion !== item.bullion) update.tax_free_bullion = item.bullion;
      // An unlisted piece's description, when the reopened form sent it (a listed piece keeps the listing's).
      if (item.details !== undefined && !was.productId) {
        const d = item.details;
        const w = was.details ?? null;
        if ((d?.metal ?? null) !== (w?.metal ?? null)) update.metal_snapshot = d?.metal ?? null;
        if ((d?.purity ?? null) !== (w?.purity ?? null)) update.purity_snapshot = d?.purity ?? null;
        if ((d?.gramWeight ?? null) !== (w?.gramWeight ?? null)) update.gram_weight_snapshot = d?.gramWeight ?? null;
        if ((d?.photoUrl ?? null) !== (w?.photoUrl ?? null)) update.image_snapshot = d?.photoUrl ?? null;
      }
      if (Object.keys(update).length === 0) continue;
      const { error } = await service.from('order_items').update(update).eq('id', item.id as string).eq('order_id', orderId);
      if (error) return { ok: false, status: 500, error: `Could not save "${item.title}": ${error.message}` };
      continue;
    }
    if (item.removed) continue;
    // A new line (any order since 2026-11-26).
    let insert: Record<string, unknown> = {
      order_id: orderId,
      product_id: null,
      inventory_number: null,
      title_snapshot: item.title.trim(),
      price_snapshot: item.price,
      quantity: item.quantity,
      discount: item.discount,
      // Only when ticked: an order without bullion still saves before the bullion SQL.
      ...(item.bullion ? { tax_free_bullion: true } : {}),
      // A new unlisted piece from a reopened form: its description, as the sale route writes it.
      ...(item.details && !item.productId
        ? { metal_snapshot: item.details.metal, purity_snapshot: item.details.purity, gram_weight_snapshot: item.details.gramWeight, image_snapshot: item.details.photoUrl }
        : {}),
    };
    if (item.productId) {
      const { data: product, error: productError } = await service.from('products').select(ADD_PRODUCT_COLUMNS).eq('id', item.productId).maybeSingle();
      if (productError || !product) return { ok: false, status: 400, error: `"${item.title}" is no longer in the listings.` };
      const p = product as Product;
      if (String(p.status ?? '').toLowerCase() !== 'available') {
        return { ok: false, status: 409, error: `"${p.title}" is ${String(p.status ?? 'not available').replace(/_/g, ' ')} — it cannot be added.` };
      }
      insert = {
        ...insert,
        product_id: p.id,
        inventory_number: p.inventory_number != null ? String(p.inventory_number) : (p as { sku?: string | null }).sku ?? p.id,
        item_year_snapshot: (p as { item_year?: number | null }).item_year ?? null,
        metal_snapshot: getProductMetal(p),
        purity_snapshot: p.purity ? String(p.purity) : null,
        gram_weight_snapshot: getProductWeight(p),
        image_snapshot: getProductImages(p)[0] ?? null,
      };
      addedProductIds.push(p.id);
    }
    const { data: added, error } = await service.from('order_items').insert(insert).select('id').single();
    if (error) return { ok: false, status: 500, error: `Could not add "${item.title}": ${error.message}` };
    if (item.tradeNoTax && added) tradeNoTaxIds.push((added as { id: string }).id);
  }

  // ---- 2. The order row --------------------------------------------------------
  const update: Record<string, unknown> = {
    customer_name: after.customerName || null,
    customer_email: after.customerEmail || null,
    customer_phone: after.customerPhone || null,
    shipping_address: addressObject(after.shippingAddress),
    shipping_method: after.shippingMethod,
    customer_notes: after.customerNotes || null,
  };
  // Only when it was changed: the saved one also says where it came from (lib/order-billing.ts).
  if (addressLine(before.billingAddress) !== addressLine(after.billingAddress)) {
    update.billing_address = { ...addressObject(after.billingAddress), source: 'edited' };
  }
  if (before.isGift) {
    update.gift_recipient_name = after.giftRecipient || null;
    update.gift_message = after.giftMessage || null;
  }
  if (money) {
    Object.assign(update, {
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping_fee: totals.shippingFee,
      tax: totals.tax,
      total: totals.total,
    });
    if (order.tax_exempt && order.tax_exempt_snapshot && typeof order.tax_exempt_snapshot === 'object') {
      update.tax_exempt_snapshot = { ...(order.tax_exempt_snapshot as Record<string, unknown>), taxNotCharged: totals.taxNotCharged };
    }
  }
  // "Paid by" on a PAID order: saved the way Instant Sale saves it — the method
  // value, the readable reference and the parts (and the wire's day) on
  // `payment_response`. A PayPal order re-recorded another way is a RECORD only
  // (owner decision 3). An unpaid order's parts go through `recordOfflinePayment` below.
  if (!recording && after.payments.length > 0 && (payments || money)) {
    const parts = after.payments;
    const hasTrade = parts.some((part) => part.method === SALE_TRADE_CREDIT);
    const paidBy: SalePaidBy = parts.length > 1 ? 'split' : parts[0].method;
    const response = order.payment_response && typeof order.payment_response === 'object' ? { ...(order.payment_response as Record<string, unknown>) } : {};
    response.paid_by = paidBy;
    if (paidBy === 'split' || hasTrade) response.payments = parts;
    else delete response.payments;
    if (after.wire) response.wire = wireReceiptColumn(after.wire);
    else delete response.wire;
    update.payment_method = `${rules.paymentPrefix}_${paidBy}`;
    update.payment_reference = after.wire && paidBy === 'wire' ? wireReceiptReference(after.wire, prefixLabel) : salePaymentReference(prefixLabel, paidBy, parts);
    update.payment_response = response;
  }
  // "Trade-in — no sales tax" (2026-12-20): the ticked lines and the gold-covered dollars, on the trade snapshot.
  const savedTrade = readSaleTradeIn(order.trade_in);
  const tradeNoTax = savedTrade ? editTradeNoTax(after) : 0;
  if (savedTrade && (tradeNoTax > 0 || savedTrade.no_tax_amount || savedTrade.no_tax_items)) {
    const response = (update.payment_response ?? order.payment_response ?? {}) as Record<string, unknown>;
    const trade: Record<string, unknown> = { ...(response.trade as Record<string, unknown>) };
    delete trade.no_tax_items;
    delete trade.no_tax_amount;
    update.payment_response = { ...response, trade: tradeNoTax > 0 ? { ...trade, no_tax_items: tradeNoTaxIds, no_tax_amount: tradeNoTax } : trade };
  }
  // The automatic note rewritten to match (the free note last, the exemption segment kept).
  if (extras) {
    const live = after.items.filter((item) => !item.removed);
    const paidByLabel = after.payments.length === 0
      ? rules.emptyPaidBy
      : after.payments.length > 1 ? `Split · ${formatSalePayments(after.payments)}` : IN_STORE_PAYMENT_LABELS[after.payments[0].method];
    update.internal_notes = rewriteSaleNote(order.internal_notes, {
      head: options.tradeHead ?? (extras.kind === 'in_store' ? inStoreNoteHead(paidByLabel, saleRecordedBy(order.internal_notes, byEmail)) : undefined),
      deliveryNote: extras.deliveryNote,
      exemptNote: certificate ? `Tax-exempt · ${exemptShortTag({ certType: certificate.cert_type, certNumber: certificate.cert_number })}` : null,
      discount: { amount: after.orderDiscount, percent: extras.discountPercent },
      bullion: live.filter((item) => item.bullion).map((item) => ({ title: item.title, price: item.price })),
      tradeNoTax: { titles: live.filter((item) => item.tradeNoTax).map((item) => item.title), amount: tradeNoTax },
      note: extras.note,
    });
  }
  // Refunded (paid, not PayPal): the amount and the status it gives.
  if (rules.refundEditable && (refund || money)) {
    const status = refundPaymentStatus(after.refundAmount, totals.total);
    update.refund_amount = after.refundAmount > 0 ? after.refundAmount : null;
    update.payment_status = status;
    if (status === 'refunded') update.order_status = 'refunded';
    else if (String(order.order_status ?? '') === 'refunded') update.order_status = 'completed';
  }
  let { error: orderError } = await service.from('orders').update(update).eq('id', orderId);
  if (orderError && /gift_/.test(orderError.message)) {
    delete update.gift_message;
    delete update.gift_recipient_name;
    ({ error: orderError } = await service.from('orders').update(update).eq('id', orderId));
  }
  if (orderError) return { ok: false, status: 500, error: `The items were saved but the order was not: ${orderError.message}. Open Edit order again and save.` };

  // A certificate added by this edit: noted on the order before any receipt goes out.
  if (certificate && extras) {
    const applied = await applyOrderExemption(service, orderId, snapshotFromCertificate(certificate, {
      approvedVia: extras.kind === 'remote' ? 'remote_sale' : 'in_store',
      taxNotCharged: totals.taxNotCharged,
      approvedBy: byEmail,
    }));
    if ('error' in applied) warnings.push(`The tax exemption was not noted on the order: ${applied.error}`);
  }
  // The receipt language, before any receipt is built in it.
  if (extras && languageBefore !== null && languageBefore !== extras.receiptLanguage) {
    if (!(await saveOrderLanguage(service, orderId, extras.receiptLanguage))) warnings.push('The receipt language was not saved.');
  }
  // "Customer sends label" (a Remote sale, its own column since 2026-12-11): on its own so a missing column never blocks the save.
  if (extras?.customerLabel !== undefined) {
    const { error: labelError } = await service.from('orders').update({ [REMOTE_ORDER_LABEL_COLUMN]: extras.customerLabel }).eq('id', orderId);
    if (labelError && extras.customerLabel) warnings.push('“Customer sends label” was not saved on the order (its SQL has not run).');
  }

  // ---- 3. Listings -------------------------------------------------------------------
  // A removed listed piece goes back on sale (held for an unpaid order, or sold on a
  // paid one — owner pick 4); an added one is held (unpaid) or marked Sold (paid).
  const paidOrder = isPaidStatus(order.payment_status);
  if (removedProductIds.length > 0) {
    const { data } = await service.from('products').select('id, status').in('id', removedProductIds);
    const backOnSale = (data ?? [])
      .filter((row) => {
        const status = String(row.status ?? '').toLowerCase();
        return status === 'pending_payment' || (paidOrder && status === 'sold');
      })
      .map((row) => String(row.id));
    if (backOnSale.length > 0) {
      const result = await adminUpdateProductsStatus(backOnSale, 'available');
      if (result.error) warnings.push(`A removed piece could not be put back on sale: ${result.error}`);
    }
  }
  if (addedProductIds.length > 0) {
    const soldPrices = Object.fromEntries(after.items.filter((item) => item.productId && !item.id && !item.removed).map((item) => [item.productId as string, item.price]));
    const result = paidOrder
      ? await adminUpdateProductsStatus(addedProductIds, 'sold', soldPrices)
      : await adminUpdateProductsStatus(addedProductIds, 'pending_payment');
    if (result.error) warnings.push(`An added piece could not be ${paidOrder ? 'marked Sold' : 'held for this order'}: ${result.error}`);
  }

  // ---- 3b. Recording the payment (not paid yet + a "Paid by" picked) -------------------
  // The invoice card's Record payment, from the form: the order is marked paid,
  // listed pieces sold (listings end on the next sweep), the paid receipt emailed.
  let recorded = false;
  let receiptEmailed = false;
  if (recording) {
    const parts = after.payments;
    const paidBy: SalePaidBy = parts.length > 1 ? 'split' : parts[0].method;
    const paid = await recordOfflinePayment(service, {
      orderId,
      orderNumber: order.order_number,
      listedIds: after.items.filter((item) => !item.removed && item.productId).map((item) => item.productId as string),
      paidBy,
      payments: parts,
      paymentMethodValue: rules.paymentPrefix === 'remote' ? remotePaymentMethodValue(paidBy) : inStorePaymentMethodValue(paidBy),
      reference: after.wire && paidBy === 'wire' ? wireReceiptReference(after.wire, prefixLabel) : salePaymentReference(prefixLabel, paidBy, parts),
      captureIdPrefix: rules.paymentPrefix === 'remote' ? 'remote' : 'in-store',
      pickedUp: rules.paymentPrefix === 'in_store' && after.shippingMethod !== 'shipping',
      note: extras?.note || null,
      recordedBy: byEmail,
      sendCustomerReceipt: true,
      wire: wireReceiptColumn(after.wire),
    });
    if (paid.ok) {
      recorded = true;
      receiptEmailed = paid.receiptEmailed;
    } else {
      warnings.push(`The changes were saved, but the payment was NOT recorded: ${paid.error} Use Record payment on the invoice card, or Mark Paid on the order.`);
    }
  }

  // ---- 3c. The invoice's own options (a reopened Remote sale) -----------------------
  let invoiceEmailed: boolean | null = null;
  if (extras?.invoice && invoiceRow) {
    const inv = extras.invoice;
    const rowUpdate: Record<string, unknown> = { pay_online: inv.pay.online, pay_zelle: inv.pay.zelle, pay_check: inv.pay.check, pay_phone: inv.pay.phone, message: inv.message };
    // The wire keys only when they are needed, so an invoice without wire still saves before the wire SQL.
    if (inv.pay.wire) Object.assign(rowUpdate, { pay_wire: true, wire_instructions: inv.wireInstructions });
    else if (invoiceRow.pay_wire === true) Object.assign(rowUpdate, { pay_wire: false, wire_instructions: null });
    // A new length runs from now, as Change deadline does.
    if (invoiceHoursBefore !== null && invoiceHoursBefore !== inv.linkHours) {
      Object.assign(rowUpdate, { expires_at: remoteLinkExpiry(new Date(), inv.linkHours).toISOString(), link_hours: inv.linkHours, link_days: legacyRemoteLinkDays(inv.linkHours) });
    }
    let { error: invoiceError } = await service.from('remote_sale_invoices').update(rowUpdate).eq('id', invoiceRow.id);
    if (invoiceError && /link_hours/.test(invoiceError.message ?? '') && 'link_hours' in rowUpdate) {
      delete rowUpdate.link_hours;
      ({ error: invoiceError } = await service.from('remote_sale_invoices').update(rowUpdate).eq('id', invoiceRow.id));
    }
    if (invoiceError) {
      warnings.push(/pay_wire|wire_instructions/.test(invoiceError.message ?? '')
        ? 'Wire transfer on the invoice needs its one-time database update first — the other changes were saved.'
        : `The invoice's options were not saved: ${invoiceError.message}`);
    } else if (wantsResend) {
      const sent = await resendInvoice(service, invoiceRow, byEmail);
      invoiceEmailed = sent.ok;
      if (!sent.ok) warnings.push(`The changes were saved, but the invoice was not resent: ${sent.error}`);
    }
  }

  // ---- 4. Invoice record ------------------------------------------------------------
  if (money || payments || refund || recorded) {
    const { data: hasInvoice } = await service.from('invoices').select('id').eq('order_id', orderId).limit(1);
    if ((hasInvoice ?? []).length > 0) {
      const invoice = await upsertOrderInvoice(service, orderId);
      if (!invoice.ok) warnings.push(`The invoice record was not updated: ${invoice.error}`);
    }
  }

  // ---- 5. Buyers list + follow-ups (paid orders) ------------------------------------
  const oldEmail = (before.customerEmail || '').toLowerCase();
  const newEmail = (after.customerEmail || '').toLowerCase();
  const emailChanged = oldEmail !== newEmail;
  if ((rules.paid || recorded) && (emailChanged || money || refund || recorded)) {
    for (const email of new Set([oldEmail, newEmail].filter(Boolean))) {
      const problem = await recomputeBuyer(service, email);
      if (problem) warnings.push(problem);
    }
  }
  if (emailChanged && newEmail) {
    await service
      .from('follow_up_messages')
      .update({ email: newEmail, name: after.customerName || null, updated_at: new Date().toISOString() })
      .eq('source_type', 'order')
      .eq('source_id', orderId)
      .in('status', ['scheduled', 'waiting', 'failed', 'not_sent', 'skipped'])
      .then(({ error }) => {
        if (error && !/follow_up_/.test(error.message)) warnings.push(`Follow-ups were not moved to the new email: ${error.message}`);
      });
  }

  // ---- 6. History ---------------------------------------------------------------------
  const historySaved = await recordOrderChange(service, orderId, byEmail, source, changes, money || payments || refund || recorded);
  return { ok: true, changes, historySaved, warnings, emailChanged, recorded, receiptEmailed, invoiceEmailed };
}

/** Buyers row = that email's paid, not-deleted orders (count, total, first / last). */
async function recomputeBuyer(service: SupabaseClient, email: string): Promise<string | null> {
  const { data, error } = await service
    .from('orders')
    .select('customer_name, customer_phone, user_id, total, created_at')
    .ilike('customer_email', likeExact(email))
    .eq('payment_status', 'paid')
    .is('deleted_at', null)
    .order('created_at', { ascending: true });
  if (error) return `The Buyers list was not updated: ${error.message}`;
  const rows = (data ?? []) as Array<{ customer_name: string | null; customer_phone: string | null; user_id: string | null; total: number | null; created_at: string }>;
  if (rows.length === 0) {
    const { error: deleteError } = await service.from('buyers').delete().eq('email', email);
    return deleteError ? `The old email stayed on the Buyers list: ${deleteError.message}` : null;
  }
  const latest = rows[rows.length - 1];
  const values = {
    name: latest.customer_name,
    phone: latest.customer_phone,
    user_id: latest.user_id,
    order_count: rows.length,
    total_spent: Math.round(rows.reduce((sum, row) => sum + (Number(row.total) || 0), 0) * 100) / 100,
    first_order_at: rows[0].created_at,
    last_order_at: latest.created_at,
    updated_at: new Date().toISOString(),
  };
  const { data: existing } = await service.from('buyers').select('id').eq('email', email).maybeSingle();
  const { error: saveError } = existing
    ? await service.from('buyers').update(values).eq('email', email)
    : await service.from('buyers').insert({ email, ...values });
  return saveError ? `The Buyers list was not updated: ${saveError.message}` : null;
}

async function recordOrderChange(
  service: SupabaseClient,
  orderId: string,
  byEmail: string | null,
  source: 'edit' | 'fix_name',
  changes: OrderChange[],
  money: boolean,
): Promise<boolean> {
  const { error } = await service.from('order_changes').insert({
    order_id: orderId,
    changed_by_email: byEmail,
    source,
    changes,
    money_changed: money,
  });
  if (error) {
    console.error('[order-edit] history not saved:', error.message);
    return false;
  }
  return true;
}

export type OrderChangeRow = { id: string; changed_at: string; changed_by_email: string | null; source: string; changes: OrderChange[]; money_changed: boolean };

/** The order page's Change history. `ready: false` = the SQL has not run. */
export async function loadOrderChanges(client: SupabaseClient, orderId: string): Promise<{ ready: boolean; rows: OrderChangeRow[] }> {
  const { data, error } = await client
    .from('order_changes')
    .select('id, changed_at, changed_by_email, source, changes, money_changed')
    .eq('order_id', orderId)
    .order('changed_at', { ascending: false })
    .limit(100);
  if (error) return { ready: false, rows: [] };
  return {
    ready: true,
    rows: ((data ?? []) as OrderChangeRow[]).map((row) => ({ ...row, changes: Array.isArray(row.changes) ? row.changes : [] })),
  };
}

export type AddableProduct = { id: string; title: string; inventoryNumber: string | null; price: number; image: string | null };

/** "+ Add a listed piece": every available listing, priced as a sale would price it now. */
export async function loadAddableProducts(service: SupabaseClient): Promise<AddableProduct[]> {
  const [{ data, error }, spotData] = await Promise.all([
    service.from('products').select('*').in('status', ['available', 'Available']).order('inventory_number', { ascending: false, nullsFirst: false }).limit(1000),
    fetchSpotData(),
  ]);
  if (error) throw new Error(error.message);
  return ((data ?? []) as Product[]).map((product) => ({
    id: product.id,
    title: product.title,
    inventoryNumber: product.inventory_number != null ? String(product.inventory_number) : null,
    price: Math.round((getSnapshotPrice(product, spotData) || 0) * 100) / 100,
    image: getProductImages(product)[0] ?? null,
  }));
}
