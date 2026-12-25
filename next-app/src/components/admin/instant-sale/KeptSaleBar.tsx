'use client';

import type { KeptSale } from '@/lib/in-store-sale-keep';
import { keptSaleSummary } from '@/lib/in-store-sale-keep';

/** "Pick up where you left off?" above the In-store sale (owner, batch 1 mockup 1, 2026-12-25). */
export default function KeptSaleBar({
  kept,
  onPickUp,
  onStartFresh,
  disabled,
}: {
  kept: KeptSale;
  onPickUp: () => void;
  onStartFresh: () => void;
  disabled: boolean;
}) {
  const { sale, when } = keptSaleSummary(kept, new Date());
  return (
    <section
      aria-label="Pick up where you left off?"
      className="flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3.5"
      style={{ borderColor: '#d4af37', background: '#fffdf3' }}
    >
      <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
        <strong className="block text-[0.95rem]" style={{ color: 'var(--color-on-surface)' }}>Pick up where you left off?</strong>
        <span className="block text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
          {sale} · <span className="whitespace-nowrap">{when}</span>
        </span>
        {kept.recordPressed && (
          <span className="mt-1 block text-xs font-semibold" style={{ color: 'var(--color-error)' }}>
            Record was pressed on this one. Check Orders first, it may already be there.
          </span>
        )}
      </div>
      <button type="button" className="outline-button flex-1 text-xs sm:flex-none" onClick={onStartFresh} disabled={disabled}>Start fresh</button>
      <button type="button" className="gold-button flex-1 text-xs sm:flex-none" onClick={onPickUp} disabled={disabled}>Pick up</button>
    </section>
  );
}
