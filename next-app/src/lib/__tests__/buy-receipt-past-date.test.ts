import { describe, expect, it } from 'vitest';
import { easternDayKey, formatReceiptDateTime, formatReceiptTime, isDayOnlyReceipt, readReceiptDate } from '@/lib/buy-receipts';
import { finderPawnApplies } from '@/lib/finderpawn';

const now = new Date('2026-12-31T18:05:12.345Z');
const saved = (day: string) => (readReceiptDate(day, now) as { createdAt: string }).createdAt;

describe('a buy receipt with a past date', () => {
  it('leaves the clock alone when no date, or today, is picked', () => {
    expect(readReceiptDate(null, now)).toEqual({ createdAt: null });
    expect(readReceiptDate(undefined, now)).toEqual({ createdAt: null });
    expect(readReceiptDate('2026-12-31', now)).toEqual({ createdAt: null });
  });
  it.each([['2026-01-15', '2026-01-15T17:00:00.000Z'], ['2026-07-04', '2026-07-04T16:00:00.000Z'], ['2026-03-08', '2026-03-08T16:00:00.000Z'], ['2026-11-01', '2026-11-01T17:00:00.000Z']])('keeps %s on its own day', (day, iso) => {
    expect(saved(day)).toBe(iso);
    expect(easternDayKey(iso)).toBe(day);
    expect(isDayOnlyReceipt(iso)).toBe(true);
  });
  it.each(['', '2027-01-01', '2026-02-30', '0026-05-01', 'yesterday', 5])('refuses %s', (value) => {
    expect(readReceiptDate(value, now)).toHaveProperty('error');
  });
  it('shows no time it does not know', () => {
    expect(formatReceiptDateTime(saved('2026-07-04'))).toBe('Jul 4, 2026');
    expect(formatReceiptDateTime(saved('2026-07-04'), 'es')).toBe('4 jul 2026');
    expect(formatReceiptTime(saved('2026-07-04'))).toBe('');
    expect(isDayOnlyReceipt('2026-07-04T16:00:00.120Z')).toBe(false);
    expect(formatReceiptTime('2026-07-04T16:00:07.120Z')).toBe('12:00 PM');
  });
  it('does not ask for a FinderPawn ticket from before they began', () => {
    expect(finderPawnApplies({ created_at: saved('2026-08-01') })).toBe(false);
  });
});
