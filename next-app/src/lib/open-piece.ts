// Every tap that opens a piece goes through here (owner, 2026-12-25 (15): "apply the
// zoom to all other places a piece opens"): shop cards, the shop's list view, You Might
// Also Like, Recently Viewed, Just In, the Saved and cart panels, checkout, the account
// page and the homepage slideshow. The zoom itself is lib/photo-opening.ts.

import { getImageProps } from 'next/image';
import { PRODUCT_PHOTO_SIZES } from '@/components/shop/CrossFadeImage';
import { startPhotoOpening } from '@/lib/photo-opening';
import { armPhotoOpen } from '@/lib/photo-travel';
import { productPageTheme } from '@/lib/product-page-theme';
import type { ProductImagePaddingMap } from '@/types/product';

export interface PieceToOpen {
  id: string;
  /** Empty = a soft bar stands in for it. */
  title: string;
  /** The piece's FIRST photo, the one its page opens on. */
  image: string | null;
  imagePadding?: string | null;
  imagePaddingByImage?: ProductImagePaddingMap | null;
  /** How many photos it has, where the row knows. */
  photos?: number;
}

type TapEvent = Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>;

/** A new tab or window is not a trip. */
export function isPlainTap(event: TapEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/** Already on this piece's page (its own row in the cart): no page is coming, so no zoom. */
export function isPieceOpen(pathname: string, id: string): boolean {
  return pathname.replace(/^\/(?:en|es)(?=\/)/, '') === `/shop/${encodeURI(id)}`;
}

/**
 * Zoom `photo` (inside `frame`) into its place on the piece's page. The caller still
 * does the opening. False = nothing drawn: no photo to show, or not a plain tap.
 */
export function openPiece(event: TapEvent, piece: PieceToOpen, { frame, photo, price = '', firstPhoto = true, overPanel = false }: {
  frame: HTMLElement | null | undefined;
  photo: HTMLImageElement | null | undefined;
  /** As shown in the row. Empty = a soft bar stands in for it. */
  price?: string;
  /** False when a card is swiped to another photo. */
  firstPhoto?: boolean;
  /** The row is in a side panel: the photo flies over it while it slides away. */
  overPanel?: boolean;
}): boolean {
  if (!isPlainTap(event) || isPieceOpen(window.location.pathname, piece.id)) return false;
  const shown = photo?.complete && photo.naturalWidth > 0 ? photo.currentSrc : undefined;
  armPhotoOpen(piece.id, shown);
  if (!frame || !shown || !piece.image) return false;
  // The very file the item page will ask for, so it is loading before the page arrives.
  const big = firstPhoto
    ? getImageProps({ src: piece.image, alt: '', fill: true, sizes: PRODUCT_PHOTO_SIZES, unoptimized: piece.image.startsWith('/assets/') }).props
    : null;
  return startPhotoOpening({
    productId: piece.id,
    card: frame,
    photo: shown,
    title: piece.title,
    price,
    // Most pieces have several; it only decides whether the small row is drawn.
    photos: piece.photos ?? 3,
    theme: productPageTheme(piece.imagePadding, piece.imagePaddingByImage, piece.image),
    big: big ? { src: big.src, srcset: big.srcSet, sizes: big.sizes } : undefined,
    overPanel,
  });
}
