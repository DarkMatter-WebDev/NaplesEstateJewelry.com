'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLiveSpot, useNextSpotCheckAt } from '@/lib/live-spot';
import { formatLastKnownTime, lastKnownSpot, liveSpot, type SpotMetal } from '@/lib/spot-figures';
import type { SpotData } from '@/types/product';

interface Props {
  /** When the page's price was due when it was built; live-spot takes over once open. */
  nextUpdateAt: number;
  /** The spot quote this page was built with; gives the "Last updated <time>" prefix. */
  initialSpot: SpotData;
  metal: SpotMetal;
  locale: string;
  /** Render light text/border for placement on a dark (black) block. */
  onDark?: boolean;
}

const BUSINESS_TIME_ZONE = 'America/New_York';

export function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function formatUpdateTime(nextUpdateAt: number, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-US' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: BUSINESS_TIME_ZONE,
  }).format(new Date(nextUpdateAt));
}

export default function PriceUpdateTicker({ nextUpdateAt: builtNextUpdateAt, initialSpot, metal, locale, onDark = false }: Props) {
  const nextUpdateAt = useNextSpotCheckAt() ?? builtNextUpdateAt;
  const spot = useLiveSpot(initialSpot);
  // A last known price carries its own time; no quote at all → no claim.
  const saved = lastKnownSpot(spot, metal);
  const lastUpdatedAt = saved ? saved.at : liveSpot(spot, metal) != null ? spot!.fetchedAt : null;
  const isSaved = saved != null;
  const [now, setNow] = useState<number | null>(null);
  const isEs = locale === 'es';

  useEffect(() => {
    const initialTimer = window.setTimeout(() => setNow(Date.now()), 0);
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(timer);
    };
  }, []);

  const updateTime = useMemo(
    () => formatUpdateTime(nextUpdateAt, locale),
    [locale, nextUpdateAt],
  );
  // Dropped beside a saved price's date: the line would not fit a 320px phone.
  const nextClock = isSaved ? '' : ` · ${updateTime}`;
  // "Last updated <time> · " prefix (owner request 2026-07-31): shows when the
  // current quote landed, ahead of the countdown to the next one. Same pinned
  // business time zone as the next-update time, so the pair can never disagree.
  const lastUpdatedPrefix = useMemo(() => {
    if (lastUpdatedAt == null) return '';
    // The date only when the price is a saved one: it may be from another day.
    const time = isSaved ? formatLastKnownTime(lastUpdatedAt, isEs) : formatUpdateTime(lastUpdatedAt, locale);
    return isEs ? `Actualizado ${time} · ` : `Last updated ${time} · `;
  }, [isEs, isSaved, lastUpdatedAt, locale]);

  return (
    <p
      className="price-update-ticker mt-2 border-t pt-2 font-semibold uppercase"
      style={{
        borderColor: onDark ? 'rgba(255,255,255,0.16)' : '#e2e6ec',
        color: onDark ? 'rgba(255,255,255,0.72)' : '#6b7280',
        fontFamily: 'var(--font-label)',
        // Ceiling raised 2026-08-05 (0.62rem -> 0.6875rem) with the rest of the
        // product page's small type. The 0.5rem MINIMUM has to stay: this line is
        // whiteSpace:nowrap (so the countdown does not reflow every second), and
        // at a 320px viewport the Spanish string "ÚLTIMA ACTUALIZACIÓN … ACTUALIZA
        // EN …" only fits at 8px. Raising the floor to 10px pushed the whole
        // document into horizontal scroll. Wider viewports still gain the larger
        // size via the 2.5vw term.
        fontSize: 'clamp(0.5rem, 2.5vw, 0.6875rem)',
        letterSpacing: '0.1em',
        lineHeight: 1.35,
        whiteSpace: 'nowrap',
      }}
    >
      {now == null
        ? (isEs ? `${lastUpdatedPrefix}Próxima actualización · ${updateTime}` : `${lastUpdatedPrefix}Next update · ${updateTime}`)
        : isEs
          ? `${lastUpdatedPrefix}Actualiza en ${formatRemaining(nextUpdateAt - now)}${nextClock}`
          : `${lastUpdatedPrefix}Updates in ${formatRemaining(nextUpdateAt - now)}${nextClock}`}
    </p>
  );
}
