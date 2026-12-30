import { normalizeUsPhone } from '@/lib/subscriber-phone';
import { parseFullName } from '@/lib/person-name';
import { extractPaymentChecks } from '@/lib/payment-review';
import { REMOTE_MESSAGE_MAX, type RemoteInvoiceCardData } from '@/lib/remote-sale';
import { parseLinkHours, linkHoursProblem } from '@/lib/link-hours';
import { formatCurrency } from '@/types/sales';

/**
 * "Send payment link" on a website order whose payment failed or was never
 * finished (owner, payment-link mockup 1, 2026-12-30). The link is the Remote
 * sale pay link (`remote_sale_invoices` + /pay/<token>) put on the SAME order.
 * Pure rules and wording; the reads and writes are in order-payment-link-server.ts.
 */

// ---- Telling a website order's link from a Remote sale's -----------------------

const WEB_LINK_PREFIX = 'web-';

/** The mark is in the token: an invoice row alone used to mean "this order is a Remote sale". */
export function webOrderLinkToken(random: string): string {
  return `${WEB_LINK_PREFIX}${random}`;
}

/** A Remote sale's token is 32 characters, this one 36, so a random one can never match. */
export function isWebOrderLinkToken(token: string | null | undefined): boolean {
  return /^web-[A-Za-z0-9_-]{32}$/.test(token ?? '');
}

// ---- Which orders ---------------------------------------------------------------

export type PaymentLinkOrder = {
  payment_method: string | null;
  payment_status: string | null;
  order_status?: string | null;
  internal_notes?: string | null;
  deleted_at?: string | null;
  paypal_capture_id?: string | null;
  total: number | null;
};

/** A website order with nothing paid. ⛔ Never an order holding a capture id: that one was charged. */
export function canSendPaymentLink(order: PaymentLinkOrder): boolean {
  return order.payment_method === 'paypal'
    && (order.payment_status === 'unpaid' || order.payment_status === 'failed')
    && !order.paypal_capture_id
    && !order.deleted_at
    && Number(order.total) > 0
    && !String(order.internal_notes ?? '').startsWith('Remote sale ·');
}

/** An order this new, with no decline, may still be at the checkout. */
export const STILL_PAYING_MS = 15 * 60 * 1000;

// ---- What happened to the payment ------------------------------------------------

export type PaymentAttempt = {
  declined: boolean;
  /** "Apple Pay, American Express ending 2408"; null when PayPal does not say. */
  method: string | null;
  at: string | null;
};

const SOURCES: Record<string, string> = { apple_pay: 'Apple Pay', google_pay: 'Google Pay', paypal: 'PayPal', venmo: 'Venmo', card: '' };
const BRANDS: Record<string, string> = { AMEX: 'American Express', VISA: 'Visa', MASTERCARD: 'Mastercard', DISCOVER: 'Discover', DINERS: 'Diners Club', JCB: 'JCB' };

function titleCase(value: string): string {
  return value.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** The last payment try, off PayPal's own order (`getPayPalOrder`). */
export function readPaymentAttempt(rawOrder: unknown, paymentStatus?: string | null): PaymentAttempt {
  const checks = extractPaymentChecks(rawOrder);
  const units = (rawOrder as { purchase_units?: { payments?: Record<string, { status?: string; create_time?: string }[]> }[] } | null)?.purchase_units;
  const payments = units?.[0]?.payments;
  const tries = [...(payments?.captures ?? []), ...(payments?.authorizations ?? [])];
  const refused = tries.find((entry) => ['DENIED', 'DECLINED', 'FAILED'].includes(String(entry.status)));
  const card = checks.cardLast4
    ? `${checks.cardBrand ? BRANDS[checks.cardBrand.toUpperCase()] ?? titleCase(checks.cardBrand) : 'card'} ending ${checks.cardLast4}`
    : '';
  const method = [SOURCES[checks.source] ?? '', card].filter(Boolean).join(', ');
  return {
    declined: Boolean(refused) || paymentStatus === 'failed',
    method: method ? method[0].toUpperCase() + method.slice(1) : null,
    at: refused?.create_time ?? null,
  };
}

/** "Dec 29 at 11:44 AM", Naples time. */
export function linkMoment(iso: string): string {
  const date = new Date(iso);
  const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
  return `${day} at ${time}`;
}

/** "Jan 6" */
export function linkDay(iso: string, isEs = false): string {
  return new Date(iso).toLocaleDateString(isEs ? 'es-US' : 'en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
}

/** "Apple Pay, American Express ending 2408, declined Dec 29 at 11:44 AM." */
export function attemptLine(attempt: PaymentAttempt): string {
  if (!attempt.declined) return 'The customer started to pay but did not finish.';
  const when = attempt.at ? ` ${linkMoment(attempt.at)}` : '';
  return attempt.method ? `${attempt.method}, declined${when}.` : `The payment was declined${when}.`;
}

// ---- What the box, the window and the list show -----------------------------------

export type OrderPaymentLinkState = {
  orderId: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  isEs: boolean;
  items: { title: string; image: string | null }[];
  /** The items after any discount. */
  itemsTotal: number;
  shippingFee: number;
  tax: number;
  total: number;
  ships: boolean;
  shipState: string | null;
  /** Every piece can still be sold. */
  available: boolean;
  attempt: PaymentAttempt;
  /** The live (or run-out) link; null when none was sent, or it was turned off. */
  link: (RemoteInvoiceCardData & { sentAt: string | null; ways: PaymentLinkWays }) | null;
};

export type PaymentLinkWays = { online: boolean; zelle: boolean; phone: boolean; check: boolean };
export const DEFAULT_LINK_WAYS: PaymentLinkWays = { online: true, zelle: true, phone: true, check: false };

export function itemsName(items: { title: string }[]): string {
  if (items.length === 1) return items[0].title;
  return `${items.length} items`;
}

/** "$163.00 + $25.00 insured shipping, no tax to DC" */
export function amountLine(state: Pick<OrderPaymentLinkState, 'itemsTotal' | 'shippingFee' | 'tax' | 'ships' | 'shipState'>): string {
  const parts = [formatCurrency(state.itemsTotal)];
  if (state.shippingFee > 0) parts.push(`${formatCurrency(state.shippingFee)} insured shipping`);
  if (state.tax > 0) parts.push(`${formatCurrency(state.tax)} tax`);
  const noTax = state.tax > 0 ? '' : state.ships && state.shipState ? `, no tax to ${state.shipState}` : ', no tax';
  return parts.join(' + ') + noTax;
}

// ---- The words the customer reads --------------------------------------------------

function waysWords(ways: PaymentLinkWays, isEs: boolean): string {
  const list = [
    ...(ways.online ? (isEs ? ['otra tarjeta', 'PayPal'] : ['a different card', 'PayPal']) : []),
    ...(ways.zelle ? ['Zelle'] : []),
    ...(ways.check ? [isEs ? 'cheque' : 'a check'] : []),
  ];
  if (list.length === 0) return '';
  const or = isEs ? ' o ' : ' or ';
  const words = list.length === 1 ? list[0] : `${list.slice(0, -1).join(', ')}${or}${list[list.length - 1]}`;
  return isEs ? ` Puede usar ${words}.` : ` You can use ${words}.`;
}

function firstName(name: string): string {
  return parseFullName(name).first;
}

type Wording = Pick<OrderPaymentLinkState, 'customerName' | 'isEs' | 'attempt'>;

/** The message in the email and on the payment page. */
export function defaultLinkMessage(state: Wording, ways: PaymentLinkWays): string {
  const first = firstName(state.customerName);
  if (state.isEs) {
    const what = state.attempt.declined ? 'su tarjeta no fue aprobada y no se le cobró nada' : 'su pedido no se completó y no se le cobró nada';
    return `Hola${first ? ` ${first}` : ''}, ${what}. Aquí tiene un enlace directo para completar su pedido.${waysWords(ways, true)}`;
  }
  const what = state.attempt.declined ? 'your card did not go through and you were not charged' : 'your order was not finished and you were not charged';
  return `Hi${first ? ` ${first}` : ''}, ${what}. Here is a direct link to finish your order.${waysWords(ways, false)}`;
}

/** The text message, written for the owner to send from their own phone. */
export function linkTextMessage(state: Wording & Pick<OrderPaymentLinkState, 'items' | 'total'>, link: { payUrl: string; expiresAt: string; ways: PaymentLinkWays }): string {
  const first = firstName(state.customerName);
  const { declined } = state.attempt;
  // An address without https:// still opens from a text; http pages do not exist on the site.
  const url = link.payUrl.replace(/^https:\/\/(www\.)?/, '');
  if (state.isEs) {
    const item = state.items.length === 1 ? state.items[0].title : `${state.items.length} piezas`;
    return `Hola${first ? ` ${first}` : ''}, soy Chris de Naples Estate Jewelry. ${declined ? 'Su tarjeta no fue aprobada' : 'Su pedido no se completó'} y no se le cobró nada. Aquí tiene un enlace directo para ${item}, ${formatCurrency(state.total)}: ${url} Funciona hasta el ${linkDay(link.expiresAt, true)}.${waysWords(link.ways, true)}`;
  }
  return `Hi${first ? ` ${first}` : ''}, it's Chris at Naples Estate Jewelry. ${declined ? 'Your card did not go through' : 'Your order was not finished'} and you were not charged. Here is a direct link for the ${itemsName(state.items)}, ${formatCurrency(state.total)}: ${url} It works until ${linkDay(link.expiresAt)}.${waysWords(link.ways, false)}`;
}

/** `sms:` to the customer with the text written; null when the number is not a US one. */
export function linkSmsHref(phone: string, text: string): string | null {
  const number = normalizeUsPhone(phone);
  return number ? `sms:${number}?&body=${encodeURIComponent(text)}` : null;
}

// ---- What the window sends to the server ---------------------------------------------

export type PaymentLinkRequest = {
  orderId: string;
  via: 'email' | 'text';
  email: string;
  phone: string;
  ways: PaymentLinkWays;
  hours: number;
  message: string | null;
};

export function parsePaymentLinkRequest(raw: unknown): { value: PaymentLinkRequest } | { error: string } {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const orderId = String(body.orderId ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return { error: 'Which order this is was not sent. Reload the page and try again.' };
  const via = body.via;
  if (via !== 'email' && via !== 'text') return { error: 'Choose Email the link or Text the link.' };
  const email = String(body.email ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Check the email address.' };
  if (via === 'email' && !email) return { error: 'Type the email address to send the link to.' };
  if (via === 'text' && !phone) return { error: 'Type the cell number to text.' };
  // Only for a text: an odd number saved on the order never blocks an email.
  if (via === 'text' && !normalizeUsPhone(phone)) return { error: 'Check the cell number: 10 digits.' };
  const ways = (body.ways && typeof body.ways === 'object' ? body.ways : {}) as Record<string, unknown>;
  // A link nobody can pay on is not a payment link.
  if (ways.online !== true) return { error: 'Keep Pay online ticked: the link is where the customer pays.' };
  const hours = parseLinkHours(body.hours);
  if (hours == null) return { error: linkHoursProblem(body.hours) ?? 'Choose how long the link works.' };
  const message = String(body.message ?? '').trim();
  if (message.length > REMOTE_MESSAGE_MAX) return { error: `Keep the message under ${REMOTE_MESSAGE_MAX} characters.` };
  return {
    value: {
      orderId,
      via,
      email,
      phone,
      ways: { online: true, zelle: ways.zelle === true, phone: ways.phone === true, check: ways.check === true },
      hours,
      message: message || null,
    },
  };
}
