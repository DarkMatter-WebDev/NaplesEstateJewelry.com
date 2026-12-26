import type { CSSProperties } from 'react';
import {
  isDarkProductBackground,
  productImagePaddingBackground,
  productImagePaddingForImage,
  type ProductImagePaddingMap,
} from '@/types/product';

/**
 * The item page takes the background colour of the first photo, and lightens its
 * words on a dark one. Shared with the opening screen a tapped shop card draws
 * (lib/photo-opening.ts), so the colour never changes when the page arrives.
 * An unset padding ('none') is white, matching the gallery's own default.
 */
export function productPageTheme(
  imagePadding: string | null | undefined,
  imagePaddingByImage: ProductImagePaddingMap | null | undefined,
  firstImage: string | null | undefined,
) {
  const padding = productImagePaddingForImage(imagePadding, imagePaddingByImage, firstImage, 0);
  const background = padding === 'none' ? '#ffffff' : productImagePaddingBackground(padding);
  const isDark = isDarkProductBackground(background);
  const style: CSSProperties & Record<string, string> = { background };
  if (isDark) {
    style['--color-on-surface'] = '#f2f2f0';
    style['--color-on-surface-variant'] = '#cbc8c0';
    style['--color-primary'] = '#e9c349';
    style['--color-outline-variant'] = 'rgba(255,255,255,0.20)';
  }
  return { isDark, style };
}
