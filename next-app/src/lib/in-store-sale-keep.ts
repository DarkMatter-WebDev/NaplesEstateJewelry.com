import {
  IN_STORE_NOTE_MAX,
  IN_STORE_PAYMENT_METHODS,
  SALE_PAYMENTS_MAX,
  parseInStorePrice,
  type InStorePaymentMethod,
  type SaleDiscountInput,
} from '@/lib/in-store-sale';
import { WIRE_MEMO_MAX, naplesDateKey, sanitizeRemoteDraft, type RemoteDraftForm, type RemoteDraftItem } from '@/lib/remote-sale';
import { KEPT_SALE_KEY } from '@/lib/kept-sale-storage';
import { TAX_CERT_TYPES, type TaxCertType } from '@/lib/tax-exempt';

/**
 * "Pick up where you left off?" on the In-store sale (owner, batch 1 mockup 1,
 * 2026-12-25). The form as typed is kept in THIS browser only, so a refresh or
 * a wrong click does not lose a sale. It goes away when the sale is recorded,
 * on Clear / Start fresh, on sign-out, and after 24 hours.
 *
 * ⛔ Never kept: item photos, the tax certificate photo, and anything from
 * "ID on file" (ID photo, fingerprint, their links). The form says which photos
 * to add again. Everything read back is cleaned here; it never throws.
 */

export const KEPT_SALE_MS = 24 * 60 * 60 * 1000;

export type KeptSaleTax = {
  enabled: boolean;
  certificateId: string | null;
  pickedHasCopy: boolean;
  certType: TaxCertType | '';
  businessName: string;
  certNumber: string;
  expiresOn: string;
  flAuthNumber: string;
  physicalCopySeen: boolean;
  paperCopyKept: boolean;
  saveForNextTime: boolean;
  aiState: string | null;
  numberNeedsCheck: boolean;
};

export type KeptSaleForm = {
  /** `photoUrl` is always null: photos are not kept. */
  items: RemoteDraftItem[];
  customer: RemoteDraftForm['customer'];
  delivery: RemoteDraftForm['delivery'];
  discount: SaleDiscountInput;
  receiptLanguage: 'en' | 'es';
  emailCopy: boolean;
  payments: {
    paidBy: InStorePaymentMethod;
    split: boolean;
    lines: { method: InStorePaymentMethod; amount: string; typed: boolean }[];
    wire: { paidOn: string; memo: string };
  };
  note: string;
  tax: KeptSaleTax;
  /** Which items (1-based) had a photo, and whether the certificate did: named so they can be added again. */
  itemPhotos: number[];
  certificatePhoto: boolean;
};

export type KeptSale = {
  savedAt: number;
  /** Record was pressed and no answer came back: the sale may already be in Orders. */
  recordPressed: boolean;
  form: KeptSaleForm;
};

function obj(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function text(value: unknown, max: number): string {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

function method(value: unknown): InStorePaymentMethod {
  return IN_STORE_PAYMENT_METHODS.includes(value as InStorePaymentMethod) ? (value as InStorePaymentMethod) : 'zettle';
}

function dateKey(value: unknown): string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
}

export function sanitizeKeptSaleForm(raw: unknown): KeptSaleForm {
  const source = obj(raw);
  const shared = sanitizeRemoteDraft(source);
  const payments = obj(source.payments);
  const wire = obj(payments.wire);
  const tax = obj(source.tax);
  const lines = (Array.isArray(payments.lines) ? payments.lines : []).slice(0, SALE_PAYMENTS_MAX).map((value) => {
    const line = obj(value);
    return { method: method(line.method), amount: text(line.amount, 20), typed: line.typed === true };
  });
  return {
    items: shared.items.map((item) => ({ ...item, photoUrl: null })),
    customer: shared.customer,
    delivery: shared.delivery,
    discount: shared.discount ?? { kind: 'amount', value: '' },
    receiptLanguage: shared.receiptLanguage ?? 'en',
    emailCopy: source.emailCopy === true,
    payments: {
      paidBy: method(payments.paidBy),
      split: payments.split === true && lines.length > 0,
      lines,
      wire: { paidOn: dateKey(wire.paidOn) || naplesDateKey(), memo: text(wire.memo, WIRE_MEMO_MAX) },
    },
    note: text(source.note, IN_STORE_NOTE_MAX),
    tax: {
      enabled: tax.enabled === true,
      certificateId: text(tax.certificateId, 80) || null,
      pickedHasCopy: tax.pickedHasCopy !== false,
      certType: TAX_CERT_TYPES.includes(tax.certType as TaxCertType) ? (tax.certType as TaxCertType) : '',
      businessName: text(tax.businessName, 200),
      certNumber: text(tax.certNumber, 60),
      expiresOn: dateKey(tax.expiresOn),
      flAuthNumber: text(tax.flAuthNumber, 60),
      physicalCopySeen: tax.physicalCopySeen === true,
      paperCopyKept: tax.paperCopyKept === true,
      saveForNextTime: tax.saveForNextTime !== false,
      aiState: text(tax.aiState, 40) || null,
      numberNeedsCheck: tax.numberNeedsCheck === true,
    },
    itemPhotos: (Array.isArray(source.itemPhotos) ? source.itemPhotos : []).filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= shared.items.length),
    certificatePhoto: source.certificatePhoto === true,
  };
}

function itemTyped(item: RemoteDraftItem): boolean {
  return Boolean(item.productId || item.title.trim() || item.price.trim() || item.gramWeight.trim() || item.purity.trim());
}

/** Something worth keeping: a blank form (or only a chip changed) is not. */
export function keptSaleHasContent(form: KeptSaleForm): boolean {
  return Object.values(form.customer).some((value) => value.trim())
    || Object.values(form.delivery.address).some((value) => value.trim())
    || Boolean(form.note.trim())
    || form.itemPhotos.length > 0
    || form.items.some(itemTyped);
}

/** "Dana Sample · 2 items · $1,460.00 · today 11:42 AM", in parts so the time never breaks across lines. */
export function keptSaleSummary(kept: KeptSale, now: Date): { sale: string; when: string } {
  const { customer, items } = kept.form;
  const name = `${customer.firstName.trim()} ${customer.lastName.trim()}`.trim() || 'No name yet';
  const count = items.filter(itemTyped).length;
  const prices = items.map((item) => parseInStorePrice(item.price)).filter((value): value is number => value != null);
  const total = prices.reduce((sum, value) => sum + value, 0);
  const parts = [
    name,
    `${count} item${count === 1 ? '' : 's'}`,
    ...(prices.length > 0 ? [total.toLocaleString('en-US', { style: 'currency', currency: 'USD' })] : []),
  ];
  const saved = new Date(kept.savedAt);
  const time = saved.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
  return { sale: parts.join(' · '), when: `${naplesDateKey(saved) === naplesDateKey(now) ? 'today' : 'yesterday'} ${time}` };
}

/** The stored text → the kept sale; null when there is none, it is damaged, blank, or older than 24 hours. */
export function parseKeptSale(raw: string | null, now: number): KeptSale | null {
  if (!raw) return null;
  try {
    const source = obj(JSON.parse(raw));
    const savedAt = Number(source.savedAt);
    if (!Number.isFinite(savedAt) || savedAt <= 0 || savedAt > now + 60_000 || now - savedAt >= KEPT_SALE_MS) return null;
    const form = sanitizeKeptSaleForm(source.form);
    return keptSaleHasContent(form) ? { savedAt, recordPressed: source.recordPressed === true, form } : null;
  } catch {
    return null;
  }
}

/** Read it, and erase it when it is no longer any use (so a customer's details do not linger). */
export function readKeptSale(now = Date.now()): KeptSale | null {
  try {
    const raw = window.localStorage.getItem(KEPT_SALE_KEY);
    const kept = parseKeptSale(raw, now);
    if (raw && !kept) window.localStorage.removeItem(KEPT_SALE_KEY);
    return kept;
  } catch {
    return null;
  }
}

export function writeKeptSale(form: KeptSaleForm, recordPressed: boolean, now = Date.now()): void {
  try {
    // Cleaned on the way in too: nothing outside the list above can be stored.
    window.localStorage.setItem(KEPT_SALE_KEY, JSON.stringify({ savedAt: now, recordPressed, form: sanitizeKeptSaleForm(form) } satisfies KeptSale));
  } catch {
    // Private window or full storage: the form simply works as it did before.
  }
}
