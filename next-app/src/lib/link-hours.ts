/**
 * How long a custom Buy link works — the ONE rule for every link the owner
 * sends (owner, 2026-11-29: "as little as one hour and everything in between,
 * whole hours, no minutes"):
 *  - a counter-offer's Buy-now link (default 72 hours),
 *  - a Check Availability "Available — send Buy link" (default 48 hours),
 *  - a Remote Sale "Pay online" link (default 7 days).
 * The owner picks it when sending (LinkHoursPicker) and can change it on a
 * live — or expired — link later ("Change deadline"). Shared by the browser
 * and the server; the server re-checks every value with parseLinkHours.
 */

export const LINK_HOURS_MIN = 1;
/** 30 days. */
export const LINK_HOURS_MAX = 720;

/** The quick chips, in order. Anything else is "Custom hours". */
export const LINK_HOUR_PRESETS = [1, 24, 48, 72, 168] as const;

export const COUNTER_LINK_HOURS_DEFAULT = 72;
export const AVAILABILITY_LINK_HOURS_DEFAULT = 48;
export const REMOTE_LINK_HOURS_DEFAULT = 168;

const HOUR_MS = 60 * 60 * 1000;

/**
 * A whole number of hours from 1 to 720, or null. Accepts 36, "36", " 36 ";
 * refuses 1.5, "1.5", "36h", 0, 721, "" — never rounds a value it was given.
 */
export function parseLinkHours(value: unknown): number | null {
  let n: number;
  if (typeof value === 'number') n = value;
  else if (typeof value === 'string' && /^\s*\d{1,4}\s*$/.test(value)) n = Number(value.trim());
  else return null;
  if (!Number.isInteger(n) || n < LINK_HOURS_MIN || n > LINK_HOURS_MAX) return null;
  return n;
}

/** The value posted to the server, or the default when it is missing (older pages). */
export function linkHoursOrDefault(value: unknown, fallback: number): number | null {
  if (value === undefined || value === null || value === '') return fallback;
  return parseLinkHours(value);
}

export function linkHoursProblem(value: unknown): string | null {
  return parseLinkHours(value) == null ? `Whole hours from ${LINK_HOURS_MIN} to ${LINK_HOURS_MAX} (30 days).` : null;
}

export function linkDeadline(from: Date, hours: number): Date {
  return new Date(from.getTime() + hours * HOUR_MS);
}

/** "1 hour", "36 hours", "3 days", "7 days" — whole days read as days from 72 up. */
export function formatLinkHours(hours: number): string {
  if (hours >= 72 && hours % 24 === 0) return `${hours / 24} days`;
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

/** The chip label for a preset (the same words as formatLinkHours). */
export function linkHourPresetLabel(hours: (typeof LINK_HOUR_PRESETS)[number]): string {
  return formatLinkHours(hours);
}

/**
 * The legacy `remote_sale_invoices.link_days` value for an invoice (that column
 * only allows 3, 7 or 14 until — and after — the 2026-11-29 SQL; `link_hours`
 * carries the real length): the closest of the three.
 */
export function legacyRemoteLinkDays(hours: number): 3 | 7 | 14 {
  const days = hours / 24;
  if (days <= 5) return 3;
  if (days <= 10.5) return 7;
  return 14;
}
