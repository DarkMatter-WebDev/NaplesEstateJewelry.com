import { describe, expect, it } from 'vitest';
import {
  bigCash, buyingReport, comparedWith, moneyBack, parseTypedAmount, processedBy, profitReport, salesReport, savedStockValue, share, stockReport, yearEndReport,
  type ReportPurchase, type ReportSale, type StockPiece,
} from '@/lib/business-report';
import { csvText } from '@/lib/csv';
import { parseReportPeriod } from '@/lib/report-periods';

const dec = parseReportPeriod('2026-12')!;
const year = parseReportPeriod('2026')!;
const sale = (over: Partial<ReportSale> = {}): ReportSale => {
  const gross = over.gross ?? 100;
  const tax = over.tax ?? 0;
  return {
    id: 'a', number: 'a', day: '2026-12-10', dayKnown: true, gross, tax, total: gross + tax, shipped: false, state: null, city: null, zip: null,
    certificate: false, certificateCopy: true, bullion: 0, tradeNoTax: 0, deleted: false, cancelled: false, refunds: [], refunded: 0, disputeLost: false,
    where: 'store', payments: [{ method: 'cash', amount: gross + tax }], shipping: 0, customer: 'c', disputeReturns: [],
    lines: [{ title: 'Ring', amount: gross - (over.shipping ?? 0), quantity: 1, productId: 'p', type: 'Ring' }], ...over,
  };
};
const add = (rows: { amount: number }[]) => Math.round(rows.reduce((total, row) => total + row.amount, 0) * 100) / 100;

describe('sales', () => {
  it('shares to the cent, whatever the weights', () => {
    expect(add(share(100, [1, 1, 1]).map((amount) => ({ amount })))).toBe(100);
    expect(share(5, [0, 0])).toEqual([5, 0]);
    expect(share(5, [])).toEqual([]);
  });
  it('gives the same total in every list: where, how paid and what', () => {
    const report = salesReport([
      sale({ gross: 1500, tax: 90, payments: [{ method: 'zelle', amount: 1000 }, { method: 'venmo', amount: 590 }],
        lines: [{ title: '', amount: 800, quantity: 1, productId: null, type: 'Ring' }, { title: '', amount: 780, quantity: 1, productId: null, type: 'Charm' }] }),
      sale({ gross: 159, shipping: 59, where: 'website', payments: [{ method: 'paypal', amount: 159 }] }),
      sale({ deleted: true }), sale({ day: '2026-11-30' }),
    ], [{ channel: 'ebay', total: 564, status: 'sold', day: '2026-12-20' }, { channel: 'etsy', total: 50, status: 'refunded', day: '2026-12-20' }], dec);
    expect(report).toMatchObject({ total: 2223, count: 3, refunds: 0 });
    for (const list of [report.where, report.paid, report.what]) expect(add(list)).toBe(2223);
    expect(report.paid.find((row) => row.label === 'Zelle')!.amount).toBe(943.4);
  });
  it('takes a refund off without its tax, and a lost dispute once', () => {
    expect(moneyBack(sale({ tax: 6, refunds: [{ day: '2026-12-12', amount: 53 }], refunded: 53 }))).toEqual([{ day: '2026-12-12', amount: 50 }]);
    expect(add(moneyBack(sale({ refunds: [{ day: '2026-12-12', amount: 100 }], refunded: 100, disputeReturns: [{ day: '2026-12-13', amount: 100 }] })))).toBe(100);
    expect(moneyBack(sale({ refunded: 40 }))).toEqual([{ day: '2026-12-10', amount: 40 }]);
  });
  it('picks what to compare with', () => {
    const keys = (key: string) => comparedWith(parseReportPeriod(key)!).map((period) => period.key);
    expect(keys('2026-12')).toEqual(['2026-11', '2025-12']);
    expect(keys('2026-Q1')).toEqual(['2025-Q4', '2025-Q1']);
    expect(keys('2026')).toEqual(['2025']);
    expect(keys('2026-10,2026-12')).toEqual(['2025-10,2025-12']);
    expect(keys('2026-10-05_2026-11-09')).toEqual(['2025-10-05_2025-11-09']);
  });
});

describe('buying', () => {
  it('leaves out voids and drafts, and says what has no weight', () => {
    const buy = (over: Partial<ReportPurchase>): ReportPurchase => ({ number: 'BUY', day: '2026-12-05', status: 'recorded', total: 100, payments: [{ label: 'Cash', amount: 100 }],
      items: [{ description: 'x', quantity: 1, amount: 60, metal: 'Gold', grams: 2.5 }, { description: 'y', quantity: 1, amount: 40, metal: 'Gold', grams: null }], ...over });
    expect(buyingReport([buy({}), buy({ status: 'void' }), buy({ status: 'draft' }), buy({ day: '2027-01-01' })], dec)).toEqual({
      spent: 100, count: 1, voids: 1, paid: [{ label: 'Cash', amount: 100 }], metals: [{ label: 'Gold', grams: 2.5, amount: 100, noWeight: 1 }],
    });
  });
});

describe('stock and profit', () => {
  const piece = (over: Partial<StockPiece>): StockPiece => ({ id: 'p', number: '1', title: 'x', metal: 'Gold', quantity: 1, cost: null, asking: 50, listed: '2026-12-01', forSale: true, ...over });
  it('counts multiples, and every piece in one age row', () => {
    const report = stockReport([piece({ quantity: 3, cost: 10 }), piece({ listed: '2026-07-19' }), piece({ listed: '2024-01-01', asking: null }), piece({ forSale: false })], '2026-12-31');
    expect(report).toMatchObject({ pieces: 5, withCost: 3, cost: 30, asking: 200, withoutPrice: 1 });
    expect(report.ages.map((age) => age.pieces)).toEqual([3, 1, 0, 1]);
  });
  it('gives profit only where the cost is known', () => {
    const costs = new Map<string, number | null>([['p', 30], ['q', null]]);
    const other = sale({ lines: [{ title: '', amount: 100, quantity: 1, productId: 'q', type: 'Ring' }] });
    expect(profitReport([sale(), other, sale({ refunded: 100 }), sale({ gross: 120, shipping: 20 })], costs, dec)).toEqual({ profit: 140, known: 2, unknown: 1 });
  });
  it('uses a cost typed after the list was saved', () => {
    const saved = { number: 1, title: 'x', metal: 'Gold' };
    expect(savedStockValue([{ ...saved, id: 'p', quantity: 2, cost: 5 }, { ...saved, id: 'q', quantity: 1, cost: null }, { ...saved, id: 'r', quantity: 1, cost: null }], new Map([['p', 99], ['q', 7]])))
      .toEqual({ value: 17, count: 4, missing: 1 });
  });
});

describe('year-end', () => {
  const sales = salesReport([sale({ gross: 1000 })], [], year);
  const buying = buyingReport([], year);
  it('never guesses the cost of goods', () => {
    const base = { sales, market: 0, outside: 0, otherSales: 500, buying, otherPurchases: 300, postage: 10, insurance: 5 };
    expect(yearEndReport({ ...base, opening: 200, closing: null })).toMatchObject({ net: 1500, goods: null, left: null });
    expect(yearEndReport({ ...base, opening: 200, closing: 100 })).toMatchObject({ goods: 400, left: 1085 });
    expect(yearEndReport({ ...base, otherSales: null, opening: 200, closing: 100 })).toMatchObject({ net: 1000, goods: 400, left: null });
  });
  it('counts what a payment company handled, tax included', () => {
    expect(processedBy([sale({ tax: 6, payments: [{ method: 'zettle', amount: 56 }, { method: 'cash', amount: 50 }] })], [], year)).toEqual({ paypal: 0, zettle: 56, ebay: 0, etsy: 0 });
  });
  it('finds over $10,000 in cash from one customer within 12 months', () => {
    const cash = (day: string, gross: number, customer = 'c') => sale({ day, gross, customer, number: day });
    expect(bigCash([cash('2026-12-01', 10000), cash('2026-12-02', 9000, 'd')], year)).toEqual([]);
    expect(bigCash([cash('2025-12-20', 6000), cash('2026-06-01', 5000)], year)).toEqual([{ amount: 11000, orders: [{ id: 'a', number: '2025-12-20' }, { id: 'a', number: '2026-06-01' }] }]);
    expect(bigCash([cash('2025-01-01', 6000), cash('2026-06-01', 5000)], year)).toEqual([]);
  });
  it('reads a typed amount', () => {
    expect(['$1,250.50', '', '0', 'abc', '-5', '1.234'].map(parseTypedAmount)).toEqual([1250.5, null, 0, undefined, undefined, undefined]);
  });
});

it('keeps a spreadsheet cell from running as a formula', () => {
  expect(csvText([['=1+1', '-5.00', 3, 'a "b"', null]])).toBe('\uFEFF"\'=1+1","-5.00","3.00","a ""b""",""\r\n');
});
