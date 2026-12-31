import { IN_STORE_METALS, SALE_TRADE_CREDIT, parseInStorePrice, type InStoreMetal, type SalePaymentPart } from '@/lib/in-store-sale';
import { round2 } from '@/lib/checkout-pricing';
import { EMPTY_ADDRESS, type EditItem, type EditableAddress } from '@/lib/order-edit';
import type { WireReceipt } from '@/lib/remote-sale';
import { naplesDateKey } from '@/lib/remote-sale';
import { newSaleItem, type InStoreProduct, type SaleItemDraft } from './SaleItemsEditor';
import { newSalePayments, type EditorPaymentMethod, type SalePaymentsDraft } from './SalePaymentsEditor';
import { newSaleDiscount, type SaleDiscountDraft } from './SaleDiscountRow';
import { EMPTY_SALE_ADDRESS, type SaleAddressDraft } from './SaleDeliverySection';

/**
 * The saved order → the Instant Sale forms' own state, and back (owner,
 * 2026-12-11: "✎ Edit order" reopens the original form, every box as saved).
 * Pure; shared by the In-store, Remote and Trade-in forms.
 */

/** The listing's own photo; when it is not known (the listing is gone), the one saved on the order. */
function listingPhotoOf(item: EditItem): string | null {
  return item.listingPhoto !== undefined ? item.listingPhoto : item.details?.photoUrl ?? null;
}

/** A photo taken for this sale; null = the order shows the listing's own. */
function ownPhotoOf(item: EditItem): string | null {
  const saved = item.details?.photoUrl ?? null;
  return saved === listingPhotoOf(item) ? null : saved;
}

/** A listed piece already on the order: the form shows it from the order's snapshot — it is sold (or held), so it is not in the for-sale list. */
function productFromLine(item: EditItem): InStoreProduct {
  const photo = listingPhotoOf(item);
  return {
    id: item.productId as string,
    title: item.title,
    status: 'sold',
    quantity: 0,
    inventory_number: item.inventoryNumber ?? null,
    category: '',
    metal_variant: item.details?.metal ?? null,
    purity: item.details?.purity ?? null,
    gram_weight: item.details?.gramWeight ?? null,
    weight_grams: null,
    price_mode: 'manual',
    pricing_multiplier: null,
    manual_price_label: null,
    asking_price: item.price,
    sold_price: item.price,
    image_urls: photo ? [photo] : null,
    images: null,
    jewelry_type: null,
  } as unknown as InStoreProduct;
}

function metalOf(value: string | null | undefined): InStoreMetal {
  const found = IN_STORE_METALS.find((metal) => metal.toLowerCase() === String(value ?? '').trim().toLowerCase());
  // "Other" is saved as no metal (`buildSaleItemPayloads`), so no metal reads back as Other, never as Gold.
  return found ?? 'Other';
}

/** The order's live lines as the items editor's cards, each remembering its `order_items` row. */
export function saleItemsFromEdit(items: EditItem[], products: InStoreProduct[]): SaleItemDraft[] {
  const live = items.filter((item) => !item.removed);
  if (live.length === 0) return [newSaleItem()];
  return live.map((item) => {
    const base = newSaleItem();
    if (item.productId) {
      const selected = products.find((product) => product.id === item.productId) ?? productFromLine(item);
      return { ...base, lineId: item.id, mode: 'listed', selected, price: String(item.price), photoUrl: ownPhotoOf(item), bullion: item.bullion, tradeNoTax: item.tradeNoTax };
    }
    return {
      ...base,
      lineId: item.id,
      mode: 'unlisted',
      title: item.title,
      metal: metalOf(item.details?.metal),
      gramWeight: item.details?.gramWeight != null ? String(item.details.gramWeight) : '',
      purity: item.details?.purity ?? '',
      price: String(item.price),
      photoUrl: item.details?.photoUrl ?? null,
      bullion: item.bullion,
      tradeNoTax: item.tradeNoTax,
    };
  });
}

/**
 * The cards → the edit engine's items: a card on a saved line updates that
 * line; a card whose kind or listed piece changed replaces it (the old line is
 * removed, a new one added, so a swapped listed piece is put back on sale and
 * the new one marked sold); a saved line with no card is removed.
 */
export function editItemsPayload(before: EditItem[], drafts: SaleItemDraft[]): EditItem[] {
  const keptIds = new Set<string>();
  const items: EditItem[] = drafts.map((draft) => {
    const was = draft.lineId ? before.find((item) => item.id === draft.lineId) : undefined;
    const listed = draft.mode === 'listed';
    const sameLine = was && (listed ? was.productId === (draft.selected?.id ?? null) : !was.productId);
    if (sameLine && was.id) keptIds.add(was.id);
    const price = round2(parseInStorePrice(draft.price) ?? 0);
    const item: EditItem = {
      id: sameLine ? was.id : null,
      productId: listed ? draft.selected?.id ?? null : null,
      title: listed ? draft.selected?.title ?? was?.title ?? '' : draft.title.trim(),
      price,
      quantity: sameLine ? was.quantity : 1,
      discount: sameLine ? was.discount : 0,
      bullion: draft.bullion,
      ...(draft.tradeNoTax && !draft.bullion ? { tradeNoTax: true } : {}),
      removed: false,
      inventoryNumber: listed && draft.selected?.inventory_number != null ? String(draft.selected.inventory_number) : null,
    };
    if (listed) {
      // Only a changed photo is sent: this sale's own, or back to the listing's. Another piece never inherits the old one's.
      const untouched = was ? draft.photoUrl === ownPhotoOf(was) : !draft.photoUrl;
      if (!untouched) {
        const saved = sameLine && was.details ? was.details : { metal: null, purity: null, gramWeight: null };
        item.details = { ...saved, photoUrl: draft.photoUrl ?? (sameLine ? listingPhotoOf(was) : null) };
      }
    } else {
      const grams = Number(String(draft.gramWeight).replace(/[^0-9.]/g, ''));
      item.details = {
        // Untouched = exactly as saved; "Other" is no metal, as on a new sale.
        metal: sameLine && metalOf(was.details?.metal) === draft.metal ? was.details?.metal ?? null : draft.metal === 'Other' ? null : draft.metal,
        purity: draft.purity.trim() || null,
        gramWeight: Number.isFinite(grams) && grams > 0 ? grams : null,
        photoUrl: draft.photoUrl,
      };
    }
    return item;
  });
  for (const was of before) {
    if (was.id && !was.removed && !keptIds.has(was.id)) items.push({ ...was, removed: true });
  }
  return items;
}

/** The saved "Paid by" as the payments editor's draft: one chip, or a split with every amount typed in. */
export function salePaymentsFromEdit(payments: SalePaymentPart[], wire: WireReceipt | null, fallback: EditorPaymentMethod = 'zettle'): SalePaymentsDraft {
  const parts = payments.filter((part) => part.method !== SALE_TRADE_CREDIT) as Array<SalePaymentPart & { method: EditorPaymentMethod }>;
  const wireDraft = { paidOn: wire?.receivedOn ?? naplesDateKey(), memo: wire?.memo ?? '' };
  if (parts.length === 0) return newSalePayments(fallback, wireDraft);
  if (parts.length === 1) return newSalePayments(parts[0].method, wireDraft);
  return {
    paidBy: parts[0].method,
    split: true,
    lines: parts.map((part, index) => ({ key: `saved-${index}`, method: part.method, amount: String(part.amount), typed: true })),
    wire: wireDraft,
  };
}

/** The saved discount as the box shows it: the percent it was typed as, else the dollars. */
export function saleDiscountFromEdit(amount: number, percent: number | null): SaleDiscountDraft {
  if (percent != null && percent > 0) return { kind: 'percent', value: String(percent) };
  if (amount > 0) return { kind: 'amount', value: String(amount) };
  return newSaleDiscount();
}

export function saleAddressFromEdit(address: EditableAddress): SaleAddressDraft {
  return { line1: address.line1, line2: address.line2, city: address.city, state: address.state, zip: address.postalCode };
}

export function editAddressFromSale(address: SaleAddressDraft, country = ''): EditableAddress {
  const typed = Object.values(address).some((value) => value.trim());
  if (!typed) return { ...EMPTY_ADDRESS };
  return { line1: address.line1.trim(), line2: address.line2.trim(), city: address.city.trim(), state: address.state.trim(), postalCode: address.zip.trim(), country };
}

export function saleAddressTyped(address: SaleAddressDraft): boolean {
  return Object.values(address).some((value) => value.trim());
}

export { EMPTY_SALE_ADDRESS };
