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

  it('the dot shows only between two specs on one line, never at a line start or end', () => {
    const css = read('components/shop/shop-list-row-css.ts');
    expect(row).not.toMatch(/['"> ]· /);
    // The dot's width, the pull to the left and the cut must stay the same number.
    expect(css).toMatch(/margin-left: -0\.58em;[^}]*clip-path: inset\([^)]* 0\.58em\);/);
    expect(css.match(/\.shop-list-specs \{[^}]*margin: /)).toBeNull();
    expect(css).toMatch(/span::before \{[^}]*width: 0\.58em;/);
  });

  it('the small phone button keeps a taller tap area', () => {
    expect(read('app/larger-text.css')).toMatch(/\.shop-list-cart-button::after \{[^}]*inset: -8px -4px;/);
  });

  it('phone Sort, Metal and Type are real pickers laid over their words', () => {
    expect(filters).toContain('appearance="pill"');
    expect(filters).toMatch(/\.shop-pill select \{[^}]*position: absolute;[^}]*opacity: 0;/);
    expect(/\.shop-pill select \{([^}]*)\}/.exec(filters)?.[1]).not.toMatch(/font-size/);
  });

  it('the filter buttons are slim ovals with a taller tap area', () => {
    expect(filters).toMatch(/\.shop-pill \{[^}]*min-height: 1\.875rem;/);
    expect(filters).toMatch(/button\.shop-pill::after,\s*\.shop-filter-toggle-row \.shop-clear-button::before \{[^}]*inset: -0\.5rem 0;/);
    expect(filters).toMatch(/\.shop-pill select \{[^}]*inset: -0\.5rem 0;/);
  });

  it('the phone filter row stays pinned under the header for the whole catalog', () => {
    expect(filters).toMatch(/\.shop-filter-toggle-row \{\s*position: sticky;\s*top: var\(--site-header-height\);/);
    // A box around it would end the pinning where the box ends.
    expect(filters).toMatch(/\.shop-filters \{\s*display: contents;/);
    expect(read('app/[locale]/shop/(list)/shop-page-renderer.tsx')).toMatch(/\.shop-catalog-layout \.shop-filter-sidebar \{\s*display: contents;/);
  });
});
