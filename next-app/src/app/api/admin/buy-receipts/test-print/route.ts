import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { requireAdmin } from '@/lib/admin-auth';
import { BUY_RECEIPT_ID_BUCKET, isReceiptId } from '@/lib/buy-receipts';
import { THUMBPRINT_MAX_EDGE_PX } from '@/lib/buy-receipt-thumbprint';
import { PRODUCT_IMAGE_MAX_UPLOAD_BYTES, encodeProductImageToWebp, toOwnedBuffer } from '@/lib/product-image-encode';
import { isMissingSalePrintTable, SALE_PRINT_MESSAGES, SALE_PRINT_TABLE } from '@/lib/sale-print-requests';
import {
  TEST_PRINT_NEEDS_SQL,
  TEST_PRINT_ORDER_NUMBER,
  TEST_PRINT_PICTURE_FOLDER,
  coerceTestDraft,
  staleTestPrintPictures,
  testPrintCopies,
  testPrintPaper,
  testPrintPicturePath,
  testPrintReceipt,
} from '@/lib/buy-receipt-test-print';

/**
 * TEMPORARY (owner, 2026-12-02): "Print test (No. 1)" → the desktop printer.
 *
 * Adds ONE print request for the Print Station: a `sale_print_requests` row
 * with no order, whose paper carries the form as receipt No. 1
 * (`lib/buy-receipt-test-print.ts`). It saves no buy receipt — nothing is
 * written to `buy_receipts`, nothing is emailed. A saved draft's ID photo /
 * thumbprint paths are READ so the station can print them.
 *
 * 2026-12-03 (owner: the ID photo and thumbprint "need to print out"): a form
 * that was never saved holds them only in the laptop's browser, so they now come
 * along (multipart: `payload` JSON + `photo` + `print`). They are encoded exactly
 * as a real receipt's (WebP, verified; the thumbprint greyscale + lossless) and
 * stored in the PRIVATE `buy-receipt-ids` bucket under `test-print/` — never on
 * a receipt, never a public link. Each request first clears that folder's
 * pictures older than an hour.
 *
 * Body: `{ draft, setKey, draftId? }` (JSON, or as multipart `payload`).
 * Answers `{ request: { id, requestedAt } }`, which `SaleStationPrint` watches
 * until the station says it printed.
 */
export const runtime = 'nodejs';
export const maxDuration = 30;

type Pictures = { photo: File | null; print: File | null };

async function readBody(req: Request): Promise<{ body: Record<string, unknown>; pictures: Pictures }> {
  const none: Pictures = { photo: null, print: null };
  if (!(req.headers.get('content-type') ?? '').includes('multipart/form-data')) {
    return { body: ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>, pictures: none };
  }
  const form = await req.formData().catch(() => null);
  if (!form) return { body: {}, pictures: none };
  let body: Record<string, unknown> = {};
  try {
    body = (JSON.parse(String(form.get('payload') ?? '{}')) ?? {}) as Record<string, unknown>;
  } catch {
    body = {};
  }
  const file = (name: string) => {
    const value = form.get(name);
    return value instanceof File && value.size > 0 ? value : null;
  };
  return { body, pictures: { photo: file('photo'), print: file('print') } };
}

/** The ID photo as a real receipt stores it: WebP, checked to be WebP. */
async function encodeIdPhoto(file: File): Promise<Buffer> {
  const encoded = await encodeProductImageToWebp(Buffer.from(await file.arrayBuffer()), { quality: 82 });
  const produced = await sharp(encoded.buffer).metadata();
  if (produced.format !== 'webp') throw new Error(`encoder produced ${produced.format ?? 'unknown'}`);
  return encoded.buffer;
}

/** The thumbprint as a real receipt stores it: greyscale, LOSSLESS WebP, checked to be WebP. */
async function encodeThumbprint(file: File): Promise<Buffer> {
  // `toOwnedBuffer`: on Netlify sharp answers on a SharedArrayBuffer, which the upload refuses.
  const encoded = toOwnedBuffer(
    await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize(THUMBPRINT_MAX_EDGE_PX, THUMBPRINT_MAX_EDGE_PX, { fit: 'inside', withoutEnlargement: true })
      .greyscale()
      .webp({ lossless: true })
      .toBuffer(),
  );
  const produced = await sharp(encoded).metadata();
  if (produced.format !== 'webp') throw new Error(`encoder produced ${produced.format ?? 'unknown'}`);
  return encoded;
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;

  const { body, pictures } = await readBody(req);
  for (const file of [pictures.photo, pictures.print]) {
    if (file && file.size > PRODUCT_IMAGE_MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'That picture is too large for the test print.' }, { status: 413 });
    }
  }
  const receipt = testPrintReceipt(coerceTestDraft(body.draft), new Date().toISOString());

  // A saved draft's pictures are already in the private bucket: the station loads them by path.
  if (isReceiptId(body.draftId)) {
    const { data } = await admin.supabase
      .from('buy_receipts')
      .select('seller_id_photo_path, seller_thumbprint_path')
      .eq('id', body.draftId)
      .maybeSingle();
    receipt.seller_id_photo_path = (data?.seller_id_photo_path as string | null) ?? null;
    receipt.seller_thumbprint_path = (data?.seller_thumbprint_path as string | null) ?? null;
  }

  // An unsaved form's pictures: stored for the print only, under test-print/.
  const uploads: { kind: 'id' | 'thumbprint'; file: File }[] = [];
  if (pictures.photo && !receipt.seller_id_photo_path) uploads.push({ kind: 'id', file: pictures.photo });
  if (pictures.print && !receipt.seller_thumbprint_path) uploads.push({ kind: 'thumbprint', file: pictures.print });
  const bucket = admin.supabase.storage.from(BUY_RECEIPT_ID_BUCKET);
  const stored: string[] = [];
  if (uploads.length > 0) {
    const { data: listed } = await bucket.list(TEST_PRINT_PICTURE_FOLDER, { limit: 100 });
    const stale = staleTestPrintPictures(listed ?? [], Date.now());
    if (stale.length > 0) {
      const { error: sweepError } = await bucket.remove(stale);
      if (sweepError) console.error('[buy-receipt-test-print] old pictures not removed', sweepError.message);
    }
  }
  for (const { kind, file } of uploads) {
    const label = kind === 'id' ? 'ID photo' : 'thumbprint';
    let encoded: Buffer;
    try {
      encoded = kind === 'id' ? await encodeIdPhoto(file) : await encodeThumbprint(file);
    } catch (error) {
      console.error(`[buy-receipt-test-print] ${label} encode failed`, error instanceof Error ? error.message : error);
      if (stored.length > 0) await bucket.remove(stored);
      return NextResponse.json({ error: `The ${label} could not be read for the test print.` }, { status: 400 });
    }
    const path = testPrintPicturePath(kind, crypto.randomUUID());
    const { error: uploadError } = await bucket.upload(path, encoded, { contentType: 'image/webp', cacheControl: '0', upsert: false });
    if (uploadError) {
      console.error(`[buy-receipt-test-print] ${label} upload failed`, uploadError.message);
      if (stored.length > 0) await bucket.remove(stored);
      return NextResponse.json({ error: `The ${label} could not be sent to the desktop. Nothing was printed — try again.` }, { status: 502 });
    }
    stored.push(path);
    if (kind === 'id') receipt.seller_id_photo_path = path;
    else receipt.seller_thumbprint_path = path;
  }

  const { data, error } = await admin.supabase
    .from(SALE_PRINT_TABLE)
    .insert({
      order_id: null,
      order_number: TEST_PRINT_ORDER_NUMBER,
      customer_name: receipt.seller_name || null,
      total: receipt.total,
      paper: testPrintPaper(receipt, testPrintCopies(body.setKey)),
      requested_by: admin.user.email ?? null,
    })
    .select('id, requested_at')
    .single();

  if (error || !data) {
    console.error('[buy-receipt-test-print] request failed', error?.message);
    if (stored.length > 0) await bucket.remove(stored);
    if (error?.code === '23502') return NextResponse.json({ error: TEST_PRINT_NEEDS_SQL }, { status: 503 });
    if (isMissingSalePrintTable(error)) return NextResponse.json({ error: SALE_PRINT_MESSAGES.needsSql }, { status: 503 });
    return NextResponse.json({ error: 'Could not send the test to the desktop printer.' }, { status: 500 });
  }
  return NextResponse.json({ request: { id: data.id as string, requestedAt: data.requested_at as string } });
}
