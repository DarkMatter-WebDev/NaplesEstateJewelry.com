import { easternDayKey } from '@/lib/buy-receipts';

/**
 * The time periods of Admin → Buy Receipts → Log (owner, 2026-12-22) and of
 * Admin → Orders (owner, 2026-12-23): all time,
 * the last 30 days, one calendar month or one calendar year. A period is a
 * short text: `all`, `d30`, `2026-11` or `2026`. "This month" and "Last month"
 * are simply the month they stand for.
 *
 * Days are Naples days (Eastern time), the same days the Log prints: a receipt
 * saved at 11 PM on Nov 30 is a November receipt.
 */
export type BuyReceiptPeriod = string;

const LAST_DAYS = 30;
const MONTH = /^(20\d{2})-(0[1-9]|1[0-2])$/;
const YEAR = /^20\d{2}$/;

const pad = (value: number) => String(value).padStart(2, '0');

export function parseBuyReceiptPeriod(value: string | null | undefined): BuyReceiptPeriod {
  return value && (value === 'd30' || MONTH.test(value) || YEAR.test(value)) ? value : 'all';
}

/** `2026-12-22` + (-29) → `2026-11-23`. Calendar arithmetic only, so clock changes cannot move it. */
function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** `2026-12` + 1 → `2027-01`. */
function addMonths(month: string, months: number): string {
  const index = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + months;
  return `${Math.floor(index / 12)}-${pad((index % 12) + 1)}`;
}

/** The moment a Naples day begins: 04:00 UTC in summer, 05:00 UTC in winter. */
export function easternDayStartIso(day: string): string {
  const summer = `${day}T04:00:00.000Z`;
  return easternDayKey(summer) === day ? summer : `${day}T05:00:00.000Z`;
}

/** First moment of the period, and the first moment AFTER it (null = no end). Null = all time. */
export function buyReceiptPeriodRange(period: BuyReceiptPeriod, today: string): { from: string; before: string | null } | null {
  if (period === 'd30') return { from: easternDayStartIso(addDays(today, 1 - LAST_DAYS)), before: null };
  if (MONTH.test(period)) return { from: easternDayStartIso(`${period}-01`), before: easternDayStartIso(`${addMonths(period, 1)}-01`) };
  if (YEAR.test(period)) return { from: easternDayStartIso(`${period}-01-01`), before: easternDayStartIso(`${Number(period) + 1}-01-01`) };
  return null;
}

/** Is this moment inside the period? For lists that are already in the browser. */
export function isInBuyReceiptPeriod(at: string, range: ReturnType<typeof buyReceiptPeriodRange>): boolean {
  if (!range) return true;
  const time = Date.parse(at);
  return time >= Date.parse(range.from) && (!range.before || time < Date.parse(range.before));
}

function dayLabel(day: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(`${day}T00:00:00Z`));
}

/** "Last 30 days · Nov 23 – Dec 22", "November 2026", "All of 2026", "All time". */
export function buyReceiptPeriodLabel(period: BuyReceiptPeriod, today: string): string {
  if (period === 'd30') {
    const short = { month: 'short', day: 'numeric' } as const;
    return `Last ${LAST_DAYS} days · ${dayLabel(addDays(today, 1 - LAST_DAYS), short)} – ${dayLabel(today, short)}`;
  }
  if (MONTH.test(period)) return dayLabel(`${period}-01`, { month: 'long', year: 'numeric' });
  if (YEAR.test(period)) return `All of ${period}`;
  return 'All time';
}

/** The four buttons beside "Pick a month". */
export function buyReceiptPeriodButtons(today: string): { period: BuyReceiptPeriod; label: string }[] {
  const month = today.slice(0, 7);
  return [
    { period: 'all', label: 'All time' },
    { period: 'd30', label: `Last ${LAST_DAYS} days` },
    { period: month, label: 'This month' },
    { period: addMonths(month, -1), label: 'Last month' },
  ];
}

/** "Pick a month": every month from the first receipt's to this one, newest first, then the whole years. */
export function buyReceiptMonthChoices(firstDay: string | null, today: string): { months: BuyReceiptPeriod[]; years: BuyReceiptPeriod[] } {
  const last = today.slice(0, 7);
  const first = firstDay && firstDay.slice(0, 7) < last ? firstDay.slice(0, 7) : last;
  const months: string[] = [];
  for (let month = last; month >= first; month = addMonths(month, -1)) months.push(month);
  return { months, years: [...new Set(months.map((month) => month.slice(0, 4)))] };
}
