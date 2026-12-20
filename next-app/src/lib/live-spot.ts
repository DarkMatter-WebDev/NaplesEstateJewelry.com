'use client';

import { useEffect, useSyncExternalStore } from 'react';
import type { LiveSpot } from '@/lib/spot-figures';
import type { SpotData } from '@/types/product';

/**
 * One shared spot price for every open page (owner, 2026-12-20).
 *
 * Pages still arrive server-rendered with the price they were built with. Each
 * figure then reads this store, which asks /api/metal-prices every 5 minutes
 * while a price is on screen, and at once when the page arrived old, the feed
 * was down when it was built, or the visitor comes back to a tab that is due.
 *
 * ⛔ Checkout never reads this: its totals come from /api/checkout/quote only,
 * so a total cannot move while someone is paying.
 */
export const SPOT_CHECK_INTERVAL_MS = 5 * 60 * 1000;
const RETRY_AFTER_FAILURE_MS = 60 * 1000;
/** The feed cache hands the first caller the OLD quote while it fetches the new one, so ask again. */
const OLD_QUOTE_MS = 6 * 60 * 1000;
const ASK_AGAIN_MS = 4 * 1000;

let latest: LiveSpot | null = null;
let nextCheckAt: number | null = null;
let seededAt = -1;
let dueTimer: ReturnType<typeof setTimeout> | undefined;
let againTimer: ReturnType<typeof setTimeout> | undefined;
let inFlight: Promise<boolean> | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

function schedule() {
  clearTimeout(dueTimer);
  if (listeners.size === 0 || nextCheckAt == null) return;
  dueTimer = setTimeout(() => {
    // A hidden tab waits; `onVisible` checks the moment it is looked at again.
    if (!document.hidden) void checkSpot();
  }, Math.max(0, nextCheckAt - Date.now()));
}

function onVisible() {
  if (!document.hidden) schedule();
}

function isLiveSpot(data: unknown): data is LiveSpot {
  const spot = data as LiveSpot | null;
  return spot?.source === 'api' && typeof spot.goldPerTroyOz === 'number' && spot.goldPerTroyOz > 0
    && typeof spot.fetchedAt === 'number';
}

/** Ask for the current spot. False = the feed could not answer; the last good price stays. */
export function checkSpot(again = false): Promise<boolean> {
  inFlight ??= (async () => {
    let ok = false;
    try {
      const res = await fetch(`/api/metal-prices${again ? '?again=1' : ''}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      const data: unknown = res.ok ? await res.json() : null;
      if (isLiveSpot(data)) {
        ok = true;
        if (!latest || data.fetchedAt >= latest.fetchedAt) latest = data;
        const quotedAt = data.quotedAt ? Date.parse(data.quotedAt) : NaN;
        clearTimeout(againTimer);
        if (!again && Date.now() - quotedAt > OLD_QUOTE_MS) {
          againTimer = setTimeout(() => {
            if (listeners.size > 0) void checkSpot(true);
          }, ASK_AGAIN_MS);
        }
      } else if (latest?.source !== 'api' && (data as LiveSpot | null)?.lastKnown) {
        // The feed is down and this page never heard a live price: show the saved one.
        latest = data as LiveSpot;
      }
    } catch {
      // Keep the last good price and try again in a minute.
    }
    nextCheckAt = Date.now() + (ok ? SPOT_CHECK_INTERVAL_MS : RETRY_AFTER_FAILURE_MS);
    inFlight = null;
    emit();
    schedule();
    return ok;
  })();
  return inFlight;
}

/** When a page built at `fetchedAt` is due its next check, on this visitor's clock. */
export function firstCheckAt(fetchedAt: number, live: boolean, now: number): number {
  if (!live) return now;
  return Math.min(Math.max(fetchedAt + SPOT_CHECK_INTERVAL_MS, now), now + SPOT_CHECK_INTERVAL_MS);
}

function seed(fetchedAt: number, live: boolean) {
  // A price with no quote of its own (the saved-items drawer) cannot wait for the
  // page's next check: ask now unless the store already has an answer.
  const needsQuoteNow = !live && latest?.source !== 'api' && !inFlight && (nextCheckAt == null || latest == null);
  if (!needsQuoteNow && nextCheckAt != null && (fetchedAt <= seededAt || (latest && latest.fetchedAt >= fetchedAt))) return;
  seededAt = Math.max(seededAt, fetchedAt);
  nextCheckAt = firstCheckAt(fetchedAt, live, Date.now());
  emit();
  schedule();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) document.addEventListener('visibilitychange', onVisible);
  listeners.add(listener);
  if (listeners.size === 1) schedule();
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    document.removeEventListener('visibilitychange', onVisible);
    clearTimeout(dueTimer);
    clearTimeout(againTimer);
  };
}

const subscribeNothing = () => () => {};
const nothing = () => null;

/** The newer of what the page was built with and what the store last heard. */
export function newerSpot<T extends SpotData>(initial: T | null, live: LiveSpot | null): T | LiveSpot | null {
  if (!live) return initial;
  if (live.source !== 'api') return initial?.source === 'api' || initial?.lastKnown ? initial : live;
  if (!initial || initial.source !== 'api') return live;
  return live.fetchedAt > initial.fetchedAt ? live : initial;
}

/** What a page built with `initial` shows right now, for code that just awaited `checkSpot`. */
export function currentSpot(initial: LiveSpot | SpotData | null): LiveSpot | SpotData | null {
  return newerSpot(initial, latest);
}

export function useLiveSpot(initial: LiveSpot | SpotData | null, enabled = true): LiveSpot | SpotData | null {
  // Null while hydrating, so the first client render matches the server's HTML.
  const live = useSyncExternalStore(enabled ? subscribe : subscribeNothing, () => latest, nothing);
  const fetchedAt = initial?.fetchedAt ?? 0;
  const initialIsLive = initial?.source === 'api';
  useEffect(() => {
    if (enabled) seed(fetchedAt, initialIsLive);
  }, [enabled, fetchedAt, initialIsLive]);
  return newerSpot(initial, live);
}

/** When the next check is due, or null before the page has started its clock. */
export function useNextSpotCheckAt(): number | null {
  return useSyncExternalStore(subscribe, () => nextCheckAt, nothing);
}
