import { describe, expect, it } from 'vitest';
import { outsideSalesReport, readOutsideSale, sameCompany, savedCompanies, type OutsideSale } from '@/lib/outside-sales';
import { parseReportPeriod } from '@/lib/report-periods';
import { yearEndOf } from '@/lib/year-end';

const id = '3f2b8c1e-0a4d-4c55-9b1e-7d2f6a9c0e11';
const today = '2026-12-31';
const body = { id, company: '  Refinery   A ', soldOn: '2026-12-18', amount: '$34,134.06', sheet: null };
const sale = (over: Partial<OutsideSale> = {}): OutsideSale => ({ id, soldOn: '2026-12-18', company: 'A', amount: 100.1, sheet: null, ...over });

describe('refinery and dealer sales', () => {
  it('reads what was typed', () => {
    expect(readOutsideSale(body, today)).toEqual({ sale: { id, company: 'Refinery A', soldOn: '2026-12-18', amount: 34134.06, sheet: null } });
    expect(readOutsideSale({ ...body, sheet: `${id}.pdf` }, today)).toHaveProperty('sale.sheet', `${id}.pdf`);
  });
  it.each([
    ['no company', { company: ' ' }], ['a day to come', { soldOn: '2027-01-01' }], ['a wrong year', { soldOn: '0026-12-18' }], ['no date', { soldOn: '' }],
    ['no amount', { amount: '' }], ['zero', { amount: '0' }], ['less than zero', { amount: '-5' }], ['words', { amount: 'abc' }],
    ['a path outside the folder', { sheet: `../${id}.pdf` }], ['another kind of file', { sheet: `${id}.html` }], ['a made-up id', { id: '1' }],
  ])('refuses %s', (_, over) => {
    expect(readOutsideSale({ ...body, ...over }, today)).toHaveProperty('error');
  });
  it('lists each company once, the most used first', () => {
    const on = (company: string, soldOn: string) => ({ company, soldOn });
    expect(savedCompanies([])).toEqual([]);
    expect(savedCompanies([on('Dealer C', '2026-12-30'), on('refinery a', '2026-10-01'), on('Refinery A', '2026-11-01'), on('Refinery B', '2026-12-31')]))
      .toEqual(['Refinery A', 'Refinery B', 'Dealer C']);
  });
  it('keeps the saved spelling, but lets a saved sale correct its own', () => {
    expect(sameCompany(' REFINERY  a', ['Refinery A'])).toBe('Refinery A');
    expect(sameCompany('Refinery D', ['Refinery A'])).toBe('Refinery D');
    expect(sameCompany('Refinery A', ['refinery a'], 'refinery a')).toBe('Refinery A');
    expect(sameCompany('dealer c', ['Refinery A', 'Dealer C'], 'Refinery A')).toBe('Dealer C');
  });
  it('adds up one period, to the cent', () => {
    const report = outsideSalesReport([sale(), sale({ amount: 200.2 }), sale({ soldOn: '2026-09-30' })], parseReportPeriod('2026-Q4')!);
    expect(report.total).toBe(300.3);
    expect(report.sales).toHaveLength(2);
  });
  it('goes into Year-end, and a blank box then means no others', () => {
    const year = (outside: OutsideSale[] | null, otherSales?: number) => yearEndOf({
      year: 2026, sales: [], market: [], purchases: [], stock: [], labels: { postage: 0, insurance: 0 }, outside,
      saved: { lists: [], numbers: new Map([[2026, { openingStock: 0, closingStock: 0, otherSales }]]) },
    }).report;
    expect(year(null)).toMatchObject({ outside: 0, otherSales: null, left: null });
    expect(year([sale({ soldOn: '2025-12-31' })])).toMatchObject({ outside: 0, otherSales: null, left: null });
    expect(year([sale()])).toMatchObject({ outside: 100.1, otherSales: 0, net: 100.1, left: 100.1 });
    expect(year([sale()], 50)).toMatchObject({ net: 150.1, left: 150.1 });
  });
});
