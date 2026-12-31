import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(`src/${path}`, 'utf8').replace(/\r\n/g, '\n');

// Owner, 2026-12-31: shop rows mockup 3, "Build a3".
describe('shop rows laid out like eBay', () => {
  const row = read('components/shop/ProductListRow.tsx');
  const filters = read('components/shop/ShopFilters.tsx');

  it('"or Best Offer" only on a piece that takes offers and can be bought now', () => {
    expect(row).toContain('{canBuyNow && product.accepts_offers === true &&');
    expect(read('app/[locale]/shop/(list)/shop-page-renderer.tsx')).toContain("  'accepts_offers',\n");
  });

  it('shipping comes from the checkout table, never typed here', () => {
    expect(row).toContain('getCheckoutShippingFee(DEFAULT_SHIPPING_METHOD, priceValue)');
    expect(row).not.toMatch(/\+\$\d/);
  });

  it('the small phone button keeps a taller tap area', () => {
    expect(read('app/larger-text.css')).toMatch(/\.shop-list-cart-button::after \{[^}]*inset: -8px -4px;/);
  });

  it('phone Sort, Metal and Type are real pickers laid over their words', () => {
    expect(filters).toContain('appearance="pill"');
    expect(filters).toMatch(/\.shop-pill select \{[^}]*position: absolute;[^}]*opacity: 0;/);
    expect(/\.shop-pill select \{([^}]*)\}/.exec(filters)?.[1]).not.toMatch(/font-size/);
  });
});
