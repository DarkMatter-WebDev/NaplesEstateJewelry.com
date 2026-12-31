import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: () => {} }) }));

import Notifications from '@/components/admin/reports/Notifications';
import { checkNotices, isNoticeKey, splitNotices } from '@/lib/report-notices';
import { parseReportPeriod } from '@/lib/report-periods';
import { taxChecks, type TaxSale } from '@/lib/sales-tax-report';

// Reports → Notifications, cleared one by one (owner, 2026-12-31, mockup 1).
const sale = (over: Partial<TaxSale> = {}): TaxSale => ({
  id: 'o1', number: 'NEJ-1', day: '2026-10-20', dayKnown: false, gross: 3180, tax: 190.8, total: 3370.8, shipped: false,
  state: null, city: null, zip: null, certificate: false, certificateCopy: true, bullion: 0, tradeNoTax: 0,
  deleted: false, cancelled: false, refunds: [], refunded: 0, disputeLost: false, ...over,
});
const notices = (sales: TaxSale[], period = '2026-Q4') => checkNotices(taxChecks(sales, parseReportPeriod(period)!), '/admin');
const clear = (key: string) => ({ key, cleared_at: '2026-12-31T20:00:00Z' });

describe('notifications', () => {
  it('two orders with the same problem are cleared on their own', () => {
    const [first, second] = notices([sale(), sale({ id: 'o2', number: 'NEJ-2' })]);
    expect(first).toMatchObject({ title: 'No paid date is saved', link: { href: '/admin/orders/o1', text: 'NEJ-1', note: '$3,180.00' } });
    const lists = splitNotices([first, second], [clear(first.key)]);
    expect(lists.open).toEqual([second]);
    expect(lists.cleared).toMatchObject([{ key: first.key, clearedAt: '2026-12-31T20:00:00Z' }]);
  });

  it('one order with two problems gives two different keys', () => {
    const keys = notices([sale({ cancelled: true })]).map((notice) => notice.key);
    expect(new Set(keys).size).toBe(2);
    expect(keys.every(isNoticeKey)).toBe(true);
  });

  it('stays cleared for any dates, and comes back when the amounts change', () => {
    const [before] = notices([sale()]);
    expect(notices([sale()], '2026-10')[0].key).toBe(before.key);
    expect(splitNotices(notices([sale({ gross: 3000, tax: 180 })]), [clear(before.key)]).open).toHaveLength(1);
    expect(splitNotices(notices([sale({ refunded: 50 })]), [clear(before.key)]).open.length).toBeGreaterThan(0);
  });

  it('refuses keys the page never makes', () => {
    for (const bad of [null, 5, '', 'x', 'No Slug:1', 'a:', `a:${'b'.repeat(400)}`]) expect(isNoticeKey(bad)).toBe(false);
  });

  it('draws the count, the Clear buttons and the Cleared list; no buttons before the SQL', () => {
    const [first, second] = notices([sale(), sale({ id: 'o2', number: 'NEJ-2' })]);
    const html = renderToStaticMarkup(createElement(Notifications, { notices: [first, second], cleared: [clear(first.key)] }));
    expect(html).toContain('Cleared (1)');
    expect(html).toContain('Clear: No paid date is saved, NEJ-2');
    expect(html).not.toContain('NEJ-1');
    const waiting = renderToStaticMarkup(createElement(Notifications, { notices: [first], cleared: null }));
    expect(waiting).toContain('report-notices-2026-12.sql');
    expect(waiting).not.toContain('<button');
  });

  it('Mark Paid saves the day, but never replaces one', () => {
    const panel = readFileSync('src/components/admin/OrderDetailPanel.tsx', 'utf8');
    expect(panel.match(/paid_at:.*/g)).toEqual([expect.stringContaining(".eq('id', order.id).is('paid_at', null)")]);
  });
});
