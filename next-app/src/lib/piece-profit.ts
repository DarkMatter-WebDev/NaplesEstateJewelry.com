import { getProductSoldPriceLock, type Product } from '@/types/product';

export interface PieceProfit {
  soldFor: number;
  /** Below zero = a loss. */
  profit: number;
  /** "eBay" / "Etsy": their fees are not known here, so the line says "before fees". */
  marketplace: string | null;
}

/**
 * Profit on a sold piece (owner, small touches mockup 1, 2026-12-25). ⛔ Shown only
 * inside the admin-only box in Edit item, never on the list: a customer may see it.
 * Null until the piece is sold with a price AND My cost is typed.
 */
export function pieceProfit(product: Pick<Product, 'status' | 'sold_price' | 'sold_channel'> & { cost_basis?: number | null }): PieceProfit | null {
  if (product.status !== 'sold' || product.cost_basis == null) return null;
  const soldFor = getProductSoldPriceLock(product);
  if (soldFor == null) return null;
  return {
    soldFor,
    profit: Math.round((soldFor - Number(product.cost_basis)) * 100) / 100,
    marketplace: product.sold_channel === 'ebay' ? 'eBay' : product.sold_channel === 'etsy' ? 'Etsy' : null,
  };
}
