import type { SupabaseClient } from '@supabase/supabase-js';
import { buyReceiptPeriodLabel, buyReceiptPeriodRange, parseBuyReceiptPeriod, type BuyReceiptPeriod } from '@/lib/buy-receipt-periods';
import { BUY_RECEIPT_TRADE_CREDIT, easternDayKey, type BuyReceiptRow } from '@/lib/buy-receipts';
import { FINDERPAWN_START_ISO } from '@/lib/finderpawn';

/**
 * Admin → Buy Receipts → Log, one page at a time (owner, 2026-12-19: only the
 * newest 100 receipts could ever be seen). The database does the searching,
 * filtering, counting and paging, so `total` is every match and the oldest
 * receipt is always on the last page. ⛔ Never put a fixed row limit back here.
 *
 * Called with requireAdmin()'s / the admin page's own client (the
 * `authenticated` role) — `buy_receipts` has no service_role grant.
 */

export const BUY_RECEIPT_LOG_PER_PAGE_OPTIONS = [25, 50, 100] as const;
export const BUY_RECEIPT_LOG_PER_PAGE_DEFAULT = 25;

const SUMMARY_CHUNK = 1000;

const LOG_FIELDS = [
  'id', 'receipt_number', 'status', 'seller_name', 'seller_business_kind', 'seller_id_photo_path', 'seller_thumbprint_path', 'items', 'total', 'payments',
  'print_requested_at', 'printed_at', 'print_count', 'emailed_at', 'finderpawn_entered_at', 'created_at', 'updated_at',
] as const satisfies readonly (keyof BuyReceiptRow)[];

/** Only what a row of the Log shows. "Print here" loads the whole receipt when it is pressed. */
export const BUY_RECEIPT_LOG_COLUMNS = LOG_FIELDS.join(', ');
export type BuyReceiptLogRow = Pick<BuyReceiptRow, (typeof LOG_FIELDS)[number]>;

/** What the Log is showing. */
export type BuyReceiptLogView = { q: string; notEntered: boolean; period: BuyReceiptPeriod; page: number; perPage: number };
/** "Total spent" (owner, 2026-12-22): every match on every page. Void receipts and drafts are counted apart, never added in. */
export type BuyReceiptLogSummary = { spent: number; counted: number; voids: number; drafts: number; tradeCredit: number; periodLabel: string };
export type BuyReceiptLogPage = { receipts: BuyReceiptLogRow[]; total: number; page: number; perPage: number; summary: BuyReceiptLogSummary };

export const BUY_RECEIPT_LOG_FIRST_VIEW: BuyReceiptLogView = { q: '', notEntered: false, period: 'all', page: 1, perPage: BUY_RECEIPT_LOG_PER_PAGE_DEFAULT };

export function buyReceiptLogQuery(view: BuyReceiptLogView): string {
  const params = new URLSearchParams({ page: String(view.page), perPage: String(view.perPage) });
  if (view.q.trim()) params.set('q', view.q.trim());
  if (view.notEntered) params.set('finderpawn', 'pending');
  if (view.period !== 'all') params.set('period', view.period);
  return params.toString();
}

export function parseBuyReceiptLogQuery(params: URLSearchParams): BuyReceiptLogView {
  const page = Number(params.get('page') ?? 1);
  const perPage = Number(params.get('perPage'));
  return {
    // PostgREST's or() is a comma/paren grammar: strip what would break out of it.
    q: (params.get('q') ?? '').replace(/[,()%*\\"']/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60),
    notEntered: params.get('finderpawn') === 'pending',
    period: parseBuyReceiptPeriod(params.get('period')),
    page: Number.isSafeInteger(page) && page > 0 && page <= 1_000_000 ? page : 1,
    perPage: BUY_RECEIPT_LOG_PER_PAGE_OPTIONS.find((option) => option === perPage) ?? BUY_RECEIPT_LOG_PER_PAGE_DEFAULT,
  };
}

/** The Naples day of the very first receipt: where "Pick a month" starts. Null while there are none. */
export async function loadFirstBuyReceiptDay(client: SupabaseClient): Promise<string | null> {
  const { data, error } = await client.from('buy_receipts').select('created_at').order('created_at', { ascending: true }).limit(1).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? easternDayKey(data.created_at as string) : null;
}

/** One page of the Log. A page past the end (receipts were deleted meanwhile) gives the last page instead. */
export async function loadBuyReceiptLogPage(client: SupabaseClient, view: BuyReceiptLogView, now: Date = new Date()): Promise<BuyReceiptLogPage> {
  const today = easternDayKey(now);
  const range = buyReceiptPeriodRange(view.period, today);
  const select = (columns: string, head: boolean) => {
    let query = client.from('buy_receipts').select(columns, { count: 'exact', head });
    if (view.q) query = query.or(`receipt_number.ilike.%${view.q}%,seller_name.ilike.%${view.q}%,seller_first_name.ilike.%${view.q}%,seller_last_name.ilike.%${view.q}%,seller_phone.ilike.%${view.q}%`);
    // "Not in FinderPawn yet" (2026-12-04): recorded receipts from Dec 5, 2026 on (owner: nothing older is
    // entered) that nobody has marked "Done in FinderPawn".
    if (view.notEntered) query = query.eq('status', 'recorded').is('finderpawn_entered_at', null).gte('created_at', FINDERPAWN_START_ISO)
      // The same rule as finderPawnApplies(): a dealer, auction house, charity or executor has no ticket.
      .or('seller_business_kind.is.null,seller_business_kind.eq.other');
    if (range) query = query.gte('created_at', range.from);
    if (range?.before) query = query.lt('created_at', range.before);
    return query;
  };
  const read = async (page: number) => {
    const from = (page - 1) * view.perPage;
    return select(BUY_RECEIPT_LOG_COLUMNS, false).order('seq', { ascending: false }).range(from, from + view.perPage - 1);
  };

  /** Adds up every match, oldest first so a receipt saved meanwhile cannot shift the rows still to come. */
  const summarize = async (): Promise<BuyReceiptLogSummary> => {
    const summary = { counted: 0, voids: 0, drafts: 0 };
    let cents = 0;
    let creditCents = 0;
    for (let from = 0, matches = 1; from < matches; ) {
      const { data, count, error } = await select('status, total, payments', false).order('seq', { ascending: true }).range(from, from + SUMMARY_CHUNK - 1);
      if (error) throw new Error(error.message);
      const rows = (data ?? []) as unknown as Pick<BuyReceiptRow, 'status' | 'total' | 'payments'>[];
      if (rows.length === 0) break;
      for (const row of rows) {
        if (row.status === 'void') summary.voids += 1;
        else if (row.status === 'draft') summary.drafts += 1;
        else {
          summary.counted += 1;
          cents += Math.round(Number(row.total) * 100);
          for (const payment of row.payments ?? []) {
            if (payment.method === BUY_RECEIPT_TRADE_CREDIT) creditCents += Math.round(Number(payment.amount) * 100);
          }
        }
      }
      // By what arrived, not what was asked for: the database may cap a read lower.
      from += rows.length;
      matches = count ?? from;
    }
    return { ...summary, spent: cents / 100, tradeCredit: creditCents / 100, periodLabel: buyReceiptPeriodLabel(view.period, today) };
  };

  let page = view.page;
  const [firstRead, summary] = await Promise.all([read(page), summarize()]);
  let result = firstRead;
  // PostgREST answers PGRST103 ("range not satisfiable") for a start past the last row.
  if (page > 1 && (result.error?.code === 'PGRST103' || (!result.error && (result.data ?? []).length === 0))) {
    const counted = await select('id', true);
    if (counted.error) throw new Error(counted.error.message);
    page = Math.min(page, Math.max(1, Math.ceil((counted.count ?? 0) / view.perPage)));
    result = await read(page);
  }
  if (result.error) throw new Error(result.error.message);
  const receipts = (result.data ?? []) as unknown as BuyReceiptLogRow[];
  return { receipts, total: result.count ?? receipts.length, page, perPage: view.perPage, summary };
}
