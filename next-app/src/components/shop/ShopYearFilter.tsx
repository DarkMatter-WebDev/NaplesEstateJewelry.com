'use client';

import { useCallback, useMemo, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { getJewelryEras, getJewelryEraBoundaries, getJewelryEraLevels } from '@/lib/jewelry-eras';
import ShopRangeSlider from '@/components/shop/ShopRangeSlider';
import { useShopNavigation } from '@/components/shop/ShopNavigationProgress';

const GOLD = '#735c00';

interface Props {
  locale: string;
  minYear: number;
  maxYear: number;
  selectedMin: number | null;
  selectedMax: number | null;
}

export default function ShopYearFilter({ locale, minYear, maxYear, selectedMin, selectedMax }: Props) {
  const isEs = locale === 'es';
  const { getSearchParams, push } = useShopNavigation();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // A newly applied range replaces the drafts. No remount for it: that cut off a drag
  // already under way when the list answered (2026-12-31 (23)).
  const applied = `${selectedMin ?? minYear}:${selectedMax ?? maxYear}`;
  const [draftSource, setDraftSource] = useState(applied);
  const [draftMin, setDraftMin] = useState(selectedMin ?? minYear);
  const [draftMax, setDraftMax] = useState(selectedMax ?? maxYear);
  const backToApplied = () => {
    setDraftMin(selectedMin ?? minYear);
    setDraftMax(selectedMax ?? maxYear);
  };
  if (draftSource !== applied) {
    setDraftSource(applied);
    backToApplied();
  }

  const span = Math.max(1, maxYear - minYear);
  const eras = useMemo(() => getJewelryEras(maxYear), [maxYear]);
  const levels = useMemo(() => getJewelryEraLevels(), []);
  const boundaries = useMemo(() => getJewelryEraBoundaries(maxYear), [maxYear]);

  const commit = useCallback(
    (min: number, max: number) => {
      const lo = Math.min(min, max);
      const hi = Math.max(min, max);
      const params = getSearchParams(searchParams.toString());
      const before = params.toString();
      if (lo <= minYear && hi >= maxYear) {
        params.delete('yearMin');
        params.delete('yearMax');
      } else {
        params.set('yearMin', String(lo));
        params.set('yearMax', String(hi));
      }
      if (params.toString() === before) return;
      params.delete('page');
      push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [getSearchParams, pathname, push, searchParams, minYear, maxYear],
  );

  const selectEra = useCallback(
    (start: number, end: number) => {
      setDraftMin(start);
      setDraftMax(end);
      commit(start, end);
    },
    [commit],
  );

  const reset = useCallback(() => {
    setDraftMin(minYear);
    setDraftMax(maxYear);
    const params = getSearchParams(searchParams.toString());
    params.delete('yearMin');
    params.delete('yearMax');
    params.delete('page');
    push(`${pathname}?${params.toString()}`, { scroll: false });
  }, [getSearchParams, pathname, push, searchParams, minYear, maxYear]);

  const isFullSpan = draftMin <= minYear && draftMax >= maxYear;

  const moveHandle = (handle: 'min' | 'max', year: number) => {
    if (handle === 'min') setDraftMin(year);
    else setDraftMax(year);
  };

  const readout = isFullSpan
    ? (isEs ? 'Todos los años' : 'All years')
    : `${draftMin <= minYear ? `${minYear} ${isEs ? 'y antes' : '& earlier'}` : draftMin} – ${draftMax}`;

  return (
    <section
      className="shop-year-filter shop-entry-reveal shop-entry-reveal-hero"
      aria-label={isEs ? 'Filtrar por época o año' : 'Filter by era or year'}
    >
      <div className="shop-year-head">
        <span className="shop-year-title">{isEs ? 'Época / Año' : 'Era / Year'}</span>
        <span className="shop-year-readout">{readout}</span>
        <button
          type="button"
          className="shop-year-reset"
          onClick={reset}
          disabled={isFullSpan}
          aria-label={isEs ? 'Restablecer rango de año' : 'Reset year range'}
        >
          {isEs ? 'Restablecer' : 'Reset'}
        </button>
      </div>

      <div className="shop-year-body">
        <div className="shop-year-eras">
          {levels.map((level) => (
            <div key={level} className={`shop-year-era-row${level > 1 ? ' shop-year-era-row-overlap' : ''}`}>
              {eras
                .filter((era) => era.level === level)
                .map((era) => {
                  const left = ((era.start - minYear) / span) * 100;
                  const width = ((era.end - era.start) / span) * 100;
                  const label = isEs ? era.labelEs : era.label;
                  const isActive = selectedMin === era.start && selectedMax === era.end;
                  const isOverlap = era.level > 1;
                  return (
                    <button
                      type="button"
                      key={era.key}
                      className={`shop-year-era${isOverlap ? ' shop-year-era-overlap' : ''}${isActive ? ' shop-year-era-active' : ''}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      aria-pressed={isActive}
                      aria-label={isEs
                        ? `Filtrar a ${label}, ${era.start} a ${era.end}`
                        : `Filter to ${label}, ${era.start} to ${era.end}`}
                      onClick={() => selectEra(era.start, era.end)}
                    >
                      {isOverlap && <span className="shop-year-era-cap shop-year-era-cap-start" aria-hidden="true" />}
                      <span className="shop-year-era-full">{label}</span>
                      {isOverlap && <span className="shop-year-era-cap shop-year-era-cap-end" aria-hidden="true" />}
                    </button>
                  );
                })}
            </div>
          ))}
        </div>

        <ShopRangeSlider
          className="shop-year-slider"
          step={1}
          floor={minYear}
          top={maxYear}
          min={draftMin}
          max={draftMax}
          labels={isEs ? { min: 'Año mínimo', max: 'Año máximo' } : { min: 'Minimum year', max: 'Maximum year' }}
          valueTexts={{ min: String(draftMin), max: String(draftMax) }}
          onMove={moveHandle}
          onDone={(handle, year) => {
            moveHandle(handle, year);
            commit(handle === 'min' ? year : draftMin, handle === 'max' ? year : draftMax);
          }}
          onCancel={backToApplied}
          onBlur={() => commit(draftMin, draftMax)}
        />

        <div className="shop-year-ticks" aria-hidden="true">
          {boundaries.map((year, index) => {
            const left = ((year - minYear) / span) * 100;
            const edge = index === 0 ? 'start' : index === boundaries.length - 1 ? 'end' : 'mid';
            return (
              <span
                key={year}
                className={`shop-year-tick shop-year-tick-${edge}`}
                style={{ left: `${left}%` }}
              >
                <span className="shop-year-tick-mark" />
                <span className="shop-year-tick-label">
                  {index === 0 ? (isEs ? `${year} y antes` : `${year} & earlier`) : year}
                </span>
              </span>
            );
          })}
        </div>
      </div>

      <style>{`
        .shop-year-filter {
          margin: 0 0 1.5rem;
          padding: 1rem 1.15rem 0.85rem;
          border: 1px solid rgba(115, 92, 0, 0.22);
          border-radius: 10px;
          background: color-mix(in srgb, var(--color-primary) 3%, var(--color-background));
        }
        .shop-year-head {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          margin-bottom: 0.65rem;
        }
        .shop-year-title {
          color: ${GOLD};
          font-family: var(--font-label);
          font-size: 0.62rem;
          font-weight: 800;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          flex-shrink: 0;
        }
        .shop-year-readout {
          color: var(--color-on-surface);
          font-family: var(--font-label);
          font-size: 0.82rem;
          font-weight: 800;
          letter-spacing: 0.04em;
        }
        .shop-year-reset {
          margin-left: auto;
          color: var(--color-on-surface-variant);
          font-family: var(--font-label);
          font-size: 0.58rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          text-decoration: underline;
          text-underline-offset: 3px;
          cursor: pointer;
          flex-shrink: 0;
          transition: transform 100ms ease;
        }
        .shop-year-reset:disabled {
          opacity: 0.4;
          cursor: default;
          text-decoration: none;
        }
        .shop-year-reset:active:not(:disabled) {
          transform: scale(0.92);
          transition-duration: 0.05s;
        }
        .shop-year-eras {
          display: flex;
          flex-direction: column;
          gap: 0.22rem;
          margin-bottom: 0.1rem;
        }
        .shop-year-era-row {
          position: relative;
          height: 1.2rem;
        }
        .shop-year-era {
          position: absolute;
          top: 0;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 0.2rem;
          appearance: none;
          background: transparent;
          border: 0;
          border-left: 1px solid rgba(115, 92, 0, 0.18);
          overflow: hidden;
          white-space: nowrap;
          cursor: pointer;
          font: inherit;
          transition: transform 100ms ease;
        }
        .shop-year-era:active {
          transform: scale(0.9);
          transition-duration: 0.05s;
        }
        .shop-year-era:last-child {
          border-right: 1px solid rgba(115, 92, 0, 0.18);
        }
        .shop-year-era-overlap {
          overflow: visible;
        }
        .shop-year-era-cap {
          position: absolute;
          bottom: -0.3rem;
          width: 1px;
          height: 0.3rem;
          background: rgba(115, 92, 0, 0.4);
        }
        .shop-year-era-cap-start { left: -0.5px; }
        .shop-year-era-cap-end { right: -0.5px; }
        .shop-year-era-active .shop-year-era-cap {
          background: ${GOLD};
        }
        .shop-year-era-full {
          color: var(--color-on-surface-variant);
          font-family: var(--font-label);
          font-size: 0.56rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          transition: color 0.15s ease, transform 0.15s ease;
        }
        .shop-year-era:hover .shop-year-era-full,
        .shop-year-era:focus-visible .shop-year-era-full {
          color: ${GOLD};
          transform: translateY(-3px);
        }
        @media (prefers-reduced-motion: reduce) {
          .shop-year-era-full,
          .shop-year-era,
          .shop-year-reset { transition: none; }
          .shop-year-era:hover .shop-year-era-full,
          .shop-year-era:focus-visible .shop-year-era-full,
          .shop-year-era:active,
          .shop-year-reset:active { transform: none; }
        }
        .shop-year-era-active .shop-year-era-full {
          color: ${GOLD};
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .shop-year-era:focus-visible {
          outline: 2px solid rgba(115, 92, 0, 0.34);
          outline-offset: -2px;
          border-radius: 4px;
        }
        /* Half a dot wider on each side, so a dot's middle sits on its year's mark. */
        .shop-range-slider.shop-year-slider {
          margin: 0 calc(var(--range-dot) / -2);
        }
        .shop-range-slider.shop-year-slider::before {
          left: calc(var(--range-dot) / 2);
          right: calc(var(--range-dot) / 2);
        }
        .shop-year-ticks {
          position: relative;
          height: 1.5rem;
          margin-top: 0.15rem;
        }
        .shop-year-tick {
          position: absolute;
          top: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          transform: translateX(-50%);
        }
        .shop-year-tick-start { transform: translateX(0); align-items: flex-start; }
        .shop-year-tick-end { transform: translateX(-100%); align-items: flex-end; }
        .shop-year-tick-mark {
          width: 1px;
          height: 0.3rem;
          background: rgba(115, 92, 0, 0.4);
        }
        .shop-year-tick-label {
          color: var(--color-on-surface-variant);
          font-family: var(--font-label);
          font-size: 0.56rem;
          font-weight: 700;
          letter-spacing: 0.02em;
          white-space: nowrap;
        }

        /* Fits by the bar's own width, not the screen's (owner, 2026-12-31 (24)). */
        .shop-year-filter { container-type: inline-size; }
        /* Smaller computers: capitals made the longest names wider than their stretch of the line. */
        @container (max-width: 1239.98px) {
          .shop-year-era { padding: 0; }
          .shop-year-era .shop-year-era-full {
            font-size: 0.8125rem;
            letter-spacing: 0;
            text-transform: none;
          }
        }
        /* Too narrow to name every stretch of the line: the eras become small buttons. */
        @container (max-width: 1039.98px) {
          .shop-year-eras { margin-bottom: 0.35rem; }
          .shop-year-era-row {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 0.45rem;
            height: auto;
          }
          .shop-year-era-row .shop-year-era {
            position: static;
            width: auto !important;
            height: auto;
            min-height: 2rem;
            padding: 0 0.75rem;
            border: 1px solid #b9b19a;
            border-radius: 999px;
            background: #ffffff;
          }
          .shop-year-era-row .shop-year-era-active {
            border-color: #b5890c;
            background: #f8ecc4;
          }
          .shop-year-era-row .shop-year-era .shop-year-era-full {
            color: var(--color-on-surface);
            font-size: 0.875rem;
            font-weight: 500;
            letter-spacing: 0;
            text-decoration: none;
            text-transform: none;
            transform: none;
          }
        }
        /* Phones: the years picked get their own line, and only the two ends are marked. */
        @container (max-width: 559.98px) {
          .shop-year-head {
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 0.4rem 0.85rem;
          }
          .shop-year-readout {
            grid-row: 2;
            grid-column: 1 / -1;
            text-align: center;
          }
          .shop-year-era-row .shop-year-era { min-height: 2.25rem; }
          .shop-year-ticks { height: 1.25rem; }
          .shop-year-tick-mid { display: none; }
        }
      `}</style>
    </section>
  );
}
