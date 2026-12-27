import { currentShopHref } from '@/lib/shop-reflow';

// Keeps a visitor's place when a filter tap turns into a full page load (owner,
// 2026-12-26: on an iPhone, "Sold" jumped to the top with the filters shut).
//
// The router normally swaps the list in place. It reloads the whole page instead when
// the tab was opened before the last deploy, or when the request fails. A new page
// starts at the top with the filter panel folded, so on the way out we note the spot
// and whether the panel was open, and the new page picks both up.

const STORAGE_KEY = 'nej:shop-resume';
const MAX_AGE_MS = 30000;

export interface ShopResume {
  scrollY: number;
  filtersOpen: boolean;
}

let leavingFor: { href: string; at: number } | null = null;
let resume: ShopResume | null | undefined;

function filtersAreOpen(): boolean {
  return document.querySelector('.shop-filters')?.getAttribute('data-filters-open') === 'true';
}

/** A filter or sort was just picked. */
export function expectShopList(href: string): void {
  if (typeof window === 'undefined') return;
  const url = new URL(href, window.location.origin);
  leavingFor = { href: `${url.pathname}${url.search}`, at: Date.now() };
}

/** The new list arrived in place: nothing to carry over. */
export function shopListArrived(): void {
  if (leavingFor?.href === currentShopHref()) leavingFor = null;
}

/** On `pagehide`. */
export function rememberShopResume(): void {
  if (!leavingFor || Date.now() - leavingFor.at > MAX_AGE_MS) return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
      href: leavingFor.href,
      at: Date.now(),
      scrollY: Math.max(0, window.scrollY),
      filtersOpen: filtersAreOpen(),
    }));
  } catch {
    // Only an enhancement.
  }
}

/** What the previous page left for this one. Read once per page load, then the same answer. */
export function shopResume(): ShopResume | null {
  if (typeof window === 'undefined') return null;
  if (resume !== undefined) return resume;
  resume = null;
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? 'null') as
      (Partial<ShopResume> & { href?: unknown; at?: unknown }) | null;
    window.sessionStorage.removeItem(STORAGE_KEY);
    if (
      saved
      && saved.href === currentShopHref()
      && typeof saved.at === 'number' && Date.now() - saved.at <= MAX_AGE_MS
      && typeof saved.scrollY === 'number' && Number.isFinite(saved.scrollY)
    ) {
      resume = { scrollY: Math.max(0, saved.scrollY), filtersOpen: saved.filtersOpen === true };
    }
  } catch {
    // Only an enhancement.
  }
  return resume;
}

/** The page has its final height again: a panel that was open is open. */
export function shopResumeSettled(saved: ShopResume): boolean {
  return !saved.filtersOpen || filtersAreOpen();
}

/** Leaving the list: coming back to it later in the visit is a normal return. */
export function finishShopResume(): void {
  resume = null;
}
