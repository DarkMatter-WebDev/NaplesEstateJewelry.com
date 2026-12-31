import { parseTypedAmount } from '@/lib/business-report';
import { inReportPeriod, isDay, type ReportPeriod } from '@/lib/report-periods';

/**
 * Admin → Reports → Refinery and dealers (owner, 2026-12-31: "just make it
 * simple"): company, date, amount, and their sheet if there is one.
 * In Year-end, and in Taxes due as gross and exempt (`salesTaxReport`): sold for resale.
 */
export interface OutsideSale {
  id: string;
  soldOn: string;
  company: string;
  amount: number;
  sheet: string | null;
}

/** Private: opened only through `/api/admin/reports/outside-sales?sheet=`. */
export const SALE_SHEET_BUCKET = 'sale-sheets';
export const SALE_SHEET_MAX_BYTES = 10 * 1024 * 1024;
export const SALE_SHEET_TYPES: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'application/pdf': 'pdf' };

const UUID = '[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}';
export const isSaleId = (value: unknown): value is string => typeof value === 'string' && new RegExp(`^${UUID}$`).test(value);
export const isSaleSheetPath = (value: unknown): value is string => typeof value === 'string' && new RegExp(`^${UUID}\\.(webp|jpg|pdf)$`).test(value);

/** What the form sent, checked; or what to tell the owner. */
export function readOutsideSale(body: unknown, today: string): { sale: OutsideSale } | { error: string } {
  const source = (body ?? {}) as Record<string, unknown>;
  if (!isSaleId(source.id)) return { error: 'It was not saved. Please try again.' };
  const company = typeof source.company === 'string' ? source.company.trim().replace(/\s+/g, ' ') : '';
  if (!company || company.length > 80) return { error: 'Type the company name.' };
  if (!isDay(source.soldOn) || source.soldOn < '2000-01-01' || source.soldOn > today) return { error: 'Check the date.' };
  const amount = parseTypedAmount(source.amount);
  if (!amount) return { error: 'Type the amount they paid you, like 1250 or 1250.50.' };
  const sheet = source.sheet ?? null;
  if (sheet !== null && !isSaleSheetPath(sheet)) return { error: 'The sheet was not saved. Please add it again.' };
  return { sale: { id: source.id, soldOn: source.soldOn, company, amount, sheet } };
}

const nameKey = (company: string) => company.trim().replace(/\s+/g, ' ').toLowerCase();

/** Each company once, the most used first; a tie goes to the latest sale. Capitals do not make a new company. */
export function savedCompanies(sales: readonly Pick<OutsideSale, 'company' | 'soldOn'>[]): string[] {
  const groups = new Map<string, { company: string; count: number; last: string }>();
  for (const { company, soldOn } of sales) {
    const group = groups.get(nameKey(company));
    if (!group) groups.set(nameKey(company), { company, count: 1, last: soldOn });
    else {
      group.count += 1;
      if (soldOn > group.last) { group.company = company; group.last = soldOn; }
    }
  }
  return [...groups.values()]
    .sort((a, b) => b.count - a.count || b.last.localeCompare(a.last) || a.company.localeCompare(b.company))
    .map((group) => group.company);
}

/** A saved name typed again keeps its saved spelling. `own` = the name on the sale being edited: its capitals may be corrected. */
export const sameCompany = (typed: string, companies: readonly string[], own?: string) =>
  own !== undefined && nameKey(typed) === nameKey(own) ? typed : companies.find((name) => nameKey(name) === nameKey(typed)) ?? typed;

export function outsideSalesReport(sales: readonly OutsideSale[], period: Pick<ReportPeriod, 'ranges'>) {
  const inside = sales.filter((sale) => inReportPeriod(sale.soldOn, period));
  return { sales: inside, total: inside.reduce((total, sale) => total + Math.round(sale.amount * 100), 0) / 100 };
}
