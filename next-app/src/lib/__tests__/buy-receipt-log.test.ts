import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import {
  BUY_RECEIPT_LOG_COLUMNS,
  BUY_RECEIPT_LOG_FIRST_VIEW,
  buyReceiptLogQuery,
  loadBuyReceiptLogPage,
  parseBuyReceiptLogQuery,
} from '@/lib/buy-receipt-log';
import { buyReceiptMonthChoices, buyReceiptPeriodButtons } from '@/lib/buy-receipt-periods';
import { searchPreviousCustomers } from '@/lib/customer-lookup-server';

type Row = Record<string, unknown> & { id: string };

function like(value: unknown, pattern: string): boolean {
  const source = pattern.split('%').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp(`^${source}$`, 'i').test(String(value ?? ''));
}

/** A table that filters, counts and ranges like PostgREST, with its row cap and its "range not satisfiable". */
function fakeClient(rows: Row[], cap = 1000): SupabaseClient {
  // `customer_id_files` (IDs kept from deleted receipts) is a table of its own: empty here.
  const from = (table: string) => ({
    select: (_columns: string, options: { head?: boolean } = {}) => {
      let found = table === 'customer_id_files' ? [] : [...rows];
      let range: [number, number] = [0, cap - 1];
      const keep = (test: (row: Row) => boolean) => {
        found = found.filter(test);
        return builder;
      };
      const builder = {
        or(filter: string) {
          const parts = filter.split(',').map((part) => /^(\w+)\.(ilike|is|eq)\.(.*)$/.exec(part)!);
          return keep((row) => parts.some(([, column, op, value]) => (
            op === 'ilike' ? like(row[column], value) : op === 'is' ? (row[column] ?? null) === null : row[column] === value
          )));
        },
        ilike: (column: string, pattern: string) => keep((row) => like(row[column], pattern)),
        eq: (column: string, value: unknown) => keep((row) => row[column] === value),
        in: (column: string, values: unknown[]) => keep((row) => values.includes(row[column])),
        is: (column: string, value: unknown) => keep((row) => (row[column] ?? null) === value),
        gte: (column: string, value: string) => keep((row) => String(row[column]) >= value),
        lt: (column: string, value: string) => keep((row) => String(row[column]) < value),
        order(column: string, { ascending = true } = {}) {
          if (column !== 'id') found.sort((a, b) => ((a[column] as string) < (b[column] as string) ? -1 : 1) * (ascending ? 1 : -1));
          return builder;
        },
        range(start: number, end: number) {
          range = [start, end];
          return builder;
        },
        then(resolve: (value: unknown) => unknown) {
          if (options.head) return Promise.resolve({ data: null, count: found.length, error: null }).then(resolve);
          if (range[0] > 0 && range[0] >= found.length) {
            return Promise.resolve({ data: null, count: null, error: { code: 'PGRST103', message: 'Requested range not satisfiable' } }).then(resolve);
          }
          const data = found.slice(range[0], Math.min(range[1] + 1, range[0] + cap));
          return Promise.resolve({ data, count: found.length, error: null }).then(resolve);
        },
      };
      return builder;
    },
  });
  return { from } as unknown as SupabaseClient;
}

const receipts = (count: number): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `r${i + 1}`,
    seq: i + 1,
    receipt_number: `BUY-${String(i + 1).padStart(5, '0')}`,
    status: 'recorded',
    seller_name: i === 0 ? 'Oldest Seller' : `Test Person${i + 1}`,
    seller_phone: `(239) 555-${String(i + 1).padStart(4, '0')}`,
    finderpawn_entered_at: null,
    created_at: new Date(Date.UTC(2026, 11, 6) + i * 60_000).toISOString(),
  }));

describe('Buy Receipts log pages', () => {
  it('reaches every receipt exactly once, the oldest on the last page', async () => {
    const client = fakeClient(receipts(243));
    for (const perPage of [25, 50, 100]) {
      const seen: string[] = [];
      for (let page = 1; page <= Math.ceil(243 / perPage); page += 1) {
        const result = await loadBuyReceiptLogPage(client, { ...BUY_RECEIPT_LOG_FIRST_VIEW, page, perPage });
        expect(result).toMatchObject({ total: 243, page, perPage });
        seen.push(...result.receipts.map((row) => row.id));
      }
      expect(seen).toHaveLength(243);
      expect(new Set(seen).size).toBe(243);
      expect(seen[0]).toBe('r243');
      expect(seen.at(-1)).toBe('r1');
    }
  });

  it('searches and filters all receipts, not the page, and counts every match', async () => {
    const rows = receipts(243);
    rows[0].created_at = '2026-10-01T15:00:00.000Z';
    rows[1].finderpawn_entered_at = '2026-12-07T15:00:00.000Z';
    const client = fakeClient(rows);
    const found = await loadBuyReceiptLogPage(client, { ...BUY_RECEIPT_LOG_FIRST_VIEW, q: 'oldest' });
    expect(found.receipts.map((row) => row.id)).toEqual(['r1']);
    expect(found.total).toBe(1);
    // Before Dec 5 and already entered are both left out.
    expect((await loadBuyReceiptLogPage(client, { ...BUY_RECEIPT_LOG_FIRST_VIEW, notEntered: true })).total).toBe(241);
    // A dealer has no sheriff's ticket; an ordinary company still does (2026-12-31).
    const business = receipts(3).map((row, i) => ({ ...row, seller_business_kind: [null, 'dealer', 'other'][i] }));
    expect((await loadBuyReceiptLogPage(fakeClient(business), { ...BUY_RECEIPT_LOG_FIRST_VIEW, notEntered: true })).total).toBe(2);
  });

  it('gives the last page when the one asked for no longer exists', async () => {
    const result = await loadBuyReceiptLogPage(fakeClient(receipts(50)), { ...BUY_RECEIPT_LOG_FIRST_VIEW, page: 3 });
    expect(result).toMatchObject({ page: 2, total: 50 });
    expect(result.receipts).toHaveLength(25);
    const empty = await loadBuyReceiptLogPage(fakeClient([]), { ...BUY_RECEIPT_LOG_FIRST_VIEW, page: 3 });
    expect(empty).toMatchObject({ page: 1, total: 0, receipts: [] });
  });

  it('never asks for an ID number or an address for the list', () => {
    expect(BUY_RECEIPT_LOG_COLUMNS).not.toMatch(/seller_id_number|seller_id_last4|seller_dob|seller_street|draft_form/);
  });

  it('round-trips the view and refuses odd values', () => {
    const view = { q: 'maria lopez', notEntered: true, period: '2026-11', page: 4, perPage: 50 };
    expect(parseBuyReceiptLogQuery(new URLSearchParams(buyReceiptLogQuery(view)))).toEqual(view);
    expect(parseBuyReceiptLogQuery(new URLSearchParams('page=-2&perPage=9999&q=a,b)&period=2026-13'))).toEqual({ q: 'a b', notEntered: false, period: 'all', page: 1, perPage: 25 });
  });
});

describe('Total spent and periods (2026-12-22)', () => {
  const now = new Date('2026-12-22T17:00:00.000Z');
  const row = (id: number, created_at: string, total: number, extra: Record<string, unknown> = {}): Row => ({
    id: `r${id}`, seq: id, status: 'recorded', seller_name: 'Test Person', finderpawn_entered_at: null, created_at, total, payments: [{ method: 'cash', reference: null, amount: total }], ...extra,
  });
  const load = (rows: Row[], view: Partial<typeof BUY_RECEIPT_LOG_FIRST_VIEW>, cap?: number) =>
    loadBuyReceiptLogPage(fakeClient(rows, cap), { ...BUY_RECEIPT_LOG_FIRST_VIEW, ...view }, now);

  it('adds up every match on every page, to the cent, even under a low row cap', async () => {
    const rows = receipts(2403).map((item) => ({ ...item, total: 0.1, payments: [] }));
    for (const cap of [1000, 300]) {
      const { summary, receipts: shown } = await load(rows, { page: 2 }, cap);
      expect(shown).toHaveLength(25);
      expect(summary).toMatchObject({ spent: 240.3, counted: 2403 });
    }
  });

  it('leaves void receipts and drafts out, and says how much was trade-in credit', async () => {
    const at = '2026-12-10T15:00:00.000Z';
    const rows = [
      row(1, at, 100),
      row(2, at, 250.5, { payments: [{ method: 'trade_credit', reference: 'X', amount: 200.5 }, { method: 'cash', reference: null, amount: 50 }] }),
      row(3, at, 999, { status: 'void' }),
      row(4, at, 999, { status: 'draft', payments: [] }),
    ];
    const result = await load(rows, {});
    expect(result.total).toBe(4);
    expect(result.summary).toEqual({ spent: 350.5, counted: 2, voids: 1, drafts: 1, tradeCredit: 200.5, periodLabel: 'All time' });
  });

  it('cuts months at midnight in Naples, not in UTC', async () => {
    const rows = [
      row(1, '2026-11-01T03:59:59.000Z', 1), // Oct 31, 11:59 PM (summer time)
      row(2, '2026-11-01T04:00:00.000Z', 10), // Nov 1, midnight (summer time)
      row(3, '2026-12-01T04:59:59.000Z', 100), // Nov 30, 11:59 PM (winter time)
      row(4, '2026-12-01T05:00:00.000Z', 1000), // Dec 1, midnight
    ];
    expect((await load(rows, { period: '2026-10' })).summary).toMatchObject({ spent: 1, periodLabel: 'October 2026' });
    expect((await load(rows, { period: '2026-11' })).summary).toMatchObject({ spent: 110, periodLabel: 'November 2026' });
    expect((await load(rows, { period: '2026-12' })).summary.spent).toBe(1000);
    expect((await load(rows, { period: '2026' })).summary).toMatchObject({ spent: 1111, periodLabel: 'All of 2026' });
    expect((await load(rows, { period: '2027' })).summary).toMatchObject({ spent: 0, counted: 0 });
  });

  it('counts 30 days including today, and works together with the other filters', async () => {
    const rows = [
      row(1, '2026-11-23T04:59:59.000Z', 1), // Nov 22
      row(2, '2026-11-23T05:00:00.000Z', 10), // Nov 23
      row(3, '2026-12-22T16:00:00.000Z', 100, { seller_name: 'Maria' }),
    ];
    expect((await load(rows, { period: 'd30' })).summary).toMatchObject({ spent: 110, periodLabel: 'Last 30 days · Nov 23 – Dec 22' });
    expect((await load(rows, { period: 'd30', q: 'maria' })).summary.spent).toBe(100);
    expect((await load(rows, { period: '2026-11', notEntered: true })).total).toBe(0);
  });

  it('offers the right buttons and months across a new year', () => {
    expect(buyReceiptPeriodButtons('2027-01-03').map((button) => button.period)).toEqual(['all', 'd30', '2027-01', '2026-12']);
    expect(buyReceiptMonthChoices('2026-10-30', '2027-01-03')).toEqual({ months: ['2027-01', '2026-12', '2026-11', '2026-10'], years: ['2027', '2026'] });
    expect(buyReceiptMonthChoices(null, '2027-01-03')).toEqual({ months: ['2027-01'], years: ['2027'] });
  });
});

describe('Previous customer picker', () => {
  it('finds a seller whose only receipt is older than 1,204 other matches, even under a low row cap', async () => {
    const rows = receipts(1205).map((row, i) => ({
      ...row,
      seller_name: i === 0 ? 'Zed Test' : 'Busy Test',
      seller_phone: i === 0 ? '(239) 555-9999' : '(239) 555-0000',
    }));
    for (const cap of [1000, 300]) {
      const people = await searchPreviousCustomers({ admin: fakeClient(rows, cap), service: fakeClient([]) }, 'test');
      expect(people.map((person) => person.first)).toEqual(['Busy', 'Zed']);
      expect(people[0].visits).toHaveLength(1204);
    }
  });
});
