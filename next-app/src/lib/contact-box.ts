import { dialsBusinessNumber, textsBusinessNumber } from '@/lib/ads-tracking';
import { smsQrPayload } from '@/lib/contact-links';

/**
 * On a computer, the shop's call, text and email links open a small box with
 * the number instead of trying to open an app (owner, 2026-12-27, mockup 1).
 * Phones and tablets are never touched: they dial, text and email as before.
 */
export type ContactKind = 'call' | 'text' | 'email';

/** Links carrying this attribute always open the app: "Call from here" inside the box. */
export const CONTACT_DIRECT_ATTR = 'data-contact-direct';

/** Same rule as `.on-mouse` / `.on-touch` in globals.css. */
export const COMPUTER_QUERY = '(hover: hover) and (pointer: fine)';

const SHOP_EMAIL = /^mailto:([^?]+@naplesestatejewelry\.com)(?:\?|$)/i;

/** Which box a link opens, or null when it is not one of the shop's own contact links. */
export function contactKind(href: string | null | undefined): ContactKind | null {
  if (dialsBusinessNumber(href)) return 'call';
  if (textsBusinessNumber(href)) return 'text';
  return SHOP_EMAIL.test(href ?? '') ? 'email' : null;
}

export function emailFromHref(href: string): string {
  return SHOP_EMAIL.exec(href)?.[1] ?? 'info@naplesestatejewelry.com';
}

/** A phone or tablet, even one with a mouse attached or that claims to hover. */
export function isPhoneOrTablet(userAgent: string, maxTouchPoints: number): boolean {
  return /Android|iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
}

/** What the box's QR code holds. A text keeps the opening line the link had. */
export function contactQrPayload(kind: 'call' | 'text', href: string, isEs: boolean): string {
  if (kind === 'call') return 'tel:+12394048505';
  let body = '';
  try {
    body = decodeURIComponent(/[?&]body=([^&]*)/.exec(href)?.[1] ?? '');
  } catch {
    // A broken opening line falls back to the plain one.
  }
  return smsQrPayload(body.trim() || (isEs ? 'Hola, tengo una pregunta.' : 'Hi, I have a question.'));
}

/** "Mon–Sat, 10 AM to 4 PM" from the admin-set hours (`hoursSegmentsCompact`). */
export function contactHoursText(segments: { days: string; times: string }[], isEs: boolean): string {
  if (segments.length === 0) return isEs ? 'Solo con cita' : 'By appointment only';
  return segments
    .map(({ days, times }) => `${days}, ${isEs
      ? times.replace(/\s*–\s*/, ' a ')
      : times.replace(/\s*–\s*/, ' to ').replace(/\s*([ap]m)/g, (_, half: string) => ` ${half.toUpperCase()}`)}`)
    .join(' · ');
}
