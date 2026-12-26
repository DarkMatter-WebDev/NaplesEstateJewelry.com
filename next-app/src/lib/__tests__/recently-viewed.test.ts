import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  nextRecentlyViewed,
  parseRecentlyViewed,
  recentlyViewedCandidates,
  RECENTLY_VIEWED_LIMIT,
  RECENTLY_VIEWED_SHOWN,
} from '../recently-viewed';

// Recently Viewed row + centred, larger card price (owner, 2026-12-20, recently-viewed mockup 2).

describe('recently viewed list', () => {
  it('newest first, no repeats, capped at 12', () => {
    expect(nextRecentlyViewed(['b', 'a'], 'a')).toEqual(['a', 'b']);
    const many = Array.from({ length: 20 }, (_, i) => String(i));
    const next = nextRecentlyViewed(many, 'new');
    expect(next).toHaveLength(RECENTLY_VIEWED_LIMIT);
    expect(next[0]).toBe('new');
    expect(RECENTLY_VIEWED_SHOWN).toBe(4);
  });

  it('never offers the piece being viewed', () => {
    expect(recentlyViewedCandidates(['29', '40', '12'], '40')).toEqual(['29', '12']);
  });

  it('ignores a badly stored value instead of failing', () => {
    expect(parseRecentlyViewed(null)).toEqual([]);
    expect(parseRecentlyViewed('not json')).toEqual([]);
    expect(parseRecentlyViewed('{"a":1}')).toEqual([]);
    expect(parseRecentlyViewed('["29", 7, "29", "<script>", "40"]')).toEqual(['29', '40']);
    // Ids are the piece's web address, and some run past 90 characters.
    const long = '18k-yellow-gold-vintage-poison-princess-ring-with-multi-color-semi-precious-gemstone-crown-42';
    expect(parseRecentlyViewed(JSON.stringify([long]))).toEqual([long]);
  });
});

describe('product page wiring', () => {
  const src = (file: string) => readFileSync(join(process.cwd(), 'src', file), 'utf8');

  it('Recently Viewed sits just above You Might Also Like and shows only pieces still for sale', () => {
    const page = src('app/[locale]/shop/[id]/product-page.tsx');
    expect(page.indexOf('<RecentlyViewedStrip')).toBeGreaterThan(0);
    expect(page.indexOf('<RecentlyViewedStrip')).toBeLessThan(page.indexOf('<RelatedProductsStrip'));
    const strip = src('components/shop/RecentlyViewedStrip.tsx');
    expect(strip).toContain(".eq('status', 'available')");
    expect(strip).toContain('if (items.length === 0) return null;');
  });

  it('both rows draw the same card, with the price on its own centred line', () => {
    expect(src('components/shop/RelatedProductsStrip.tsx')).toContain('<RelatedProductCard');
    expect(src('components/shop/RecentlyViewedStrip.tsx')).toContain('<RelatedProductCard');
    const card = src('components/shop/RelatedProductCard.tsx');
    expect(card).toContain('className="related-product-price">');
    expect(card).not.toContain('text-xs font-bold');
    const css = src('app/globals.css');
    expect(css).toMatch(/\.related-product-price \{[^}]*margin-top: auto;[^}]*text-align: center;/);
    expect(css).toMatch(/\.related-product-chips \{[^}]*justify-content: center;/);
    expect(css).toMatch(/\.related-product-title \{[^}]*text-align: center;/);
  });

  it('the privacy page names the browser-only list', () => {
    expect(src('app/[locale]/privacy/page.tsx')).toContain('recently viewed pieces (kept only in your browser, never sent to us)');
  });
});
