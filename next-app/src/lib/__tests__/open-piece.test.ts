import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isPieceOpen, isPlainTap } from '@/lib/open-piece';

const tap = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

describe('opening a piece with the photo zoom', () => {
  it('zooms on a plain tap only, never for a new tab or window', () => {
    expect(isPlainTap(tap)).toBe(true);
    expect(isPlainTap({ ...tap, button: 1 })).toBe(false);
    for (const key of ['metaKey', 'ctrlKey', 'shiftKey', 'altKey']) {
      expect(isPlainTap({ ...tap, [key]: true })).toBe(false);
    }
  });

  it('never zooms to the page already open: nothing would arrive to end it', () => {
    expect(isPieceOpen('/shop/gold-ring-1', 'gold-ring-1')).toBe(true);
    expect(isPieceOpen('/es/shop/gold-ring-1', 'gold-ring-1')).toBe(true);
    expect(isPieceOpen('/shop/gold-ring-12', 'gold-ring-1')).toBe(false);
    expect(isPieceOpen('/shop', 'gold-ring-1')).toBe(false);
  });

  it('every row that opens a piece uses the shared link', () => {
    for (const file of [
      'shop/ProductListRow', 'shop/RelatedProductCard', 'wishlist/WishlistDrawer',
      'cart/CartDrawer', 'checkout/OrderSummary', 'account/AccountDashboard',
    ]) {
      const source = readFileSync(`src/components/${file}.tsx`, 'utf8');
      expect(source, file).toContain('data-piece-photo');
      expect(source, file).not.toMatch(/<Link[^>]*\/shop\/\$\{/);
    }
  });
});
