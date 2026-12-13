import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dayKeyOf } from '@/lib/shipment-tracking';
import { uspsExpectedDateFromPayload } from '@/lib/usps-tracking';

// USPS Tracking-API fallback (owner, 2026-12-13): EasyPost relays no day for
// USPS packages, so the sweep asks USPS itself — a DATE only, same send path.

const root = join(__dirname, '..', '..', '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

describe('USPS’s day, read as given', () => {
  it('takes the expected day, else predicted, else the Express guarantee, else the timestamp’s date', () => {
    expect(uspsExpectedDateFromPayload({ expectedDeliveryDate: '2026-12-16' })).toBe('2026-12-16');
    expect(uspsExpectedDateFromPayload({ predictedDeliveryDate: '2026-12-17' })).toBe('2026-12-17');
    expect(uspsExpectedDateFromPayload({ guaranteedDeliveryDate: '2026-12-16' })).toBe('2026-12-16');
    expect(uspsExpectedDateFromPayload({ expectedDeliveryTimeStamp: '2026-12-16T18:00:00Z' })).toBe('2026-12-16');
    expect(uspsExpectedDateFromPayload({ expectedDeliveryDate: '2026-12-18', guaranteedDeliveryDate: '2026-12-16' })).toBe('2026-12-18');
  });

  it('answers null when USPS has none, or the value is not a day', () => {
    expect(uspsExpectedDateFromPayload({})).toBeNull();
    expect(uspsExpectedDateFromPayload({ expectedDeliveryDate: null, guaranteedDeliveryDate: '' })).toBeNull();
    expect(uspsExpectedDateFromPayload({ expectedDeliveryDate: 'soon' })).toBeNull();
    expect(uspsExpectedDateFromPayload(null)).toBeNull();
    expect(uspsExpectedDateFromPayload(undefined)).toBeNull();
  });

  it('never shifts a day across a time zone (midnight UTC stays the same date)', () => {
    expect(dayKeyOf('2026-12-16T00:00:00Z')).toBe('2026-12-16');
    expect(dayKeyOf('2026-02-30')).toBeNull();
  });
});

describe('the client itself (source checks — no network in tests)', () => {
  const client = read('src/lib/usps-tracking.ts');

  it('is server-only, off without both keys, and never throws into the sweep', () => {
    expect(client.startsWith("import 'server-only';")).toBe(true);
    expect(client).toContain("(process.env.USPS_CLIENT_ID ?? '').trim()");
    expect(client).toContain("(process.env.USPS_CLIENT_SECRET ?? '').trim()");
    expect(client).toContain('if (!number || !uspsConfigured()) return null;');
    expect(client).toMatch(/catch \(error\) \{\s*console\.error\(`\[tracking\] USPS fallback for \$\{number\}:`/);
  });

  it('OAuth client credentials against USPS v3, token cached, dropped on 401, 8 s timeout', () => {
    expect(client).toContain('/oauth2/v3/token');
    expect(client).toContain("grant_type: 'client_credentials'");
    expect(client).toContain('/tracking/v3/tracking/${encodeURIComponent(number)}?expand=DETAIL');
    expect(client).toContain('if (response.status === 401) cachedToken = null;');
    expect(client).toContain('const REQUEST_TIMEOUT_MS = 8000;');
    expect(client).toContain("process.env.USPS_API_BASE || 'https://apis.usps.com'");
  });
});

describe('how the sweep uses it (order-tracking-server.ts)', () => {
  const server = read('src/lib/order-tracking-server.ts');
  const block = server.slice(server.indexOf('const easyPostDate = trackerExpectedDate(tracker);'), server.indexOf("const expectedColumnsReady = 'expected_email_at' in row;"));

  it('asks USPS first for a USPS package not locked to EasyPost, while it is on its way (12-13 (19))', () => {
    expect(block).toContain("const isUsps = tracker.carrier === 'USPS' || easyPostCarrier(row.carrier) === 'USPS';");
    expect(block).toContain("const wantsUsps = storedSource !== 'easypost';");
    expect(block).toContain("if (isUsps && wantsUsps && uspsConfigured() && (status === 'in_transit' || status === 'pre_transit'))");
    expect(block).toContain('await uspsExpectedDate(row.tracking_number)');
    // The Service Standard only while the order has no day yet — computed once.
    expect(block).toContain('(row.est_delivery_date ? null : await uspsStandardForOrder(service, row.order_id, details))');
    // A USPS package still waiting for its first scan takes no day (EasyPost cannot lock the source early).
    expect(block).toContain("} else if (!storedSource && !row.est_delivery_date && status === 'pre_transit') {");
  });

  it('an order keeps whichever source first gave it a day', () => {
    expect(block).toContain("storedSource === 'usps' && !uspsDayMissed ? (row.est_delivery_date ?? null) : easyPostDate");
    expect(block).toContain("storedSource ?? (easyPostDate ? 'easypost' : null)");
    expect(server).toContain('patch.est_delivery_source = dateSource');
  });

  it('⛔ supplies a date only — no send of its own', () => {
    const client = read('src/lib/usps-tracking.ts');
    expect(client).not.toMatch(/resend|sendDeliveryEmail|logOrderEmail/i);
    expect(server.match(/uspsExpectedDate\(/g)).toHaveLength(1);
  });

  it('the SQL adds and backfills the source column, no grants', () => {
    const sql = read('../supabase/order-tracking-date-update-2026-12.sql');
    expect(sql).toContain('add column if not exists est_delivery_source text');
    expect(sql).toContain("set est_delivery_source = 'easypost'");
    expect(sql).not.toMatch(/\bgrant\b/i);
  });

  it('the admin Delivery line marks a USPS-sourced day', () => {
    const admin = read('src/components/admin/OrderDeliveryTracking.tsx');
    expect(admin).toContain("tracking.est_delivery_source === 'usps' ? ' (USPS)' : ''");
  });
});
