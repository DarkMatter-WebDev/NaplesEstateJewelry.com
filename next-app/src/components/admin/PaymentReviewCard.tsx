'use client';

import { useCallback, useEffect, useState } from 'react';
import BankCheckBox, { BankCheckWarning } from '@/components/admin/BankCheckBox';
import { bankCheck } from '@/lib/bank-check';
import type { PaymentChecks, RiskSignal } from '@/lib/payment-review';

/**
 * The order page's Payment review card (owner, 2026-12-17, mockup 1 tab 1).
 * Renders nothing for an order that never had a held payment (every order from
 * before review, Instant Sale, in-store). Approve / Reject each open a confirm
 * box first; the server refuses either without `confirm: true`.
 */

const GOLD = '#735c00';
const BORDER = 'var(--color-outline-variant)';
const AMBER = '#8a5a00';
const RED = '#a3261c';
const GREEN = '#2f6b2f';

type ReviewOrder = {
  id: string;
  payment_status: string | null;
  total: number | string;
  paypal_order_id: string | null;
  paypal_authorization_id: string | null;
  paypal_capture_id: string | null;
  authorization_status: string | null;
  authorized_amount: number | string | null;
  authorized_at: string | null;
  hold_expires_at: string | null;
  captured_at: string | null;
  review_status: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  risk_level: string | null;
  risk_score: number | null;
  risk_signals: { signals?: RiskSignal[]; passed?: RiskSignal[] } | null;
  payment_checks: PaymentChecks | null;
  checkout_context: { ip?: string | null; country?: string | null; region?: string | null; city?: string | null; device?: string | null; botCheck?: string | null } | null;
};
type ReviewEvent = { id: string; created_at: string; kind: string; actor_label: string | null; detail: Record<string, unknown> | null };

function money(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function when(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
}
const EVENT_LABELS: Record<string, string> = {
  authorized: 'Authorized (payment held)',
  risk_scored: 'Risk scored',
  email: 'Email sent',
  note: 'Review note saved',
  approved: 'Approved & captured',
  captured: 'Capture recorded',
  capture_pending: 'Capture pending at PayPal',
  capture_failed: 'Capture failed',
  capture_recorded_pending: 'Captured — order update pending',
  released: 'Hold released (rejected)',
  release_failed: 'Release failed',
  expired: 'Hold ran out — released',
  reminder: 'Reminder sent to you',
  flagged: 'Customer flagged',
  item_conflict: 'Piece already taken — hold released',
};

function eventLine(event: ReviewEvent): string {
  const label = EVENT_LABELS[event.kind] ?? event.kind;
  const d = event.detail ?? {};
  const extra = event.kind === 'risk_scored' ? `: ${String(d.level ?? '')} (${String(d.score ?? 0)} points)`
    : event.kind === 'authorized' ? ` ${money(d.amount as number)}`
    : event.kind === 'email' ? `: "${String(d.email ?? '')}"`
    : event.kind === 'reminder' ? ` #${String(d.reminder ?? '')}`
    : event.kind === 'capture_failed' && d.error ? `: ${String(d.error)}`
    : '';
  return `${label}${extra}`;
}

function statusChip(order: ReviewOrder): { text: string; color: string } {
  switch (order.payment_status) {
    case 'authorized':
      return order.review_status === 'capturing' ? { text: 'Capturing…', color: AMBER }
        : order.review_status === 'releasing' ? { text: 'Releasing…', color: AMBER }
        : { text: 'Held · awaiting your review', color: AMBER };
    case 'paid': return { text: 'Captured', color: GREEN };
    case 'partially_refunded': return { text: 'Captured · partly refunded', color: GREEN };
    case 'refunded': return { text: 'Captured · refunded', color: GREEN };
    case 'voided': return order.review_status === 'expired'
      ? { text: 'Expired — released, not charged', color: RED }
      : { text: 'Released — not charged', color: RED };
    case 'failed': return { text: 'Failed', color: RED };
    default: return { text: String(order.payment_status ?? ''), color: GOLD };
  }
}

export default function PaymentReviewCard({ orderId, onChanged }: { orderId: string; onChanged?: () => void }) {
  const [order, setOrder] = useState<ReviewOrder | null>(null);
  const [events, setEvents] = useState<ReviewEvent[]>([]);
  const [notReady, setNotReady] = useState(false);
  const [confirm, setConfirm] = useState<'approve' | 'reject' | null>(null);
  const [flag, setFlag] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const apply = useCallback((data: { ready?: boolean; order?: ReviewOrder | null; events?: ReviewEvent[] }) => {
    if (data.ready === false) { setNotReady(true); return; }
    setOrder(data.order ?? null);
    setEvents(data.events ?? []);
    setNote(data.order?.review_note ?? '');
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/orders/${orderId}/payment-review`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => { if (active) apply(data); })
      .catch(() => {});
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => { active = false; window.clearInterval(timer); };
  }, [orderId, apply]);

  async function act(action: 'approve' | 'reject' | 'note') {
    setBusy(action);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/payment-review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, confirm: action !== 'note', flag, note }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setMessage({ text: data?.error ?? 'That did not work.', ok: false });
      } else {
        setMessage({ text: data?.message ?? 'Done.', ok: true });
        if (data?.review) apply(data.review);
        setConfirm(null);
        if (action !== 'note') onChanged?.();
      }
    } catch {
      setMessage({ text: 'Network error — reload and check the order before trying again.', ok: false });
    } finally {
      setBusy(null);
    }
  }

  if (notReady || !order || (!order.paypal_authorization_id && !order.review_status)) return null;

  const held = order.payment_status === 'authorized';
  const chip = statusChip(order);
  const signals = order.risk_signals?.signals ?? [];
  const passed = order.risk_signals?.passed ?? [];
  const checks = order.payment_checks;
  const ctx = order.checkout_context;
  const bank = bankCheck(checks, held ? 'approve' : null);
  const amount = Number(order.authorized_amount ?? order.total);
  const start = order.authorized_at ? new Date(order.authorized_at).getTime() : null;
  const end = order.hold_expires_at ? new Date(order.hold_expires_at).getTime() : null;
  const pct = start && end && end > start ? Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100)) : 0;
  const hoursLeft = end ? Math.max(0, Math.round((end - now) / 3600_000)) : null;
  const levelColor = order.risk_level === 'high' ? RED : order.risk_level === 'moderate' ? AMBER : GREEN;
  const cardLine = checks?.cardLast4
    ? `${checks.cardBrand ?? 'Card'} •••• ${checks.cardLast4}${checks.cardType ? ` (${checks.cardType.toLowerCase()}${checks.cardCountry ? `, issued ${checks.cardCountry}` : ''})` : ''}`
    : checks?.source === 'paypal' ? `PayPal account${checks.payerEmail ? ` ${checks.payerEmail}` : ''}${checks.payerStatus ? ` · ${checks.payerStatus.toLowerCase()}` : ''}`
    : checks?.source ?? '—';

  return (
    <section className="border p-5" style={{ borderColor: held ? AMBER : BORDER, background: 'white' }} aria-label="Payment review">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD, fontFamily: 'var(--font-label)' }}>Payment review</h2>
        <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ color: '#fff', background: chip.color }}>{chip.text}</span>
      </div>

      {order.risk_level && (
        <div className="mb-3">
          <p className="whitespace-nowrap text-2xl" style={{ fontFamily: 'var(--font-headline)', color: levelColor }}>
            {order.risk_level.charAt(0).toUpperCase() + order.risk_level.slice(1)} risk
          </p>
          <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            {signals.length} warning sign{signals.length === 1 ? '' : 's'} · {passed.length} check{passed.length === 1 ? '' : 's'} passed · {order.risk_score ?? 0} point{order.risk_score === 1 ? '' : 's'}. One weak sign alone never makes an order High.
          </p>
          <ul className="mt-2 text-sm">
            {signals.map((s) => (
              <li key={s.key + s.label} className="border-b py-1.5" style={{ borderColor: 'var(--color-surface-container)' }}>
                <b style={{ color: AMBER }}>+{s.points}</b> {s.label}
                {s.detail && <span className="block text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>{s.detail}</span>}
              </li>
            ))}
            {passed.map((s) => (
              <li key={s.key + s.label} className="border-b py-1.5" style={{ borderColor: 'var(--color-surface-container)' }}>
                <b style={{ color: GREEN }}>✓</b> {s.label}
                {s.detail && <span className="block text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>{s.detail}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button type="button" className="outline-button mb-3 text-xs" onClick={() => setShowRaw((v) => !v)}>
        {showRaw ? 'Hide' : 'Show'} what PayPal sent
      </button>
      {showRaw && (
        <dl className="mb-3 grid grid-cols-[9rem_1fr] gap-x-3 gap-y-1 text-xs">
          <dt>Paid with</dt><dd>{cardLine}</dd>
          <dt>3-D Secure</dt><dd>{checks?.threeDS ? `enrollment ${checks.threeDS.enrollment ?? '—'} · authentication ${checks.threeDS.authentication ?? '—'} · liability shift ${checks.threeDS.liabilityShift ?? '—'}` : 'Not run (normal for most U.S. cards)'}</dd>
          <dt>AVS / CVV</dt><dd>{checks?.avsCode ?? '—'} / {checks?.cvvCode ?? '—'}{checks?.responseCode ? ` · processor ${checks.responseCode}` : ''}</dd>
          <dt>Seller Protection</dt><dd>{checks?.sellerProtection ?? '—'} — PayPal decides this; jewelry and bullion often do not qualify. Never assume it.</dd>
          <dt>Internet location</dt><dd>{[ctx?.city, ctx?.region, ctx?.country].filter(Boolean).join(', ') || '—'}{ctx?.ip ? ` · ${ctx.ip}` : ''}{ctx?.botCheck ? ` · bot check ${ctx.botCheck}` : ''}</dd>
          <dt>Device</dt><dd>{ctx?.device ?? 'Not recorded'}</dd>
          <dt>PayPal order</dt><dd>{order.paypal_order_id ?? '—'}</dd>
          <dt>Authorization</dt><dd>{order.paypal_authorization_id ?? '—'} · {order.authorization_status ?? '—'}</dd>
          {order.paypal_capture_id && (<><dt>Capture</dt><dd>{order.paypal_capture_id} · {when(order.captured_at)}</dd></>)}
        </dl>
      )}

      {held && (
        <div className="mb-3">
          <p className="text-sm"><b>Hold clock</b> — {money(amount)} authorized {when(order.authorized_at)} · auto-release {when(order.hold_expires_at)}{hoursLeft !== null ? ` (${hoursLeft} h left)` : ''}</p>
          <div className="relative mt-1 h-2 rounded" style={{ background: 'var(--color-surface-container)' }}>
            <div className="absolute inset-y-0 left-0 rounded" style={{ width: `${pct}%`, background: pct > 66 ? AMBER : GOLD }} />
          </div>
          <p className="mt-1 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            🔒 Labels, Mark shipped / picked up, Mark Paid and address changes stay locked until the payment is captured.
          </p>
        </div>
      )}

      <label className="form-label" htmlFor={`review-note-${order.id}`}>Your review note — kept on the order, never shown to the buyer</label>
      <textarea
        id={`review-note-${order.id}`}
        className="form-field w-full resize-y text-sm"
        rows={2}
        maxLength={2000}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <BankCheckBox check={bank} className="mb-3.5 mt-3" />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className="outline-button text-sm" disabled={busy !== null || note === (order.review_note ?? '')} onClick={() => void act('note')}>
          {busy === 'note' ? 'Saving…' : 'Save note'}
        </button>
        {held && (
          <>
            <button type="button" className="gold-button text-sm" disabled={busy !== null} onClick={() => { setConfirm('approve'); setMessage(null); }}>
              Approve &amp; capture {money(amount)}
            </button>
            <button
              type="button"
              className="outline-button text-sm"
              style={{ borderColor: RED, color: RED }}
              disabled={busy !== null}
              onClick={() => { setConfirm('reject'); setMessage(null); }}
            >
              Reject &amp; release the hold
            </button>
          </>
        )}
      </div>

      {held && confirm === 'approve' && (
        <div className="mt-3 border p-3 text-sm" style={{ borderColor: GOLD, background: '#fbf5e7' }} role="alertdialog" aria-label="Confirm capture">
          <p className="mb-2">Charge <b>{money(amount)}</b>{checks?.cardLast4 ? ` to ${checks.cardBrand ?? 'card'} •••• ${checks.cardLast4}` : ''} now? The order becomes Paid, the piece stays Sold and the buyer gets the &quot;Order confirmed&quot; receipt. After this only a refund can undo it.</p>
          <BankCheckWarning check={bank} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="gold-button text-sm" disabled={busy !== null} onClick={() => void act('approve')}>
              {busy === 'approve' ? 'Capturing…' : `Yes, capture ${money(amount)}`}
            </button>
            <button type="button" className="outline-button text-sm" disabled={busy !== null} onClick={() => setConfirm(null)}>Cancel</button>
          </div>
        </div>
      )}
      {held && confirm === 'reject' && (
        <div className="mt-3 border p-3 text-sm" style={{ borderColor: RED, background: '#fdf1ef' }} role="alertdialog" aria-label="Confirm release">
          <p className="mb-2">Release the <b>{money(amount)}</b> hold? Nothing is charged and no fee is taken. The piece goes back to the shop as Available and the buyer gets the &quot;Order cancelled — hold released&quot; email (no reason given).</p>
          <label className="mb-2 flex items-center gap-2">
            <input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} />
            Flag this email, phone and shipping address for future orders
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="outline-button text-sm" style={{ borderColor: RED, color: RED }} disabled={busy !== null} onClick={() => void act('reject')}>
              {busy === 'reject' ? 'Releasing…' : 'Yes, release the hold'}
            </button>
            <button type="button" className="outline-button text-sm" disabled={busy !== null} onClick={() => setConfirm(null)}>Cancel</button>
          </div>
        </div>
      )}
      {message && (
        <p className="mt-2 text-sm" role="status" style={{ color: message.ok ? GREEN : RED }}>{message.text}</p>
      )}

      {events.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD, fontFamily: 'var(--font-label)' }}>Payment history</p>
          <ul className="mt-1 text-xs">
            {events.map((event) => (
              <li key={event.id} className="py-0.5">
                <span style={{ color: 'var(--color-on-surface-variant)' }}>{when(event.created_at)}</span> {eventLine(event)}
                {event.actor_label ? <span style={{ color: 'var(--color-on-surface-variant)' }}> — {event.actor_label}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
