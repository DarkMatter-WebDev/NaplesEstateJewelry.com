/**
 * The periods of Admin → Reports (owner, 2026-12-31): a month `2026-12`, a
 * quarter `2026-Q4`, a year `2026`, picked months `2026-10,2026-12`, or custom
 * dates `2026-10-05_2026-11-09`. Days are Naples days, first and last included.
 */
export interface ReportPeriod {
  key: string;
  label: string;
  /** Inclusive day ranges, oldest first. */
  ranges: { from: string; to: string }[];
}

const MONTH = /^20\d{2}-(0[1-9]|1[0-2])$/;
const QUARTER = /^(20\d{2})-Q([1-4])$/;
const YEAR = /^20\d{2}$/;
const DAY = /^20\d{2}-\d{2}-\d{2}$/;

export function addMonths(month: string, months: number): string {
  const index = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + months;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;
}

export function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Formats a calendar day; no clock or time zone can move it. */
export function dayText(day: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(`${day}T00:00:00Z`));
}

const lastDay = (month: string) => addDays(`${addMonths(month, 1)}-01`, -1);
const monthText = (month: string) => dayText(`${month}-01`, { month: 'long', year: 'numeric' });

/** A real calendar day: rejects `2026-02-31`. */
export function isDay(value: unknown): value is string {
  return typeof value === 'string' && DAY.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && addDays(value, 0) === value;
}

export const quarterOf = (month: string) => `${month.slice(0, 4)}-Q${Math.ceil(Number(month.slice(5, 7)) / 3)}`;

export function parseReportPeriod(value: string | null | undefined): ReportPeriod | null {
  const key = (value ?? '').trim();
  if (MONTH.test(key)) return { key, label: monthText(key), ranges: [{ from: `${key}-01`, to: lastDay(key) }] };
  if (YEAR.test(key)) return { key, label: `All of ${key}`, ranges: [{ from: `${key}-01-01`, to: `${key}-12-31` }] };
  const quarter = QUARTER.exec(key);
  if (quarter) {
    const first = `${quarter[1]}-${String(Number(quarter[2]) * 3 - 2).padStart(2, '0')}`;
    const last = addMonths(first, 2);
    return { key, label: `${dayText(`${first}-01`, { month: 'long' })} to ${monthText(last)}`, ranges: [{ from: `${first}-01`, to: lastDay(last) }] };
  }
  const [from, to, extra] = key.split('_');
  if (isDay(from) && isDay(to) && extra === undefined && from <= to) {
    return { key, label: from === to ? dayText(from) : `${dayText(from)} to ${dayText(to)}`, ranges: [{ from, to }] };
  }
  const months = [...new Set(key.split(','))].sort();
  if (months.length > 1 && months.every((month) => MONTH.test(month))) {
    return { key: months.join(','), label: months.map(monthText).join(', '), ranges: months.map((month) => ({ from: `${month}-01`, to: lastDay(month) })) };
  }
  return null;
}

export function inReportPeriod(day: string, period: Pick<ReportPeriod, 'ranges'>): boolean {
  return period.ranges.some((range) => day >= range.from && day <= range.to);
}
