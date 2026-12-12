'use client';

import Link from 'next/link';
import type { OrderChange } from '@/lib/order-edit';
import type { SaleEditSource } from '@/lib/sale-edit';
import type { PaperReceipt } from '@/lib/order-receipt-paper';
import { formatOrderDate } from '@/types/sales';

const hintStyle = { color: 'var(--color-on-surface-variant)' } as const;
const cardStyle = { borderColor: 'var(--color-outline-variant)' } as const;

/**
 * The pieces every reopened Instant Sale form shares (owner, mockup 3 approved
 * 2026-12-11): the "Editing · NEJ-…" banner, the "What will change" list under
 * the total, and the "Changes saved" panel.
 */

export function SaleEditBanner({ edit, adminBasePath, extra }: { edit: SaleEditSource; adminBasePath: string; extra?: string | null }) {
  const paid = edit.paymentStatus && ['paid', 'refunded', 'partially_refunded'].includes(edit.paymentStatus.toLowerCase());
  const facts = [
    `${edit.kind === 'remote' ? 'Sent' : 'Recorded'} ${formatOrderDate(edit.createdAt)}${edit.recordedBy ? ` by ${edit.recordedBy.replace(/@.*$/, '')}` : ''}`,
    edit.paymentLabel,
    paid ? (edit.paymentStatus?.toLowerCase() === 'paid' ? 'paid' : edit.paymentStatus?.replace('_', ' ')) : null,
    extra ?? null,
  ].filter(Boolean);
  return (
    <div className="rounded-[1.25rem] border px-5 py-4 flex flex-wrap items-start justify-between gap-3" role="status" style={{ borderColor: '#e9c349', background: '#fffbea' }}>
      <div className="grid gap-1 min-w-0">
        <span className="text-[0.65rem] font-bold uppercase tracking-[0.3em]" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}>
          Editing · <span className="tracking-[0.12em]">{edit.orderNumber}</span>
        </span>
        <span className="text-sm" style={{ color: 'var(--color-on-surface)' }}>{facts.join(' · ')}</span>
        <span className="text-xs" style={hintStyle}>Every box is as it was saved — change what you need, then Save changes. Nothing is emailed unless you tick it.</span>
      </div>
      <Link href={`${adminBasePath}/orders/${edit.orderId}`} className="outline-button text-xs whitespace-nowrap">← Back to the order</Link>
    </div>
  );
}

export function SaleEditChanges({ changes }: { changes: OrderChange[] }) {
  return (
    <div className="grid gap-1.5 border-t pt-3" style={cardStyle} aria-live="polite">
      <span className="text-[0.65rem] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}>What will change</span>
      {changes.length === 0 ? (
        <span className="text-xs" style={hintStyle}>Nothing yet — every box still reads as it was saved.</span>
      ) : (
        <ul className="grid gap-1 text-xs">
          {changes.map((change, index) => (
            <li key={`${change.label}-${index}`} className="grid grid-cols-[auto_1fr] gap-x-2">
              <span className="font-semibold" style={{ color: 'var(--color-on-surface)' }}>{change.label}</span>
              <span className="min-w-0 break-words" style={hintStyle}>
                <s>{change.before}</s> → <strong style={{ color: 'var(--color-on-surface)' }}>{change.after}</strong>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export type SaleEditSavedResult = {
  changes: OrderChange[];
  warnings: string[];
  /** The paid receipt / updated receipt went out (null = not asked). */
  emailed: boolean | null;
  /** The invoice was resent (Remote). */
  invoiceEmailed?: boolean | null;
  /** A "Paid by" on an unpaid order recorded the payment with this save. */
  recorded: boolean;
  paper: PaperReceipt | null;
  historySaved: boolean;
};

export function SaleEditSaved({
  edit,
  result,
  adminBasePath,
  onPrint,
  printNote,
  onEditAgain,
  children,
}: {
  edit: SaleEditSource;
  result: SaleEditSavedResult;
  adminBasePath: string;
  onPrint: (paper: PaperReceipt) => void;
  printNote: string | null;
  onEditAgain: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="max-w-md mx-auto grid gap-4" role="status">
      <div className="text-center grid gap-2 justify-items-center pt-2">
        <span className="w-14 h-14 rounded-full border flex items-center justify-center" style={{ borderColor: 'var(--color-primary)', background: '#fbf5dd' }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
        </span>
        <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>
          {result.recorded ? 'Payment recorded · changes saved' : result.changes.length === 0 ? 'Nothing changed' : 'Changes saved'}
        </h2>
        <span className="text-xs" style={hintStyle}>Order <strong>{edit.orderNumber}</strong> · same order number</span>
      </div>
      <div className="rounded-[1.25rem] border bg-white p-5 grid gap-2 text-sm" style={cardStyle}>
        {result.changes.length === 0 ? (
          <span className="text-xs" style={hintStyle}>Every box read as it was saved, so the order was left as it was.</span>
        ) : (
          <ul className="grid gap-1.5 text-xs">
            {result.changes.map((change, index) => (
              <li key={`${change.label}-${index}`} className="grid grid-cols-[auto_1fr] gap-x-2">
                <span className="font-semibold" style={{ color: 'var(--color-on-surface)' }}>{change.label}</span>
                <span className="min-w-0 break-words" style={hintStyle}><s>{change.before}</s> → <strong style={{ color: 'var(--color-on-surface)' }}>{change.after}</strong></span>
              </li>
            ))}
          </ul>
        )}
        {result.changes.length > 0 && (
          <span className="text-xs border-t pt-2" style={{ ...hintStyle, ...cardStyle }}>
            {result.historySaved ? 'Written to the order’s Change history as “Edit order”.' : 'Saved — but the Change history row could not be written.'}
          </span>
        )}
      </div>
      <div className="rounded-[1.25rem] border bg-white p-5 grid gap-2 text-sm" style={cardStyle}>
        {result.recorded && <div className="flex justify-between gap-3"><span style={hintStyle}>Payment</span><span className="font-bold" style={{ color: 'var(--color-primary)' }}>Recorded · order paid</span></div>}
        <div className="flex justify-between gap-3">
          <span style={hintStyle}>{result.recorded ? 'Paid receipt' : 'Updated receipt'}</span>
          <span className="font-bold" style={{ color: result.emailed ? 'var(--color-primary)' : 'var(--color-on-surface-variant)' }}>
            {result.emailed === null ? 'Not emailed (not ticked)' : result.emailed ? 'Emailed' : 'Not emailed'}
          </span>
        </div>
        {result.invoiceEmailed != null && (
          <div className="flex justify-between gap-3"><span style={hintStyle}>Invoice</span><span className="font-bold" style={{ color: result.invoiceEmailed ? 'var(--color-primary)' : 'var(--color-error)' }}>{result.invoiceEmailed ? 'Resent' : 'Not resent'}</span></div>
        )}
        {result.warnings.map((warning) => <span key={warning} className="text-xs" role="alert" style={{ color: 'var(--color-error)' }}>{warning}</span>)}
      </div>
      {children}
      <div className="grid gap-2 pt-1">
        {printNote && <span className="text-xs text-center" role="alert" style={{ color: 'var(--color-error)' }}>{printNote}</span>}
        <Link href={`${adminBasePath}/orders/${edit.orderId}`} className="gold-button text-xs">Open order {edit.orderNumber}</Link>
        {result.paper ? (
          <button type="button" className="outline-button text-xs" onClick={() => onPrint(result.paper as PaperReceipt)}>Print receipt</button>
        ) : (
          <Link href={`${adminBasePath}/orders/${edit.orderId}/invoice`} target="_blank" rel="noopener noreferrer" className="outline-button text-xs">Print receipt</Link>
        )}
        <button type="button" className="outline-button text-xs" onClick={onEditAgain}>Edit again</button>
        <Link href={`${adminBasePath}/instant-sale`} className="text-xs underline justify-self-center" style={hintStyle}>Back to Instant Sale</Link>
      </div>
    </div>
  );
}
