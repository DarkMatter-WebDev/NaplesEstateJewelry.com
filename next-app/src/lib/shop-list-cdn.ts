/**
 * Netlify keeps a copy of each shop gallery view (2026-12-25 (17)), so a sleeping
 * server (about 7 s, measured) is not in the way. The page itself is still built per
 * visit: a separate saved `/shop` would reset the filter panel and the card glide.
 *
 * - `query` alone = every `?…` combination is its own copy. ⛔ Never a list of
 *   filter names: a forgotten one would show the wrong pieces.
 * - The tag is the one `refreshPieces` clears (lib/shop-refresh.ts), so a sale or an
 *   edit removes every copy at once.
 * - After a minute a copy is still handed out at once, and replaced behind.
 * - ⛔ The gallery must never contain anything about the visitor.
 *
 * To switch off: remove this from next.config.ts.
 */
export const SHOP_LIST_CDN_HEADERS = [
  { key: 'Netlify-CDN-Cache-Control', value: 'public, durable, max-age=60, stale-while-revalidate=604800' },
  { key: 'Netlify-Vary', value: 'query' },
  { key: 'Netlify-Cache-Tag', value: 'shop-catalog' },
];

/** The address as typed, and as the proxy hands it on (`/shop` becomes `/en/shop`). */
export const SHOP_LIST_SOURCES = ['/shop', '/:locale(en|es)/shop'];
