// Admin → Instant Sale → Remote sale (owner, mockup v2, 2026-10-21): the
// customer is NOT in the store. The admin sets up the items (the in-store item
// rules, `lib/in-store-sale.ts`), fills in what is known about the customer,
// and emails an INVOICE. It is a real unpaid order in Orders from the moment it
// is sent. The invoice offers the ways to pay the admin ticked:
//   - "Pay online": a private link to /pay/<token>, where the customer fills in
//     their details and pays through the site's own PayPal checkout (PayPal or
//     a card) — then the normal capture route marks it paid, sells the items,
//     ends the listings and sends the receipt, exactly like a web sale;
//   - Zelle, check, a call to pay by card: paid outside the site, then the
//     admin's "Record payment" records it the way an in-store sale is recorded.
// No reservation: listed items stay for sale until someone pays (the
// 2026-07-03 "whoever pays first" rule, as with counter-offers).
// Pure — no I/O; the routes and pages import it.
import { round2 } from '@/lib/checkout-pricing';
import { REMOTE_LINK_HOURS_DEFAULT as REMOTE_LINK_HOURS_DEFAULT_SHARED, parseLinkHours } from '@/lib/link-hours';
import {
  CUSTOMER_LABEL_EMAIL,
  IN_STORE_METALS,
  IN_STORE_NOTE_MAX,
  IN_STORE_SHIPPING_CHOICES,
  IN_STORE_TITLE_MAX,
  SALE_ITEMS_MAX,
  isSalePhotoUrl,
  inStoreChargesTax,
  inStoreTotals,
  normalizeSaleCustomer,
  normalizeSaleDelivery,
  normalizeSaleItems,
  resolveSaleDiscount,
  saleSubtotal,
  saleTaxFreeSubtotal,
  type InStoreDelivery,
  type InStoreItem,
  type InStoreMetal,
  type InStoreShippingChoice,
  type SaleDiscountInput,
} from '@/lib/in-store-sale';
import { normalizePersonName } from '@/lib/person-name';
import { normalizePhoneNumber } from '@/lib/phone';
import { cityLine, streetLine } from '@/lib/business-location';
import { validateUsShippingAddress } from '@/lib/us-address';
import { normalizeTaxExemptSaleInput, type TaxExemptSaleChoice } from '@/lib/tax-exempt';
import { WIRE_INSTRUCTIONS_MAX, normalizeWireInstructions, wireInstructionLines, type WireLine } from '@/lib/wire-details';
import { formatCurrency } from '@/types/sales';

/**
 * Zelle (owner, 2026-10-21): the owner's own number "for now" — the business
 * Zelle is waiting for approval. When it is approved, change THIS line only.
 */
export const ZELLE_PAY_TO = '(239) 304-6229';
/** Checks (owner, 2026-10-21). */
export const CHECK_PAYABLE_TO = 'Naples Estate Jewelry';
export const PAY_BY_PHONE = '(239) 404-8505';

/**
 * How long the Pay online link works: whole hours 1–720, picked per invoice
 * (owner, 2026-11-29 — was 3 / 7 / 14 days). Resend starts the same length
 * again; "Change deadline" on the invoice card sets a new one.
 */
export const REMOTE_LINK_HOURS_DEFAULT = REMOTE_LINK_HOURS_DEFAULT_SHARED;

/** A draft or request from before 2026-11-29 carried days (3 / 7 / 14) → hours. */
function legacyLinkDaysToHours(value: unknown): number | null {
  const days = Number(value);
  return [3, 7, 14].includes(days) ? days * 24 : null;
}
export const REMOTE_MESSAGE_MAX = IN_STORE_NOTE_MAX;

/** `wire` (owner, mockup 1 approved 2026-12-11): the bank lines print on the invoice; the reference is the order number. */
export type RemotePayOptions = { online: boolean; zelle: boolean; check: boolean; phone: boolean; wire: boolean };

export type RemoteSaleInput = {
  items: InStoreItem[];
  customer: { name: string; phone: string | null; email: string };
  delivery: InStoreDelivery;
  pay: RemotePayOptions;
  /** The bank lines for THIS invoice (prefilled from Settings, edited here); null unless `pay.wire`. */
  wireInstructions: string | null;
  linkHours: number;
  message: string | null;
  note: string | null;
  /** "Tax-exempt sale" (owner, 2026-10-27): no Florida tax on the invoice or the pay page. */
  taxExempt: TaxExemptSaleChoice | null;
  /** The Florida tax the certificate took off, as the invoice stands (no address = taxed). */
  taxNotCharged: number;
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
  /** The bullion part of the subtotal, left out of the tax (2026-11-24). */
  taxFree: number;
  taxable: number;
  /** "Discount" (2026-12-11): dollars off the items before tax, and the percent it was typed as (or null). */
  discount: number;
  discountPercent: number | null;
};

/**
 * The invoice's tax rule = the web checkout's: a pickup is taxed; a shipment
 * is taxed to a Florida address and not elsewhere. With no address yet (the
 * customer types it when paying) the invoice is drawn WITH Florida tax, so the
 * total can only go down once an out-of-state address is in.
 */
export function remoteChargesTax(method: 'pickup' | 'ship', state: string | null | undefined): boolean {
  if (method === 'pickup' || !state) return true;
  return inStoreChargesTax('ship', state);
}

export function remoteTotals(
  subtotal: number,
  delivery: Pick<InStoreDelivery, 'method'> & { shippingFee?: number },
  state: string | null | undefined,
  /** A tax-exempt invoice (owner, 2026-10-27): no Florida tax, whatever the address. */
  taxExempt = false,
  /** The bullion part of the subtotal (2026-11-24): never taxed. */
  taxFree = 0,
  /** "Discount" (2026-12-11): dollars off the items, before tax. */
  discount = 0,
) {
  return inStoreTotals(subtotal, {
    shippingFee: delivery.method === 'ship' ? delivery.shippingFee ?? 0 : 0,
    chargesTax: !taxExempt && remoteChargesTax(delivery.method, state),
    taxFree,
    discount,
  });
}

function text(value: unknown, max: number): string | null {
  const clean = String(value ?? '').replace(/\s+/g, ' ').trim();
  return clean ? clean.slice(0, max) : null;
}

export function normalizeRemoteSaleInput(body: unknown): { value: RemoteSaleInput } | { error: string } {
  const source = (body ?? {}) as Record<string, unknown>;

  const items = normalizeSaleItems(source);
  if ('error' in items) return items;
  const subtotal = saleSubtotal(items.value);

  const customer = normalizeSaleCustomer(source.customer, { phone: 'optional', email: 'required' });
  if ('error' in customer) return customer;

  const delivery = normalizeSaleDelivery(source.delivery, subtotal, { shipAddress: 'optional' });
  if ('error' in delivery) return delivery;

  const payRaw = (source.pay ?? {}) as Record<string, unknown>;
  const pay: RemotePayOptions = {
    online: payRaw.online === true,
    zelle: payRaw.zelle === true,
    check: payRaw.check === true,
    phone: payRaw.phone === true,
    wire: payRaw.wire === true,
  };
  if (!pay.online && !pay.zelle && !pay.check && !pay.phone && !pay.wire) return { error: 'Tick at least one way for the customer to pay.' };
  // Wire transfer: the invoice must carry bank lines — the sender's bank needs them.
  const wireInstructions = pay.wire ? normalizeWireInstructions(source.wireInstructions) : null;
  if (pay.wire && !wireInstructions) return { error: WIRE_INSTRUCTIONS_MISSING };

  const hours = source.linkHours !== undefined && source.linkHours !== null
    ? parseLinkHours(source.linkHours)
    : source.linkDays !== undefined && source.linkDays !== null
      ? legacyLinkDaysToHours(source.linkDays)
      : REMOTE_LINK_HOURS_DEFAULT;
  if (hours == null) return { error: 'Pick how long the link works — whole hours from 1 to 720.' };

  const message = String(source.message ?? '').trim();
  if (message.length > REMOTE_MESSAGE_MAX) return { error: `Keep the message under ${REMOTE_MESSAGE_MAX} characters.` };

  const taxExempt = normalizeTaxExemptSaleInput(source.taxExempt);
  if ('error' in taxExempt) return taxExempt;

  const discount = resolveSaleDiscount(source.discount, subtotal);
  if ('error' in discount) return discount;

  const taxFree = saleTaxFreeSubtotal(items.value);
  const owed = remoteTotals(subtotal, delivery.value, delivery.value.address?.state, false, taxFree, discount.value.amount);
  const totals = taxExempt.value ? remoteTotals(subtotal, delivery.value, delivery.value.address?.state, true, taxFree, discount.value.amount) : owed;
  return {
    value: {
      items: items.value,
      customer: { ...customer.value, email: customer.value.email as string },
      delivery: delivery.value,
      pay,
      wireInstructions,
      linkHours: hours,
      // Line breaks are kept in the message; runs of spaces are not.
      message: message ? message.replace(/[ \t]+/g, ' ') : null,
      note: text(source.note, IN_STORE_NOTE_MAX),
      taxExempt: taxExempt.value,
      taxNotCharged: taxExempt.value ? owed.tax : 0,
      ...totals,
      discountPercent: discount.value.percent,
    },
  };
}

// ---- Drafts (owner, 2026-10-21: "add save draft to the remote sale") -------
// "Save draft" keeps the form as typed in `remote_sale_drafts` — no order yet,
// so nothing shows in Orders. Any device can continue it; "Email invoice"
// from a draft deletes the draft. The form is cleaned and capped here so a
// stored draft can always be loaded back into the form.

export type RemoteDraftItem = {
  mode: 'listed' | 'unlisted';
  productId: string | null;
  title: string;
  metal: InStoreMetal;
  gramWeight: string;
  purity: string;
  price: string;
  photoUrl: string | null;
  /** "Bullion — no sales tax" (2026-11-24); a draft saved before it reopens unticked. */
  bullion?: boolean;
};

export type RemoteDraftForm = {
  items: RemoteDraftItem[];
  customer: { firstName: string; lastName: string; email: string; phone: string };
  delivery: {
    method: 'pickup' | 'ship';
    mailingOn: boolean;
    address: { line1: string; line2: string; city: string; state: string; zip: string };
    shipping: InStoreShippingChoice;
    customFee: string;
  };
  pay: RemotePayOptions;
  /** The wire lines as typed (2026-12-11); a draft saved before has none. */
  wireInstructions?: string;
  linkHours: number;
  message: string;
  /** "Receipt language" (2026-11-21); a draft saved before it reopens on English. */
  receiptLanguage?: 'en' | 'es';
  /** "Discount" (2026-12-11) as typed; a draft saved before has none. */
  discount?: SaleDiscountInput;
};

export type RemoteDraftCardData = { id: string; customer: string | null; itemCount: number; updatedAt: string };

function draftText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

/** Any stored or posted draft → a form the page can load. Never throws. */
export function sanitizeRemoteDraft(raw: unknown): RemoteDraftForm {
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const items = (Array.isArray(source.items) ? source.items : []).slice(0, SALE_ITEMS_MAX).map((value) => {
    const item = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
    const metal = IN_STORE_METALS.includes(item.metal as InStoreMetal) ? (item.metal as InStoreMetal) : 'Gold';
    const productId = draftText(item.productId, 120).trim();
    return {
      mode: item.mode === 'unlisted' ? 'unlisted' : 'listed',
      productId: productId || null,
      title: draftText(item.title, IN_STORE_TITLE_MAX),
      metal,
      gramWeight: draftText(item.gramWeight, 20),
      purity: draftText(item.purity, 20),
      price: draftText(item.price, 20),
      photoUrl: isSalePhotoUrl(item.photoUrl) ? item.photoUrl : null,
      bullion: item.bullion === true,
    } satisfies RemoteDraftItem;
  });
  const customer = (source.customer && typeof source.customer === 'object' ? source.customer : {}) as Record<string, unknown>;
  const delivery = (source.delivery && typeof source.delivery === 'object' ? source.delivery : {}) as Record<string, unknown>;
  const address = (delivery.address && typeof delivery.address === 'object' ? delivery.address : {}) as Record<string, unknown>;
  const pay = (source.pay && typeof source.pay === 'object' ? source.pay : {}) as Record<string, unknown>;
  const shipping = IN_STORE_SHIPPING_CHOICES.includes(delivery.shipping as InStoreShippingChoice) ? (delivery.shipping as InStoreShippingChoice) : 'insured';
  const hours = parseLinkHours(source.linkHours) ?? legacyLinkDaysToHours(source.linkDays) ?? REMOTE_LINK_HOURS_DEFAULT;
  return {
    items,
    customer: {
      firstName: draftText(customer.firstName, 80),
      lastName: draftText(customer.lastName, 80),
      email: draftText(customer.email, 160),
      phone: draftText(customer.phone, 40),
    },
    delivery: {
      method: delivery.method === 'ship' ? 'ship' : 'pickup',
      mailingOn: delivery.mailingOn === true,
      address: {
        line1: draftText(address.line1, 120),
        line2: draftText(address.line2, 60),
        city: draftText(address.city, 60),
        state: draftText(address.state, 20),
        zip: draftText(address.zip, 10),
      },
      shipping,
      customFee: draftText(delivery.customFee, 20),
    },
    // A draft saved with every box off reopens with the defaults (link + Zelle).
    pay: [pay.online, pay.zelle, pay.check, pay.phone, pay.wire].some((v) => v === true)
      ? { online: pay.online === true, zelle: pay.zelle === true, check: pay.check === true, phone: pay.phone === true, wire: pay.wire === true }
      : { online: true, zelle: true, check: false, phone: false, wire: false },
    wireInstructions: draftText(source.wireInstructions, WIRE_INSTRUCTIONS_MAX),
    linkHours: hours,
    message: draftText(source.message, REMOTE_MESSAGE_MAX),
    receiptLanguage: source.receiptLanguage === 'es' ? 'es' : 'en',
    discount: sanitizeDraftDiscount(source.discount),
  };
}

function sanitizeDraftDiscount(raw: unknown): SaleDiscountInput {
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return { kind: source.kind === 'percent' ? 'percent' : 'amount', value: draftText(source.value, 12) };
}

/** Something worth keeping: a name, an email, or an item with anything in it. */
export function remoteDraftHasContent(form: RemoteDraftForm): boolean {
  const { firstName, lastName, email } = form.customer;
  return Boolean(firstName.trim() || lastName.trim() || email.trim())
    || form.items.some((item) => Boolean(item.productId || item.title.trim() || item.price.trim() || item.photoUrl));
}

/** The columns stored beside the form, for the Instant Sale list. */
export function remoteDraftSummary(form: RemoteDraftForm): { customer_name: string | null; item_count: number } {
  const name = `${form.customer.firstName.trim()} ${form.customer.lastName.trim()}`.trim();
  const counted = form.items.filter((item) => Boolean(item.productId || item.title.trim() || item.price.trim()));
  return { customer_name: name || null, item_count: counted.length };
}

/** Every sale photo a draft names — the Storage clean-up keeps these. */
export function remoteDraftPhotoUrls(raw: unknown): string[] {
  return sanitizeRemoteDraft(raw).items.flatMap((item) => (item.photoUrl ? [item.photoUrl] : []));
}

export function remoteLinkExpiry(from: Date, hours: number): Date {
  return new Date(from.getTime() + hours * 60 * 60 * 1000);
}

/** The hours an invoice's link runs for: link_hours, else the older link_days. */
export function invoiceLinkHours(invoice: { link_hours?: number | null; link_days?: number | null }): number {
  const hours = parseLinkHours(invoice.link_hours);
  if (hours != null) return hours;
  const days = Number(invoice.link_days);
  return Number.isFinite(days) && days > 0 ? Math.min(days * 24, 720) : REMOTE_LINK_HOURS_DEFAULT;
}

/**
 * "Oct 28, 4:15 PM" in Naples time. The time is shown since links can run for
 * as little as one hour (2026-11-29); it was the date alone before.
 */
export function formatRemoteDue(iso: string | Date, isEs = false): string {
  const date = new Date(iso);
  const day = date.toLocaleDateString(isEs ? 'es-US' : 'en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
  const time = date.toLocaleTimeString(isEs ? 'es-US' : 'en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
  return `${day}, ${time}`;
}

// 'held' = the buyer paid online and the payment waits for the owner's review (2026-12-17).
export type RemoteInvoiceState = 'open' | 'expired' | 'paid' | 'held' | 'cancelled';

/** What the admin's invoice card shows. The pay link is admin-only data. */
export type RemoteInvoiceCardData = {
  id: string;
  orderId: string;
  orderNumber: string;
  customer: string;
  email: string | null;
  itemCount: number;
  total: number;
  ships: boolean;
  state: RemoteInvoiceState;
  expiresAt: string;
  sentCount: number;
  payUrl: string;
  payOnline: boolean;
  /** The invoice offers a wire (2026-12-11): the card's gold button is "Mark paid by wire". */
  payWire: boolean;
  /** "Customer sends label" (2026-12-11): the card says "label from customer". */
  customerLabel: boolean;
};


export function remoteInvoiceState(
  row: { cancelled_at: string | null; expires_at: string },
  order: { payment_status: string | null; order_status: string | null },
  now: Date = new Date(),
): RemoteInvoiceState {
  const paid = ['paid', 'partially_refunded', 'refunded'].includes(String(order.payment_status ?? '').toLowerCase());
  if (paid) return 'paid';
  if (String(order.payment_status ?? '').toLowerCase() === 'authorized') return 'held';
  if (row.cancelled_at || String(order.order_status ?? '').toLowerCase() === 'cancelled') return 'cancelled';
  if (new Date(row.expires_at).getTime() <= now.getTime()) return 'expired';
  return 'open';
}

/** The "Other ways to pay" lines, the same in the email and on the pay page. */
export function remoteOtherWays(pay: RemotePayOptions, orderNumber: string, isEs = false): string[] {
  const lines: string[] = [];
  if (isEs) {
    // A Spanish invoice (2026-11-21).
    if (pay.zelle) lines.push(`Zelle a ${ZELLE_PAY_TO}: escriba ${orderNumber} en la nota.`);
    if (pay.check) lines.push(`Cheque a nombre de ${CHECK_PAYABLE_TO}, enviado por correo a ${streetLine()}, ${cityLine()}, o entregado en el salón.`);
    if (pay.phone) lines.push(`Llame al ${PAY_BY_PHONE} para pagar con tarjeta.`);
    return lines;
  }
  if (pay.zelle) lines.push(`Zelle to ${ZELLE_PAY_TO} — put ${orderNumber} in the memo.`);
  if (pay.check) lines.push(`Check payable to ${CHECK_PAYABLE_TO}, mailed to ${streetLine()}, ${cityLine()}, or brought to the showroom.`);
  if (pay.phone) lines.push(`Call ${PAY_BY_PHONE} to pay by card.`);
  return lines;
}

// ---- Wire transfer (owner, mockup 1 approved 2026-12-11) --------------------

export const WIRE_INSTRUCTIONS_MISSING =
  'Type the wire instructions (bank, account name, routing, account number), or save them once in Admin → Settings → Wire transfer details.';

/** The wire block, the same in the email and on the pay page. */
export type RemoteWireBlock = {
  heading: string;
  /** The owner's lines, then Amount and Reference (the order number). */
  rows: WireLine[];
  /** "Put the reference on the wire, then email us once it is sent…" */
  note: string;
  /** The pay page's "Nothing is held" line. */
  held: string;
};

export function remoteWireBlock(instructions: string | null | undefined, total: number, orderNumber: string, isEs = false): RemoteWireBlock {
  const rows = [
    ...wireInstructionLines(instructions),
    { label: isEs ? 'Monto' : 'Amount', value: formatCurrency(total) },
    { label: isEs ? 'Referencia' : 'Reference', value: orderNumber },
  ];
  if (isEs) {
    return {
      heading: 'Pague por transferencia bancaria',
      rows,
      note: `Escriba la referencia en la transferencia y envíenos un correo a ${CUSTOMER_LABEL_EMAIL} cuando la haya enviado. La confirmamos con el banco y le enviamos su recibo pagado.`,
      held: 'No se reserva nada: las piezas siguen a la venta hasta que llegue la transferencia.',
    };
  }
  return {
    heading: 'Pay by wire transfer',
    rows,
    note: `Put the reference on the wire, then email us at ${CUSTOMER_LABEL_EMAIL} once it is sent. We confirm it with the bank and email your paid receipt.`,
    held: 'Nothing is held: the pieces stay for sale until the wire arrives.',
  };
}

/** What "Mark paid by wire" records beside the sale: the day the wire landed and the bank's reference, if any. */
export type WireReceipt = { receivedOn: string; memo: string | null };
export const WIRE_MEMO_MAX = 60;

/** Today in Naples as "YYYY-MM-DD" — the panel's default. */
export function naplesDateKey(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/**
 * `{ paidOn: 'YYYY-MM-DD', memo }` from the card's panel. The date must be a
 * real day, not in the future (a wire that has landed), and not before the
 * feature existed by more than a year — a typo guard, nothing more.
 */
export function normalizeWireReceipt(body: unknown, now: Date = new Date()): { value: WireReceipt } | { error: string } {
  const source = (body ?? {}) as Record<string, unknown>;
  const raw = String(source.paidOn ?? '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) return { error: 'Enter the date the wire was received.' };
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return { error: 'That date does not exist.' };
  if (raw > naplesDateKey(now)) return { error: 'The date received cannot be in the future.' };
  if (year < now.getUTCFullYear() - 1) return { error: 'Check the year on the date received.' };
  const memo = String(source.memo ?? '').replace(/\s+/g, ' ').trim().slice(0, WIRE_MEMO_MAX);
  return { value: { receivedOn: raw, memo: memo || null } };
}

/** "Dec 11, 2026" / "11 de diciembre de 2026" from a "YYYY-MM-DD" key (no time zone shift). */
export function formatWireDate(dateKey: string | null | undefined, isEs = false): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateKey ?? ''));
  if (!match) return '';
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12));
  return date.toLocaleDateString(isEs ? 'es-US' : 'en-US', { month: isEs ? 'long' : 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/** orders.payment_reference for a wire: "Invoice · Wire transfer · received Dec 11, 2026 · FH-2291". */
export function wireReceiptReference(receipt: WireReceipt, prefix: 'Invoice' | 'In store' = 'Invoice'): string {
  return `${prefix} · Wire transfer · received ${formatWireDate(receipt.receivedOn)}${receipt.memo ? ` · ${receipt.memo}` : ''}`;
}

/**
 * Wire transfer everywhere (owner, 2026-12-11): when any part of a sale's
 * payments is a wire, the body carries `wire: { paidOn, memo }` (the
 * payments editor sends it; the invoice card's "Mark paid by wire" sends the
 * two fields at the top). No wire part → null, nothing asked.
 */
export function saleWireReceipt(body: unknown, payments: readonly { method: string }[], now: Date = new Date()): { value: WireReceipt | null } | { error: string } {
  if (!payments.some((part) => part.method === 'wire')) return { value: null };
  const source = (body ?? {}) as Record<string, unknown>;
  return normalizeWireReceipt(source.wire && typeof source.wire === 'object' ? source.wire : source, now);
}

/** `payment_response.wire` as `recordOfflinePayment` stores it. */
export function wireReceiptColumn(receipt: WireReceipt | null): { received_on: string; memo: string | null } | null {
  return receipt ? { received_on: receipt.receivedOn, memo: receipt.memo } : null;
}

/** `payment_response.wire` read back (`WIRE_RECEIPT_COLUMN`), or null. */
export function readWireReceipt(value: unknown): WireReceipt | null {
  if (!value || typeof value !== 'object') return null;
  const source = value as Record<string, unknown>;
  const receivedOn = typeof source.received_on === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(source.received_on) ? source.received_on : null;
  if (!receivedOn) return null;
  const memo = typeof source.memo === 'string' && source.memo.trim() ? source.memo.trim().slice(0, WIRE_MEMO_MAX) : null;
  return { receivedOn, memo };
}

/** Select alias for the wire receipt, never the whole payment_response (like `SPLIT_PAYMENTS_COLUMN`). */
export const WIRE_RECEIPT_COLUMN = 'wire_receipt:payment_response->wire';

/** The paid receipt's line: "Paid in full by wire transfer on Dec 11, 2026 · ref FH-2291 — thank you." */
export function wirePaidNote(receipt: WireReceipt | null, isEs = false): string {
  const day = receipt ? formatWireDate(receipt.receivedOn, isEs) : '';
  const ref = receipt?.memo ? ` · ref. ${receipt.memo}` : '';
  if (isEs) return `Pagado en su totalidad por transferencia bancaria${day ? ` el ${day}` : ''}${ref}. ¡Gracias!`;
  return `Paid in full by wire transfer${day ? ` on ${day}` : ''}${receipt?.memo ? ` · ref ${receipt.memo}` : ''} — thank you.`;
}

/** The private pay page; a Spanish invoice links straight to its Spanish page (2026-11-21). */
export function remotePayUrl(siteUrl: string, token: string, isEs = false): string {
  return `${siteUrl.replace(/\/$/, '')}${isEs ? '/es' : ''}/pay/${encodeURIComponent(token)}`;
}

export type PayPageAddress = { line1: string; line2: string | null; city: string; state: string; postalCode: string };

export type PayPageCustomer = { name: string; email: string; phone: string; address: PayPageAddress | null };

/**
 * What the customer types on the pay page: name, email and cell always (the
 * receipt and the order's contact), the address only on a shipped invoice.
 */
export function normalizePayPageCustomer(
  raw: unknown,
  ships: boolean,
  isEs = false,
): { value: PayPageCustomer } | { error: string } {
  const source = (raw ?? {}) as Record<string, unknown>;
  const name = normalizePersonName(`${String(source.first_name ?? '')} ${String(source.last_name ?? '')}`);
  if (!name) return { error: isEs ? 'Escriba su nombre y apellido.' : 'Enter your first and last name.' };
  const email = String(source.email ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: isEs ? 'Escriba un correo electrónico válido.' : 'Enter a valid email address.' };
  const phone = normalizePhoneNumber(String(source.phone ?? ''));
  if (!phone) return { error: isEs ? 'Escriba un número de celular válido.' : 'Enter a valid cell number.' };
  if (!ships) return { value: { name, email, phone, address: null } };

  const result = validateUsShippingAddress({
    line1: String(source.address_line1 ?? ''),
    line2: String(source.address_line2 ?? ''),
    city: String(source.city ?? ''),
    state: String(source.state ?? ''),
    postalCode: String(source.postal_code ?? ''),
    country: 'United States',
  });
  if (!result.address) return { error: result.error };
  const a = result.address;
  return {
    value: {
      name,
      email,
      phone,
      address: { line1: a.line1.slice(0, 120), line2: a.line2 ? a.line2.slice(0, 60) : null, city: a.city.slice(0, 60), state: a.state, postalCode: a.postalCode },
    },
  };
}

/**
 * The total for the address the customer has typed. Until a state is in, a
 * shipment shows WITH Florida tax — the figure the invoice email printed — so
 * the number only ever goes down (out of state), never up.
 */
export function payPageTotals(
  order: { subtotal: number; shipping_fee: number; shipping_method: string | null; tax_exempt?: boolean; discount?: number | null },
  state: string | null,
  /** The invoice's bullion lines (2026-11-24, `loadBullionTaxFree`): never taxed. */
  taxFree = 0,
) {
  const ships = order.shipping_method === 'shipping';
  return inStoreTotals(round2(order.subtotal), {
    shippingFee: ships ? order.shipping_fee : 0,
    // A tax-exempt invoice carries no Florida tax at any address.
    chargesTax: !order.tax_exempt && (ships ? remoteChargesTax('ship', state) : true),
    taxFree,
    // The invoice's "Discount" (2026-12-11): the same dollars at any address.
    discount: Math.max(0, Number(order.discount ?? 0)),
  });
}
