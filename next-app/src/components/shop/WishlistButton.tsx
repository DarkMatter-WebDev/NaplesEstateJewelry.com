'use client';

import { useState } from 'react';
import { useWishlist, type WishlistItem } from '@/context/WishlistContext';
import { AppIcon } from '@/components/AppIcon';

interface Props {
  item: WishlistItem;
  /** 'icon' = heart only (product cards); 'button' = labelled button (detail page) */
  variant?: 'icon' | 'button';
  locale?: string;
}

/**
 * Heart pop (owner, 2026-12-20, heart mockup 1): a saved heart is red, and the
 * shopper's own save pops it (styles: `.wishlist-heart` in globals.css). `pop`
 * counts saves made here; it is 0 on load, so hearts that were already saved
 * never animate, and it is also the span's key, so every new save replays it.
 * Unsaving shows the outline again with no pop. A save also calls
 * celebrateSave(), which pops the header heart (SiteHeader) a beat later.
 */
export default function WishlistButton({ item, variant = 'icon', locale = 'en' }: Props) {
  const { isIn, toggle, celebrateSave } = useWishlist();
  const [pop, setPop] = useState(0);
  const saved = isIn(item.id);
  const isEs = locale === 'es';

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!saved) {
      setPop((n) => n + 1);
      celebrateSave();
    }
    toggle(item);
  }

  const heart = (size: string) => (
    <span key={pop} className="wishlist-heart" data-pop={pop > 0 ? '' : undefined} aria-hidden="true">
      <AppIcon name="favorite"
        fill={saved ? 'currentColor' : 'none'}
        data-wishlist-icon="true"
        style={{ fontSize: size, lineHeight: 1 }}
       />
    </span>
  );

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="outline-button flex items-center gap-2"
        style={saved ? { borderColor: '#735c00', color: '#735c00', background: 'color-mix(in srgb, #735c00 8%, transparent)' } : undefined}
        aria-pressed={saved}
        aria-label={saved ? (isEs ? 'Guardado' : 'Saved') : (isEs ? 'Guardar' : 'Save')}
        // Saving: the heart pop is the confirmation, so the pulse-to-confirm
        // ring is skipped. Unsaving keeps the ordinary pulse.
        data-no-pulse={saved ? undefined : ''}
      >
        {heart('16px')}
        {saved ? (isEs ? 'Guardado' : 'Saved') : (isEs ? 'Guardar' : 'Save')}
      </button>
    );
  }

  // icon variant — used on product cards (grid and list)
  return (
    <button
      type="button"
      onClick={handleClick}
      className="shop-card-wishlist-button flex items-center justify-center w-7 h-7 rounded-full transition-colors"
      style={{
        background: 'rgba(249,249,247,0.9)',
        color: '#5e5e5d',
        boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
      }}
      aria-pressed={saved}
      aria-label={saved ? (isEs ? 'Quitar de guardados' : 'Remove from saved') : (isEs ? 'Guardar' : 'Save')}
    >
      {heart('15px')}
    </button>
  );
}
