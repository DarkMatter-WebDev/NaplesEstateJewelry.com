'use client';

import PeriodButtons from '@/components/admin/PeriodButtons';
import type { BuyReceiptLogView } from '@/lib/buy-receipt-log';

/**
 * The filter area above the Buy Receipts log (owner, 2026-12-22, mockup 1):
 * search, "Not in FinderPawn yet", and the period. They work together, and the
 * total under the list follows them.
 */
export default function BuyReceiptLogFilters({
  view,
  today,
  firstDay,
  onChange,
}: {
  view: BuyReceiptLogView;
  /** Today and the first receipt's day, `2026-12-22`, in Naples. */
  today: string;
  firstDay: string | null;
  onChange: (next: Partial<BuyReceiptLogView>) => void;
}) {
  return (
    <div className="brl-filters">
      <div className="brl-filter-row">
        <input
          className="form-field brl-search"
          type="search"
          value={view.q}
          placeholder="Search by number, seller or phone"
          aria-label="Search receipts"
          onChange={(event) => onChange({ q: event.target.value })}
        />
        <label className="flex cursor-pointer items-center gap-2 text-sm" title="Receipts from Dec 5, 2026 on not yet marked Done in FinderPawn">
          <input type="checkbox" className="h-4 w-4" style={{ accentColor: 'var(--color-primary)' }} checked={view.notEntered} onChange={(event) => onChange({ notEntered: event.target.checked })} />
          <span>Not in FinderPawn yet</span>
        </label>
      </div>
      <PeriodButtons period={view.period} today={today} firstDay={firstDay} label="Show receipts from" onChange={(period) => onChange({ period })} />
      <style>{CSS}</style>
    </div>
  );
}

const CSS = `
.brl-filters{display:grid;gap:.75rem;margin-bottom:.9rem;padding:.9rem 1rem;border:1px solid var(--color-outline-variant);background:#fff}
.brl-filter-row{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .75rem}
.brl-search{max-width:360px}
@media (max-width:760px){
  .brl-search{max-width:none}
}
`;
