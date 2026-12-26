'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { closedMarket } from '@/lib/metals-market';
import type { LiveSpot } from '@/lib/spot-figures';
import type { SpotData } from '@/types/product';

/**
 * One shared spot price for every open page (owner, 2026-12-20).
 *
 * Pages still arrive server-rendered with the price they were built with. Each
 * figure then reads this store, which asks /api/metal-prices every minute
 * (every 30 seconds while /spot-prices is open) while a price is on screen, and
 * at once when the page arrived old, its quote is old, the feed was down when it
 * was built, or the visitor comes back to a tab that is due.
 *
 * Countdown cycle (owner, 2026-12-21, mockup 2): was 5 minutes everywhere. The
 * feed (gold-api.com) moves every 30 seconds, so once the store knows a quote's
 * time it lands each check just after the feed's next quote ("in step", owner's
 * pick) — every 0:00 can bring a real change.
 *
 * Market closed (2026-12-25 (20)): the answer says so, and pages ask every 5
 * minutes instead until the price moves again.
 *
 * ⛔ Checkout never reads this: its totals come from /api/checkout/quote only,
 * so a total cannot move while someone is paying.
 */
export const SPOT_CHECK_INTERVAL_MS = 60 * 1000;
/** /spot-prices asks this often while it is open (`useSpotCheckInterval`). */
export const SPOT_PAGE_CHECK_INTERVAL_MS = 30 * 1000;
/** How often gold-api.com publishes a new quote (measured 2026-12-21). */
export const FEED_STEP_MS = 30 * 1000;
/** Ask this long after the feed's quote is due, so the new one is there. */
export const FEED_LAG_MS = 3 * 1000;
const RETRY_AFTER_FAILURE_MS = 60 * 1000;
/** The feed cache hands the first caller the OLD quote while it fetches the new one, so ask again. */
const OLD_QUOTE_MS = 6 * 60 * 1000;
const ASK_AGAIN_MS = 4 * 1000;

let latest: LiveSpot | null = null;
let nextCheckAt: number | null = null;
/** When the current countdown began (the bar fills from here to `nextCheckAt`). */
let cycleStartAt: number | null = null;
let seededAt = -1;
let dueTimer: ReturnType<typeof setTimeout> | undefined;
let againTimer: ReturnType<typeof setTimeout> | undefined;
let inFlight: Promise<boolean> | null = null;
const listeners = new Set<() => void>();
/** Faster cycles asked for by the components on screen; the shortest wins. */
const intervalRequests: number[] = [];

const emit = () => listeners.forEach((listener) => listener());

/** How often the store asks right now. */
export function spotCheckInterval(): number {
  return intervalRequests.length > 0 ? Math.min(...intervalRequests) : SPOT_CHECK_INTERVAL_MS;
}

/**
 * The next check after `now`: about one `interval` away, moved to land
 * FEED_LAG_MS after one of the feed's 30-second quotes when the quote's time is
 * known and current. Otherwise plainly `now + interval`.
 */
export function nextCheckTime(now: number, interval: number, quotedAt: number | null): number {
  if (quotedAt == null || !Number.isFinite(quotedAt) || quotedAt > now || now - quotedAt > OLD_QUOTE_MS) {
    return now + interval;
  }
  let at = quotedAt + FEED_LAG_MS;
  while (at <= now + interval / 2) at += FEED_STEP_MS;
  return at;
}

function setNextCheck(at: number, now = Date.now()) {
  nextCheckAt = at;
  cycleStartAt = now;
}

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
      // `at` (5-second bucket): pages checking at the same moment share one CDN
      // answer, and none is handed an answer cached before its moment.
      const at = Math.floor(Date.now() / 5000) * 5;
      const res = await fetch(`/api/metal-prices?at=${at}${again ? '&again=1' : ''}`, {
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
    const now = Date.now();
    const quoted = latest?.quotedAt ? Date.parse(latest.quotedAt) : null;
    const shut = closedMarket(latest);
    setNextCheck(ok ? (shut ? now + shut.checkAgainMs : nextCheckTime(now, spotCheckInterval(), quoted)) : now + Math.max(RETRY_AFTER_FAILURE_MS, spotCheckInterval()), now);
    inFlight = null;
    emit();
    schedule();
    return ok;
  })();
  return inFlight;
}

/**
 * When a page built at `fetchedAt` is due its next check, on this visitor's clock.
 * A page whose quote itself is old asks at once (2026-12-21): a page can be built
 * a moment ago from an old cached quote, and used to sit on it for a whole cycle.
 */
export function firstCheckAt(
  fetchedAt: number,
  live: boolean,
  now: number,
  interval = SPOT_CHECK_INTERVAL_MS,
  quotedAt: number | null = null,
): number {
  if (!live) return now;
  if (quotedAt != null && Number.isFinite(quotedAt) && now - quotedAt > OLD_QUOTE_MS) return now;
  if (now - fetchedAt >= interval) return now;
  // A current quote with a known time: land in step with the feed.
  if (quotedAt != null && Number.isFinite(quotedAt) && quotedAt <= now) return nextCheckTime(now, interval, quotedAt);
  return Math.min(Math.max(fetchedAt + interval, now), now + interval);
}

function seed(fetchedAt: number, live: boolean, quotedAt: number | null = null) {
  // A price with no quote of its own (the saved-items drawer) cannot wait for the
  // page's next check: ask now unless the store already has an answer.
  const needsQuoteNow = !live && latest?.source !== 'api' && !inFlight && (nextCheckAt == null || latest == null);
  if (!needsQuoteNow && nextCheckAt != null && (fetchedAt <= seededAt || (latest && latest.fetchedAt >= fetchedAt))) return;
  seededAt = Math.max(seededAt, fetchedAt);
  const now = Date.now();
  setNextCheck(firstCheckAt(fetchedAt, live, now, spotCheckInterval(), quotedAt), now);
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
  const quotedIso = initial?.quotedAt;
  const initialQuotedAt = quotedIso ? Date.parse(quotedIso) : null;
  useEffect(() => {
    if (enabled) seed(fetchedAt, initialIsLive, initialQuotedAt);
  }, [enabled, fetchedAt, initialIsLive, initialQuotedAt]);
  return newerSpot(initial, live);
}

/** When the next check is due, or null before the page has started its clock. */
export function useNextSpotCheckAt(): number | null {
  return useSyncExternalStore(subscribe, () => nextCheckAt, nothing);
}

/** When the current countdown began, or null before the page has started its clock. */
export function useSpotCycleStartAt(): number | null {
  return useSyncExternalStore(subscribe, () => cycleStartAt, nothing);
}

/**
 * The store's cycle, for countdown bars. Pass `ms` to ask for a faster cycle
 * while this component is on screen (/spot-prices: 15 s); leaving puts it back.
 */
export function useSpotCheckInterval(ms?: number): number {
  useEffect(() => {
    if (!ms) return;
    intervalRequests.push(ms);
    // Already waiting longer than the new cycle: bring the next check forward.
    const now = Date.now();
    if (nextCheckAt != null && nextCheckAt - now > ms && !closedMarket(latest)) {
      const quoted = latest?.quotedAt ? Date.parse(latest.quotedAt) : null;
      setNextCheck(nextCheckTime(now, ms, quoted), now);
      schedule();
    }
    emit();
    return () => {
      const at = intervalRequests.indexOf(ms);
      if (at >= 0) intervalRequests.splice(at, 1);
      emit();
    };
  }, [ms]);
  return useSyncExternalStore(subscribe, spotCheckInterval, () => SPOT_CHECK_INTERVAL_MS);
}
