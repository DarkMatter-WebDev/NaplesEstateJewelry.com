import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BUY_RECEIPT_PAYMENT_LABELS, easternDayKey, type BuyReceiptRow } from '@/lib/buy-receipts';
import { itemMetalChoice } from '@/lib/buy-receipt-details';
import type { ReportMarketplaceSale, ReportPurchase, SavedStockPiece, StockPiece, YearEndNumbers } from '@/lib/business-report';
import { round2 } from '@/lib/checkout-pricing';
import { loadMarketplaceSaleRecords } from '@/lib/marketplace-sale-records-server';
import { getProductPriceValue } from '@/lib/pricing';
import type { OutsideSale } from '@/lib/outside-sales';
import { readAllRows } from '@/lib/read-all-rows';
import { inReportPeriod, type ReportPeriod } from '@/lib/report-periods';
import { isMissingTable } from '@/lib/sales-tax-report-server';
import { fetchSpotData } from '@/lib/spot-price';
import { createServiceClient } from '@/lib/supabase/service';
import type { Product } from '@/types/product';

// Every reader here throws rather than return part of a list: a missing row would be a wrong total.
// `supabase` is the signed-in admin's own client; costs need the service client (customers' role cannot read them).

export async function loadMarketSales(): Promise<ReportMarketplaceSale[]> {
  const { active } = await loadMarketplaceSaleRecords();
  return active.map((sale) => ({ channel: sale.channel, total: sale.total, status: sale.status, day: easternDayKey(sale.soldAt) }));
}

const METALS: Record<string, string> = { yellow_gold: 'Gold', white_gold: 'Gold', rose_gold: 'Gold', tri_color: 'Gold' };

/** Buy receipts, without the sellers. */
export async function loadPurchases(supabase: SupabaseClient): Promise<ReportPurchase[]> {
  const { data, error } = await readAllRows((from, to) =>
    supabase.from('buy_receipts').select('receipt_number, status, total, payments, items, created_at').order('seq').range(from, to));
  if (error) throw new Error(`Buy receipts could not be read: ${error.message}`);
  return (data as Pick<BuyReceiptRow, 'receipt_number' | 'status' | 'total' | 'payments' | 'items' | 'created_at'>[]).map((row) => ({
    number: row.receipt_number,
    day: easternDayKey(row.created_at),
    status: row.status,
    total: Number(row.total) || 0,
    payments: (row.payments ?? []).map((payment) => ({ label: BUY_RECEIPT_PAYMENT_LABELS[payment.method] ?? 'Not saved', amount: Number(payment.amount) || 0 })),
    items: (row.items ?? []).map((item) => ({
      description: item.description,
      quantity: Number(item.qty) || 1,
      amount: Number(item.amount) || 0,
      metal: item.metal ? METALS[item.metal] ?? itemMetalChoice(item.metal)?.label ?? null : null,
      grams: typeof item.grams === 'number' ? item.grams : null,
    })),
  }));
}

/** Every piece ever listed, with its private cost. Admin pages only. */
export async function loadStock(): Promise<StockPiece[]> {
  const service = createServiceClient();
  const [{ data, error }, spot] = await Promise.all([
    readAllRows((from, to) => service.from('products').select('*').order('inventory_number').order('id').range(from, to)),
    fetchSpotData(),
  ]);
  if (error) throw new Error(`Pieces could not be read: ${error.message}`);
  return (data as Product[]).map((product) => ({
    id: product.id,
    number: String(product.inventory_number ?? ''),
    title: product.title,
    metal: product.category,
    quantity: Math.max(1, Number(product.quantity ?? 1)),
    cost: product.cost_basis == null ? null : Number(product.cost_basis),
    asking: getProductPriceValue(product, spot),
    listed: easternDayKey(product.created_at as string),
    forSale: ['available', 'pending_payment'].includes(product.status.toLowerCase()),
  }));
}

export const costsOf = (pieces: readonly StockPiece[]) => new Map(pieces.map((piece) => [piece.id, piece.cost]));

/** Labels bought in the period and not given back. */
export async function loadLabelCosts(supabase: SupabaseClient, period: ReportPeriod): Promise<{ postage: number; insurance: number }> {
  const { data, error } = await readAllRows((from, to) =>
    supabase.from('order_labels').select('postage, insurance_fee, bought_at').eq('mode', 'production')
      .or('status.eq.bought,refund_status.eq.rejected').order('bought_at').order('id').range(from, to));
  if (error) throw new Error(`Labels could not be read: ${error.message}`);
  const rows = (data as { postage: number | null; insurance_fee: number | null; bought_at: string }[])
    .filter((row) => inReportPeriod(easternDayKey(row.bought_at), period));
  const total = (key: 'postage' | 'insurance_fee') => round2(rows.reduce((sum, row) => sum + (Number(row[key]) || 0), 0));
  return { postage: total('postage'), insurance: total('insurance_fee') };
}

/** Refinery and dealer sales, newest first. Null = supabase/reports-year-end-2026-12.sql has not been run.
 *  `*`: a small table, and it still reads before supabase/outside-sales-payments-2026-12.sql is run. */
export async function loadOutsideSales(supabase: SupabaseClient): Promise<OutsideSale[] | null> {
  const { data, error } = await readAllRows((from, to) =>
    supabase.from('outside_sales').select('*').order('sold_on', { ascending: false }).order('id').range(from, to));
  if (error) {
    if (isMissingTable(error)) return null;
    throw new Error(`Refinery and dealer sales could not be read: ${error.message}`);
  }
  return (data as { id: string; sold_on: string; company: string; amount: number; payments?: OutsideSale['payments']; sheet_path: string | null }[])
    .map((row) => ({ id: row.id, soldOn: row.sold_on, company: row.company, amount: Number(row.amount), payments: row.payments ?? [], sheet: row.sheet_path }));
}

export interface SavedStockList { day: string; pieces: SavedStockPiece[] }

/** Null = supabase/reports-year-end-2026-12.sql has not been run. */
export async function loadYearEndSaved(supabase: SupabaseClient): Promise<{ lists: SavedStockList[]; numbers: Map<number, YearEndNumbers> } | null> {
  const [lists, numbers] = await Promise.all([
    supabase.from('stock_lists').select('day, pieces').order('day', { ascending: false }),
    supabase.from('year_end_numbers').select('year, numbers'),
  ]);
  const error = lists.error ?? numbers.error;
  if (error) {
    if (isMissingTable(error)) return null;
    throw new Error(`Saved year-end numbers could not be read: ${error.message}`);
  }
  return {
    lists: lists.data as SavedStockList[],
    numbers: new Map((numbers.data as { year: number; numbers: YearEndNumbers }[]).map((row) => [row.year, row.numbers])),
  };
}
