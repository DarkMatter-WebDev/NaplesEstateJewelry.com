import { currentShopHref, shiftShopGridSnapshot } from '@/lib/shop-reflow';

// Where the shop page lands after a filter or sort (owner, 2026-12-26: "sometimes
// the user is brought to the bottom of the page").
//
// Every control asks the router to keep the scroll position. When the new list is
// much shorter than the old one that position no longer exists, and the browser
// slides the visitor down to the footer. So, once the new list is in the page:
// - its start has scrolled away under the header → bring it back;
// - its start is on screen, or still below (a phone with the filters open) → stay put.
//
// The Price box under the pinned buttons asks to keep the visitor's place (owner,
// 2026-12-31 (22)): nothing moves as long as the new list still reaches that far.
//
// Paging and the per-page box scroll by themselves and never ask.

const MAX_AGE_MS = 15000;
let asked: { href: string; at: number; keepPlace: boolean } | null = null;

export function askShopLanding(href: string, keepPlace = false): void {
  if (typeof window === 'undefined') return;
  const url = new URL(href, window.location.origin);
  asked = { href: `${url.pathname}${url.search}`, at: Date.now(), keepPlace };
}

/**
 * Puts the start of the results on screen: level with the sticky filters on computers,
 * right under the pinned filter buttons on phones. Landing higher there un-pinned the
 * buttons and brought the search bar back (owner, 2026-12-31 (22)).
 */
export function scrollToShopCatalog(): void {
  const catalog = document.querySelector<HTMLElement>('.shop-catalog-layout');
  if (!catalog) return;
  const sidebar = catalog.querySelector<HTMLElement>('.shop-filter-sidebar');
  const style = sidebar && getComputedStyle(sidebar);
  const onComputer = style?.position === 'sticky';
  const results = document.querySelector<HTMLElement>('.shop-gallery-toolbar');
  if (!onComputer && results && pinnedRowHeight() > 0) {
    const under = headerBottom() + pinnedRowHeight() + 8;
    window.scrollTo({ top: Math.max(0, results.getBoundingClientRect().top + window.scrollY - under), behavior: 'instant' });
    return;
  }
  const offset = onComputer ? parseFloat(style!.top) : headerBottom() + 12;
  const top = Math.max(0, catalog.getBoundingClientRect().top + window.scrollY - offset);
  window.scrollTo({ top, behavior: 'instant' });
}

/** Runs before paint, ahead of the card glide (ShopProductGrid), which it keeps in step. */
export function landShopResults(): void {
  if (!asked) return;
  if (Date.now() - asked.at > MAX_AGE_MS) asked = null;
  if (asked?.href !== currentShopHref()) return;
  const { keepPlace } = asked;
  asked = null;
  if (keepPlace && resultsReachHere()) return;
  if (landPassedResults()) shiftShopGridSnapshot(window.scrollY);
}

/** Brings the start of the results back when it has scrolled away under the header. */
export function landPassedResults(): boolean {
  const results = document.querySelector<HTMLElement>('.shop-gallery-toolbar');
  if (!results || results.getBoundingClientRect().top >= headerBottom() + pinnedRowHeight() - 1) return false;
  scrollToShopCatalog();
  return true;
}

/** The new list still fills most of the screen where the visitor is. */
function resultsReachHere(): boolean {
  const list = document.querySelector<HTMLElement>('[data-shop-reflow]');
  return !!list && list.getBoundingClientRect().bottom >= window.innerHeight * 0.7;
}

/** Phones and tablets keep the filter buttons pinned under the header (ShopFilters); 0 on computers. */
function pinnedRowHeight(): number {
  return document.querySelector<HTMLElement>('.shop-filter-toggle-row')?.offsetHeight ?? 0;
}

function headerBottom(): number {
  return document.querySelector('header')?.getBoundingClientRect().bottom ?? 72;
}
