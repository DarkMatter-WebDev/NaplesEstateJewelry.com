import { formatProductItemYear } from '@/types/product';
import { formatPublicPurity, type OrderItem } from '@/types/sales';

/** "Gold · 14K · 18.4 g · Ca. 1950": what an order line says about the piece, for the admin (owner, 2026-12-31). Empty when nothing was saved. */
export function orderItemSpecs(item: Pick<OrderItem, 'metal_snapshot' | 'purity_snapshot' | 'gram_weight_snapshot'> & { item_year_snapshot?: number | null }): string {
  const grams = Number(item.gram_weight_snapshot);
  const year = formatProductItemYear(item.item_year_snapshot ?? null);
  return [
    item.metal_snapshot?.trim() || null,
    formatPublicPurity(item.purity_snapshot),
    grams > 0 ? `${grams} g` : null,
    year ? `Ca. ${year}` : null,
  ].filter(Boolean).join(' · ');
}

export const NO_ITEM_SPECS = 'No metal, karat or weight saved';
