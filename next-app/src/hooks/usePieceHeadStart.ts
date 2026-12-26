'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { useRouter } from 'next/navigation';
import { PrefetchKind } from 'next/dist/client/components/router-reducer/router-reducer-types';

/** A cursor must rest on a piece this long before its page starts loading. */
const HOVER_HEAD_START_MS = 120;

/**
 * A head start: the page begins loading when the cursor rests on the piece, not at the
 * click (measured 2026-12-25 (13): 0.7 s of hovering = the page is there in 0.2 s).
 * Mouse only: a finger lands about 0.09 s before its tap counts, which gained nothing,
 * and every scroll that began on a card would have loaded a page.
 */
export function usePieceHeadStart(href: string) {
  const router = useRouter();
  const timer = useRef<number | null>(null);
  const onPointerLeave = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const onPointerEnter = useCallback((event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || timer.current !== null) return;
    timer.current = window.setTimeout(() => router.prefetch(href, { kind: PrefetchKind.FULL }), HOVER_HEAD_START_MS);
  }, [href, router]);
  useEffect(() => onPointerLeave, [onPointerLeave]);
  return { onPointerEnter, onPointerLeave };
}
