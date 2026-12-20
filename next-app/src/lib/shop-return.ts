const SHOP_RETURN_STORAGE_KEY = 'nej:shop-return';
/** Key on the shop page's own browser-history entry. */
const HISTORY_SCROLL_KEY = 'nejShopScrollY';
/** The spot when the whole page was unloaded: a refresh, or leaving the site. */
const SHOP_UNLOAD_STORAGE_KEY = 'nej:shop-unload';

interface ShopReturnState {
  href: string;
  restoreRequested: boolean;
  scrollY: number;
}

function readState(): ShopReturnState | null {
  if (typeof window === 'undefined') return null;

  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(SHOP_RETURN_STORAGE_KEY) ?? 'null') as Partial<ShopReturnState> | null;
    if (
      !parsed
      || typeof parsed.href !== 'string'
      || typeof parsed.restoreRequested !== 'boolean'
      || typeof parsed.scrollY !== 'number'
      || !Number.isFinite(parsed.scrollY)
    ) {
      return null;
    }

    return parsed as ShopReturnState;
  } catch {
    return null;
  }
}

function writeState(state: ShopReturnState) {
  try {
    window.sessionStorage.setItem(SHOP_RETURN_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Session storage is only an enhancement; a normal Back to Shop link still
    // works in private/restricted browser contexts.
  }
}

/** For the Back button: the spot, on the list's own history entry. */
export function markHistoryShopReturn() {
  // Spreading Next's own state keeps the entry its router's.
  window.history.replaceState({ ...window.history.state, [HISTORY_SCROLL_KEY]: Math.max(0, window.scrollY) }, '');
}

/** On `pagehide`. Storage, because browsers drop a history-entry change made while unloading. */
export function rememberShopUnload() {
  try {
    window.sessionStorage.setItem(SHOP_UNLOAD_STORAGE_KEY, JSON.stringify({
      href: window.location.pathname + window.location.search,
      scrollY: Math.max(0, window.scrollY),
    }));
  } catch {
    // Only an enhancement.
  }
}

/**
 * The unload spot, once, and only when THIS document was loaded as a refresh or a
 * return to this same address. A fresh visit starts at the top.
 */
export function takeShopUnload(): number | null {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(SHOP_UNLOAD_STORAGE_KEY) ?? 'null') as { href?: unknown; scrollY?: unknown } | null;
    window.sessionStorage.removeItem(SHOP_UNLOAD_STORAGE_KEY);
    const load = window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (!saved || !load || (load.type !== 'reload' && load.type !== 'back_forward')) return null;
    const loaded = new URL(load.name);
    const href = window.location.pathname + window.location.search;
    if (saved.href !== href || loaded.pathname + loaded.search !== href) return null;
    return typeof saved.scrollY === 'number' && Number.isFinite(saved.scrollY) ? Math.max(0, saved.scrollY) : null;
  } catch {
    return null;
  }
}

/** For the "Back to Shop" link, which makes a NEW history entry: the spot, in the tab's storage. */
export function rememberShopReturn() {
  if (typeof window === 'undefined') return;

  writeState({
    href: window.location.pathname + window.location.search,
    restoreRequested: false,
    scrollY: Math.max(0, window.scrollY),
  });
}

/**
 * The position saved on the history entry just returned to. The browser restores
 * most returns itself, but falls short when the list has to be fetched again
 * (after refreshing an item page): the placeholder is shorter than the list.
 */
export function readHistoryShopReturn(): number | null {
  const scrollY: unknown = window.history.state?.[HISTORY_SCROLL_KEY];
  return typeof scrollY === 'number' && Number.isFinite(scrollY) ? Math.max(0, scrollY) : null;
}

/** Used once, so a later visit to this entry does not jump back to an old spot. */
export function clearHistoryShopReturn() {
  if (readHistoryShopReturn() == null) return;
  window.history.replaceState({ ...window.history.state, [HISTORY_SCROLL_KEY]: undefined }, '');
}

/** Any item's Back to Shop uses the last spot in the list, however many items were opened since. */
export function requestShopReturn(shopHref: string): string | null {
  const state = readState();
  if (
    !state
    || (state.href !== shopHref && !state.href.startsWith(shopHref + '?'))
  ) {
    return null;
  }

  writeState({ ...state, restoreRequested: true });
  return state.href;
}

export function readRequestedShopReturn(): number | null {
  const state = readState();
  if (!state?.restoreRequested) return null;

  const currentHref = window.location.pathname + window.location.search;
  if (state.href !== currentHref) return null;

  return Math.max(0, state.scrollY);
}

export function clearRequestedShopReturn() {
  const state = readState();
  if (!state?.restoreRequested) return;

  const currentHref = window.location.pathname + window.location.search;
  if (state.href !== currentHref) return;

  writeState({ ...state, restoreRequested: false });
}
