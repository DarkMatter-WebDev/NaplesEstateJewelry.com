/**
 * "ID on file" (owner, mockups 1 + 2, 2026-12-25): the newest ID photo and the
 * newest fingerprint we hold for a person, each found on its own — the newest
 * receipt may have neither. They come from recorded AND void buy receipts, and
 * from `customer_id_files` (pictures kept when a receipt was deleted).
 *
 * ⛔ Admin screens only, view only on a sale: never saved on an order, never on
 * a receipt, print or email. `path` is an object in the PRIVATE bucket
 * `buy-receipt-ids`; it shows only through a signed link the admin's own
 * session asks for.
 */

export type IdPicture = {
  /** Where it is: a buy receipt's own picture, or one kept from a deleted receipt. */
  kind: 'receipt' | 'kept';
  id: string;
  receiptNumber: string;
  /** The receipt's date. */
  at: string;
  /** The name on that receipt. */
  name: string;
  path: string;
  /** On a void receipt, which is frozen: only deleting that receipt removes it. */
  onVoid?: boolean;
};

export type IdFile = { idPhoto: IdPicture | null; thumbprint: IdPicture | null };

export const EMPTY_ID_FILE: IdFile = { idPhoto: null, thumbprint: null };

/** A row of `customer_id_files`. */
export type KeptIdRow = {
  id: string;
  name: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  email: string | null;
  id_photo_path: string | null;
  thumbprint_path: string | null;
  receipt_number: string;
  taken_at: string;
};

export const KEPT_ID_COLUMNS = 'id, name, first_name, last_name, phone, email, id_photo_path, thumbprint_path, receipt_number, taken_at';

export function hasIdFile(file: IdFile | null | undefined): file is IdFile {
  return Boolean(file && (file.idPhoto || file.thumbprint));
}

const newer = (a: IdPicture | null, b: IdPicture | null): IdPicture | null => (!a ? b : !b ? a : b.at > a.at ? b : a);

/** The newest of each kind across the two. */
export function mergeIdFiles(a: IdFile, b: IdFile): IdFile {
  return { idPhoto: newer(a.idPhoto, b.idPhoto), thumbprint: newer(a.thumbprint, b.thumbprint) };
}

export function idFileFromReceipt(row: {
  id: string;
  receipt_number: string;
  seller_name: string;
  seller_id_photo_path: string | null;
  seller_thumbprint_path: string | null;
  status?: string | null;
  created_at: string;
}): IdFile {
  const base = { kind: 'receipt' as const, onVoid: row.status === 'void', id: row.id, receiptNumber: row.receipt_number, at: row.created_at, name: row.seller_name };
  return {
    idPhoto: row.seller_id_photo_path ? { ...base, path: row.seller_id_photo_path } : null,
    thumbprint: row.seller_thumbprint_path ? { ...base, path: row.seller_thumbprint_path } : null,
  };
}

export function idFileFromKept(row: KeptIdRow): IdFile {
  const base = { kind: 'kept' as const, id: row.id, receiptNumber: row.receipt_number, at: row.taken_at, name: row.name };
  return {
    idPhoto: row.id_photo_path ? { ...base, path: row.id_photo_path } : null,
    thumbprint: row.thumbprint_path ? { ...base, path: row.thumbprint_path } : null,
  };
}

/** "BUY-00031 · Nov 9, 2026" */
export function idPictureLabel(picture: Pick<IdPicture, 'receiptNumber' | 'at'>): string {
  const date = new Date(picture.at);
  if (Number.isNaN(date.getTime())) return picture.receiptNumber;
  return `${picture.receiptNumber} · ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' })}`;
}

/** A kept picture's own folder in the private bucket. */
export function keptIdFolder(id: string): string {
  return `kept/${id}`;
}
