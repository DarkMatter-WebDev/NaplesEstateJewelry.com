import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { easternDayKey } from '@/lib/buy-receipts';
import type { ClearedNotice } from '@/lib/report-notices';
import { round2 } from '@/lib/checkout-pricing';
import { SPLIT_PAYMENTS_COLUMN, TRADE_IN_COLUMN, readSalePaymentParts, readSaleTradeIn } from '@/lib/in-store-sale';
import { returnedByDisputes, type PayPalDispute } from '@/lib/paypal-disputes';
import { readAllRows } from '@/lib/read-all-rows';
import { WIRE_RECEIPT_COLUMN } from '@/lib/remote-sale';
import type { ReportSale } from '@/lib/business-report';
import type { TaxFigures } from '@/lib/sales-tax-report';
import { paperCopyFiled, parseTaxExemptSnapshot } from '@/lib/tax-exempt';
import { inferProductJewelryType, productJewelryTypeLabel } from '@/types/product';

/** Money that came in at some point. Unpaid, failed and held orders never owe tax. */
const PAID_STATUSES = ['paid', 'partially_refunded', 'refunded'];

const COLUMNS = [
  'id', 'order_number', 'created_at', 'paid_at', 'subtotal', 'discount', 'shipping_fee', 'tax', 'total',
  'payment_status', 'order_status', 'shipping_method', 'shipping_address', 'refund_amount', 'deleted_at',
  'tax_exempt', 'tax_exempt_snapshot', TRADE_IN_COLUMN, WIRE_RECEIPT_COLUMN,
  'payment_method', SPLIT_PAYMENTS_COLUMN, 'customer_name', 'customer_email', 'customer_phone',
  'order_items(product_id, title_snapshot, price_snapshot, quantity, discount, tax_free_bullion)',
].join(', ');

interface Row {
  id: string; order_number: string; created_at: string; paid_at: string | null;
  subtotal: number; discount: number | null; shipping_fee: number | null; tax: number | null; total: number;
  payment_status: string; order_status: string; shipping_method: string | null;
  shipping_address: Record<string, unknown> | null; refund_amount: number | null; deleted_at: string | null;
  tax_exempt: boolean | null; tax_exempt_snapshot: unknown; trade_in: unknown; wire_receipt: { received_on?: unknown } | null;
  payment_method: string | null; split_payments: unknown;
  customer_name: string | null; customer_email: string | null; customer_phone: string | null;
  order_items: { product_id: string | null; title_snapshot: string | null; price_snapshot: number; quantity: number | null; discount: number | null; tax_free_bullion: boolean | null }[] | null;
}

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null);

/** Same email, else same phone, else same name = the same customer. */
function customerKey(row: Row): string {
  const phone = (row.customer_phone ?? '').replace(/\D/g, '').slice(-10);
  return text(row.customer_email)?.toLowerCase() ?? (phone.length === 10 ? phone : null)
    ?? text(row.customer_name)?.toLowerCase().replace(/\s+/g, ' ') ?? row.id;
}

function paidWith(row: Row, total: number): Pick<ReportSale, 'where' | 'payments'> {
  const saved = row.payment_method ?? '';
  const [, place, method] = /^(in_store|remote)_(\w+)$/.exec(saved) ?? [];
  return {
    where: place === 'in_store' ? 'store' : place === 'remote' ? 'invoice' : saved === 'paypal' ? 'website' : 'hand',
    payments: (method === 'split' ? readSalePaymentParts(row.split_payments) : null)
      ?.map((part) => ({ method: part.method, amount: part.amount })) ?? [{ method: method ?? saved, amount: total }],
  };
}

function toReportSale(row: Row, refunds: { day: string; amount: number }[], disputeReturns: ReportSale['disputeReturns']): ReportSale {
  const wireDay = text(row.wire_receipt?.received_on)?.match(/^\d{4}-\d{2}-\d{2}$/)?.[0];
  const address = row.shipping_address ?? {};
  const snapshot = parseTaxExemptSnapshot(row.tax_exempt_snapshot);
  const total = Number(row.total) || 0;
  const given = Number(row.refund_amount) || 0;
  return {
    id: row.id,
    number: row.order_number,
    day: wireDay ?? easternDayKey(row.paid_at ?? row.created_at),
    dayKnown: Boolean(wireDay ?? row.paid_at),
    gross: round2(Number(row.subtotal) - (Number(row.discount) || 0) + (Number(row.shipping_fee) || 0)),
    tax: Number(row.tax) || 0,
    total,
    shipped: row.shipping_method === 'shipping',
    state: text(address.state),
    city: text(address.city),
    zip: text(address.postal_code) ?? text(address.zip),
    certificate: Boolean(row.tax_exempt),
    certificateCopy: Boolean(snapshot && (snapshot.photoPath || paperCopyFiled(snapshot.photoMime) || snapshot.flAuthNumber)),
    bullion: round2((row.order_items ?? []).filter((item) => item.tax_free_bullion).reduce(
      (sum, item) => sum + Number(item.price_snapshot) * Math.max(1, Number(item.quantity ?? 1)) - Math.max(0, Number(item.discount ?? 0)), 0)),
    tradeNoTax: readSaleTradeIn(row.trade_in)?.no_tax_amount ?? 0,
    deleted: Boolean(row.deleted_at),
    cancelled: row.order_status === 'cancelled',
    refunds,
    refunded: row.payment_status === 'refunded' ? given || total : given,
    disputeLost: disputeReturns.length > 0,
    disputeReturns,
    ...paidWith(row, total),
    shipping: Number(row.shipping_fee) || 0,
    customer: customerKey(row),
    lines: (row.order_items ?? []).map((item) => {
      const quantity = Math.max(1, Number(item.quantity ?? 1));
      const title = item.title_snapshot ?? '';
      const type = inferProductJewelryType({ title, title_es: null, chain_type: null, tags: [], tags_es: [], jewelry_type: null });
      return {
        title,
        quantity,
        productId: item.product_id,
        amount: round2(Math.max(0, Number(item.price_snapshot) * quantity - Math.max(0, Number(item.discount ?? 0)))),
        type: item.tax_free_bullion ? 'Bullion' : productJewelryTypeLabel(type),
      };
    }),
  };
}

/** Every sale that was ever paid. Throws rather than return a short list: a missing sale would be a wrong tax bill. */
export async function loadTaxSales(supabase: SupabaseClient): Promise<ReportSale[]> {
  const [orders, log, paypal, disputes] = await Promise.all([
    readAllRows((from, to) => supabase.from('orders').select(COLUMNS).in('payment_status', PAID_STATUSES).order('created_at').order('id').range(from, to)),
    // Written by a trigger from supabase/reports-2026-12.sql; before it has run, PayPal's own refunds are the only dated ones.
    readAllRows((from, to) => supabase.from('order_refunds').select('order_id, amount, refunded_at').order('refunded_at').order('id').range(from, to)),
    readAllRows((from, to) => supabase.from('paypal_refunds').select('order_id, amount, applied_at').eq('status', 'COMPLETED').not('applied_at', 'is', null).order('applied_at').order('id').range(from, to)),
    readAllRows((from, to) => supabase.from('paypal_disputes').select('order_id, status, outcome, amount, paypal_at').not('order_id', 'is', null).order('dispute_id').range(from, to)),
  ]);
  if (orders.error) throw new Error(`Orders could not be read: ${orders.error.message}`);
  const failed = [paypal, disputes].find((answer) => answer.error);
  if (failed?.error) throw new Error(`Refunds could not be read: ${failed.error.message}`);
  if (log.error && !isMissingTable(log.error)) throw new Error(`Refund dates could not be read: ${log.error.message}`);

  const refundsOf = new Map<string, { day: string; amount: number }[]>();
  const push = (id: string, at: string, amount: unknown) =>
    refundsOf.set(id, [...(refundsOf.get(id) ?? []), { day: easternDayKey(at), amount: Number(amount) || 0 }]);
  const logged = (log.data ?? []) as { order_id: string; amount: number; refunded_at: string }[];
  const inLog = new Set(logged.map((row) => row.order_id));
  logged.forEach((row) => push(row.order_id, row.refunded_at, row.amount));
  ((paypal.data ?? []) as { order_id: string; amount: number; applied_at: string }[])
    .filter((row) => !inLog.has(row.order_id))
    .forEach((row) => push(row.order_id, row.applied_at, row.amount));

  const cases = (disputes.data ?? []) as (Pick<PayPalDispute, 'status' | 'outcome' | 'amount' | 'paypal_at'> & { order_id: string })[];
  return ((orders.data ?? []) as Row[]).map((row) => toReportSale(
    row,
    refundsOf.get(row.id) ?? [],
    cases.filter((dispute) => dispute.order_id === row.id).flatMap((dispute) => {
      const amount = Math.min(returnedByDisputes([dispute]), Number(row.total) || 0);
      return amount > 0 ? [{ day: easternDayKey(dispute.paypal_at), amount }] : [];
    }),
  ));
}

export function isMissingTable(error: { message: string }): boolean {
  return /could not find the table|does not exist/i.test(error.message);
}

export interface FiledReturn {
  period: string;
  filed_on: string;
  amount_sent: number;
  confirmation: string | null;
  figures: TaxFigures;
}

/** Null = the SQL has not been run yet. */
export async function loadFiledReturns(supabase: SupabaseClient): Promise<FiledReturn[] | null> {
  const { data, error } = await supabase.from('sales_tax_returns').select('period, filed_on, amount_sent, confirmation, figures');
  if (error) {
    if (isMissingTable(error)) return null;
    throw new Error(`Filed returns could not be read: ${error.message}`);
  }
  return data as FiledReturn[];
}

/** Null = the SQL has not been run yet. */
export async function loadClearedNotices(supabase: SupabaseClient): Promise<ClearedNotice[] | null> {
  const { data, error } = await supabase.from('report_notices_cleared').select('key, cleared_at');
  if (error) {
    if (isMissingTable(error)) return null;
    throw new Error(`Cleared notifications could not be read: ${error.message}`);
  }
  return data as ClearedNotice[];
}
