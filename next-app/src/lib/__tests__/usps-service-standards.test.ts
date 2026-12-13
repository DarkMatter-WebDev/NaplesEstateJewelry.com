import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { scanLocalParts } from '@/lib/shipment-tracking';
import {
  acceptanceIsFresh,
  acceptanceScan,
  dayBeforeKey,
  standardDayIsAhead,
  destinationZip,
  standardsDateFromPayload,
  standardsMailClass,
} from '@/lib/usps-service-standards';

// Option A (owner 2026-12-13 (19), "Yes, do both"): USPS's own day for every
// USPS label = its Service Standard counted from the acceptance scan.

const root = join(__dirname, '..', '..', '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

describe('which mail class the package went by', () => {
  it('trusts the bought label first, then the Carrier box, then the paid service', () => {
    expect(standardsMailClass({ labelService: 'Express', carrierText: 'USPS', serviceKind: 'priority' })).toBe('PRIORITY_MAIL_EXPRESS');
    expect(standardsMailClass({ labelService: 'GroundAdvantage' })).toBe('USPS_GROUND_ADVANTAGE');
    expect(standardsMailClass({ carrierText: 'USPS Priority Mail Express', serviceKind: 'priority' })).toBe('PRIORITY_MAIL_EXPRESS');
    expect(standardsMailClass({ carrierText: 'USPS Priority Mail' })).toBe('PRIORITY_MAIL');
    expect(standardsMailClass({ carrierText: 'USPS', serviceKind: 'express' })).toBe('PRIORITY_MAIL_EXPRESS');
    expect(standardsMailClass({ carrierText: 'usps', serviceKind: 'priority' })).toBe('PRIORITY_MAIL');
  });

  it('never guesses: Registered Mail, unknown services and nothing at all answer null', () => {
    expect(standardsMailClass({ carrierText: 'USPS Registered Mail', serviceKind: 'priority' })).toBeNull();
    expect(standardsMailClass({ serviceKind: 'registered' })).toBeNull();
    expect(standardsMailClass({ carrierText: 'USPS', serviceKind: 'unknown' })).toBeNull();
    expect(standardsMailClass({})).toBeNull();
  });
});

describe('the acceptance scan the standard counts from', () => {
  it('takes the earliest real acceptance, not a later departure scan', () => {
    const scan = acceptanceScan([
      { status: 'pre_transit', message: 'Shipping Label Created, USPS Awaiting Item', datetime: '2026-12-11T18:00:00Z' },
      { status: 'in_transit', message: 'Departed Post Office', datetime: '2026-12-12T16:10:00-05:00', tracking_location: { zip: '34102' } },
      { status: 'in_transit', message: 'USPS in possession of item', datetime: '2026-12-12T13:02:00-05:00', tracking_location: { zip: '34102' } },
    ]);
    expect(scan).toEqual({ date: '2026-12-12', time: '1302', zip: '34102' });
  });

  it('falls back to the earliest physical in-transit scan; skips data-only events', () => {
    expect(acceptanceScan([
      { status: 'in_transit', message: 'USPS electronic receipt of item for mailing', datetime: '2026-12-12T09:00:00-05:00' },
      { status: 'in_transit', message: 'Arrived at USPS Regional Facility', datetime: '2026-12-12T22:55:00-05:00', tracking_location: { zip: '33630-9998' } },
    ])).toEqual({ date: '2026-12-12', time: '2255', zip: '33630' });
  });

  it('answers null before USPS has the package', () => {
    expect(acceptanceScan([{ status: 'pre_transit', message: 'Shipping Label Created, USPS Awaiting Item', datetime: '2026-12-12T09:00:00Z' }])).toBeNull();
    expect(acceptanceScan([])).toBeNull();
    expect(acceptanceScan(null)).toBeNull();
  });

  it('reads the scan in its own local time; a "Z" stamp in Eastern', () => {
    expect(scanLocalParts('2026-12-12T13:05:00-05:00')).toEqual({ day: '2026-12-12', hhmm: '1305' });
    expect(scanLocalParts('2026-12-13T02:30:00Z')).toEqual({ day: '2026-12-12', hhmm: '2130' });
    expect(scanLocalParts('2026-07-01T16:00:00Z')).toEqual({ day: '2026-07-01', hhmm: '1200' });
    expect(scanLocalParts('soon')).toBeNull();
  });
});

describe('the customer’s ZIP', () => {
  it('reads every shape the site has stored', () => {
    expect(destinationZip({ postal_code: '32168' })).toBe('32168');
    expect(destinationZip({ postalCode: '32168-1234' })).toBe('32168');
    expect(destinationZip({ zip: ' 10001 ' })).toBe('10001');
    expect(destinationZip({ city: 'Naples' })).toBeNull();
    expect(destinationZip(null)).toBeNull();
  });
});

describe('USPS’s answer → the day', () => {
  const express = [{
    mailClass: 'PRIORITY_MAIL_EXPRESS',
    destinationType: 'STREET',
    delivery: [
      { expectedDeliveryDateTime: '2026-12-16T18:00:00', guaranteedDelivery: true },
      { expectedDeliveryDateTime: '2026-12-16T10:30:00', guaranteedDelivery: true },
    ],
  }];

  it('reads expectedDeliveryDateTime as given, never shifted', () => {
    expect(standardsDateFromPayload(express, 'PRIORITY_MAIL_EXPRESS')).toBe('2026-12-16');
    expect(standardsDateFromPayload([{ mailClass: 'PRIORITY_MAIL', delivery: { expectedDeliveryDateTime: '2026-12-17T00:00:00Z' } }], 'PRIORITY_MAIL')).toBe('2026-12-17');
  });

  it('uses the deprecated scheduledDeliveryDateTime only when the new field is missing', () => {
    expect(standardsDateFromPayload([{ delivery: { scheduledDeliveryDateTime: '2026-12-18T18:00:00' } }], 'PRIORITY_MAIL')).toBe('2026-12-18');
  });

  it('takes the LATEST day when USPS lists several options, and skips hold-for-pickup', () => {
    expect(standardsDateFromPayload([{
      mailClass: 'PRIORITY_MAIL',
      delivery: [
        { expectedDeliveryDateTime: '2026-12-17T18:00:00' },
        { expectedDeliveryDateTime: '2026-12-18T18:00:00' },
        { expectedDeliveryDateTime: '2026-12-21T18:00:00', holdForPickupLocation: { city: 'X' } },
      ],
    }], 'PRIORITY_MAIL')).toBe('2026-12-18');
  });

  it('Ground Advantage picks the weight band; with two bands and no weight it does not guess', () => {
    const ga = [
      { mailClass: 'USPS_GROUND_ADVANTAGE', notes: 'WEIGHT_LESS_THAN_1_POUND', delivery: { expectedDeliveryDateTime: '2026-12-17T18:00:00' } },
      { mailClass: 'USPS_GROUND_ADVANTAGE', notes: 'WEIGHT_GREATER_THAN_OR_EQUAL_TO_1_POUND', delivery: { expectedDeliveryDateTime: '2026-12-19T18:00:00' } },
    ];
    expect(standardsDateFromPayload(ga, 'USPS_GROUND_ADVANTAGE', 0.5)).toBe('2026-12-17');
    expect(standardsDateFromPayload(ga, 'USPS_GROUND_ADVANTAGE', 2)).toBe('2026-12-19');
    expect(standardsDateFromPayload(ga, 'USPS_GROUND_ADVANTAGE')).toBeNull();
  });

  it('ignores other classes and non-street entries; nothing readable = null', () => {
    expect(standardsDateFromPayload([{ mailClass: 'PRIORITY_MAIL', delivery: { expectedDeliveryDateTime: '2026-12-17' } }], 'PRIORITY_MAIL_EXPRESS')).toBeNull();
    expect(standardsDateFromPayload([{ destinationType: 'PO_BOX', delivery: { expectedDeliveryDateTime: '2026-12-17' } }], 'PRIORITY_MAIL')).toBeNull();
    expect(standardsDateFromPayload({ error: 'x' }, 'PRIORITY_MAIL')).toBeNull();
    expect(standardsDateFromPayload(null, 'PRIORITY_MAIL')).toBeNull();
  });
});

describe('the client and the sweep (source checks — no network in tests)', () => {
  const client = read('src/lib/usps-tracking.ts');
  const server = read('src/lib/order-tracking-server.ts');

  it('calls GET /service-standards/v3/estimates with the spec’s parameter names, street delivery', () => {
    expect(client).toContain('/service-standards/v3/estimates?');
    for (const name of ['originZIPCode', 'destinationZIPCode', 'acceptanceDate', 'acceptanceTime', 'mailClass']) {
      expect(client).toContain(`${name}:`);
    }
    expect(client).toContain("destinationType: 'STREET'");
    expect(client).toMatch(/console\.error\(`\[tracking\] USPS service standard for \$\{label\}:`/);
  });

  it('the pure half never touches the network or sends anything', () => {
    const pure = read('src/lib/usps-service-standards.ts');
    expect(pure).not.toMatch(/fetch\(|import 'server-only'|resend|sendDeliveryEmail/i);
  });

  it('the sweep has ONE standards call, inside the USPS-first date block (no send of its own)', () => {
    expect(server.match(/uspsServiceStandardDate\(/g)).toHaveLength(1);
    expect(server.match(/uspsStandardForOrder\(/g)).toHaveLength(2); // definition + the one call
    expect(server).toContain('originZip: accepted.zip ?? ADDRESS.postalCode');
  });

  it('late-package guard: stale acceptance never asks USPS; a passed day is never returned; a missed USPS day unlocks (12-13 (22))', () => {
    expect(server).toContain('if (!acceptanceIsFresh(accepted.date, todayKey)) return null;');
    expect(server).toContain('return standardDayIsAhead(day, todayKey) ? day : null;');
    expect(server).toContain("storedSource === 'usps' && !uspsDayMissed ? (row.est_delivery_date ?? null) : easyPostDate");
    // The freshness check comes BEFORE the network call.
    expect(server.indexOf('acceptanceIsFresh(accepted.date')).toBeLessThan(server.indexOf('await uspsServiceStandardDate('));
  });
});

describe('late-package guard (owner 2026-12-13 (22))', () => {
  it('counts the day before across month and year ends', () => {
    expect(dayBeforeKey('2026-12-13')).toBe('2026-12-12');
    expect(dayBeforeKey('2026-12-01')).toBe('2026-11-30');
    expect(dayBeforeKey('2027-01-01')).toBe('2026-12-31');
    expect(dayBeforeKey('2028-03-01')).toBe('2028-02-29');
  });

  it('only an acceptance from today or yesterday is fresh (James: Fri 12-12 on Sun 12-13 = stale)', () => {
    expect(acceptanceIsFresh('2026-12-13', '2026-12-13')).toBe(true);
    expect(acceptanceIsFresh('2026-12-12', '2026-12-13')).toBe(true);
    expect(acceptanceIsFresh('2026-12-11', '2026-12-13')).toBe(false);
    expect(acceptanceIsFresh('2026-12-12', '2026-12-14')).toBe(false);
  });

  it('a day is promised only while it is still ahead; today counts', () => {
    expect(standardDayIsAhead('2026-12-16', '2026-12-13')).toBe(true);
    expect(standardDayIsAhead('2026-12-13', '2026-12-13')).toBe(true);
    expect(standardDayIsAhead('2026-12-12', '2026-12-13')).toBe(false);
    expect(standardDayIsAhead(null, '2026-12-13')).toBe(false);
  });
});
