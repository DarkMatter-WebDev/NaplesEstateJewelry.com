import { normalizePhoneNumber } from '@/lib/phone';

/**
 * "Previous customer" (owner, 2026-12-12): the one list behind the picker at the
 * top of a buy receipt's Seller section and of Instant Sale's "2. Customer".
 *
 * There is NO customers table. A person is pieced together from the records we
 * already keep — recorded buy receipts (they sold to us) and paid orders (they
 * bought from us, at the counter or on the website) — joined by phone, then by
 * email, then by the full name. The pure half lives here so it can be tested;
 * the queries are in `customer-lookup-server.ts`.
 *
 * ⛔ What a result carries is for the ADMIN screens only: an ID number never
 * leaves the server through this list (the receipt the pick fills from is
 * loaded by its id afterwards, through the admin receipt route).
 */

export const CUSTOMER_LOOKUP_MIN_CHARS = 2;
export const CUSTOMER_LOOKUP_MAX_RESULTS = 8;

/** A recorded buy receipt, as far as the list needs it. */
export type LookupReceipt = {
  id: string;
  receipt_number: string;
  seller_name: string;
  seller_first_name: string | null;
  seller_last_name: string | null;
  seller_phone: string | null;
  seller_email: string | null;
  seller_id_photo_path: string | null;
  seller_thumbprint_path: string | null;
  created_at: string;
};

/** A paid order, as far as the list needs it. */
export type LookupOrder = {
  id: string;
  order_number: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  /** orders.payment_method: a counter sale starts with in_store_ / remote_; anything else came through the website. */
  payment_method: string | null;
  created_at: string;
};

export type LookupVisit =
  | { kind: 'sold'; receiptId: string; receiptNumber: string; at: string }
  | { kind: 'bought'; orderId: string; orderNumber: string; at: string; web: boolean };

/** One person on the list. */
export type LookupPerson = {
  /** Stable within one answer: the phone, else the email, else the name. */
  key: string;
  /** "Lopez, Maria Teresa" for the list; `first` / `last` for the boxes. */
  first: string;
  last: string;
  phone: string | null;
  email: string | null;
  /** Their newest visit first. */
  visits: LookupVisit[];
  /** The newest RECORDED receipt (its seller boxes and pictures fill the buy receipt), or null for a buyer only. */
  lastReceipt: { id: string; receiptNumber: string; at: string; hasIdPhoto: boolean; hasThumbprint: boolean } | null;
  /** When they were last here, either way. */
  lastAt: string;
};

/** A usable Florida certificate on file for a person (the sale forms), as the Tax-exempt box's picker shows it. */
export type PersonCertificate = { id: string; summary: string; hasCopy: boolean };

export function phoneKey(value: string | null | undefined): string | null {
  const normalized = normalizePhoneNumber(value);
  if (!normalized) return null;
  const digits = normalized.replace(/\D/g, '');
  return digits.length >= 7 ? digits : null;
}

export function emailKey(value: string | null | undefined): string | null {
  const email = String(value ?? '').trim().toLowerCase();
  return email.includes('@') ? email : null;
}

export function nameKey(first: string, last: string): string | null {
  const name = `${first} ${last}`.replace(/\s+/g, ' ').trim().toLowerCase();
  return name ? `name:${name}` : null;
}

/** "Maria Teresa Lopez" → first "Maria Teresa", last "Lopez" (the sale forms' two boxes). */
export function splitName(full: string | null | undefined): { first: string; last: string } {
  const words = String(full ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return { first: '', last: '' };
  if (words.length === 1) return { first: words[0], last: '' };
  return { first: words.slice(0, -1).join(' '), last: words[words.length - 1] };
}

/** The search box's text → the terms every result must match (name words, or the digits of a phone). */
export function lookupTerms(query: string): { words: string[]; digits: string | null } {
  const text = String(query ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  const digits = text.replace(/\D/g, '');
  // "239 555" is a phone being typed; "lop" is a name. Three digits or more and nothing but phone punctuation = a phone.
  if (digits.length >= 3 && /^[\d\s()+.-]+$/.test(text)) return { words: [], digits };
  return { words: text.split(' ').filter(Boolean), digits: null };
}

/** An In-store or Remote sale (lib/in-store-sale.ts stores those as in_store_* / remote_*). */
export function isCounterSale(paymentMethod: string | null | undefined): boolean {
  return /^(in_store|remote)_/.test(String(paymentMethod ?? ''));
}

type Seed = {
  key: string;
  first: string;
  last: string;
  phone: string | null;
  email: string | null;
  visit: LookupVisit;
  receipt: LookupPerson['lastReceipt'];
};

function receiptSeed(row: LookupReceipt): Seed {
  const first = row.seller_first_name ?? '';
  const last = row.seller_last_name ?? '';
  const split = first || last ? { first, last } : splitName(row.seller_name);
  const phone = phoneKey(row.seller_phone);
  const email = emailKey(row.seller_email);
  return {
    key: phone ?? email ?? nameKey(split.first, split.last) ?? `receipt:${row.id}`,
    first: split.first,
    last: split.last,
    phone: row.seller_phone?.trim() || null,
    email: row.seller_email?.trim() || null,
    visit: { kind: 'sold', receiptId: row.id, receiptNumber: row.receipt_number, at: row.created_at },
    receipt: {
      id: row.id,
      receiptNumber: row.receipt_number,
      at: row.created_at,
      hasIdPhoto: Boolean(row.seller_id_photo_path),
      hasThumbprint: Boolean(row.seller_thumbprint_path),
    },
  };
}

function orderSeed(row: LookupOrder): Seed {
  const split = splitName(row.customer_name);
  const phone = phoneKey(row.customer_phone);
  const email = emailKey(row.customer_email);
  return {
    key: phone ?? email ?? nameKey(split.first, split.last) ?? `order:${row.id}`,
    first: split.first,
    last: split.last,
    phone: row.customer_phone?.trim() || null,
    email: row.customer_email?.trim() || null,
    visit: {
      kind: 'bought',
      orderId: row.id,
      orderNumber: row.order_number,
      at: row.created_at,
      web: !isCounterSale(row.payment_method),
    },
    receipt: null,
  };
}

/**
 * Receipts and orders → people, newest visit first. Two records are the same
 * person when they share a phone; failing that an email; failing that the full
 * name. The newest record's spelling of the name, phone and email wins, except
 * that a blank never replaces a value.
 */
export function mergePeople(receipts: LookupReceipt[], orders: LookupOrder[]): LookupPerson[] {
  const seeds = [...receipts.map(receiptSeed), ...orders.map(orderSeed)].sort((a, b) => b.visit.at.localeCompare(a.visit.at));
  const people = new Map<string, LookupPerson>();
  // Every key a person was seen under, so a receipt with a phone and an order with only the email still meet.
  const aliases = new Map<string, string>();

  for (const seed of seeds) {
    const keys = [seed.phone ? phoneKey(seed.phone) : null, seed.email ? emailKey(seed.email) : null, nameKey(seed.first, seed.last)].filter((k): k is string => Boolean(k));
    const found = keys.map((k) => aliases.get(k)).find((k): k is string => Boolean(k)) ?? seed.key;
    let person = people.get(found);
    if (!person) {
      person = { key: found, first: seed.first, last: seed.last, phone: seed.phone, email: seed.email, visits: [], lastReceipt: null, lastAt: seed.visit.at };
      people.set(found, person);
    } else {
      // Seeds come newest first, so the person already holds the newer spelling: only fill what is still blank.
      if (!person.phone && seed.phone) person.phone = seed.phone;
      if (!person.email && seed.email) person.email = seed.email;
      if (!person.first && seed.first) person.first = seed.first;
      if (!person.last && seed.last) person.last = seed.last;
    }
    person.visits.push(seed.visit);
    if (seed.receipt && !person.lastReceipt) person.lastReceipt = seed.receipt;
    for (const k of keys) aliases.set(k, found);
    aliases.set(seed.key, found);
  }

  return [...people.values()].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

/** Only the people the typed text matches: every word somewhere in the name, or the digits in the phone. */
export function filterPeople(people: LookupPerson[], query: string): LookupPerson[] {
  const { words, digits } = lookupTerms(query);
  if (digits) return people.filter((p) => (p.phone ?? '').replace(/\D/g, '').includes(digits));
  if (words.length === 0) return people;
  return people.filter((p) => {
    const hay = `${p.first} ${p.last} ${p.email ?? ''}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** "Lopez, Maria Teresa" — the list's name line. */
export function listName(person: Pick<LookupPerson, 'first' | 'last'>): string {
  if (person.last && person.first) return `${person.last}, ${person.first}`;
  return person.last || person.first || 'No name';
}
