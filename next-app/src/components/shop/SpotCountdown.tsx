'use client';

import { useEffect, useState } from 'react';
import { SPOT_PAGE_CHECK_INTERVAL_MS, useNextSpotCheckAt, useSpotCheckInterval, useSpotCycleStartAt } from '@/lib/live-spot';

/**
 * Live-price countdown (owner, 2026-12-21, mockup 2 — hero option A + product P1).
 * The seconds count down to the store's next price check, and a thin gold bar
 * FILLS UP toward it (owner: "grow instead of shrink"). At 0:00 every price on the
 * page updates together, because they all read the one store (lib/live-spot.ts).
 * Reduce motion: the seconds still count; the bar is hidden (CSS `.spot-countdown`).
 */

export function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/** 0 at the start of a cycle, 1 when the next check is due. Cycles can differ in length (in step with the feed). */
export function cycleProgress(now: number, startAt: number, dueAt: number): number {
  if (!(dueAt > startAt)) return now >= dueAt ? 1 : 0;
  return Math.min(1, Math.max(0, (now - startAt) / (dueAt - startAt)));
}

const TICK_MS = 250;

/**
 * Where the page stands in the price cycle. `now` is null until the browser
 * clock starts, so the first render matches the server's HTML.
 */
export function useSpotCountdown(requestMs?: number) {
  const interval = useSpotCheckInterval(requestMs);
  const nextAt = useNextSpotCheckAt();
  const startAt = useSpotCycleStartAt();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const first = window.setTimeout(() => setNow(Date.now()), 0);
    const timer = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);
  const remaining = now == null || nextAt == null ? null : Math.max(0, nextAt - now);
  return {
    interval,
    nextAt,
    remaining,
    /** At 0:00, while the new price is on its way. */
    updating: remaining != null && remaining <= 0,
    progress: now == null || nextAt == null ? 0 : cycleProgress(now, startAt ?? nextAt - interval, nextAt),
  };
}

/** The thin bar that fills toward the next update. Keyed per cycle, so it starts empty without sliding back. */
export function SpotCountdownBar({ nextAt, progress, height = 3, onDark = false, className = '' }: {
  nextAt: number | null;
  progress: number;
  height?: number;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`spot-countdown-bar ${className}`}
      style={{
        display: 'block',
        height,
        borderRadius: height,
        overflow: 'hidden',
        background: onDark ? 'rgba(233,195,73,0.16)' : '#eee7d2',
      }}
    >
      <i
        key={nextAt ?? 'idle'}
        style={{
          display: 'block',
          height: '100%',
          background: onDark ? 'linear-gradient(90deg,#c99a17,#e9c349)' : 'var(--color-primary)',
          transformOrigin: 'left',
          transform: `scaleX(${progress})`,
          transition: `transform ${TICK_MS}ms linear`,
        }}
      />
    </span>
  );
}

/** /spot-prices hero: one gold bar under the four cards + "● Live · Next update in 0:12". Asks every 30 s, in step with the feed. */
export function SpotHeroCountdown({ isEs }: { isEs: boolean }) {
  const { nextAt, remaining, updating, progress } = useSpotCountdown(SPOT_PAGE_CHECK_INTERVAL_MS);
  const seconds = updating
    ? (isEs ? 'Actualizando…' : 'Updating…')
    : formatRemaining(remaining ?? SPOT_PAGE_CHECK_INTERVAL_MS);
  return (
    <div className="spot-countdown mx-auto mb-3 max-w-4xl">
      <SpotCountdownBar nextAt={nextAt} progress={progress} onDark className="mb-3" />
      <span
        className="inline-flex items-center gap-2 rounded-full border border-[#e9c349]/35 bg-[#e9c349]/[0.07] px-3.5 py-[7px] text-[11.5px] font-bold uppercase leading-none tracking-[0.14em] text-[#d7d0c3]"
        style={{ fontFamily: 'var(--font-label)' }}
      >
        <span className="spot-live-dot" aria-hidden="true" />
        {/* Spanish kept short: "Próxima actualización en" made the pill 343px on a 375px phone. */}
        {isEs ? 'En vivo · Actualiza en' : 'Live · Next update in'}
        {/* Fixed width + tabular digits: the pill never twitches as the seconds change. */}
        <span className="min-w-[2.6em] text-left text-[#e9c349]" style={{ fontVariantNumeric: 'tabular-nums' }} aria-live="off">
          {seconds}
        </span>
      </span>
    </div>
  );
}
