'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import Link from 'next/link';
import type { PaperReceipt } from '@/lib/order-receipt-paper';
import type { SalePrintRequestRef } from '@/lib/sale-print-requests';
import { normalizeTradeInSaleInput, tradeInBalance } from '@/lib/trade-in-sale';
import type { SaleEditSource } from '@/lib/sale-edit';
import type { SaleEditSavedResult } from '@/components/admin/instant-sale/SaleEditParts';
import { draftContinuePath, normalizeBuyReceiptDraftSave, type BuyReceiptDraftForm } from '@/lib/buy-receipt-drafts';
import { applyIdReadToDraft } from '@/lib/buy-receipt-id-read';
import { clearSellerFill, fillSellerFromReceipt, type SellerFillKey } from '@/lib/customer-fill';
import {
  BUY_RECEIPT_ONE_PAGE_LINES,
  blankBuyReceiptDraft,
  buyReceiptLanguage,
  defaultPrintSet,
  draftFromReceipt,
  draftPaperLines,
  composeSellerName,
  draftSellerName,
  draftTotal,
  formatReceiptDate,
  formatReceiptDateTime,
  normalizeBuyReceiptInput,
  paymentsLine,
  readReceiptDate,
  type BuyReceiptDraft,
  type BuyReceiptPrintSetKey,
  type BuyReceiptRow,
} from '@/lib/buy-receipts';
import { formatCurrency } from '@/types/sales';
import { pickedFrom } from '@/components/admin/instant-sale/sale-customer-pick';
import { idPictureLabel, type IdPicture } from '@/lib/customer-id-file';
import CustomerPicker, { type PickedPerson } from '@/components/admin/CustomerPicker';
import BuyReceiptSheet from './BuyReceiptSheet';
import BuyReceiptTabs from './BuyReceiptTabs';
import IdPhotoField from './IdPhotoField';
import ReceiptPrintControls, { PrintSetSelect, printSetAllowed } from './ReceiptPrintControls';
import ThankYouNoteCard from '@/components/admin/ThankYouNoteCard';
import SellerLanguageSwitch from './SellerLanguageSwitch';
import ThumbprintField from './ThumbprintField';
import {
  copyReceiptPictures,
  createReceipt,
  emailReceipt,
  finishDraftReceipt,
  loadReceipt,
  readIdPhoto,
  removeIdPhoto,
  removeThumbprint,
  saveDraftReceipt,
  uploadIdPhoto,
  uploadThumbprint,
  useIdPhotoUrl,
} from './buy-receipt-client';

/**
 * Admin → Buy Receipts → New receipt (owner mockups 2026-09-29/30).
 *
 * The form IS the receipt: the paper with underlined fields, and one row of
 * buttons under it. Saving goes: receipt → ID photo → thumbprint → print. The
 * photo and the thumbprint (owner, 2026-10-06) are held in the browser until
 * the receipt exists, so an abandoned form leaves nothing behind in storage;
 * and one that fails to upload never costs the receipt — the after-save panel
 * says so and offers a retry.
 *
 * ("Customer input mode", 2026-10-03 — handing the tablet to the seller — was
 * removed on 2026-11-25: the owner fills the form from the ID instead.)
 *
 * "Mailing list" (owner, 2026-10-03) is the second small box beside "Email
 * copy": ticked, the email joins the mailing list when the receipt is saved.
 *
 * "Save draft" (owner, 2026-10-09: "start on ipad, then pick up and finish on
 * the laptop where i can use the thumbprint reader"): saves the form as typed
 * under a real BUY number, with nothing but the seller's name required. From
 * then on the form is LINKED to that draft (`linked`): the ID photo and the
 * thumbprint are stored the moment they are picked, "Save draft" saves it
 * again, and the three save buttons FINISH it — the full check, then a
 * recorded receipt under the same number. The same form opens a draft from the
 * Log on any device (`draftReceipt` + `draftForm`, from the page).
 *
 * "Previous customer" (owner mockup 1, approved 2026-12-12): the search line
 * under the Seller title. A pick fills the seller boxes that are still EMPTY
 * from that person's last recorded receipt (`fillSellerFromReceipt`; typed
 * boxes stay, Clear undoes only the fill) and carries two things over
 * (`carried`): the last ID photo — "Use this ID", ticked, so a COPY goes with
 * this receipt when it is saved (Retake replaces it) — and, only on "Re-use
 * last print", the last thumbprint; a fresh print stays the default. On a
 * saved draft the copies are made at once. The copying itself is the server's
 * (`copy-pictures` route): nothing passes through the browser.
 */

type Action = 'save' | 'send' | 'print';
type Saved = { receipt: BuyReceiptRow; action: 'send' | 'print' | null; setKey: BuyReceiptPrintSetKey; trade?: TradeSaved };

/** What the trade-in route answered about the SALE half (the receipt half is `Saved.receipt`). */
export type TradeSaved = {
  orderId: string;
  orderNumber: string;
  saleReceiptEmailed: boolean;
  paper: PaperReceipt | null;
  stationRequest: SalePrintRequestRef | null;
  stationError: string | null;
  linkError: string | null;
  /** The button that saved it: 'print' prints the sale's paper once the buy receipt's print is done. */
  action: Action;
  /** A reopened trade (2026-12-11): what the edit engine changed on the sale. */
  edit?: SaleEditSavedResult;
};

/** What the right-hand column of the Trade-in sale screen is given to draw. */
export type TradeSideContext = {
  /** The receipt's total — what the gold is worth. */
  tradeValue: number;
  seller: { name: string; phone: string; email: string };
  /** The paper's "Email copy" box: both receipts go to the seller's email. */
  emailCopy: boolean;
  busy: Action | null;
  error: string | null;
  save: (action: Action) => void;
  clear: () => void;
};

/**
 * The Trade-in sale screen (owner, 2026-11-21, option C): THIS form, the same
 * paper, with the sale beside it. The screen (`TradeInSaleForm`) owns the
 * sale's state and hands the form what it needs; the form owns the receipt,
 * its pictures — and the one save of both.
 */
export type BuyReceiptTradeMode = {
  /** The sale's total, or null while it is not priced yet. */
  saleTotal: (tradeValue: number) => number | null;
  /** The sale half of the request body, or why it cannot be saved yet. `tradeValue`: the receipt's total. */
  salePart: (tradeValue: number) => { value: Record<string, unknown> } | { error: string };
  /** The right-hand column (a component defined once by the screen, so it is never remounted while typing). */
  Side: ComponentType<{ context: TradeSideContext }>;
  /**
   * The sale's half of the after-save panel. `buyPrintDone`: the buy receipt's
   * automatic print (or send) has finished — "Save & print both" prints the
   * sale's paper then, so the two print windows never open on top of each other.
   */
  Saved: ComponentType<{ saved: TradeSaved; receipt: BuyReceiptRow; buyPrintDone: boolean }>;
  /** "New trade-in sale": empty the sale too. */
  onClear: () => void;
  /**
   * A reopened trade (owner decision 4, 2026-12-11): the receipt as saved opens on
   * the paper, the sale beside it; the one save PUTs both to
   * `/api/admin/trade-in-sales/<orderId>`. `editPart`: the sale as the edit
   * engine's state (which cards are which saved lines), null until priced.
   */
  edit?: { source: SaleEditSource; receipt: BuyReceiptRow; editPart: () => Record<string, unknown> | null };
};
type EmailState = { status: 'sent'; to: string } | { status: 'failed'; error: string } | null;

/** What a "Previous customer" pick brought along, and where from. */
type Carried = {
  /** "BUY-00142, Mar 3, 2026" / "NEJ-20261112-Q4R7T". */
  from: string;
  name: string;
  /** The newest of each on file, each from its own receipt (2026-12-25; lib/customer-id-file.ts). */
  idPhoto: IdPicture | null;
  thumbprint: IdPicture | null;
  /** "Use this ID" is ticked: the photo is copied to this receipt on save. */
  useIdPhoto: boolean;
  /** "Re-use last print" was pressed: the print is copied to this receipt on save. */
  useThumbprint: boolean;
};

const hintStyle = { color: 'var(--color-on-surface-variant)' } as const;
const cardStyle = { borderColor: 'var(--color-outline-variant)' } as const;

export default function BuyReceiptForm({
  adminBasePath,
  nowIso,
  initialDraft,
  duplicatedFrom = null,
  draftReceipt = null,
  draftForm = null,
  trade,
}: {
  /** The Trade-in sale screen (2026-11-21): the sale beside the paper, one save for both. */
  trade?: BuyReceiptTradeMode;
  adminBasePath: string;
  /** The server's clock at render, so the date on the blank paper matches on both sides of hydration. */
  nowIso: string;
  initialDraft?: BuyReceiptDraft;
  duplicatedFrom?: { id: string; number: string } | null;
  /** A saved draft opened to carry on with it (`?draft=<id>`), and the form it was saved with. */
  draftReceipt?: BuyReceiptRow | null;
  draftForm?: BuyReceiptDraftForm | null;
}) {
  const [draft, setDraft] = useState<BuyReceiptDraft>(() => draftForm?.draft ?? initialDraft ?? (trade?.edit ? draftFromReceipt(trade.edit.receipt) : blankBuyReceiptDraft()));
  /** The saved draft this form belongs to — or, on a reopened trade, the recorded receipt (its pictures are already stored). */
  const [linked, setLinked] = useState<BuyReceiptRow | null>(draftReceipt ?? trade?.edit?.receipt ?? null);
  /** "Change" beside the date (owner, 2026-12-31): the day of a receipt from before this system. Null = today, or the draft's own date. */
  const [receiptDate, setReceiptDate] = useState<string | null>(null);
  const [draftBusy, setDraftBusy] = useState(false);
  /** Said under the draft line after a save: only when something did not go with it. */
  const [draftNote, setDraftNote] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const [thumbprintBusy, setThumbprintBusy] = useState(false);
  const [thumbprintNote, setThumbprintNote] = useState<string | null>(null);
  // A linked draft's pictures are already in the private bucket: shown through the ten-minute signed link.
  const storedPhotoUrl = useIdPhotoUrl(linked?.seller_id_photo_path);
  const storedThumbprintUrl = useIdPhotoUrl(linked?.seller_thumbprint_path);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [thumbprint, setThumbprint] = useState<{ blob: Blob; url: string } | null>(null);
  /** "Fill form from ID" (owner, 2026-10-09): ticked on every new receipt; unticked, the photo is sent nowhere. */
  const [fillFromId, setFillFromId] = useState(true);
  const [readingId, setReadingId] = useState(false);
  const [idReadFailed, setIdReadFailed] = useState<string | null>(null);
  /** Counts the reads asked for, so an answer that arrives after the photo was replaced or removed is dropped. */
  const idReadRun = useRef(0);
  /** What the owner picked in "What to print"; null until they pick, so the default can follow the ID photo. */
  const [chosenSet, setChosenSet] = useState<BuyReceiptPrintSetKey | null>(null);
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [photoFailed, setPhotoFailed] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [thumbprintFailed, setThumbprintFailed] = useState<string | null>(null);
  const [retryingThumbprint, setRetryingThumbprint] = useState(false);
  const [emailCopy, setEmailCopy] = useState(draftForm?.emailCopy ?? false);
  const [emailState, setEmailState] = useState<EmailState>(null);
  const [emailing, setEmailing] = useState(false);
  /** "Mailing list" is ticked; acted on when the receipt is saved. */
  const [mailingList, setMailingList] = useState(draftForm?.mailingList ?? false);
  const [listState, setListState] = useState<'added' | 'failed' | null>(null);
  /** The after-save panel's automatic print (or send) of the buy receipt has finished. */
  const [buyPrintDone, setBuyPrintDone] = useState(false);
  // "Previous customer" (2026-12-12): who was picked and what came along; the boxes the pick filled.
  const [carried, setCarried] = useState<Carried | null>(null);
  const [filled, setFilled] = useState<ReadonlySet<SellerFillKey>>(() => new Set());
  const [picking, setPicking] = useState(false);
  const [copyingPrint, setCopyingPrint] = useState(false);
  const carriedPhotoUrl = useIdPhotoUrl(carried?.useIdPhoto ? carried.idPhoto?.path : null);
  const carriedPrintUrl = useIdPhotoUrl(carried?.useThumbprint ? carried.thumbprint?.path : null);
  /** The carried pictures still to be copied when this (unsaved) receipt is saved — a picture taken here wins over a carried one. */
  const carriedToCopy = carried && !linked
    ? { idPhoto: carried.useIdPhoto && !photo ? carried.idPhoto : null, thumbprint: carried.useThumbprint && !thumbprint ? carried.thumbprint : null }
    : { idPhoto: null, thumbprint: null };
  /** Any ID picture on this receipt, or going with it on save: never hidden by the business short form. */
  const hasIdPictures = Boolean(linked?.seller_id_photo_path || linked?.seller_thumbprint_path || photo || thumbprint || carriedToCopy.idPhoto || carriedToCopy.thumbprint);
  const hasPhoto = linked ? Boolean(linked.seller_id_photo_path) : photo !== null || carriedToCopy.idPhoto !== null;
  // A trade: what the gold is worth against what they buy (null until the purchase is priced).
  const tradeValue = draftTotal(draft);
  const tradeSaleTotal = trade ? trade.saleTotal(tradeValue) : null;
  const tradeSplit = tradeSaleTotal != null && tradeValue > 0 ? tradeInBalance(tradeValue, tradeSaleTotal) : null;
  // Nobody picked (or the pick needs a photo that is gone): the default — with the ID photo as soon as there is one.
  const setKey = chosenSet && printSetAllowed(chosenSet, hasPhoto) ? chosenSet : defaultPrintSet(hasPhoto);

  useEffect(() => {
    const url = photo?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [photo]);

  useEffect(() => {
    const url = thumbprint?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [thumbprint]);

  /** Any answer still on its way is for a photo (or a form) that is no longer the current one: drop it. */
  function dropIdRead() {
    idReadRun.current += 1;
    setReadingId(false);
    setIdReadFailed(null);
  }

  /** Have the AI read the ID and fill the seller boxes that are still empty. Never overwrites a box. */
  async function fillFromPhoto(blob: Blob) {
    const run = ++idReadRun.current;
    setReadingId(true);
    setIdReadFailed(null);
    const read = await readIdPhoto(blob);
    if (run !== idReadRun.current) return;
    setReadingId(false);
    if ('error' in read) {
      setIdReadFailed(read.error);
      return;
    }
    // Against the form as it is NOW: a box typed while the ID was being read stays as typed.
    setDraft((current) => applyIdReadToDraft(current, read.fields));
  }

  /**
   * A "Previous customer" was picked. Their last recorded receipt (if any) is
   * loaded and its seller boxes fill the EMPTY ones here; a buyer with no
   * receipt fills name, phone and email only. The ID photo comes along ticked;
   * the thumbprint only when "Re-use last print" is pressed. On a saved draft
   * the ID photo is copied to it right away.
   */
  async function pickCustomer(person: PickedPerson) {
    if (picking) return;
    setPicking(true);
    setError(null);
    let from = { ...blankBuyReceiptDraft(), sellerFirstName: person.first, sellerLastName: person.last, sellerPhone: person.phone ?? '', sellerEmail: person.email ?? '' };
    let next: Carried = {
      from: pickedFrom(person),
      name: `${person.first} ${person.last}`.trim(),
      idPhoto: person.idFile.idPhoto,
      thumbprint: person.idFile.thumbprint,
      // Ticked by default (owner, 2026-12-12) — unless a photo was already taken for THIS receipt.
      useIdPhoto: Boolean(person.idFile.idPhoto) && !photo && !linked?.seller_id_photo_path,
      useThumbprint: false,
    };
    if (person.lastReceipt) {
      const loaded = await loadReceipt(person.lastReceipt.id);
      if ('error' in loaded) {
        setPicking(false);
        setError(`${loaded.error} The boxes were not filled.`);
        return;
      }
      from = draftFromReceipt(loaded.receipt);
      next = {
        ...next,
        from: `${loaded.receipt.receipt_number}, ${formatReceiptDate(loaded.receipt.created_at)}`,
        name: loaded.receipt.seller_name,
      };
    }
    setDraft((current) => {
      const result = fillSellerFromReceipt(current, from, filled);
      setFilled(result.filled);
      return result.draft;
    });
    // A business short form carries no ID: the photo on file stays with their own receipts.
    const businessKindNow = from.sellerBusinessKind || draft.sellerBusinessKind;
    if (businessKindNow && businessKindNow !== 'other') next = { ...next, useIdPhoto: false };
    // A saved draft keeps its pictures in storage: the copy is made now, not at save time.
    if (linked && next.useIdPhoto) {
      next = { ...next, useIdPhoto: false };
      await storeCarried(linked.id, { idPhoto: next.idPhoto, thumbprint: null });
    }
    setCarried(next);
    setPicking(false);
  }

  /** Clear on the picker: the boxes the pick filled go back to blank; what was typed stays. The carried pictures are let go. */
  function clearCustomer() {
    setDraft((current) => clearSellerFill(current, filled));
    setFilled(new Set());
    setCarried(null);
  }

  /** Typing in a box the pick filled makes it the owner's: no tint, and a later pick leaves it alone. */
  function changeDraft(next: BuyReceiptDraft) {
    if (filled.size > 0) {
      const kept = new Set([...filled].filter((key) => next[key] === draft[key]));
      if (kept.size !== filled.size) setFilled(kept);
    }
    setDraft(next);
  }

  /** Copy the carried picture(s) from the previous receipt onto a SAVED receipt or draft (the server copies inside the bucket). */
  async function storeCarried(id: string, which: { idPhoto: IdPicture | null; thumbprint: IdPicture | null }) {
    if (which.idPhoto) setPhotoBusy(true);
    if (which.thumbprint) setCopyingPrint(true);
    const result = await copyReceiptPictures(id, which);
    if (which.idPhoto) setPhotoBusy(false);
    if (which.thumbprint) setCopyingPrint(false);
    if (result.photoError) setPhotoNote(result.photoError);
    if (result.thumbprintError) setThumbprintNote(result.thumbprintError);
    if (result.receipt) setLinked(result.receipt);
  }

  /** "Re-use last print" (owner, 2026-12-12): the previous receipt's thumbprint, copied on save — or now, on a saved draft. */
  async function reuseThumbprint() {
    if (!carried?.thumbprint) return;
    if (linked) {
      await storeCarried(linked.id, { idPhoto: null, thumbprint: carried.thumbprint });
      return;
    }
    setThumbprint(null);
    setCarried({ ...carried, useThumbprint: true });
  }

  /** On a saved draft a picked photo is stored at once, like on a saved receipt's page; before that it waits in the browser. */
  async function storePhoto(id: string, blob: Blob) {
    setPhotoBusy(true);
    setPhotoNote(null);
    const result = await uploadIdPhoto(id, blob);
    setPhotoBusy(false);
    if ('error' in result) setPhotoNote(result.error);
    else setLinked(result.receipt);
  }

  function pickPhoto(blob: Blob) {
    if (fillFromId) void fillFromPhoto(blob);
    else dropIdRead();
    // A photo taken for THIS receipt replaces the one carried over from the last visit.
    if (carried?.useIdPhoto) setCarried({ ...carried, useIdPhoto: false });
    if (linked) void storePhoto(linked.id, blob);
    else setPhoto({ blob, url: URL.createObjectURL(blob) });
  }

  async function removePhoto() {
    if (!linked) {
      dropIdRead();
      if (!photo && carried?.useIdPhoto) setCarried({ ...carried, useIdPhoto: false });
      setPhoto(null);
      return;
    }
    if (!window.confirm('Remove the ID photo from this draft? This cannot be undone.')) return;
    dropIdRead();
    setPhotoBusy(true);
    setPhotoNote(null);
    const result = await removeIdPhoto(linked.id);
    setPhotoBusy(false);
    if ('error' in result) setPhotoNote(result.error);
    else setLinked(result.receipt);
  }

  /** Ticking the box with a photo already attached reads that photo; unticking it stops a read on its way. */
  function changeFillFromId(checked: boolean) {
    setFillFromId(checked);
    if (checked && photo) void fillFromPhoto(photo.blob);
    else dropIdRead();
  }

  async function pickThumbprint(blob: Blob) {
    if (carried?.useThumbprint) setCarried({ ...carried, useThumbprint: false });
    if (!linked) {
      setThumbprint({ blob, url: URL.createObjectURL(blob) });
      return;
    }
    setThumbprintBusy(true);
    setThumbprintNote(null);
    const result = await uploadThumbprint(linked.id, blob);
    setThumbprintBusy(false);
    if ('error' in result) setThumbprintNote(result.error);
    else setLinked(result.receipt);
  }

  async function dropThumbprint() {
    if (!linked) {
      if (!thumbprint && carried?.useThumbprint) setCarried({ ...carried, useThumbprint: false });
      setThumbprint(null);
      return;
    }
    if (!window.confirm('Remove the thumbprint from this draft? This cannot be undone.')) return;
    setThumbprintBusy(true);
    setThumbprintNote(null);
    const result = await removeThumbprint(linked.id);
    setThumbprintBusy(false);
    if ('error' in result) setThumbprintNote(result.error);
    else setLinked(result.receipt);
  }

  /** The address bar follows the form: a draft's own address while it is one, the plain New receipt address otherwise. A refresh then opens the same thing. */
  function showAddress(path: string) {
    try {
      window.history.replaceState(null, '', path);
    } catch {
      // The address is a convenience; the draft is in the Log either way.
    }
  }

  /**
   * "Save draft": the seller's name is all it needs. The first save creates the
   * draft (it takes its BUY number now) and sends up the photo and thumbprint
   * held in the browser; from then on the form is linked to it.
   */
  async function saveDraft() {
    if (busy || draftBusy) return;
    const check = normalizeBuyReceiptDraftSave({ ...draft, emailCopy, mailingList });
    const dated = readReceiptDate(receiptDate);
    if ('error' in check || 'error' in dated) {
      setError('error' in check ? check.error : 'error' in dated ? dated.error : null);
      return;
    }
    setDraftBusy(true);
    setError(null);
    setDraftNote(null);
    const result = await saveDraftReceipt(draft, { id: linked?.id ?? null, duplicatedFrom: duplicatedFrom?.id ?? null, emailCopy, mailingList, receiptDate });
    if ('error' in result) {
      setError(`${result.error} ${linked ? 'The draft is as it was last saved.' : 'Try again.'}`);
      setDraftBusy(false);
      return;
    }

    let receipt = result.receipt;
    const missed: string[] = [];
    if (!linked) {
      if (photo) {
        const uploaded = await uploadIdPhoto(receipt.id, photo.blob);
        if ('error' in uploaded) missed.push('ID photo');
        else receipt = uploaded.receipt;
      }
      if (thumbprint) {
        const uploaded = await uploadThumbprint(receipt.id, thumbprint.blob);
        if ('error' in uploaded) missed.push('thumbprint');
        else receipt = uploaded.receipt;
      }
      if (carried && (carriedToCopy.idPhoto || carriedToCopy.thumbprint)) {
        const copied = await copyReceiptPictures(receipt.id, carriedToCopy);
        if (copied.photoError) missed.push('previous ID photo');
        if (copied.thumbprintError) missed.push('previous thumbprint');
        if (copied.receipt) receipt = copied.receipt;
        setCarried({ ...carried, useIdPhoto: false, useThumbprint: false });
      }
      // From here the pictures live with the draft, not in this browser.
      setPhoto(null);
      setThumbprint(null);
      showAddress(draftContinuePath(adminBasePath, receipt.id));
    }
    setLinked(receipt);
    setReceiptDate(null);
    setDraftNote(missed.length > 0 ? `The ${missed.join(' and the ')} did not upload — add ${missed.length > 1 ? 'them' : 'it'} again.` : null);
    setDraftBusy(false);
  }

  function startOver() {
    if (linked) showAddress(`${adminBasePath}/buy-receipts`);
    setLinked(null);
    setReceiptDate(null);
    setDraftNote(null);
    setPhotoNote(null);
    setThumbprintNote(null);
    setDraft(blankBuyReceiptDraft());
    setCarried(null);
    setFilled(new Set());
    setPhoto(null);
    dropIdRead();
    setFillFromId(true);
    setThumbprint(null);
    setThumbprintFailed(null);
    setChosenSet(null);
    setError(null);
    setSaved(null);
    setPhotoFailed(null);
    setEmailCopy(false);
    setEmailState(null);
    setMailingList(false);
    setListState(null);
    setBuyPrintDone(false);
  }

  /** "New trade-in sale" / "Clear" on the trade screen: both halves start over. */
  function startOverTrade() {
    startOver();
    trade?.onClear();
  }

  /**
   * The trade screen's save (owner, 2026-11-21): the receipt AND the sale in one
   * request (`/api/admin/trade-in-sales`), then — as on Buy Receipts — the ID
   * photo and the thumbprint to the saved receipt. `print` prints the buy
   * receipt here, then the sale's paper; `send` sends both to the desktop printer.
   */
  /**
   * After the receipt exists: the pictures taken here are uploaded, then the
   * carried ones (a previous receipt's ID photo / thumbprint) are copied over.
   * A failure never costs the receipt — the after-save panel offers a retry.
   */
  async function attachPictures(receipt: BuyReceiptRow): Promise<BuyReceiptRow> {
    let current = receipt;
    if (photo) {
      const uploaded = await uploadIdPhoto(current.id, photo.blob);
      if ('error' in uploaded) setPhotoFailed(uploaded.error);
      else current = uploaded.receipt;
    }
    if (thumbprint) {
      const uploaded = await uploadThumbprint(current.id, thumbprint.blob);
      if ('error' in uploaded) setThumbprintFailed(uploaded.error);
      else current = uploaded.receipt;
    }
    if (carriedToCopy.idPhoto || carriedToCopy.thumbprint) {
      const copied = await copyReceiptPictures(current.id, carriedToCopy);
      if (copied.photoError) setPhotoFailed(copied.photoError);
      if (copied.thumbprintError) setThumbprintFailed(copied.thumbprintError);
      if (copied.receipt) current = copied.receipt;
    }
    return current;
  }

  async function submitTrade(action: Action) {
    if (!trade || busy) return;
    const salePart = trade.salePart(tradeValue);
    if ('error' in salePart) {
      setError(salePart.error);
      return;
    }
    const wantsEmail = emailCopy && Boolean(draft.sellerEmail.trim());
    const wantsList = mailingList && Boolean(draft.sellerEmail.trim());
    if (trade.edit) {
      await submitTradeEdit(trade.edit, action, salePart.value, wantsEmail);
      return;
    }
    const body = {
      receipt: draft,
      sale: salePart.value,
      emailCopy: wantsEmail,
      mailingList: wantsList,
      print: action === 'print',
      sendToStation: action === 'send',
    };
    // The route's own check, run here first so the message comes without a round trip.
    const check = normalizeTradeInSaleInput(body);
    if ('error' in check) {
      setError(check.error);
      return;
    }
    setBusy(action);
    setError(null);
    let data: Record<string, unknown> | null = null;
    try {
      const response = await fetch('/api/admin/trade-in-sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      if (!response.ok || !data?.receipt) {
        setError(String(data?.error ?? 'Could not save the trade. Nothing was recorded.'));
        setBusy(null);
        return;
      }
    } catch {
      setError('Could not reach the server. Nothing was recorded — try again.');
      setBusy(null);
      return;
    }

    let receipt = data.receipt as BuyReceiptRow;
    if (wantsEmail) {
      setEmailState(
        data.emailed
          ? { status: 'sent', to: receipt.emailed_to ?? draft.sellerEmail.trim() }
          : { status: 'failed', error: String(data.emailError ?? 'The buy receipt could not be emailed.') },
      );
    }
    setListState(wantsList ? ((data.mailingList as 'added' | 'failed' | null) ?? 'failed') : null);
    receipt = await attachPictures(receipt);
    const savedWithPhoto = Boolean(receipt.seller_id_photo_path);
    const usableSet = printSetAllowed(setKey, savedWithPhoto) ? setKey : defaultPrintSet(savedWithPhoto);
    setSaved({
      receipt,
      action: action === 'save' ? null : action,
      setKey: usableSet,
      trade: {
        orderId: String(data.orderId),
        orderNumber: String(data.orderNumber),
        saleReceiptEmailed: Boolean(data.saleReceiptEmailed),
        paper: (data.paper as PaperReceipt | null) ?? null,
        stationRequest: (data.stationRequest as SalePrintRequestRef | null) ?? null,
        stationError: (data.stationError as string | null) ?? null,
        linkError: (data.linkError as string | null) ?? null,
        action,
      },
    });
    setBusy(null);
  }

  /**
   * A reopened trade's save (owner decision 4, 2026-12-11): both halves to
   * `PUT /api/admin/trade-in-sales/<orderId>` — the sale through the edit engine,
   * the receipt updated in place. "Email copy" ticked = both updated receipts
   * go out (the seller's here, the sale's through the order's own mailer).
   */
  async function submitTradeEdit(edit: NonNullable<BuyReceiptTradeMode['edit']>, action: Action, salePart: Record<string, unknown>, wantsEmail: boolean) {
    const editPart = edit.editPart();
    if (!editPart) {
      setError("What they're buying: enter the price, e.g. 1460.");
      return;
    }
    const body = { receipt: draft, sale: salePart, edit: editPart, emailCopy: wantsEmail, print: action === 'print' };
    const check = normalizeTradeInSaleInput(body);
    if ('error' in check) {
      setError(check.error);
      return;
    }
    setBusy(action);
    setError(null);
    let data: Record<string, unknown> | null = null;
    try {
      const response = await fetch(`/api/admin/trade-in-sales/${edit.source.orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      if (!response.ok || !data?.receipt) {
        setError(String(data?.error ?? 'Could not save the changes. Nothing was changed.'));
        setBusy(null);
        return;
      }
    } catch {
      setError('Could not reach the server. Nothing was changed — try again.');
      setBusy(null);
      return;
    }
    const receipt = data.receipt as BuyReceiptRow;
    const warnings: string[] = Array.isArray(data.warnings) ? (data.warnings as string[]) : [];
    if (wantsEmail) {
      setEmailState(
        data.emailed
          ? { status: 'sent', to: receipt.emailed_to ?? draft.sellerEmail.trim() }
          : { status: 'failed', error: String(data.emailError ?? 'The buy receipt could not be emailed.') },
      );
    }
    // The sale's updated receipt, the same way every reopened form sends one.
    let saleReceiptEmailed: boolean | null = null;
    if (wantsEmail) {
      const sent = await fetch(`/api/admin/orders/${edit.source.orderId}/email-invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient: draft.sellerEmail.trim(), itemDiscounts: {} }),
      }).catch(() => null);
      saleReceiptEmailed = Boolean(sent?.ok);
      if (!saleReceiptEmailed) warnings.push('Saved, but the updated sale receipt was not emailed. Send it from the order.');
    }
    setLinked(receipt);
    const savedWithPhoto = Boolean(receipt.seller_id_photo_path);
    const usableSet = printSetAllowed(setKey, savedWithPhoto) ? setKey : defaultPrintSet(savedWithPhoto);
    const paper = (data.paper as PaperReceipt | null) ?? null;
    setSaved({
      receipt,
      action: action === 'save' ? null : action,
      setKey: usableSet,
      trade: {
        orderId: edit.source.orderId,
        orderNumber: edit.source.orderNumber,
        saleReceiptEmailed: Boolean(saleReceiptEmailed),
        paper,
        stationRequest: null,
        stationError: null,
        linkError: null,
        action,
        edit: {
          changes: Array.isArray(data.changes) ? (data.changes as SaleEditSavedResult['changes']) : [],
          warnings,
          emailed: saleReceiptEmailed,
          recorded: false,
          paper,
          historySaved: data.historySaved !== false,
        },
      },
    });
    setBusy(null);
  }

  async function submit(action: Action) {
    if (busy || draftBusy) return;
    const check = normalizeBuyReceiptInput(draft);
    const dated = readReceiptDate(receiptDate);
    if ('error' in check || 'error' in dated) {
      setError('error' in check ? check.error : 'error' in dated ? dated.error : null);
      return;
    }
    const wantsEmail = emailCopy && Boolean(draft.sellerEmail.trim());
    const wantsList = mailingList && Boolean(draft.sellerEmail.trim());
    setBusy(action);
    setError(null);

    // A saved draft is FINISHED by this save (same number); anything else is a new receipt.
    const created = linked
      ? await finishDraftReceipt(linked.id, draft, wantsEmail, wantsList, receiptDate)
      : await createReceipt(draft, duplicatedFrom?.id ?? null, wantsEmail, wantsList, receiptDate);
    if ('error' in created) {
      setError(linked ? created.error : `${created.error} Nothing was saved.`);
      setBusy(null);
      return;
    }
    // No longer a draft: a refresh must not ask for one.
    if (linked) showAddress(`${adminBasePath}/buy-receipts`);

    let receipt = created.receipt;
    if (wantsEmail) {
      setEmailState(
        created.emailed
          ? { status: 'sent', to: receipt.emailed_to ?? draft.sellerEmail.trim() }
          : { status: 'failed', error: created.emailError ?? 'The receipt could not be emailed.' },
      );
    }
    setListState(wantsList ? (created.mailingList ?? 'failed') : null);
    receipt = await attachPictures(receipt);

    // The photo may have failed to upload: a with-ID choice then falls back to the plain default.
    const savedWithPhoto = Boolean(receipt.seller_id_photo_path);
    const usableSet = printSetAllowed(setKey, savedWithPhoto) ? setKey : defaultPrintSet(savedWithPhoto);
    setSaved({ receipt, action: action === 'save' ? null : action, setKey: usableSet });
    setBusy(null);
  }

  async function retryPhoto() {
    if (!saved || retrying) return;
    if (!photo && !carriedToCopy.idPhoto) return;
    setRetrying(true);
    const uploaded = photo
      ? await uploadIdPhoto(saved.receipt.id, photo.blob)
      : await copyReceiptPictures(saved.receipt.id, { idPhoto: carriedToCopy.idPhoto, thumbprint: null });
    setRetrying(false);
    if ('error' in uploaded || !uploaded.receipt) {
      setPhotoFailed('photoError' in uploaded ? uploaded.photoError : 'error' in uploaded ? uploaded.error : null);
      return;
    }
    setPhotoFailed(null);
    setSaved({ ...saved, receipt: uploaded.receipt });
  }

  async function retryThumbprint() {
    if (!saved || retryingThumbprint) return;
    if (!thumbprint && !carriedToCopy.thumbprint) return;
    setRetryingThumbprint(true);
    const uploaded = thumbprint
      ? await uploadThumbprint(saved.receipt.id, thumbprint.blob)
      : await copyReceiptPictures(saved.receipt.id, { idPhoto: null, thumbprint: carriedToCopy.thumbprint });
    setRetryingThumbprint(false);
    if ('error' in uploaded || !uploaded.receipt) {
      setThumbprintFailed('thumbprintError' in uploaded ? uploaded.thumbprintError : 'error' in uploaded ? uploaded.error : null);
      return;
    }
    setThumbprintFailed(null);
    setSaved({ ...saved, receipt: uploaded.receipt });
  }

  async function emailNow() {
    if (!saved || emailing) return;
    setEmailing(true);
    const result = await emailReceipt(saved.receipt.id);
    setEmailing(false);
    if ('error' in result) {
      setEmailState({ status: 'failed', error: result.error });
      return;
    }
    setEmailState({ status: 'sent', to: result.receipt.emailed_to ?? saved.receipt.seller_email ?? '' });
    setSaved({ ...saved, receipt: result.receipt });
  }

  const picked = readReceiptDate(receiptDate);

  // THE paper.
  const sheet = () => (
    <BuyReceiptSheet
      mode="edit"
      draft={draft}
      onChange={changeDraft}
      receiptNumber={linked?.receipt_number ?? null}
      dateIso={('createdAt' in picked && picked.createdAt) || (linked?.created_at ?? nowIso)}
      // Not on a trade: its receipt and its sale share one day.
      datePick={trade ? undefined : { value: receiptDate, onChange: setReceiptDate }}
      // Not on a reopened trade or a copy: those come filled in already.
      pickerSlot={
        trade?.edit || duplicatedFrom ? null : (
          <CustomerPicker
            variant="sheet"
            picked={carried ? { name: carried.name, from: carried.from } : null}
            onPick={(person) => void pickCustomer(person)}
            onClear={clearCustomer}
            disabled={picking || working}
          />
        )
      }
      filled={filled}
      hasIdPictures={hasIdPictures}
      idPhotoSlot={
        <IdPhotoField
          previewUrl={linked ? storedPhotoUrl : (photo?.url ?? (carriedToCopy.idPhoto ? carriedPhotoUrl : null))}
          busy={photoBusy || picking}
          note={
            photoNote
              ? { text: photoNote, ok: false }
              : idReadFailed
                ? { text: idReadFailed, ok: false }
                : linked?.seller_id_photo_path && !storedPhotoUrl
                  ? { text: 'Loading the photo…', ok: true }
                  : null
          }
          onPick={pickPhoto}
          onRemove={() => void removePhoto()}
          autoFill={{ checked: fillFromId, onChange: changeFillFromId, reading: readingId }}
          carried={
            carried?.idPhoto && !photo && !linked
              ? { from: idPictureLabel(carried.idPhoto), checked: carried.useIdPhoto, onChange: (checked) => setCarried({ ...carried, useIdPhoto: checked }) }
              : undefined
          }
        />
      }
      thumbprintSlot={
        <ThumbprintField
          previewUrl={linked ? storedThumbprintUrl : (thumbprint?.url ?? (carriedToCopy.thumbprint ? carriedPrintUrl : null))}
          busy={thumbprintBusy || copyingPrint}
          note={
            thumbprintNote
              ? { text: thumbprintNote, ok: false }
              : linked?.seller_thumbprint_path && !storedThumbprintUrl
                ? { text: 'Loading the thumbprint…', ok: true }
                : carriedToCopy.thumbprint
                  ? { text: `Re-used from ${idPictureLabel(carriedToCopy.thumbprint)}. A copy goes with this receipt when you save; Take again replaces it with a fresh print.`, ok: true }
                  : null
          }
          onPick={(print) => void pickThumbprint(print)}
          onRemove={() => void dropThumbprint()}
          reuse={
            carried?.thumbprint && !carriedToCopy.thumbprint && !thumbprint && !linked?.seller_thumbprint_path
              ? { from: idPictureLabel(carried.thumbprint), onReuse: () => void reuseThumbprint(), busy: copyingPrint }
              : undefined
          }
        />
      }
      emailCopy={emailCopy}
      onEmailCopyChange={setEmailCopy}
      mailingList={mailingList}
      onMailingListChange={setMailingList}
      trade={trade ? { credit: tradeSplit?.credit ?? null, payout: tradeSplit?.payout ?? null } : undefined}
    />
  );

  // The trade screen has its own heading: the Buy Receipts tabs do not belong there.
  const tabs = trade ? null : <BuyReceiptTabs adminBasePath={adminBasePath} active="new" />;

  if (saved) {
    const { receipt } = saved;
    const savedTrade = trade && saved.trade ? saved.trade : null;
    const receiptPanel = (
      <div className={savedTrade ? 'grid gap-4' : 'mx-auto grid max-w-xl gap-4'} role="status">
        <div className="grid justify-items-center gap-2 pt-2 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border" style={{ borderColor: 'var(--color-primary)', background: '#fbf5dd' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
          </span>
          <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>{savedTrade?.edit ? 'Buy receipt updated' : savedTrade ? 'Buy receipt saved' : 'Receipt saved'}</h2>
          <span className="text-xs" style={hintStyle}>Receipt <strong>{receipt.receipt_number}</strong></span>
        </div>

        <div className="grid gap-2 rounded-[1.25rem] border bg-white p-5 text-sm" style={cardStyle}>
          <div className="flex justify-between gap-3"><span style={hintStyle}>Date</span><span className="text-right">{formatReceiptDateTime(receipt.created_at)}</span></div>
          <div className="flex justify-between gap-3"><span style={hintStyle}>Seller</span><span className="text-right">{receipt.seller_name}</span></div>
          <div className="flex justify-between gap-3"><span style={hintStyle}>Items</span><span className="text-right">{receipt.items.length}</span></div>
          <div className="flex justify-between gap-3"><span style={hintStyle}>Paid by</span><span className="text-right">{paymentsLine(receipt.payments)}</span></div>
          <div className="flex justify-between gap-3"><span style={hintStyle}>ID photo</span><span className="text-right">{receipt.seller_id_photo_path ? 'Attached' : 'None'}</span></div>
          <div className="flex justify-between gap-3"><span style={hintStyle}>Thumbprint</span><span className="text-right">{receipt.seller_thumbprint_path ? 'Attached' : 'None'}</span></div>
          {buyReceiptLanguage(receipt) === 'es' && (
            <div className="flex justify-between gap-3"><span style={hintStyle}>Seller&rsquo;s copy</span><span className="text-right">Spanish</span></div>
          )}
          <div className="flex items-center justify-between gap-3">
            <span style={hintStyle}>Email</span>
            <span className="flex items-center gap-2 text-right">
              {emailState?.status === 'sent' ? (
                <span style={{ color: 'var(--color-primary)' }}>Emailed to {emailState.to}</span>
              ) : emailState?.status === 'failed' ? (
                <span style={{ color: 'var(--color-error)' }}>{emailState.error}</span>
              ) : (
                <span>{receipt.seller_email ? 'Not emailed' : 'No email address'}</span>
              )}
              {receipt.seller_email && emailState?.status !== 'sent' && (
                <button type="button" className="outline-button text-xs" disabled={emailing} onClick={() => void emailNow()}>
                  {emailing ? 'Sending…' : 'Email now'}
                </button>
              )}
            </span>
          </div>
          {listState && (
            <div className="flex justify-between gap-3">
              <span style={hintStyle}>Mailing list</span>
              {listState === 'added' ? (
                <span className="text-right" style={{ color: 'var(--color-primary)' }}>Added</span>
              ) : (
                <span className="text-right" style={{ color: 'var(--color-error)' }}>Could not be added — add them under Subscribers</span>
              )}
            </div>
          )}
          <div className="flex justify-between gap-3 border-t pt-3 text-xl font-bold" style={{ ...cardStyle, fontFamily: 'var(--font-headline)' }}><span>Total paid</span><span>{formatCurrency(receipt.total)}</span></div>
        </div>

        {photoFailed && (
          <div role="alert" className="grid gap-2 rounded-[1.25rem] border p-4 text-sm" style={{ borderColor: 'var(--color-error)', color: 'var(--color-error)' }}>
            <span>The receipt is saved, but the ID photo did not upload. {photoFailed}</span>
            <button type="button" className="outline-button text-xs justify-self-start" disabled={retrying} onClick={() => void retryPhoto()}>
              {retrying ? 'Uploading…' : 'Try the photo again'}
            </button>
          </div>
        )}

        {thumbprintFailed && (
          <div role="alert" className="grid gap-2 rounded-[1.25rem] border p-4 text-sm" style={{ borderColor: 'var(--color-error)', color: 'var(--color-error)' }}>
            <span>The receipt is saved, but the thumbprint did not upload. {thumbprintFailed}</span>
            <button type="button" className="outline-button text-xs justify-self-start" disabled={retryingThumbprint} onClick={() => void retryThumbprint()}>
              {retryingThumbprint ? 'Uploading…' : 'Try the thumbprint again'}
            </button>
          </div>
        )}

        <div className="rounded-[1.25rem] border bg-white p-5" style={cardStyle}>
          <ReceiptPrintControls
            receipt={receipt}
            initialSet={saved.setKey}
            autoAction={saved.action}
            onAutoDone={() => setBuyPrintDone(true)}
            onChanged={(next) => setSaved((current) => (current ? { ...current, receipt: next } : current))}
          />
        </div>

        {/* "Note for the thank-you email" (2026-11-25): typed after the save, beside the receipt — never on the paper. */}
        <ThankYouNoteCard kind="buy_receipt" id={receipt.id} initial={{ ready: true, note: '' }} />

        <div className="grid gap-2 pt-1 sm:grid-cols-2">
          {savedTrade?.edit ? (
            <button type="button" className="outline-button text-xs" onClick={() => window.location.reload()}>Edit again</button>
          ) : (
            <button type="button" className="gold-button text-xs" onClick={savedTrade ? startOverTrade : startOver}>{savedTrade ? 'New trade-in sale' : 'New receipt'}</button>
          )}
          <Link href={`${adminBasePath}/buy-receipts/${receipt.id}`} className="outline-button text-xs">Open {receipt.receipt_number}</Link>
        </div>
      </div>
    );
    return (
      <>
      {tabs}
      {savedTrade && trade ? (
        // The two records side by side: the sale (what the customer bought) and the buy receipt (the gold).
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <trade.Saved saved={savedTrade} receipt={receipt} buyPrintDone={buyPrintDone} />
          {receiptPanel}
        </div>
      ) : (
        receiptPanel
      )}
      </>
    );
  }

  const longReceipt = draftPaperLines(draft) > BUY_RECEIPT_ONE_PAGE_LINES;
  /** A save of either kind is on its way: every button waits. */
  const working = busy !== null || draftBusy;

  return (
    <>
    {tabs}
    {/* A saved draft says so, with its number and when it was last saved (a reopened trade has its own banner). */}
    {linked && !trade?.edit && (
      <p role="status" className="mx-auto mb-3 px-3 py-2 text-sm" style={{ width: 'min(8.5in, 100%)', borderRadius: '0.625rem', background: '#fbf5dd', color: '#5c4a00' }}>
        <strong>Draft {linked.receipt_number}</strong> · saved {formatReceiptDateTime(linked.updated_at)}. Open it from the Log on any device to finish it.
        {draftNote && <span className="block" style={{ color: 'var(--color-error)' }}>{draftNote}</span>}
      </p>
    )}
    {trade ? (
      // The Trade-in sale screen: the paper on the left, the sale and the one save on the right.
      <form onSubmit={(event) => event.preventDefault()} className="grid items-start gap-6 xl:grid-cols-[minmax(0,8.5in)_minmax(340px,1fr)]">
        <div className="grid gap-3">
          {sheet()}
          <div className="brs-actions-row flex flex-wrap items-center justify-end gap-2" style={{ width: 'min(8.5in, 100%)' }}>
            {longReceipt && <span className="mr-auto text-xs" style={hintStyle}>This receipt is long and may run onto a second page.</span>}
            <PrintSetSelect value={setKey} hasIdPhoto={hasPhoto} onChange={setChosenSet} disabled={working} />
            {/* On a trade it sets BOTH receipts' language: the seller's copy and the sale receipt + email (2026-11-21). */}
            <SellerLanguageSwitch label="Both receipts" value={draft.sellerLanguage} onChange={(sellerLanguage) => setDraft((current) => ({ ...current, sellerLanguage }))} disabled={working} />
          </div>
        </div>
        <div className="xl:sticky xl:top-4">
          <trade.Side
            context={{
              tradeValue,
              // The sale's customer is a person: a business's contact.
              seller: { name: draft.sellerBusinessKind ? composeSellerName(draft.sellerFirstName, '', draft.sellerLastName) : draftSellerName(draft), phone: draft.sellerPhone, email: draft.sellerEmail },
              emailCopy: emailCopy && Boolean(draft.sellerEmail.trim()),
              busy,
              error,
              save: (action) => void submitTrade(action),
              clear: startOverTrade,
            }}
          />
        </div>
      </form>
    ) : (
    <form
      // Enter in a field must never save a half-filled receipt: every action is a button.
      onSubmit={(event) => event.preventDefault()}
    >
      {duplicatedFrom && (
        <p className="mb-3 text-sm" style={hintStyle}>
          Copy of <strong>{duplicatedFrom.number}</strong>. It saves as a new receipt with its own number.
        </p>
      )}

      {sheet()}

      <div className="brs-actions mx-auto mt-4 grid gap-2" style={{ width: 'min(8.5in, 100%)' }}>
        {error && (
          <p role="alert" className="border px-3 py-2 text-sm" style={{ borderColor: 'var(--color-error)', color: 'var(--color-error)', background: 'color-mix(in srgb, var(--color-error) 8%, transparent)' }}>
            {error}
          </p>
        )}
        {longReceipt && (
          <p className="text-xs" style={hintStyle}>
            This receipt is long and may run onto a second page.
          </p>
        )}
        {/* What prints, on its own line: beside the buttons it pushed the main button onto a second row.
            "Save draft" shares this line for the same reason (measured 2026-10-09: as a fifth button in
            the row below, the gold button dropped to a second row on an iPad held upright). */}
        <div className="brs-actions-row flex flex-wrap items-center justify-end gap-2">
          <button type="button" className="brs-act-draft outline-button text-xs" disabled={working} title="Keep it to finish later, on this or another device. Only the seller's name is needed." onClick={() => void saveDraft()}>
            {draftBusy ? 'Saving…' : 'Save draft'}
          </button>
          <span className="flex-1" />
          <PrintSetSelect value={setKey} hasIdPhoto={hasPhoto} onChange={setChosenSet} disabled={working} />
          {/* Seller's copy language (owner, 2026-11-19, mockup 1). Starts on English; Español prints the
              seller's copy (and the emailed copy) in Spanish and adds the Spanish statement under the
              English one on the shop copy. Saved with the receipt, so reprints match. */}
          <SellerLanguageSwitch value={draft.sellerLanguage} onChange={(sellerLanguage) => setDraft((current) => ({ ...current, sellerLanguage }))} disabled={working} />
        </div>
        <div className="brs-actions-row flex flex-wrap items-center gap-2">
          {/* A saved draft is not cleared from here: it stays in the Log, where Delete removes it. */}
          {linked ? (
            <Link href={`${adminBasePath}/buy-receipts/log`} className="brs-act-clear outline-button text-xs">Back to the log</Link>
          ) : (
            <button type="button" className="brs-act-clear outline-button text-xs" disabled={working} onClick={startOver}>
              Clear
            </button>
          )}
          <span className="flex-1" />
          <button type="button" className="brs-act-print outline-button text-xs" disabled={working} onClick={() => void submit('print')}>
            {busy === 'print' ? 'Saving…' : 'Print here'}
          </button>
          <button type="button" className="brs-act-save outline-button text-xs" disabled={working} onClick={() => void submit('save')}>
            {busy === 'save' ? 'Saving…' : 'Save'}
          </button>
          <button type="button" className="brs-act-send gold-button text-xs" disabled={working} onClick={() => void submit('send')}>
            {busy === 'send' ? 'Saving…' : 'Save and send to desktop printer'}
          </button>
        </div>
        <p className="text-xs" style={hintStyle}>
          {linked ? 'This draft keeps its number when it is finished.' : 'The number is assigned when the receipt is saved.'} The buttons and the ID photo and thumbprint strips are not printed; the thumbprint itself prints on the shop copy only.
        </p>
      </div>
    </form>
    )}
    </>
  );
}
