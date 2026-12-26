'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import RollingPrice from '@/components/shop/RollingPrice';
import { checkSpot, currentSpot, useLiveSpot } from '@/lib/live-spot';
import { closedMarket, marketClosedLabel } from '@/lib/metals-market';
import { formatLastKnownTime, formatSpotFigure, lastKnownSpot, shownSpot, type SpotMetal } from '@/lib/spot-figures';
import type { SpotData } from '@/types/product';

interface Props {
  metal: SpotMetal;
  /** The quote the page was built with; the pill keeps it current. */
  initialSpot: SpotData | null;
  /** Cents always (product page), instead of only under $100 (shop badges). */
  showCents?: boolean;
  suffix?: string;
  label: string;
  ariaLabel: string;
  isEs: boolean;
  containerStyle?: CSSProperties;
  labelStyle?: CSSProperties;
  priceStyle?: CSSProperties;
}

const BUSINESS_TIME_ZONE = 'America/New_York';

function formatRefreshTime(ms: number, isEs: boolean): string {
  return new Intl.DateTimeFormat(isEs ? 'es-US' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    timeZone: BUSINESS_TIME_ZONE,
  }).format(new Date(ms));
}

/** Keeps the note 8px inside the screen: it is wider than a phone's half-width price box. */
function keepOnScreen(note: HTMLSpanElement | null) {
  if (!note) return;
  const half = note.offsetWidth / 2 + 8;
  const left = Number.parseFloat(note.style.left);
  note.style.left = `${Math.max(half, Math.min(left, document.documentElement.clientWidth - half))}px`;
}

/**
 * Live-spot pill. Clicking it asks for the current spot (lib/live-spot.ts), which
 * every price on the page reads, so cards and pill always agree; a short
 * timestamped note then says what happened.
 *
 * The root element stays a styled DIV on purpose: the shop layouts target the
 * pills with `.shop-search-spot-row > div:nth-child(...)` (grid reordering,
 * responsive hide, radius overrides), so the click behavior lives on an
 * invisible stretched button INSIDE the div rather than changing the tag.
 *
 * The confirmation note renders through a portal to document.body with fixed
 * positioning: the shop sidebar/reveal animations create stacking contexts
 * that would otherwise paint sibling pills and neighboring sections over it.
 */
export default function SpotRefreshPill({
  metal,
  initialSpot,
  showCents = false,
  suffix = '',
  label,
  ariaLabel,
  isEs,
  containerStyle,
  labelStyle,
  priceStyle,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [isPending, setIsPending] = useState(false);
  const [note, setNote] = useState<{ text: string; left: number; top: number } | null>(null);
  const spot = useLiveSpot(initialSpot);
  const value = shownSpot(spot, metal);
  const savedNoteFor = (from: typeof spot) => {
    if (closedMarket(from)) return `${marketClosedLabel(metal, isEs)} · ${isEs ? 'Precios en pausa' : 'Updates paused'}`;
    const saved = lastKnownSpot(from, metal);
    return saved && `${isEs ? 'Último precio conocido' : 'Last known price'} · ${formatLastKnownTime(saved.at, isEs)}`;
  };
  const display = value == null ? '--' : formatSpotFigure(value, showCents || value < 100 ? 2 : 0) + suffix;

  const handleClick = async () => {
    if (isPending) return;
    setNote(null);
    setIsPending(true);
    const ok = await checkSpot(true);
    setIsPending(false);
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const time = formatRefreshTime(Date.now(), isEs);
    setNote({
      // Read after the check, so the tap that brings the live price back says so.
      text: savedNoteFor(currentSpot(initialSpot)) ?? (ok
        ? (isEs ? `Precio al día · ${time}` : `Price is current · ${time}`)
        : (isEs ? 'No se pudo actualizar' : 'Could not refresh')),
      left: rect.left + rect.width / 2,
      top: rect.top - 6,
    });
  };

  useEffect(() => {
    if (!note) return;
    const hide = window.setTimeout(() => setNote(null), 2200);
    return () => window.clearTimeout(hide);
  }, [note]);

  return (
    <div
      ref={rootRef}
      className="spot-refresh-pill"
      style={{ position: 'relative', ...containerStyle, opacity: isPending ? 0.6 : undefined }}
    >
      <span style={labelStyle}>{label}</span>
      <span style={priceStyle}><RollingPrice text={display} /></span>
      <button
        type="button"
        onClick={handleClick}
        aria-label={`${ariaLabel} — ${isEs ? 'toque para actualizar' : 'tap to refresh'}`}
        aria-busy={isPending}
        title={savedNoteFor(spot) ?? (isEs ? 'Actualizar precio en vivo' : 'Refresh live price')}
        className="spot-refresh-hit"
      />
      {note && createPortal(
        <span
          ref={keepOnScreen}
          role="status"
          className="spot-refresh-note"
          style={{ left: note.left, top: note.top }}
        >
          {note.text}
        </span>,
        document.body,
      )}
      <style jsx global>{`
        .spot-refresh-note {
          position: fixed;
          transform: translate(-50%, -100%);
          padding: 0.28rem 0.6rem;
          border-radius: 0.9rem;
          border: 1px solid rgba(115, 92, 0, 0.35);
          background: rgba(255, 253, 248, 0.98);
          box-shadow: 0 8px 22px rgba(42, 34, 12, 0.22);
          color: #735c00;
          font-family: var(--font-label);
          font-size: 0.62rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          width: max-content;
          max-width: calc(100vw - 16px);
          text-align: center;
          text-wrap: balance;
          pointer-events: none;
          z-index: 9999;
          animation: spot-refresh-note-in 180ms ease;
        }
        @keyframes spot-refresh-note-in {
          from {
            opacity: 0;
            transform: translate(-50%, calc(-100% + 3px));
          }
          to {
            opacity: 1;
            transform: translate(-50%, -100%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .spot-refresh-note {
            animation: none;
          }
        }
      `}</style>
      <style jsx>{`
        .spot-refresh-pill {
          transition: transform 140ms ease, opacity 140ms ease;
        }
        .spot-refresh-pill:hover {
          transform: translateY(-1px);
        }
        .spot-refresh-pill:active {
          transform: translateY(0);
        }
        .spot-refresh-hit {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          background: transparent;
          border: none;
          padding: 0;
          cursor: pointer;
          border-radius: inherit;
        }
        @media (prefers-reduced-motion: reduce) {
          .spot-refresh-pill {
            transition: none;
          }
          .spot-refresh-pill:hover {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
}
