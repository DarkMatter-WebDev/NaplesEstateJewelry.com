import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearHistoryShopReturn,
  clearRequestedShopReturn,
  markHistoryShopReturn,
  readHistoryShopReturn,
  readRequestedShopReturn,
  rememberShopReturn,
  rememberShopUnload,
  requestShopReturn,
  takeShopUnload,
} from '@/lib/shop-return';

function installWindow(pathname = '/shop', search = '?page=2', scrollY = 1150) {
  const values = new Map<string, string>();
  const history = {
    state: { __NA: true } as Record<string, unknown>,
    replaceState(state: Record<string, unknown>) { history.state = state; },
  };
  vi.stubGlobal('window', {
    history,
    location: { pathname, search },
    scrollY,
    sessionStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      removeItem: (key: string) => values.delete(key),
      setItem: (key: string, value: string) => values.set(key, value),
    },
  });
}

describe('shop return state', () => {
  beforeEach(() => {
    installWindow();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('restores the exact filtered or paginated shop URL and scroll offset', () => {
    rememberShopReturn();

    expect(requestShopReturn('/shop')).toBe('/shop?page=2');
    expect(readRequestedShopReturn()).toBe(1150);

    clearRequestedShopReturn();
    expect(readRequestedShopReturn()).toBeNull();
  });

  it('still knows the spot after one return, and never crosses languages', () => {
    rememberShopReturn();
    requestShopReturn('/shop');
    clearRequestedShopReturn();

    expect(requestShopReturn('/shop')).toBe('/shop?page=2');
    expect(requestShopReturn('/es/shop')).toBeNull();
  });

  it('marks the history entry for the Back button, once, and keeps the router state', () => {
    expect(readHistoryShopReturn()).toBeNull();
    markHistoryShopReturn();
    expect(readHistoryShopReturn()).toBe(1150);
    expect(window.history.state).toMatchObject({ __NA: true });

    clearHistoryShopReturn();
    expect(readHistoryShopReturn()).toBeNull();
    expect(window.history.state).toMatchObject({ __NA: true });
  });

  it('restores a refresh of the same address once, and never a fresh visit', () => {
    const load = { type: 'reload', name: 'https://shop.test/shop?page=2' };
    Object.assign(window, { performance: { getEntriesByType: () => [load] } });

    rememberShopUnload();
    expect(takeShopUnload()).toBe(1150);
    expect(takeShopUnload()).toBeNull();

    rememberShopUnload();
    load.type = 'navigate';
    expect(takeShopUnload()).toBeNull();

    // An item page was refreshed, then the visitor went to the shop.
    rememberShopUnload();
    Object.assign(load, { type: 'reload', name: 'https://shop.test/shop/item-46' });
    expect(takeShopUnload()).toBeNull();
  });
});
