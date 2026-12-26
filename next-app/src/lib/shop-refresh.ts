import 'server-only';
import { revalidateTag, unstable_cache } from 'next/cache';

/**
 * Item pages are saved ready-made (2026-12-25 (16)). This file is the only place
 * that says which saved pages a change must clear.
 *
 * ⛔ Never `revalidatePath('/shop/<id>')` for an item page: the proxy rewrites the
 * English address to `/en/shop/<id>`, so that call matches nothing (it never did;
 * nobody noticed while pages were built on every visit).
 */
const SHOP_LIST_TAG = 'shop-catalog';
const ALL_PIECE_PAGES_TAG = 'piece-pages';
/** Every item page shows other pieces (You Might Also Like). */
const PIECE_NEIGHBOURS_TAG = 'piece-neighbours';
const pieceTag = (id: string) => `piece:${id}`;

/**
 * Ties the page being rendered to its tags. The saved value means nothing; the
 * page's real reads stay unsaved, so a cleared page can only be rebuilt from
 * today's row.
 */
export async function tieToPiece(id: string): Promise<void> {
  await unstable_cache(async () => true, ['piece-page-tie', id], {
    revalidate: false,
    tags: [ALL_PIECE_PAGES_TAG, PIECE_NEIGHBOURS_TAG, pieceTag(id)],
  })();
}

/**
 * A piece was sold, edited, listed or removed. Its own pages and the shop lists
 * are cleared at once (the next visitor waits for a new one). Every other item
 * page is only marked old: it still opens instantly and is rebuilt behind.
 */
export function refreshPieces(ids: Array<string | null | undefined>): void {
  revalidateTag(SHOP_LIST_TAG, { expire: 0 });
  for (const id of new Set(ids)) if (id) revalidateTag(pieceTag(id), { expire: 0 });
  revalidateTag(PIECE_NEIGHBOURS_TAG, 'max');
}

/** A shop-wide setting changed: every item page and list is cleared at once. */
export function refreshAllPieces(): void {
  revalidateTag(SHOP_LIST_TAG, { expire: 0 });
  revalidateTag(ALL_PIECE_PAGES_TAG, { expire: 0 });
}
