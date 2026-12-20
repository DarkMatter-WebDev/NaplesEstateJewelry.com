import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import {
  BUY_RECEIPT_LOG_COLUMNS,
  BUY_RECEIPT_LOG_FIRST_VIEW,
  buyReceiptLogQuery,
  loadBuyReceiptLogPage,
  parseBuyReceiptLogQuery,
} from '@/lib/buy-receipt-log';
import { searchPreviousCustomers } from '@/lib/customer-lookup-server';

type Row = Record<string, unknown> & { id: string };

function like(value: unknown, pattern: string): boolean {
  const source = pattern.split('%').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp(`^${source}$`, 'i').test(String(value ?? ''));
}

/** A table that filters, counts and ranges like PostgREST, with its row cap and its "range not satisfiable". */
function fakeClient(rows: Row[], cap = 1000): SupabaseClient {
  const from = () => ({
    select: (_columns: string, options: { head?: boolean } = {}) => {
      let found = [...rows];
      let range: [number, number] = [0, cap - 1];
      const keep = (test: (row: Row) => boolean) => {
        found = found.filter(test);
        return builder;
      };
      const builder = {
        or(filter: string) {
          const parts = filter.split(',').map((part) => part.split('.ilike.'));
          return keep((row) => parts.some(([column, pattern]) => like(row[column], pattern)));
        },
        ilike: (column: string, pattern: string) => keep((row) => like(row[column], pattern)),
        eq: (column: string, value: unknown) => keep((row) => row[column] === value),
        is: (column: string, value: unknown) => keep((row) => (row[column] ?? null) === value),
        gte: (column: string, value: string) => keep((row) => String(row[column]) >= value),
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
    const view = { q: 'maria lopez', notEntered: true, page: 4, perPage: 50 };
    expect(parseBuyReceiptLogQuery(new URLSearchParams(buyReceiptLogQuery(view)))).toEqual(view);
    expect(parseBuyReceiptLogQuery(new URLSearchParams('page=-2&perPage=9999&q=a,b)'))).toEqual({ q: 'a b', notEntered: false, page: 1, perPage: 25 });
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
