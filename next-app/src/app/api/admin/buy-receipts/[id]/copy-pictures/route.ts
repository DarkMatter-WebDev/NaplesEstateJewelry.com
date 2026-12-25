import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import {
  BUY_RECEIPT_COLUMNS,
  BUY_RECEIPT_ID_BUCKET,
  buyReceiptIdPhotoPath,
  buyReceiptThumbprintPath,
  isReceiptId,
  type BuyReceiptRow,
} from '@/lib/buy-receipts';

/**
 * "Previous customer" on a buy receipt (owner, 2026-12-12): the seller's last
 * ID photo ("Use this ID", ticked by default) and, if the owner asks for it,
 * their last thumbprint ("Re-use last print") come along to the NEW receipt.
 *
 * POST { from: <receipt id>, kept?: true, idPhoto?: true, thumbprint?: true }
 * (`kept` = `from` is a `customer_id_files` row, the pictures of a deleted
 * receipt, 2026-12-25) COPIES the
 * object(s) inside the private bucket into this receipt's own folder, under a
 * new name, and points the row at the copies — so every receipt still owns its
 * pictures and deleting one never takes another's away. Nothing is downloaded
 * or re-encoded; the source receipt is not changed. A copy replaces this
 * receipt's own picture of that kind, whose old object is then removed.
 *
 * ⛔ The pictures stay in `buy-receipt-ids` (admin-only policies), shown only
 * through signed links — exactly as the upload routes keep them.
 */
export const runtime = 'nodejs';

type Context = { params: Promise<{ id: string }> };
type Pictures = Pick<BuyReceiptRow, 'id' | 'status' | 'seller_id_photo_path' | 'seller_thumbprint_path'>;

const notFound = (what = 'Receipt') => NextResponse.json({ error: `${what} not found.` }, { status: 404 });

export async function POST(req: Request, context: Context) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const { id } = await context.params;
  if (!isReceiptId(id)) return notFound();

  const body = (await req.json().catch(() => null)) as { from?: unknown; kept?: unknown; idPhoto?: unknown; thumbprint?: unknown } | null;
  const from = isReceiptId(body?.from) ? body.from : null;
  const fromKept = body?.kept === true;
  const wantPhoto = body?.idPhoto === true;
  const wantPrint = body?.thumbprint === true;
  if (!from || from === id || (!wantPhoto && !wantPrint)) {
    return NextResponse.json({ error: 'Nothing to copy.' }, { status: 400 });
  }

  const { data: rows } = await admin.supabase
    .from('buy_receipts')
    .select('id, status, seller_id_photo_path, seller_thumbprint_path')
    .in('id', fromKept ? [id] : [id, from]);
  const target = (rows as Pictures[] | null)?.find((row) => row.id === id);
  let source: Pick<Pictures, 'seller_id_photo_path' | 'seller_thumbprint_path'> | undefined = (rows as Pictures[] | null)?.find((row) => row.id === from);
  if (fromKept) {
    const { data: kept } = await admin.supabase.from('customer_id_files').select('id_photo_path, thumbprint_path').eq('id', from).maybeSingle();
    source = kept ? { seller_id_photo_path: kept.id_photo_path, seller_thumbprint_path: kept.thumbprint_path } : undefined;
  }
  if (!target) return notFound();
  if (!source) return notFound('Previous receipt');
  if (target.status === 'void') return NextResponse.json({ error: 'A void receipt cannot be changed.' }, { status: 409 });

  const bucket = admin.supabase.storage.from(BUY_RECEIPT_ID_BUCKET);
  const patch: Record<string, string | null> = {};
  const copied: string[] = [];
  const missing: string[] = [];

  if (wantPhoto) {
    if (!source.seller_id_photo_path) missing.push('ID photo');
    else {
      const path = buyReceiptIdPhotoPath(id, crypto.randomUUID());
      const { error } = await bucket.copy(source.seller_id_photo_path, path);
      if (error) {
        console.error('[buy-receipts] id photo copy failed', error.message);
        return NextResponse.json({ error: 'The ID photo could not be copied. The receipt itself is saved.' }, { status: 502 });
      }
      patch.seller_id_photo_path = path;
      copied.push(path);
    }
  }
  if (wantPrint) {
    if (!source.seller_thumbprint_path) missing.push('thumbprint');
    else {
      const path = buyReceiptThumbprintPath(id, crypto.randomUUID());
      const { error } = await bucket.copy(source.seller_thumbprint_path, path);
      if (error) {
        console.error('[buy-receipts] thumbprint copy failed', error.message);
        if (copied.length > 0) await bucket.remove(copied);
        return NextResponse.json({ error: 'The thumbprint could not be copied. The receipt itself is saved.' }, { status: 502 });
      }
      patch.seller_thumbprint_path = path;
      copied.push(path);
    }
  }
  if (copied.length === 0) {
    return NextResponse.json({ error: `The previous receipt has no ${missing.join(' or ')} to copy.` }, { status: 409 });
  }

  const { data, error } = await admin.supabase
    .from('buy_receipts')
    .update({ ...patch, updated_by_email: admin.user.email ?? null })
    .eq('id', id)
    .select(BUY_RECEIPT_COLUMNS)
    .single();
  if (error || !data) {
    await bucket.remove(copied);
    console.error('[buy-receipts] picture copy link failed', error?.message);
    return NextResponse.json({ error: 'The pictures could not be attached. The receipt itself is saved.' }, { status: 500 });
  }

  // This receipt's own earlier picture of the same kind is replaced: take the old object out.
  const stale = [
    patch.seller_id_photo_path ? target.seller_id_photo_path : null,
    patch.seller_thumbprint_path ? target.seller_thumbprint_path : null,
  ].filter((path): path is string => Boolean(path) && !copied.includes(path as string));
  if (stale.length > 0) {
    const { error: removeError } = await bucket.remove(stale);
    if (removeError) console.error('[buy-receipts] replaced pictures not removed', stale, removeError.message);
  }

  return NextResponse.json({ receipt: data as unknown as BuyReceiptRow, missing });
}
