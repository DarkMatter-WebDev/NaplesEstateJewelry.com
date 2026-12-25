'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { AppIcon } from '@/components/AppIcon';
import { useShopNavigation } from '@/components/shop/ShopNavigationProgress';
import { withoutShopFilter, type ShopActiveFilter } from '@/lib/shop-active-filters';

/**
 * No piece matches (owner, small touches mockup 1, 2026-12-25): take one filter
 * off, clear them all, call, or look at what just came in.
 */
export default function ShopNoMatch({ filters, isEs, children }: { filters: ShopActiveFilter[]; isEs: boolean; children?: ReactNode }) {
  const { getSearchParams, push } = useShopNavigation();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function takeOff(filter: ShopActiveFilter) {
    const query = withoutShopFilter(getSearchParams(searchParams.toString()), filter.key).toString();
    push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  const help = filters.length === 0
    ? (isEs ? 'Pregúntenos qué tenemos.' : 'Ask us what we have.')
    : filters.length === 1
      ? (isEs ? 'Quítelo o pregúntenos.' : 'Take it off, or ask us.')
      : (isEs ? 'Quite uno o pregúntenos.' : 'Take one off, or ask us.');

  return (
    <div className="pb-4 pt-8 text-center">
      <h2 className="text-balance text-[1.4rem] font-bold leading-tight md:text-[1.7rem]" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>
        {isEs ? 'No hay nada así por ahora' : 'Nothing like that right now'}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-balance text-[0.95rem]" style={{ color: 'var(--color-on-surface-variant)' }}>
        {help} {isEs ? 'Llegan piezas nuevas a menudo.' : 'New pieces come in often.'}
      </p>
      {filters.length > 0 && (
        <ul className="mt-4 flex flex-wrap justify-center gap-2">
          {filters.map((filter) => (
            <li key={filter.key} className="max-w-full">
              <button
                type="button"
                onClick={() => takeOff(filter)}
                className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border bg-white px-3.5 text-sm font-semibold transition-colors hover:border-[#735c00] hover:bg-[#fbf3da] active:bg-[#f6e9bf]"
                style={{ borderColor: '#cdbb86', color: 'var(--color-on-surface-variant)' }}
                aria-label={isEs ? `Quitar ${filter.label}` : `Take off ${filter.label}`}
              >
                <span className="truncate">{filter.label}</span>
                <AppIcon name="close" aria-hidden="true" style={{ fontSize: '14px', color: '#735c00', flexShrink: 0 }} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex flex-wrap justify-center gap-2.5">
        {filters.length > 0 && (
          <button type="button" className="gold-button" onClick={() => push(pathname, { scroll: false })}>
            {isEs ? 'Limpiar filtros' : 'Clear filters'}
          </button>
        )}
        <a href="tel:2394048505" className="outline-button whitespace-nowrap">
          {isEs ? 'Llamar (239) 404-8505' : 'Call (239) 404-8505'}
        </a>
      </div>
      {children}
    </div>
  );
}
