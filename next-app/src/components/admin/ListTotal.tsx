import RollingPrice from '@/components/shop/RollingPrice';
import { formatCurrency } from '@/types/sales';

/**
 * The total band under an admin list: "Total spent" on the Buy Receipts log
 * (owner, 2026-12-22) and "Total sales" on Orders (owner, 2026-12-23).
 */
export default function ListTotal({
  title,
  periodLabel,
  amount,
  notes,
}: {
  title: string;
  periodLabel: string;
  amount: number;
  /** Small lines under the amount: what is counted, what is not. */
  notes: string[];
}) {
  return (
    <section className="list-total" aria-label={title}>
      <div>
        <p className="list-total-title">{title}</p>
        <p className="list-total-note">{periodLabel}</p>
      </div>
      <div className="list-total-figures">
        <p className="list-total-amount"><RollingPrice text={formatCurrency(amount)} /></p>
        {notes.map((note) => <p key={note} className="list-total-note">{note}</p>)}
      </div>
      <style>{CSS}</style>
    </section>
  );
}

const CSS = `
.list-total{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1rem 1.25rem;border:1px solid var(--color-outline-variant);border-top:3px solid #b5890c;background:#fffdf6}
.list-total-title{font-family:var(--font-headline);font-size:1.25rem;font-weight:700;line-height:1.3;color:var(--color-on-surface)}
.list-total-note{font-size:.8125rem;color:var(--color-on-surface-variant);text-wrap:pretty}
.list-total-figures{text-align:right}
.list-total-amount{font-family:var(--font-headline);font-size:1.875rem;font-weight:700;line-height:1.2;white-space:nowrap;color:var(--color-primary)}
@media (max-width:760px){
  .list-total{flex-direction:column;align-items:flex-start;gap:.4rem}
  .list-total-figures{text-align:left}
}
`;
