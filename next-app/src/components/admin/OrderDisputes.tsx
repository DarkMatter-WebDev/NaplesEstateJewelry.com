import { disputeHistory, disputeMoney, disputeReason, disputeTime, disputeView, isChargeback, isDisputeOpen, type PayPalDispute } from '@/lib/paypal-disputes';
import type { Order } from '@/types/sales';

/** The PayPal dispute box at the top of an order (owner, 2026-12-27, dispute mockup 1). Words: lib/paypal-disputes.ts. */

const MUTED = 'var(--color-on-surface-variant)';
const TONES = {
  red: { edge: '#a3261c', text: '#a3261c' },
  amber: { edge: '#b56a00', text: '#7a4500' },
  green: { edge: '#16653c', text: '#16653c' },
  grey: { edge: '#7f7663', text: 'var(--color-on-surface)' },
} as const;

const LABEL = 'block text-[0.68rem] font-bold uppercase tracking-widest';

export default function OrderDisputes({ disputes, order }: { disputes: PayPalDispute[]; order: Pick<Order, 'fulfillment_status' | 'shipping_method'> }) {
  return disputes.map((dispute) => {
    const view = disputeView(dispute, order);
    const open = isDisputeOpen(dispute);
    const rows: [string, string][] = open
      ? [
        ['Amount', disputeMoney(dispute.amount) ?? 'Not given'],
        ['Reason', disputeReason(dispute.reason)],
        ['Type', isChargeback(dispute) ? 'Chargeback, through the bank' : 'Opened in PayPal'],
        ['Case number', dispute.dispute_id],
      ]
      : [];
    return (
      <section
        key={dispute.dispute_id}
        aria-label="PayPal dispute"
        className="mt-2 w-full max-w-[860px] border bg-white p-4 md:p-5"
        style={{ borderColor: 'var(--color-outline-variant)', borderLeft: `5px solid ${TONES[view.tone].edge}`, color: 'var(--color-on-surface)' }}
      >
        <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}>PayPal dispute</h2>
        <p className="mt-2 text-balance text-xl font-bold leading-snug" style={{ color: TONES[view.tone].text }}>{view.heading}</p>
        <p className="mt-1 text-pretty">{view.lead}</p>
        {rows.length > 0 && (
          <dl className="mt-3.5 grid gap-x-6 gap-y-3 text-[0.94rem] md:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className={LABEL} style={{ color: MUTED, fontFamily: 'var(--font-label)' }}>{label}</dt>
                <dd className="text-pretty break-words font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {open && (
          <a href="https://www.paypal.com/resolutioncenter/" target="_blank" rel="noopener noreferrer" className="gold-button mt-4 text-sm">
            Open in PayPal ↗
          </a>
        )}
        <div className="mt-4 border-t pt-3 text-[0.9rem]" style={{ borderColor: 'var(--color-outline-variant)' }}>
          <h3 className={LABEL} style={{ color: MUTED, fontFamily: 'var(--font-label)' }}>History</h3>
          <ul>
            {disputeHistory(dispute).map((line) => (
              <li key={`${line.at}-${line.text}`} className="mt-1.5 md:mt-0.5 md:flex md:gap-3">
                <span className="block w-36 flex-none whitespace-nowrap" style={{ color: MUTED }}>{disputeTime(line.at)}</span>
                <span>{line.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  });
}
