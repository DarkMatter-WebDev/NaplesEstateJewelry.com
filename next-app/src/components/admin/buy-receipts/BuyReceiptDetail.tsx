'use client';

import { isExemptBusiness } from '@/lib/buy-receipt-business';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { formatCurrency } from '@/types/sales';
import AdminModal from '@/components/admin/AdminModal';
import EmailCopyViewer from '@/components/admin/EmailCopyViewer';
import {
  BUY_RECEIPT_VOID_REASON_MAX,
  buyReceiptLanguage,
  buyReceiptTrade,
  draftFromReceipt,
  formatReceiptDateTime,
  isDayOnlyReceipt,
  normalizeBuyReceiptInput,
  readReceiptDate,
  receiptPrintLabel,
  type BuyReceiptDraft,
  type BuyReceiptRow,
} from '@/lib/buy-receipts';
import ThankYouNoteCard from '@/components/admin/ThankYouNoteCard';
import type { ThankYouNoteState } from '@/lib/thank-you-note';
import { FINDERPAWN_START_LABEL, finderPawnApplies } from '@/lib/finderpawn';
import BuyReceiptSheet from './BuyReceiptSheet';
import FinderPawnCard from './FinderPawnCard';
import IdPhotoField from './IdPhotoField';
import ReceiptPrintControls from './ReceiptPrintControls';
import SellerLanguageSwitch from './SellerLanguageSwitch';
import ThumbprintField from './ThumbprintField';
import {
  emailReceipt,
  removeIdPhoto,
  removeThumbprint,
  updateReceipt,
  uploadIdPhoto,
  uploadThumbprint,
  useIdPhotoUrl,
  voidReceipt,
} from './buy-receipt-client';

/**
 * One saved receipt: the paper, its ID photo and thumbprint, and what can be
 * done with it — print (here or on the desktop), edit, duplicate, void.
 *
 * Owner ruling 2026-09-30: a saved receipt can be edited. A VOID one cannot
 * (the database refuses it too); duplicate it to record the corrected purchase.
 *
 * Owner, 2026-12-20 (mockup 1, "Build it"): opened from the Log, a receipt shows
 * as the SAME form it was filled in on — every box, the ◇ ones too (height,
 * weight, hair, eyes…) — locked. Edit unlocks those boxes. The printed paper is
 * one tap away behind "Printed copy". A void receipt opens locked, with no Edit.
 */

const noChange = () => undefined;

const hintStyle = { color: 'var(--color-on-surface-variant)' } as const;
const cardStyle = { borderColor: 'var(--color-outline-variant)' } as const;

export default function BuyReceiptDetail({
  adminBasePath,
  initialReceipt,
  thankYouNote,
}: {
  adminBasePath: string;
  initialReceipt: BuyReceiptRow;
  /** "Note for the thank-you email" (2026-11-25): beside the paper, never on it. */
  thankYouNote?: ThankYouNoteState;
}) {
  const [receipt, setReceipt] = useState(initialReceipt);
  /** The "Emailed to …" viewer pop-up (2026-11-21). */
  const [viewingEmail, setViewingEmail] = useState(false);
  const [draft, setDraft] = useState<BuyReceiptDraft | null>(null);
  /** Only a receipt whose past date was picked by hand can have it corrected (2026-12-31). */
  const [receiptDate, setReceiptDate] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoNote, setPhotoNote] = useState<{ text: string; ok: boolean } | null>(null);
  const [thumbprintBusy, setThumbprintBusy] = useState(false);
  const [thumbprintNote, setThumbprintNote] = useState<{ text: string; ok: boolean } | null>(null);
  const [voiding, setVoiding] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [voidError, setVoidError] = useState<string | null>(null);
  const [voidBusy, setVoidBusy] = useState(false);
  /** A Trade-in receipt's void dialog asks about its sale (owner pick 5, 2026-11-21); unticked unless the owner ticks it. */
  const [voidSaleToo, setVoidSaleToo] = useState(false);
  const [voidNote, setVoidNote] = useState<string | null>(null);
  const [emailing, setEmailing] = useState(false);
  const [emailNote, setEmailNote] = useState<{ text: string; ok: boolean } | null>(null);
  /** "Printed copy": the paper as it prints, instead of the locked form. */
  const [showPaper, setShowPaper] = useState(false);

  const idPhotoUrl = useIdPhotoUrl(receipt.seller_id_photo_path);
  // Same private bucket, same ten-minute signed link.
  const thumbprintUrl = useIdPhotoUrl(receipt.seller_thumbprint_path);
  const isVoid = receipt.status === 'void';
  const trade = buyReceiptTrade(receipt);
  const editing = draft !== null;
  /** What the locked form shows: the saved receipt, read back exactly as Edit would load it. */
  const viewDraft = useMemo(() => draftFromReceipt(receipt), [receipt]);
  // A Trade-in receipt's first "Paid by" line is the credit toward its sale; the rest was paid out.
  const viewTrade = trade ? { credit: trade.amount, payout: Math.round((Number(receipt.total) - trade.amount) * 100) / 100 } : undefined;

  async function saveEdit() {
    if (!draft || saving) return;
    const check = normalizeBuyReceiptInput(draft);
    const dated = readReceiptDate(receiptDate);
    if ('error' in check || 'error' in dated) {
      setError('error' in check ? check.error : 'error' in dated ? dated.error : null);
      return;
    }
    setSaving(true);
    setError(null);
    const result = await updateReceipt(receipt.id, draft, receiptDate);
    setSaving(false);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setReceipt(result.receipt);
    setDraft(null);
    setShowPaper(false);
    // The items may have changed: its queued thank-you's AI opening is written again (2026-11-25).
    // Through the follow-ups route — the buy-receipt routes never use the service role. Best effort.
    void fetch('/api/admin/follow-ups/openings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'buy_receipt', id: receipt.id }),
    }).catch(() => null);
  }

  async function pickPhoto(photo: Blob) {
    setPhotoBusy(true);
    setPhotoNote(null);
    const result = await uploadIdPhoto(receipt.id, photo);
    setPhotoBusy(false);
    if ('error' in result) {
      setPhotoNote({ text: result.error, ok: false });
      return;
    }
    setReceipt(result.receipt);
  }

  async function removePhoto() {
    if (!window.confirm('Remove the ID photo from this receipt? This cannot be undone.')) return;
    setPhotoBusy(true);
    setPhotoNote(null);
    const result = await removeIdPhoto(receipt.id);
    setPhotoBusy(false);
    if ('error' in result) {
      setPhotoNote({ text: result.error, ok: false });
      return;
    }
    setReceipt(result.receipt);
  }

  async function pickThumbprint(print: Blob) {
    setThumbprintBusy(true);
    setThumbprintNote(null);
    const result = await uploadThumbprint(receipt.id, print);
    setThumbprintBusy(false);
    if ('error' in result) {
      setThumbprintNote({ text: result.error, ok: false });
      return;
    }
    setReceipt(result.receipt);
  }

  async function dropThumbprint() {
    if (!window.confirm('Remove the thumbprint from this receipt? This cannot be undone.')) return;
    setThumbprintBusy(true);
    setThumbprintNote(null);
    const result = await removeThumbprint(receipt.id);
    setThumbprintBusy(false);
    if ('error' in result) {
      setThumbprintNote({ text: result.error, ok: false });
      return;
    }
    setReceipt(result.receipt);
  }

  async function emailSeller() {
    if (emailing) return;
    setEmailing(true);
    setEmailNote(null);
    const result = await emailReceipt(receipt.id);
    setEmailing(false);
    if ('error' in result) {
      setEmailNote({ text: result.error, ok: false });
      return;
    }
    setReceipt(result.receipt);
    setEmailNote({ text: `Emailed to ${result.receipt.emailed_to ?? receipt.seller_email}`, ok: true });
  }

  async function confirmVoid() {
    if (voidBusy) return;
    if (voidReason.trim().length < 3) {
      setVoidError('Say why this receipt is being voided.');
      return;
    }
    setVoidBusy(true);
    setVoidError(null);
    const result = await voidReceipt(receipt.id, voidReason, voidSaleToo);
    setVoidBusy(false);
    if ('error' in result) {
      setVoidError(result.error);
      return;
    }
    const extra = result as { orderMoved?: boolean; orderError?: string | null };
    setVoidNote(extra.orderError ?? (extra.orderMoved && trade ? `Sale ${trade.orderNumber ?? ''} moved to the Orders Recycle Bin.` : null));
    setReceipt(result.receipt);
    setDraft(null);
    setVoiding(false);
    setVoidReason('');
  }

  const photoField = isVoid ? null : (
    <IdPhotoField
      previewUrl={idPhotoUrl}
      busy={photoBusy}
      note={photoNote ?? (receipt.seller_id_photo_path && !idPhotoUrl ? { text: 'Loading the photo…', ok: true } : null)}
      onPick={(photo) => void pickPhoto(photo)}
      onRemove={() => void removePhoto()}
    />
  );

  const thumbprintField = isVoid ? null : (
    <ThumbprintField
      previewUrl={thumbprintUrl}
      busy={thumbprintBusy}
      note={thumbprintNote ?? (receipt.seller_thumbprint_path && !thumbprintUrl ? { text: 'Loading the thumbprint…', ok: true } : null)}
      onPick={(print) => void pickThumbprint(print)}
      onRemove={() => void dropThumbprint()}
    />
  );

  // On the locked form: the photo and the print show (tap to enlarge); their buttons come with Edit.
  const photoView = (
    <IdPhotoField
      viewOnly
      previewUrl={idPhotoUrl}
      note={receipt.seller_id_photo_path && !idPhotoUrl ? { text: 'Loading the photo…', ok: true } : null}
      onPick={noChange}
      onRemove={noChange}
    />
  );
  const thumbprintView = (
    <ThumbprintField
      viewOnly
      previewUrl={thumbprintUrl}
      note={receipt.seller_thumbprint_path && !thumbprintUrl ? { text: 'Loading the thumbprint…', ok: true } : null}
      onPick={noChange}
      onRemove={noChange}
    />
  );

  const startEdit = () => {
    setDraft(draftFromReceipt(receipt));
    setReceiptDate(null);
    setError(null);
    setShowPaper(false);
  };
  /** A Trade-in receipt is tied to its sale by amount: its Edit reopens BOTH halves on the Trade-in screen (2026-12-11), never this one alone. */
  const editButton = (gold: boolean) =>
    isVoid ? null : trade ? (
      trade.orderId ? <Link href={`${adminBasePath}/instant-sale/trade?edit=${trade.orderId}`} className={`${gold ? 'gold-button' : 'outline-button'} text-xs`}>Edit</Link> : null
    ) : (
      <button type="button" className={`${gold ? 'gold-button' : 'outline-button'} text-xs`} onClick={startEdit}>
        Edit
      </button>
    );
  const paperToggle = (
    <button type="button" className="outline-button text-xs" onClick={() => setShowPaper(!showPaper)}>
      {showPaper ? 'Back to the full form' : 'Printed copy'}
    </button>
  );
  const barStyle = { width: 'min(8.5in, 100%)' } as const;

  return (
    <div>
      {editing ? (
        <div className="mx-auto mb-3 flex flex-wrap items-center justify-between gap-2 border px-4 py-2.5 text-sm" style={{ ...barStyle, borderColor: '#e9d7a0', background: '#fbf5dd' }}>
          <span><strong>Editing {receipt.receipt_number}</strong> — every box can be changed.</span>
          <span className="flex flex-wrap gap-2">
            <button type="button" className="outline-button text-xs" disabled={saving} onClick={() => { setDraft(null); setError(null); }}>Cancel</button>
            <button type="button" className="gold-button text-xs" disabled={saving} onClick={() => void saveEdit()}>{saving ? 'Saving…' : 'Save changes'}</button>
          </span>
        </div>
      ) : (
        <div className="mx-auto mb-3 flex flex-wrap items-center justify-between gap-2 border bg-white px-4 py-2.5 text-sm" style={{ ...barStyle, ...cardStyle }}>
          <span>
            {showPaper ? (
              <>The shop copy of <strong>{receipt.receipt_number}</strong>, as it prints.</>
            ) : isVoid ? (
              <><strong>{receipt.receipt_number}</strong> · <span style={{ color: 'var(--color-error)' }}>Void</span> — every box as it was filled in. A void receipt cannot be changed.</>
            ) : (
              <><strong>{receipt.receipt_number}</strong> · Every box as it was filled in. Press Edit to change anything.</>
            )}
          </span>
          <span className="flex flex-wrap gap-2">
            {paperToggle}
            {editButton(true)}
          </span>
        </div>
      )}

      {editing && draft ? (
        <BuyReceiptSheet
          mode="edit"
          draft={draft}
          onChange={setDraft}
          receiptNumber={receipt.receipt_number}
          dateIso={receipt.created_at}
          datePick={isDayOnlyReceipt(receipt.created_at) ? { value: receiptDate, onChange: setReceiptDate } : undefined}
          idPhotoSlot={photoField}
          thumbprintSlot={thumbprintField} hasIdPictures={Boolean(receipt.seller_id_photo_path || receipt.seller_thumbprint_path)}
        />
      ) : showPaper ? (
        // The shop copy as it is kept on file: with the thumbprint, when there is one.
        <BuyReceiptSheet mode="print" receipt={receipt} thumbprintUrl={thumbprintUrl} />
      ) : (
        <BuyReceiptSheet
          mode="edit"
          locked
          draft={viewDraft}
          onChange={noChange}
          receiptNumber={receipt.receipt_number}
          dateIso={receipt.created_at}
          idPhotoSlot={photoView}
          thumbprintSlot={thumbprintView} hasIdPictures={Boolean(receipt.seller_id_photo_path || receipt.seller_thumbprint_path)}
          trade={viewTrade}
        />
      )}

      <div className="mx-auto mt-4 grid gap-3" style={{ width: 'min(8.5in, 100%)' }}>
        {error && (
          <p role="alert" className="border px-3 py-2 text-sm" style={{ borderColor: 'var(--color-error)', color: 'var(--color-error)', background: 'color-mix(in srgb, var(--color-error) 8%, transparent)' }}>
            {error}
          </p>
        )}

        {editing ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            {draft && (
              <SellerLanguageSwitch value={draft.sellerLanguage} onChange={(sellerLanguage) => setDraft({ ...draft, sellerLanguage })} disabled={saving} />
            )}
            <span className="flex-1" />
            <button type="button" className="outline-button text-xs" disabled={saving} onClick={() => { setDraft(null); setError(null); }}>
              Cancel
            </button>
            <button type="button" className="gold-button text-xs" disabled={saving} onClick={() => void saveEdit()}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        ) : (
          <>
            {/* The photo and print strips are on the form (locked or not); the paper shows the print, and a void one's photo here. */}
            {showPaper && isVoid && receipt.seller_id_photo_path && idPhotoUrl && (
              <div className="border bg-white p-3 text-sm" style={cardStyle}>
                <span style={hintStyle}>Seller ID photo on file</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={idPhotoUrl} alt="Seller ID" className="mt-2" style={{ width: 200, border: '1px solid #d5c697' }} />
              </div>
            )}

            <div className="border bg-white p-4" style={cardStyle}>
              <ReceiptPrintControls receipt={receipt} onChanged={setReceipt} />
            </div>

            {/* The sheriff's FinderPawn ticket (2026-12-04): copy it, mark it done. Not for a void receipt, nor
                one saved before Dec 5, 2026 (owner: nothing older is entered). */}
            {!isVoid && finderPawnApplies(receipt) && <FinderPawnCard receipt={receipt} onChanged={setReceipt} />}

            {/* Internal only: beside the paper, never part of it (lib/thank-you-note.ts). */}
            {!isVoid && thankYouNote && <ThankYouNoteCard kind="buy_receipt" id={receipt.id} initial={thankYouNote} compact />}

            {emailNote && (
              <p role={emailNote.ok ? 'status' : 'alert'} className="text-right text-sm" style={{ color: emailNote.ok ? 'var(--color-primary)' : 'var(--color-error)' }}>
                {emailNote.text}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`${adminBasePath}/buy-receipts/log`} className="outline-button text-xs">Back to the log</Link>
              <span className="flex-1" />
              {!isVoid && receipt.seller_email && (
                <button type="button" className="outline-button text-xs" disabled={emailing} onClick={() => void emailSeller()}>
                  {emailing ? 'Sending…' : receipt.emailed_at ? 'Email again' : 'Email to seller'}
                </button>
              )}
              {paperToggle}
              <Link href={`${adminBasePath}/buy-receipts?from=${receipt.id}`} className="outline-button text-xs">Duplicate</Link>
              {!isVoid && (
                <>
                  {editButton(true)}
                  <button type="button" className="outline-button text-xs" style={{ color: 'var(--color-error)', borderColor: 'var(--color-error)' }} onClick={() => setVoiding(true)}>
                    Void
                  </button>
                </>
              )}
            </div>
          </>
        )}

        {voidNote && <p role="status" className="text-right text-sm" style={{ color: 'var(--color-primary)' }}>{voidNote}</p>}
        <div className="grid gap-1 border bg-white p-4 text-sm" style={cardStyle}>
          {trade && (
            <div className="flex justify-between gap-3">
              <span style={hintStyle}>Trade-in sale</span>
              <span className="text-right">
                {formatCurrency(trade.amount)} toward{' '}
                {trade.orderId ? (
                  <Link href={`${adminBasePath}/orders/${trade.orderId}`} className="font-bold underline-offset-4 hover:underline" style={{ color: 'var(--color-primary)' }}>{trade.orderNumber ?? 'the sale'} ›</Link>
                ) : (trade.orderNumber ?? 'a sale')}
                {!isVoid && <span className="block text-xs" style={hintStyle}>Tied to the sale — Edit reopens both halves together on the Trade-in screen.</span>}
              </span>
            </div>
          )}
          <div className="flex justify-between gap-3"><span style={hintStyle}>{isDayOnlyReceipt(receipt.created_at) ? 'Receipt date, typed in later' : 'Recorded'}</span><span className="text-right">{formatReceiptDateTime(receipt.created_at)}{receipt.created_by_email ? ` by ${receipt.created_by_email}` : ''}</span></div>
          {receipt.updated_at !== receipt.created_at && (
            <div className="flex justify-between gap-3"><span style={hintStyle}>Last change</span><span className="text-right">{formatReceiptDateTime(receipt.updated_at)}{receipt.updated_by_email ? ` by ${receipt.updated_by_email}` : ''}</span></div>
          )}
          <div className="flex justify-between gap-3"><span style={hintStyle}>Email</span><span className="text-right">{receipt.emailed_at ? (
            <button
              type="button"
              onClick={() => setViewingEmail(true)}
              className="text-right underline decoration-dotted underline-offset-4 transition-colors hover:text-[var(--color-primary)] focus-visible:outline focus-visible:outline-2"
              title="View the email that went out"
            >
              Emailed to {receipt.emailed_to} · {formatReceiptDateTime(receipt.emailed_at)} <span className="font-bold" style={{ color: 'var(--color-primary)' }}>View ›</span>
            </button>
          ) : receipt.seller_email ? 'Not emailed' : 'No email address'}</span></div>
          {viewingEmail && receipt.emailed_at && (
            <EmailCopyViewer
              title="Seller's copy email"
              url={`/api/admin/buy-receipts/${receipt.id}/email-copy`}
              to={receipt.emailed_to ?? receipt.seller_email ?? ''}
              subject={null}
              sentLabel={formatReceiptDateTime(receipt.emailed_at)}
              onClose={() => setViewingEmail(false)}
            />
          )}
          <div className="flex justify-between gap-3"><span style={hintStyle}>Seller&rsquo;s copy</span><span className="text-right">{buyReceiptLanguage(receipt) === 'es' ? 'Spanish' : 'English'}</span></div>
          <div className="flex justify-between gap-3"><span style={hintStyle}>FinderPawn</span><span className="text-right">{receipt.finderpawn_entered_at ? `Done · ${formatReceiptDateTime(receipt.finderpawn_entered_at)}${receipt.finderpawn_entered_by ? ` by ${receipt.finderpawn_entered_by}` : ''}` : finderPawnApplies(receipt) ? 'Not entered yet' : isExemptBusiness(receipt.seller_business_kind) ? 'Not needed for this kind of business' : `Not needed (before ${FINDERPAWN_START_LABEL})`}</span></div>
          <div className="flex justify-between gap-3"><span style={hintStyle}>Printing</span><span className="text-right">{receiptPrintLabel(receipt)}{receipt.printed_at ? ` · last ${formatReceiptDateTime(receipt.printed_at)}` : ''}</span></div>
          {isVoid && (
            <div className="flex justify-between gap-3" style={{ color: 'var(--color-error)' }}><span>Void</span><span className="text-right">{receipt.void_reason}{receipt.voided_at ? ` · ${formatReceiptDateTime(receipt.voided_at)}` : ''}</span></div>
          )}
        </div>
      </div>

      {voiding && (
        <AdminModal title={`Void ${receipt.receipt_number}`} onClose={() => setVoiding(false)}>
          <div className="grid gap-3">
            <p className="text-sm" style={hintStyle}>
              The receipt keeps its number and stays in the log, marked VOID. It can no longer be edited and this cannot be undone. To record the corrected purchase, duplicate it.
            </p>
            <label className="block">
              <span className="form-label" style={{ color: 'var(--color-primary)' }}>Reason</span>
              <textarea className="form-field" rows={3} maxLength={BUY_RECEIPT_VOID_REASON_MAX} value={voidReason} onChange={(event) => setVoidReason(event.target.value)} />
            </label>
            {trade?.orderId && (
              <label className="flex items-start gap-2 rounded-lg border p-3 text-sm" style={{ borderColor: '#e9d7a0', background: '#fbf5dd' }}>
                <input type="checkbox" className="mt-1 h-4 w-4" style={{ accentColor: 'var(--color-primary)' }} checked={voidSaleToo} onChange={(event) => setVoidSaleToo(event.target.checked)} />
                <span>
                  This receipt paid {formatCurrency(trade.amount)} toward sale <strong>{trade.orderNumber}</strong>. <strong>Also move that sale to the Recycle Bin.</strong>
                  <span className="block text-xs" style={hintStyle}>The item stays marked sold — open the order to return it to inventory. Left unticked, the sale is not changed.</span>
                </span>
              </label>
            )}
            {voidError && <p role="alert" className="text-sm" style={{ color: 'var(--color-error)' }}>{voidError}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" className="outline-button text-xs" disabled={voidBusy} onClick={() => setVoiding(false)}>Keep it</button>
              <button type="button" className="gold-button text-xs" disabled={voidBusy} onClick={() => void confirmVoid()}>
                {voidBusy ? 'Voiding…' : 'Void this receipt'}
              </button>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
