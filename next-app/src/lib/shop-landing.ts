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
// Paging and the per-page box scroll by themselves and never ask.

const MAX_AGE_MS = 15000;
let asked: { href: string; at: number } | null = null;

export function askShopLanding(href: string): void {
  if (typeof window === 'undefined') return;
  const url = new URL(href, window.location.origin);
  asked = { href: `${url.pathname}${url.search}`, at: Date.now() };
}

/** Puts the start of the catalog just under the header (on computers, level with the sticky filters). */
export function scrollToShopCatalog(): void {
  const catalog = document.querySelector<HTMLElement>('.shop-catalog-layout');
  if (!catalog) return;
  const sidebar = catalog.querySelector<HTMLElement>('.shop-filter-sidebar');
  const style = sidebar && getComputedStyle(sidebar);
  const offset = style?.position === 'sticky' ? parseFloat(style.top) : headerBottom() + 12;
  const top = Math.max(0, catalog.getBoundingClientRect().top + window.scrollY - offset);
  window.scrollTo({ top, behavior: 'instant' });
}

/** Runs before paint, ahead of the card glide (ShopProductGrid), which it keeps in step. */
export function landShopResults(): void {
  if (!asked) return;
  if (Date.now() - asked.at > MAX_AGE_MS) asked = null;
  if (asked?.href !== currentShopHref()) return;
  asked = null;
  if (landPassedResults()) shiftShopGridSnapshot(window.scrollY);
}

/** Brings the start of the results back when it has scrolled away under the header. */
export function landPassedResults(): boolean {
  const results = document.querySelector<HTMLElement>('.shop-gallery-toolbar');
  if (!results || results.getBoundingClientRect().top >= headerBottom() + pinnedRowHeight() - 1) return false;
  scrollToShopCatalog();
  return true;
}

/** Phones and tablets keep the filter buttons pinned under the header (ShopFilters); 0 on computers. */
function pinnedRowHeight(): number {
  return document.querySelector<HTMLElement>('.shop-filter-toggle-row')?.offsetHeight ?? 0;
}

function headerBottom(): number {
  return document.querySelector('header')?.getBoundingClientRect().bottom ?? 72;
}
