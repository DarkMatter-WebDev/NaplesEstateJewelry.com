'use client';

import { AppIcon } from '@/components/AppIcon';
import { buyReceiptMonthChoices, buyReceiptPeriodButtons, buyReceiptPeriodLabel, type BuyReceiptPeriod } from '@/lib/buy-receipt-periods';
import { shopSelectPickerCss } from '@/lib/shop-select-picker';

/**
 * "Show: All time / Last 30 days / This month / Last month / Pick a month" —
 * the one row of period buttons, on the Buy Receipts log (owner, 2026-12-22)
 * and on Orders (owner, 2026-12-23). "Pick a month" is a real <select> laid
 * over its button, so phones keep their own picker.
 */
export default function PeriodButtons({
  period,
  today,
  firstDay,
  label,
  onChange,
}: {
  period: BuyReceiptPeriod;
  /** Today and the oldest record's day, `2026-12-22`, in Naples. */
  today: string;
  firstDay: string | null;
  /** What the row does, for screen readers: "Show receipts from". */
  label: string;
  onChange: (period: BuyReceiptPeriod) => void;
}) {
  const buttons = buyReceiptPeriodButtons(today);
  const { months, years } = buyReceiptMonthChoices(firstDay, today);
  // This month and last month light their own button, wherever they were picked.
  const picked = buttons.some((button) => button.period === period) ? '' : period;

  return (
    <div className="period-row" role="group" aria-label={label}>
      <span className="period-label">Show</span>
      {buttons.map((button) => {
        const active = button.period === period;
        return (
          <button key={button.period} type="button" className={`period-button${active ? ' is-active' : ''}`} aria-pressed={active} onClick={() => onChange(button.period)}>
            {button.label}
          </button>
        );
      })}
      <span className={`period-button period-month${picked ? ' is-active' : ''}`}>
        <span aria-hidden="true">{picked ? buyReceiptPeriodLabel(picked, today) : 'Pick a month'}</span>
        <AppIcon name="arrow_drop_down" className="period-month-arrow" strokeWidth={2.4} />
        <select value={picked} aria-label="Pick a month" onChange={(event) => onChange(event.target.value)}>
          <option value="" disabled hidden>Pick a month</option>
          {[...months, ...years].map((choice) => (
            <option key={choice} value={choice}>{buyReceiptPeriodLabel(choice, today)}</option>
          ))}
        </select>
      </span>
      <style>{PERIOD_BUTTONS_CSS}</style>
    </div>
  );
}

export const PERIOD_BUTTONS_CSS = `
.period-row{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .75rem}
.period-label{font-family:var(--font-label);font-size:.65rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--color-on-surface-variant)}
.period-button{position:relative;display:inline-flex;align-items:center;gap:.2rem;min-height:2.35rem;padding:0 .9rem;border:1px solid var(--color-outline-variant);border-radius:999px;background:#fff;color:var(--color-on-surface);font-family:var(--font-label);font-size:.875rem;font-weight:600;white-space:nowrap;cursor:pointer;transition:border-color .16s ease,background .16s ease,box-shadow .16s ease,transform .16s ease}
.period-button:hover{border-color:var(--color-primary);box-shadow:0 8px 18px rgba(42,34,12,.07);transform:translateY(-1px)}
.period-button:active{transform:scale(.95);transition-duration:.05s}
.period-button:focus-visible,.period-month:has(select:focus-visible){outline:2px solid color-mix(in srgb,var(--color-primary) 72%,transparent);outline-offset:2px}
.period-button.is-active{border-color:var(--color-primary);background:color-mix(in srgb,var(--color-primary) 10%,#fff);color:var(--color-primary)}
.period-month{padding-right:.6rem}
.period-month-arrow{flex:none;width:.95rem;height:.95rem}
.period-month select{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;border:0;cursor:pointer;appearance:none}
@media (max-width:760px){
  .period-label{width:100%}
}
@media (prefers-reduced-motion:reduce){
  .period-button,.period-button:hover,.period-button:active{transition:none;transform:none}
}
${shopSelectPickerCss('.period-month')}
`;
