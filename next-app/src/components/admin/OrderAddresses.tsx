import type { ReactNode } from 'react';
import type { OrderGift } from '@/lib/order-gift';
import { addressDifference, addressLines, billingView, cardCheckLines } from '@/lib/order-billing';
import type { PaymentChecks } from '@/lib/payment-review';
import type { Order } from '@/types/sales';

/**
 * Shipping address, billing address and card check in the order page's Customer
 * box (owner, 2026-12-27, billing mockup 1). Always shown: a billing address we
 * do not have reads "Not provided" or "Not recorded", never blank and never the
 * shipping address. The words come from lib/order-billing.ts.
 */

const MUTED = 'var(--color-on-surface-variant)';
const TONES = {
  good: { mark: '✓', color: '#16653c' },
  warn: { mark: '!', color: '#9a5b00' },
  none: { mark: '–', color: MUTED },
} as const;

function Column({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <span className="mb-1 block text-[0.62rem] font-bold uppercase tracking-widest" style={{ color: MUTED, fontFamily: 'var(--font-label)' }}>{label}</span>
      {children}
    </div>
  );
}

function Lines({ lines }: { lines: string[] }) {
  return <p className="whitespace-pre-line break-words" style={{ color: 'var(--color-on-surface)' }}>{lines.join('\n')}</p>;
}

export default function OrderAddresses({
  order,
  gift,
  checks,
  stacked,
}: {
  order: Pick<Order, 'shipping_address' | 'billing_address' | 'shipping_method' | 'payment_method' | 'fulfillment_status'>;
  gift: OrderGift | null;
  checks: PaymentChecks | null;
  /** One column: the "ID on file" box takes the space beside it. */
  stacked: boolean;
}) {
  const pickup = order.shipping_method === 'pickup';
  const shipping = addressLines(order.shipping_address);
  const billing = billingView(order.billing_address, checks?.source ?? null);
  const difference = pickup ? null : addressDifference(order.shipping_address, order.billing_address);
  const isGift = Boolean(gift?.recipientName);

  return (
    <div className="mt-4 text-sm">
      {difference && (
        <p
          className="mb-4 text-pretty px-3.5 py-2.5"
          style={{
            color: 'var(--color-on-surface)',
            border: `1px solid ${isGift ? '#dcc98f' : '#d9a441'}`,
            borderLeft: `5px solid ${isGift ? '#d4af37' : '#b56a00'}`,
            background: isGift ? '#fbf6e6' : '#fff4dc',
          }}
        >
          {isGift ? (
            <><b style={{ color: '#7a4500' }}>🎁 Gift order.</b> The addresses differ because it ships to the recipient.</>
          ) : (
            <><b style={{ color: '#7a4500' }}>⚠ Billing and shipping don’t match.</b> {difference}{order.fulfillment_status === 'pending' ? ' Check before you approve or ship.' : ''}</>
          )}
        </p>
      )}
      <div className={`grid gap-4 ${stacked ? '' : 'md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3'}`}>
        <Column label={isGift ? 'Ship To (Gift Recipient)' : 'Shipping Address'}>
          {isGift && <p className="font-bold" style={{ color: 'var(--color-on-surface)' }}>{gift?.recipientName}</p>}
          {shipping.length > 0
            ? <Lines lines={shipping} />
            : <p className="font-bold" style={{ color: MUTED }}>{pickup ? 'None, local pickup' : 'Not recorded'}</p>}
        </Column>
        <Column label="Billing Address">
          {billing.status === 'saved'
            ? <Lines lines={billing.lines} />
            : <p className="font-bold" style={{ color: MUTED }}>{billing.status === 'not_provided' ? 'Not provided' : 'Not recorded'}</p>}
          {billing.note && <p className="mt-1 text-pretty text-xs" style={{ color: MUTED }}>{billing.note}</p>}
        </Column>
        <Column label="Card Check">
          <ul className="grid gap-1">
            {cardCheckLines(checks, order.payment_method === 'paypal').map((line) => (
              <li key={line.text} className="flex gap-1.5">
                <b aria-hidden="true" className="w-3 flex-none" style={{ color: TONES[line.tone].color }}>{TONES[line.tone].mark}</b>
                <span style={{ color: 'var(--color-on-surface)' }}>
                  {line.text}{line.code && <> <span className="whitespace-nowrap text-xs" style={{ color: MUTED }}>{line.code}</span></>}
                </span>
              </li>
            ))}
          </ul>
        </Column>
      </div>
    </div>
  );
}
