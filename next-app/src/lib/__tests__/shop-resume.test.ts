import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Owner, 2026-12-26: on an iPhone, tapping "Sold" jumped to the top with the filters shut.
// A tab opened before the last deploy reloads the whole page on its next filter tap.

let store: Record<string, string>;
let search = '';
let scrollY = 0;
let open = 'true';

beforeEach(() => {
  store = {};
  search = '';
  scrollY = 1050;
  open = 'true';
  vi.resetModules();
  vi.stubGlobal('window', {
    get scrollY() { return scrollY; },
    get location() { return { origin: 'http://localhost', pathname: '/shop', search }; },
    sessionStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => { store[k] = v; },
      removeItem: (k: string) => { delete store[k]; },
    },
  });
  vi.stubGlobal('document', { querySelector: () => ({ getAttribute: () => open }) });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const load = () => import('@/lib/shop-resume');
/** The page is thrown away and a new one starts at `to`. */
async function reloadAt(to: string) {
  vi.resetModules();
  search = to;
  return load();
}

describe('a filter that reloads the page keeps the place (2026-12-26 (7))', () => {
  it('carries the spot and the open panel to the new page, once', async () => {
    const before = await load();
    before.expectShopList('/shop?status=sold');
    before.rememberShopResume();
    expect((await reloadAt('?status=sold')).shopResume()).toEqual({ scrollY: 1050, filtersOpen: true });
    expect((await reloadAt('?status=sold')).shopResume()).toBeNull();
  });

  it('carries nothing when the list arrived in place, or no filter was picked', async () => {
    const page = await load();
    page.rememberShopResume();
    page.expectShopList('/shop?status=sold');
    search = '?status=sold';
    page.shopListArrived();
    page.rememberShopResume();
    expect(store).toEqual({});
  });

  it('is for that one address only, and goes stale', async () => {
    const before = await load();
    before.expectShopList('/shop?status=sold');
    before.rememberShopResume();
    const kept = { ...store };
    expect((await reloadAt('?metal=gold')).shopResume()).toBeNull();
    store = kept;
    vi.useFakeTimers({ now: Date.now() + 31000 });
    expect((await reloadAt('?status=sold')).shopResume()).toBeNull();
  });

  it('waits for a panel that was open before judging where the results are', async () => {
    const page = await load();
    open = 'false';
    expect(page.shopResumeSettled({ scrollY: 1, filtersOpen: true })).toBe(false);
    expect(page.shopResumeSettled({ scrollY: 1, filtersOpen: false })).toBe(true);
    open = 'true';
    expect(page.shopResumeSettled({ scrollY: 1, filtersOpen: true })).toBe(true);
  });

  it('is wired in: the one push(), the way out, the way in, the panel', () => {
    const read = (p: string) => readFileSync(path.resolve(__dirname, '../..', p), 'utf8');
    const nav = read('components/shop/ShopNavigationProgress.tsx');
    expect(nav).toContain('expectShopList(href)');
    expect(nav).toContain("addEventListener('pagehide', rememberShopResume)");
    expect(nav).toContain('resume?.scrollY');
    expect(read('components/shop/ShopResultsLanding.tsx')).toContain('shopListArrived()');
    expect(read('components/shop/ShopFilters.tsx')).toContain('shopResume()?.filtersOpen');
  });

  it('a filter with no pieces never replays the page entrance over the whole shop', () => {
    const page = readFileSync(path.resolve(__dirname, '../../app/[locale]/shop/(list)/shop-page-renderer.tsx'), 'utf8');
    expect(page).toMatch(/<div data-customer-reveal-skip className="mx-auto w-full max-w-\[2400px\]/);
  });
});
