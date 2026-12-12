import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BUY_RECEIPT_COLUMNS, type BuyReceiptRow } from '@/lib/buy-receipts';
import { TRADE_IN_COLUMN, paymentMethodLabel, readSaleTradeIn, salePaymentPartLabel } from '@/lib/in-store-sale';
import { orderEditRules } from '@/lib/order-edit';
import { loadOrderForEdit, loadRemoteInvoiceRow } from '@/lib/order-edit-server';
import { loadOrderLanguage } from '@/lib/order-language-server';
import { invoiceLinkHours, remoteInvoiceState } from '@/lib/remote-sale';
import { payOptionsOf, payUrlOf } from '@/lib/remote-sale-server';
import {
  inferShippingChoice,
  saleDiscountPercentFromNote,
  saleFormKind,
  saleFreeNote,
  saleRecordedBy,
  type SaleEditInvoice,
  type SaleEditSource,
  type SaleFormKind,
} from '@/lib/sale-edit';
import { exemptShortTag } from '@/lib/tax-exempt';
import { loadOrderTaxExemption } from '@/lib/tax-exempt-server';

/**
 * A saved Instant Sale order, read back for the form it was made in (owner,
 * 2026-12-11: "✎ Edit order" reopens the original form). Null when the order
 * does not exist or was not made on an Instant Sale form (a web-checkout order
 * keeps the small Edit order window). The caller sends the user to the right
 * form when `kind` is not the one its page shows.
 */
export async function loadSaleForEdit(service: SupabaseClient, orderId: string): Promise<SaleEditSource | null> {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  const loaded = await loadOrderForEdit(service, orderId).catch(() => null);
  if (!loaded) return null;
  const { order, state } = loaded;
  const kind = saleFormKind(order);
  if (!kind) return null;
  const rules = orderEditRules(order);

  const [language, exemption, extra, invoiceRow, tradeReceipt] = await Promise.all([
    loadOrderLanguage(service, orderId),
    loadOrderTaxExemption(service, orderId).catch(() => null),
    loadExtraColumns(service, orderId),
    kind === 'remote' ? loadRemoteInvoiceRow(service, orderId) : Promise.resolve(null),
    loadTradeReceipt(service, order.trade_in),
  ]);

  const invoice: SaleEditInvoice | null = invoiceRow
    ? {
      id: invoiceRow.id,
      pay: payOptionsOf(invoiceRow),
      wireInstructions: invoiceRow.wire_instructions ?? '',
      linkHours: invoiceLinkHours(invoiceRow),
      message: invoiceRow.message ?? '',
      expiresAt: invoiceRow.expires_at,
      sentCount: invoiceRow.sent_count,
      state: remoteInvoiceState(invoiceRow, { payment_status: order.payment_status, order_status: order.order_status ?? null }),
      payUrl: payUrlOf(invoiceRow, language),
    }
    : null;

  const prefix = rules.paymentPrefix === 'remote' ? 'Invoice' : 'In store';
  const paymentLabel = state.payments.length > 0
    ? `${prefix} · ${state.payments.map((part) => salePaymentPartLabel(part)).join(' + ')}`
    : rules.emptyPaidBy === '—' ? paymentMethodLabel(order.payment_method) : rules.emptyPaidBy;

  return {
    orderId: order.id,
    orderNumber: order.order_number,
    createdAt: extra.createdAt,
    kind,
    state,
    rules,
    saved: {
      subtotal: Number(order.subtotal) || 0,
      discount: Number(order.discount) || 0,
      shippingFee: Number(order.shipping_fee) || 0,
      tax: Number(order.tax) || 0,
      total: Number(order.total) || 0,
    },
    paymentStatus: order.payment_status,
    paymentLabel,
    recordedBy: saleRecordedBy(order.internal_notes, null),
    receiptLanguage: language,
    note: saleFreeNote(order.internal_notes),
    discountPercent: saleDiscountPercentFromNote(order.internal_notes),
    exempt: exemption ? exemptShortTag(exemption) : null,
    customerLabel: extra.customerLabel,
    shippingChoice: inferShippingChoice({
      subtotal: Number(order.subtotal) || 0,
      shippingFee: Number(order.shipping_fee) || 0,
      customerLabel: extra.customerLabel,
      notes: order.internal_notes,
    }),
    invoice,
    tradeReceipt,
  };
}

/**
 * Which Instant Sale form an order came from, for the order page's "✎ Edit
 * order" (null = a web-checkout order: the small window). A light read —
 * three columns and the invoice table — never the whole edit source.
 */
export async function loadSaleFormKind(service: SupabaseClient, orderId: string): Promise<SaleFormKind | null> {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  const { data, error } = await service.from('orders').select(`payment_method, internal_notes, ${TRADE_IN_COLUMN}`).eq('id', orderId).maybeSingle();
  if (error || !data) return null;
  const row = data as unknown as { payment_method: string | null; internal_notes: string | null; trade_in: unknown };
  let remoteInvoice = false;
  try {
    const { data: invoices, error: invoiceError } = await service.from('remote_sale_invoices').select('id').eq('order_id', orderId).limit(1);
    remoteInvoice = !invoiceError && (invoices ?? []).length > 0;
  } catch {
    remoteInvoice = false;
  }
  return saleFormKind({ ...row, remote_invoice: remoteInvoice });
}

/** `created_at` for the banner and "Customer sends label" (a column that arrived with its own SQL, 2026-12-11). */
async function loadExtraColumns(service: SupabaseClient, orderId: string): Promise<{ createdAt: string | null; customerLabel: boolean }> {
  const { data, error } = await service.from('orders').select('created_at, customer_sends_label').eq('id', orderId).maybeSingle();
  if (!error && data) {
    const row = data as { created_at?: string | null; customer_sends_label?: boolean | null };
    return { createdAt: row.created_at ?? null, customerLabel: row.customer_sends_label === true };
  }
  const again = await service.from('orders').select('created_at').eq('id', orderId).maybeSingle();
  return { createdAt: (again.data as { created_at?: string | null } | null)?.created_at ?? null, customerLabel: false };
}

/** The buy receipt a Trade-in sale credited, for the left half of the reopened Trade-in screen. */
async function loadTradeReceipt(service: SupabaseClient, tradeIn: unknown): Promise<BuyReceiptRow | null> {
  const trade = readSaleTradeIn(tradeIn);
  if (!trade) return null;
  const { data, error } = await service.from('buy_receipts').select(BUY_RECEIPT_COLUMNS).eq('id', trade.buy_receipt_id).maybeSingle();
  if (error || !data) return null;
  return data as unknown as BuyReceiptRow;
}
