'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  BUY_RECEIPT_ID_BUCKET,
  type BuyReceiptCopies,
  type BuyReceiptDraft,
  type BuyReceiptRow,
} from '@/lib/buy-receipts';
import type { IdPicture } from '@/lib/customer-id-file';
import { DRAFT_NOT_SAVED } from '@/lib/buy-receipt-drafts';
import type { IdReadFields } from '@/lib/buy-receipt-id-read';
import { THUMBPRINT_MAX_EDGE_PX } from '@/lib/buy-receipt-thumbprint';
import { prepareLeadPhotos } from '@/lib/lead-photo-prep';

/**
 * Browser-side calls for Admin → Buy Receipts: the admin API routes, and the
 * short-lived signed link that shows a seller's ID photo.
 */

export type ReceiptResult = { receipt: BuyReceiptRow } | { error: string };

const OFFLINE = 'Could not reach the server. Check the connection and try again.';

async function call(path: string, init: RequestInit, fallback: string): Promise<ReceiptResult> {
  try {
    const res = await fetch(path, init);
    const data = (await res.json().catch(() => ({}))) as { receipt?: BuyReceiptRow; error?: string };
    if (!res.ok || !data.receipt) return { error: data.error ?? fallback };
    return { receipt: data.receipt };
  } catch {
    return { error: OFFLINE };
  }
}

function json(method: string, body: unknown): RequestInit {
  return { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) };
}

export type CreateReceiptResult =
  | { receipt: BuyReceiptRow; emailed: boolean; emailError: string | null; mailingList: 'added' | 'failed' | null }
  | { error: string };

/**
 * `emailCopy` asks the server to email the seller their copy as part of the
 * save; `mailingList` asks it to add the seller's email to the mailing list
 * (the "Mailing list" box is ticked on the form). `receiptDate`, here and below:
 * the day picked by hand (YYYY-MM-DD), or null when the date was left alone.
 */
export async function createReceipt(
  draft: BuyReceiptDraft,
  duplicatedFrom: string | null,
  emailCopy = false,
  mailingList = false,
  receiptDate: string | null = null,
): Promise<CreateReceiptResult> {
  try {
    return await recorded(await fetch('/api/admin/buy-receipts', json('POST', { ...draft, duplicatedFrom, emailCopy, mailingList, receiptDate })));
  } catch {
    return { error: OFFLINE };
  }
}

/** The answer to a save that RECORDS a receipt: the row, and what became of the email copy and the mailing list. */
async function recorded(res: Response): Promise<CreateReceiptResult> {
  const data = (await res.json().catch(() => ({}))) as {
    receipt?: BuyReceiptRow;
    error?: string;
    emailed?: boolean;
    emailError?: string | null;
    mailingList?: string | null;
  };
  if (!res.ok || !data.receipt) return { error: data.error ?? 'Could not save the receipt.' };
  return {
    receipt: data.receipt,
    emailed: data.emailed === true,
    emailError: data.emailError ?? null,
    mailingList: data.mailingList === 'added' || data.mailingList === 'failed' ? data.mailingList : null,
  };
}

/**
 * "Save draft" (owner, 2026-10-09): the form as typed, kept under a real BUY
 * number so it can be opened and finished on any device. `id` null = the first
 * save (a new draft); otherwise the draft is saved again. Nothing is emailed
 * and nobody joins the mailing list — the two ticks are only remembered.
 */
export function saveDraftReceipt(
  draft: BuyReceiptDraft,
  options: { id: string | null; duplicatedFrom: string | null; emailCopy: boolean; mailingList: boolean; receiptDate: string | null },
): Promise<ReceiptResult> {
  const body = { ...draft, asDraft: true, emailCopy: options.emailCopy, mailingList: options.mailingList, receiptDate: options.receiptDate };
  return options.id
    ? call(`/api/admin/buy-receipts/${options.id}`, json('PUT', body), DRAFT_NOT_SAVED)
    : call('/api/admin/buy-receipts', json('POST', { ...body, duplicatedFrom: options.duplicatedFrom }), DRAFT_NOT_SAVED);
}

/** Finish a draft: the full check on the server, then it is a recorded receipt under the number it already has. */
export async function finishDraftReceipt(id: string, draft: BuyReceiptDraft, emailCopy = false, mailingList = false, receiptDate: string | null = null): Promise<CreateReceiptResult> {
  try {
    return await recorded(await fetch(`/api/admin/buy-receipts/${id}`, json('PUT', { ...draft, emailCopy, mailingList, receiptDate })));
  } catch {
    return { error: OFFLINE };
  }
}

export function emailReceipt(id: string): Promise<ReceiptResult> {
  return call(`/api/admin/buy-receipts/${id}/email`, json('POST', {}), 'The receipt could not be emailed.');
}

export function updateReceipt(id: string, draft: BuyReceiptDraft, receiptDate: string | null = null): Promise<ReceiptResult> {
  return call(`/api/admin/buy-receipts/${id}`, json('PUT', { ...draft, receiptDate }), 'Could not save the changes.');
}

export function requestPrint(id: string, copies: BuyReceiptCopies): Promise<ReceiptResult> {
  return call(`/api/admin/buy-receipts/${id}/print-request`, json('POST', copies), 'Could not send it to the printer.');
}

export function markPrinted(id: string, copies: number): Promise<ReceiptResult> {
  return call(`/api/admin/buy-receipts/${id}/printed`, json('POST', { copies }), 'Printed, but the log could not be updated.');
}

/** `alsoOrder`: a Trade-in receipt's sale goes to the Orders Recycle Bin with it (owner pick 5, 2026-11-21). */
export function voidReceipt(id: string, reason: string, alsoOrder = false): Promise<ReceiptResult> {
  return call(`/api/admin/buy-receipts/${id}/void`, json('POST', { reason, alsoOrder }), 'Could not void the receipt.');
}

/** "Done in FinderPawn" (2026-12-04): marks the receipt entered on the sheriff's site, or clears the mark. */
export function setFinderPawnDone(id: string, done: boolean): Promise<ReceiptResult> {
  return call(`/api/admin/buy-receipts/${id}/finderpawn`, json('PUT', { done }), 'Could not save the FinderPawn mark.');
}

export type DeleteReceiptResult = { deleted: true } | { error: string };

/** Removes the receipt for good. `keepId`: its ID photo and fingerprint stay on file for the person (2026-12-25); without it they go too. */
export async function deleteReceipt(id: string, keepId: boolean): Promise<DeleteReceiptResult> {
  try {
    const res = await fetch(`/api/admin/buy-receipts/${id}${keepId ? '?keep=1' : ''}`, { method: 'DELETE' });
    const data = (await res.json().catch(() => ({}))) as { deleted?: boolean; error?: string };
    if (!res.ok || data.deleted !== true) return { error: data.error ?? 'Could not delete the receipt.' };
    return { deleted: true };
  } catch {
    return { error: OFFLINE };
  }
}

/** One saved receipt, by id — the one a "Previous customer" pick fills the seller boxes from (2026-12-12). */
export function loadReceipt(id: string): Promise<ReceiptResult> {
  return call(`/api/admin/buy-receipts/${id}`, { method: 'GET', cache: 'no-store' }, 'Could not load the previous receipt.');
}

/**
 * "Previous customer" (2026-12-12): copy the seller's last ID photo and/or
 * thumbprint into this receipt's own folder (the server copies inside the
 * private bucket; nothing passes through the browser). Each may come from a
 * different record (2026-12-25), so they go one at a time and fail one at a time.
 */
export async function copyReceiptPictures(
  id: string,
  from: { idPhoto: IdPicture | null; thumbprint: IdPicture | null },
): Promise<{ receipt: BuyReceiptRow | null; photoError: string | null; thumbprintError: string | null }> {
  const copy = (source: IdPicture, which: { idPhoto: boolean; thumbprint: boolean }) =>
    call(
      `/api/admin/buy-receipts/${id}/copy-pictures`,
      json('POST', { from: source.id, kept: source.kind === 'kept', ...which }),
      'The previous picture could not be copied.',
    );
  const photo = from.idPhoto ? await copy(from.idPhoto, { idPhoto: true, thumbprint: false }) : null;
  const print = from.thumbprint ? await copy(from.thumbprint, { idPhoto: false, thumbprint: true }) : null;
  const latest = [print, photo].find((result) => result && 'receipt' in result);
  return {
    receipt: latest && 'receipt' in latest ? latest.receipt : null,
    photoError: photo && 'error' in photo ? photo.error : null,
    thumbprintError: print && 'error' in print ? print.error : null,
  };
}

export function removeIdPhoto(id: string): Promise<ReceiptResult> {
  return call(`/api/admin/buy-receipts/${id}/id-photo`, { method: 'DELETE' }, 'Could not remove the photo.');
}

export function uploadIdPhoto(id: string, photo: Blob): Promise<ReceiptResult> {
  const form = new FormData();
  form.append('photo', photo, 'seller-id.jpg');
  return call(`/api/admin/buy-receipts/${id}/id-photo`, { method: 'POST', body: form }, 'The ID photo did not upload.');
}

/**
 * A chosen file (often a phone photo of several MB) → something small enough
 * for one request. Netlify cuts a request body at 6 MB; the lead forms' shrink
 * already solves exactly this, so it is reused. The server re-encodes to WebP.
 */
export async function prepareIdPhoto(file: File): Promise<Blob> {
  const prepared = await prepareLeadPhotos([file]);
  return prepared.files[0] ?? file;
}

/**
 * "Fill form from ID": the photo goes to the server, which has the AI read it.
 * Nothing is stored by this call; the photo is uploaded later, with the receipt.
 */
export async function readIdPhoto(photo: Blob): Promise<{ fields: IdReadFields } | { error: string }> {
  const form = new FormData();
  form.append('photo', photo, 'seller-id.jpg');
  try {
    const res = await fetch('/api/admin/buy-receipts/id-read', { method: 'POST', body: form });
    const data = (await res.json().catch(() => ({}))) as { fields?: IdReadFields; error?: string };
    if (!res.ok || !data.fields) return { error: data.error ?? 'The ID could not be read. Type the details in.' };
    return { fields: data.fields };
  } catch {
    return { error: OFFLINE };
  }
}

export function removeThumbprint(id: string): Promise<ReceiptResult> {
  return call(`/api/admin/buy-receipts/${id}/thumbprint`, { method: 'DELETE' }, 'Could not remove the thumbprint.');
}

export function uploadThumbprint(id: string, print: Blob): Promise<ReceiptResult> {
  const form = new FormData();
  form.append('print', print, 'seller-thumbprint.png');
  return call(`/api/admin/buy-receipts/${id}/thumbprint`, { method: 'POST', body: form }, 'The thumbprint did not upload.');
}

/**
 * A saved print (the reader's program writes BMP) → a PNG the server can read.
 *
 * The server's encoder cannot open a BMP, and the browser can. PNG because it
 * is lossless: nothing is taken out of the ridges on the way. A chosen file
 * larger than the reader's own picture is scaled down to `THUMBPRINT_MAX_EDGE_PX`.
 * Throws when the file is not a picture this browser can open.
 */
export async function prepareThumbprint(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, THUMBPRINT_MAX_EDGE_PX / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('no canvas');
    // A print with see-through parts must not come out black on paper.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    // `toBlob` may quietly produce another type; the upload is named .png, so check.
    if (!blob || blob.type !== 'image/png') throw new Error('not a PNG');
    return blob;
  } finally {
    bitmap.close();
  }
}

/** A link to the private ID photo (or thumbprint — same bucket) that works for ten minutes, or null. */
export async function signedIdPhotoUrl(path: string | null | undefined): Promise<string | null> {
  if (!path) return null;
  const supabase = createClient();
  // Hydrate the session first, or the request goes out as anon and the bucket's policies refuse it.
  await supabase.auth.getSession();
  const { data, error } = await supabase.storage.from(BUY_RECEIPT_ID_BUCKET).createSignedUrl(path, 600);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

/** The printed ID is 3.375 in wide; 1200 px is about 350 dpi at that size. */
const ID_PRINT_MAX_EDGE = 1200;
/** The printed thumbprint is about an inch wide; the reader's own 300 × 400 passes through untouched. */
const THUMBPRINT_PRINT_MAX_EDGE = 800;

export type PrintableIdPhoto = { url: string; release: () => void };

/**
 * The ID photo prepared for PRINTING: downloaded, decoded and handed over as a
 * print-sized JPEG held in memory.
 *
 * Why not just print the signed link: the stored photo is a WebP of up to
 * 2048 px, and the browser embeds a non-JPEG in a print job as raw pixels
 * (measured 2026-09-30: a 1600 px WebP made a 4.3 MB job; a JPEG passes
 * through as it is). This also means the picture is already in memory when
 * `print()` fires, instead of depending on a hidden <img> finishing its load.
 * If anything here fails, the signed link itself is used.
 */
export function printableIdPhoto(path: string | null | undefined): Promise<PrintableIdPhoto | null> {
  return printablePicture(path, ID_PRINT_MAX_EDGE);
}

/** The seller's thumbprint prepared for printing, the same way and for the same reasons. */
export function printableThumbprint(path: string | null | undefined): Promise<PrintableIdPhoto | null> {
  return printablePicture(path, THUMBPRINT_PRINT_MAX_EDGE);
}

async function printablePicture(path: string | null | undefined, maxEdge: number): Promise<PrintableIdPhoto | null> {
  const signed = await signedIdPhotoUrl(path);
  if (!signed) return null;
  try {
    const response = await fetch(signed);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bitmap = await createImageBitmap(await response.blob());
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('no canvas');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
    // `toBlob` may quietly produce another type; only a real JPEG is worth using.
    if (!blob || blob.type !== 'image/jpeg') throw new Error('not a JPEG');
    const url = URL.createObjectURL(blob);
    return { url, release: () => URL.revokeObjectURL(url) };
  } catch {
    return { url: signed, release: () => undefined };
  }
}

/** The signed link for a receipt's ID photo (or its thumbprint — same bucket), refreshed when the path changes. */
export function useIdPhotoUrl(path: string | null | undefined): string | null {
  const [state, setState] = useState<{ path: string; url: string } | null>(null);

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    signedIdPhotoUrl(path).then((url) => {
      if (!cancelled && url) setState({ path, url });
    });
    return () => {
      cancelled = true;
    };
  }, [path]);

  return path && state?.path === path ? state.url : null;
}
