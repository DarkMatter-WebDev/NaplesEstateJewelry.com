'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  OFFER_DESCRIPTION_CLAMP_CHARS,
  OFFER_FILTERS,
  OFFER_FILTER_LABELS,
  OWNER_NOTE_MAX,
  displayBuyerName,
  formatOfferDeadline,
  isCancelledLink,
  formatWholeDollars,
  offerDeleteBlock,
  offerItemChips,
  offerStatusLabel,
  offerValueLine,
  hoursLeft,
  percentOfListed,
  shippingMethodLabel,
  type OfferFilter,
  type OfferItemDetails,
  type OfferStatus,
} from '@/lib/offers';
import { MEASUREMENT_CHIP_STYLE, NEUTRAL_CHIP_STYLE, getPurityChipStyle } from '@/lib/product-spec-chips';
import type { Product } from '@/types/product';
import { formatCheckoutCurrency } from '@/lib/checkout-pricing';
import { AVAILABILITY_LINK_HOURS_DEFAULT, COUNTER_LINK_HOURS_DEFAULT, formatLinkHours } from '@/lib/link-hours';
import { bankCheck } from '@/lib/bank-check';
import type { PaymentChecks } from '@/lib/payment-review';
import AdminModal from '@/components/admin/AdminModal';
import BankCheckBox, { BankCheckWarning } from '@/components/admin/BankCheckBox';
import LinkHoursPicker from '@/components/admin/LinkHoursPicker';
import { AppIcon } from '@/components/AppIcon';

/**
 * Admin → Offers (site shop "Make an Offer", owner mockups v2 + v3, 2026-10-15).
 * Open offers first, soonest deadline on top. Accept charges the held money at
 * once (paid order, item SOLD); Counter releases the hold and emails a private
 * Buy-now link; Decline releases the hold. Counter and Decline each take an
 * optional message to the buyer (the email then carries Chris's signature
 * block, lib/email-signature.ts), kept on the offer.
 *
 * ONE card, two layouts (mockup v3): a row on a computer, and on a phone a
 * single column in the order the owner decides in — what, how much, how long,
 * who — then the buttons. The layout is CSS grid areas, so the content is the
 * same on both.
 *
 * Delete (owner mockup v4, 2026-10-15): a red trash-can on every FINISHED offer
 * and "Delete all N" on a finished tab, each with a pop-up — the Buy Receipts
 * log's pattern. Open offers and live counters never get one; the server
 * re-checks with the same rule (lib/offers.ts → offerDeleteBlock).
 *
 * Item details (owner mockup 1, 2026-10-18): a small "Item details" button
 * under the item name opens the specs, Listed today · Melt today · Your cost,
 * the "× melt / over your cost" line, the description (clamped, Show all) and
 * "Open item page ↗" (new tab) INSIDE the card — under the name on a phone, a
 * strip across the bottom on a computer. Every card starts closed.
 */

type AdminOffer = {
  id: string;
  /** 'availability' = Check Availability (2026-11-05): no money held; answered with a Buy link or "Not available". */
  kind?: 'offer' | 'availability';
  product_id: string;
  status: OfferStatus;
  amount: number;
  listed_price: number | null;
  shipping_method: string;
  total: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  message: string | null;
  expires_at: string | null;
  counter_amount: number | null;
  counter_note: string | null;
  counter_expires_at: string | null;
  order_id: string | null;
  decided_at: string | null;
  last_error: string | null;
  hold_status: string;
  created_at: string;
  product_title: string;
  product_inventory_number: string | null;
  product_image: string | null;
  product_listed_price: number | null;
  product_available: boolean;
  order_number: string | null;
  product_details: OfferItemDetails | null;
  /** 1 = first offer; 2+ = a counter-back (2026-11-29). Absent before the SQL. */
  round?: number;
  /** The back-and-forth, oldest first; null for a first offer. */
  thread?: { who: 'buyer' | 'owner'; amount: number }[] | null;
  /** On a counter-back: your last counter (the next one must be below it). */
  last_counter?: number | null;
  /** 'counter_cancelled' on a link the owner cancelled (2026-11-29). */
  notified_status?: string | null;
  /** What PayPal reported about the card, and the device (2026-12-27). Absent before the SQL. */
  payment_checks?: PaymentChecks | null;
  device?: string | null;
};

type PanelKind = 'accept' | 'counter' | 'decline' | 'available' | 'unavailable' | 'deadline';
type Panel = { id: string; kind: PanelKind } | null;
type Deleting = { ids: string[]; title: string; first: string | null; body: string; confirm: string } | null;

/** The tab's own word for the bulk button: "Delete all 6 declined". */
const DELETE_NOUN: Partial<Record<OfferFilter, string>> = {
  accepted: 'accepted',
  declined: 'declined',
  expired: 'expired',
  all: 'finished',
};
type Notice = { ok: boolean; text: string; link?: string } | null;

const BORDER = 'var(--color-outline-variant)';

function MessageBox({ id, first, value, onChange }: { id: string; first: string; value: string; onChange: (value: string) => void }) {
  return (
    <>
      <label className="form-label mt-3" htmlFor={id}>Message to {first} (optional)</label>
      <textarea
        id={id}
        className="form-field offer-message-box"
        rows={3}
        maxLength={OWNER_NOTE_MAX}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <p className="mt-1 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
        Goes in the email, with your signature block after the button. Up to {OWNER_NOTE_MAX} characters.
      </p>
    </>
  );
}

const CARET = (
  <svg className="offer-caret" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** The shop card's chip colours: karat-tinted purity, neutral weight/type, brown measurements. */
function chipStyle(tone: 'purity' | 'neutral' | 'measure', details: OfferItemDetails) {
  if (tone === 'purity') return getPurityChipStyle({ category: details.category, purity: details.purity } as Product);
  return tone === 'measure' ? MEASUREMENT_CHIP_STYLE : NEUTRAL_CHIP_STYLE;
}

export default function OffersPanel({ adminBasePath }: { adminBasePath: string }) {
  const [filter, setFilter] = useState<OfferFilter>('open');
  const [offers, setOffers] = useState<AdminOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [setupMessage, setSetupMessage] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [counterAmount, setCounterAmount] = useState('');
  const [note, setNote] = useState('');
  // "Not available → also mark this item Sold" — ticked by default (mockup 1).
  const [markSold, setMarkSold] = useState(true);
  // How long the Buy link works (owner, 2026-11-29): whole hours 1–720; null while a custom entry is unfinished.
  const [linkHours, setLinkHours] = useState<number | null>(COUNTER_LINK_HOURS_DEFAULT);
  // "Change deadline": email the buyer the new time (with a fresh link) — ticked by default.
  const [deadlineNotify, setDeadlineNotify] = useState(true);
  // "Cancel Buy link" inside the deadline panel (owner, 2026-11-29): a confirm step + "email them" (ticked).
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [cancelNotify, setCancelNotify] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [deleting, setDeleting] = useState<Deleting>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  // Which cards have "Item details" open, and which descriptions are shown whole.
  const [openDetails, setOpenDetails] = useState<Set<string>>(() => new Set());
  const [fullDescription, setFullDescription] = useState<Set<string>>(() => new Set());

  function toggleIn(setter: typeof setOpenDetails, id: string) {
    setter((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const load = useCallback(async (which: OfferFilter) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/offers?filter=${which}`);
      const data = await res.json().catch(() => null);
      if (data?.setupNeeded) setSetupMessage(String(data.message ?? 'Run the offers SQL first.'));
      else setSetupMessage(null);
      if (!res.ok) throw new Error(data?.error ?? 'Could not load offers.');
      setOffers(Array.isArray(data?.offers) ? data.offers as AdminOffer[] : []);
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : 'Could not load offers.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const run = async () => { await load(filter); };
    void run();
  }, [filter, load]);

  function openPanel(id: string, kind: PanelKind, hours: number = COUNTER_LINK_HOURS_DEFAULT) {
    setPanel({ id, kind });
    setCounterAmount('');
    setNote('');
    setMarkSold(true);
    setLinkHours(kind === 'available' ? AVAILABILITY_LINK_HOURS_DEFAULT : hours);
    setDeadlineNotify(true);
    setCancelConfirm(false);
    setCancelNotify(true);
  }

  function askDeleteOne(offer: AdminOffer) {
    const name = displayBuyerName(offer.customer_name);
    const decided = offer.decided_at ? ` ${formatOfferDeadline(offer.decided_at).replace(/,.*$/, '').replace(/^\w+ /, '')}` : '';
    const paid = (offer.status === 'accepted' || offer.status === 'counter_bought') && offer.order_id;
    setDeleteError(null);
    setDeleting({
      ids: [offer.id],
      title: 'Delete this offer?',
      first: `${name} · ${offer.kind === 'availability' ? 'Availability check' : formatCheckoutCurrency(offer.amount)} · ${offerStatusLabel(offer.status, offer.kind)}${decided}`,
      body: paid
        ? `It is removed from Offers for good. ${offer.order_number ? `Order ${offer.order_number}` : 'The paid order'} stays under Orders with its payment and receipt — only the offer record goes.`
        : 'It is removed from Offers for good. It cannot be undone, and the buyer is not told — they already got their email.',
      confirm: 'Delete this offer',
    });
  }

  function askDeleteAll(ids: string[], anyPaid: boolean) {
    const noun = DELETE_NOUN[filter] ?? 'finished';
    setDeleteError(null);
    setDeleting({
      ids,
      title: `Delete all ${ids.length} ${noun} offer${ids.length === 1 ? '' : 's'}?`,
      first: filter === 'all'
        ? 'Every finished offer on the All tab — open offers and live counters are skipped.'
        : `Every offer on the ${OFFER_FILTER_LABELS[filter]} tab right now.`,
      body: `They are removed from Offers for good. It cannot be undone; no buyer is told.${anyPaid ? ' Their paid orders stay under Orders.' : ''}`,
      confirm: `Delete all ${ids.length}`,
    });
  }

  async function confirmDelete() {
    if (!deleting || deleteBusy) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      const res = await fetch('/api/admin/offers', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: deleting.ids }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.error ?? 'Could not delete.');
      const skipped = Array.isArray(data.skipped) ? data.skipped.length : 0;
      setNotice({
        ok: true,
        text: `Deleted ${data.deleted} offer${data.deleted === 1 ? '' : 's'}.${skipped ? ` ${skipped} skipped — still open, a live counter, or a PayPal release still going through.` : ''}`,
      });
      setDeleting(null);
      await load(filter);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete.');
    } finally {
      setDeleteBusy(false);
    }
  }

  async function act(offer: AdminOffer, action: 'accept' | 'decline' | 'counter' | 'resend-counter' | 'available' | 'unavailable' | 'deadline' | 'cancel-link') {
    setBusy(true);
    setNotice(null);
    try {
      const sendsHours = action === 'counter' || action === 'available' || action === 'deadline';
      const res = await fetch(`/api/admin/offers/${encodeURIComponent(offer.id)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          amount: counterAmount,
          note,
          markSold: action === 'unavailable' ? markSold : undefined,
          hours: sendsHours ? linkHours : undefined,
          notify: action === 'deadline' ? deadlineNotify : action === 'cancel-link' ? cancelNotify : undefined,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.error ?? 'That did not work.');
      const first = displayBuyerName(offer.customer_name).split(' ')[0];
      if (action === 'accept') {
        setNotice({
          ok: !data.itemConflict,
          text: data.itemConflict
            ? `Charged, but the item had already sold — order ${data.orderNumber} is flagged for a refund. See Orders.`
            : `Accepted — ${first} was charged ${formatCheckoutCurrency(offer.total)}. Order ${data.orderNumber} is paid and the item is SOLD; ${first} gets the receipt.`,
          link: `${adminBasePath}/orders/${data.orderId}`,
        });
      } else if (action === 'decline') {
        setNotice({ ok: true, text: `Declined — ${first}'s hold was released and they were emailed${note.trim() ? ' your message' : ''}.` });
      } else if (action === 'unavailable') {
        setNotice({
          ok: !data.markSoldError,
          text: data.markSoldError
            ? `${first} was emailed that it’s no longer available, but the item could not be marked Sold: ${data.markSoldError}`
            : `${first} was emailed that it’s no longer available${note.trim() ? ' with your message' : ''}.${data.markedSold ? ' The item is marked Sold.' : ''}`,
        });
      } else if (action === 'available') {
        setNotice({
          ok: data.emailed !== false,
          text: data.emailed === false
            ? `The Buy link is saved, but the email did not send. Send ${first} this link yourself:`
            : `Buy link sent — ${first} can buy it at ${formatCheckoutCurrency(data.offer?.counter_amount ?? offer.amount)} until ${formatOfferDeadline(data.offer?.counter_expires_at ?? null)}${note.trim() ? ' (with your message)' : ''}. Nobody else can buy it meanwhile.`,
          link: data.link,
        });
      } else if (action === 'cancel-link') {
        setNotice({
          ok: data.emailed !== false,
          text: data.emailed === false
            ? `${first}'s Buy link is cancelled (it no longer works), but the email did not send — let ${first} know yourself.`
            : `${first}'s Buy link is cancelled — it no longer works${data.emailed ? ` and ${first} was emailed that it's no longer available` : '; nobody was emailed'}. Reopen link on the Expired tab brings it back.`,
        });
      } else if (action === 'deadline') {
        const until = formatOfferDeadline(data.offer?.counter_expires_at ?? null);
        setNotice({
          ok: data.emailed !== false,
          text: data.emailed === false
            ? `The link now works until ${until}, but the email did not send. Send ${first} this link yourself:`
            : data.emailed
              ? `${data.revived ? 'Reopened — ' : ''}${first}'s link now works until ${until}. They were emailed the new time with a fresh link (the old link no longer works).`
              : `${data.revived ? 'Reopened — ' : ''}${first}'s link now works until ${until}. Same link; nobody was emailed.`,
          link: data.link ?? undefined,
        });
      } else {
        const until = formatOfferDeadline(data.offer?.counter_expires_at ?? null);
        setNotice({
          ok: data.emailed !== false,
          text: data.emailed === false
            ? `Counter saved and ${first}'s hold released, but the email did not send. Send them this link yourself:`
            : action === 'resend-counter'
              ? `A fresh Buy-now link was emailed to ${first} (the old one no longer works).`
              : `Counter sent — ${first}'s hold was released and they were emailed a Buy-now link until ${until}${note.trim() ? ' with your message' : ''}.`,
          link: data.link,
        });
      }
      setPanel(null);
      setCounterAmount('');
      setNote('');
      await load(filter);
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : 'That did not work.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {setupMessage && (
        <div className="mb-4 border px-4 py-3 text-sm" style={{ borderColor: 'var(--color-primary-container)', background: '#fffbe8', color: 'var(--color-on-surface)' }}>
          {setupMessage} Until then no item shows Make an Offer.
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Offer filter">
        {OFFER_FILTERS.map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={filter === value}
            onClick={() => { setFilter(value); setPanel(null); }}
            className="border px-3 py-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em]"
            style={filter === value
              ? { background: '#1a1c1c', color: '#fff', borderColor: '#1a1c1c' }
              : { background: '#fff', color: 'var(--color-on-surface)', borderColor: BORDER }}
          >
            {OFFER_FILTER_LABELS[value]}
          </button>
        ))}
      </div>

      {notice && (
        <div
          role="status"
          className="mb-4 border px-4 py-3 text-sm"
          style={{ borderColor: notice.ok ? '#9cc2a8' : 'var(--color-error)', background: notice.ok ? '#f4f8f5' : 'var(--color-error-container)', color: 'var(--color-on-surface)' }}
        >
          {notice.text}
          {notice.link && (
            <>
              {' '}
              {notice.link.startsWith('http') ? (
                <span className="inline-flex flex-wrap items-center gap-2">
                  <code className="break-all text-xs">{notice.link}</code>
                  <button type="button" className="outline-button text-[0.6rem]" onClick={() => { void navigator.clipboard?.writeText(notice.link ?? ''); }}>
                    Copy link
                  </button>
                </span>
              ) : (
                <a href={notice.link} className="font-bold underline" style={{ color: 'var(--color-primary)' }}>Open the order</a>
              )}
            </>
          )}
        </div>
      )}

      {!loading && filter === 'open' && offers.length > 0 && (
        <p className="offer-delete-note mb-3 border bg-white px-3 py-2 text-xs" style={{ borderColor: BORDER, color: 'var(--color-on-surface-variant)' }}>
          Open offers can&apos;t be deleted — PayPal is holding the buyer&apos;s money. <strong>Decline</strong> releases it; then you can delete it from Declined.
        </p>
      )}
      {!loading && filter === 'countered' && offers.length > 0 && (
        <p className="offer-delete-note mb-3 border bg-white px-3 py-2 text-xs" style={{ borderColor: BORDER, color: 'var(--color-on-surface-variant)' }}>
          A counter can be deleted once its Buy-now link expires — it then moves to Expired.
        </p>
      )}
      {!loading && DELETE_NOUN[filter] && (() => {
        const deletable = offers.filter((offer) => !offerDeleteBlock(offer));
        if (deletable.length === 0) return null;
        const noun = DELETE_NOUN[filter];
        return (
          <div className="offer-bulk-bar mb-3 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            <span>
              {deletable.length} {noun} offer{deletable.length === 1 ? '' : 's'}
              {filter === 'all' && deletable.length < offers.length ? ' (open offers and live counters are skipped)' : ''}
            </span>
            <button
              type="button"
              className="outline-button text-xs"
              style={{ color: 'var(--color-error)', borderColor: 'var(--color-error)' }}
              disabled={busy || deleteBusy}
              onClick={() => askDeleteAll(deletable.map((offer) => offer.id), deletable.some((offer) => Boolean(offer.order_id)))}
            >
              <AppIcon name="delete" className="text-[1rem]" aria-hidden="true" />
              {filter === 'all' ? `Delete all ${deletable.length} finished` : `Delete all ${deletable.length}`}
            </button>
          </div>
        );
      })()}

      {loading ? (
        <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>Loading offers…</p>
      ) : offers.length === 0 ? (
        <p className="border bg-white px-4 py-8 text-center text-sm" style={{ borderColor: BORDER, color: 'var(--color-on-surface-variant)' }}>
          {filter === 'open' ? 'No open offers right now.' : `No ${OFFER_FILTER_LABELS[filter].toLowerCase()} offers.`}
        </p>
      ) : (
        <div className="grid gap-3">
          {offers.map((offer) => {
            const listed = offer.product_listed_price ?? offer.listed_price;
            const pct = percentOfListed(offer.amount, listed);
            const open = offer.status === 'open';
            const countered = offer.status === 'countered';
            const left = open ? hoursLeft(offer.expires_at) : countered ? hoursLeft(offer.counter_expires_at) : 0;
            const urgent = open && left < 12;
            const name = displayBuyerName(offer.customer_name);
            const first = name.split(' ')[0];
            const panelOpen = panel?.id === offer.id;
            const detailsOpen = openDetails.has(offer.id);
            const clockTone = open ? (urgent ? 'urgent' : 'open') : countered ? 'countered' : 'closed';
            const availability = offer.kind === 'availability';
            const bank = open && !availability && offer.payment_checks !== undefined ? bankCheck(offer.payment_checks, 'accept') : null;
            return (
              <div key={offer.id} className="offer-card border bg-white" style={{ borderColor: BORDER }} data-panel={panelOpen ? 'open' : 'closed'} data-details={detailsOpen ? 'open' : 'closed'} data-deletable={offerDeleteBlock(offer) ? 'false' : 'true'}>
                <div className="offer-grid">
                  {offer.product_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="offer-thumb" src={offer.product_image} alt="" width={64} height={64} />
                  ) : (
                    <div className="offer-thumb" style={{ background: 'var(--color-surface-container)' }} />
                  )}

                  <div className="offer-title min-w-0">
                    {availability && (
                      <span
                        className="offer-kind-chip"
                        style={countered || offer.status === 'counter_bought'
                          ? { background: '#e8f1e6', color: '#2f5d2a' }
                          : { background: '#f6edcc', color: '#735c00' }}
                      >
                        {countered ? 'Buy link sent' : offer.status === 'counter_bought' ? 'Bought' : 'Availability check'}
                      </span>
                    )}
                    {!availability && (offer.round ?? 1) > 1 && (
                      <span className="offer-kind-chip" style={{ background: '#fffbea', color: '#6b5200', border: '1px solid #e9c349' }}>
                        Counter-offer · round {offer.round}
                      </span>
                    )}
                    <p className="font-bold leading-snug" style={{ color: 'var(--color-on-surface)' }}>{offer.product_title}</p>
                    {offer.thread && offer.thread.length > 0 && (
                      <p className="offer-thread" aria-label="The back-and-forth so far">
                        {offer.thread.map((step, index) => (
                          <span key={`${step.who}-${index}`} className="offer-thread-step-wrap">
                            {index > 0 && <span aria-hidden="true" className="offer-thread-arrow">→</span>}
                            <span className="offer-thread-step" data-who={step.who} data-now={index === offer.thread!.length - 1 ? 'true' : 'false'}>
                              {step.who === 'owner' ? 'You' : first} {formatCheckoutCurrency(step.amount)}
                            </span>
                          </span>
                        ))}
                      </p>
                    )}
                    {offer.product_inventory_number && (
                      <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>#{offer.product_inventory_number}</p>
                    )}
                    {offer.product_details && (
                      <button
                        type="button"
                        className="offer-details-toggle"
                        aria-expanded={detailsOpen}
                        aria-controls={`offer-details-${offer.id}`}
                        onClick={() => toggleIn(setOpenDetails, offer.id)}
                      >
                        {CARET}
                        <span>Item details</span>
                      </button>
                    )}
                  </div>

                  {detailsOpen && offer.product_details && (() => {
                    const details = offer.product_details;
                    const chips = offerItemChips(details);
                    const value = offerValueLine(offer.amount, details.melt, details.cost);
                    const metal = details.category === 'Silver' ? 'silver' : 'gold';
                    const longText = (details.description?.length ?? 0) > OFFER_DESCRIPTION_CLAMP_CHARS;
                    const whole = fullDescription.has(offer.id);
                    return (
                      <div className="offer-details" id={`offer-details-${offer.id}`}>
                        {chips.length > 0 && (
                          <div className="offer-chips">
                            {chips.map((chip) => (
                              <span key={chip.label} className="offer-chip" style={chipStyle(chip.tone, details)}>{chip.label}</span>
                            ))}
                          </div>
                        )}
                        <div className="offer-nums">
                          <div>
                            <span className="offer-num-k">Listed today</span>
                            <span className="offer-num-v">{listed != null ? formatWholeDollars(listed) : '—'}</span>
                            <span className="offer-num-s">{details.multiplier ? `${details.multiplier}× melt` : 'priced by hand'}</span>
                          </div>
                          <div>
                            <span className="offer-num-k">Melt today</span>
                            <span className="offer-num-v">{details.melt != null ? formatWholeDollars(details.melt) : '—'}</span>
                            <span className="offer-num-s">
                              {details.melt != null && details.spotPerOz != null
                                ? `${metal} ${formatWholeDollars(details.spotPerOz)}/oz`
                                : details.grams && details.purity ? 'spot price unavailable' : 'no weight on file'}
                            </span>
                          </div>
                          <div>
                            <span className="offer-num-k">Your cost</span>
                            <span className="offer-num-v">{details.cost != null ? formatWholeDollars(details.cost) : '—'}</span>
                            <span className="offer-num-s">{details.cost != null ? 'admin only' : 'not entered'}</span>
                          </div>
                        </div>
                        {value && (
                          <p className="offer-value-line">
                            This offer is{' '}
                            {value.multiple && <strong>{value.multiple}× melt</strong>}
                            {value.multiple && value.costDelta != null && ' and '}
                            {value.costDelta != null && (
                              <strong data-tone={value.costDelta < 0 ? 'under' : 'over'}>
                                {formatWholeDollars(Math.abs(value.costDelta))} {value.costDelta < 0 ? 'under' : 'over'} your cost
                              </strong>
                            )}
                            .
                          </p>
                        )}
                        {details.description && (
                          <div className="offer-desc-wrap">
                            <p className="offer-desc" data-clamped={longText && !whole ? 'true' : 'false'}>{details.description}</p>
                            {longText && (
                              <button type="button" className="offer-more" onClick={() => toggleIn(setFullDescription, offer.id)}>
                                {whole ? 'Show less' : 'Show all'}
                              </button>
                            )}
                          </div>
                        )}
                        <div className="offer-open-row">
                          <a className="outline-button offer-open-item" href={details.productPath} target="_blank" rel="noopener noreferrer">
                            Open item page ↗
                          </a>
                          <span className="offer-open-note">Opens in a new tab — every photo, the full page.</span>
                        </div>
                      </div>
                    );
                  })()}

                  {availability ? (
                    <div className="offer-money text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                      <div className="offer-money-top">
                        <span className="offer-amount" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-primary)' }}>
                          {formatCheckoutCurrency(offer.counter_amount ?? listed ?? offer.amount)}
                        </span>
                        <span className="offer-pct">{offer.counter_amount != null ? 'Buy link price' : 'listed today'}</span>
                      </div>
                      <p className="offer-sub">No payment held · {offer.status === 'counter_bought' ? 'paid through the Buy link' : 'asked before buying'}</p>
                    </div>
                  ) : (
                  <div className="offer-money text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                    <div className="offer-money-top">
                      <span className="offer-amount" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-primary)' }}>{formatCheckoutCurrency(offer.amount)}</span>
                      {listed != null && pct != null && (
                        <span className="offer-pct"><strong style={{ color: 'var(--color-on-surface)' }}>{pct}%</strong> of {formatCheckoutCurrency(listed)}</span>
                      )}
                    </div>
                    <p className="offer-sub">
                      {shippingMethodLabel(offer.shipping_method)} · {open
                        ? <>PayPal is holding <strong>{formatCheckoutCurrency(offer.total)}</strong></>
                        : offer.status === 'accepted' || offer.status === 'counter_bought'
                          ? <>charged {formatCheckoutCurrency(offer.status === 'counter_bought' ? (offer.counter_amount ?? offer.total) : offer.total)}{offer.status === 'counter_bought' ? ' + shipping/tax' : ''}</>
                          : <>hold released</>}
                    </p>
                  </div>
                  )}

                  <div className="offer-clock text-xs" data-tone={clockTone}>
                    {open ? (
                      <p><span className="offer-clock-label">⏱ {left} h left</span> · answer by {formatOfferDeadline(offer.expires_at)}</p>
                    ) : countered && availability ? (
                      <p><span className="offer-clock-label">Link good for {left} h</span> · until {formatOfferDeadline(offer.counter_expires_at)}</p>
                    ) : countered ? (
                      <p><span className="offer-clock-label">Countered {formatCheckoutCurrency(offer.counter_amount ?? 0)}</span> · link {left} h left, until {formatOfferDeadline(offer.counter_expires_at)}</p>
                    ) : (
                      <>
                        <p>
                          <span className="offer-clock-label">
                            {isCancelledLink(offer) ? 'Link cancelled' : offerStatusLabel(offer.status, offer.kind)}
                            {offer.status === 'counter_bought' && offer.counter_amount ? ` · ${formatCheckoutCurrency(offer.counter_amount)}` : ''}
                          </span>
                          {offer.decided_at && <> · {formatOfferDeadline(offer.decided_at)}</>}
                        </p>
                        {offer.order_id && (
                          <p><a href={`${adminBasePath}/orders/${offer.order_id}`} className="font-bold underline" style={{ color: 'var(--color-primary)' }}>{offer.order_number ?? 'Open the order'}</a></p>
                        )}
                        {offer.status === 'failed' && offer.last_error && <p style={{ color: 'var(--color-error)' }}>{offer.last_error}</p>}
                        {offer.hold_status === 'release_failed' && <p style={{ color: 'var(--color-error)' }}>PayPal has not released the hold yet — retried every 15 minutes.</p>}
                      </>
                    )}
                  </div>

                  <div className="offer-buyer text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                    <span className="offer-buyer-name">{name}</span>
                    <span className="offer-sep"> · </span>
                    {offer.customer_phone ? (
                      <>
                        <a href={`tel:${offer.customer_phone}`} className="underline" style={{ whiteSpace: 'nowrap' }}>{offer.customer_phone}</a>
                        <span className="offer-sep"> · </span>
                      </>
                    ) : null}
                    <a href={`mailto:${offer.customer_email}`} className="underline offer-email">{offer.customer_email}</a>
                    {offer.message && <p className="offer-quote">&ldquo;{offer.message}&rdquo;</p>}
                    {offer.counter_note && (offer.status !== 'open') && (
                      <p className="offer-quote offer-your-note"><strong>Your message:</strong> {offer.counter_note}</p>
                    )}
                  </div>

                  {bank && (
                    <div className="offer-bank"><BankCheckBox check={bank} note={offer.device ? `Paid on ${offer.device}` : null} /></div>
                  )}

                  {(open || countered || (offer.status === 'counter_expired' && offer.product_available)) && (
                    <div className="offer-actions">
                      {open && availability && (
                        <>
                          <button type="button" className="gold-button offer-accept" disabled={busy} onClick={() => openPanel(offer.id, 'available')}>
                            Available — send Buy link
                          </button>
                          <button type="button" className="outline-button" disabled={busy} onClick={() => openPanel(offer.id, 'unavailable')}>Not available</button>
                        </>
                      )}
                      {open && !availability && (
                        <>
                          <button type="button" className="gold-button offer-accept" disabled={busy} onClick={() => openPanel(offer.id, 'accept')}>
                            Accept &amp; charge<span className="offer-phone-only">&nbsp;{formatCheckoutCurrency(offer.total)}</span>
                          </button>
                          <button type="button" className="outline-button" disabled={busy} onClick={() => openPanel(offer.id, 'counter')}>Counter</button>
                          <button type="button" className="outline-button" disabled={busy} onClick={() => openPanel(offer.id, 'decline')}>Decline</button>
                        </>
                      )}
                      {countered && left > 0 && (
                        <button type="button" className="outline-button offer-accept" disabled={busy} onClick={() => void act(offer, 'resend-counter')}>Send the link again</button>
                      )}
                      {(countered || offer.status === 'counter_expired') && offer.product_available && (
                        <button
                          type="button"
                          className="outline-button"
                          disabled={busy}
                          onClick={() => openPanel(offer.id, 'deadline', availability ? AVAILABILITY_LINK_HOURS_DEFAULT : COUNTER_LINK_HOURS_DEFAULT)}
                        >
                          {countered && left > 0 ? 'Change deadline' : 'Reopen link'}
                        </button>
                      )}
                    </div>
                  )}

                  {/* A trash-can on a finished offer only (mockup v4) — the same
                      red outline + icon as the Buy Receipts log. */}
                  {!offerDeleteBlock(offer) && (
                    <button
                      type="button"
                      className="outline-button offer-trash"
                      style={{ color: 'var(--color-error)', borderColor: 'var(--color-error)' }}
                      disabled={busy || deleteBusy}
                      aria-label={`Delete the offer from ${name}`}
                      title="Delete"
                      onClick={() => askDeleteOne(offer)}
                    >
                      <AppIcon name="delete" className="text-[1rem]" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {panelOpen && panel.kind === 'available' && (
                  <div className="offer-panel" style={{ borderColor: '#9cc2a8', background: '#f4f8f5' }}>
                    <strong>Send {first} a Buy link?</strong>{' '}
                    {first} gets an email with a private <strong>Buy now</strong> button at today&apos;s price
                    {listed != null ? <> (<strong>{formatCheckoutCurrency(listed)}</strong>)</> : null}, good for <strong>{linkHours != null ? formatLinkHours(linkHours) : '…'}</strong>. Nobody else can buy the piece until the link ends; {first} picks pickup or shipping and pays the normal way.
                    {!offer.product_available && <p className="mt-1" style={{ color: 'var(--color-error)' }}>This item is no longer marked available — mark it Available first.</p>}
                    <MessageBox id={`available-note-${offer.id}`} first={first} value={note} onChange={setNote} />
                    <LinkHoursPicker value={linkHours} onChange={setLinkHours} help={`the piece is held for ${first} until then`} />
                    <div className="offer-panel-buttons">
                      <button type="button" className="gold-button" disabled={busy || linkHours == null} onClick={() => void act(offer, 'available')}>{busy ? 'Sending…' : 'Yes, send the Buy link'}</button>
                      <button type="button" className="outline-button" disabled={busy} onClick={() => setPanel(null)}>Cancel</button>
                    </div>
                  </div>
                )}

                {panelOpen && panel.kind === 'unavailable' && (
                  <div className="offer-panel" style={{ borderColor: BORDER, background: '#fafaf8' }}>
                    <strong>Tell {first} it&apos;s no longer available?</strong> {first} gets a polite &ldquo;sorry, that piece has sold&rdquo; email.
                    <MessageBox id={`unavailable-note-${offer.id}`} first={first} value={note} onChange={setNote} />
                    <label className="mt-3 flex items-start gap-2 text-sm" style={{ color: 'var(--color-on-surface)' }}>
                      <input
                        type="checkbox"
                        checked={markSold}
                        onChange={(event) => setMarkSold(event.target.checked)}
                        style={{ accentColor: 'var(--color-primary)', marginTop: '0.2rem' }}
                      />
                      <span>Also mark this item <strong>Sold</strong> so it comes off the shop</span>
                    </label>
                    <div className="offer-panel-buttons">
                      <button type="button" className="gold-button" disabled={busy} onClick={() => void act(offer, 'unavailable')}>{busy ? 'Sending…' : 'Yes, send it'}</button>
                      <button type="button" className="outline-button" disabled={busy} onClick={() => setPanel(null)}>Cancel</button>
                    </div>
                  </div>
                )}

                {panelOpen && panel.kind === 'accept' && (
                  <div className="offer-panel" style={{ borderColor: '#e9c349', background: '#fffbea' }}>
                    <strong>Accept {formatCheckoutCurrency(offer.amount)} from {name}?</strong>{' '}
                    PayPal charges <strong>{formatCheckoutCurrency(offer.total)}</strong> now. The item is marked <strong>SOLD</strong>, a paid order is created and {first} gets the receipt. Any other open offer on this item is declined and released.
                    {!offer.product_available && <p className="mt-1" style={{ color: 'var(--color-error)' }}>This item is no longer marked available — accepting will close the offer instead.</p>}
                    {bank && <BankCheckWarning check={bank} />}
                    <div className="offer-panel-buttons">
                      <button type="button" className="gold-button" disabled={busy} onClick={() => void act(offer, 'accept')}>
                        {busy ? 'Charging…' : `Yes, accept and charge ${formatCheckoutCurrency(offer.total)}`}
                      </button>
                      <button type="button" className="outline-button" disabled={busy} onClick={() => setPanel(null)}>Cancel</button>
                    </div>
                  </div>
                )}

                {panelOpen && panel.kind === 'counter' && (
                  <div className="offer-panel" style={{ borderColor: '#9cc2a8', background: '#f4f8f5' }}>
                    <strong>Counter {first}&apos;s {formatCheckoutCurrency(offer.amount)}</strong>
                    <label className="form-label mt-3" htmlFor={`counter-amount-${offer.id}`}>Your price</label>
                    <span className="relative block" style={{ maxWidth: 220 }}>
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold" style={{ color: 'var(--color-primary)' }}>$</span>
                      <input
                        id={`counter-amount-${offer.id}`}
                        className="form-field"
                        inputMode="decimal"
                        aria-label="Counter-offer amount"
                        style={{ paddingLeft: '1.6rem' }}
                        value={counterAmount}
                        onChange={(event) => setCounterAmount(event.target.value)}
                      />
                    </span>
                    {offer.last_counter != null && offer.last_counter > offer.amount ? (
                      <p className="mt-1 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                        Between {formatCheckoutCurrency(offer.amount)} and your last counter of {formatCheckoutCurrency(listed != null ? Math.min(listed, offer.last_counter) : offer.last_counter)}.
                      </p>
                    ) : listed != null && (
                      <p className="mt-1 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>Between {formatCheckoutCurrency(offer.amount)} and today&apos;s {formatCheckoutCurrency(listed)}.</p>
                    )}
                    <MessageBox id={`counter-note-${offer.id}`} first={first} value={note} onChange={setNote} />
                    <LinkHoursPicker value={linkHours} onChange={setLinkHours} help={`shown to ${first} in the email`} />
                    <p className="mt-2">
                      Sending this <strong>releases {first}&apos;s {formatCheckoutCurrency(offer.total)} hold</strong> and emails a private link: <strong>Buy now</strong> at your price until the time above — or send you a counter-offer back (any amount above their {formatCheckoutCurrency(offer.amount)}; up to 3 times). {first} pays the normal way and the sale completes by itself. Until someone pays, the item stays for sale to everyone.
                    </p>
                    <div className="offer-panel-buttons">
                      <button type="button" className="gold-button" disabled={busy || !counterAmount.trim() || linkHours == null} onClick={() => void act(offer, 'counter')}>
                        {busy ? 'Sending…' : 'Send counter-offer'}
                      </button>
                      <button type="button" className="outline-button" disabled={busy} onClick={() => setPanel(null)}>Cancel</button>
                    </div>
                  </div>
                )}

                {panelOpen && panel.kind === 'deadline' && (
                  <div className="offer-panel" style={{ borderColor: '#e9c349', background: '#fffbea' }}>
                    <strong>{countered && left > 0 ? `Change when ${first}'s Buy link ends` : `Reopen ${first}'s Buy link`}</strong>
                    <p className="mt-1 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                      {countered && left > 0
                        ? `Now ends ${formatOfferDeadline(offer.counter_expires_at)}.`
                        : `It ran out ${formatOfferDeadline(offer.counter_expires_at)}.`}
                      {' '}Price {formatCheckoutCurrency(offer.counter_amount ?? 0)}{availability ? ' — nobody else can buy the piece while it is open.' : '.'}
                    </p>
                    <LinkHoursPicker label="New deadline — from now" value={linkHours} onChange={setLinkHours} />
                    <label className="mt-3 flex items-start gap-2 text-sm" style={{ color: 'var(--color-on-surface)' }}>
                      <input
                        type="checkbox"
                        checked={deadlineNotify}
                        onChange={(event) => setDeadlineNotify(event.target.checked)}
                        style={{ accentColor: 'var(--color-primary)', marginTop: '0.2rem' }}
                      />
                      <span>
                        Email {first} the new deadline{' '}
                        <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                          (with a fresh link — the old one stops. Untick to keep the same link and send nothing.)
                        </span>
                      </span>
                    </label>
                    <div className="offer-panel-buttons">
                      <button type="button" className="gold-button" disabled={busy || linkHours == null} onClick={() => void act(offer, 'deadline')}>
                        {busy ? 'Saving…' : countered && left > 0 ? 'Save new deadline' : 'Reopen the link'}
                      </button>
                      <button type="button" className="outline-button" disabled={busy} onClick={() => setPanel(null)}>Close</button>
                    </div>
                    {countered && (
                      <div className="offer-cancel-link">
                        <strong>{availability ? 'Cancel this Buy link' : 'Cancel this counter-offer'}</strong>
                        <p className="mt-1 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                          The link stops working at once. Nothing is charged or held, so nothing to refund. Changed your mind? Reopen link on the Expired tab brings it back.
                        </p>
                        <label className="mt-2 flex items-start gap-2 text-sm" style={{ color: 'var(--color-on-surface)' }}>
                          <input
                            type="checkbox"
                            checked={cancelNotify}
                            onChange={(event) => setCancelNotify(event.target.checked)}
                            style={{ accentColor: 'var(--color-primary)', marginTop: '0.2rem' }}
                          />
                          <span>
                            Email {first} that it&apos;s no longer available{' '}
                            <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>(&ldquo;…its link has been closed. You have not been charged.&rdquo;)</span>
                          </span>
                        </label>
                        <div className="offer-panel-buttons">
                          {cancelConfirm ? (
                            <>
                              <button
                                type="button"
                                className="gold-button"
                                style={{ background: '#a32d2d', boxShadow: 'none' }}
                                disabled={busy}
                                onClick={() => void act(offer, 'cancel-link')}
                              >
                                {busy ? 'Cancelling…' : `Yes, cancel ${first}'s link${cancelNotify ? ' and email them' : ''}`}
                              </button>
                              <button type="button" className="outline-button" disabled={busy} onClick={() => setCancelConfirm(false)}>Keep the link</button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="outline-button"
                              style={{ color: 'var(--color-error)', borderColor: 'var(--color-error)' }}
                              disabled={busy}
                              onClick={() => setCancelConfirm(true)}
                            >
                              Cancel Buy link
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {panelOpen && panel.kind === 'decline' && (
                  <div className="offer-panel" style={{ borderColor: BORDER, background: '#fafaf8' }}>
                    <strong>Decline {first}&apos;s {formatCheckoutCurrency(offer.amount)}?</strong> The {formatCheckoutCurrency(offer.total)} hold is released and {first} gets a polite email.
                    <MessageBox id={`decline-note-${offer.id}`} first={first} value={note} onChange={setNote} />
                    <div className="offer-panel-buttons">
                      <button type="button" className="gold-button" disabled={busy} onClick={() => void act(offer, 'decline')}>{busy ? 'Declining…' : 'Yes, decline and send'}</button>
                      <button type="button" className="outline-button" disabled={busy} onClick={() => setPanel(null)}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {deleting && (
        <AdminModal title={deleting.title} onClose={() => { if (!deleteBusy) setDeleting(null); }}>
          <div className="grid gap-3">
            {deleting.first && <p className="text-sm font-semibold">{deleting.first}</p>}
            <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>{deleting.body}</p>
            {deleteError && <p role="alert" className="text-sm" style={{ color: 'var(--color-error)' }}>{deleteError}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className="outline-button text-xs" disabled={deleteBusy} onClick={() => setDeleting(null)}>
                {deleting.ids.length === 1 ? 'Keep it' : 'Keep them'}
              </button>
              <button
                type="button"
                className="gold-button text-xs offer-delete-confirm"
                style={{ background: 'var(--color-error)', boxShadow: 'none' }}
                disabled={deleteBusy}
                onClick={() => void confirmDelete()}
              >
                {deleteBusy ? 'Deleting…' : deleting.confirm}
              </button>
            </div>
          </div>
        </AdminModal>
      )}

      <p className="mt-4 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
        An accepted offer opens its new order under Orders. If PayPal ever refuses the charge, the offer reads &ldquo;Payment failed&rdquo; and nothing is marked sold.
      </p>

      <style jsx>{`
        /* Computer: one row — photo · title over buyer · money · clock · buttons. */
        .offer-card {
          padding: 1rem;
        }
        .offer-grid {
          display: grid;
          grid-template-columns: 64px minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 1fr) auto;
          grid-template-areas:
            'thumb title money clock actions'
            'thumb buyer money clock actions'
            'details details details details details'
            'bank bank bank bank bank';
          column-gap: 1rem;
          row-gap: 0.25rem;
          align-items: center;
        }
        .offer-thumb { grid-area: thumb; width: 64px; height: 64px; object-fit: cover; align-self: start; }
        .offer-title { grid-area: title; align-self: end; }
        .offer-buyer { grid-area: buyer; align-self: start; min-width: 0; }
        .offer-money { grid-area: money; }
        .offer-clock { grid-area: clock; }
        .offer-bank { grid-area: bank; margin-top: 0.6rem; }
        .offer-actions { grid-area: actions; display: grid; gap: 0.4rem; min-width: 150px; }
        .offer-card { position: relative; }
        .offer-trash { grid-area: actions; justify-self: end; padding-left: 0.7rem; padding-right: 0.7rem; }
        .offer-amount { font-size: 1.5rem; font-weight: 700; white-space: nowrap; line-height: 1.15; }
        .offer-money-top { display: flex; flex-direction: column; }
        .offer-pct { white-space: nowrap; }
        .offer-sub { margin-top: 0.1rem; }
        .offer-kind-chip {
          display: inline-flex; margin-bottom: 0.3rem; padding: 0.15rem 0.5rem; border-radius: 999px;
          font-size: 0.6rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap;
        }
        .offer-clock-label { font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; }
        .offer-clock[data-tone='open'] .offer-clock-label { color: #8a6a00; }
        .offer-clock[data-tone='urgent'] .offer-clock-label { color: var(--color-error); }
        .offer-clock[data-tone='countered'] .offer-clock-label { color: #16653c; }
        .offer-clock[data-tone='closed'] .offer-clock-label { color: var(--color-on-surface-variant); }
        .offer-buyer-name { color: var(--color-on-surface); }
        .offer-email { overflow-wrap: anywhere; }
        .offer-quote { margin-top: 0.35rem; font-style: italic; }
        .offer-your-note { font-style: normal; }
        .offer-phone-only { display: none; }
        .offer-panel { margin-top: 0.75rem; border: 1px solid; padding: 0.75rem 1rem; font-size: 0.875rem; }
        .offer-cancel-link { margin-top: 0.9rem; padding-top: 0.75rem; border-top: 1px dashed #e0c98a; }
        .offer-thread { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.35rem; margin-top: 0.3rem; font-size: 0.72rem; color: var(--color-on-surface-variant); }
        .offer-thread-step-wrap { display: inline-flex; align-items: center; gap: 0.35rem; }
        .offer-thread-step { border: 1px solid var(--color-outline-variant); border-radius: 999px; padding: 0.05rem 0.5rem; background: #fff; white-space: nowrap; }
        .offer-thread-step[data-who='owner'] { border-color: #9cc2a8; background: #f4f8f5; }
        .offer-thread-step[data-now='true'] { border-color: #e9c349; background: #fffbea; font-weight: 700; color: var(--color-on-surface); }
        .offer-panel-buttons { margin-top: 0.75rem; display: flex; flex-wrap: wrap; gap: 0.5rem; }
        .offer-panel :global(.offer-message-box) { width: 100%; min-height: 5rem; resize: vertical; }

        /* Item details (mockup 1, 2026-10-18): a strip across the card's foot. */
        .offer-details-toggle {
          display: inline-flex; align-items: center; gap: 0.3rem; margin-top: 0.35rem;
          padding: 0.3rem 0.55rem 0.3rem 0.4rem; border-radius: 999px; cursor: pointer;
          border: 1px solid color-mix(in srgb, var(--color-primary) 35%, transparent);
          background: #fffdf6; color: var(--color-primary);
          font-family: var(--font-label); font-size: 0.62rem; font-weight: 700; line-height: 1;
          letter-spacing: 0.14em; text-transform: uppercase;
        }
        .offer-details-toggle:hover,
        .offer-details-toggle[aria-expanded='true'] { background: #fff7dd; border-color: #ecd58a; }
        .offer-details-toggle :global(.offer-caret) { transition: transform 0.15s; }
        .offer-details-toggle[aria-expanded='true'] :global(.offer-caret) { transform: rotate(90deg); }
        .offer-details { grid-area: details; margin-top: 0.75rem; background: #fbfaf6; border: 1px solid #ece6d6; padding: 0.85rem 1rem; }
        .offer-chips { display: flex; flex-wrap: wrap; gap: 0.3rem; font-family: var(--font-label); font-size: 0.68rem; font-weight: 700; line-height: 1; }
        .offer-chip { display: inline-flex; align-items: center; white-space: nowrap; border: 1px solid; border-radius: 999px; padding: 0.3rem 0.55rem; }
        .offer-nums { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.5rem; margin-top: 0.75rem; max-width: 640px; }
        .offer-nums > div { background: #fff; border: 1px solid #ece6d6; padding: 0.5rem 0.65rem; display: flex; flex-direction: column; gap: 0.15rem; min-width: 0; }
        .offer-num-k { font-family: var(--font-label); font-size: 0.58rem; font-weight: 700; line-height: 1.2; letter-spacing: 0.14em; text-transform: uppercase; color: var(--color-primary); }
        .offer-num-v { font-family: var(--font-headline); font-size: 1.1rem; font-weight: 700; color: var(--color-on-surface); white-space: nowrap; }
        .offer-num-s { font-size: 0.7rem; color: var(--color-on-surface-variant); }
        .offer-value-line { margin-top: 0.55rem; font-size: 0.8rem; color: var(--color-on-surface-variant); }
        .offer-value-line strong { color: #16653c; }
        .offer-value-line strong[data-tone='under'] { color: var(--color-error); }
        .offer-desc-wrap { margin-top: 0.7rem; border-top: 1px solid #ece6d6; padding-top: 0.65rem; }
        .offer-desc { font-size: 0.82rem; line-height: 1.55; color: var(--color-on-surface); white-space: pre-line; }
        .offer-desc[data-clamped='true'] { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
        .offer-more {
          margin-top: 0.3rem; font-family: var(--font-label); font-size: 0.62rem; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--color-primary); text-decoration: underline; text-underline-offset: 3px;
        }
        .offer-open-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; margin-top: 0.8rem; }
        .offer-open-row :global(.offer-open-item) { padding: 0.5rem 1.1rem; }
        .offer-open-note { font-size: 0.72rem; color: var(--color-on-surface-variant); }

        /* Phone (mockup v3): one column — what, how much, how long, who — then
           the buttons. The amount gets the full width, so it never wraps. */
        @media (max-width: 860px) {
          .offer-card { padding: 0; }
          .offer-grid {
            grid-template-columns: 56px minmax(0, 1fr);
            grid-template-areas:
              'thumb title'
              'details details'
              'money money'
              'clock clock'
              'buyer buyer'
              'bank bank'
              'actions actions';
            column-gap: 0.75rem;
            row-gap: 0;
            align-items: start;
          }
          .offer-thumb { width: 56px; height: 56px; margin: 0.875rem 0 0 0.875rem; }
          .offer-title { align-self: start; padding: 0.875rem 0.875rem 0.75rem 0; font-size: 0.95rem; }
          .offer-money { padding: 0 0.875rem 0.75rem; font-size: 0.8rem; }
          .offer-money-top { flex-direction: row; align-items: baseline; justify-content: space-between; gap: 0.75rem; }
          .offer-amount { font-size: 1.9rem; }
          .offer-pct { text-align: right; }
          .offer-sub { margin-top: 0.25rem; }
          .offer-clock {
            margin: 0 0.875rem 0.75rem;
            padding: 0.5rem 0.7rem;
            border: 1px solid #e3e0d8;
            background: #f3f3f1;
            font-size: 0.8rem;
          }
          .offer-clock[data-tone='open'] { background: #fff7dd; border-color: #ecd58a; }
          .offer-clock[data-tone='urgent'] { background: #fdeceb; border-color: #f2b8b5; }
          .offer-clock[data-tone='countered'] { background: #f4f8f5; border-color: #9cc2a8; }
          .offer-buyer { border-top: 1px solid #eee; padding: 0.75rem 0.875rem; font-size: 0.85rem; }
          .offer-buyer-name { display: block; font-weight: 800; }
          .offer-buyer a { display: block; margin-top: 0.2rem; color: var(--color-primary); }
          .offer-sep { display: none; }
          .offer-quote {
            margin-top: 0.6rem;
            padding: 0.5rem 0.65rem;
            background: #f6f4ee;
            border-left: 3px solid #d8c78f;
          }
          .offer-bank { margin: 0 0.875rem 0.75rem; }
          .offer-actions {
            border-top: 1px solid #eee;
            padding: 0.75rem 0.875rem 0.875rem;
            grid-template-columns: 1fr 1fr;
            gap: 0.5rem;
            min-width: 0;
          }
          .offer-actions :global(.offer-accept) { grid-column: 1 / -1; }
          .offer-phone-only { display: inline; }
          /* An open message box takes the buttons' place, as drawn. */
          .offer-card[data-panel='open'] .offer-actions { display: none; }
          .offer-panel { margin: 0 0.875rem 0.875rem; padding: 0.75rem; }
          /* Item details open right under the item name, above the amount. */
          .offer-details-toggle { padding: 0.45rem 0.7rem 0.45rem 0.5rem; font-size: 0.64rem; margin-top: 0.45rem; }
          .offer-details { margin: 0 0.875rem 0.75rem; padding: 0.75rem; }
          .offer-nums { gap: 0.35rem; max-width: none; }
          .offer-nums > div { padding: 0.45rem 0.5rem; }
          .offer-num-k { letter-spacing: 0.08em; font-size: 0.55rem; white-space: nowrap; }
          .offer-num-v { font-size: 0.98rem; }
          .offer-num-s { font-size: 0.64rem; }
          .offer-desc { font-size: 0.84rem; }
          .offer-desc[data-clamped='true'] { -webkit-line-clamp: 5; }
          .offer-open-row { display: grid; gap: 0.35rem; }
          .offer-open-row :global(.offer-open-item) { width: 100%; }
          .offer-panel-buttons { display: grid; }
          /* The trash-can sits in the card's top-right corner (mockup v4). */
          .offer-trash { position: absolute; top: 0.75rem; right: 0.75rem; width: 2.2rem; height: 2.2rem; padding: 0; }
          .offer-card[data-deletable='true'] .offer-title { padding-right: 3.25rem; }
        }
      `}</style>
    </div>
  );
}
