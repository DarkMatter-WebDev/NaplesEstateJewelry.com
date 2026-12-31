import { normalizePhoneNumber } from '@/lib/phone';
import { EMPTY_ID_FILE, idFileFromKept, idFileFromReceipt, mergeIdFiles, type IdFile, type KeptIdRow } from '@/lib/customer-id-file';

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
 * loaded by its id afterwards, through the admin receipt route). `idFile` names
 * WHERE the newest ID photo and fingerprint are (private-bucket paths, 2026-12-25);
 * the pictures themselves still need the admin's own signed link.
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
  /** Set on a receipt from a business: first/last are then its contact (2026-12-31). */
  seller_business_name?: string | null;
  seller_phone: string | null;
  seller_email: string | null;
  seller_id_photo_path: string | null;
  seller_thumbprint_path: string | null;
  /** Default 'recorded'. A 'void' receipt only lends its pictures: it is not a visit and lists nobody. */
  status?: string | null;
  seller_street?: string | null;
  seller_apt?: string | null;
  seller_city?: string | null;
  seller_state?: string | null;
  seller_zip?: string | null;
  created_at: string;
};

/** A person's mailing address, in the sale forms' boxes. */
export type LookupAddress = { line1: string; line2: string; city: string; state: string; zip: string };

/** A paid order, as far as the list needs it. */
export type LookupOrder = {
  id: string;
  order_number: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  /** orders.payment_method: a counter sale starts with in_store_ / remote_; anything else came through the website. */
  payment_method: string | null;
  shipping_address?: unknown;
  /** A gift ships to somebody else: its address is not this person's. */
  is_gift?: boolean | null;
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
  /** The business they sold for, newest first found; null for a person. */
  business?: string | null;
  phone: string | null;
  email: string | null;
  /** Their newest visit first. */
  visits: LookupVisit[];
  /** The newest RECORDED receipt (its seller boxes and pictures fill the buy receipt), or null for a buyer only. */
  lastReceipt: { id: string; receiptNumber: string; at: string; hasIdPhoto: boolean; hasThumbprint: boolean } | null;
  /** The newest ID photo and fingerprint on file, each from whichever record has it (2026-12-25). */
  idFile: IdFile;
  /** From their newest receipt with an address, else their newest order with one. */
  address: LookupAddress | null;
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
  business?: string | null;
  phone: string | null;
  email: string | null;
  at: string;
  /** Null: pictures kept from a deleted receipt. */
  visit: LookupVisit | null;
  receipt: LookupPerson['lastReceipt'];
  idFile: IdFile;
  address: { value: LookupAddress; fromReceipt: boolean } | null;
};

function addressOf(line1: unknown, line2: unknown, city: unknown, state: unknown, zip: unknown): LookupAddress | null {
  const text = (value: unknown) => String(value ?? '').trim();
  const address = { line1: text(line1), line2: text(line2), city: text(city), state: text(state), zip: text(zip) };
  return address.line1 && address.city ? address : null;
}

function receiptSeed(row: LookupReceipt): Seed {
  const first = row.seller_first_name ?? '';
  const last = row.seller_last_name ?? '';
  const split = first || last ? { first, last } : splitName(row.seller_name);
  const phone = phoneKey(row.seller_phone);
  const email = emailKey(row.seller_email);
  const receiptAddress = addressOf(row.seller_street, row.seller_apt, row.seller_city, row.seller_state, row.seller_zip);
  return {
    key: phone ?? email ?? nameKey(split.first, split.last) ?? `receipt:${row.id}`,
    first: split.first,
    last: split.last,
    business: row.seller_business_name ?? null,
    phone: row.seller_phone?.trim() || null,
    email: row.seller_email?.trim() || null,
    at: row.created_at,
    idFile: idFileFromReceipt(row),
    address: receiptAddress ? { value: receiptAddress, fromReceipt: true } : null,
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
  const ship = (!row.is_gift && row.shipping_address && typeof row.shipping_address === 'object' ? row.shipping_address : {}) as Record<string, unknown>;
  const shipAddress = addressOf(ship.line1, ship.line2, ship.city, ship.state, ship.postal_code);
  return {
    key: phone ?? email ?? nameKey(split.first, split.last) ?? `order:${row.id}`,
    first: split.first,
    last: split.last,
    phone: row.customer_phone?.trim() || null,
    email: row.customer_email?.trim() || null,
    at: row.created_at,
    idFile: EMPTY_ID_FILE,
    address: shipAddress ? { value: shipAddress, fromReceipt: false } : null,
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

function keptSeed(row: KeptIdRow): Seed {
  const split = row.first_name || row.last_name ? { first: row.first_name ?? '', last: row.last_name ?? '' } : splitName(row.name);
  return {
    key: phoneKey(row.phone) ?? emailKey(row.email) ?? nameKey(split.first, split.last) ?? `kept:${row.id}`,
    first: split.first,
    last: split.last,
    phone: row.phone?.trim() || null,
    email: row.email?.trim() || null,
    at: row.taken_at,
    visit: null,
    receipt: null,
    idFile: idFileFromKept(row),
    address: null,
  };
}

/**
 * Receipts, orders and kept ID pictures → people, newest visit first. Two
 * records are the same person when they share a phone; failing that an email;
 * failing that the full name — but a name never joins two records whose phones
 * (or emails) differ: since 2026-12-25 a pick shows an ID photo, and two people
 * can share a name. The newest record's spelling of the name, phone and email
 * wins, except that a blank never replaces a value.
 */
export function mergePeople(receipts: LookupReceipt[], orders: LookupOrder[], kept: KeptIdRow[] = []): LookupPerson[] {
  const isVoid = (row: LookupReceipt) => row.status === 'void';
  const newestFirst = (a: Seed, b: Seed) => b.at.localeCompare(a.at);
  const seeds = [...receipts.filter((row) => !isVoid(row)).map(receiptSeed), ...orders.map(orderSeed), ...kept.map(keptSeed)].sort(newestFirst);
  const people = new Map<string, LookupPerson>();
  // Every key a person was seen under, so a receipt with a phone and an order with only the email still meet.
  const aliases = new Map<string, string>();
  const contacts = new Map<string, { phones: Set<string>; emails: Set<string>; receiptAddress: boolean }>();

  function find(seed: Seed): string | null {
    const phone = phoneKey(seed.phone);
    const email = emailKey(seed.email);
    const byContact = (phone && aliases.get(phone)) || (email && aliases.get(email));
    if (byContact) return byContact;
    const name = nameKey(seed.first, seed.last);
    const byName = name ? aliases.get(name) : undefined;
    const known = byName ? contacts.get(byName) : undefined;
    if (!byName || !known) return null;
    const differs = (value: string | null, seen: Set<string>) => Boolean(value) && seen.size > 0 && !seen.has(value as string);
    return differs(phone, known.phones) || differs(email, known.emails) ? null : byName;
  }

  for (const seed of seeds) {
    const phone = phoneKey(seed.phone);
    const email = emailKey(seed.email);
    const name = nameKey(seed.first, seed.last);
    const found = find(seed) ?? seed.key;
    let person = people.get(found);
    let known = contacts.get(found);
    if (!person || !known) {
      person = { key: found, first: seed.first, last: seed.last, business: seed.business ?? null, phone: seed.phone, email: seed.email, visits: [], lastReceipt: null, idFile: EMPTY_ID_FILE, address: null, lastAt: seed.at };
      known = { phones: new Set(), emails: new Set(), receiptAddress: false };
      people.set(found, person);
      contacts.set(found, known);
    } else {
      // Seeds come newest first, so the person already holds the newer spelling: only fill what is still blank.
      if (!person.phone && seed.phone) person.phone = seed.phone;
      if (!person.email && seed.email) person.email = seed.email;
      if (!person.first && seed.first) person.first = seed.first;
      if (!person.last && seed.last) person.last = seed.last;
      if (!person.business && seed.business) person.business = seed.business;
    }
    if (seed.visit) person.visits.push(seed.visit);
    if (seed.receipt && !person.lastReceipt) person.lastReceipt = seed.receipt;
    person.idFile = mergeIdFiles(person.idFile, seed.idFile);
    if (seed.address && (!person.address || (seed.address.fromReceipt && !known.receiptAddress))) {
      person.address = seed.address.value;
      known.receiptAddress = seed.address.fromReceipt;
    }
    if (phone) { known.phones.add(phone); aliases.set(phone, found); }
    if (email) { known.emails.add(email); aliases.set(email, found); }
    // The newest person of a name keeps it.
    if (name && !aliases.has(name)) aliases.set(name, found);
    aliases.set(seed.key, aliases.get(seed.key) ?? found);
  }

  for (const seed of receipts.filter(isVoid).map(receiptSeed)) {
    const person = people.get(find(seed) ?? '');
    if (person) person.idFile = mergeIdFiles(person.idFile, seed.idFile);
  }

  return [...people.values()].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

/** Only the people the typed text matches: every word somewhere in the name, or the digits in the phone. */
export function filterPeople(people: LookupPerson[], query: string): LookupPerson[] {
  const { words, digits } = lookupTerms(query);
  if (digits) return people.filter((p) => (p.phone ?? '').replace(/\D/g, '').includes(digits));
  if (words.length === 0) return people;
  return people.filter((p) => {
    const hay = `${p.first} ${p.last} ${p.business ?? ''} ${p.email ?? ''}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** "Lopez, Maria Teresa" — the list's name line; "Gulf Coins (Lopez, Maria Teresa)" for a business. */
export function listName(person: Pick<LookupPerson, 'first' | 'last' | 'business'>): string {
  const name = person.last && person.first ? `${person.last}, ${person.first}` : person.last || person.first;
  if (person.business) return name ? `${person.business} (${name})` : person.business;
  return name || 'No name';
}
