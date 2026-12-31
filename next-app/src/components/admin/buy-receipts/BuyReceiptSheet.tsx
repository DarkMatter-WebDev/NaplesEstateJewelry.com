'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  BUSINESS_ATTESTATION,
  BUSINESS_KINDS,
  BUSINESS_KIND_UNSET,
  BUSINESS_NAME_MAX,
  BUSINESS_NUMBER_MAX,
  businessContact,
  businessKind,
  hasSellerIdDetails,
  isExemptBusiness,
} from '@/lib/buy-receipt-business';
import { BUSINESS_NAME, cityLine, streetLine } from '@/lib/business-location';
import {
  BUY_RECEIPT_ATTESTATION_ES,
  BUY_RECEIPT_PAPER_WORDS,
  idTypeLabel,
  type BuyReceiptLanguage,
  type BuyReceiptPaperWords,
} from '@/lib/buy-receipt-language';
import {
  BUY_ITEM_METALS,
  BUY_ITEM_TYPES,
  SELLER_COUNTRIES,
  SELLER_APT_MAX,
  SELLER_EMPLOYER_MAX,
  SELLER_MARKS_MAX,
  SELLER_WORK_PHONE_MAX,
  SELLER_EYES,
  SELLER_GENDERS,
  SELLER_HAIR,
  SELLER_HEIGHT_MAX_IN,
  SELLER_HEIGHT_MIN_IN,
  SELLER_RACES,
  US_STATE_CODES,
  formatHeightInches,
  itemDetailLine,
  type CodeChoice,
} from '@/lib/buy-receipt-details';
import { BUSINESS_EMAIL, BUSINESS_PHONE } from '@/lib/order-email-branding';
import { signatureFont } from '@/lib/signature-font';
import {
  BUY_RECEIPT_ATTESTATION,
  BUY_RECEIPT_ID_TYPES,
  BUY_RECEIPT_MAX_ITEMS,
  BUY_RECEIPT_MAX_PAYMENTS,
  BUY_RECEIPT_NOTES_MAX,
  BUY_RECEIPT_PAYMENT_LABELS,
  BUY_RECEIPT_PAYMENT_METHODS,
  BUY_RECEIPT_SIGNER_NAME,
  SELLER_ID_NUMBER_MAX,
  blankDraftItem,
  buyReceiptLanguage,
  buyReceiptShowsQty,
  draftTotal,
  formatDob,
  easternDayKey,
  formatReceiptDate,
  formatReceiptDateTime,
  paymentsBalance,
  paymentsLine,
  streetWithApt,
  type BuyReceiptDraft,
  type BuyReceiptDraftItem,
  type BuyReceiptDraftPayment,
  type BuyReceiptRow,
} from '@/lib/buy-receipts';
import type { SellerFillKey } from '@/lib/customer-fill';
import { formatCurrency } from '@/types/sales';
import { BUY_RECEIPT_SHEET_CSS } from './buy-receipt-sheet-css';
import AddressAutocompleteInput from '@/components/checkout/AddressAutocompleteInput';

/**
 * THE buy-receipt paper (owner mockups 2026-09-29/30).
 *
 * One layout, two modes, so what the owner fills in is what prints:
 * - `edit`: the same paper with underlined fields (the laptop form);
 * - `print`: the same paper as text (the log, "Print here", the Print Station).
 * The form's Seller section (mockup 2, 2026-12-04) holds more than the paper
 * prints: the name in three boxes (the paper prints one "First Middle Last"
 * line), the full ID number (the paper prints its last 4) and the details the
 * sheriff's FinderPawn ticket asks for (◇, never printed). The printed paper
 * keeps Name 5 / Phone 3 / Email 4.
 *
 * What each copy prints (owner, 2026-12-04):
 * - shop copy: name, phone, email, address, ID type, ID last 4, date of birth,
 *   and each item's description with a detail line (type · metal · karat · weight);
 * - seller's copy (and its email): name, phone, email, address, and each item's
 *   description only.
 *
 * From a business (owner, 2026-12-31): business name, contact, phone, email and
 * address on both; the dealer or resale certificate number on the shop copy.
 *
 * Two printed variants (owner, 2026-09-30):
 * - `shop` — the copy kept on file: blank signature lines, signed by hand by
 *   both; may carry the seller's ID photo (`showIdPhoto`);
 * - `seller` — the copy handed over: the owner's signature printed in cursive
 *   on the "Received by" line, no seller line, never the ID photo.
 *
 * (The seller's view for "Customer input mode", 2026-10-03, was removed on
 * 2026-11-25 — owner: "I don't use it anymore now that the form gets filled
 * from the ID". `CHANGELOG.md` 2026-11-25 says how to bring it back.)
 */

type EditProps = {
  mode: 'edit';
  draft: BuyReceiptDraft;
  onChange: (draft: BuyReceiptDraft) => void;
  /** `BUY-00042`, or null while the receipt has not been saved yet. */
  receiptNumber: string | null;
  dateIso: string;
  /** "Change" beside the date (owner, 2026-12-31), for a receipt from before this system. Screen only; absent = the date is fixed. */
  datePick?: ReceiptDatePick;
  /** "Previous customer" (2026-12-12): the search line under the Seller title. Screen only, never printed. */
  pickerSlot?: ReactNode;
  /** The seller boxes a "Previous customer" pick filled: drawn gold-tinted (`is-filled`). */
  filled?: ReadonlySet<SellerFillKey>;
  /** The "Seller ID photo" strip: a screen-only control, never printed. */
  idPhotoSlot?: ReactNode;
  /** The "Seller thumbprint" strip under it (owner, 2026-10-06): a screen-only control too. */
  thumbprintSlot?: ReactNode;
  /** An ID photo or thumbprint is attached (or will be on save): its strip then shows on a business receipt too. */
  hasIdPictures?: boolean;
  /** "Send via email" (owner, 2026-09-30): a screen-only box under the email field. */
  emailCopy?: boolean;
  onEmailCopyChange?: (checked: boolean) => void;
  /** "Mailing list" (owner, 2026-10-03): a second screen-only box beside it; the email joins the list when the receipt is saved. */
  mailingList?: boolean;
  onMailingListChange?: (checked: boolean) => void;
  /**
   * The Trade-in sale screen (owner, 2026-11-21): "Paid by" starts with a
   * locked line — the credit put toward the sale, worked out from both halves
   * (null until the purchase is priced). The form's own payment rows then only
   * pay the seller the rest (`payout`), and are hidden when nothing is left.
   */
  trade?: { credit: number | null; payout: number | null };
  /**
   * A saved receipt opened from the Log (owner, 2026-12-20, mockup 1 "Build it"): the same form, every
   * box filled in, none of them editable (a disabled fieldset) and no add/remove buttons. Edit unlocks it.
   */
  locked?: boolean;
};

/** `value`: the day picked by hand, '' while it is being typed, null while the date is left alone. */
export type ReceiptDatePick = { value: string | null; onChange: (value: string | null) => void };

type PrintProps = {
  mode: 'print';
  receipt: BuyReceiptRow;
  /** `shop` (default) keeps the blank lines; `seller` prints the owner's signature. */
  variant?: 'shop' | 'seller';
  idPhotoUrl?: string | null;
  showIdPhoto?: boolean;
  /** The seller's thumbprint (owner, 2026-10-06): drawn under the signatures of a SHOP copy, beside the ID photo when that copy carries one; never on the seller's. */
  thumbprintUrl?: string | null;
};

export type BuyReceiptSheetProps = EditProps | PrintProps;

function AutoGrowTextarea({
  value,
  onChange,
  maxLength,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  // One line tall until the owner types more (keeps the receipt on one page).
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(30, el.scrollHeight)}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      className="sheet-input"
      value={value}
      maxLength={maxLength}
      aria-label={ariaLabel}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

const EN = BUY_RECEIPT_PAPER_WORDS.en;

function Header({
  receiptNumber,
  dateIso,
  datePick,
  copyTag,
  words = EN,
  language = 'en',
}: {
  receiptNumber: string | null;
  dateIso: string;
  datePick?: ReceiptDatePick;
  copyTag?: string;
  /** A Spanish seller's copy (2026-11-19); everything else is English. */
  words?: BuyReceiptPaperWords;
  language?: BuyReceiptLanguage;
}) {
  return (
    <div className="brs-head">
      <div className="brs-brand">
        {/* A plain <img>: it must be in the document's image list so printing can wait for it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="brs-logo" src="/assets/images/branding/nav-logo.webp" width={157} height={120} alt="" />
        <div>
          <div className="brs-name">{BUSINESS_NAME}</div>
          <div className="brs-contact">
            {streetLine()} · {cityLine()}
            <br />
            {BUSINESS_PHONE} · {BUSINESS_EMAIL}
          </div>
        </div>
      </div>
      <div className="brs-meta">
        <div className="brs-doc">{words.purchaseReceipt}</div>
        <div>{words.numberPrefix} {receiptNumber ?? <span className="brs-muted">assigned on save</span>}</div>
        {datePick && datePick.value != null ? (
          <div className="brs-date-pick">
            <label>{words.datePrefix} <input type="date" autoFocus className="sheet-input" min="2000-01-01" max={easternDayKey(new Date())} value={datePick.value} onChange={(event) => datePick.onChange(event.target.value)} /></label>
            <button type="button" className="brs-link" onClick={() => datePick.onChange(null)}>Undo</button>
          </div>
        ) : (
          <div>
            {words.datePrefix} {formatReceiptDateTime(dateIso, language)}
            {datePick && <button type="button" className="brs-link" aria-label="Change the receipt date" onClick={() => datePick.onChange(easternDayKey(dateIso))}>Change</button>}
          </div>
        )}
        {copyTag && <div className="brs-copy-tag">{copyTag}</div>}
      </div>
    </div>
  );
}

/** The seller's copy: the shop has already signed and dated. */
/**
 * "Received by": the owner's signature and the receipt's date, printed — on
 * EVERY copy (owner, 2026-09-30: "so i dont ever have to sign anything"). The
 * date is the receipt's own date, the one already printed at the top.
 * Two grid cells: the caller's grid gives them their widths.
 */
function SignedReceivedBy({ dateIso, words = EN, language = 'en' }: { dateIso: string; words?: BuyReceiptPaperWords; language?: BuyReceiptLanguage }) {
  return (
    <>
      <div>
        <div className="brs-sign-line brs-signature-ink">
          <span className={`${signatureFont.className} brs-signature`}>{BUY_RECEIPT_SIGNER_NAME}</span>
        </div>
        <span className="brs-label brs-sign-label">{words.receivedBy} — {BUY_RECEIPT_SIGNER_NAME}, {BUSINESS_NAME}</span>
      </div>
      <div>
        <div className="brs-sign-line brs-signature-ink">
          <span className="brs-signature-date">{formatReceiptDate(dateIso, language)}</span>
        </div>
        <span className="brs-label brs-sign-label">{words.date}</span>
      </div>
    </>
  );
}

/** The seller signs and dates by hand. Two grid cells. */
function SellerSignAndDate({ business }: { business: boolean }) {
  return (
    <>
      <div>
        <div className="brs-sign-line" />
        <span className="brs-label brs-sign-label">{business ? 'Signature for the business' : 'Seller signature'}</span>
      </div>
      <div>
        <div className="brs-sign-line" />
        <span className="brs-label brs-sign-label">Date</span>
      </div>
    </>
  );
}

/** The seller's copy: only the shop's printed signature. */
function SignedBlock({ dateIso, words, language }: { dateIso: string; words: BuyReceiptPaperWords; language: BuyReceiptLanguage }) {
  return (
    <div className="brs-signatures">
      <SignedReceivedBy dateIso={dateIso} words={words} language={language} />
    </div>
  );
}

/**
 * The shop copy (and the form, which is that copy): the seller's line and the
 * shop's printed signature on ONE level, side by side, each with its date
 * (owner, 2026-10-06 — they were stacked before, and beside the ID photo the
 * cursive signature did not fit its line and printed over the label above it).
 */
function SignatureBlock({ dateIso, business }: { dateIso: string; business: boolean }) {
  return (
    <div className="brs-sign-row">
      <div className="brs-sign-pair brs-sign-seller">
        <SellerSignAndDate business={business} />
      </div>
      <div className="brs-sign-pair brs-sign-shop">
        <SignedReceivedBy dateIso={dateIso} />
      </div>
    </div>
  );
}

/**
 * A box FinderPawn asks for that is still empty shows grey (`is-missing`) — a
 * reminder only, never required (owner, 2026-12-04).
 */
function cell(classes: string, value: string): string {
  return value.trim() ? classes : `${classes} is-missing`;
}

/** ▲ = prints on the shop copy only; ◇ = kept internally, never printed (mockup 2, 2026-12-04). */
function Mark({ kind }: { kind: 'shop' | 'internal' }) {
  return kind === 'shop' ? (
    <span className="brs-mark brs-mark-shop" title="Prints on the shop copy only">▲</span>
  ) : (
    <span className="brs-mark brs-mark-internal" title="Kept internally, never printed">◇</span>
  );
}

/** A list, plus the current value when it is not on it (a code saved by hand, or read off an unusual card). */
function withCurrent(list: readonly string[], current: string): string[] {
  return current && !list.includes(current) ? [...list, current] : [...list];
}

const HEIGHT_CHOICES = Array.from({ length: SELLER_HEIGHT_MAX_IN - SELLER_HEIGHT_MIN_IN + 1 }, (_, i) => SELLER_HEIGHT_MIN_IN + i);

function CodeSelect({ value, choices, onChange }: { value: string; choices: readonly CodeChoice[]; onChange: (code: string) => void }) {
  const known = choices.some((choice) => choice.code === value);
  return (
    <select className="sheet-input" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Choose…</option>
      {choices.map((choice) => (
        <option key={choice.code} value={choice.code}>{choice.label}</option>
      ))}
      {value && !known && <option value={value}>{value}</option>}
    </select>
  );
}

function Value({ children }: { children?: ReactNode }) {
  return <span className="brs-value">{children || ' '}</span>;
}

function EditSheet({
  draft,
  onChange,
  receiptNumber,
  dateIso,
  datePick,
  pickerSlot,
  filled,
  idPhotoSlot,
  thumbprintSlot,
  hasIdPictures = false,
  emailCopy = false,
  onEmailCopyChange,
  mailingList = false,
  onMailingListChange,
  trade,
  locked = false,
}: EditProps) {
  /** The cell's classes, plus `is-filled` when a "Previous customer" pick filled that box. */
  const fc = (classes: string, key: SellerFillKey) => (filled?.has(key) ? `${classes} is-filled` : classes);
  // Set when the owner picks "Check", so the check-number field takes focus as it appears.
  const focusCheckRow = useRef<number | null>(null);
  const emailId = useId();

  const set = (patch: Partial<BuyReceiptDraft>) => onChange({ ...draft, ...patch });
  /** Locked: the boxes inside are shown as filled in, and none can be changed. */
  const lockSet = (node: ReactNode) => (locked ? <fieldset disabled className="brs-view-set">{node}</fieldset> : node);

  const setItem = (index: number, patch: Partial<BuyReceiptDraftItem>) =>
    set({ items: draft.items.map((item, i) => (i === index ? { ...item, ...patch } : item)) });
  const setPayment = (index: number, patch: Partial<BuyReceiptDraftPayment>) =>
    set({ payments: draft.payments.map((payment, i) => (i === index ? { ...payment, ...patch } : payment)) });

  const addItem = () => set({ items: [...draft.items, blankDraftItem()] });
  const removeItem = (index: number) => {
    const next = draft.items.filter((_, i) => i !== index);
    set({ items: next.length > 0 ? next : [blankDraftItem()] });
  };
  const addPayment = () => set({ payments: [...draft.payments, { method: '', reference: '', amount: '' }] });
  const removePayment = (index: number) => {
    const next = draft.payments.filter((_, i) => i !== index);
    // Back to one method: it takes the whole total, so its amount is cleared.
    set({ payments: next.length === 1 ? [{ ...next[0], amount: '' }] : next });
  };

  // Buying from a business: the short form, and when the ID boxes come back on it.
  const [idBoxesOpen, setIdBoxesOpen] = useState(false);
  const business = draft.sellerBusinessKind !== '';
  const kind = businessKind(draft.sellerBusinessKind);
  // Anything already filled in or attached stays on screen, so nothing is saved unseen.
  const showIdBoxes = !business || hasIdPictures || hasSellerIdDetails(draft) || (idBoxesOpen && kind?.key === 'other');

  const total = draftTotal(draft);
  const balance = paymentsBalance(draft);
  const split = draft.payments.length > 1;
  // On a trade, the form's rows pay out only what the credit does not cover.
  const payout = trade ? (trade.payout ?? 0) : null;
  const showRows = payout == null || payout > 0;
  const maxRows = trade ? BUY_RECEIPT_MAX_PAYMENTS - 1 : BUY_RECEIPT_MAX_PAYMENTS;
  const payoutPaid = draft.payments.reduce((sum, payment) => sum + (Number(String(payment.amount).replace(/[$,\s]/g, '')) || 0), 0);
  const payoutMatches = payout != null && Math.round(payoutPaid * 100) === Math.round(payout * 100);

  // Everything under the seller's boxes — the ID photo and thumbprint strips, the items, the money,
  // the notes, the signatures.
  const ownerPart = (
    <>
      {showIdBoxes && idPhotoSlot}
      {showIdBoxes && thumbprintSlot}

      {lockSet(<>
      <h2 className="sheet-section-title brs-items-title">Items purchased by {BUSINESS_NAME}</h2>
      {/* One compact row per item (mockup 2): the details go to FinderPawn; the shop copy prints them
          under the description, the seller's copy prints the description only. */}
      <table className="brs-items brs-items-edit">
        <thead>
          <tr>
            <th className="brs-num">#</th>
            <th>Description</th>
            <th className="brs-type">Type</th>
            <th className="brs-metal">Metal</th>
            <th className="brs-karat">Karat</th>
            <th className="brs-grams">Wt (g)<Mark kind="shop" /></th>
            <th className="brs-amount">Amount</th>
            <th className="brs-tools" aria-hidden="true" />
          </tr>
        </thead>
        <tbody>
          {draft.items.map((item, index) => (
            <tr key={index}>
              <td className="brs-num">{index + 1}</td>
              <td className="brs-desc">
                <input className="sheet-input" value={item.description} placeholder="Description" aria-label={`Row ${index + 1} description`} onChange={(e) => setItem(index, { description: e.target.value })} />
                {/* The form has no quantity box; an older receipt's count prints, so it shows here too (2026-12-31). */}
                {Number(item.qty) > 1 && <span className="text-xs">Quantity {item.qty}</span>}
              </td>
              <td className="brs-type">
                <select className="sheet-input" value={item.type} aria-label={`Row ${index + 1} type`} onChange={(e) => setItem(index, { type: e.target.value })}>
                  <option value="">Type…</option>
                  {BUY_ITEM_TYPES.map((choice) => (
                    <option key={choice.key} value={choice.key}>{choice.label}</option>
                  ))}
                </select>
              </td>
              <td className="brs-metal">
                <select className="sheet-input" value={item.metal} aria-label={`Row ${index + 1} metal`} onChange={(e) => setItem(index, { metal: e.target.value })}>
                  <option value="">Metal…</option>
                  {BUY_ITEM_METALS.map((choice) => (
                    <option key={choice.key} value={choice.key}>{choice.label}</option>
                  ))}
                </select>
              </td>
              <td className="brs-karat">
                <input className="sheet-input" value={item.karat} maxLength={12} placeholder="Kt" aria-label={`Row ${index + 1} karat`} autoComplete="off" onChange={(e) => setItem(index, { karat: e.target.value })} />
              </td>
              <td className="brs-grams">
                <input className="sheet-input brs-right" value={item.grams} inputMode="decimal" placeholder="g" aria-label={`Row ${index + 1} weight in grams`} autoComplete="off" onChange={(e) => setItem(index, { grams: e.target.value })} />
              </td>
              <td className="brs-amount">
                <input className="sheet-input brs-right" value={item.amount} inputMode="decimal" placeholder="0.00" aria-label={`Row ${index + 1} amount`} onChange={(e) => setItem(index, { amount: e.target.value })} />
              </td>
              <td className="brs-tools">
                {!locked && (
                  <button type="button" className="brs-icon-button is-quiet" aria-label={`Remove row ${index + 1}`} onClick={() => removeItem(index)}>
                    ×
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!locked && draft.items.length < BUY_RECEIPT_MAX_ITEMS && (
        <button type="button" className="brs-link-button" onClick={addItem}>
          + Add item
        </button>
      )}

      <div className="brs-total">
        <span className="brs-total-label">Total paid to seller</span>
        <span className="brs-total-value">{formatCurrency(total)}</span>
      </div>

      <div className="brs-pay">
        {trade && (
          <div className="brs-pay-row">
            <select className="sheet-input brs-locked" disabled value="trade" aria-label="Payment method">
              <option value="trade">Trade-in credit toward this sale</option>
            </select>
            <span className="brs-muted brs-trade-note">{trade.credit == null ? 'price the purchase →' : 'from the sale →'}</span>
            <input className="sheet-input brs-right brs-locked" readOnly tabIndex={-1} value={trade.credit == null ? '' : trade.credit.toFixed(2)} placeholder="—" aria-label="Trade-in credit" />
            <span className="brs-lock" aria-hidden="true" title="Worked out from the sale">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
            </span>
          </div>
        )}
        {showRows && draft.payments.map((payment, index) => (
          <div className="brs-pay-row" key={index}>
            <select
              className="sheet-input"
              value={payment.method}
              aria-label={split ? `Payment ${index + 1} method` : 'Payment method'}
              onChange={(e) => {
                if (e.target.value === 'check') focusCheckRow.current = index;
                setPayment(index, { method: e.target.value, reference: e.target.value === 'check' ? payment.reference : '' });
              }}
            >
              <option value="">Choose…</option>
              {BUY_RECEIPT_PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>{BUY_RECEIPT_PAYMENT_LABELS[method]}</option>
              ))}
            </select>
            {payment.method === 'check' ? (
              <input
                className="sheet-input"
                value={payment.reference}
                inputMode="numeric"
                placeholder="Check #"
                aria-label="Check number"
                ref={(el) => {
                  if (el && focusCheckRow.current === index) {
                    focusCheckRow.current = null;
                    el.focus();
                  }
                }}
                onChange={(e) => setPayment(index, { reference: e.target.value })}
              />
            ) : (
              <span />
            )}
            {split ? (
              <input className="sheet-input brs-right" value={payment.amount} inputMode="decimal" placeholder="0.00" aria-label={`Payment ${index + 1} amount`} onChange={(e) => setPayment(index, { amount: e.target.value })} />
            ) : (
              <span />
            )}
            {locked ? (
              <span />
            ) : index === 0 ? (
              <button type="button" className="brs-icon-button" aria-label="Add another payment method" title="Add another payment method" disabled={draft.payments.length >= maxRows} onClick={addPayment}>
                +
              </button>
            ) : (
              <button type="button" className="brs-icon-button is-quiet" aria-label={`Remove payment ${index + 1}`} title="Remove this payment" onClick={() => removePayment(index)}>
                ×
              </button>
            )}
          </div>
        ))}
        <span className="brs-label">Paid by</span>
        {trade ? (
          trade.credit == null ? null : payout != null && payout > 0 ? (
            <p className={`brs-hint ${!split || payoutMatches ? 'is-ok' : 'is-off'}`} role="status">
              {formatCurrency(trade.credit)} goes toward the purchase; the other {formatCurrency(payout)} is paid to the seller
              {split && !payoutMatches ? ` — these add up to ${formatCurrency(payoutPaid)}` : ''}.
            </p>
          ) : (
            <p className="brs-hint is-ok" role="status">The whole {formatCurrency(trade.credit)} goes toward the purchase.</p>
          )
        ) : split && (
          <p className={`brs-hint ${balance.matches ? 'is-ok' : 'is-off'}`} role="status">
            {balance.message}
          </p>
        )}
      </div>

      <div className="brs-notes">
        <AutoGrowTextarea value={draft.notes} maxLength={BUY_RECEIPT_NOTES_MAX} ariaLabel="Notes" onChange={(notes) => set({ notes })} />
        <span className="brs-label">Notes (optional)</span>
      </div>
      </>)}

      <p className="brs-attest">{attestation('en', business)}</p>
      {/* Español picked (2026-11-19): the seller reads the statement they sign, on the copy the shop keeps. */}
      {draft.sellerLanguage === 'es' && <SpanishAttestation business={business} />}
      <SignatureBlock dateIso={dateIso} business={business} />
      <p className="brs-thanks">Thank you for choosing {BUSINESS_NAME}.</p>
    </>
  );

  // One box, one definition: the person's form and the business short form lay the same boxes out differently.
  const lastBox = (
      <label className={fc('brs-c3 brs-f-last', 'sellerLastName')}>
        <input className="sheet-input" value={draft.sellerLastName} autoComplete="off" onChange={(e) => set({ sellerLastName: e.target.value })} />
        <span className="brs-label">{business ? 'Contact last' : 'Last name'}</span>
      </label>
  );
  const firstBox = (
      <label className={fc(`${business ? 'brs-c2' : 'brs-c3'} brs-f-first`, 'sellerFirstName')}>
        <input className="sheet-input" value={draft.sellerFirstName} autoComplete="off" onChange={(e) => set({ sellerFirstName: e.target.value })} />
        <span className="brs-label">{business ? 'Contact first' : 'First name'}</span>
      </label>
  );
  const phoneBox = (
      <label className={fc(`${business ? 'brs-c2' : 'brs-c3'} brs-f-phone`, 'sellerPhone')}>
        <input className="sheet-input" value={draft.sellerPhone} inputMode="tel" autoComplete="off" onChange={(e) => set({ sellerPhone: e.target.value })} />
        <span className="brs-label">Phone</span>
      </label>
  );
  const emailBox = (
      <div className={fc(`${business ? 'brs-c5' : 'brs-c6'} brs-f-email brs-cell-email`, 'sellerEmail')}>
        <input id={emailId} className="sheet-input" value={draft.sellerEmail} inputMode="email" autoComplete="off" placeholder="name@example.com" onChange={(e) => set({ sellerEmail: e.target.value })} />
        {/* `brs-two`: with both small boxes on the line, "(optional)" gives way when the box is narrow (see the styles). */}
        <div className={onEmailCopyChange && onMailingListChange ? 'brs-label-row brs-two' : 'brs-label-row'}>
          <label className="brs-label" htmlFor={emailId}>Email<span className="brs-opt"> (optional)</span></label>
          {onEmailCopyChange && (
            <label className="no-print brs-email-copy" title="Email a copy to the seller when saved">
              <input
                type="checkbox"
                checked={emailCopy}
                disabled={!draft.sellerEmail.trim()}
                aria-label="Email a copy to the seller when saved"
                onChange={(e) => onEmailCopyChange(e.target.checked)}
              />
              <span>Email copy</span>
            </label>
          )}
          {onMailingListChange && (
            <label className="no-print brs-email-copy" title="Add this email to the mailing list when saved">
              <input
                type="checkbox"
                checked={mailingList}
                disabled={!draft.sellerEmail.trim()}
                aria-label="Add this email to the mailing list when saved"
                onChange={(e) => onMailingListChange(e.target.checked)}
              />
              <span>Mailing list</span>
            </label>
          )}
        </div>
      </div>
  );
  const cityBox = (
      <label className={fc(`${business ? 'brs-c3' : 'brs-c2'} brs-f-city`, 'sellerCity')}>
        <input className="sheet-input" value={draft.sellerCity} autoComplete="off" onChange={(e) => set({ sellerCity: e.target.value })} />
        <span className="brs-label">City</span>
      </label>
  );
  const stateBox = (
      <label className={fc('brs-c1 brs-f-state', 'sellerState')}>
        <input className="sheet-input" value={draft.sellerState} maxLength={2} autoComplete="off" onChange={(e) => set({ sellerState: e.target.value.toUpperCase() })} />
        <span className="brs-label">State</span>
      </label>
  );
  const zipBox = (
      <label className={fc(`${business ? 'brs-c3' : 'brs-c2'} brs-f-zip`, 'sellerZip')}>
        <input className="sheet-input" value={draft.sellerZip} inputMode="numeric" maxLength={10} autoComplete="off" onChange={(e) => set({ sellerZip: e.target.value })} />
        <span className="brs-label">ZIP</span>
      </label>
  );
  const middleBox = (
      <label className={fc('brs-c2 brs-f-middle', 'sellerMiddleName')}>
        <input className="sheet-input" value={draft.sellerMiddleName} autoComplete="off" onChange={(e) => set({ sellerMiddleName: e.target.value })} />
        <span className="brs-label">Middle</span>
      </label>
  );
  const dobBox = (
      <label className={fc(cell('brs-c2 brs-f-dob', draft.sellerDob), 'sellerDob')}>
        <input className="sheet-input" type="date" value={draft.sellerDob} onChange={(e) => set({ sellerDob: e.target.value })} />
        <span className="brs-label">
          <span className="brs-dob-long">Date of birth</span>
          <span className="brs-dob-short">DOB</span>
          <Mark kind="shop" />
        </span>
      </label>
  );
  const genderBox = (
      <label className={fc(cell('brs-c2 brs-f-gender is-internal', draft.sellerGender), 'sellerGender')}>
        <CodeSelect value={draft.sellerGender} choices={SELLER_GENDERS} onChange={(sellerGender) => set({ sellerGender })} />
        <span className="brs-label">Gender<Mark kind="internal" /></span>
      </label>
  );
  const workPhoneBox = (
      <label className={fc('brs-c3 brs-f-workphone is-internal', 'sellerWorkPhone')}>
        <input className="sheet-input" value={draft.sellerWorkPhone} inputMode="tel" maxLength={SELLER_WORK_PHONE_MAX} autoComplete="off" onChange={(e) => set({ sellerWorkPhone: e.target.value })} />
        <span className="brs-label">Work phone<Mark kind="internal" /></span>
      </label>
  );
  const countryBox = (
      <label className={fc(cell('brs-c2 brs-f-country is-internal', draft.sellerCountry), 'sellerCountry')}>
        <CodeSelect value={draft.sellerCountry} choices={SELLER_COUNTRIES} onChange={(sellerCountry) => set({ sellerCountry })} />
        <span className="brs-label">Country<Mark kind="internal" /></span>
      </label>
  );
  const idBoxes = (
    <>
      <label className={fc(cell('brs-c3 brs-f-idtype', draft.sellerIdType), 'sellerIdType')}>
        <select className="sheet-input" value={draft.sellerIdType} onChange={(e) => set({ sellerIdType: e.target.value })}>
          <option value="">Choose…</option>
          {BUY_RECEIPT_ID_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
        <span className="brs-label">ID type<Mark kind="shop" /></span>
      </label>
      <label className={fc(cell('brs-c4 brs-f-idnumber', draft.sellerIdNumber), 'sellerIdNumber')}>
        <input className="sheet-input" value={draft.sellerIdNumber} maxLength={SELLER_ID_NUMBER_MAX} autoComplete="off" spellCheck={false} onChange={(e) => set({ sellerIdNumber: e.target.value.toUpperCase() })} />
        <span className="brs-label">ID number<span className="brs-hint"> · prints last 4</span><Mark kind="shop" /></span>
      </label>
      <label className={fc(cell('brs-c2 brs-f-issued is-internal', draft.sellerIdIssuedBy), 'sellerIdIssuedBy')}>
        <select className="sheet-input" value={draft.sellerIdIssuedBy} onChange={(e) => set({ sellerIdIssuedBy: e.target.value })}>
          <option value="">Choose…</option>
          {withCurrent(US_STATE_CODES, draft.sellerIdIssuedBy).map((code) => (
            <option key={code} value={code}>{code}</option>
          ))}
        </select>
        <span className="brs-label">Issued by<Mark kind="internal" /></span>
      </label>
      <label className={fc(cell('brs-c3 brs-f-race is-internal', draft.sellerRace), 'sellerRace')}>
        <CodeSelect value={draft.sellerRace} choices={SELLER_RACES} onChange={(sellerRace) => set({ sellerRace })} />
        <span className="brs-label">Race<span className="brs-hint"> · you pick</span><Mark kind="internal" /></span>
      </label>

      <label className={fc(cell('brs-c3 brs-f-height is-internal', draft.sellerHeight), 'sellerHeight')}>
        <select className="sheet-input" value={draft.sellerHeight} onChange={(e) => set({ sellerHeight: e.target.value })}>
          <option value="">Choose…</option>
          {HEIGHT_CHOICES.map((inches) => (
            <option key={inches} value={String(inches)}>{formatHeightInches(inches)}</option>
          ))}
        </select>
        <span className="brs-label">Height<Mark kind="internal" /></span>
      </label>
      <label className={fc(cell('brs-c3 brs-f-weight is-internal', draft.sellerWeight), 'sellerWeight')}>
        <input className="sheet-input" value={draft.sellerWeight} inputMode="numeric" maxLength={9} placeholder="lbs" autoComplete="off" onChange={(e) => set({ sellerWeight: e.target.value })} />
        <span className="brs-label">Weight<Mark kind="internal" /></span>
      </label>
      <label className={fc(cell('brs-c3 brs-f-hair is-internal', draft.sellerHair), 'sellerHair')}>
        <CodeSelect value={draft.sellerHair} choices={SELLER_HAIR} onChange={(sellerHair) => set({ sellerHair })} />
        <span className="brs-label">Hair<Mark kind="internal" /></span>
      </label>
      <label className={fc(cell('brs-c3 brs-f-eyes is-internal', draft.sellerEyes), 'sellerEyes')}>
        <CodeSelect value={draft.sellerEyes} choices={SELLER_EYES} onChange={(sellerEyes) => set({ sellerEyes })} />
        <span className="brs-label">Eyes<Mark kind="internal" /></span>
      </label>

      <label className={fc(cell('brs-c4 brs-f-employer is-internal', draft.sellerEmployer), 'sellerEmployer')}>
        <input className="sheet-input" value={draft.sellerEmployer} maxLength={SELLER_EMPLOYER_MAX} autoComplete="off" onChange={(e) => set({ sellerEmployer: e.target.value })} />
        <span className="brs-label">Employer<span className="brs-hint"> · “Retired” is fine</span><Mark kind="internal" /></span>
      </label>
      <label className={fc('brs-c8 brs-f-marks is-internal', 'sellerMarks')}>
        <input className="sheet-input" value={draft.sellerMarks} maxLength={SELLER_MARKS_MAX} autoComplete="off" onChange={(e) => set({ sellerMarks: e.target.value })} />
        <span className="brs-label">Marks / scars / tattoos<span className="brs-hint"> · e.g. tattoo left forearm · leave blank if none</span><Mark kind="internal" /></span>
      </label>
    </>
  );

  return (
    <div className="buy-receipt-sheet">
      <Header receiptNumber={receiptNumber} dateIso={dateIso} datePick={datePick} />

      <h2 className="sheet-section-title brs-seller-title">
        <span>Seller</span>
        <span className="brs-legend">
          No mark = both copies · <Mark kind="shop" /> shop copy only · <Mark kind="internal" /> never printed
        </span>
      </h2>
      {/* Bought from a company (owner, mockup 2, 2026-12-31). Unticked: the person's form, as it always was. */}
      {lockSet(
        <div className="no-print brs-biz-row">
          <label className="brs-biz-box">
            <input
              type="checkbox"
              checked={business}
              // Whatever was typed stays in the boxes; a suite joins the street, which has no box of its own here.
              onChange={(e) => set(e.target.checked
                ? { sellerBusinessKind: BUSINESS_KIND_UNSET, sellerStreet: streetWithApt(draft.sellerStreet, draft.sellerApt), sellerApt: '' }
                : { sellerBusinessKind: '' })}
            />
            Business
          </label>
          <span>Buying from a company, not a person</span>
        </div>,
      )}
      {pickerSlot}
      {/* Mockup 2 (owner, 2026-12-04): EVERY seller detail in this one section, nothing asked twice. The
          ◇ boxes are kept internally for the sheriff's FinderPawn ticket and never printed; a grey one is
          still empty — a reminder only, nothing here is required. */}
      {lockSet(
business ? (
      <>
      <div className="brs-grid brs-seller brs-biz">
        <label className={fc('brs-c6 brs-f-bizname', 'sellerBusinessName')}>
          <input className="sheet-input" value={draft.sellerBusinessName} maxLength={BUSINESS_NAME_MAX} autoComplete="off" onChange={(e) => set({ sellerBusinessName: e.target.value })} />
          <span className="brs-label">Business name</span>
        </label>
        <label className={fc('brs-c6 brs-f-bizkind is-internal', 'sellerBusinessKind')}>
          <select className="sheet-input" value={draft.sellerBusinessKind} onChange={(e) => set({ sellerBusinessKind: e.target.value })}>
            {!kind && <option value={draft.sellerBusinessKind}>Choose…</option>}
            {BUSINESS_KINDS.map((choice) => (
              <option key={choice.key} value={choice.key}>{choice.label}</option>
            ))}
          </select>
          <span className="brs-label">Kind of business<Mark kind="internal" /></span>
        </label>
        {lastBox}
        {firstBox}
        {phoneBox}
        {emailBox}
        <label className={fc('brs-c5 brs-f-street', 'sellerStreet')}>
          <AddressAutocompleteInput
            id="brs-seller-street"
            className="sheet-input"
            autoComplete="off"
            isEs={false}
            placeholder=""
            value={draft.sellerStreet}
            onChange={(sellerStreet) => set({ sellerStreet })}
            onPick={(a) => set({
              sellerStreet: [a.line1, a.line2].filter(Boolean).join(', '),
              ...(a.city ? { sellerCity: a.city } : {}),
              ...(a.state ? { sellerState: a.state } : {}),
              ...(a.zip ? { sellerZip: a.zip } : {}),
            })}
            focusAfterPickId="brs-seller-biznumber"
          />
          <span className="brs-label">Street</span>
        </label>
        {cityBox}
        {stateBox}
        {zipBox}
        <label className={fc('brs-c8 brs-f-biznumber', 'sellerBusinessNumber')}>
          <input id="brs-seller-biznumber" className="sheet-input" value={draft.sellerBusinessNumber} maxLength={BUSINESS_NUMBER_MAX} autoComplete="off" spellCheck={false} onChange={(e) => set({ sellerBusinessNumber: e.target.value })} />
          <span className="brs-label">Dealer or resale certificate number<span className="brs-opt"> (optional)</span><Mark kind="shop" /></span>
        </label>
      </div>
      {isExemptBusiness(kind?.key) ? (
        <p className="brs-biz-note is-ok" role="status">
          {showIdBoxes ? 'No sheriff ticket for this kind of business. The ID details already added stay below.' : 'Short form: no ID, photo or thumbprint boxes, and no sheriff ticket.'}
          {kind?.note ? ` ${kind.note}` : ''}
        </p>
      ) : kind ? (
        <p className="brs-biz-note is-warn" role="status">
          <strong>Florida may still want this person&rsquo;s ID.</strong> A regular company is not exempt just because it is a business.
          {!showIdBoxes && !locked && <button type="button" className="brs-link" onClick={() => setIdBoxesOpen(true)}>Open the full ID boxes</button>}
        </p>
      ) : null}
      {showIdBoxes && (
        <div className="brs-grid brs-seller brs-biz-id">
          {middleBox}
          {dobBox}
          {genderBox}
          {workPhoneBox}
          {countryBox}
          {idBoxes}
        </div>
      )}
      </>
      ) : (
      <div className="brs-grid brs-seller">
        {lastBox}
        {firstBox}
        {middleBox}
        {dobBox}
        {genderBox}

        {phoneBox}
        {/* FinderPawn's optional Work Phone / Apt / Marks boxes (mockup 1, 2026-12-13): optional there, so
            never grey when empty and never on the "not filled in" reminder. */}
        {workPhoneBox}
        {emailBox}

        <label className={fc('brs-c4 brs-f-street', 'sellerStreet')}>
          {/* Address suggestions (2026-12-20 (20)). No hint text: the sheet prints. */}
          <AddressAutocompleteInput
            id="brs-seller-street"
            className="sheet-input"
            autoComplete="off"
            isEs={false}
            placeholder=""
            value={draft.sellerStreet}
            onChange={(sellerStreet) => set({ sellerStreet })}
            onPick={(a) => set({
              sellerStreet: a.line1,
              ...(a.line2 ? { sellerApt: a.line2.slice(0, SELLER_APT_MAX) } : {}),
              ...(a.city ? { sellerCity: a.city } : {}),
              ...(a.state ? { sellerState: a.state } : {}),
              ...(a.zip ? { sellerZip: a.zip } : {}),
            })}
            focusAfterPickId="brs-seller-apt"
          />
          <span className="brs-label">Street</span>
        </label>
        <label className={fc('brs-c1 brs-f-apt', 'sellerApt')}>
          <input id="brs-seller-apt" className="sheet-input" value={draft.sellerApt} maxLength={SELLER_APT_MAX} autoComplete="off" onChange={(e) => set({ sellerApt: e.target.value })} />
          <span className="brs-label">Apt</span>
        </label>
        {cityBox}
        {stateBox}
        {zipBox}
        {countryBox}

        {idBoxes}
      </div>
      ),
      )}
      {ownerPart}
    </div>
  );
}

/** The statement in Spanish, under the English one on a SHOP copy (and the form) when the seller's copy is Spanish. */
/** The statement above the signature: the seller's own, or the one for somebody signing for a business. */
function attestation(language: BuyReceiptLanguage, business: boolean): string {
  if (business) return BUSINESS_ATTESTATION[language];
  return language === 'es' ? BUY_RECEIPT_ATTESTATION_ES : BUY_RECEIPT_ATTESTATION;
}

function SpanishAttestation({ business }: { business: boolean }) {
  return (
    <p className="brs-attest brs-attest-es" lang="es">
      {attestation('es', business)}
    </p>
  );
}

/** The seller's thumbprint on a shop copy, as tall as the ID photo it sits beside. */
function ThumbprintBlock({ url }: { url: string }) {
  return (
    <div className="brs-thumbprint">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="Seller thumbprint" loading="eager" />
      <span className="brs-label brs-sign-label">Seller thumbprint</span>
    </div>
  );
}

function PrintSheet({ receipt, idPhotoUrl, showIdPhoto, thumbprintUrl, variant = 'shop' }: PrintProps) {
  const items = receipt.items ?? [];
  // No Qty column unless an older receipt really has a quantity (the seller's email follows the same rule).
  const showQty = buyReceiptShowsQty(items);
  const sellerCopy = variant === 'seller';
  // The seller's copy prints in the seller's language (2026-11-19); the shop copy is always English.
  const receiptLanguage = buyReceiptLanguage(receipt);
  const language: BuyReceiptLanguage = sellerCopy ? receiptLanguage : 'en';
  const w = BUY_RECEIPT_PAPER_WORDS[language];
  const withId = !sellerCopy && Boolean(showIdPhoto && idPhotoUrl);
  // The seller's copy never carries the thumbprint either.
  const thumbprint = !sellerCopy && thumbprintUrl ? thumbprintUrl : null;
  const cityStateZip = [[receipt.seller_city, receipt.seller_state].filter(Boolean).join(', '), receipt.seller_zip]
    .filter(Boolean)
    .join(' ');
  const isVoid = receipt.status === 'void';
  const business = Boolean(receipt.seller_business_name);
  // A business usually has no ID on file: no empty ID lines on its copy.
  const withIdLine = !sellerCopy && (!business || Boolean(receipt.seller_id_type || receipt.seller_id_last4 || receipt.seller_dob));

  return (
    <div className="buy-receipt-sheet" lang={language}>
      {isVoid && <div className="brs-void-mark" aria-hidden="true">VOID</div>}
      <Header receiptNumber={receipt.receipt_number} dateIso={receipt.created_at} copyTag={sellerCopy ? w.sellersCopy : 'Shop copy'} words={w} language={language} />
      {isVoid && <p className="brs-void-line">{w.void}{receipt.void_reason ? ` — ${receipt.void_reason}` : ''}</p>}

      <h2 className="sheet-section-title">{w.seller}</h2>
      <div className="brs-grid">
        <div className="brs-c5"><Value>{receipt.seller_name}</Value><span className="brs-label">{business ? w.businessName : w.name}</span></div>
        {business && <div className="brs-c3"><Value>{businessContact(receipt)}</Value><span className="brs-label">{w.contact}</span></div>}
        <div className={business ? 'brs-c4' : 'brs-c3'}><Value>{receipt.seller_phone}</Value><span className="brs-label">{w.phone}</span></div>
        <div className="brs-c4"><Value>{receipt.seller_email}</Value><span className="brs-label">{w.email}</span></div>
        <div className={business ? 'brs-c4' : 'brs-c6'}><Value>{streetWithApt(receipt.seller_street, receipt.seller_apt, language)}</Value><span className="brs-label">{w.street}</span></div>
        <div className={business ? 'brs-c4' : 'brs-c6'}><Value>{cityStateZip}</Value><span className="brs-label">{w.cityStateZip}</span></div>
        {/* ID type, last 4 and date of birth: the SHOP copy only (owner, 2026-12-04 — they printed on both
            before). The full ID number and the FinderPawn details never print on any copy. */}
        {!sellerCopy && receipt.seller_business_number && (
          <div className="brs-c12"><Value>{receipt.seller_business_number}</Value><span className="brs-label">Dealer or resale certificate number</span></div>
        )}
        {withIdLine && (
          <>
            <div className="brs-c4"><Value>{idTypeLabel(receipt.seller_id_type, language)}</Value><span className="brs-label">{w.idType}</span></div>
            <div className="brs-c2"><Value>{receipt.seller_id_last4}</Value><span className="brs-label">{w.idLast4}</span></div>
            <div className="brs-c3"><Value>{formatDob(receipt.seller_dob)}</Value><span className="brs-label">{w.dob}</span></div>
          </>
        )}
      </div>

      <h2 className="sheet-section-title brs-items-title">{w.itemsPurchasedBy(BUSINESS_NAME)}</h2>
      <table className="brs-items">
        <thead>
          <tr>
            <th className="brs-num">#</th>
            {showQty && <th className="brs-qty">{w.qty}</th>}
            <th>{w.description}</th>
            <th className="brs-amount">{w.amount}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={index}>
              <td className="brs-num brs-text">{index + 1}</td>
              {showQty && <td className="brs-qty brs-text">{item.qty}</td>}
              <td className="brs-desc brs-text">
                {item.description}
                {/* Type · metal · karat · weight: the shop copy only. The seller's copy is the description (owner, 2026-12-04). */}
                {!sellerCopy && itemDetailLine(item) && <span className="brs-item-detail">{itemDetailLine(item)}</span>}
              </td>
              <td className="brs-amount brs-text">{formatCurrency(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="brs-total">
        <span className="brs-total-label">{w.totalPaid}</span>
        <span className="brs-total-value">{formatCurrency(receipt.total)}</span>
      </div>

      <div className="brs-pay">
        <Value>{paymentsLine(receipt.payments, language)}</Value>
        <span className="brs-label">{w.paidBy}</span>
      </div>

      <div className="brs-notes">
        <Value>{receipt.notes}</Value>
        <span className="brs-label">{w.notes}</span>
      </div>

      {/* A Spanish seller's copy carries the statement in Spanish only; a shop copy keeps the English one and, for a
          Spanish seller, adds the Spanish one under it — the seller signs THIS copy (2026-11-19). */}
      <p className="brs-attest">{attestation(language, business)}</p>
      {!sellerCopy && receiptLanguage === 'es' && <SpanishAttestation business={business} />}
      {sellerCopy && <SignedBlock dateIso={receipt.created_at} words={w} language={language} />}
      {!sellerCopy && <SignatureBlock dateIso={receipt.created_at} business={business} />}
      {/* The pictures this copy carries, side by side UNDER the signatures (owner, 2026-10-06). They are
          the last thing on the sheet on purpose: when a receipt is too long for one page they are the
          first thing to move to a second sheet, together, and the signatures stay with the items. */}
      {(withId || thumbprint) && (
        <div className="brs-pictures">
          {withId && (
            <div className="brs-id">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={idPhotoUrl ?? undefined} alt="Seller ID" loading="eager" />
              <span className="brs-label brs-sign-label">Seller ID · file copy only</span>
            </div>
          )}
          {thumbprint && <ThumbprintBlock url={thumbprint} />}
        </div>
      )}

      {/* The thank-you line is for the seller; the shop copy stays in the shop and needs the room. */}
      {sellerCopy && <p className="brs-thanks">{w.thanks(BUSINESS_NAME)}</p>}
    </div>
  );
}

export default function BuyReceiptSheet(props: BuyReceiptSheetProps) {
  return (
    <>
      <style>{BUY_RECEIPT_SHEET_CSS}</style>
      {props.mode === 'edit' ? <EditSheet {...props} /> : <PrintSheet {...props} />}
    </>
  );
}
