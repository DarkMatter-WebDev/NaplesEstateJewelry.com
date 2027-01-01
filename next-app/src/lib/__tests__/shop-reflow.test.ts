import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  SHOP_REFLOW_TIMING,
  clearShopGridSnapshot,
  readReflowCards,
  shiftShopGridSnapshot,
  snapshotShopGrid,
  takeShopGridSnapshot,
} from '@/lib/shop-reflow';

// Owner, 2026-12-21 (filter reflow mockups 1 + 2 → "Build C (1.0 s)"): cards
// that stay glide to their new places over 1.0 s, leaving cards fade out,
// new ones fade up; paging skips it; reduce motion = instant.

const root = path.resolve(__dirname, '../..');
const read = (p: string) => readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');

class FakeElement {
  tagName = 'ARTICLE';
  constructor(private rect: { left: number; top: number; width: number; height: number }) {}
  hasAttribute() { return false; }
  getBoundingClientRect() {
    const r = this.rect;
    return { ...r, right: r.left + r.width, bottom: r.top + r.height, x: r.left, y: r.top };
  }
}

let reduced = false;
let container: { dataset: Record<string, string>; children: FakeElement[]; getBoundingClientRect: () => { height: number } } | null;

beforeEach(() => {
  reduced = false;
  const g = globalThis as unknown as Record<string, unknown>;
  g.HTMLElement = FakeElement;
  g.window = {
    scrollX: 0,
    scrollY: 100,
    innerHeight: 800,
    location: { origin: 'http://localhost', pathname: '/shop', search: '' },
    matchMedia: () => ({ matches: reduced }),
  };
  container = {
    dataset: { shopReflow: 'gallery', reflowIds: 'a|b' },
    children: [new FakeElement({ left: 10, top: 20, width: 238, height: 337 }), new FakeElement({ left: 268, top: 20, width: 238, height: 337 })],
    getBoundingClientRect: () => ({ height: 694 }),
  };
  g.document = { querySelector: () => container };
});

afterEach(() => {
  clearShopGridSnapshot();
  const g = globalThis as unknown as Record<string, unknown>;
  delete g.window;
  delete g.document;
  delete g.HTMLElement;
});

describe('shop reflow snapshot', () => {
  it('records each card in page coordinates and hands it over once, for that URL and view only', () => {
    snapshotShopGrid('/shop?itemType=brooch');
    const snap = takeShopGridSnapshot('gallery', '/shop?itemType=brooch');
    expect(snap?.cards.get('a')).toMatchObject({ left: 10, top: 120, width: 238, height: 337 });
    expect(snap?.gridHeight).toBe(694);
    expect(takeShopGridSnapshot('gallery', '/shop?itemType=brooch')).toBeNull();
  });

  it('page moved to the start of the new list: cards set off from where they were seen', () => {
    snapshotShopGrid('/shop?metal=gold');
    shiftShopGridSnapshot(40); // was 100
    expect(takeShopGridSnapshot('gallery', '/shop?metal=gold')?.cards.get('a')?.top).toBe(60);
  });

  it('waits for its own page: another URL gets nothing and leaves it in place', () => {
    snapshotShopGrid('http://localhost/shop?sort=price');
    expect(takeShopGridSnapshot('gallery', '/shop/some-item')).toBeNull();
    expect(takeShopGridSnapshot('gallery', '/shop?sort=price')).not.toBeNull();
  });

  it('never animates gallery cards into list rows, and drops a stale snapshot', () => {
    snapshotShopGrid('/shop?view=list');
    expect(takeShopGridSnapshot('list', '/shop?view=list')).toBeNull();
    snapshotShopGrid('/shop?metal=gold');
    const later = Date.now() + SHOP_REFLOW_TIMING.maxAgeMs + 1;
    expect(takeShopGridSnapshot('gallery', '/shop?metal=gold', later)).toBeNull();
  });

  it('takes no snapshot under reduce motion (instant swap, as today)', () => {
    reduced = true;
    snapshotShopGrid('/shop?metal=gold');
    expect(takeShopGridSnapshot('gallery', '/shop?metal=gold')).toBeNull();
  });

  it('pairs cards with ids only when the counts agree', () => {
    container!.dataset.reflowIds = 'a|b|c';
    expect(readReflowCards(container as unknown as HTMLElement)).toEqual([]);
  });

  it('uses the chosen speed (option C): 1.0 s glide, ~1.4 s in all', () => {
    expect(SHOP_REFLOW_TIMING.glideMs).toBe(1000);
    expect(SHOP_REFLOW_TIMING.leaveMs).toBe(380);
    expect(SHOP_REFLOW_TIMING.arriveDelayMs + SHOP_REFLOW_TIMING.staggerMs + SHOP_REFLOW_TIMING.arriveMs).toBeLessThanOrEqual(1400);
  });
});

describe('shop reflow wiring', () => {
  it('snapshots in the one shop push(), except when a caller opts out', () => {
    const nav = read('components/shop/ShopNavigationProgress.tsx');
    expect(nav).toContain("if (href !== currentHref && options?.reflow !== false) snapshotShopGrid(href);");
  });

  it('paging and the per-page box skip the glide (they jump to the top)', () => {
    const pagination = read('components/shop/ShopPagination.tsx');
    expect(pagination.match(/reflow: false/g)?.length).toBe(2);
  });

  it('the gallery rows keep their own height while the old grid height is held (no stretched lone card)', () => {
    const grid = read('components/shop/ShopProductGrid.tsx');
    expect(grid).toMatch(/className="shop-product-grid grid[^"]*"\s+style=\{\{ alignContent: 'start', overflowAnchor: 'none' \}\}/);
  });

  it('both the gallery and the list mark their cards and play after each new list', () => {
    const grid = read('components/shop/ShopProductGrid.tsx');
    expect(grid).toMatch(/data-shop-reflow="gallery"\s+data-reflow-ids=\{reflowIds\}/);
    expect(grid).toContain('data-shop-reflow="list" data-reflow-ids={reflowIds}');
    expect(grid).toContain('if (containerRef.current) playShopReflow(containerRef.current, view);');
    expect(grid).toContain('}, [reflowIds, view]);');
  });

  it('only animates cards on screen and removes the fading copies', () => {
    const lib = read('lib/shop-reflow.ts');
    expect(lib).toContain('if (!onScreen(oldTop, old.height, vh) && !onScreen(r.top, r.height, vh)) continue;');
    expect(lib).toContain('.finally(() => ghost.remove());');
  });
});
