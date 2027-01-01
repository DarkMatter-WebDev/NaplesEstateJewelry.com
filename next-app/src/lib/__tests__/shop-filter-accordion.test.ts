import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(join(process.cwd(), 'src', path), 'utf8').replace(/\r\n/g, '\n');

describe('computer filters are one line each (2026-12-31 (24))', () => {
  const filters = read('components/shop/ShopFilters.tsx');
  const accordion = read('components/shop/ShopFilterAccordion.tsx');
  const page = read('app/[locale]/shop/(list)/shop-page-renderer.tsx');

  it('everything starts closed', () => {
    expect(accordion).toContain('useState<string[]>([])');
  });

  it('computers see the lines, phones keep the full panel, never both', () => {
    expect(filters).toMatch(/\.shop-acc \{\s*display: none;/);
    expect(filters).toMatch(/@media \(min-width: 1024px\) \{\s*\.shop-acc \{\s*display: block;[\s\S]{0,200}\.shop-filter-panel\.is-open \{\s*display: none;/);
    expect(page).not.toMatch(/\.shop-filter-panel \{\s*display: block/);
  });

  it('long lists (brands, item types) scroll in their own short box, never the page', () => {
    expect(accordion).toContain('data-long={options.length > 7');
    expect(filters).toMatch(/\.shop-acc-choices\[data-long\] \{\s*max-height: [\d.]+rem;\s*overflow-y: auto;\s*overscroll-behavior: contain;/);
  });

  it('the piece count moved beside the view buttons at every width', () => {
    expect(page).toContain('className="shop-toolbar-count"');
    expect(page).not.toMatch(/\.shop-toolbar-count \{\s*display: none/);
  });

  it('the year bar fits by its own width and names every era', () => {
    const year = read('components/shop/ShopYearFilter.tsx');
    expect(year).toContain('container-type: inline-size');
    expect(year).not.toContain('MOBILE_PRIMARY_KEYS');
    // Centered where the eras are pills, and the picked years on phones (owner).
    expect(year).toMatch(/flex-wrap: wrap;\s*justify-content: center;/);
    expect(year).toMatch(/grid-column: 1 \/ -1;\s*text-align: center;/);
  });
});
