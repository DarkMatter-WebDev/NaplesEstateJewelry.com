// Admin → Orders → ✎ Edit order on an Instant Sale order (owner, reopen mockup
// 3 "Yes, build it", 2026-12-11): the ORIGINAL form — In-store sale, Remote
// invoice or Trade-in sale — opens filled in exactly as saved, every field can
// change, and Save writes to the SAME order (no new number) through the edit
// engine (lib/order-edit.ts). Web-checkout orders keep the small Edit order
// window (no admin form ever made them).
//
// This file is the pure part the forms, the engine and the tests share:
// - `SaleEditExtras`: the sale-form-only fields a save carries on the edit body
//   (`sale: { … }`) — the free note, the receipt language, the discount as a
//   percent, a certificate for a sale that had none, the invoice's options.
// - the automatic internal note ("In-store sale · Cash · recorded by …") and
//   how it is rewritten to match the edit, the free note kept apart.
// - `inferShippingChoice`: the shipping chip a saved fee came from.
import type { BuyReceiptRow } from '@/lib/buy-receipts';
import { normalizeOrderLanguage, type OrderLanguage } from '@/lib/order-language';
import type { OrderEditRules, OrderEditState } from '@/lib/order-edit';
import {
  IN_STORE_NOTE_MAX,
  IN_STORE_SHIPPING_CHOICES,
  IN_STORE_SHIPPING_LABELS,
  inStoreTableShippingFee,
  saleDiscountNote,
  tradeNoTaxNote,
  type InStoreShippingChoice,
} from '@/lib/in-store-sale';
import { parseLinkHours } from '@/lib/link-hours';
import { REMOTE_MESSAGE_MAX, WIRE_INSTRUCTIONS_MISSING, type RemoteInvoiceState, type RemotePayOptions } from '@/lib/remote-sale';
import { normalizeTaxExemptSaleInput, type TaxExemptSaleChoice } from '@/lib/tax-exempt';
import { normalizeWireInstructions } from '@/lib/wire-details';
import { formatCurrency } from '@/types/sales';

/** Which Instant Sale form made an order — and so which one reopens it. */
export type SaleFormKind = 'in_store' | 'remote' | 'trade';

export const SALE_FORM_PATH: Record<SaleFormKind, string> = {
  in_store: 'in-store',
  remote: 'remote',
  trade: 'trade',
};

/** The Remote invoice as saved, for the reopened Remote form. */
export type SaleEditInvoice = {
  id: string;
  pay: RemotePayOptions;
  wireInstructions: string;
  linkHours: number;
  message: string;
  expiresAt: string;
  sentCount: number;
  state: RemoteInvoiceState;
  payUrl: string;
};

/**
 * A saved Instant Sale order, read back for its form (`loadSaleForEdit` in
 * lib/sale-edit-server.ts). `state` is the edit engine's "before"; the rest is
 * what the engine does not carry but the form shows and edits.
 */
export type SaleEditSource = {
  orderId: string;
  orderNumber: string;
  createdAt: string | null;
  kind: SaleFormKind;
  state: OrderEditState;
  rules: OrderEditRules;
  /** The totals as saved — the "before" of the FL sales tax / Total lines. */
  saved: { subtotal: number; discount: number; shippingFee: number; tax: number; total: number };
  paymentStatus: string | null;
  /** "In store · Cash", "Invoice · Zelle", "Not paid yet", "PayPal"… */
  paymentLabel: string;
  /** Who recorded / sent it, off the internal note ('' when unknown). */
  recordedBy: string;
  receiptLanguage: OrderLanguage;
  /** The owner's free note (the automatic part left out). */
  note: string;
  /** The order discount as a percent when it was typed as one (read off the note), else null. */
  discountPercent: number | null;
  /** "Resale ··6789" when a certificate is on the order (an exemption, once on, stays), else null. */
  exempt: string | null;
  customerLabel: boolean;
  shippingChoice: InStoreShippingChoice;
  invoice: SaleEditInvoice | null;
  /** A Trade-in sale: its buy receipt, for the paper on the left. */
  tradeReceipt: BuyReceiptRow | null;
};

/**
 * Which Instant Sale form made this order — null for a web-checkout order,
 * which keeps the small Edit order window (owner decision 1, 2026-12-11).
 */
export function saleFormKind(order: { payment_method: string | null; remote_invoice?: boolean; web_link?: boolean; trade_in?: unknown; internal_notes?: string | null }): SaleFormKind | null {
  if (order.trade_in) return 'trade';
  if (order.web_link) return null;
  const method = String(order.payment_method ?? '').toLowerCase();
  const notes = String(order.internal_notes ?? '');
  if (order.remote_invoice === true || method === 'invoice' || method.startsWith('remote_') || notes.startsWith('Remote sale ·')) return 'remote';
  if (method.startsWith('in_store_') || notes.startsWith('In-store sale ·')) return 'in_store';
  return null;
}

/** The Remote invoice's own fields, on an edit of a Remote sale. */
export type SaleEditInvoiceExtras = {
  pay: RemotePayOptions;
  wireInstructions: string | null;
  linkHours: number;
  message: string | null;
  /** "Save & resend invoice": a fresh invoice email after the save (unpaid invoices only). */
  resend: boolean;
};

export type SaleEditExtras = {
  kind: SaleFormKind;
  /** The free note (the order's internal note minus the automatic part). */
  note: string;
  receiptLanguage: OrderLanguage;
  /** The order discount as typed: a percent, or null for dollars. The dollars are on the edit state. */
  discountPercent: number | null;
  /**
   * The automatic "Ship · …" segment of the internal note: the text for a shipped
   * sale, null for a pickup, undefined to leave the saved segment alone.
   */
  deliveryNote?: string | null;
  /** A certificate for a sale that had no exemption yet (an exemption, once on, stays). */
  taxExempt: TaxExemptSaleChoice | null;
  /** "Customer sends label" (a Remote sale's shipping choice); undefined = leave as saved. */
  customerLabel?: boolean;
  invoice: SaleEditInvoiceExtras | null;
};

const KINDS: readonly SaleFormKind[] = ['in_store', 'remote', 'trade'];

/** `body.sale`, checked; `{ value: null }` when the body has none (the small Edit order window). */
export function readSaleEditExtras(body: unknown): { value: SaleEditExtras | null } | { error: string } {
  const source = body && typeof body === 'object' ? (body as Record<string, unknown>).sale : null;
  if (!source || typeof source !== 'object') return { value: null };
  const s = source as Record<string, unknown>;
  const kind = String(s.kind ?? '') as SaleFormKind;
  if (!KINDS.includes(kind)) return { error: 'Which sale form this is was not sent. Reload the page and try again.' };

  const note = String(s.note ?? '').replace(/\s+/g, ' ').trim().slice(0, IN_STORE_NOTE_MAX);
  const percentRaw = s.discountPercent;
  const percent = typeof percentRaw === 'number' && Number.isFinite(percentRaw) && percentRaw > 0 && percentRaw <= 100 ? Math.round(percentRaw * 100) / 100 : null;
  const taxExempt = normalizeTaxExemptSaleInput(s.taxExempt);
  if ('error' in taxExempt) return taxExempt;

  let invoice: SaleEditInvoiceExtras | null = null;
  if (s.invoice && typeof s.invoice === 'object') {
    const i = s.invoice as Record<string, unknown>;
    const payRaw = (i.pay ?? {}) as Record<string, unknown>;
    const pay: RemotePayOptions = {
      online: payRaw.online === true,
      zelle: payRaw.zelle === true,
      check: payRaw.check === true,
      phone: payRaw.phone === true,
      wire: payRaw.wire === true,
    };
    if (!pay.online && !pay.zelle && !pay.check && !pay.phone && !pay.wire) return { error: 'Tick at least one way for the customer to pay.' };
    const wireInstructions = pay.wire ? normalizeWireInstructions(i.wireInstructions) : null;
    if (pay.wire && !wireInstructions) return { error: WIRE_INSTRUCTIONS_MISSING };
    const linkHours = parseLinkHours(i.linkHours);
    if (linkHours == null) return { error: 'Pick how long the link works — whole hours from 1 to 720.' };
    const message = String(i.message ?? '').trim();
    if (message.length > REMOTE_MESSAGE_MAX) return { error: `Keep the message under ${REMOTE_MESSAGE_MAX} characters.` };
    invoice = { pay, wireInstructions, linkHours, message: message ? message.replace(/[ \t]+/g, ' ') : null, resend: i.resend === true };
  }

  return {
    value: {
      kind,
      note,
      receiptLanguage: normalizeOrderLanguage(s.receiptLanguage),
      discountPercent: percent,
      deliveryNote: s.deliveryNote === undefined ? undefined : s.deliveryNote === null ? null : String(s.deliveryNote).trim() || null,
      taxExempt: taxExempt.value,
      customerLabel: typeof s.customerLabel === 'boolean' ? s.customerLabel : undefined,
      invoice,
    },
  };
}

// ---- The internal note -----------------------------------------------------------
// Every sale route writes `orders.internal_notes` as segments joined by " | ":
// the automatic part first (what kind of sale, how it was paid, who recorded it,
// the delivery, the exemption, the discount, the bullion lines), the free note
// typed in the form last. On an edit the automatic part is written again from
// the new state; the exemption segment is kept (the certificate is on file);
// the free note is whatever the form now says.

export const SALE_NOTE_SEPARATOR = ' | ';

/** Segments the sale routes write themselves — never the owner's words. */
const AUTOMATIC_SEGMENT = /^(In-store sale · |Remote sale · |Trade-in sale · |Paid to the seller: |recorded by |sent by |Ship · |Tax-exempt · |Discount \$|Discount \d|Bullion, no FL tax: |Trade-in, no FL tax on \$)/;

export function splitSaleNote(notes: string | null | undefined): string[] {
  return String(notes ?? '').split(SALE_NOTE_SEPARATOR).map((part) => part.trim()).filter(Boolean);
}

/** The owner's own note on a sale order: every segment the routes did not write. */
export function saleFreeNote(notes: string | null | undefined): string {
  return splitSaleNote(notes).filter((part) => !AUTOMATIC_SEGMENT.test(part)).join(SALE_NOTE_SEPARATOR);
}

/** The "Tax-exempt · …" segment as saved, or null. */
export function saleExemptSegment(notes: string | null | undefined): string | null {
  return splitSaleNote(notes).find((part) => part.startsWith('Tax-exempt · ')) ?? null;
}

/** The percent an order discount was typed as, read off the saved "Discount 10% ($120.00)" segment; null for dollars or none. */
export function saleDiscountPercentFromNote(notes: string | null | undefined): number | null {
  const segment = splitSaleNote(notes).find((part) => part.startsWith('Discount '));
  const match = segment ? /^Discount (\d+(?:\.\d+)?)% \(/.exec(segment) : null;
  return match ? Number(match[1]) : null;
}

/** The "Ship · …" segment as saved, or null (a pickup). */
export function saleDeliverySegment(notes: string | null | undefined): string | null {
  return splitSaleNote(notes).find((part) => part.startsWith('Ship · ')) ?? null;
}

export type SaleNoteParts = {
  /** The leading segment(s): "In-store sale · Cash · recorded by …"; undefined keeps the saved ones. */
  head?: string[];
  /** "Ship · Insured shipping $25.00", null for a pickup; undefined keeps the saved segment. */
  deliveryNote?: string | null;
  /** "Tax-exempt · Resale ··6789" for an exemption added by this edit; the saved one is kept either way. */
  exemptNote?: string | null;
  /** The order discount in dollars and, when typed as one, the percent. */
  discount: { amount: number; percent: number | null };
  /** The bullion lines left out of the tax. */
  bullion: readonly { title: string; price: number }[];
  /** The items ticked "Trade-in — no sales tax" and the dollars left out (2026-12-20). */
  tradeNoTax?: { titles: readonly string[]; amount: number };
  /** The owner's free note. */
  note: string;
};

/** "Bullion, no FL tax: 1 oz Eagle $2,900.00; …" — the same words the routes write (`bullionInternalNote`). */
export function saleBullionNote(lines: readonly { title: string; price: number }[]): string | null {
  if (lines.length === 0) return null;
  return `Bullion, no FL tax: ${lines.map((line) => `${line.title} ${formatCurrency(line.price)}`).join('; ')}`;
}

/** The internal note after an edit: the automatic part rewritten, the free note as typed. */
export function rewriteSaleNote(existing: string | null | undefined, parts: SaleNoteParts): string | null {
  const saved = splitSaleNote(existing);
  const head = parts.head ?? saved.filter((part) => /^(In-store sale · |Remote sale · |Trade-in sale · |Paid to the seller: |recorded by |sent by )/.test(part));
  const delivery = parts.deliveryNote === undefined ? saleDeliverySegment(existing) : parts.deliveryNote;
  const exempt = saleExemptSegment(existing) ?? parts.exemptNote ?? null;
  const out = [...head, delivery, exempt, saleDiscountNote(parts.discount), saleBullionNote(parts.bullion), parts.tradeNoTax ? tradeNoTaxNote(parts.tradeNoTax.titles, parts.tradeNoTax.amount) : null, parts.note.trim() || null].filter((part): part is string => Boolean(part));
  return out.length > 0 ? out.join(SALE_NOTE_SEPARATOR) : null;
}

/** The "recorded by …" / "sent by …" email on a saved head, so an edit keeps who recorded the sale. */
export function saleRecordedBy(notes: string | null | undefined, fallback: string | null): string {
  const match = /(?:recorded by|sent by) ([^|]+)/.exec(String(notes ?? ''));
  return match ? match[1].trim() : fallback ?? '';
}

/** The In-store head: "In-store sale · Cash · recorded by …" (`app/api/admin/in-store-sales/route.ts`). */
export function inStoreNoteHead(paidByLabel: string, recordedBy: string): string[] {
  return [`In-store sale · ${paidByLabel} · recorded by ${recordedBy}`];
}

/** The "Ship · …" segment for a shipped sale (the route's words), null for a pickup. */
export function saleDeliveryNote(delivery: { method: 'pickup' | 'ship'; shipping: InStoreShippingChoice; shippingFee: number; hasAddress: boolean }): string | null {
  if (delivery.method !== 'ship') return null;
  return `Ship · ${IN_STORE_SHIPPING_LABELS[delivery.shipping]} ${formatCurrency(delivery.shippingFee)}${delivery.hasAddress ? '' : ' · address from the customer'}`;
}

// ---- Reading a saved order back into the form -------------------------------------

/**
 * The shipping chip a saved order's fee came from: the table price of Insured or
 * Express at that subtotal, "Customer sends label" when so marked, "No shipping
 * charge" at $0, otherwise Custom. The saved note names the choice when it is
 * there, and wins.
 */
export function inferShippingChoice(input: { subtotal: number; shippingFee: number; customerLabel: boolean; notes?: string | null }): InStoreShippingChoice {
  const segment = saleDeliverySegment(input.notes);
  if (segment) {
    for (const choice of IN_STORE_SHIPPING_CHOICES) {
      if (segment.startsWith(`Ship · ${IN_STORE_SHIPPING_LABELS[choice]} `)) return choice;
    }
  }
  if (input.customerLabel) return 'customer_label';
  const fee = Math.round(input.shippingFee * 100) / 100;
  if (fee === 0) return 'none';
  for (const choice of ['insured', 'express'] as const) {
    const table = inStoreTableShippingFee(choice, input.subtotal);
    if (table != null && Math.round(table * 100) / 100 === fee) return choice;
  }
  return 'custom';
}

/** "Online, Zelle, Wire transfer" — the invoice's ways to pay, for the change list. */
export function remotePayOptionsText(pay: RemotePayOptions): string {
  const names = [pay.online && 'Online', pay.zelle && 'Zelle', pay.check && 'Check', pay.phone && 'By phone', pay.wire && 'Wire transfer'].filter((name): name is string => Boolean(name));
  return names.length > 0 ? names.join(', ') : '—';
}

/** "Chris Surette" → first "Chris", last "Surette" (a one-word name is all first). */
export function splitCustomerName(name: string | null | undefined): { firstName: string; lastName: string } {
  const words = String(name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { firstName: '', lastName: '' };
  if (words.length === 1) return { firstName: words[0], lastName: '' };
  return { firstName: words.slice(0, -1).join(' '), lastName: words[words.length - 1] };
}
