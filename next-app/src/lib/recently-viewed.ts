// Recently viewed pieces (owner, 2026-12-20, recently-viewed mockup 2 "Build it").
//
// Kept ONLY in the shopper's own browser (localStorage), like the cart: nothing
// is sent to us or stored in an account. The privacy page's browser-storage
// line names it. Ids only — names, photos and prices are always read fresh, so
// a sold piece drops out and a price is always today's.

export const RECENTLY_VIEWED_KEY = 'nej-recently-viewed';
/** How many viewed pieces are remembered. */
export const RECENTLY_VIEWED_LIMIT = 12;
/** How many are shown in the row. */
export const RECENTLY_VIEWED_SHOWN = 4;

/** The list after viewing `id`: moved to the front, no repeats, capped. */
export function nextRecentlyViewed(list: readonly string[], id: string): string[] {
  const clean = String(id ?? '').trim();
  if (!clean) return list.slice(0, RECENTLY_VIEWED_LIMIT);
  return [clean, ...list.filter((item) => item !== clean)].slice(0, RECENTLY_VIEWED_LIMIT);
}

/** Only well-formed ids survive a stored value someone (or an old build) wrote badly. */
export function parseRecentlyViewed(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    const ids = value.filter((item): item is string => typeof item === 'string' && /^[\w-]{1,200}$/.test(item));
    return [...new Set(ids)].slice(0, RECENTLY_VIEWED_LIMIT);
  } catch {
    return [];
  }
}

export function readRecentlyViewed(): string[] {
  try {
    return parseRecentlyViewed(window.localStorage.getItem(RECENTLY_VIEWED_KEY));
  } catch {
    return [];
  }
}

/** Records a view and returns the list as it was BEFORE it (what the row shows). */
export function recordRecentlyViewed(id: string): string[] {
  const before = readRecentlyViewed();
  try {
    window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(nextRecentlyViewed(before, id)));
  } catch {
    // Storage refused (private mode, full): the row simply stays empty.
  }
  return before;
}

/** Ids to look up for the row: newest first, never the piece being viewed. */
export function recentlyViewedCandidates(before: readonly string[], currentId: string): string[] {
  return before.filter((id) => id !== currentId);
}
