'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import LinkHoursPicker from '@/components/admin/LinkHoursPicker';
import SalePaymentsEditor, { newSalePayments, salePaymentsPayload, salePaymentsProblem } from '@/components/admin/instant-sale/SalePaymentsEditor';
import { REMOTE_PAYMENT_METHODS } from '@/lib/in-store-sale';
import { PAY_BY_PHONE, REMOTE_MESSAGE_MAX, ZELLE_PAY_TO } from '@/lib/remote-sale';
import { REMOTE_LINK_HOURS_DEFAULT } from '@/lib/link-hours';
import { copyTextToClipboard } from '@/lib/clipboard';
import { normalizeLegacyLocalImageUrl } from '@/lib/image-url';
import { formatCurrency } from '@/types/sales';
import {
  DEFAULT_LINK_WAYS,
  amountLine,
  attemptLine,
  defaultLinkMessage,
  linkMoment,
  linkSmsHref,
  linkTextMessage,
  type OrderPaymentLinkState,
  type PaymentLinkWays,
} from '@/lib/order-payment-link';

/**
 * "Send payment link" on a website order whose payment failed or was never
 * finished (owner, payment-link mockup 1, 2026-12-30): the box on the order
 * page, the window it opens, and the same button in the Orders list.
 */

const MUTED = { color: 'var(--color-on-surface-variant)' } as const;
const LINE = 'var(--color-outline-variant)';
const DANGER = { color: 'var(--color-error)', borderColor: 'var(--color-error)' } as const;
const HEADLINE = { fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' } as const;

type Notice = { text: string; ok: boolean } | null;
type States = Record<string, OrderPaymentLinkState>;

/** The orders among these that can take a link. Throws when the site or PayPal's answer could not be read. */
export async function fetchPaymentLinks(orderIds: string[]): Promise<States> {
  const res = await fetch(`/api/admin/payment-links?orders=${orderIds.join(',')}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`payment links ${res.status}`);
  return ((await res.json()) as { states: States }).states;
}

/** On a phone, Messages opens with the text written; on a computer the text is copied. */
async function sendText(state: OrderPaymentLinkState): Promise<Notice> {
  if (!state.link) return null;
  const text = linkTextMessage(state, state.link);
  const href = linkSmsHref(state.phone, text);
  if (href && window.matchMedia('(pointer: coarse)').matches) {
    window.location.href = href;
    return null;
  }
  return (await copyTextToClipboard(text))
    ? { text: `The text is copied. Paste it in a message to ${state.phone || 'the customer'}.`, ok: true }
    : { text: `Copy this text: ${text}`, ok: true };
}

function NoticeLine({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <p className="mt-3 text-pretty break-words text-sm font-semibold" role={notice.ok ? 'status' : 'alert'} style={{ color: notice.ok ? 'var(--color-primary)' : 'var(--color-error)' }}>
      {notice.text}
    </p>
  );
}

/** The order page: the box, and the window over it. */
export default function OrderPaymentLink({ orderId, onDone }: { orderId: string; onDone: (text: string) => void }) {
  const [state, setState] = useState<OrderPaymentLinkState | null | 'loading' | 'failed'>('loading');
  const [asked, setAsked] = useState(0);

  useEffect(() => {
    let current = true;
    fetchPaymentLinks([orderId])
      .then((states) => { if (current) setState(states[orderId] ?? null); })
      .catch(() => { if (current) setState('failed'); });
    return () => { current = false; };
  }, [orderId, asked]);

  if (state === null) return null;
  if (state === 'loading' || state === 'failed') {
    return (
      <Shell edge="#7f7663">
        <p className="text-pretty" style={MUTED}>
          {state === 'loading' ? 'Checking what happened to the payment…' : 'Could not check what happened to the payment.'}
        </p>
        {state === 'failed' && (
          <button type="button" className="outline-button mt-3 text-sm" onClick={() => { setState('loading'); setAsked((n) => n + 1); }}>Try again</button>
        )}
      </Shell>
    );
  }
  return <PaymentLinkBox state={state} onState={setState} onDone={onDone} />;
}

function Shell({ edge, children }: { edge: string; children: ReactNode }) {
  return (
    <section aria-label="Payment link" className="mb-6 border p-4 md:px-6 md:py-5" style={{ background: '#fffbea', borderColor: '#e9c349', borderLeft: `5px solid ${edge}`, color: 'var(--color-on-surface)' }}>
      {children}
    </section>
  );
}

function PaymentLinkBox({ state, onState, onDone }: {
  state: OrderPaymentLinkState;
  onState: (next: OrderPaymentLinkState | null) => void;
  onDone: (text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  if (state.link) return <Shell edge={state.link.state === 'expired' ? '#b56a00' : '#16653c'}><LinkControls state={state} notice={notice} onNotice={setNotice} onState={onState} onDone={onDone} /></Shell>;

  return (
    <Shell edge="#ba1a1a">
      <div className="md:flex md:items-center md:justify-between md:gap-6">
        <div className="min-w-0">
          <h2 className="text-balance text-xl font-bold leading-snug" style={HEADLINE}>{state.attempt.declined ? 'Payment did not go through' : 'Payment was not finished'}</h2>
          <p className="mt-1 text-pretty">{attemptLine(state.attempt)}</p>
          <p className="mt-1 text-pretty" style={MUTED}>Nothing was charged. {soldLine(state) ?? stillForSale(state)}</p>
        </div>
        <div className="mt-4 flex-none text-center md:mt-0">
          <button type="button" className="gold-button w-full justify-center text-sm disabled:opacity-50 md:w-auto" disabled={!state.available} onClick={() => { setNotice(null); setOpen(true); }}>
            Send payment link
          </button>
          <p className="mt-2 text-sm" style={MUTED}>Uses this same order</p>
        </div>
      </div>
      <NoticeLine notice={notice} />
      {open && <PaymentLinkWindow state={state} onClose={() => setOpen(false)} onSent={(next, sent) => { setOpen(false); setNotice(sent); onState(next); }} />}
    </Shell>
  );
}

function stillForSale(state: OrderPaymentLinkState) {
  return state.items.length === 1 ? 'The item is still for sale.' : 'The items are still for sale.';
}

function soldLine(state: OrderPaymentLinkState): string | null {
  if (state.available) return null;
  return state.items.length === 1 ? 'The item has sold, so a link cannot be sent.' : 'An item on this order has sold, so a link cannot be sent.';
}

/** After sending: the link's state and what can be done with it. */
function LinkControls({ state, notice, onNotice, onState, onDone }: {
  state: OrderPaymentLinkState;
  notice: Notice;
  onNotice: (notice: Notice) => void;
  onState: (next: OrderPaymentLinkState | null) => void;
  onDone: (text: string) => void;
}) {
  const link = state.link!;
  const [busy, setBusy] = useState<string | null>(null);
  const [panel, setPanel] = useState<'deadline' | 'record' | 'off' | null>(null);
  const [hours, setHours] = useState<number | null>(REMOTE_LINK_HOURS_DEFAULT);
  const [notify, setNotify] = useState(Boolean(state.email));
  const [payments, setPayments] = useState(() => newSalePayments('zelle'));
  const expired = link.state === 'expired';
  const emailed = link.sentCount > 0;
  const when = link.sentAt ? linkMoment(link.sentAt) : null;
  const ends = linkMoment(link.expiresAt);

  async function act(action: 'resend' | 'deadline' | 'record' | 'cancel') {
    if (busy) return;
    setBusy(action);
    onNotice(null);
    try {
      const res = await fetch(`/api/admin/remote-sales/${link.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action === 'record' ? { action, ...salePaymentsPayload(payments, state.total) } : action === 'deadline' ? { action, hours, notify } : { action }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; receiptEmailed?: boolean };
      if (!res.ok) { onNotice({ text: data.error ?? 'That did not work. Try again.', ok: false }); return; }
      if (action === 'record') {
        onDone(`Payment recorded. The item is marked sold.${data.receiptEmailed ? ' The receipt was emailed.' : ''}`);
        return;
      }
      setPanel(null);
      onNotice({
        resend: { text: `Emailed again to ${state.email}.`, ok: true },
        deadline: { text: `New deadline saved. The link is the same.${notify ? ` Emailed to ${state.email}.` : ' Nothing was emailed.'}`, ok: true },
        cancel: { text: 'The link is off. The order was not changed.', ok: true },
      }[action]);
      const next = await fetchPaymentLinks([state.orderId]).catch(() => null);
      if (next) onState(next[state.orderId] ?? null);
      else onNotice({ text: 'Done, but the box could not refresh. Reload the page.', ok: true });
    } catch {
      onNotice({ text: 'Could not reach the server. Reload the page to see what was saved.', ok: false });
    } finally {
      setBusy(null);
    }
  }

  async function copyLink() {
    onNotice((await copyTextToClipboard(link.payUrl)) ? { text: 'Link copied.', ok: true } : { text: link.payUrl, ok: true });
  }

  // Two to a row on a phone: a little tighter, so each label stays on one line.
  const fit = 'justify-center whitespace-nowrap text-sm disabled:opacity-50 max-md:!px-2 max-md:!tracking-[0.04em]';
  const button = `outline-button ${fit}`;
  return (
    <>
      <h2 className="text-balance text-xl font-bold leading-snug" style={HEADLINE}>
        {expired ? 'Payment link ran out' : emailed ? 'Payment link sent, waiting for payment' : 'Payment link ready, waiting for payment'}
      </h2>
      <p className="mt-1 text-pretty break-words">
        {emailed ? `Emailed to ${state.email}${when ? `, ${when}` : ''}.` : `Made${when ? ` ${when}` : ''} to text or copy. No email was sent.`}{' '}
        {expired ? `It stopped working ${ends}.` : `Works until ${ends}.`}
      </p>
      {!state.available && <p className="mt-1 text-pretty font-semibold" style={{ color: 'var(--color-error)' }}>{state.items.length === 1 ? 'The item has sold' : 'An item has sold'}, so the link takes no payment.</p>}
      <div className="mt-3.5 grid grid-cols-2 gap-2 md:flex md:flex-wrap">
        <button type="button" className={`gold-button ${fit}`} disabled={Boolean(busy)} onClick={() => void copyLink()}>Copy link</button>
        <button type="button" className={button} disabled={Boolean(busy)} onClick={() => void sendText(state).then(onNotice)}>Text the link</button>
        <button type="button" className={button} disabled={Boolean(busy) || !state.email} onClick={() => void act('resend')}>{busy === 'resend' ? 'Sending…' : emailed ? 'Resend email' : 'Email the link'}</button>
        <button type="button" className={button} disabled={Boolean(busy)} onClick={() => setPanel(panel === 'deadline' ? null : 'deadline')}>{expired ? 'Reopen link' : 'Change deadline'}</button>
        <button type="button" className={button} disabled={Boolean(busy)} onClick={() => setPanel(panel === 'record' ? null : 'record')}>Record payment</button>
        <button type="button" className={button} style={DANGER} disabled={Boolean(busy)} onClick={() => setPanel(panel === 'off' ? null : 'off')}>Turn off link</button>
      </div>
      {panel === 'deadline' && (
        <Panel>
          <LinkHoursPicker label="New deadline, from now" value={hours} onChange={setHours} />
          {state.email && (
            <label className="mt-3 flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={notify} onChange={(event) => setNotify(event.target.checked)} style={{ accentColor: 'var(--color-primary)' }} />
              <span>Email {state.customerName || 'the customer'} again with the new time</span>
            </label>
          )}
          <button type="button" className="gold-button mt-4 text-sm disabled:opacity-50" disabled={Boolean(busy) || hours == null} onClick={() => void act('deadline')}>{busy === 'deadline' ? 'Saving…' : 'Save new deadline'}</button>
        </Panel>
      )}
      {panel === 'record' && (
        <Panel>
          <p className="mb-3 text-pretty text-sm" style={MUTED}>Paid by Zelle, by phone or another way? Pick how. The item is marked sold and the customer gets the receipt.</p>
          <SalePaymentsEditor draft={payments} onChange={setPayments} total={state.total} compact totalWord="order" methods={REMOTE_PAYMENT_METHODS} />
          <button type="button" className="gold-button mt-4 text-sm disabled:opacity-50" disabled={Boolean(busy) || (payments.split && Boolean(salePaymentsProblem(payments, state.total)))} onClick={() => void act('record')}>
            {busy === 'record' ? 'Recording…' : `Record ${formatCurrency(state.total)}`}
          </button>
        </Panel>
      )}
      {panel === 'off' && (
        <Panel>
          <p className="text-pretty text-sm">Turn off this link? The customer can no longer pay with it. The order stays as it is, and nothing is emailed.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={button} style={DANGER} disabled={Boolean(busy)} onClick={() => void act('cancel')}>{busy === 'cancel' ? 'Turning off…' : 'Yes, turn it off'}</button>
            <button type="button" className={button} disabled={Boolean(busy)} onClick={() => setPanel(null)}>Keep it on</button>
          </div>
        </Panel>
      )}
      <NoticeLine notice={notice} />
      <p className="mt-3 text-pretty text-sm" style={MUTED}>
        Last try: {attemptLine(state.attempt)}
      </p>
    </>
  );
}

function Panel({ children }: { children: ReactNode }) {
  return <div className="mt-3 border bg-white p-4" style={{ borderColor: LINE }}>{children}</div>;
}

function Dialog({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto px-3 py-5 md:py-10" style={{ background: 'rgba(0,0,0,0.5)' }} role="dialog" aria-modal="true" aria-label={label}>
      <div className="relative mx-auto w-full max-w-[760px] rounded-2xl border bg-white p-5 text-left shadow-2xl md:p-7" style={{ borderColor: LINE, color: 'var(--color-on-surface)' }}>{children}</div>
    </div>
  );
}

function PaymentLinkWindow({ state, onClose, onSent }: {
  state: OrderPaymentLinkState;
  onClose: () => void;
  onSent: (next: OrderPaymentLinkState, notice: Notice) => void;
}) {
  const [email, setEmail] = useState(state.email);
  const [phone, setPhone] = useState(state.phone);
  const [ways, setWays] = useState<PaymentLinkWays>(DEFAULT_LINK_WAYS);
  const [hours, setHours] = useState<number | null>(REMOTE_LINK_HOURS_DEFAULT);
  // Null until typed in, so the wording keeps up with the ways ticked.
  const [typed, setTyped] = useState<string | null>(null);
  const message = typed ?? defaultLinkMessage(state, ways);
  const [busy, setBusy] = useState<'email' | 'text' | null>(null);
  const [error, setError] = useState<Notice>(null);
  const close = useCallback(() => { if (!busy) onClose(); }, [busy, onClose]);

  async function send(via: 'email' | 'text') {
    if (busy) return;
    setBusy(via);
    setError(null);
    try {
      const res = await fetch('/api/admin/payment-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: state.orderId, via, email, phone, ways, hours, message }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; state?: OrderPaymentLinkState | null; emailed?: boolean; emailError?: string | null };
      if (!res.ok || !data.state) { setError({ text: data.error ?? 'That did not work. Reload the page before trying again.', ok: false }); return; }
      const notice: Notice = via === 'text'
        ? await sendText(data.state)
        : data.emailed
          ? null // The box itself says where and when it was emailed.
          : { text: `The link is ready, but the email did not send: ${data.emailError ?? 'unknown reason'} Press Email the link to try again.`, ok: false };
      onSent(data.state, notice);
    } catch {
      setError({ text: 'Could not reach the server. Reload the page to see if the link was made.', ok: false });
    } finally {
      setBusy(null);
    }
  }

  const image = normalizeLegacyLocalImageUrl(state.items[0]?.image ?? null);
  const off = Boolean(busy) || hours == null;
  const emailButton = (gold: boolean) => (
    <button type="button" className={`${gold ? 'gold-button' : 'outline-button'} justify-center text-sm disabled:opacity-50`} disabled={off || !email.trim()} onClick={() => void send('email')}>{busy === 'email' ? 'Sending…' : 'Email the link'}</button>
  );
  const textButton = (gold: boolean) => (
    <button type="button" className={`${gold ? 'gold-button' : 'outline-button'} justify-center text-sm disabled:opacity-50`} disabled={off || !phone.trim()} onClick={() => void send('text')}>{busy === 'text' ? 'Making the link…' : 'Text the link'}</button>
  );
  const cancel = <button type="button" className="min-h-11 px-4 text-sm font-bold uppercase tracking-[0.12em] hover:underline" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }} disabled={Boolean(busy)} onClick={close}>Cancel</button>;
  const way = (key: keyof PaymentLinkWays, title: string, rest = '', help = '') => (
    <label className="flex items-start gap-2.5">
      <input type="checkbox" className="mt-0.5 h-5 w-5 flex-none" checked={ways[key]} disabled={key === 'online'} onChange={(event) => setWays({ ...ways, [key]: event.target.checked })} style={{ accentColor: 'var(--color-primary)' }} />
      <span className="min-w-0"><b className="font-semibold">{title}</b>{rest}{help && <span className="block text-sm" style={MUTED}>{help}</span>}</span>
    </label>
  );

  return (
    <Dialog label="Send a payment link" onClose={close}>
      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}>Order {state.orderNumber}</p>
      <h2 className="mt-1 text-2xl font-bold" style={HEADLINE}>Send a payment link</h2>

      <div className="mt-4 flex items-start gap-3 rounded-xl border p-3 md:items-center" style={{ borderColor: LINE }}>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="h-16 w-16 flex-none rounded-lg object-cover" />
        )}
        <div className="min-w-0 flex-1 leading-snug md:flex md:items-center md:justify-between md:gap-4">
          <div>
            {state.items.map((item, index) => <p key={index} className="text-pretty font-semibold">{item.title}</p>)}
            <p className="mt-0.5 text-sm" style={MUTED}>{amountLine(state)}</p>
          </div>
          <strong className="mt-1 block text-xl md:mt-0">{formatCurrency(state.total)}</strong>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="grid gap-1">
          <span className="form-label">Email</span>
          <input className="form-field" type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="grid gap-1">
          <span className="form-label">Cell</span>
          <input className="form-field" type="tel" autoComplete="off" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
      </div>

      <fieldset className="mt-4 grid gap-2.5">
        <legend className="form-label mb-1">Ways to pay</legend>
        {way('online', 'Pay online', '', 'PayPal, any card, or Apple Pay with a different card')}
        {way('zelle', 'Zelle', ` to ${ZELLE_PAY_TO}`)}
        {way('phone', 'Call to pay by card', `, ${PAY_BY_PHONE}`)}
        {way('check', 'Check')}
      </fieldset>

      <LinkHoursPicker label="Link good for" value={hours} onChange={setHours} />

      <label className="mt-4 grid gap-1">
        <span className="form-label">Message</span>
        <textarea className="form-field" rows={4} maxLength={REMOTE_MESSAGE_MAX} value={message} onChange={(event) => setTyped(event.target.value)} />
      </label>

      <div className="mt-5 border-t pt-4" style={{ borderColor: LINE }}>
        <div className="hidden items-center gap-2 md:flex">{emailButton(true)}{textButton(false)}<span className="flex-1" />{cancel}</div>
        <div className="grid gap-2 md:hidden">{textButton(true)}{emailButton(false)}{cancel}</div>
        <NoticeLine notice={error} />
        <p className="mt-3 text-pretty text-sm" style={MUTED}><b>Text the link</b> opens Messages on your phone with the text written. On a computer it copies the text, ready to paste.</p>
      </div>
    </Dialog>
  );
}

/** The Orders list: the same button in the open row. */
export function PaymentLinkButton({ state, onState, onDone }: {
  state: OrderPaymentLinkState;
  onState: (next: OrderPaymentLinkState | null) => void;
  onDone: (text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const close = useCallback(() => { setOpen(false); setNotice(null); }, []);
  return (
    <>
      <button type="button" className="gold-button w-full justify-center text-sm disabled:opacity-50 md:w-auto" disabled={!state.link && !state.available} title={!state.link ? soldLine(state) ?? undefined : undefined} onClick={() => setOpen(true)}>
        {state.link ? 'Payment link' : 'Send payment link'}
      </button>
      {open && !state.link && <PaymentLinkWindow state={state} onClose={close} onSent={(next, sent) => { setNotice(sent); onState(next); }} />}
      {open && state.link && (
        <Dialog label="Payment link" onClose={close}>
          <LinkControls state={state} notice={notice} onNotice={setNotice} onState={onState} onDone={(text) => { close(); onDone(text); }} />
          <div className="mt-4 border-t pt-4 text-right" style={{ borderColor: LINE }}>
            <button type="button" className="outline-button text-sm" onClick={close}>Close</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
