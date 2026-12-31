import { escapeHtml } from '@/lib/marketing-email-html';
import { addressOneLine } from '@/lib/business-location';

const DEFAULT_SITE_URL = 'https://naplesestatejewelry.com';

// Brand casing on purpose (owner, 2026-09-17): the footer reads
// "NaplesEstateJewelry.com", never the lowercase domain.
export const SITE_DOMAIN_LABEL = 'NaplesEstateJewelry.com';

export const BUSINESS_PHONE = '(239) 404-8505';
/** The one monitored mailbox (PROJECT_OVERVIEW.md → email is fully .com). */
export const BUSINESS_EMAIL = 'info@naplesestatejewelry.com';

/**
 * Pin every phone number in an already-escaped HTML string to a single line.
 *
 * A phone number broken across lines ("(239)" / "404-8505") is unreadable and
 * un-dialable, and it happens in narrow email columns wherever the number lands
 * near the right edge. Owner request, 2026-08-23: the number must never wrap.
 *
 * ⚠️ Takes ESCAPED html and splits on the literal, so it must run AFTER
 * `escapeHtml`. Safe in that order because the number contains nothing
 * `escapeHtml` rewrites — digits, spaces, parentheses and a hyphen — so the
 * literal still matches. `split`/`join` rather than a RegExp because the
 * parentheses would otherwise need escaping.
 */
export function pinPhoneToOneLine(escapedHtml: string): string {
  return escapedHtml
    .split(BUSINESS_PHONE)
    .join(`<span style="white-space:nowrap;">${BUSINESS_PHONE}</span>`);
}

/** Every order email's question line and sign-off (owner, 2026-12-30). No-reply sender: call or text, never "reply". */
export function orderQuestionsLine(language: 'en' | 'es' = 'en'): string {
  return language === 'es'
    ? `Si tiene alguna pregunta, llámenos o envíenos un mensaje de texto al ${BUSINESS_PHONE}.`
    : `If you have any questions, please call or text us at ${BUSINESS_PHONE}.`;
}

/** Two lines: HTML callers turn the line break into <br>. */
export function orderSignOff(language: 'en' | 'es' = 'en'): string {
  return `${language === 'es' ? 'Atentamente,' : 'Warm regards,'}\nNaples Estate Jewelry`;
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');
}

export function getAccountUrl(): string {
  return `${getSiteUrl()}/account`;
}

/**
 * The guest order page, with the order number prefilled. Most buyers never
 * create an account (owner, 2026-09-17), so order emails point here — the
 * customer enters the email or phone on the order and sees it, no sign-in.
 */
export function getOrderLookupUrl(orderNumber?: string | null, language: 'en' | 'es' = 'en'): string {
  const base = `${getSiteUrl()}${language === 'es' ? '/es' : ''}/order-lookup`;
  return orderNumber ? `${base}?order=${encodeURIComponent(orderNumber)}` : base;
}

/**
 * Shared footer for customer-facing order emails (invoice/receipt + fulfillment
 * updates): a link back to the buyer's account and to the storefront domain,
 * so recipients always have a clickable way back to naplesestatejewelry.com.
 *
 * ⚠️ `addressOneLine()` — the sender's contact block, the plain address (the
 * shared-suite landmark was dropped here 2026-08-23 and everywhere 2026-11-25).
 *
 * ⚠️ The phone is `white-space:nowrap` because it was breaking mid-number
 * across lines ("(239)" / "404-8505"), which is unreadable and unclickable as a
 * number. Keep the wrapper if you edit this line.
 */
export function buildOrderEmailFooterHtml(orderNumber?: string | null, language: 'en' | 'es' = 'en') {
  const siteUrl = getSiteUrl();
  const lookupUrl = getOrderLookupUrl(orderNumber, language);
  // Spanish (2026-11-21): the same footer for a customer whose receipts are in Spanish.
  const lookup = language === 'es'
    ? `Vea este pedido cuando quiera en
        <a href="${escapeHtml(lookupUrl)}" style="color:#735c00;font-weight:700;text-decoration:underline;">${escapeHtml(SITE_DOMAIN_LABEL)}/es/order-lookup</a>
        &mdash; ingrese su número de pedido y el correo o teléfono del pedido. No necesita una cuenta.`
    : `View this order anytime at
        <a href="${escapeHtml(lookupUrl)}" style="color:#735c00;font-weight:700;text-decoration:underline;">${escapeHtml(SITE_DOMAIN_LABEL)}/order-lookup</a>
        &mdash; enter your order number and the email or phone on the order. No account needed.`;
  return `
    <div style="margin:22px 0 0;padding-top:16px;border-top:1px solid #eadfbd;">
      <p style="margin:0 0 8px;font-size:13px;line-height:1.55;color:#746b5b;">
        ${lookup}
      </p>
      <!-- One line each, centred (owner, 2026-10-15): the website, the address,
           the phone. Run together as "site · address · phone" the address wrapped
           part-way on a phone. nowrap keeps the address and the number whole. -->
      <div style="margin:12px 0 0;font-size:12px;line-height:1.6;color:#9a8f7a;text-align:center;">
        <div><a href="${escapeHtml(siteUrl)}" style="color:#735c00;font-weight:600;text-decoration:underline;">${escapeHtml(SITE_DOMAIN_LABEL)}</a></div>
        <div style="white-space:nowrap;">${escapeHtml(addressOneLine())}</div>
        <div><span style="white-space:nowrap;">${escapeHtml(BUSINESS_PHONE)}</span></div>
      </div>
    </div>
  `;
}

export function buildOrderEmailFooterTextLines(orderNumber?: string | null, language: 'en' | 'es' = 'en'): string[] {
  return [
    language === 'es'
      ? `Vea este pedido cuando quiera en ${getOrderLookupUrl(orderNumber, 'es')} — ingrese su número de pedido y el correo o teléfono del pedido. No necesita una cuenta.`
      : `View this order anytime at ${getOrderLookupUrl(orderNumber)} — enter your order number and the email or phone on the order. No account needed.`,
    SITE_DOMAIN_LABEL,
    addressOneLine(),
    BUSINESS_PHONE,
  ];
}
