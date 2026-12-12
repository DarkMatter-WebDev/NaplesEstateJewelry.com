'use client';

import { formatCurrency } from '@/types/sales';
import {
  percentLabel,
  resolveSaleDiscount,
  type SaleDiscountInput,
  type SaleDiscountKind,
  type SaleTotals,
} from '@/lib/in-store-sale';

/**
 * "Discount" (owner, mockup 1 approved 2026-12-11): one row in the Total panel
 * of the In-store sale, the Remote sale and the Trade-in sale. A $ | % switch
 * and a box; the dollars come off the items BEFORE the 6% and are stored in
 * `orders.discount` — the "Order discount" box ✎ Edit order already shows.
 * The arithmetic is `inStoreTotals` (`lib/in-store-sale.ts`); this file only
 * draws the row and keeps what was typed.
 */

export type SaleDiscountDraft = SaleDiscountInput;

export function newSaleDiscount(): SaleDiscountDraft {
  return { kind: 'amount', value: '' };
}

/** What the form sends; null when the box is empty (the route reads that as no discount). */
export function saleDiscountPayload(draft: SaleDiscountDraft): SaleDiscountInput | null {
  return draft.value.trim() ? { kind: draft.kind, value: draft.value.trim() } : null;
}

/** The dollars off for the items total typed so far — null while the box holds something that is not a discount. */
export function saleDiscountAmount(draft: SaleDiscountDraft, subtotal: number | null): number | null {
  if (subtotal == null) return draft.value.trim() ? null : 0;
  const resolved = resolveSaleDiscount(saleDiscountPayload(draft), subtotal);
  return 'error' in resolved ? null : resolved.value.amount;
}

/** The same wording the route answers with, so the form can say it before sending. */
export function saleDiscountProblem(draft: SaleDiscountDraft, subtotal: number | null): string | null {
  if (!draft.value.trim()) return null;
  const resolved = resolveSaleDiscount(saleDiscountPayload(draft), subtotal ?? 0);
  return 'error' in resolved ? resolved.error : null;
}

const hintStyle = { color: 'var(--color-on-surface-variant)' } as const;

export default function SaleDiscountRow({
  draft,
  onChange,
  subtotal,
  totals,
  disabled = false,
}: {
  draft: SaleDiscountDraft;
  onChange: (next: SaleDiscountDraft) => void;
  /** The items total, or null until every price is typed. */
  subtotal: number | null;
  /** The panel's totals with this discount in them, or null while the form is incomplete. */
  totals: SaleTotals | null;
  disabled?: boolean;
}) {
  const problem = saleDiscountProblem(draft, subtotal);
  const amount = totals?.discount ?? 0;
  const percent = draft.kind === 'percent' && !problem && draft.value.trim() ? Number(draft.value.replace(/[%\s]/g, '')) : null;
  return (
    <div className="grid gap-1">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm">
        <span>
          Discount
          <span className="text-xs" style={hintStyle}> · comes off the items, before tax</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-flex rounded-full border p-[3px] gap-[3px]"
            role="radiogroup"
            aria-label="Discount in dollars or as a percent"
            style={{ borderColor: 'var(--color-outline-variant)', background: 'var(--color-surface-container-low)' }}
          >
            {(['amount', 'percent'] as SaleDiscountKind[]).map((kind) => {
              const on = draft.kind === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={disabled}
                  title={kind === 'amount' ? 'Dollars off' : 'Percent off the items'}
                  onClick={() => onChange({ ...draft, kind })}
                  className="lift-tile rounded-full px-3 py-1.5 text-[0.65rem] font-bold tracking-[0.12em]"
                  style={{ fontFamily: 'var(--font-label)', background: on ? '#fff' : 'transparent', color: on ? 'var(--color-primary)' : 'var(--color-on-surface-variant)', boxShadow: on ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}
                >
                  {kind === 'amount' ? '$' : '%'}
                </button>
              );
            })}
          </span>
          <input
            className="form-field w-24 text-right tabular-nums"
            inputMode="decimal"
            autoComplete="off"
            aria-label={draft.kind === 'amount' ? 'Discount in dollars' : 'Discount percent'}
            aria-invalid={problem ? true : undefined}
            placeholder={draft.kind === 'amount' ? '0.00' : '0'}
            value={draft.value}
            disabled={disabled}
            onChange={(e) => onChange({ ...draft, value: e.target.value })}
          />
        </span>
      </div>
      {problem ? (
        <span className="text-xs" role="alert" style={{ color: 'var(--color-error)' }}>{problem}</span>
      ) : amount > 0 && totals ? (
        <div className="flex justify-between gap-3 text-xs" style={hintStyle}>
          <span>
            {percent != null && subtotal != null ? `${percentLabel(percent)} of ${formatCurrency(subtotal)}` : totals.taxFree > 0 ? 'Off the taxed items first' : 'Off the items'}
          </span>
          <span>
            <strong style={{ color: 'var(--color-on-surface)' }}>−{formatCurrency(amount)}</strong>
            {totals.tax > 0 ? ` · tax on ${formatCurrency(totals.taxable)}` : ''}
          </span>
        </div>
      ) : null}
    </div>
  );
}
