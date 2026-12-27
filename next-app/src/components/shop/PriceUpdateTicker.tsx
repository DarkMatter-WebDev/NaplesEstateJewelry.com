'use client';

import { useMemo } from 'react';
import { MarketClosedMoon, SpotCountdownBar, formatRemaining, useSpotCountdown } from '@/components/shop/SpotCountdown';
import { useLiveSpot } from '@/lib/live-spot';
import { closedMarket, marketClosedLabel, marketPausedShort } from '@/lib/metals-market';
import { formatLastKnownTime, lastKnownSpot, liveSpot, type SpotMetal } from '@/lib/spot-figures';
import type { SpotData } from '@/types/product';

interface Props {
  /** The spot quote this page was built with; gives the "Last updated <time>" prefix. */
  initialSpot: SpotData;
  metal: SpotMetal;
  locale: string;
  /** Render light text/border for placement on a dark (black) block. */
  onDark?: boolean;
}

const BUSINESS_TIME_ZONE = 'America/New_York';

export { formatRemaining };

export function formatUpdateTime(nextUpdateAt: number, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-US' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: BUSINESS_TIME_ZONE,
  }).format(new Date(nextUpdateAt));
}

/**
 * "Last updated 10:56 AM · Updates in 0:42" + a thin bar that fills toward the
 * next update (owner, 2026-12-21, mockup 2 P1). Every minute, in step with the
 * feed; at 0:00 every price on the page updates together (they share one store).
 * Was "· Updates in 4:54 · 11:00 AM" on a 5-minute cycle; the clock time is gone
 * because a one-minute countdown needs none.
 */
export default function PriceUpdateTicker(props: Props) {
  const shut = closedMarket(useLiveSpot(props.initialSpot));
  if (!shut) return <TickingLine {...props} />;
  const { metal, onDark } = props;
  const isEs = props.locale === 'es';
  return (
    <div
      className="market-closed-note mt-2 border-t pb-0.5 pt-2"
      style={{ borderColor: onDark ? 'rgba(255,255,255,0.16)' : '#e2e6ec', fontFamily: 'var(--font-label)', lineHeight: 1.35 }}
    >
      <p
        className="flex items-center gap-[5px] font-semibold uppercase"
        style={{ color: onDark ? '#fff' : '#1a1c1c', fontSize: 'clamp(0.5rem, 2.5vw, 0.6875rem)', letterSpacing: '0.1em' }}
      >
        <MarketClosedMoon color={onDark ? '#b9ae95' : '#8a7634'} />
        {marketClosedLabel(metal, isEs)}
      </p>
      <p className="mt-[3px] pl-4 text-xs font-medium" style={{ color: onDark ? 'rgba(255,255,255,0.72)' : '#6b7280' }}>
        {/* Two halves so Larger Text can give each its own line, without the dot (phone-larger-text.css). */}
        {marketPausedShort(shut, isEs).split(' · ').map((part, i) => (
          <span key={i}>{i > 0 && <i className="not-italic"> · </i>}{part}</span>
        ))}
      </p>
    </div>
  );
}

function TickingLine({ initialSpot, metal, locale, onDark = false }: Props) {
  const { interval, nextAt, remaining, updating, progress } = useSpotCountdown();
  const spot = useLiveSpot(initialSpot);
  // A last known price carries its own time; no quote at all → no claim.
  const saved = lastKnownSpot(spot, metal);
  const lastUpdatedAt = saved ? saved.at : liveSpot(spot, metal) != null ? spot!.fetchedAt : null;
  const isSaved = saved != null;
  const isEs = locale === 'es';
  // "Last updated <time> · " prefix (owner request 2026-07-31): shows when the
  // current quote landed, ahead of the countdown to the next one. Same pinned
  // business time zone as the next-update time, so the pair can never disagree.
  const lastUpdatedPrefix = useMemo(() => {
    if (lastUpdatedAt == null) return '';
    // The date only when the price is a saved one: it may be from another day.
    const time = isSaved ? formatLastKnownTime(lastUpdatedAt, isEs) : formatUpdateTime(lastUpdatedAt, locale);
    return isEs ? `Actualizado ${time} · ` : `Last updated ${time} · `;
  }, [isEs, isSaved, lastUpdatedAt, locale]);

  const countdown = updating
    ? (isEs ? 'Actualizando…' : 'Updating…')
    : formatRemaining(remaining ?? interval);

  return (
    <>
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
      {lastUpdatedPrefix}
      {updating ? '' : isEs ? 'Actualiza en ' : 'Updates in '}
      {/* Tabular digits: the line never twitches as the seconds change. */}
      <span style={{ color: onDark ? '#fff' : '#1a1c1c', fontVariantNumeric: 'tabular-nums' }}>{countdown}</span>
    </p>
    <SpotCountdownBar nextAt={nextAt} progress={progress} height={2} onDark={onDark} className="mt-1.5" />
    </>
  );
}
