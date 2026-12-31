import { FL_TAX_RATE, isFloridaState, round2 } from '@/lib/checkout-pricing';
import { addDays, addMonths, inReportPeriod, parseReportPeriod, quarterOf, type ReportPeriod } from '@/lib/report-periods';

/**
 * Admin → Reports → Taxes due (owner, 2026-12-31). Pure sums, no database.
 * project-docs/features/reports.md has the rules in words. Amounts come from
 * what each order CHARGED; nothing here changes what a customer pays.
 */

// ---- When Florida wants a return -------------------------------------------
/**
 * How often Florida wants a return, from the first month it applies. The state
 * decides this. When it writes to change it, add a line (`months: 1` = monthly).
 */
export const FILING_SCHEDULE: readonly { from: string; months: 1 | 3 }[] = [{ from: '2026-10', months: 3 }];

const ALLOWANCE_RATE = 0.025;
const ALLOWANCE_ON_FIRST = 1200;
/** Florida reviews the schedule by the tax collected in a year; above this it can ask for monthly returns. */
export const MONTHLY_RETURNS_ABOVE = 1000;

/** Every return period that has begun by `today`, oldest first. */
export function filingPeriods(today: string): ReportPeriod[] {
  const periods: ReportPeriod[] = [];
  let month = FILING_SCHEDULE[0].from;
  while (month <= today.slice(0, 7)) {
    const rule = FILING_SCHEDULE.filter((entry) => entry.from <= month).at(-1)!;
    periods.push(parseReportPeriod(rule.months === 3 ? quarterOf(month) : month)!);
    month = addMonths(month, rule.months);
  }
  return periods;
}

/** Weekends and the bank holidays that can touch the 19th to 21st. */
function isBusinessDay(day: string): boolean {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  if (weekday === 0 || weekday === 6) return false;
  const [, month, date] = day.split('-').map(Number);
  if ((month === 1 || month === 2) && weekday === 1 && date >= 15 && date <= 21) return false;
  if (month === 6 && (date === 19 || (weekday === 1 && date === 20) || (weekday === 1 && date === 21) || (weekday === 5 && date === 18))) return false;
  return true;
}

/** The last day to file, and the last day to start an online payment (5 PM Eastern). */
export function filingDates(period: ReportPeriod): { lastDay: string; payBy: string } {
  const end = period.ranges[period.ranges.length - 1].to;
  let lastDay = `${addMonths(end.slice(0, 7), 1)}-20`;
  while (!isBusinessDay(lastDay)) lastDay = addDays(lastDay, 1);
  let payBy = addDays(lastDay, -1);
  while (!isBusinessDay(payBy)) payBy = addDays(payBy, -1);
  return { lastDay, payBy };
}

// ---- One sale --------------------------------------------------------------
export type NoTaxReason = 'out-of-state' | 'certificate' | 'bullion' | 'trade-in' | 'outside' | 'unknown';

export const NO_TAX_LABELS: Record<NoTaxReason, string> = {
  'out-of-state': 'Shipped out of Florida',
  certificate: 'Resale and exempt certificates',
  bullion: 'Bullion, no sales tax',
  'trade-in': 'Trade-in, no sales tax',
  outside: 'Refineries and dealers, for resale',
  unknown: 'No reason saved',
};

export interface TaxSale {
  id: string;
  number: string;
  /** Naples day the money came in. */
  day: string;
  /** False = no paid day was saved, so the order's own day is used. */
  dayKnown: boolean;
  /** Merchandise after discount, plus shipping, without tax. */
  gross: number;
  tax: number;
  total: number;
  shipped: boolean;
  state: string | null;
  city: string | null;
  zip: string | null;
  certificate: boolean;
  certificateCopy: boolean;
  bullion: number;
  tradeNoTax: number;
  deleted: boolean;
  cancelled: boolean;
  refunds: { day: string; amount: number }[];
  /** Everything given back according to the order, dated or not. */
  refunded: number;
  disputeLost: boolean;
}

/** The part of a sale that carried tax, and why the rest did not. */
export function splitSale(sale: TaxSale): { taxable: number; exempt: Partial<Record<NoTaxReason, number>>; mismatch: boolean } {
  const exempt: Partial<Record<NoTaxReason, number>> = {};
  let left = sale.gross;
  const take = (reason: NoTaxReason, amount: number) => {
    const part = round2(Math.min(Math.max(0, amount), left));
    if (part > 0) {
      exempt[reason] = part;
      left = round2(left - part);
    }
  };
  if (sale.tax <= 0) {
    if (sale.certificate) take('certificate', left);
    else if (sale.shipped && sale.state && !isFloridaState(sale.state)) take('out-of-state', left);
  }
  take('bullion', sale.bullion);
  take('trade-in', sale.tradeNoTax);
  if (sale.tax <= 0) {
    take('unknown', left);
    return { taxable: 0, exempt, mismatch: false };
  }
  return { taxable: left, exempt, mismatch: Math.abs(round2(left * FL_TAX_RATE) - sale.tax) > 0.011 };
}

/** The tax inside a refund: the same share of it as of the whole sale. */
export const taxInRefund = (sale: Pick<TaxSale, 'tax' | 'total'>, amount: number) =>
  sale.total > 0 ? round2(sale.tax * Math.min(1, amount / sale.total)) : 0;

// ---- One period ------------------------------------------------------------
export interface TaxFigures {
  sales: number;
  gross: number;
  exempt: number;
  taxable: number;
  collected: number;
  refundedTax: number;
  /** Line 6; the form does not let it pass the tax due. */
  deduction: number;
  allowance: number;
  send: number;
}

export interface TaxReport extends TaxFigures {
  reasons: { reason: NoTaxReason; amount: number; orders: number }[];
}

const cents = (amount: number) => Math.round(amount * 100);

/**
 * `onTime` = this is a return that can still be filed and paid on time, so the allowance applies.
 * `outside` = the Refinery and dealers log: sold for resale, so gross and exempt, never tax (owner, 2026-12-31).
 */
export function salesTaxReport(
  sales: readonly TaxSale[],
  period: Pick<ReportPeriod, 'ranges'>,
  onTime: boolean,
  outside: readonly { soldOn: string; amount: number }[],
): TaxReport {
  let gross = 0, taxable = 0, collected = 0, refundedTax = 0, count = 0;
  const reasons = new Map<NoTaxReason, { amount: number; orders: number }>();
  for (const sale of sales) {
    if (sale.deleted) continue;
    if (inReportPeriod(sale.day, period)) {
      const split = splitSale(sale);
      count += 1;
      gross += cents(sale.gross);
      taxable += cents(split.taxable);
      collected += cents(sale.tax);
      for (const [reason, amount] of Object.entries(split.exempt) as [NoTaxReason, number][]) {
        const row = reasons.get(reason) ?? { amount: 0, orders: 0 };
        reasons.set(reason, { amount: row.amount + cents(amount), orders: row.orders + 1 });
      }
    }
    for (const refund of sale.refunds) {
      if (inReportPeriod(refund.day, period)) refundedTax += Math.sign(refund.amount) * cents(taxInRefund(sale, Math.abs(refund.amount)));
    }
  }
  const resale = outside.filter((sale) => inReportPeriod(sale.soldOn, period));
  if (resale.length > 0) {
    const amount = resale.reduce((total, sale) => total + cents(sale.amount), 0);
    count += resale.length;
    gross += amount;
    reasons.set('outside', { amount, orders: resale.length });
  }
  const deduction = Math.min(Math.max(0, refundedTax), collected);
  const net = collected - deduction;
  const allowance = onTime ? Math.round(Math.min(net, ALLOWANCE_ON_FIRST * 100) * ALLOWANCE_RATE) : 0;
  return {
    sales: count,
    gross: gross / 100,
    exempt: (gross - taxable) / 100,
    taxable: taxable / 100,
    collected: collected / 100,
    refundedTax: refundedTax / 100,
    deduction: deduction / 100,
    allowance: allowance / 100,
    send: (net - allowance) / 100,
    reasons: (Object.keys(NO_TAX_LABELS) as NoTaxReason[])
      .filter((reason) => reasons.has(reason))
      .map((reason) => ({ reason, amount: reasons.get(reason)!.amount / 100, orders: reasons.get(reason)!.orders })),
  };
}

// ---- Notifications (each order is cleared on its own, lib/report-notices.ts) -
export interface TaxCheck {
  id: string;
  title: string;
  detail: string;
  /** `facts`: the amounts behind it. When they change, a cleared one shows again. */
  orders: { id: string; number: string; facts: string; note?: string }[];
}

/** Collier ZIP codes: 341xx but Bonita Springs (34133 to 34136), which is Lee County. */
const isCollierZip = (zip: string | null) => /^341\d\d/.test(zip ?? '') && !/^3413[3-6]/.test(zip ?? '');

export function taxChecks(sales: readonly TaxSale[], period: Pick<ReportPeriod, 'ranges'>): TaxCheck[] {
  const inside = sales.filter((sale) => inReportPeriod(sale.day, period));
  const counted = inside.filter((sale) => !sale.deleted);
  const undated = (sale: TaxSale) => round2(sale.refunded - sale.refunds.reduce((sum, refund) => sum + refund.amount, 0));
  const money = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  const list = (rows: readonly TaxSale[], note?: (sale: TaxSale) => string) =>
    rows.map((sale) => ({ id: sale.id, number: sale.number, facts: [sale.gross, sale.tax, sale.total, sale.refunded, note?.(sale)].filter((part) => part != null).join('|'), ...(note ? { note: note(sale) } : {}) }));
  const checks: TaxCheck[] = [];
  const add = (rows: readonly TaxSale[], id: string, title: string, detail: string, note?: (sale: TaxSale) => string) => {
    if (rows.length > 0) checks.push({ id, title, detail, orders: list(rows, note) });
  };

  add(counted.filter((sale) => (splitSale(sale).exempt.unknown ?? 0) > 0),
    'no-reason', 'No tax was charged and no reason is saved', 'Counted as exempt for now. Open the order and check it.', (sale) => money(splitSale(sale).exempt.unknown ?? 0));
  add(counted.filter((sale) => splitSale(sale).mismatch),
    'not-6', 'The tax is not exactly 6%', 'The total above uses the tax that was really charged.', (sale) => `${money(sale.tax)} charged on ${money(splitSale(sale).taxable)}`);
  add(counted.filter((sale) => sale.shipped && isFloridaState(sale.state) && sale.tax > 0 && !isCollierZip(sale.zip)),
    'county', 'County tax was not charged', 'Shipped inside Florida, where the county may add its own tax. Checkout charges 6% only. Not in the total above.',
    (sale) => `${[sale.city, sale.zip].filter(Boolean).join(' ')}, ${money(splitSale(sale).taxable)}`);
  add(counted.filter((sale) => sale.certificate && sale.tax <= 0 && !sale.certificateCopy),
    'certificate', 'Tax-exempt sale with no certificate copy', 'Florida can ask to see it. Add a photo or file the paper copy.');
  // Every undated refund, whichever month the sale was in: nobody knows which return it belongs to.
  add(sales.filter((sale) => !sale.deleted && sale.tax > 0 && undated(sale) > 0.004),
    'refund-date', 'Refund with no date', 'Its tax is not taken off above, because the day is not known.', (sale) => `${money(undated(sale))} given back`);
  add(counted.filter((sale) => sale.disputeLost && sale.tax > 0),
    'dispute', 'PayPal gave the money back after a dispute', 'Its tax is still in the total above. Ask your accountant before taking it off.', (sale) => `${money(sale.tax)} tax`);
  add(counted.filter((sale) => sale.cancelled && sale.refunded < 0.005),
    'cancelled', 'Cancelled, but still marked paid', 'Counted as a sale above. If the money went back, mark it refunded.');
  add(counted.filter((sale) => !sale.dayKnown),
    'paid-date', 'No paid date is saved', 'Counted on the day the order was made.', (sale) => money(sale.gross));
  add(inside.filter((sale) => sale.deleted && sale.total - sale.refunded > 0.004),
    'recycle-bin', 'Paid sale in the Recycle Bin', 'Not counted above. Restore it if it was a real sale.', (sale) => `${money(sale.gross)}, ${money(sale.tax)} tax`);
  return checks;
}
