'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  type CrossFadeLayer,
  fadingCrossFadeLayer,
  initialCrossFadeLayers,
  markCrossFadeLayerLoaded,
  pushCrossFadeLayer,
  settleCrossFadeLayers,
} from '@/lib/cross-fade-layers';

/** The item page's big photo. A tapped shop card asks for the same file (lib/photo-opening.ts). */
export const PRODUCT_PHOTO_SIZES = '(max-width: 768px) 100vw, 50vw';

/** Matches `.cross-fade-image-layer` in globals.css (plus a little slack). */
const FADE_MS = 420;

/**
 * A `fill` photo that cross-fades smoothly to each new `src` (owner, 2026-12-21 (12)).
 * The photo on screen stays until the next one has loaded, then the next one fades
 * in over it — no blank frame, no pop (lib/cross-fade-layers.ts says why).
 * `preload`: photos to fetch quietly once the shopper has started moving through
 * the photos (the neighbours), so the next fade can start almost at once.
 */
export default function CrossFadeImage({
  src,
  alt,
  sizes,
  priority = false,
  preload = [],
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  preload?: string[];
}) {
  const [layers, setLayers] = useState(() => initialCrossFadeLayers(src));
  const [lastSrc, setLastSrc] = useState(src);
  const [moved, setMoved] = useState(false);
  if (lastSrc !== src) {
    setLastSrc(src);
    setMoved(true);
    // A plain value, not an updater: React's "adjust state while rendering" pattern.
    // An updater queued here was lost on the next unrelated update (2026-12-21 (12),
    // measured: the first arrow click dropped the new photo's layer).
    setLayers(pushCrossFadeLayer(layers, src));
  }

  // The load / settle callbacks build on the LATEST rendered list (kept here after each
  // commit), never on an updater: measured 2026-12-21 (12), on the first click after the
  // page loaded, an updater was applied to the list from BEFORE the render-time push,
  // which dropped the new photo (no fade on the first click).
  const layersRef = useRef(layers);
  useEffect(() => {
    layersRef.current = layers;
  });
  const update = useCallback((next: (current: CrossFadeLayer[]) => CrossFadeLayer[]) => {
    const result = next(layersRef.current);
    if (result !== layersRef.current) {
      layersRef.current = result;
      setLayers(result);
    }
  }, []);

  const fading = fadingCrossFadeLayer(layers);
  const fadingId = fading?.id ?? null;
  useEffect(() => {
    if (fadingId === null) return;
    const timer = window.setTimeout(() => update((current) => settleCrossFadeLayers(current, fadingId)), FADE_MS + 40);
    return () => window.clearTimeout(timer);
  }, [fadingId, update]);

  const top = layers[layers.length - 1];
  const quietLoads = moved ? [...new Set(preload)].filter((p) => p && !layers.some((layer) => layer.src === p)) : [];

  return (
    <>
      {layers.map((layer) => {
        const isTop = layer.id === top.id;
        return (
          <Image
            key={layer.id}
            src={layer.src}
            alt={isTop ? alt : ''}
            aria-hidden={isTop ? undefined : true}
            fill
            sizes={sizes}
            // An ANIMATION, not a transition: a photo already in the browser's cache
            // loads before the page ever paints it at 0, and a transition would then
            // have nothing to fade from (it popped in). The first photo never fades.
            className={`cross-fade-image-layer object-contain object-center${layer.loaded && layer.id !== 0 ? ' cross-fade-image-in' : ''}`}
            style={{ opacity: layer.loaded ? 1 : 0 }}
            data-layer={layer.id}
            onLoad={() => update((current) => markCrossFadeLayerLoaded(current, layer.id))}
            onError={() => update((current) => markCrossFadeLayerLoaded(current, layer.id))}
            loading="eager"
            fetchPriority={priority && layer.id === 0 ? 'high' : undefined}
            unoptimized={layer.src.startsWith('/assets/')}
          />
        );
      })}
      {quietLoads.map((p) => (
        <Image
          key={`preload-${p}`}
          src={p}
          alt=""
          aria-hidden="true"
          fill
          sizes={sizes}
          className="pointer-events-none object-contain object-center"
          style={{ opacity: 0 }}
          loading="eager"
          fetchPriority="low"
          unoptimized={p.startsWith('/assets/')}
        />
      ))}
    </>
  );
}
