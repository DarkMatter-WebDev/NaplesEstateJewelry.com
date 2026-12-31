import { sellerPersonName } from '@/lib/buy-receipt-business';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BUY_RECEIPT_ID_BUCKET } from '@/lib/buy-receipts';
import { keptIdFolder } from '@/lib/customer-id-file';
import { isMissingKeptTable } from '@/lib/customer-lookup-server';

/**
 * "Keep the ID photo and fingerprint on file" (owner, 2026-12-25): when a buy
 * receipt is deleted, its pictures are COPIED inside the private bucket to
 * `kept/<row id>/` and a `customer_id_files` row remembers whose they are.
 * All or nothing: if any part fails, what was made is taken back and the caller
 * deletes nothing. `undo` is for a delete that then fails before the receipt's
 * own pictures are gone.
 */

type Source = {
  receipt_number: string;
  seller_name: string;
  seller_first_name: string | null;
  seller_last_name: string | null;
  seller_business_name?: string | null;
  seller_phone: string | null;
  seller_email: string | null;
  seller_id_photo_path: string | null;
  seller_thumbprint_path: string | null;
  created_at: string;
};

const NOTHING_DELETED = 'Nothing was deleted.';

export async function keepIdFromReceipt(
  admin: SupabaseClient,
  receipt: Source,
  adminEmail: string | null,
): Promise<{ undo: () => Promise<void> } | { error: string; status: number }> {
  const id = crypto.randomUUID();
  const bucket = admin.storage.from(BUY_RECEIPT_ID_BUCKET);
  const made: string[] = [];
  const removeMade = async () => {
    if (made.length === 0) return;
    const { error } = await bucket.remove(made);
    if (error) console.error('[customer-id-files] copies not removed', made, error.message);
  };

  const copy = async (from: string | null, name: string): Promise<string | null | false> => {
    if (!from) return null;
    const to = `${keptIdFolder(id)}/${name}.webp`;
    const { error } = await bucket.copy(from, to);
    if (error) {
      console.error('[customer-id-files] copy failed', error.message);
      return false;
    }
    made.push(to);
    return to;
  };

  const photo = await copy(receipt.seller_id_photo_path, 'id-photo');
  const print = photo === false ? false : await copy(receipt.seller_thumbprint_path, 'thumbprint');
  if (photo === false || print === false) {
    await removeMade();
    return { error: `The ID photo or fingerprint could not be kept. ${NOTHING_DELETED}`, status: 502 };
  }

  const { error } = await admin.from('customer_id_files').insert({
    id,
    // The ID is the person's, not the business's.
    name: sellerPersonName(receipt) ?? receipt.seller_name,
    first_name: receipt.seller_first_name,
    last_name: receipt.seller_last_name,
    phone: receipt.seller_phone,
    email: receipt.seller_email,
    id_photo_path: photo,
    thumbprint_path: print,
    receipt_number: receipt.receipt_number,
    taken_at: receipt.created_at,
    kept_by_email: adminEmail,
  });
  if (error) {
    await removeMade();
    if (isMissingKeptTable(error.message)) {
      return { error: `Keeping the ID needs its one-time database step first (customer-id-files-2026-12.sql). ${NOTHING_DELETED}`, status: 409 };
    }
    console.error('[customer-id-files] insert failed', error.message);
    return { error: `The ID photo and fingerprint could not be kept. ${NOTHING_DELETED}`, status: 500 };
  }

  return {
    undo: async () => {
      const { error: undoError } = await admin.from('customer_id_files').delete().eq('id', id);
      // The row still points at the copies: leave both rather than a row with no picture.
      if (undoError) console.error('[customer-id-files] undo failed', undoError.message);
      else await removeMade();
    },
  };
}

/**
 * Erase one kept picture for good. The object goes first and is checked to be
 * gone; then the row forgets it (or goes too, when it held nothing else). If the
 * row step fails, the picture is already gone and pressing Erase again finishes.
 */
export async function eraseKeptPicture(
  admin: SupabaseClient,
  id: string,
  picture: 'idPhoto' | 'thumbprint',
): Promise<{ receiptNumber: string } | { error: string; status: number }> {
  const what = picture === 'idPhoto' ? 'ID photo' : 'fingerprint';
  const { data: row, error: readError } = await admin
    .from('customer_id_files')
    .select('id_photo_path, thumbprint_path, receipt_number')
    .eq('id', id)
    .maybeSingle();
  if (readError) {
    console.error('[customer-id-files] erase: read failed', readError.message);
    return { error: `The ${what} could not be erased. Try again.`, status: 502 };
  }
  const path: string | null = picture === 'idPhoto' ? row?.id_photo_path : row?.thumbprint_path;
  if (!row || !path) return { error: `That ${what} is already gone. Refresh the page.`, status: 404 };

  const bucket = admin.storage.from(BUY_RECEIPT_ID_BUCKET);
  const folder = keptIdFolder(id);
  const { error: removeError } = await bucket.remove([path]);
  // Storage answers "ok" even when it removed nothing: look.
  const { data: left, error: listError } = removeError ? { data: null, error: removeError } : await bucket.list(folder, { limit: 100 });
  if (listError || left?.some((object) => `${folder}/${object.name}` === path)) {
    console.error('[customer-id-files] erase: picture not removed', listError?.message);
    return { error: `The ${what} could not be erased. Try again.`, status: 502 };
  }

  const holdsAnother = Boolean(picture === 'idPhoto' ? row.thumbprint_path : row.id_photo_path);
  const table = admin.from('customer_id_files');
  const { error } = holdsAnother
    ? await table.update(picture === 'idPhoto' ? { id_photo_path: null } : { thumbprint_path: null }).eq('id', id)
    : await table.delete().eq('id', id);
  if (error) {
    console.error('[customer-id-files] erase: row not updated', error.message);
    return { error: `The ${what} itself is erased, but its record is not. Press Erase again to finish.`, status: 500 };
  }
  return { receiptNumber: row.receipt_number };
}
