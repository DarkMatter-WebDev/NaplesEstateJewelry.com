import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildDeliveryUpdateEmailContent } from '@/lib/order-fulfillment-email';
import { dayKeyDifference } from '@/lib/shipment-tracking';

// "Delivery date updated" (owner, 2026-12-13, mockup 1: "1. Keep it. The rest
// of the answers are ok. Go"): after the expected-date email, when the carrier
// moves the day — earlier or later — the customer gets the new day with the
// previous one struck through. At most 2 per order.

const ORDER = {
  order_number: 'NEJ-20261212-CITNC',
  customer_name: 'James',
  shipping_carrier: 'USPS Priority Express',
  tracking_number: '9471211106151895314960',
};

const root = join(__dirname, '..', '..', '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

describe('days between two carrier days', () => {
  it('counts whole days either way, no time zone involved', () => {
    expect(dayKeyDifference('2026-12-16', '2026-12-17')).toBe(1);
    expect(dayKeyDifference('2026-12-15', '2026-12-14')).toBe(-1);
    expect(dayKeyDifference('2026-12-30', '2027-01-02')).toBe(3);
    expect(dayKeyDifference('2026-12-16', '2026-12-16')).toBe(0);
    expect(dayKeyDifference('nope', '2026-12-16')).toBeNull();
    expect(dayKeyDifference('2026-12-16', null)).toBeNull();
  });
});

describe('date-updated email (mockup 1)', () => {
  const later = buildDeliveryUpdateEmailContent(ORDER, 'date_updated', {
    when: { date: 'Sat, Dec 12', time: '10:55 PM' },
    place: 'Tampa, FL 33630',
    where: null,
    message: 'Arrived at USPS Regional Facility',
    expectedDate: '2026-12-17',
    previousExpectedDate: '2026-12-16',
  });

  it('subject, title and lead name the NEW day', () => {
    expect(later.subject).toBe('Your order NEJ-20261212-CITNC is now expected Thursday, December 17');
    expect(later.html).toContain('Your Delivery Date Has Changed');
    expect(later.html).toContain('Order NEJ-20261212-CITNC - In Transit');
    expect(later.html).toContain('USPS Priority Express has updated the expected delivery date for your package. It is now expected on:');
    expect(later.html).toContain('New expected delivery');
    expect(later.html).toContain('Thursday, <span style="white-space:nowrap;">December 17</span>');
  });

  it('keeps the previous day, struck through, with the direction (decision 1: keep it)', () => {
    expect(later.html).toContain('Previously <span style="text-decoration:line-through;white-space:nowrap;">Wednesday, December 16</span> &middot; one day later');
    expect(later.text).toContain('Previously Wednesday, December 16 (one day later)');
    expect(later.html).toContain('USPS Priority Express’s estimate — it can shift by a day');
  });

  it('is the expected-date email otherwise: progress, scan, signature, Track button, closing line', () => {
    expect(later.html).toContain('Arrived at USPS Regional Facility');
    expect(later.html).toContain('Tampa, FL 33630');
    expect(later.html).toContain('Someone will need to be there to sign for it.');
    expect(later.html).toContain('Track Your Package');
    expect(later.html).toContain('We’ll email you again the morning it’s out for delivery.');
    expect(later.html).toContain('9471 2111 0615 1895 3149 60');
  });

  it('earlier dates send too (decision 3), with "earlier" and the plain count past two', () => {
    const earlier = buildDeliveryUpdateEmailContent(
      { ...ORDER, customer_name: 'Larry', shipping_carrier: 'UPS', tracking_number: '1Z23H15VA614416229' },
      'date_updated',
      { when: null, place: null, where: null, expectedDate: '2026-12-14', previousExpectedDate: '2026-12-15' },
    );
    expect(earlier.subject).toBe('Your order NEJ-20261212-CITNC is now expected Monday, December 14');
    expect(earlier.html).toContain('Tuesday, December 15</span> &middot; one day earlier');
    expect(earlier.html).toContain('UPS’s estimate — it can shift by a day');

    const three = buildDeliveryUpdateEmailContent(ORDER, 'date_updated', { when: null, place: null, where: null, expectedDate: '2026-12-19', previousExpectedDate: '2026-12-16' });
    expect(three.html).toContain('&middot; 3 days later');
    const two = buildDeliveryUpdateEmailContent(ORDER, 'date_updated', { when: null, place: null, where: null, expectedDate: '2026-12-14', previousExpectedDate: '2026-12-16' });
    expect(two.html).toContain('&middot; two days earlier');
  });

  it('Spanish order: the whole email in Spanish, the scan’s own words left as the carrier wrote them', () => {
    const es = buildDeliveryUpdateEmailContent(ORDER, 'date_updated', {
      when: { date: 'Sat, Dec 12', time: '10:55 PM' },
      place: 'Tampa, FL 33630',
      where: null,
      message: 'Arrived at USPS Regional Facility',
      expectedDate: '2026-12-17',
      previousExpectedDate: '2026-12-16',
    }, 'es');
    expect(es.subject).toBe('Su pedido NEJ-20261212-CITNC ahora llegará el jueves, 17 de diciembre');
    expect(es.html).toContain('Cambió la fecha de entrega');
    expect(es.html).toContain('actualizó la fecha estimada de entrega de su paquete. Ahora se espera el:');
    expect(es.html).toContain('Nueva entrega estimada');
    expect(es.html).toContain('Antes: <span style="text-decoration:line-through;white-space:nowrap;">miércoles, 16 de diciembre</span> &middot; un día después');
    expect(es.html).toContain('Estimación de USPS Priority Express: puede variar un día');
    expect(es.html).toContain('Arrived at USPS Regional Facility');
    expect(es.html).toContain('Rastrear su paquete');
    expect(es.html).not.toContain('Previously');
  });
});

describe('send rule guards (order-tracking-server.ts)', () => {
  const server = read('src/lib/order-tracking-server.ts');

  it('sends only after the expected-date email, in transit, a DIFFERENT day not yet passed, under the cap, before the later emails', () => {
    const block = server.slice(server.indexOf('const toldDay = row.expected_emailed_date'), server.indexOf("sent.push('date_updated')"));
    expect(block).toContain("status === 'in_transit'");
    expect(block).toContain('expectedDate !== toldDay');
    expect(block).toContain('expectedDate >= easternDayKey(nowMs)');
    expect(block).toContain('row.expected_email_at');
    expect(block).toContain('updateCount < DATE_UPDATE_EMAIL_CAP');
    expect(block).toContain('!row.out_for_delivery_email_at\n    && !row.delivered_email_at');
    expect(server).toContain('const DATE_UPDATE_EMAIL_CAP = 2;');
  });

  it('claims on the day last told, so a race or a repeat can never send twice for one change', () => {
    expect(server).toContain("match: { column: 'expected_emailed_date', value: toldDay }");
    expect(server).toContain('set: { expected_emailed_date: expectedDate, expected_update_count: updateCount + 1 }');
    expect(server).toContain('keySuffix: expectedDate');
    expect(server).toContain("date_updated: 'expected_update_email_at'");
    // The expected-date email records the day it told the customer.
    expect(server).toContain('? { set: { expected_emailed_date: expectedDate }, release: { expected_emailed_date: null } }');
  });

  it('never lets the missing columns (SQL not run) break anything', () => {
    expect(server).toContain("const updateColumnsReady = 'expected_emailed_date' in row;");
  });

  it('the SQL adds the three columns, backfills the day told, no grant changes', () => {
    const sql = read('../supabase/order-tracking-date-update-2026-12.sql');
    expect(sql).toContain('add column if not exists expected_emailed_date text');
    expect(sql).toContain('add column if not exists expected_update_count integer not null default 0');
    expect(sql).toContain('add column if not exists expected_update_email_at timestamptz');
    expect(sql).toContain('set expected_emailed_date = est_delivery_date');
    expect(sql).not.toMatch(/\bgrant\b/i);
  });

  it('the admin Delivery line shows the count and the day (decision 5)', () => {
    const admin = read('src/components/admin/OrderDeliveryTracking.tsx');
    expect(admin).toContain('Date-update emails: {dateUpdates}');
    expect(admin).toContain("'expected_emailed_date' in tracking");
  });
});
