import { getSettledThumbnailScrollLeft } from '@/lib/product-gallery-thumbnails';

/**
 * After the thumbnail strip has been moved, make sure it really rests on a
 * whole thumbnail (owner, 2026-12-22 (1)).
 *
 * On the owner's iPhone the strip came to rest ~2px short after an arrow press,
 * which cut the right border off the last frame. Chrome always lands exactly, so
 * the arithmetic is right and Safari is what stops short. Two ways that can
 * happen, both covered:
 *
 * 1. Safari reports the short position. Measuring the frames shows it, and the
 *    strip is put on the nearest whole thumbnail.
 * 2. Safari reports the RIGHT position but has drawn an older one. Measuring
 *    cannot show that, and assigning the same number again is ignored as "no
 *    change". So on touch screens the strip is stepped 1px aside and put back on
 *    the NEXT frame: two real changes, which have to be drawn. Both in one frame
 *    would cancel out.
 */
export const REST_CHECK_DELAY_MS = 120;
/** A second, measure-only look, for a late correction by the browser. */
export const REST_RECHECK_DELAY_MS = 400;

interface PendingCheck {
  timers: number[];
  frame: number;
}

const pendingChecks = new WeakMap<HTMLElement, PendingCheck>();

export function cancelThumbnailRestCheck(track: HTMLElement) {
  const pending = pendingChecks.get(track);
  if (!pending) return;
  pending.timers.forEach((timer) => window.clearTimeout(timer));
  if (pending.frame) window.cancelAnimationFrame(pending.frame);
  pendingChecks.delete(track);
}

function measureRest(track: HTMLElement, inlinePadding: number) {
  const trackLeft = track.getBoundingClientRect().left;
  const offsets = Array.from(track.querySelectorAll<HTMLElement>('[data-thumbnail-copy]'))
    .map((card) => card.getBoundingClientRect().left - trackLeft);
  const max = Math.max(0, track.scrollWidth - track.clientWidth);
  return getSettledThumbnailScrollLeft(track.scrollLeft, offsets, inlinePadding, max);
}

export function scheduleThumbnailRestCheck(track: HTMLElement, inlinePadding: number) {
  cancelThumbnailRestCheck(track);
  const pending: PendingCheck = { timers: [], frame: 0 };
  pendingChecks.set(track, pending);

  pending.timers.push(window.setTimeout(() => {
    if (!track.isConnected) return;
    const correction = measureRest(track, inlinePadding);
    if (!window.matchMedia('(pointer: coarse)').matches) {
      if (correction !== null) track.scrollLeft = correction;
      return;
    }
    const target = correction ?? track.scrollLeft;
    track.scrollLeft = target >= 1 ? target - 1 : target + 1;
    pending.frame = window.requestAnimationFrame(() => {
      pending.frame = 0;
      track.scrollLeft = target;
    });
  }, REST_CHECK_DELAY_MS));

  pending.timers.push(window.setTimeout(() => {
    pendingChecks.delete(track);
    if (!track.isConnected) return;
    const correction = measureRest(track, inlinePadding);
    if (correction !== null) track.scrollLeft = correction;
  }, REST_RECHECK_DELAY_MS));
}
