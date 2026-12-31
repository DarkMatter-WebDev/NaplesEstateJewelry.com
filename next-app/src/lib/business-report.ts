import { round2 } from '@/lib/checkout-pricing';
import { IN_STORE_PAYMENT_LABELS, type SalePaymentMethod } from '@/lib/in-store-sale';
import type { MarketplaceSaleRecord } from '@/lib/marketplace-sale-records';
import { addDays, addMonths, inReportPeriod, parseReportPeriod, quarterOf, type ReportPeriod } from '@/lib/report-periods';
import { taxInRefund, type TaxSale } from '@/lib/sales-tax-report';

/**
 * Admin → Reports → Year-end, Sales, Buying, Stock and profit (owner,
 * 2026-12-31). Pure sums, no database; rules in project-docs/features/reports.md.
 * Same sales as Taxes due, so "Sales" here and "Gross sales" there agree.
 */
export interface ReportSale extends TaxSale {
  where: 'store' | 'website' | 'invoice' | 'hand';
  /** What was paid with each method, tax included; adds up to `total`. */
  payments: { method: string; amount: number }[];
  /** Merchandise lines before any discount on the whole order. */
  lines: { title: string; amount: number; quantity: number; productId: string | null; type: string }[];
  shipping: number;
  /** Groups one customer's payments. Never shown. */
  customer: string;
  /** Taken back by PayPal over a dispute. */
  disputeReturns: { day: string; amount: number }[];
}
export type ReportMarketplaceSale = Pick<MarketplaceSaleRecord, 'channel' | 'total' | 'status'> & { day: string };
export interface Row { label: string; amount: number; note?: string }

const cents = (amount: number) => Math.round(amount * 100);
const sum = (rows: readonly { amount: number }[]) => rows.reduce((total, row) => total + cents(row.amount), 0) / 100;
const biggestFirst = (rows: Row[]) => rows.filter((row) => cents(row.amount) !== 0).sort((a, b) => b.amount - a.amount);

function group(entries: readonly { key: string; amount: number }[]): Map<string, number> {
  const totals = new Map<string, number>();
  for (const { key, amount } of entries) totals.set(key, (totals.get(key) ?? 0) + cents(amount));
  return new Map([...totals].map(([key, amount]) => [key, amount / 100]));
}

/** Shares `amount` out by weight, to the cent; the largest share takes the rounding. */
export function share(amount: number, weights: readonly number[]): number[] {
  const whole = weights.reduce((total, weight) => total + weight, 0);
  if (weights.length === 0) return [];
  if (!(whole > 0)) return weights.map((_, index) => (index === 0 ? amount : 0));
  const parts = weights.map((weight) => Math.round((cents(amount) * weight) / whole));
  parts[weights.indexOf(Math.max(...weights))] += cents(amount) - parts.reduce((total, part) => total + part, 0);
  return parts.map((part) => part / 100);
}

/** Money that went back to the customer, without its tax. A refund with no date counts on the day of the sale. */
export function moneyBack(sale: ReportSale): { day: string; amount: number }[] {
  const dated = [...sale.refunds, ...sale.disputeReturns];
  const undated = round2(sale.refunded - sale.refunds.reduce((total, refund) => total + refund.amount, 0));
  if (undated > 0.004) dated.push({ day: sale.day, amount: undated });
  // PayPal can give back money that was already refunded; never more than the sale.
  let left = cents(sale.total);
  return dated.map(({ day, amount }) => {
    const part = Math.min(cents(amount), left) / 100;
    left -= cents(part);
    return { day, amount: round2(part - Math.sign(part) * taxInRefund(sale, Math.abs(part))) };
  });
}

const counts = (sale: ReportSale) => !sale.deleted;

// ---- Sales -----------------------------------------------------------------
export const WHERE_LABELS: Record<ReportSale['where'], string> = {
  store: 'In the store',
  website: 'Website and invoices paid online',
  invoice: 'Invoices paid another way',
  hand: 'Recorded by hand',
};
const MARKET = { ebay: 'eBay', etsy: 'Etsy' } as const;

export function methodLabel(method: string): string {
  if (method === 'paypal') return 'PayPal and website card';
  return IN_STORE_PAYMENT_LABELS[method as SalePaymentMethod] ?? 'Not saved';
}

export interface SalesReport {
  total: number;
  count: number;
  refunds: number;
  where: Row[];
  paid: Row[];
  what: Row[];
  /** eBay / Etsy sales that came without a price. */
  withoutPrice: number;
}

/** Rows shown under "What sold" before the rest becomes "Everything else". */
const WHAT_ROWS = 7;

export function salesReport(sales: readonly ReportSale[], market: readonly ReportMarketplaceSale[], period: Pick<ReportPeriod, 'ranges'>): SalesReport {
  const inside = sales.filter((sale) => counts(sale) && inReportPeriod(sale.day, period));
  const outside = market.filter((sale) => sale.status === 'sold' && inReportPeriod(sale.day, period));
  const marketRows = outside.map((sale) => ({ key: MARKET[sale.channel], amount: sale.total ?? 0 }));
  const rows = (entries: { key: string; amount: number }[]) => biggestFirst([...group(entries)].map(([label, amount]) => ({ label, amount })));

  const kinds = rows([
    ...inside.flatMap((sale) => {
      const goods = share(round2(sale.gross - sale.shipping), sale.lines.map((line) => line.amount));
      return [...sale.lines.map((line, index) => ({ key: line.type, amount: goods[index] })),
        { key: 'Shipping customers paid', amount: sale.lines.length > 0 ? sale.shipping : sale.gross }];
    }),
    ...marketRows.map((row) => ({ key: 'eBay and Etsy pieces', amount: row.amount })),
  ]);
  const named = kinds.filter((row) => row.label !== 'Other');
  const shown = named.slice(0, WHAT_ROWS);
  const rest = sum(kinds.filter((row) => !shown.includes(row)));
  return {
    total: sum([...inside.map((sale) => ({ amount: sale.gross })), ...marketRows]),
    count: inside.length + outside.length,
    refunds: sum(sales.filter(counts).flatMap(moneyBack).filter((entry) => inReportPeriod(entry.day, period))),
    where: rows([...inside.map((sale) => ({ key: WHERE_LABELS[sale.where], amount: sale.gross })), ...marketRows]),
    paid: rows([
      ...inside.flatMap((sale) => {
        const parts = share(sale.gross, sale.payments.map((payment) => payment.amount));
        return sale.payments.map((payment, index) => ({ key: methodLabel(payment.method), amount: parts[index] }));
      }),
      ...marketRows.map((row) => ({ key: 'eBay and Etsy', amount: row.amount })),
    ]),
    what: rest > 0 ? [...shown, { label: 'Everything else', amount: rest }] : shown,
    withoutPrice: outside.filter((sale) => sale.total == null).length,
  };
}

/** The period before this one, and the same one a year earlier. Picked months and custom dates get only the year. */
export function comparedWith(period: ReportPeriod): ReportPeriod[] {
  const year = Number(period.key.slice(0, 4));
  const before = /^\d{4}$/.test(period.key) ? null
    : /^\d{4}-\d{2}$/.test(period.key) ? addMonths(period.key, -1)
      : /^\d{4}-Q\d$/.test(period.key) ? quarterOf(addMonths(period.ranges[0].from.slice(0, 7), -3)) : null;
  // Feb 29 has no day a year earlier; the period is then simply not compared.
  const lastYear = period.key.replace(/\d{4}(?=-|$)/g, (found) => (/^20\d\d$/.test(found) ? String(Number(found) - 1) : found));
  return [before, year > 2000 ? lastYear : null]
    .flatMap((key) => { const found = key && key !== period.key ? parseReportPeriod(key) : null; return found ? [found] : []; });
}

// ---- Buying ----------------------------------------------------------------
export interface ReportPurchase {
  number: string;
  day: string;
  status: 'draft' | 'recorded' | 'void';
  total: number;
  payments: { label: string; amount: number }[];
  items: { description: string; quantity: number; amount: number; metal: string | null; grams: number | null }[];
}
export interface BuyingReport {
  spent: number;
  count: number;
  voids: number;
  paid: Row[];
  metals: { label: string; grams: number; amount: number; noWeight: number }[];
}

export function buyingReport(purchases: readonly ReportPurchase[], period: Pick<ReportPeriod, 'ranges'>): BuyingReport {
  const inside = purchases.filter((purchase) => inReportPeriod(purchase.day, period));
  const bought = inside.filter((purchase) => purchase.status === 'recorded');
  const metals = new Map<string, { grams: number; amount: number; noWeight: number }>();
  for (const item of bought.flatMap((purchase) => purchase.items)) {
    const label = item.metal ?? 'No metal picked';
    const row = metals.get(label) ?? { grams: 0, amount: 0, noWeight: 0 };
    metals.set(label, {
      grams: row.grams + Math.round((item.grams ?? 0) * 100),
      amount: row.amount + cents(item.amount),
      noWeight: row.noWeight + (item.grams ? 0 : 1),
    });
  }
  return {
    spent: sum(bought.map((purchase) => ({ amount: purchase.total }))),
    count: bought.length,
    voids: inside.filter((purchase) => purchase.status === 'void').length,
    paid: biggestFirst([...group(bought.flatMap((purchase) => purchase.payments.map(({ label, amount }) => ({ key: label, amount }))))]
      .map(([label, amount]) => ({ label, amount }))),
    metals: [...metals].map(([label, row]) => ({ label, grams: row.grams / 100, amount: row.amount / 100, noWeight: row.noWeight }))
      .sort((a, b) => b.amount - a.amount),
  };
}

// ---- Stock and profit --------------------------------------------------------
export interface StockPiece {
  id: string;
  number: string;
  title: string;
  metal: string;
  quantity: number;
  /** For one. Null = My cost is not typed. */
  cost: number | null;
  /** For one. Null = no price. */
  asking: number | null;
  listed: string;
  forSale: boolean;
}

export function stockReport(pieces: readonly StockPiece[], today: string) {
  const forSale = pieces.filter((piece) => piece.forSale);
  const priced = forSale.filter((piece) => piece.cost != null);
  const ages = [
    { label: 'Under 3 months', days: 91 }, { label: '3 to 6 months', days: 182 },
    { label: '6 to 12 months', days: 365 }, { label: 'Over a year', days: Infinity },
  ].map((age) => ({ label: age.label, days: age.days, pieces: 0, asking: 0 }));
  for (const piece of forSale) {
    const age = ages.find((entry) => piece.listed > (entry.days === Infinity ? '' : addDays(today, -entry.days)))!;
    age.pieces += piece.quantity;
    age.asking += cents((piece.asking ?? 0) * piece.quantity);
  }
  const count = (list: readonly StockPiece[]) => list.reduce((total, piece) => total + piece.quantity, 0);
  return {
    pieces: count(forSale),
    withCost: count(priced),
    cost: sum(priced.map((piece) => ({ amount: piece.cost! * piece.quantity }))),
    asking: sum(forSale.map((piece) => ({ amount: (piece.asking ?? 0) * piece.quantity }))),
    withoutPrice: count(forSale.filter((piece) => piece.asking == null)),
    ages: ages.map(({ label, pieces: number, asking }) => ({ label, pieces: number, asking: asking / 100 })),
  };
}

/** Profit on the pieces whose cost is known, and how many pieces that leaves out. Fully returned sales are not sales. */
export function profitReport(sales: readonly ReportSale[], costs: ReadonlyMap<string, number | null>, period: Pick<ReportPeriod, 'ranges'>) {
  let profit = 0, known = 0, unknown = 0;
  for (const sale of sales) {
    if (!counts(sale) || !inReportPeriod(sale.day, period)) continue;
    const back = moneyBack(sale).reduce((total, entry) => total + entry.amount, 0);
    if (back >= sale.gross - 0.004) continue;
    const goods = share(round2(sale.gross - sale.shipping - back), sale.lines.map((line) => line.amount));
    sale.lines.forEach((line, index) => {
      const cost = line.productId ? costs.get(line.productId) : null;
      if (cost == null) unknown += line.quantity;
      else {
        known += line.quantity;
        profit += cents(goods[index]) - cents(cost * line.quantity);
      }
    });
  }
  return { profit: profit / 100, known, unknown };
}

// ---- Year-end ----------------------------------------------------------------
/** What the owner types on the Year-end tab. */
export const YEAR_END_FIELDS = ['otherSales', 'openingStock', 'otherPurchases', 'closingStock', 'paypalForm', 'zettleForm', 'ebayForm', 'etsyForm'] as const;
export type YearEndField = (typeof YEAR_END_FIELDS)[number];
export type YearEndNumbers = Partial<Record<YearEndField, number>>;

/** "$1,250.50" → 1250.5; blank → null; anything else → undefined. */
export function parseTypedAmount(value: unknown): number | null | undefined {
  if (typeof value !== 'string' || !value.trim()) return null;
  const cleaned = value.replace(/[$,\s]/g, '');
  return /^\d{1,9}(\.\d{1,2})?$/.test(cleaned) ? Number(cleaned) : undefined;
}

export interface SavedStockPiece { id: string; number: string | number | null; title: string; metal: string | null; quantity: number; cost: number | null }

/** The value of a saved list. A cost typed after the list was saved still counts; the pieces never change. */
export function savedStockValue(pieces: readonly SavedStockPiece[], costs: ReadonlyMap<string, number | null>) {
  let value = 0, count = 0, missing = 0;
  for (const piece of pieces) {
    const cost = piece.cost ?? costs.get(piece.id) ?? null;
    count += piece.quantity;
    if (cost == null) missing += piece.quantity;
    else value += cents(cost * piece.quantity);
  }
  return { value: value / 100, count, missing };
}

export interface YearEndReport {
  siteSales: number;
  marketSales: number;
  /** The Refinery and dealers log. */
  outside: number;
  /** Typed: any other sale that is not on the site. Null = not typed, 0 = none. */
  otherSales: number | null;
  refunds: number;
  net: number;
  opening: number | null;
  receipts: number;
  otherPurchases: number;
  closing: number | null;
  /** Null until both stock values are known: a guess here would be a wrong tax bill. */
  goods: number | null;
  postage: number;
  insurance: number;
  /** Null until every typed number it needs is there. */
  left: number | null;
}

export function yearEndReport(input: {
  sales: SalesReport; market: number; outside: number; otherSales: number | null; buying: BuyingReport; opening: number | null; closing: number | null;
  otherPurchases: number; postage: number; insurance: number;
}): YearEndReport {
  const { sales, market, outside, otherSales, buying, opening, closing, otherPurchases, postage, insurance } = input;
  const net = round2(sales.total + outside + (otherSales ?? 0) - sales.refunds);
  const goods = opening == null || closing == null ? null : round2(opening + buying.spent + otherPurchases - closing);
  return {
    siteSales: round2(sales.total - market), marketSales: market, outside, otherSales, refunds: sales.refunds, net,
    opening, receipts: buying.spent, otherPurchases, closing, goods, postage, insurance,
    left: goods == null || otherSales == null ? null : round2(net - goods - postage - insurance),
  };
}

/** What each payment company handled in a period, tax included and before refunds: the way a 1099-K counts. */
export function processedBy(sales: readonly ReportSale[], market: readonly ReportMarketplaceSale[], period: Pick<ReportPeriod, 'ranges'>) {
  const inside = sales.filter((sale) => counts(sale) && inReportPeriod(sale.day, period)).flatMap((sale) => sale.payments);
  const by = (method: string) => sum(inside.filter((payment) => payment.method === method));
  const on = (channel: 'ebay' | 'etsy') =>
    sum(market.filter((sale) => sale.channel === channel && sale.status === 'sold' && inReportPeriod(sale.day, period)).map((sale) => ({ amount: sale.total ?? 0 })));
  return { paypal: by('paypal'), zettle: by('zettle'), ebay: on('ebay'), etsy: on('etsy') };
}

export const CASH_LIMIT = 10_000;

/** Customers who paid more than $10,000 in cash within 12 months, with a payment in this period (IRS Form 8300). */
export function bigCash(sales: readonly ReportSale[], period: Pick<ReportPeriod, 'ranges'>): { amount: number; orders: { id: string; number: string }[] }[] {
  const customers = new Map<string, { day: string; amount: number; id: string; number: string }[]>();
  for (const sale of sales.filter(counts)) {
    const cash = sum(sale.payments.filter((payment) => payment.method === 'cash'));
    if (cash > 0) customers.set(sale.customer, [...(customers.get(sale.customer) ?? []), { day: sale.day, amount: cash, id: sale.id, number: sale.number }]);
  }
  return [...customers.values()].flatMap((payments) => {
    const windows = payments.filter((payment) => inReportPeriod(payment.day, period))
      .map((last) => payments.filter((payment) => payment.day <= last.day && payment.day > addDays(last.day, -365)))
      .map((orders) => ({ amount: sum(orders), orders: orders.map(({ id, number }) => ({ id, number })) }))
      .filter((window) => window.amount > CASH_LIMIT);
    return windows.length > 0 ? [windows.reduce((most, window) => (window.amount > most.amount ? window : most))] : [];
  });
}
