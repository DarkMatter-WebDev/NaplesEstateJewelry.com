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

const RECEIPT_COLUMNS = 'id, receipt_number, seller_name, seller_first_name, seller_last_name, seller_phone, seller_email, seller_id_photo_path, seller_thumbprint_path, created_at';
const ORDER_COLUMNS = 'id, order_number, customer_name, customer_email, customer_phone, payment_method, created_at';
/** Per table, before the merge: a common surname can have many rows. */
const ROWS_PER_TABLE = 40;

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

  let receipts = admin.from('buy_receipts').select(RECEIPT_COLUMNS).eq('status', 'recorded').order('created_at', { ascending: false }).limit(ROWS_PER_TABLE);
  let orders = service.from('orders').select(ORDER_COLUMNS).eq('payment_status', 'paid').is('deleted_at', null).order('created_at', { ascending: false }).limit(ROWS_PER_TABLE);

  if (digits) {
    const pattern = digitsPattern(digits);
    receipts = receipts.ilike('seller_phone', pattern);
    orders = orders.ilike('customer_phone', pattern);
  } else {
    // Every word must appear in the name (first or last, in any order): one ilike per word on the full name.
    for (const word of words.map(safeLike).filter(Boolean)) {
      receipts = receipts.ilike('seller_name', `%${word}%`);
      orders = orders.ilike('customer_name', `%${word}%`);
    }
  }

  const [receiptResult, orderResult] = await Promise.all([receipts, orders]);
  if (receiptResult.error) console.error('[customer-lookup] receipts failed', receiptResult.error.message);
  if (orderResult.error) console.error('[customer-lookup] orders failed', orderResult.error.message);

  const people = mergePeople(
    (receiptResult.data ?? []) as unknown as LookupReceipt[],
    (orderResult.data ?? []) as unknown as LookupOrder[],
  );
  return filterPeople(people, q).slice(0, CUSTOMER_LOOKUP_MAX_RESULTS);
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
