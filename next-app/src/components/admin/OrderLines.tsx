'use client';

import { useId, type ReactNode } from 'react';
import { AppIcon } from '@/components/AppIcon';
import { formatCurrency } from '@/types/sales';
import type { OrderLineTag } from '@/lib/order-line';

/**
 * Admin → Orders as one row per order on every screen (owner, 2026-12-23):
 * the row opens the full card below it, and the card leads to the order.
 */
export function OrderLines({ children }: { children: ReactNode }) {
  return (
    <div className="order-lines">
      {children}
      <style>{CSS}</style>
    </div>
  );
}

export function OrderLine({ date, name, tag, item, more, total, open, onToggle, checkbox, tinted = false, children }: {
  date: { day: string; year: string | null };
  /** The customer, or the eBay / Etsy chip (those records hold no customer). */
  name: ReactNode;
  tag?: OrderLineTag | null;
  item: string;
  more: number;
  total: number | null;
  open: boolean;
  onToggle: () => void;
  /** The Recycle Bin's tick box, beside the row so it can be ticked while closed. */
  checkbox?: ReactNode;
  tinted?: boolean;
  /** The full card, only drawn while open. */
  children: ReactNode;
}) {
  const bodyId = useId();
  return (
    <article className={`order-line${open ? ' is-open' : ''}${tinted ? ' is-tinted' : ''}`}>
      <div className="order-line-head">
        {checkbox}
        <button type="button" className="order-line-button" aria-expanded={open} aria-controls={open ? bodyId : undefined} onClick={onToggle}>
          <span className="order-line-date">
            {date.day}
            {date.year && <span className="order-line-year">{date.year}</span>}
          </span>
          <span className="order-line-what">
            <span className="order-line-name">
              {typeof name === 'string' ? <span className="order-line-cut">{name}</span> : name}
              {tag && <span className={`order-line-tag is-${tag.tone}`}>{tag.label}</span>}
            </span>
            <span className="order-line-item">
              <span className="order-line-cut">{item}</span>
              {more > 0 && <span className="order-line-more">+{more} more</span>}
            </span>
          </span>
          <span className="order-line-total">{total != null ? formatCurrency(total) : '-'}</span>
          <AppIcon name="expand_more" className="order-line-arrow" aria-hidden="true" />
        </button>
      </div>
      {open && <div id={bodyId} className="order-line-body">{children}</div>}
    </article>
  );
}

const CSS = `
.order-lines{border:1px solid var(--color-outline-variant);border-radius:8px;background:#fff;overflow:hidden}
.order-line+.order-line{border-top:1px solid var(--color-outline-variant)}
.order-line.is-tinted{background:#fffdf5}
.order-line-head{display:flex;align-items:center}
.order-line-head>input{width:1.25rem;height:1.25rem;flex:none;margin-left:.75rem}
.order-line-button{display:flex;flex:1;min-width:0;align-items:center;gap:.5rem;min-height:52px;padding:.4rem .75rem;text-align:left;cursor:pointer;transition:background .16s ease}
.order-line-button:hover,.order-line.is-open .order-line-button{background:var(--color-surface-container-low)}
.order-line-button:active{background:color-mix(in srgb,var(--color-primary) 10%,#fff)}
.order-line-button:focus-visible{outline:2px solid color-mix(in srgb,var(--color-primary) 72%,transparent);outline-offset:-2px}
.order-line-date{flex:none;width:2.9rem;font-size:.78rem;line-height:1rem;white-space:nowrap;color:var(--color-on-surface-variant)}
.order-line-year{display:block;font-size:.68rem}
.order-line-what{display:flex;flex:1;min-width:0;flex-direction:column;gap:2px}
.order-line-name{display:flex;min-width:0;align-items:center;gap:.4rem;font-size:.8rem;font-weight:600;line-height:1.05rem;color:var(--color-on-surface)}
/* The eBay / Etsy chip, no taller than a name, so every row is the same height. */
.order-line-name>.text-white{padding:0 .4rem;font-size:.6rem;line-height:1rem}
.order-line-item{display:flex;min-width:0;gap:.35rem;font-size:.78rem;line-height:1rem;color:var(--color-on-surface-variant)}
.order-line-cut{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.order-line-more{flex:none;font-size:.7rem;font-weight:700;color:var(--color-primary)}
.order-line-tag{flex:none;padding:1px 6px;border-radius:999px;font-family:var(--font-label);font-size:.6rem;font-weight:800;line-height:.8rem;white-space:nowrap}
.order-line-tag.is-todo{background:#f6edcf;color:#5c4900}
.order-line-tag.is-alert{background:#fbe4e1;color:#a3261b}
.order-line-tag.is-dispute{background:#a3261c;color:#fff}
.order-line-tag.is-muted{background:#ecebe8;color:#55504a}
.order-line-total{flex:none;font-size:.9rem;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--color-primary)}
.order-line-arrow{flex:none;font-size:1.1rem;color:var(--color-primary);transition:transform .2s ease}
.order-line.is-open .order-line-arrow{transform:rotate(180deg)}
.order-line-body{padding:1rem;border-top:1px solid var(--color-outline-variant);background:#fff;animation:order-line-in .2s ease-out}
.order-line.is-tinted .order-line-body{background:#fffdf5}
.order-line-actions{display:grid;gap:.5rem;margin-top:1rem}
@keyframes order-line-in{from{opacity:0;transform:translateY(-6px)}}
@media (min-width:768px){
  .order-line-button{gap:1rem;min-height:56px;padding:.45rem 1.25rem}
  .order-line-head>input{margin-left:1.25rem}
  .order-line-date{width:3.6rem;font-size:.85rem}
  .order-line-name{font-size:.9rem;line-height:1.2rem}
  .order-line-item{font-size:.85rem;line-height:1.15rem}
  .order-line-tag{font-size:.66rem;line-height:.95rem;padding:1px 8px}
  .order-line-total{font-size:1rem}
  .order-line-body{padding:1.25rem}
  .order-line-actions{display:flex;justify-content:flex-end}
}
@media (prefers-reduced-motion:reduce){
  .order-line-button,.order-line-arrow{transition:none}
  .order-line-body{animation:none}
}
`;
