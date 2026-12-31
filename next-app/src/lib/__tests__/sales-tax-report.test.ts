import { describe, expect, it } from 'vitest';
import { parseReportPeriod } from '@/lib/report-periods';
import { filingDates, filingPeriods, salesTaxReport, splitSale, taxChecks, type TaxSale } from '@/lib/sales-tax-report';

const sale = (over: Partial<TaxSale> = {}): TaxSale => {
  const gross = over.gross ?? 100;
  const tax = over.tax ?? 6;
  return {
    id: over.number ?? 'a', number: 'a', day: '2026-12-10', dayKnown: true, gross, tax, total: gross + tax, shipped: false,
    state: null, city: null, zip: null, certificate: false, certificateCopy: true, bullion: 0, tradeNoTax: 0,
    deleted: false, cancelled: false, refunds: [], refunded: 0, disputeLost: false, ...over,
  };
};
const q4 = parseReportPeriod('2026-Q4')!;
const titles = (sales: TaxSale[]) => taxChecks(sales, q4).map((check) => check.title);

describe('report periods', () => {
  it('reads every kind, with the last day included', () => {
    expect(q4).toEqual({ key: '2026-Q4', label: 'October to December 2026', ranges: [{ from: '2026-10-01', to: '2026-12-31' }] });
    expect(parseReportPeriod('2028-02')!.ranges).toEqual([{ from: '2028-02-01', to: '2028-02-29' }]);
    expect(parseReportPeriod('2026-12,2026-10,2026-12')!.key).toBe('2026-10,2026-12');
    expect(parseReportPeriod('2026-10-05_2026-11-09')!.label).toBe('Oct 5, 2026 to Nov 9, 2026');
  });
  it('refuses what is not a period', () => {
    for (const bad of [null, '', 'all', '2026-13', '2026-Q5', '2026-11-09_2026-10-05', '2026-02-31_2026-03-01', '2026-10,x', '2026-10-01_2026-10-02_x']) {
      expect(parseReportPeriod(bad)).toBeNull();
    }
  });
});

describe('Florida return dates', () => {
  it('is quarterly from October 2026', () => {
    expect(filingPeriods('2026-12-31').map((period) => period.key)).toEqual(['2026-Q4']);
    expect(filingPeriods('2027-04-01').map((period) => period.key)).toEqual(['2026-Q4', '2027-Q1', '2027-Q2']);
  });
  it('is the 20th, moved off weekends and holidays, paid the business day before', () => {
    expect(filingDates(q4)).toEqual({ lastDay: '2027-01-20', payBy: '2027-01-19' });
    // Feb 20, 2027 is a Saturday.
    expect(filingDates(parseReportPeriod('2027-01')!)).toEqual({ lastDay: '2027-02-22', payBy: '2027-02-19' });
    // Jan 20, 2031 is Martin Luther King Jr. Day, a Monday.
    expect(filingDates(parseReportPeriod('2030-Q4')!)).toEqual({ lastDay: '2031-01-21', payBy: '2031-01-17' });
  });
});

describe('what a sale adds to the return', () => {
  it('names why a sale had no tax', () => {
    expect(splitSale(sale({ tax: 0, shipped: true, state: 'NY' })).exempt).toEqual({ 'out-of-state': 100 });
    expect(splitSale(sale({ tax: 0, certificate: true, shipped: true, state: 'FL' })).exempt).toEqual({ certificate: 100 });
    expect(splitSale(sale({ tax: 0, bullion: 100 })).exempt).toEqual({ bullion: 100 });
    // Picked up in the store by someone who lives elsewhere is still a Florida sale.
    expect(splitSale(sale({ tax: 0, state: 'MI' })).exempt).toEqual({ unknown: 100 });
  });
  it('splits a sale that is partly taxed', () => {
    expect(splitSale(sale({ gross: 1000, tax: 24, bullion: 400, tradeNoTax: 200 }))).toEqual({ taxable: 400, exempt: { bullion: 400, 'trade-in': 200 }, mismatch: false });
  });
  it('sees tax that is not 6%, but not a one-cent rounding', () => {
    expect(splitSale(sale({ tax: 6.01 })).mismatch).toBe(false);
    expect(splitSale(sale({ tax: 5 })).mismatch).toBe(true);
  });
});

describe('the return', () => {
  it('adds refinery and dealer sales to gross and exempt, and never changes the tax', () => {
    const mine = [sale({ gross: 1000, tax: 60 })];
    const log = [{ soldOn: '2026-10-01', amount: 34134.06 }, { soldOn: '2026-12-31', amount: 0.1 }, { soldOn: '2027-01-01', amount: 999 }];
    const before = salesTaxReport(mine, q4, true, []);
    const after = salesTaxReport(mine, q4, true, log);
    expect(after).toMatchObject({ sales: 3, gross: 35134.16, exempt: 34134.16, taxable: 1000 });
    expect(after.reasons).toContainEqual({ reason: 'outside', amount: 34134.16, orders: 2 });
    for (const key of ['taxable', 'collected', 'deduction', 'allowance', 'send'] as const) expect(after[key]).toBe(before[key]);
  });
  it('adds up, and takes the allowance only when on time', () => {
    const sales = [sale({ gross: 19000, tax: 1140 }), sale({ gross: 500, tax: 0, shipped: true, state: 'CA' }), sale({ day: '2027-01-01' })];
    expect(salesTaxReport(sales, q4, true, [])).toMatchObject({ sales: 2, gross: 19500, exempt: 500, taxable: 19000, collected: 1140, allowance: 28.5, send: 1111.5 });
    expect(salesTaxReport(sales, q4, false, [])).toMatchObject({ allowance: 0, send: 1140 });
  });
  it('caps the allowance at $30', () => {
    expect(salesTaxReport([sale({ gross: 50000, tax: 3000 })], q4, true, [])).toMatchObject({ allowance: 30, send: 2970 });
  });
  it('takes a refund off in the period it was given back, with its share of the tax', () => {
    const sales = [sale({ day: '2026-09-30', refunds: [{ day: '2026-10-02', amount: 53 }], refunded: 53 }), sale()];
    expect(salesTaxReport(sales, q4, false, [])).toMatchObject({ gross: 100, collected: 6, deduction: 3, send: 3 });
  });
  it('never goes below zero, and never counts the Recycle Bin', () => {
    const refunded = sale({ day: '2026-09-30', refunds: [{ day: '2026-10-02', amount: 106 }], refunded: 106 });
    expect(salesTaxReport([refunded], q4, true, [])).toMatchObject({ refundedTax: 6, deduction: 0, send: 0 });
    expect(salesTaxReport([sale({ deleted: true })], q4, true, [])).toMatchObject({ sales: 0, gross: 0, send: 0 });
  });
  it('adds many small taxes to the cent', () => {
    expect(salesTaxReport(Array.from({ length: 300 }, () => sale({ gross: 1.67, tax: 0.1 })), q4, false, [])).toMatchObject({ gross: 501, collected: 30 });
  });
});

describe('needs a look', () => {
  it('is quiet for clean sales', () => {
    expect(titles([sale(), sale({ tax: 0, certificate: true }), sale({ shipped: true, state: 'FL', zip: '34109' })])).toEqual([]);
  });
  it('finds each problem', () => {
    expect(titles([sale({ tax: 0 })])).toEqual(['No tax was charged and no reason is saved']);
    expect(titles([sale({ shipped: true, state: 'FL', zip: '34134' })])).toEqual(['County tax was not charged']);
    expect(titles([sale({ tax: 0, certificate: true, certificateCopy: false })])).toEqual(['Tax-exempt sale with no certificate copy']);
    expect(titles([sale({ day: '2026-09-01', refunded: 50 })])).toEqual(['Refund with no date']);
    expect(titles([sale({ disputeLost: true })])).toEqual(['PayPal gave the money back after a dispute']);
    expect(titles([sale({ cancelled: true })])).toEqual(['Cancelled, but still marked paid']);
    expect(titles([sale({ dayKnown: false })])).toEqual(['No paid date is saved']);
    expect(titles([sale({ deleted: true })])).toEqual(['Paid sale in the Recycle Bin']);
    expect(titles([sale({ deleted: true, refunded: 106 })])).toEqual([]);
  });
});
