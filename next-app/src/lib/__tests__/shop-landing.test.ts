import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { askShopLanding, landShopResults, scrollToShopCatalog } from '@/lib/shop-landing';

// Owner, 2026-12-26: after a filter "sometimes the user is brought to the bottom of the page".

const read = (p: string) => readFileSync(path.resolve(__dirname, '../..', p), 'utf8').replace(/\r\n/g, '\n');
const HEADER = 72;

let scrollY = 0;
let catalogTop = 0; // on the page
let resultsTop = 0;
let sticky = true;
let pinnedRow = 0;
let listBottom = 9000;

beforeEach(() => {
  scrollY = 2600;
  catalogTop = resultsTop = 900;
  sticky = true;
  pinnedRow = 0;
  listBottom = 9000;
  const g = globalThis as unknown as Record<string, unknown>;
  const at = (top: () => number) => ({ getBoundingClientRect: () => ({ top: top() - scrollY }) });
  g.window = {
    innerHeight: 800,
    get scrollY() { return scrollY; },
    location: { origin: 'http://localhost', pathname: '/shop', search: '?metal=gold' },
    scrollTo: ({ top }: { top: number }) => { scrollY = top; },
  };
  g.getComputedStyle = () => ({ position: sticky ? 'sticky' : 'static', top: '104px' });
  g.document = {
    querySelector: (q: string) => q === 'header' ? { getBoundingClientRect: () => ({ bottom: HEADER }) }
      : q === '.shop-filter-toggle-row' ? { offsetHeight: pinnedRow }
      : q === '[data-shop-reflow]' ? { getBoundingClientRect: () => ({ bottom: listBottom - scrollY }) }
      : q === '.shop-gallery-toolbar' ? at(() => resultsTop)
        : { ...at(() => catalogTop), querySelector: () => ({}) },
  };
});

afterEach(() => {
  landShopResults();
  const g = globalThis as unknown as Record<string, unknown>;
  delete g.window;
  delete g.document;
  delete g.getComputedStyle;
});

describe('where the shop lands after a filter (2026-12-26 (4))', () => {
  it('results scrolled away: back to their start, level with the sticky filters', () => {
    askShopLanding('/shop?metal=gold');
    landShopResults();
    expect(scrollY).toBe(900 - 104);
  });

  it('results on screen: nothing moves', () => {
    scrollY = 700;
    askShopLanding('/shop?metal=gold');
    landShopResults();
    expect(scrollY).toBe(700);
  });

  it('a phone with the filters open (results still below): nothing moves', () => {
    sticky = false;
    scrollY = 1400;
    resultsTop = 2300;
    askShopLanding('/shop?metal=gold');
    landShopResults();
    expect(scrollY).toBe(1400);
  });

  it('phones: results half under the pinned filter buttons count as passed', () => {
    sticky = false;
    pinnedRow = 57;
    scrollY = 900 - HEADER - 20;
    askShopLanding('/shop?metal=gold');
    landShopResults();
    // Right under the buttons, which stay pinned: no search bar back on screen.
    expect(scrollY).toBe(900 - HEADER - 57 - 8);
  });

  it('the Price box keeps the place, unless the new list ends before it', () => {
    sticky = false;
    pinnedRow = 57;
    askShopLanding('/shop?metal=gold', true);
    landShopResults();
    expect(scrollY).toBe(2600);
    listBottom = 2600 + 500;
    askShopLanding('/shop?metal=gold', true);
    landShopResults();
    expect(scrollY).toBe(900 - HEADER - 57 - 8);
  });

  it('only once, only for its own address, and never unasked (Back, first visit)', () => {
    landShopResults();
    expect(scrollY).toBe(2600);
    askShopLanding('/shop?metal=silver');
    landShopResults();
    expect(scrollY).toBe(2600);
    askShopLanding('/shop?metal=gold');
    landShopResults();
    scrollY = 2600;
    landShopResults();
    expect(scrollY).toBe(2600);
  });

  it('phones: the start of the catalog goes just under the header', () => {
    sticky = false;
    scrollToShopCatalog();
    expect(scrollY).toBe(900 - HEADER - 12);
  });

  it('every filter asks through the one push(); paging does not; it runs before the cards glide', () => {
    expect(read('components/shop/ShopNavigationProgress.tsx')).toContain('if (href !== currentHref && options?.reflow !== false) askShopLanding(href, options?.keepPlace);');
    const page = read('app/[locale]/shop/(list)/shop-page-renderer.tsx');
    expect(page.indexOf('<ShopResultsLanding listKey={JSON.stringify(filters)} />')).toBeGreaterThan(0);
    expect(page.indexOf('<ShopResultsLanding')).toBeLessThan(page.indexOf('<ShopProductGrid'));
  });
});

describe('Clear filters is easy to find (2026-12-26 (5))', () => {
  const src = read('components/shop/ShopFilters.tsx');

  it('one button in two places: beside Filters on phones, on top of the panel on computers', () => {
    expect(src.split('{clearFiltersButton(').length - 1).toBe(2);
    expect(src.indexOf('className="shop-clear-bar"')).toBeLessThan(src.indexOf('className="shop-acc-search"'));
  });

  it('always drawn, grey when nothing is picked, so the panel never jumps', () => {
    expect(src).toContain('aria-disabled={!hasFilters}');
    expect(src).not.toContain('shop-clear-filters-top');
  });

  it('empties the search boxes too: they keep typed words on their own', () => {
    expect(src).toMatch(/function clearAll\(\) \{[\s\S]{0,400}box\.value = ''/);
    expect(src).not.toContain("updateFilter('q', e.target.value)");
  });

  it('an era on its own counts as a filter', () => {
    expect(src).toContain("yearFilterActive ? 'year' : undefined");
  });
});
