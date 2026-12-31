'use client';

import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import Image from 'next/image';
import { AppIcon } from '@/components/AppIcon';
import PieceLink from '@/components/shop/PieceLink';
import type { PieceToOpen } from '@/lib/open-piece';
import { attachPhotoSwipe } from '@/lib/photo-swipe';
import { getShopCardDots } from '@/lib/shop-card-dots';
import { getMountedProductImageIndexes } from '@/lib/shop-card-images';
import { claimShopCardPhotoFocus, subscribeShopCardPhotoFocus } from '@/lib/shop-card-photo-focus';

interface Props {
  href: string;
  piece: PieceToOpen;
  images: string[];
  background: string;
  prioritizeImage: boolean;
  isEs: boolean;
  /** Drawn on the photo: the Sold / Inquire tag and the heart. */
  children: ReactNode;
}

/**
 * The list row's photo: swipe on a phone, small arrows under a cursor, dots below
 * (owner, 2026-12-31, shop rows mockup 3). Same gesture, dots and "one swiped piece
 * at a time" rule as the gallery card.
 */
export default function ShopListPhoto({ href, piece, images, background, prioritizeImage, isEs, children }: Props) {
  const [index, setIndex] = useState(0);
  const [engaged, setEngaged] = useState(false);
  const active = index < images.length ? index : 0;
  const mounted = useMemo(() => getMountedProductImageIndexes(images.length, active, engaged), [images.length, active, engaged]);
  const dots = getShopCardDots(images.length, active);
  const canPrevious = active > 0;
  const canNext = active < images.length - 1;

  const frameRef = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const latest = useRef({ canPrevious, canNext, id: piece.id });
  useEffect(() => {
    latest.current = { canPrevious, canNext, id: piece.id };
  });

  const step = (by: 1 | -1) => {
    claimShopCardPhotoFocus(piece.id);
    setEngaged(true);
    setIndex((current) => Math.min(Math.max(current + by, 0), images.length - 1));
  };
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });

  useEffect(() => subscribeShopCardPhotoFocus((focused) => {
    if (focused !== piece.id) setIndex(0);
  }), [piece.id]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    return attachPhotoSwipe(frame, () => ({
      onGestureStart: () => {
        dragged.current = false;
        setEngaged(true);
      },
      onDragged: () => {
        dragged.current = true;
      },
      canSwipe: (direction) => (direction === 'next' ? latest.current.canNext : latest.current.canPrevious),
      onSwipe: (direction) => stepRef.current(direction === 'next' ? 1 : -1),
    }));
  }, []);

  // A finished swipe must not also open the piece.
  const swallowDrag = (event: MouseEvent) => {
    if (!dragged.current) return;
    dragged.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className="shop-list-photo">
      <div
        ref={frameRef}
        className="shop-list-frame"
        style={{ touchAction: images.length > 1 ? 'pan-y pinch-zoom' : undefined }}
        onClickCapture={swallowDrag}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse' && images.length > 1) setEngaged(true);
        }}
      >
        <PieceLink
          href={href}
          piece={piece}
          prefetch={false}
          data-piece-photo=""
          data-card-photo={piece.id}
          data-photo-index={active}
          className="shop-list-thumb"
          style={{ background }}
        >
          {images.length > 0 ? mounted.map((i) => (
            <Image
              key={`${i}-${images[i]}`}
              src={images[i]}
              alt={i === active ? piece.title : ''}
              fill
              sizes="(max-width: 640px) 136px, 200px"
              className="pointer-events-none object-contain object-center transition-opacity duration-300"
              style={{ opacity: i === active ? 1 : 0 }}
              data-showing={i === active ? '' : undefined}
              priority={prioritizeImage && i === 0}
              loading={prioritizeImage && i === 0 ? undefined : 'lazy'}
              unoptimized={images[i].startsWith('/assets/')}
            />
          )) : (
            <AppIcon name="image" className="shop-list-thumb-placeholder" aria-hidden="true" />
          )}
        </PieceLink>
        {children}
        {canPrevious && (
          <button type="button" className="shop-list-arrow is-previous" aria-label={isEs ? 'Imagen anterior' : 'Previous image'} onClick={() => step(-1)}>
            <AppIcon name="chevron_left" aria-hidden="true" />
          </button>
        )}
        {canNext && (
          <button type="button" className="shop-list-arrow is-next" aria-label={isEs ? 'Imagen siguiente' : 'Next image'} onClick={() => step(1)}>
            <AppIcon name="chevron_right" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="shop-list-dots" aria-hidden="true">
        {dots.map((dot) => (
          <span key={dot.index} data-size={dot.size} data-active={dot.isActive || undefined} />
        ))}
      </div>
    </div>
  );
}
