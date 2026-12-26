'use client';

import { useState, useRef, useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { productImagePaddingBackground, productImagePaddingForImage, type ProductImagePaddingMap } from '@/types/product';
import { buildProductMediaItems, type PublicProductVideo } from '@/lib/product-video';
import {
  buildCircularThumbnailItems,
  getThumbnailLoopDirection,
  getSettledThumbnailScrollLeft,
  getWholeThumbnailScrollLeft,
  getWholeThumbnailTrackLayout,
  type ThumbnailCopy,
  type ThumbnailLoopDirection,
} from '@/lib/product-gallery-thumbnails';
import { productThumbnailLoading } from '@/lib/storefront-image-loading';
import { attachPhotoSwipe } from '@/lib/photo-swipe';
import { clearPhotoTravel, markOpenedFromShop, PHOTO_TRAVEL_SETTLE_MS, travellingPhoto } from '@/lib/photo-travel';
import { AppIcon } from '@/components/AppIcon';
import CrossFadeImage, { PRODUCT_PHOTO_SIZES } from '@/components/shop/CrossFadeImage';
import { landPhotoOpening } from '@/lib/photo-opening';

// The hover/touch magnifier was removed on 2026-08-04 (owner request) at every
// viewport. Full-size viewing is the lightbox, which is what the main image's
// click already opens. Anything reintroducing a magnifier also has to bring back
// the edge dead-zone it needed to keep the prev/next buttons usable.
const thumbnailAnimationFrames = new WeakMap<HTMLDivElement, number>();

function cancelThumbnailTrackAnimation(track: HTMLDivElement) {
  const frame = thumbnailAnimationFrames.get(track);
  if (frame !== undefined) window.cancelAnimationFrame(frame);
  thumbnailAnimationFrames.delete(track);
  delete track.dataset.thumbnailMotion;
}

function findThumbnail(
  track: HTMLDivElement,
  copy: ThumbnailCopy,
  logicalIndex: number,
) {
  return Array.from(track.querySelectorAll<HTMLElement>('[data-thumbnail-copy]')).find(
    (element) => (
      element.dataset.thumbnailCopy === copy
      && Number(element.dataset.thumbnailIndex) === logicalIndex
    ),
  ) ?? null;
}

/**
 * A thumbnail's LAYOUT width and the gap after it.
 *
 * 🔴 Never `getBoundingClientRect()` here: it returns the size as DRAWN, and the
 * page's entrance (`[data-customer-reveal]` in globals.css) draws everything at 99.2% while
 * it plays. The strip is first fitted during exactly that moment, so 4 frames
 * came out 278px wide instead of 280 and the last frame lost its right border
 * (owner's iPhone, 2026-12-22 (3)). offsetWidth / offsetLeft ignore transforms.
 */
function measureThumbnailCard(thumbnail: HTMLElement) {
  const next = thumbnail.nextElementSibling as HTMLElement | null;
  const style = window.getComputedStyle(thumbnail.parentElement ?? thumbnail);
  return {
    width: thumbnail.offsetWidth,
    gap: next
      ? Math.max(0, next.offsetLeft - thumbnail.offsetLeft - thumbnail.offsetWidth)
      : Number.parseFloat(style.columnGap || style.gap) || 0,
  };
}

function positionThumbnailPair(
  track: HTMLDivElement,
  target: HTMLElement,
  behavior: ScrollBehavior,
  inlinePadding = 0,
  onComplete?: () => void,
) {
  const { width: cardWidth, gap } = measureThumbnailCard(target);
  const visibleCount = Math.max(
    1,
    Math.round((track.clientWidth - inlinePadding * 2 + gap) / (cardWidth + gap)),
  );
  // Distance from the first card, so neither the scroll position nor a
  // transform on the page can bend it (see measureThumbnailCard).
  const firstCard = track.querySelector<HTMLElement>('[data-thumbnail-copy]') ?? target;
  const targetContentLeft = inlinePadding + target.offsetLeft - firstCard.offsetLeft;
  // Clamp to the physically scrollable range. An unreachable target would
  // otherwise freeze the eased animation against the browser's own clamp for
  // its whole duration (the boundary "stutter"); clamping first means the
  // distance and duration always describe motion that can actually happen.
  const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
  const left = Math.min(maxScrollLeft, Math.max(0, getWholeThumbnailScrollLeft(
    targetContentLeft,
    visibleCount,
    cardWidth,
    gap,
    inlinePadding,
  )));
  cancelThumbnailTrackAnimation(track);

  if (behavior === 'auto') {
    track.scrollLeft = left;
    onComplete?.();
    return;
  }

  const startLeft = track.scrollLeft;
  const distance = left - startLeft;
  if (Math.abs(distance) < 0.5) {
    track.scrollLeft = left;
    onComplete?.();
    return;
  }

  const cardStride = Math.max(1, cardWidth + gap);
  const duration = Math.min(480, 260 + (Math.abs(distance) / cardStride) * 35);
  const startedAt = window.performance.now();
  track.dataset.thumbnailMotion = 'flowing';
  const animate = (now: number) => {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;
    track.scrollLeft = startLeft + distance * eased;

    if (progress < 1) {
      const frame = window.requestAnimationFrame(animate);
      thumbnailAnimationFrames.set(track, frame);
    } else {
      track.scrollLeft = left;
      thumbnailAnimationFrames.delete(track);
      delete track.dataset.thumbnailMotion;
      onComplete?.();
    }
  };

  const frame = window.requestAnimationFrame(animate);
  thumbnailAnimationFrames.set(track, frame);
}

function fitWholeThumbnailCards(track: HTMLDivElement, inlinePadding: number) {
  const thumbnail = track.querySelector<HTMLElement>('[data-thumbnail-copy]');
  if (!thumbnail) return;

  cancelThumbnailTrackAnimation(track);
  // 🔴 Read the scroll position BEFORE the width is cleared, and put it back
  // after the snap. Clearing the inline width lets the track grow to its
  // content for one layout, and on a screen wider than the whole strip
  // (26 cards ≈ 1880px, so any 1920px monitor) that leaves it with no overflow
  // for that instant — at which point the browser clamps `scrollLeft` to 0 and
  // never restores it. `positionThumbnailPair` then read a start of 0 and eased
  // the strip from the very first thumbnail out to the active one on EVERY
  // click: the owner's "fast total cycle" in the lightbox (2026-09-02, found on
  // a 1920px display; invisible on narrower windows, where the strip always
  // overflows, and on reduced-motion machines, which jump instantly). The page
  // rail is capped at `100vw - 8rem`, so it hits the same clamp from ~2008px.
  const scrollLeftBeforeFit = track.scrollLeft;
  // Clear the previous snapped width before measuring the space currently
  // offered by the responsive parent.
  track.style.width = '';
  track.style.flexShrink = '';
  const { width: cardWidth, gap } = measureThumbnailCard(thumbnail);
  // clientWidth is integer-ROUNDED, so a fractional available width (423.6px
  // happens whenever the fluid parent lands off-pixel) can round UP — the
  // snapped width then exceeds the real space by under a pixel, flexbox
  // squeezes the track back down, and the last card's right border hangs in
  // the missing fraction and gets clipped. Floor the fractional truth instead.
  // The computed width is fractional too, and unlike a client rect it ignores transforms.
  const availableWidth = Math.floor(Number.parseFloat(window.getComputedStyle(track).width));
  // Never show more slots than there are real images: with `visibleCount`
  // capped at the original count, every scroll target (including both wrap
  // clones) stays within the physically scrollable range, keeping boundary
  // motion smooth for small collections too.
  const originalCount = track.querySelectorAll('[data-thumbnail-copy="original"]').length;
  const { trackWidth } = getWholeThumbnailTrackLayout(
    availableWidth,
    cardWidth,
    gap,
    inlinePadding,
    Math.max(1, Math.min(6, originalCount)),
  );
  track.style.width = `${trackWidth}px`;
  // The snapped width is exact by construction — never let the flex algorithm
  // shave sub-pixels off it (that clips the last card's right border).
  track.style.flexShrink = '0';
  // Restore the position the clamp may have zeroed (see above). Reading
  // `scrollLeft` here forces the layout with the snapped width, so the
  // assignment lands on a track that overflows again and is honoured.
  if (track.scrollLeft !== scrollLeftBeforeFit) track.scrollLeft = scrollLeftBeforeFit;
  // Enables the CSS that soft-fades a partial trailing card during the
  // pre-hydration window, before this fit has ever run.
  track.dataset.thumbnailFit = 'true';
}

/** How long the strip must be still before a hand-scroll counts as finished. */
const HAND_SCROLL_SETTLE_DELAY_MS = 140;
/** The glide to the nearest whole thumbnail. */
const HAND_SCROLL_SETTLE_MS = 200;

/**
 * After a hand-scroll (trackpad, Shift + wheel, finger drag) the strip comes to
 * rest on the nearest whole thumbnail, so no frame is left cut at either end.
 * Owner, 2026-12-20 (thumbnail mockup 1): a 2px nudge had left the last frame
 * without its right border. Reduced motion = instant.
 */
function settleThumbnailTrack(track: HTMLDivElement, inlinePadding: number) {
  const trackLeft = track.getBoundingClientRect().left;
  const offsets = Array.from(track.querySelectorAll<HTMLElement>('[data-thumbnail-copy]'))
    .map((card) => card.getBoundingClientRect().left - trackLeft);
  const startLeft = track.scrollLeft;
  const left = getSettledThumbnailScrollLeft(
    startLeft,
    offsets,
    inlinePadding,
    Math.max(0, track.scrollWidth - track.clientWidth),
  );
  if (left === null) return;
  cancelThumbnailTrackAnimation(track);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    track.scrollLeft = left;
    return;
  }
  const distance = left - startLeft;
  const startedAt = window.performance.now();
  const animate = (now: number) => {
    const progress = Math.min(1, (now - startedAt) / HAND_SCROLL_SETTLE_MS);
    const eased = 1 - Math.pow(1 - progress, 3);
    track.scrollLeft = startLeft + distance * eased;
    if (progress < 1) {
      thumbnailAnimationFrames.set(track, window.requestAnimationFrame(animate));
    } else {
      track.scrollLeft = left;
      thumbnailAnimationFrames.delete(track);
    }
  };
  thumbnailAnimationFrames.set(track, window.requestAnimationFrame(animate));
}

/**
 * Spare room at each end of the page strip (its `px-1`), so a frame's border
 * never sits right on the clipping edge (owner, 2026-12-22 (3): "a little bit
 * wider"). Must stay under the 8px gap or a sliver of the next frame shows.
 */
const PAGE_STRIP_INLINE_PADDING = 4;

function useCircularThumbnailTrack(
  itemCount: number,
  activeIndex: number,
  enabled = true,
  inlinePadding = 0,
) {
  const trackRef = useRef<HTMLDivElement>(null);
  const loopDirectionRef = useRef<ThumbnailLoopDirection>(null);
  const settleLoopRef = useRef<(() => void) | null>(null);
  const initializedRef = useRef(false);

  const prepareNavigation = useCallback((direction: ThumbnailLoopDirection) => {
    // If another click lands before a boundary animation settles, first swap
    // the visible clone for its identical original. The user sees no jump, and
    // the new navigation starts from a canonical scroll position.
    settleLoopRef.current?.();
    loopDirectionRef.current = direction;
  }, []);

  // Before the first paint, not after: an arriving photo's page is drawn once and held
  // for 0.7 s, so a strip fitted later jumped at the end (2026-12-25 (12)).
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!enabled || !track || itemCount < 2) return;

    const direction = loopDirectionRef.current;
    const targetCopy: ThumbnailCopy = direction === 'forward'
      ? 'after'
      : direction === 'backward'
        ? 'before'
        : 'original';
    const targetIndex = direction === 'forward'
      ? 0
      : direction === 'backward'
        ? itemCount - 1
        : activeIndex;
    const target = findThumbnail(track, targetCopy, targetIndex);
    if (!target) return;

    fitWholeThumbnailCards(track, inlinePadding);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = initializedRef.current && !reducedMotion ? 'smooth' : 'auto';
    initializedRef.current = true;

    if (!direction) {
      positionThumbnailPair(track, target, behavior, inlinePadding);
      loopDirectionRef.current = null;
      return;
    }

    let settled = false;
    let fallbackTimer = 0;
    const settle = () => {
      if (settled) return;
      settled = true;
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      const original = findThumbnail(track, 'original', activeIndex);
      if (original) positionThumbnailPair(track, original, 'auto', inlinePadding);
      loopDirectionRef.current = null;
      if (settleLoopRef.current === settle) settleLoopRef.current = null;
    };

    settleLoopRef.current = settle;
    fallbackTimer = window.setTimeout(settle, reducedMotion ? 0 : 650);
    positionThumbnailPair(track, target, behavior, inlinePadding, settle);

    return () => {
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      if (settleLoopRef.current === settle) settleLoopRef.current = null;
    };
  }, [activeIndex, enabled, inlinePadding, itemCount]);

  useEffect(() => {
    const track = trackRef.current;
    if (!enabled || !track || itemCount < 2 || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      if (settleLoopRef.current || thumbnailAnimationFrames.has(track)) return;
      fitWholeThumbnailCards(track, inlinePadding);
      const original = findThumbnail(track, 'original', activeIndex);
      if (original) positionThumbnailPair(track, original, 'auto', inlinePadding);
    });
    observer.observe(track.parentElement ?? track);
    return () => observer.disconnect();
  }, [activeIndex, enabled, inlinePadding, itemCount]);

  // Hand-scroll → settle on a whole thumbnail. Only a wheel/trackpad or a touch
  // marks a scroll as the shopper's own; the arrows, thumbnail clicks, the fit
  // and the wrap-around move the strip in code and already land on whole cards.
  // It waits until the strip has been still for a moment and no finger is
  // down, so it never fights a swipe or a phone's momentum glide.
  useEffect(() => {
    const track = trackRef.current;
    if (!enabled || !track || itemCount < 2) return;

    let handScroll = false;
    let touching = false;
    let timer = 0;
    const schedule = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = 0;
        if (!handScroll || touching) return;
        if (settleLoopRef.current || thumbnailAnimationFrames.has(track)) return;
        handScroll = false;
        settleThumbnailTrack(track, inlinePadding);
      }, HAND_SCROLL_SETTLE_DELAY_MS);
    };
    const onWheel = () => {
      handScroll = true;
      schedule();
    };
    const onTouchStart = () => {
      handScroll = true;
      touching = true;
      if (thumbnailAnimationFrames.has(track)) cancelThumbnailTrackAnimation(track);
    };
    const onTouchEnd = () => {
      touching = false;
      schedule();
    };
    const onScroll = () => {
      if (handScroll && !thumbnailAnimationFrames.has(track)) schedule();
    };

    track.addEventListener('wheel', onWheel, { passive: true });
    track.addEventListener('touchstart', onTouchStart, { passive: true });
    track.addEventListener('touchend', onTouchEnd, { passive: true });
    track.addEventListener('touchcancel', onTouchEnd, { passive: true });
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (timer) window.clearTimeout(timer);
      track.removeEventListener('wheel', onWheel);
      track.removeEventListener('touchstart', onTouchStart);
      track.removeEventListener('touchend', onTouchEnd);
      track.removeEventListener('touchcancel', onTouchEnd);
      track.removeEventListener('scroll', onScroll);
    };
  }, [enabled, inlinePadding, itemCount]);

  return { trackRef, prepareNavigation };
}

interface Props {
  images: string[];
  title: string;
  imagePadding?: string | null;
  imagePaddingByImage?: ProductImagePaddingMap | null;
  video?: PublicProductVideo | null;
  locale?: string;
  /** The item: a shop card's photo with this id grows into the main photo. */
  productId?: string;
}

export default function ProductImageGallery({ images, title, imagePadding = null, imagePaddingByImage = null, video = null, locale = 'en', productId = '' }: Props) {
  // Where a shop card's photo lands (lib/photo-travel.ts).
  useEffect(() => {
    if (!productId) return;
    markOpenedFromShop(productId);
    const timer = window.setTimeout(() => clearPhotoTravel('open'), PHOTO_TRAVEL_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [productId]);
  const [active, setActive] = useState(0);
  const [videoSelected, setVideoSelected] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  // Photo changes cross-fade through CrossFadeImage (2026-12-21 (12)): the photo on
  // screen stays until the next one has LOADED, then the next one fades in over it.

  const hasMultipleImages = images.length > 1;
  const isEs = locale === 'es';
  const labels = isEs ? {
    productVideo: 'Video del producto',
    viewFullSize: 'Ver en tamaño completo',
    previousMedia: 'Contenido anterior',
    nextMedia: 'Contenido siguiente',
    previousMediaThumbnail: 'Miniatura anterior',
    nextMediaThumbnail: 'Miniatura siguiente',
    playProductVideo: 'Reproducir video del producto',
    viewImage: (index: number) => `Ver imagen ${index}`,
    fullSizeViewer: `${title} - visor de imagen en tamaño completo`,
    closeImageViewer: 'Cerrar visor de imágenes',
    close: 'Cerrar',
    previousImage: 'Imagen anterior',
    nextImage: 'Imagen siguiente',
  } : {
    productVideo: 'Product video',
    viewFullSize: 'Click to view full size',
    previousMedia: 'Previous media',
    nextMedia: 'Next media',
    previousMediaThumbnail: 'Previous media thumbnail',
    nextMediaThumbnail: 'Next media thumbnail',
    playProductVideo: 'Play product video',
    viewImage: (index: number) => `View image ${index}`,
    fullSizeViewer: `${title} - full size image viewer`,
    closeImageViewer: 'Close image viewer',
    close: 'Close',
    previousImage: 'Previous image',
    nextImage: 'Next image',
  };
  const mediaItems = useMemo(() => buildProductMediaItems(images.length, Boolean(video)), [images.length, video]);
  const hasMultipleMedia = mediaItems.length > 1;
  const activeMediaIndex = useMemo(() => {
    const index = videoSelected
      ? mediaItems.findIndex((item) => item.type === 'video')
      : mediaItems.findIndex((item) => item.type === 'image' && item.index === active);
    return Math.max(0, index);
  }, [active, mediaItems, videoSelected]);
  const circularMediaItems = useMemo(() => buildCircularThumbnailItems(mediaItems), [mediaItems]);
  const circularImageItems = useMemo(() => buildCircularThumbnailItems(images), [images]);
  const {
    trackRef: mediaThumbnailTrackRef,
    prepareNavigation: prepareMediaThumbnailNavigation,
  } = useCircularThumbnailTrack(mediaItems.length, activeMediaIndex, true, PAGE_STRIP_INLINE_PADDING);
  const {
    trackRef: lightboxThumbnailTrackRef,
    prepareNavigation: prepareLightboxThumbnailNavigation,
  } = useCircularThumbnailTrack(images.length, active, lightboxOpen, 8);

  const moveToImage = useCallback((index: number) => {
    setVideoSelected(false);
    setActive(index);
  }, []);

  const moveToVideo = useCallback(() => {
    setLightboxOpen(false);
    setVideoSelected(true);
  }, []);

  const showPreviousImage = useCallback(() => {
    const targetIndex = (active - 1 + images.length) % images.length;
    prepareLightboxThumbnailNavigation(getThumbnailLoopDirection(active, targetIndex, images.length));
    prepareMediaThumbnailNavigation(null);
    setActive(targetIndex);
  }, [active, images.length, prepareLightboxThumbnailNavigation, prepareMediaThumbnailNavigation]);

  const showNextImage = useCallback(() => {
    const targetIndex = (active + 1) % images.length;
    prepareLightboxThumbnailNavigation(getThumbnailLoopDirection(active, targetIndex, images.length));
    prepareMediaThumbnailNavigation(null);
    setActive(targetIndex);
  }, [active, images.length, prepareLightboxThumbnailNavigation, prepareMediaThumbnailNavigation]);

  const showPreviousMedia = useCallback(() => {
    const currentIndex = videoSelected ? mediaItems.findIndex((item) => item.type === 'video') : mediaItems.findIndex((item) => item.type === 'image' && item.index === active);
    const targetIndex = (currentIndex - 1 + mediaItems.length) % mediaItems.length;
    const target = mediaItems[targetIndex];
    prepareMediaThumbnailNavigation(getThumbnailLoopDirection(currentIndex, targetIndex, mediaItems.length));
    prepareLightboxThumbnailNavigation(null);
    if (target?.type === 'video') moveToVideo();
    else if (target) moveToImage(target.index);
  }, [active, mediaItems, moveToImage, moveToVideo, prepareLightboxThumbnailNavigation, prepareMediaThumbnailNavigation, videoSelected]);

  const showNextMedia = useCallback(() => {
    const currentIndex = videoSelected ? mediaItems.findIndex((item) => item.type === 'video') : mediaItems.findIndex((item) => item.type === 'image' && item.index === active);
    const targetIndex = (currentIndex + 1) % mediaItems.length;
    const target = mediaItems[targetIndex];
    prepareMediaThumbnailNavigation(getThumbnailLoopDirection(currentIndex, targetIndex, mediaItems.length));
    prepareLightboxThumbnailNavigation(null);
    if (target?.type === 'video') moveToVideo();
    else if (target) moveToImage(target.index);
  }, [active, mediaItems, moveToImage, moveToVideo, prepareLightboxThumbnailNavigation, prepareMediaThumbnailNavigation, videoSelected]);

  // A finished swipe must not also open the lightbox: the browser still fires a
  // click after the gesture, and to that handler a swipe is indistinguishable
  // from a tap.
  const suppressNextClick = useRef(false);

  const openLightbox = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (videoSelected) return;
    if (suppressNextClick.current) {
      suppressNextClick.current = false;
      return;
    }
    // Ignore clicks that land on the prev/next edge buttons. `Element`, NOT
    // `HTMLElement`: the chevron inside each button is an inline SVG, and an
    // SVGElement fails an `instanceof HTMLElement` test — which is exactly why
    // clicking the visible arrow used to fall through and open the lightbox
    // (fixed 2026-08-04). The buttons also stop propagation themselves; this
    // stays as the backstop for a click landing on the button's padding.
    if (e.target instanceof Element && e.target.closest('.product-gallery-edge-button')) return;
    setLightboxOpen(true);
  }, [videoSelected]);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  // While the lightbox is open: lock body scroll and wire Esc / arrow keys.
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLightbox();
      else if (event.key === 'ArrowLeft') showPreviousImage();
      else if (event.key === 'ArrowRight') showNextImage();
    };
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [lightboxOpen, closeLightbox, showPreviousImage, showNextImage]);

  // An edge arrow navigates and nothing else: the main image sits under it and
  // opens the lightbox on click, so the button must not let that click bubble.
  const handleEdgeNavigation = useCallback((e: React.MouseEvent<HTMLButtonElement>, move: () => void) => {
    e.stopPropagation();
    move();
  }, []);

  /**
   * Fade each edge bar in as the cursor approaches ITS side (owner request
   * 2026-08-04), reaching solid once the pointer is actually over the bar.
   * Writes two custom properties on the frame; the bars read their own one, so
   * this is a single element to update per move.
   *
   * The CLICKABLE area is unchanged — only the reveal ramps. That separation is
   * the point: the bar can advertise itself from a distance without widening
   * the region that steals a click meant for the lightbox.
   */
  const revealFrameRef = useRef<HTMLDivElement>(null);
  // The tapped card's photo is on screen already (lib/photo-opening.ts): take it over.
  useLayoutEffect(() => {
    if (productId && revealFrameRef.current) landPhotoOpening(productId, revealFrameRef.current);
  }, [productId]);
  // The card's own picture, under the big photo until that one is ready to draw.
  const [standIn, setStandIn] = useState(() => (productId ? travellingPhoto(productId) : null));
  useEffect(() => {
    if (!standIn) return;
    let gone = false;
    const samePhoto = [images[0], encodeURIComponent(images[0])].some((src) => standIn.includes(src));
    const big = revealFrameRef.current?.querySelector<HTMLImageElement>('[data-layer="0"]');
    void Promise.all([
      big?.decode().catch(() => undefined),
      // The same picture may stay until everything is still; another one (a swiped card) goes at once.
      new Promise((resolve) => window.setTimeout(resolve, samePhoto ? PHOTO_TRAVEL_SETTLE_MS : 0)),
    ]).then(() => { if (!gone) setStandIn(null); });
    return () => { gone = true; };
  }, [standIn, images]);
  const revealFrameId = useRef<number | null>(null);

  const paintEdgeReveal = useCallback((clientX: number | null) => {
    const frame = revealFrameRef.current;
    if (!frame) return;
    if (clientX == null) {
      frame.style.setProperty('--edge-prev-reveal', '0');
      frame.style.setProperty('--edge-next-reveal', '0');
      return;
    }
    const rect = frame.getBoundingClientRect();
    if (!rect.width) return;
    const barWidth = frame
      .querySelector<HTMLElement>('.product-gallery-edge-next')
      ?.getBoundingClientRect().width ?? 0;
    // The ramp reaches this far INWARD from the bar's inner edge. Proportional
    // so a 576px frame and a 344px one feel the same.
    const ramp = rect.width * 0.28;
    const reveal = (distanceFromEdge: number) => {
      const inward = distanceFromEdge - barWidth;
      if (inward <= 0) return 1;
      if (inward >= ramp) return 0;
      const t = 1 - inward / ramp;
      return t * t * (3 - 2 * t); // smoothstep: faint far out, firm up close
    };
    const x = clientX - rect.left;
    frame.style.setProperty('--edge-prev-reveal', reveal(x).toFixed(3));
    frame.style.setProperty('--edge-next-reveal', reveal(rect.width - x).toFixed(3));
  }, []);

  const pendingRevealX = useRef<number | null>(null);

  /**
   * Swipe the main image to change photo (owner request 2026-08-05). This is
   * the ONLY on-image control below 768px, where the edge bars are hidden; from
   * 768px up it runs alongside them.
   *
   * ⚠️ **This used to be React `pointermove` handlers, and that could not work.**
   * `preventDefault` on a pointer event does nothing to scrolling, so the
   * browser's own direction detection always won: it claimed the gesture as a
   * scroll and fired `pointercancel` before the old 10px horizontal threshold
   * was reached. The shop cards hit exactly this and were moved to native
   * non-passive touch listeners on 2026-08-09; this surface was missed and kept
   * the broken version until the owner reported it again on 2026-08-17 —
   * "very hard to get to register, and it tries to scroll down instead".
   *
   * The gesture now lives in `lib/photo-swipe.ts`, shared with the cards, so
   * the two cannot drift apart again. Touch only — a mouse drag stays a plain
   * click so the lightbox and text selection behave as before, which is free
   * here because touch listeners never fire for a mouse.
   */
  const swipeDeps = useRef({ hasMultipleMedia, videoSelected, showNextMedia, showPreviousMedia, hasMultipleImages, showNextImage, showPreviousImage });
  useEffect(() => {
    swipeDeps.current = { hasMultipleMedia, videoSelected, showNextMedia, showPreviousMedia, hasMultipleImages, showNextImage, showPreviousImage };
  });

  useEffect(() => {
    const frame = revealFrameRef.current;
    if (!frame) return;
    return attachPhotoSwipe(frame, () => {
      const deps = swipeDeps.current;
      return {
        onDragged: () => {
          // ANY drag swallows the click that follows — even a horizontal one too
          // short to advance. The visitor dragged, they did not tap, so the
          // lightbox must not open. Browsers usually suppress the click
          // themselves once a touch becomes a scroll, but that is not something
          // to depend on.
          suppressNextClick.current = true;
        },
        // A selected video owns its own gestures, and one photo cannot swipe.
        canSwipe: () => deps.hasMultipleMedia && !deps.videoSelected,
        onSwipe: (direction) => {
          if (direction === 'next') deps.showNextMedia();
          else deps.showPreviousMedia();
        },
      };
    });
  }, []);

  // The same swipe in the full-screen viewer (owner, 2026-12-25).
  const lightboxStageRef = useRef<HTMLDivElement>(null);
  const lightboxDraggedAt = useRef(0);
  useEffect(() => {
    const stage = lightboxStageRef.current;
    if (!lightboxOpen || !stage) return;
    const viewport = window.visualViewport;
    const zoomed = () => (viewport?.scale ?? 1) > 1.01;
    // Zoomed in, one finger must move around the photo; at normal size it swipes.
    const syncTouchAction = () => { stage.style.touchAction = zoomed() ? 'auto' : 'pan-y pinch-zoom'; };
    syncTouchAction();
    viewport?.addEventListener('resize', syncTouchAction);
    const detach = attachPhotoSwipe(stage, () => {
      const deps = swipeDeps.current;
      return {
        isEnabled: () => !zoomed(),
        onDragged: () => { lightboxDraggedAt.current = Date.now(); },
        canSwipe: () => deps.hasMultipleImages,
        onSwipe: (direction) => {
          if (direction === 'next') deps.showNextImage();
          else deps.showPreviousImage();
        },
      };
    });
    return () => {
      viewport?.removeEventListener('resize', syncTouchAction);
      detach();
    };
  }, [lightboxOpen]);

  /** A tap beside the photo closes the viewer; the click a finished drag leaves behind does not. */
  const closeLightboxFromStage = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && Date.now() - lightboxDraggedAt.current > 400) closeLightbox();
  };

  const handleFramePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    // Mouse only. A touch device keeps the CSS `(hover: none)` treatment, and
    // writing an inline value here would override it permanently after one tap.
    if (e.pointerType !== 'mouse') return;
    // Always record the LATEST position, then coalesce to one paint per frame.
    // Storing it in a ref rather than capturing it in the callback matters: the
    // scheduled frame must paint where the cursor is now, not where it was when
    // the frame was first requested.
    pendingRevealX.current = e.clientX;
    if (revealFrameId.current !== null) return;
    revealFrameId.current = window.requestAnimationFrame(() => {
      revealFrameId.current = null;
      paintEdgeReveal(pendingRevealX.current);
    });
  }, [paintEdgeReveal]);

  const handleFramePointerLeave = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    // Cancel any queued paint, or it would re-light the bar just after the
    // pointer left (rAF does not run while the tab is hidden, so a stale frame
    // can land much later).
    if (revealFrameId.current !== null) {
      window.cancelAnimationFrame(revealFrameId.current);
      revealFrameId.current = null;
    }
    pendingRevealX.current = null;
    paintEdgeReveal(null);
  }, [paintEdgeReveal]);

  useEffect(() => () => {
    if (revealFrameId.current !== null) window.cancelAnimationFrame(revealFrameId.current);
  }, []);

  if (!images.length) {
    return (
      <div
        className="flex aspect-square items-center justify-center rounded-2xl text-[#735c00]/35"
        style={{ background: 'var(--color-surface-container)' }}
      >
        <AppIcon name="image"  style={{ fontSize: '4rem' }} aria-hidden="true" />
      </div>
    );
  }

  // On the product detail page the image frame defaults to white. A padding the
  // admin explicitly set (white/black/custom) is still honored; only the unset
  // default ('none') — which would otherwise be light gray — becomes white.
  const resolveFrameBackground = (image: string, index: number) => {
    const padding = productImagePaddingForImage(imagePadding, imagePaddingByImage, image, index);
    return padding === 'none' ? '#ffffff' : productImagePaddingBackground(padding);
  };

  const current = images[active];
  // The photos either side, fetched quietly once the shopper starts moving through them.
  const neighbourImages = hasMultipleImages
    ? [images[(active + 1) % images.length], images[(active - 1 + images.length) % images.length]]
    : [];
  const imageFrameBackground = resolveFrameBackground(current, active);
  return (
    <div className="flex flex-col gap-3">
      {/* Main image */}
      {/* `pan-y pinch-zoom` hands horizontal gestures to the swipe handler while
          leaving vertical scrolling AND pinch-zoom to the browser — a plain
          `none` would take all three, and `auto` would let the browser consume
          the horizontal drag before we see it. */}
      {/* The remaining pointer handlers are the MOUSE edge-bar reveal only; the
          swipe is bound natively in an effect above, because React's pointer
          events cannot preventDefault a scroll. */}
      <div
        ref={revealFrameRef}
        onPointerMove={handleFramePointerMove}
        onPointerLeave={handleFramePointerLeave}
        className="product-gallery-frame relative aspect-square overflow-hidden"
        style={{
          background: videoSelected ? '#0b0b0b' : imageFrameBackground,
          cursor: videoSelected ? 'default' : 'zoom-in',
          touchAction: videoSelected ? 'auto' : 'pan-y pinch-zoom',
        }}
        title={videoSelected ? labels.productVideo : labels.viewFullSize}
        onClick={openLightbox}
      >
        {videoSelected && video ? (
          <iframe
            src={video.iframeUrl}
            title={`${title} ${labels.productVideo.toLowerCase()}`}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <>
          {standIn && active === 0 && (
            // Plain <img>: it must ask for the very file the card already holds.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={standIn} alt="" aria-hidden="true" decoding="sync" className="absolute inset-0 h-full w-full object-contain object-center" />
          )}
          <CrossFadeImage
            src={current}
            alt={title}
            sizes={PRODUCT_PHOTO_SIZES}
            priority
            preload={neighbourImages}
          />
          </>
        )}

        {hasMultipleMedia && (
          <>
            {/* Full-height bars, not floating circles: the hit area has always
                been the whole side of the frame, so the bar draws exactly what
                is clickable. */}
            <button
              type="button"
              className="product-gallery-edge-button product-gallery-edge-prev"
              onClick={(e) => handleEdgeNavigation(e, showPreviousMedia)}
              aria-label={labels.previousMedia}
              title={labels.previousMedia}
            >
              <AppIcon name="chevron_left" className="product-gallery-edge-chevron" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="product-gallery-edge-button product-gallery-edge-next"
              onClick={(e) => handleEdgeNavigation(e, showNextMedia)}
              aria-label={labels.nextMedia}
              title={labels.nextMedia}
            >
              <AppIcon name="chevron_right" className="product-gallery-edge-chevron" aria-hidden="true" />
            </button>
          </>
        )}

      </div>

      {/* Thumbnails */}
      {hasMultipleMedia && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={showPreviousMedia}
            className="product-gallery-thumb-nav"
            aria-label={labels.previousMediaThumbnail}
            title={labels.previousMedia}
          >
            <AppIcon name="chevron_left" className="text-2xl" aria-hidden="true" />
          </button>

          <div
            ref={mediaThumbnailTrackRef}
            className="product-gallery-thumbnails product-gallery-thumbnail-track flex max-w-[calc(100vw-8rem)] items-center gap-2 overflow-x-auto px-1 py-1"
          >
            {circularMediaItems.map(({ item, logicalIndex, copy }) => {
              const isClone = copy !== 'original';
              const isActive = logicalIndex === activeMediaIndex;
              const selectThumbnail = () => {
                prepareMediaThumbnailNavigation(
                  getThumbnailLoopDirection(activeMediaIndex, logicalIndex, mediaItems.length),
                );
                prepareLightboxThumbnailNavigation(null);
                if (item.type === 'video') moveToVideo();
                else moveToImage(item.index);
              };

              if (item.type === 'video') return (
                <button
                  key={`product-video-${copy}-${logicalIndex}`}
                  type="button"
                  onClick={selectThumbnail}
                  className="product-gallery-thumbnail relative h-16 w-16 flex-shrink-0 overflow-hidden border-2 transition-all"
                  data-active={isActive ? 'true' : 'false'}
                  data-thumbnail-copy={copy}
                  data-thumbnail-index={logicalIndex}
                  style={{ borderColor: isActive ? 'var(--color-primary)' : 'var(--color-outline-variant)', background: '#171717' }}
                  aria-label={labels.playProductVideo}
                  aria-current={!isClone && isActive ? 'true' : undefined}
                  aria-hidden={isClone || undefined}
                  tabIndex={isClone ? -1 : undefined}
                >
                  <Image src={images[0]} alt="" fill sizes="64px" loading="eager" className="object-cover opacity-55" unoptimized={images[0].startsWith('/assets/')} />
                  <AppIcon name="play_circle" className="absolute inset-0 z-10 flex items-center justify-center text-3xl text-white" aria-hidden="true" />
                </button>
              );
              const i = item.index;
              const img = images[i] ?? current;
              const thumbnailFrameBackground = resolveFrameBackground(img, i);

              return (
                <button
                  key={`image-${i}-${copy}-${logicalIndex}`}
                  type="button"
                  onClick={selectThumbnail}
                  className="product-gallery-thumbnail relative h-16 w-16 flex-shrink-0 overflow-hidden border-2 transition-all"
                  data-active={isActive ? 'true' : 'false'}
                  data-thumbnail-copy={copy}
                  data-thumbnail-index={logicalIndex}
                  style={{
                    borderColor: isActive ? 'var(--color-primary)' : 'var(--color-outline-variant)',
                    background: thumbnailFrameBackground,
                  }}
                  aria-label={labels.viewImage(i + 1)}
                  aria-current={!isClone && isActive ? 'true' : undefined}
                  aria-hidden={isClone || undefined}
                  tabIndex={isClone ? -1 : undefined}
                >
                  <Image
                    src={img}
                    alt={isClone ? '' : `${title} ${i + 1}`}
                    fill
                    sizes="64px"
                    loading={productThumbnailLoading(i)}
                    className="object-contain object-center"
                    unoptimized={img.startsWith('/assets/')}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={showNextMedia}
            className="product-gallery-thumb-nav"
            aria-label={labels.nextMediaThumbnail}
            title={labels.nextMedia}
          >
            <AppIcon name="chevron_right" className="text-2xl" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Full-size lightbox — portaled to body so ancestor transforms don't
          clip the fixed overlay. */}
      {lightboxOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[1000] flex flex-col"
          style={{ background: 'rgba(18,14,7,0.94)' }}
          role="dialog"
          aria-modal="true"
          aria-label={labels.fullSizeViewer}
          onClick={(e) => { if (e.target === e.currentTarget) closeLightbox(); }}
        >
          <button
            type="button"
            onClick={() => closeLightbox()}
            aria-label={labels.closeImageViewer}
            title={labels.close}
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white transition-colors hover:bg-black/60"
          >
            <AppIcon name="close" className="text-[28px] leading-none" aria-hidden="true" />
          </button>

          <div
            ref={lightboxStageRef}
            className="relative flex flex-1 items-center justify-center px-4 pt-16 pb-4"
            onClick={closeLightboxFromStage}
          >
            <div className="relative h-full w-full max-w-5xl">
              <CrossFadeImage src={current} alt={title} sizes="100vw" preload={neighbourImages} />
            </div>

            {hasMultipleImages && (
              <>
                <button
                  type="button"
                  onClick={showPreviousImage}
                  aria-label={labels.previousImage}
                  title={labels.previousImage}
                  className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white transition-colors hover:bg-black/60"
                >
                  <AppIcon name="chevron_left" className="text-[32px] leading-none" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={showNextImage}
                  aria-label={labels.nextImage}
                  title={labels.nextImage}
                  className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white transition-colors hover:bg-black/60"
                >
                  <AppIcon name="chevron_right" className="text-[32px] leading-none" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {hasMultipleImages && (
            <div
              ref={lightboxThumbnailTrackRef}
              className="product-gallery-thumbnail-track mx-auto max-w-full overflow-x-auto pb-6"
            >
              <div className="mx-auto flex w-max gap-2 px-2">
                {circularImageItems.map(({ item: img, logicalIndex: i, copy }) => {
                  const isClone = copy !== 'original';
                  const isActive = i === active;
                  const thumbBg = resolveFrameBackground(img, i);
                  return (
                    <button
                      key={`lightbox-${i}-${copy}`}
                      type="button"
                      onClick={() => {
                        prepareLightboxThumbnailNavigation(
                          getThumbnailLoopDirection(active, i, images.length),
                        );
                        prepareMediaThumbnailNavigation(null);
                        moveToImage(i);
                      }}
                      className="relative h-16 w-16 flex-shrink-0 overflow-hidden border-2 transition-all"
                      data-thumbnail-copy={copy}
                      data-thumbnail-index={i}
                      style={{
                        borderColor: isActive ? 'var(--color-primary)' : 'rgba(255,255,255,0.35)',
                        background: thumbBg,
                      }}
                      aria-label={labels.viewImage(i + 1)}
                      aria-current={!isClone && isActive ? 'true' : undefined}
                      aria-hidden={isClone || undefined}
                      tabIndex={isClone ? -1 : undefined}
                    >
                      <Image
                        src={img}
                        alt={isClone ? '' : `${title} ${i + 1}`}
                        fill
                        sizes="64px"
                        className="object-contain object-center"
                        unoptimized={img.startsWith('/assets/')}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}
