import type { WishlistItem } from '@/context/WishlistContext';
import { calcSpotPriceValue, parseManualPriceLabelValue, roundToWholeDollar } from '@/lib/pricing';
import { normalizeProductStatus, type Product, type SpotData } from '@/types/product';

/** Smaller drops are only the metal price breathing. */
export const SAVED_PRICE_MIN_DROP = 10;

type PricedItem = Pick<WishlistItem, 'price_mode' | 'purity' | 'weight_grams' | 'pricing_multiplier' | 'manual_price_label'>;

/**
 * What a saved piece costs now, in whole dollars like the shop, or null when it
 * is not known ("Ask for price", or no spot price yet). Purity is karat up to 24
 * and fineness above it, as in the rest of the app.
 */
export function savedItemPrice(item: PricedItem, spot: SpotData | null): number | null {
  const value = item.price_mode === 'manual'
    ? parseManualPriceLabelValue(item.manual_price_label)
    : calcSpotPriceValue({
        price_mode: item.price_mode,
        pricing_multiplier: item.pricing_multiplier,
        weight_grams: item.weight_grams,
        gram_weight: item.weight_grams,
        purity: item.purity,
        category: item.purity != null && item.purity > 24 ? 'Silver' : 'Gold',
      } as unknown as Product, spot);
  return value == null ? null : roundToWholeDollar(value);
}

/**
 * "↓ $46 lower since you saved it" (owner, small touches mockup 1, 2026-12-25).
 * Null for a rise, a drop under $10, a piece no longer for sale, and pieces saved
 * before the price was kept. ⛔ Never guess the old price.
 */
export function savedPriceDrop(
  item: PricedItem & Pick<WishlistItem, 'status' | 'saved_price'>,
  spot: SpotData | null,
): number | null {
  if (item.saved_price == null || normalizeProductStatus(item.status) !== 'available') return null;
  const now = savedItemPrice(item, spot);
  if (now == null || now <= 0) return null;
  const drop = item.saved_price - now;
  return drop >= SAVED_PRICE_MIN_DROP ? drop : null;
}
