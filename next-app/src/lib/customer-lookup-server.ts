import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  CUSTOMER_LOOKUP_MAX_RESULTS,
  CUSTOMER_LOOKUP_MIN_CHARS,
  emailKey,
  filterPeople,
  lookupTerms,
  mergePeople,
  phoneKey,
  type LookupOrder,
  type LookupPerson,
  type LookupReceipt,
  type PersonCertificate,
} from '@/lib/customer-lookup';
import {
  EMPTY_ID_FILE,
  KEPT_ID_COLUMNS,
  idFileFromKept,
  idFileFromReceipt,
  mergeIdFiles,
  type IdFile,
  type KeptIdRow,
} from '@/lib/customer-id-file';
import { certificateIsUsable, certificateSummary, hasCopyOnFile, type CertificateRow, CERTIFICATE_COLUMNS } from '@/lib/tax-exempt';

/**
 * The queries behind "Previous customer" (2026-12-12). Two clients on purpose:
 * `buy_receipts` is read with the ADMIN's request-scoped client (the table is
 * granted to `authenticated` only — supabase/buy-receipts-2026-09.sql has no
 * service_role grant, so the service client gets 42501 and the receipts
 * silently vanished from the list on the first live look, 2026-12-12); `orders`
 * and the certificates are read with the SERVICE client (`orders` has no admin
 * read policy for the authenticated role). The route has passed requireAdmin().
 *
 * Each table is asked for the rows the typed text could match (name words or
 * phone digits, ilike), then `mergePeople` joins them and `filterPeople`
 * applies the exact rule on the merged person.
 */

const RECEIPT_COLUMNS = 'id, receipt_number, seller_name, seller_first_name, seller_last_name, seller_business_name, seller_phone, seller_email, seller_id_photo_path, seller_thumbprint_path, status, seller_street, seller_apt, seller_city, seller_state, seller_zip, created_at';
const ORDER_COLUMNS = 'id, order_number, customer_name, customer_email, customer_phone, payment_method, shipping_address, is_gift, created_at';
/** Read this many at a time. Not a limit: `allRows` keeps reading until it has every match. */
const CHUNK = 1000;

type RowsResult = { data: unknown[] | null; count: number | null; error: { message: string } | null };

/**
 * EVERY row a search matches (owner, 2026-12-19: the picker must reach all
 * receipts; it used to see only the newest 40 per table). Reads on from what
 * came back, so a lower row cap on the Supabase side cannot cut it short.
 */
async function allRows<T>(read: (from: number, to: number) => PromiseLike<RowsResult>): Promise<{ rows: T[]; error: string | null }> {
  const rows: T[] = [];
  for (;;) {
    const { data, count, error } = await read(rows.length, rows.length + CHUNK - 1);
    if (error) return { rows, error: error.message };
    const got = (data ?? []) as T[];
    rows.push(...got);
    if (got.length === 0 || rows.length >= (count ?? 0)) return { rows, error: null };
  }
}

/** PostgREST's or() is a comma/paren grammar: strip what would break out of it. */
function safeLike(term: string): string {
  return term.replace(/[,()%*\\"']/g, ' ').replace(/\s+/g, ' ').trim();
}

/** The ilike pattern for the typed digits: "2395550" → "%2%3%9%5%5%5%0%" so "(239) 555-0142" matches however it was punctuated. */
function digitsPattern(digits: string): string {
  return `%${digits.split('').join('%')}%`;
}

/** `admin` = requireAdmin()'s client (reads buy_receipts); `service` = the service client (reads orders). */
export type LookupClients = { admin: SupabaseClient; service: SupabaseClient };

export async function searchPreviousCustomers({ admin, service }: LookupClients, query: string): Promise<LookupPerson[]> {
  const q = String(query ?? '').trim();
  if (q.length < CUSTOMER_LOOKUP_MIN_CHARS) return [];
  const { words, digits } = lookupTerms(q);

  const phone = digits ? digitsPattern(digits) : null;
  // Every word must appear in the name (first or last, in any order): one ilike per word on the full name.
  const names = words.map(safeLike).filter(Boolean).map((word) => `%${word}%`);

  const [receipts, orders, kept] = await Promise.all([
    allRows<LookupReceipt>((from, to) => {
      let query = admin.from('buy_receipts').select(RECEIPT_COLUMNS, { count: 'exact' }).in('status', ['recorded', 'void']);
      if (phone) query = query.ilike('seller_phone', phone);
      else for (const name of names) query = query.or(`seller_name.ilike.${name},seller_first_name.ilike.${name},seller_last_name.ilike.${name}`);
      return query.order('created_at', { ascending: false }).order('id').range(from, to);
    }),
    allRows<LookupOrder>((from, to) => {
      let query = service.from('orders').select(ORDER_COLUMNS, { count: 'exact' }).eq('payment_status', 'paid').is('deleted_at', null);
      if (phone) query = query.ilike('customer_phone', phone);
      else for (const name of names) query = query.ilike('customer_name', name);
      return query.order('created_at', { ascending: false }).order('id').range(from, to);
    }),
    // Pictures kept from deleted receipts (2026-12-25).
    allRows<KeptIdRow>((from, to) => {
      let query = admin.from('customer_id_files').select(KEPT_ID_COLUMNS, { count: 'exact' });
      if (phone) query = query.ilike('phone', phone);
      else for (const name of names) query = query.ilike('name', name);
      return query.order('taken_at', { ascending: false }).order('id').range(from, to);
    }),
  ]);
  if (kept.error && !isMissingKeptTable(kept.error)) console.error('[customer-lookup] kept ids failed', kept.error);
  if (receipts.error) console.error('[customer-lookup] receipts failed', receipts.error);
  if (orders.error) console.error('[customer-lookup] orders failed', orders.error);

  const people = mergePeople(receipts.rows, orders.rows, kept.rows);
  return filterPeople(people, q).slice(0, CUSTOMER_LOOKUP_MAX_RESULTS);
}

/** Before supabase/customer-id-files-2026-12.sql runs, nothing has been kept: that is not an error. */
export function isMissingKeptTable(message: string | null | undefined): boolean {
  return /customer_id_files/.test(message ?? '') && /(does not exist|could not find|schema cache)/i.test(message ?? '');
}

/**
 * The order page's "ID on file" (owner, mockup 2, 2026-12-25): the newest ID
 * photo and fingerprint for the order's customer. ⛔ By phone or email ONLY —
 * a matching name is not enough to show somebody's ID. `admin` = the signed-in
 * admin's own client (neither table has a service_role grant).
 */
export async function loadIdFileForContact(admin: SupabaseClient, contact: { phone: string | null; email: string | null }): Promise<IdFile> {
  const phone = phoneKey(contact.phone);
  const email = emailKey(contact.email);
  const reads: PromiseLike<IdFile>[] = [];
  const same = (rowPhone: string | null, rowEmail: string | null) => Boolean((phone && phoneKey(rowPhone) === phone) || (email && emailKey(rowEmail) === email));

  const read = (by: 'phone' | 'email', pattern: string) => {
    reads.push(
      allRows<LookupReceipt>((from, to) => admin.from('buy_receipts').select(RECEIPT_COLUMNS, { count: 'exact' }).in('status', ['recorded', 'void'])
        .ilike(`seller_${by}`, pattern).order('created_at', { ascending: false }).order('id').range(from, to))
        .then(({ rows, error }) => {
          if (error) console.error('[customer-lookup] id file receipts failed', error);
          return rows.filter((row) => same(row.seller_phone, row.seller_email)).map(idFileFromReceipt).reduce(mergeIdFiles, EMPTY_ID_FILE);
        }),
      allRows<KeptIdRow>((from, to) => admin.from('customer_id_files').select(KEPT_ID_COLUMNS, { count: 'exact' })
        .ilike(by, pattern).order('taken_at', { ascending: false }).order('id').range(from, to))
        .then(({ rows, error }) => {
          if (error && !isMissingKeptTable(error)) console.error('[customer-lookup] id file kept failed', error);
          return rows.filter((row) => same(row.phone, row.email)).map(idFileFromKept).reduce(mergeIdFiles, EMPTY_ID_FILE);
        }),
    );
  };
  if (phone) read('phone', digitsPattern(phone));
  if (email) read('email', `%${safeLike(email)}%`);
  return (await Promise.all(reads)).reduce(mergeIdFiles, EMPTY_ID_FILE);
}

/** A usable certificate on file for each person (their email, else their phone), keyed by `LookupPerson.key`. */
export async function certificatesForPeople(service: SupabaseClient, people: LookupPerson[]): Promise<Map<string, PersonCertificate>> {
  const result = new Map<string, PersonCertificate>();
  const emails = people.map((p) => emailKey(p.email)).filter((e): e is string => Boolean(e));
  const phones = people.map((p) => p.phone).filter((p): p is string => Boolean(p));
  if (emails.length === 0 && phones.length === 0) return result;

  const { data, error } = await service
    .from('tax_exempt_certificates')
    .select(CERTIFICATE_COLUMNS)
    .eq('status', 'approved')
    .eq('saved_for_reuse', true)
    .order('approved_at', { ascending: false })
    .limit(200);
  if (error) {
    console.error('[customer-lookup] certificates failed', error.message);
    return result;
  }
  const rows = ((data ?? []) as unknown as CertificateRow[]).filter((row) => certificateIsUsable(row));

  for (const person of people) {
    const email = emailKey(person.email);
    const phone = phoneKey(person.phone);
    const match = rows.find((row) => (email && emailKey(row.customer_email) === email) || (phone && phoneKey(row.customer_phone) === phone));
    if (match) result.set(person.key, { id: match.id, summary: certificateSummary(match), hasCopy: hasCopyOnFile(match) });
  }
  return result;
}
