'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatCurrency } from '@/types/sales';
import { CUSTOMER_LABEL_TEXT, IN_STORE_PAYMENT_LABELS, REMOTE_PAYMENT_METHODS, type SalePaidBy } from '@/lib/in-store-sale';
import SalePaymentsEditor, { newSalePayments, salePaymentsPayload, salePaymentsProblem } from '@/components/admin/instant-sale/SalePaymentsEditor';
import { WIRE_MEMO_MAX, formatRemoteDue, formatWireDate, naplesDateKey, type RemoteInvoiceCardData, type WireReceipt } from '@/lib/remote-sale';
import { copyTextToClipboard } from '@/lib/clipboard';
import { REMOTE_LINK_HOURS_DEFAULT } from '@/lib/link-hours';
import LinkHoursPicker from '@/components/admin/LinkHoursPicker';

const hintStyle = { color: 'var(--color-on-surface-variant)' } as const;
const cardStyle = { borderColor: 'var(--color-outline-variant)' } as const;

type Done = { kind: 'recorded'; method: SalePaidBy; receiptEmailed: boolean; wire?: WireReceipt | null } | { kind: 'cancelled' };

/**
 * One remote-sale invoice (owner mockup v2, screen 6): who, what, the total,
 * the link's state, and Copy pay link · Resend email · Record payment ·
 * Cancel invoice. Record payment is for money taken outside the site (Zelle,
 * check…): recorded the way an in-store sale is. Paid online, the invoice
 * closes by itself and leaves this list. Split payment (owner, 2026-11-16):
 * the same editor as the In-store form, adding up to the invoice total.
 */
export default function RemoteInvoiceCard({ invoice: initial, adminBasePath }: { invoice: RemoteInvoiceCardData; adminBasePath: string }) {
  const [invoice, setInvoice] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [panel, setPanel] = useState<'record' | 'cancel' | 'deadline' | 'wire' | null>(null);
  // "Change deadline" (owner, 2026-11-29): whole hours 1–720 from now; also reopens an expired link.
  const [deadlineHours, setDeadlineHours] = useState<number | null>(REMOTE_LINK_HOURS_DEFAULT);
  const [deadlineNotify, setDeadlineNotify] = useState(true);
  const [payments, setPayments] = useState(() => newSalePayments('zelle'));
  const paymentsProblem = salePaymentsProblem(payments, invoice.total);
  // "Mark paid by wire" (owner, mockup 1, 2026-12-11): the day the wire landed (today by default) + the bank's reference.
  const [wireDate, setWireDate] = useState(() => naplesDateKey());
  const [wireMemo, setWireMemo] = useState('');
  const [done, setDone] = useState<Done | null>(null);

  async function act(action: 'resend' | 'cancel' | 'record' | 'deadline' | 'wire') {
    if (busy) return;
    setBusy(action);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/remote-sales/${invoice.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          action === 'record'
            ? { action, ...salePaymentsPayload(payments, invoice.total) }
            : action === 'wire'
              ? { action: 'record', paidBy: 'wire', paidOn: wireDate, memo: wireMemo }
            : action === 'deadline'
              ? { action, hours: deadlineHours, notify: deadlineNotify }
              : { action },
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setMessage({ text: data.error ?? 'That did not work. Try again.', ok: false }); return; }
      if (action === 'resend') {
        if (data.invoice) setInvoice(data.invoice);
        setMessage({ text: `Sent again to ${invoice.email ?? 'the customer'}.`, ok: true });
      } else if (action === 'deadline') {
        if (data.invoice) setInvoice(data.invoice);
        const until = data.invoice ? formatRemoteDue(data.invoice.expiresAt) : '';
        setMessage({
          text: deadlineNotify
            ? `The link now works until ${until}. The invoice was emailed again with the new time (same link).`
            : `The link now works until ${until}. Same link; nothing was emailed.`,
          ok: true,
        });
      } else if (action === 'cancel') {
        setDone({ kind: 'cancelled' });
      } else if (action === 'wire') {
        setDone({ kind: 'recorded', method: 'wire', receiptEmailed: Boolean(data.receiptEmailed), wire: data.wire ?? { receivedOn: wireDate, memo: wireMemo.trim() || null } });
      } else {
        setDone({ kind: 'recorded', method: payments.split ? 'split' : payments.paidBy, receiptEmailed: Boolean(data.receiptEmailed) });
      }
      setPanel(null);
    } catch {
      setMessage({ text: 'Could not reach the server. Nothing changed — try again.', ok: false });
    } finally {
      setBusy(null);
    }
  }

  async function copyLink() {
    const ok = await copyTextToClipboard(invoice.payUrl);
    setMessage(ok ? { text: 'Pay link copied.', ok: true } : { text: invoice.payUrl, ok: true });
  }

  const expired = invoice.state === 'expired';
  const chip = (text: string, tone: 'unpaid' | 'link' | 'expired' | 'paid' | 'cancelled') => {
    const tones = {
      unpaid: { background: '#fff1cc', color: '#8a6400' },
      link: { background: '#eef3ff', color: '#2d4f9e' },
      expired: { background: '#f3e8e8', color: '#8a2f2f' },
      paid: { background: '#e4f4ea', color: '#0f7a4f' },
      cancelled: { background: '#ececec', color: '#555' },
    } as const;
    return (
      <span className="inline-block rounded-full px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.12em]" style={{ ...tones[tone], fontFamily: 'var(--font-label)' }}>
        {text}
      </span>
    );
  };

  return (
    <div className="grid gap-2.5 rounded-2xl border bg-white p-4" style={cardStyle}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm"><strong>{invoice.customer}</strong></span>
        <span className="flex flex-wrap gap-1.5">
          {done?.kind === 'recorded'
            ? chip(`Paid · ${done.method === 'split' ? 'Split' : IN_STORE_PAYMENT_LABELS[done.method]}`, 'paid')
            : done?.kind === 'cancelled'
              ? chip('Cancelled', 'cancelled')
              : (
                <>
                  {chip('Unpaid', 'unpaid')}
                  {invoice.payOnline && (expired ? chip(`Link ended ${formatRemoteDue(invoice.expiresAt)}`, 'expired') : chip(`Link until ${formatRemoteDue(invoice.expiresAt)}`, 'link'))}
                </>
              )}
        </span>
      </div>
      <div className="flex justify-between gap-3 text-sm">
        <span style={hintStyle}>
          {invoice.itemCount} item{invoice.itemCount === 1 ? '' : 's'} · {invoice.ships ? 'ship' : 'pickup'}{invoice.customerLabel ? <> · {CUSTOMER_LABEL_TEXT.en.short}</> : null} · <Link href={`${adminBasePath}/orders/${invoice.orderId}`} className="underline">{invoice.orderNumber}</Link>
        </span>
        <strong>{formatCurrency(invoice.total)}</strong>
      </div>
      {invoice.sentCount === 0 && !done && (
        <span className="text-xs" style={{ color: 'var(--color-error)' }}>The invoice email has not gone out yet — press Resend email.</span>
      )}

      {done ? (
        <span className="text-xs" style={hintStyle}>
          {done.kind === 'cancelled'
            ? 'Cancelled. The pay link no longer works and the order is cancelled.'
            : done.method === 'wire'
              ? `Recorded — wire received ${formatWireDate(done.wire?.receivedOn)}${done.wire?.memo ? `, ref ${done.wire.memo}` : ''}. Listed items are marked sold and their listings end on the next sweep.${done.receiptEmailed ? ' The paid receipt was emailed.' : ''}`
              : `Recorded. Listed items are marked sold and their listings end on the next sweep.${done.receiptEmailed ? ' The receipt was emailed.' : ''}`}
        </span>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {/* "✎ Edit" (owner, mockup 3, 2026-12-11): the Remote form reopened on this invoice — every field, and Paid by records a payment. */}
            <Link href={`${adminBasePath}/instant-sale/remote?edit=${invoice.orderId}`} className="outline-button text-xs" aria-disabled={Boolean(busy)}>✎ Edit</Link>
            {invoice.payOnline && (
              <button type="button" className="outline-button text-xs" disabled={Boolean(busy)} onClick={() => void copyLink()}>Copy pay link</button>
            )}
            <button type="button" className="outline-button text-xs" disabled={Boolean(busy)} onClick={() => void act('resend')}>
              {busy === 'resend' ? 'Sending…' : 'Resend email'}
            </button>
            {invoice.payOnline && (
              <button
                type="button"
                className="outline-button text-xs"
                disabled={Boolean(busy)}
                onClick={() => { setPanel(panel === 'deadline' ? null : 'deadline'); setDeadlineHours(REMOTE_LINK_HOURS_DEFAULT); setDeadlineNotify(true); }}
              >
                {expired ? 'Reopen link' : 'Change deadline'}
              </button>
            )}
            {invoice.payWire && (
              <button type="button" className="gold-button text-xs" disabled={Boolean(busy)} onClick={() => { setPanel(panel === 'wire' ? null : 'wire'); setWireDate(naplesDateKey()); }}>Mark paid by wire</button>
            )}
            <button type="button" className="outline-button text-xs" disabled={Boolean(busy)} onClick={() => setPanel(panel === 'record' ? null : 'record')}>Record payment</button>
            <button type="button" className="outline-button text-xs" style={{ color: 'var(--color-error)', borderColor: '#e6b4b4' }} disabled={Boolean(busy)} onClick={() => setPanel(panel === 'cancel' ? null : 'cancel')}>
              Cancel invoice
            </button>
          </div>
          {expired && <span className="text-xs" style={hintStyle}>The link ran out. Resend email gives it a fresh {invoice.payOnline ? 'period' : 'copy'}.</span>}
          {panel === 'deadline' && (
            <div className="grid gap-2 rounded-xl border p-3" style={{ borderColor: '#e9c349', background: '#fffbea' }}>
              <span className="text-xs" style={{ color: 'var(--color-on-surface)' }}>
                {expired ? `The link ran out ${formatRemoteDue(invoice.expiresAt)}.` : `The link now ends ${formatRemoteDue(invoice.expiresAt)}.`} The same link keeps working — only the deadline moves.
              </span>
              <LinkHoursPicker label="New deadline — from now" value={deadlineHours} onChange={setDeadlineHours} />
              <label className="flex items-start gap-2 text-xs" style={{ color: 'var(--color-on-surface)' }}>
                <input type="checkbox" checked={deadlineNotify} onChange={(e) => setDeadlineNotify(e.target.checked)} style={{ accentColor: 'var(--color-primary)', marginTop: '0.15rem' }} />
                <span>Email {invoice.customer} the invoice again with the new time</span>
              </label>
              <button type="button" className="gold-button text-xs" disabled={Boolean(busy) || deadlineHours == null} onClick={() => void act('deadline')}>
                {busy === 'deadline' ? 'Saving…' : expired ? 'Reopen the link' : 'Save new deadline'}
              </button>
            </div>
          )}
          {panel === 'wire' && (
            <div className="grid gap-2 rounded-xl border p-3" style={{ borderColor: '#e9c349', background: '#fffbea' }}>
              <span className="text-xs" style={{ color: 'var(--color-on-surface)' }}>The wire for <strong>{formatCurrency(invoice.total)}</strong> is in your account? Enter when it landed, then mark it paid.</span>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="block">
                  <span className="form-label" style={{ color: 'var(--color-primary)' }}>Date received</span>
                  <input className="form-field" type="date" value={wireDate} max={naplesDateKey()} onChange={(e) => { setWireDate(e.target.value); setMessage(null); }} required />
                </label>
                <label className="block">
                  <span className="form-label" style={{ color: 'var(--color-primary)' }}>Bank reference / memo <span style={{ ...hintStyle, letterSpacing: '0.06em' }}>optional</span></span>
                  <input className="form-field" value={wireMemo} maxLength={WIRE_MEMO_MAX} onChange={(e) => setWireMemo(e.target.value)} placeholder="FH-2291" autoComplete="off" />
                </label>
              </div>
              <button type="button" className="gold-button text-xs" disabled={Boolean(busy) || !wireDate} onClick={() => void act('wire')}>
                {busy === 'wire' ? 'Recording…' : `Mark paid · ${formatCurrency(invoice.total)} · Wire transfer`}
              </button>
              <span className="text-xs" style={hintStyle}>Marks the items sold, ends the listings, and emails {invoice.customer} the paid receipt — the same as a web sale. The order reads Paid by: Invoice · Wire transfer.</span>
            </div>
          )}
          {panel === 'record' && (
            <div className="grid gap-2 rounded-xl border p-3" style={{ ...cardStyle, background: 'var(--color-surface-container-low)' }}>
              <span className="text-xs" style={hintStyle}>Paid outside the site? Pick how, then record it. The items are marked sold and the customer gets the receipt.</span>
              <SalePaymentsEditor draft={payments} onChange={(next) => { setPayments(next); setMessage(null); }} total={invoice.total} compact totalWord="invoice" methods={REMOTE_PAYMENT_METHODS} />
              <button type="button" className="gold-button text-xs" disabled={Boolean(busy) || (payments.split && Boolean(paymentsProblem))} onClick={() => void act('record')}>
                {busy === 'record' ? 'Recording…' : `Record ${formatCurrency(invoice.total)} · ${payments.split ? 'Split' : IN_STORE_PAYMENT_LABELS[payments.paidBy]}`}
              </button>
            </div>
          )}
          {panel === 'cancel' && (
            <div className="grid gap-2 rounded-xl border p-3" style={{ borderColor: '#e6b4b4', background: '#fdf6f6' }}>
              <span className="text-xs" style={{ color: 'var(--color-on-surface)' }}>Cancel this invoice? The pay link stops working and the unpaid order is cancelled. Nothing is emailed.</span>
              <div className="flex gap-2">
                <button type="button" className="outline-button text-xs" onClick={() => setPanel(null)} disabled={Boolean(busy)}>Keep it</button>
                <button type="button" className="gold-button text-xs" style={{ background: '#a32d2d' }} disabled={Boolean(busy)} onClick={() => void act('cancel')}>
                  {busy === 'cancel' ? 'Cancelling…' : 'Cancel invoice'}
                </button>
              </div>
            </div>
          )}
        </>
      )}
      {message && (
        <span className="text-xs break-all" role={message.ok ? 'status' : 'alert'} style={{ color: message.ok ? 'var(--color-primary)' : 'var(--color-error)' }}>{message.text}</span>
      )}
    </div>
  );
}
