'use client';

import { AppIcon } from '@/components/AppIcon';
import { getShopPaginationItems } from '@/lib/shop-pagination';
import { shopSelectPickerCss } from '@/lib/shop-select-picker';

/**
 * The page bar under an admin list: "Showing 1–25 of 143", page numbers, "Per
 * page". Looks like the shop's (components/shop/ShopPagination.tsx), but reports
 * the choice instead of changing the address, so a list can keep a seller's
 * name out of the browser's history. Buy Receipts → Log, 2026-12-19.
 */
export default function AdminPagination({
  page,
  perPage,
  total,
  shown,
  options,
  noun,
  busy = false,
  onPage,
  onPerPage,
}: {
  page: number;
  perPage: number;
  total: number;
  /** Rows on this page. */
  shown: number;
  options: readonly number[];
  /** "Receipts" — for screen readers. */
  noun: string;
  busy?: boolean;
  onPage: (page: number) => void;
  onPerPage: (perPage: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  const start = (page - 1) * perPage + 1;
  const step = (to: number, label: string, icon: string) => (
    <button type="button" className="admin-pages-button is-icon" disabled={busy || to < 1 || to > pages} aria-label={label} title={label} onClick={() => onPage(to)}>
      <AppIcon name={icon} aria-hidden="true" />
    </button>
  );

  return (
    <nav className="admin-pages" aria-label={`${noun} pages`} aria-busy={busy}>
      <span className="admin-pages-count">{`Showing ${start}–${start + shown - 1} of ${total}`}</span>
      {pages > 1 && (
        <div className="admin-pages-steps">
          {step(page - 1, 'Previous page', 'chevron_left')}
          <span className="admin-pages-numbers">
            {getShopPaginationItems(page, pages).map((item, index) =>
              item === 'ellipsis' ? (
                <span key={`gap-${index}`} className="admin-pages-gap" aria-hidden="true">&hellip;</span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={`admin-pages-button${item === page ? ' is-active' : ''}`}
                  disabled={busy}
                  aria-label={`Page ${item}`}
                  aria-current={item === page ? 'page' : undefined}
                  onClick={() => onPage(item)}
                >
                  {item}
                </button>
              ),
            )}
          </span>
          <span className="admin-pages-status">{`Page ${page} of ${pages}`}</span>
          {step(page + 1, 'Next page', 'chevron_right')}
        </div>
      )}
      <label className="admin-pages-size">
        <span>Per page</span>
        <span className="admin-pages-size-box">
          <span aria-hidden="true">{perPage}</span>
          <AppIcon name="arrow_drop_down" className="admin-pages-size-arrow" strokeWidth={2.4} />
          <select value={perPage} disabled={busy} aria-label={`${noun} per page`} onChange={(event) => onPerPage(Number(event.target.value))}>
            {options.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </span>
      </label>
      <style>{CSS}</style>
    </nav>
  );
}

const CSS = `
.admin-pages{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:1rem;margin-top:1rem;padding:.85rem;border:1px solid rgba(115,92,0,.12);border-radius:var(--radius-xl);background:#fff;box-shadow:0 14px 36px rgba(42,34,12,.07);font-family:var(--font-label);font-size:.76rem;font-weight:700;color:var(--color-on-surface-variant)}
.admin-pages-count,.admin-pages-status{white-space:nowrap}
.admin-pages-steps{grid-column:2;display:inline-flex;align-items:center;justify-content:center;gap:.28rem;padding:.28rem;border:1px solid rgba(115,92,0,.1);border-radius:var(--radius-xl)}
.admin-pages-numbers{display:inline-flex;align-items:center;gap:.28rem}
.admin-pages-gap{width:1.6rem;text-align:center;font-weight:800}
.admin-pages-status{display:none;padding:0 .45rem;color:var(--color-on-surface);font-weight:800}
.admin-pages-button{min-width:2.35rem;min-height:2.35rem;display:inline-flex;align-items:center;justify-content:center;padding:0 .78rem;border:1px solid rgba(115,92,0,.12);border-radius:7px;background:#fff;color:var(--color-on-surface);font-family:var(--font-label);font-size:.75rem;font-weight:800;line-height:1;cursor:pointer;transition:border-color .16s ease,box-shadow .16s ease,transform .16s ease}
.admin-pages-button.is-icon{padding:0}
.admin-pages-button .app-icon{font-size:1.12rem}
.admin-pages-button:hover:not(:disabled){border-color:rgba(115,92,0,.28);box-shadow:0 8px 18px rgba(42,34,12,.07);transform:translateY(-1px)}
.admin-pages-button:active:not(:disabled){transform:scale(.93);transition-duration:.05s}
.admin-pages-button:focus-visible{outline:2px solid color-mix(in srgb,var(--color-primary) 72%,transparent);outline-offset:2px}
.admin-pages-button.is-active{border-color:transparent;background:linear-gradient(135deg,#dcb336,#b5890c);color:var(--color-on-primary)}
.admin-pages-button:disabled{cursor:default}
.admin-pages-button:disabled:not(.is-active){color:rgba(72,65,52,.32)}
.admin-pages-size{grid-column:3;justify-self:end;display:inline-flex;align-items:center;gap:.55rem;white-space:nowrap;text-transform:uppercase;letter-spacing:.1em}
.admin-pages-size-box{position:relative;display:inline-flex;align-items:center;justify-content:space-between;gap:.35rem;min-width:4.25rem;min-height:2.45rem;padding:0 .55rem 0 .85rem;border:1px solid rgba(115,92,0,.18);border-radius:7px;background:#fff;color:var(--color-on-surface);font-size:.82rem;font-weight:800;letter-spacing:normal;transition:border-color .16s ease,box-shadow .16s ease}
.admin-pages-size-box:hover{border-color:rgba(115,92,0,.4);box-shadow:0 8px 18px rgba(42,34,12,.07)}
.admin-pages-size-box:has(select:focus-visible){border-color:var(--color-primary);box-shadow:0 0 0 3px rgba(115,92,0,.12)}
.admin-pages-size-arrow{flex:none;width:.95rem;height:.95rem}
.admin-pages-size-box select{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;border:0;cursor:pointer;appearance:none}
@media (max-width:760px){
  .admin-pages{grid-template-columns:1fr;justify-items:center}
  .admin-pages-steps,.admin-pages-size{grid-column:1;justify-self:center}
  .admin-pages-steps{justify-self:stretch}
}
@media (max-width:440px){
  .admin-pages-numbers{display:none}
  .admin-pages-status{display:inline-block}
}
@media (prefers-reduced-motion:reduce){
  .admin-pages-button,.admin-pages-button:hover:not(:disabled),.admin-pages-button:active:not(:disabled){transition:none;transform:none}
}
${shopSelectPickerCss('.admin-pages-size-box')}
`;
