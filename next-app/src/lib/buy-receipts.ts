// Admin → Buy Receipts: the counter form → a validated purchase record (pure,
// testable, safe to import from client components).
//
// Why (2026-09-30): the site records what the shop SELLS (in-store-sale.ts) but
// had no record of what it BUYS from a customer at the counter. The owner fills
// this in on a laptop beside the seller, it is saved to a log, and it prints on
// the desktop PC that has the printer (the Print Station).
//
// Rules that live here so the form, the routes, the paper and the tests agree:
// - an item's `amount` is the LINE total as typed — there is no unit price;
//   the receipt total is the sum of the amounts, recomputed on the server;
// - "Paid by" is a list. One row takes the whole total; two or more rows each
//   carry an amount and must add up to the total;
// - only the seller's name and one item are required. The paper is what gets
//   signed, so the form must never block a sale over an optional field;
// - the seller's ID photo is a PATH in a private bucket, never a URL, and it is
//   printed only on a copy the owner asked to carry it.
import {
  BUY_RECEIPT_PAYMENT_LABELS_ES,
  normalizeBuyReceiptLanguage,
  spanishDateFromDayKey,
  spanishTimeFromEnglish,
  type BuyReceiptLanguage,
} from '@/lib/buy-receipt-language';
import {
  DEFAULT_SELLER_COUNTRY,
  SELLER_EMPLOYER_MAX,
  SELLER_APT_MAX,
  SELLER_MARKS_MAX,
  SELLER_WORK_PHONE_MAX,
  SELLER_EYES,
  SELLER_GENDERS,
  SELLER_HAIR,
  SELLER_HEIGHT_MAX_IN,
  SELLER_HEIGHT_MIN_IN,
  SELLER_RACES,
  SELLER_WEIGHT_MAX_LB,
  itemMetalChoice,
  itemTypeChoice,
  normalizeKarat,
  parseGrams,
} from '@/lib/buy-receipt-details';
import { BUSINESS_KIND_UNSET, BUSINESS_NAME_MAX, BUSINESS_NUMBER_MAX, businessKind, type BusinessKind } from '@/lib/buy-receipt-business';
import { round2 } from '@/lib/checkout-pricing';
import { normalizePersonName } from '@/lib/person-name';
import { normalizePhoneNumber } from '@/lib/phone';
import { formatCurrency } from '@/types/sales';

export const BUY_RECEIPT_TIME_ZONE = 'America/New_York';
/** PRIVATE Storage bucket for seller ID photos (supabase/buy-receipts-2026-09.sql). */
export const BUY_RECEIPT_ID_BUCKET = 'buy-receipt-ids';
/** Printed on the seller's copy as the shop's signature (owner, 2026-09-30, in the cursive face of `signature-font.ts`). */
export const BUY_RECEIPT_SIGNER_NAME = 'Christopher Surette';

/** localStorage flag: this browser is the print station. An un-armed browser never polls or claims. */
export const BUY_RECEIPT_STATION_KEY = 'nej-buy-receipt-station';

/** The station page, and the short address the desktop shortcut opens (redirected in `legacy-redirects.ts`). */
export const BUY_RECEIPT_STATION_PATH = '/admin/buy-receipts/station';
export const BUY_RECEIPT_STATION_SHORT_PATH = '/admin/station';
/** Windows keeps this many characters of a shortcut's target and silently drops the rest. */
export const WINDOWS_SHORTCUT_TARGET_MAX = 259;

/**
 * What the owner pastes into Windows' Create Shortcut box on the printer PC.
 *
 * It must fit `WINDOWS_SHORTCUT_TARGET_MAX`: with the full station address it
 * was 260 characters and Windows dropped the final "n" — the shortcut opened
 * `…/statio`, a dead page (owner, 2026-10-03; an earlier count of "253" was
 * wrong). The short address brings it to 247. The length is pinned in
 * `buy-receipts.test.ts`, so it is counted by the test, never by hand.
 *
 * The two background switches stay because they are the cure for "it took a
 * minute to print": Chrome holds a covered or background window's print() and
 * slows its timers (a job sat for over a minute in the everyday Chrome,
 * 2026-09-30). `--disable-renderer-backgrounding` was dropped to fit.
 * ⛔ `%LOCALAPPDATA%\NEJStation` must not change: the station's sign-in and its
 * "this computer is the station" flag live in that Chrome profile.
 */
export function stationShortcutTarget(siteUrl: string): string {
  return (
    '"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" '
    + '--user-data-dir="%LOCALAPPDATA%\\NEJStation" '
    + '--kiosk-printing '
    + '--disable-backgrounding-occluded-windows --disable-background-timer-throttling '
    + `--app=${siteUrl.replace(/\/$/, '')}${BUY_RECEIPT_STATION_SHORT_PATH}`
  );
}

export const BUY_RECEIPT_ID_TYPES = ['Driver license', 'State ID', 'Passport', 'Military ID', 'Other'] as const;
export type BuyReceiptIdType = (typeof BUY_RECEIPT_ID_TYPES)[number];

/**
 * How the seller was paid, in the order the form lists them: cash and check
 * first, then the payment apps together. Cash App and PayPal joined on
 * 2026-10-03 (owner). The database keeps `payments` as a free list, so a new
 * method here needs no SQL.
 */
export const BUY_RECEIPT_PAYMENT_METHODS = ['cash', 'check', 'zelle', 'venmo', 'cashapp', 'paypal', 'bank_transfer', 'store_credit'] as const;
/**
 * "Trade-in credit toward a purchase" (owner, 2026-11-21, Trade-in sale): the
 * gold was paid for with credit on a sale recorded at the same counter. It is
 * NOT in the form's list above — only the Trade-in sale screen writes it, as
 * the FIRST payment, carrying the sale's order number (`reference`) and order
 * id (`order_id`). See `lib/trade-in-sale.ts`.
 */
export const BUY_RECEIPT_TRADE_CREDIT = 'trade_credit' as const;
export type BuyReceiptPaymentMethod = (typeof BUY_RECEIPT_PAYMENT_METHODS)[number] | typeof BUY_RECEIPT_TRADE_CREDIT;

export const BUY_RECEIPT_PAYMENT_LABELS: Record<BuyReceiptPaymentMethod, string> = {
  cash: 'Cash',
  check: 'Check',
  zelle: 'Zelle',
  venmo: 'Venmo',
  cashapp: 'Cash App',
  paypal: 'PayPal',
  bank_transfer: 'Bank transfer',
  store_credit: 'Store credit / trade',
  trade_credit: 'Trade-in credit',
};

/**
 * Printed above the seller's signature. Owner-approved mockup wording
 * (2026-09-29); the owner confirms it with their attorney before relying on it.
 */
export const BUY_RECEIPT_ATTESTATION =
  'I certify that I am the lawful owner of the items listed above, that they are not stolen or subject to any lien, '
  + 'and that I have the right to sell them. I am 18 years of age or older.';

/**
 * The same statement in the third person, for the emailed copy — "I certify" under the
 * owner's printed signature read as if the owner were certifying (owner, 2026-09-30).
 */
export const BUY_RECEIPT_ATTESTATION_SELLER =
  'The seller certifies that they are the lawful owner of the items listed above, that the items are not stolen or '
  + 'subject to any lien, that they have the right to sell them, and that they are 18 years of age or older.';

export const BUY_RECEIPT_MAX_ITEMS = 20;
/** Item rows a form starts with. Owner, 2026-09-30: one, not three — "+ Add item" adds more. */
export const BUY_RECEIPT_FORM_ROWS = 1;
export const BUY_RECEIPT_MAX_PAYMENTS = 4;
export const BUY_AMOUNT_MAX = 250_000;
export const BUY_QTY_MAX = 999;
export const BUY_RECEIPT_DESCRIPTION_MAX = 200;
export const BUY_RECEIPT_NOTES_MAX = 500;
export const BUY_RECEIPT_REFERENCE_MAX = 30;
export const BUY_RECEIPT_VOID_REASON_MAX = 300;
export const SELLER_NAME_PART_MAX = 60;
export const SELLER_ID_NUMBER_MAX = 30;
/** Item rows + note lines past this usually push the signatures onto a second page. */
export const BUY_RECEIPT_ONE_PAGE_LINES = 16;

export const BUY_RECEIPT_STATION_POLL_MS = 3_000;
export const BUY_RECEIPT_STATION_BACKOFF_MAX_MS = 30_000;
/** A claim older than this belongs to a station tab that died mid-print; another tab may take it. */
export const BUY_RECEIPT_CLAIM_STALE_MS = 90_000;
export const BUY_RECEIPT_PRINT_WATCHDOG_MS = 20_000;

/**
 * What one "send to printer" produces (owner, 2026-09-30):
 * - the SHOP copy: blank signature lines, signed by hand by both, kept on file
 *   (`plain`, or `withId` when it carries the seller's ID photo);
 * - the SELLER'S copy: the owner's signature printed, no seller line, handed over.
 */
export const BUY_RECEIPT_PRINT_SETS = {
  shop_and_seller: { label: "Shop copy + seller's copy", plain: 1, withId: 0, seller: 1 },
  shop_id_and_seller: { label: "Shop copy with ID photo + seller's copy", plain: 0, withId: 1, seller: 1 },
  shop_only: { label: 'Shop copy only', plain: 1, withId: 0, seller: 0 },
  shop_id_only: { label: 'Shop copy with ID photo only', plain: 0, withId: 1, seller: 0 },
  seller_only: { label: "Seller's copy only", plain: 0, withId: 0, seller: 1 },
} as const;
export type BuyReceiptPrintSetKey = keyof typeof BUY_RECEIPT_PRINT_SETS;
export const BUY_RECEIPT_PRINT_SET_KEYS = Object.keys(BUY_RECEIPT_PRINT_SETS) as BuyReceiptPrintSetKey[];
export const BUY_RECEIPT_DEFAULT_PRINT_SET: BuyReceiptPrintSetKey = 'shop_and_seller';
/** The default once a receipt has an ID photo (owner, 2026-10-06): the shop copy carries it. */
export const BUY_RECEIPT_DEFAULT_PRINT_SET_WITH_ID: BuyReceiptPrintSetKey = 'shop_id_and_seller';

/**
 * What prints when nobody chose: a shop copy and a seller's copy — and the shop
 * copy is the one WITH the ID photo as soon as the receipt has a photo (owner,
 * 2026-10-06: "switch the default to with-ID when there's a photo"; a
 * thumbprint always comes with an ID photo, and the two belong side by side on
 * the copy kept on file). The form, the print panel, the Log's quick buttons
 * and a print request that names no copies all ask this one function.
 */
export function defaultPrintSet(hasIdPhoto: boolean): BuyReceiptPrintSetKey {
  return hasIdPhoto ? BUY_RECEIPT_DEFAULT_PRINT_SET_WITH_ID : BUY_RECEIPT_DEFAULT_PRINT_SET;
}

/** Shop copies without / with the ID photo, and seller's copies. */
export type BuyReceiptCopies = { plain: number; withId: number; seller: number };

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isInteger(n)) return fallback;
  return Math.min(Math.max(n, min), max);
}

/**
 * The copies a print request may ask for. A shop copy with the ID photo is
 * impossible without a photo, so it becomes a plain shop copy — and a request
 * that would print nothing becomes one shop copy rather than silently doing nothing.
 */
export function resolvePrintCopies(input: unknown, hasIdPhoto: boolean): BuyReceiptCopies {
  const source = (input ?? {}) as Record<string, unknown>;
  // A request that names no copies at all gets the default set for this receipt (with the ID photo
  // when it has one). One that names some keeps the old per-count fallback, so a half-filled
  // request can never add a copy nobody asked for.
  const named = ['plain', 'withId', 'seller'].some((key) => source[key] !== undefined && source[key] !== null);
  const fallback = BUY_RECEIPT_PRINT_SETS[named ? BUY_RECEIPT_DEFAULT_PRINT_SET : defaultPrintSet(hasIdPhoto)];
  let plain = clampInt(source.plain, 0, 3, fallback.plain);
  let withId = clampInt(source.withId, 0, 2, fallback.withId);
  const seller = clampInt(source.seller, 0, 3, fallback.seller);
  if (!hasIdPhoto) {
    plain = Math.min(3, plain + withId);
    withId = 0;
  }
  if (plain + withId + seller === 0) plain = 1;
  return { plain, withId, seller };
}

/**
 * One line bought. `type` / `metal` / `karat` / `grams` (2026-12-04, FinderPawn)
 * are present only when recorded — an older line has none of them. They print
 * on the SHOP copy only (`itemDetailLine`); the seller's copy shows the description.
 */
export type BuyReceiptItem = {
  qty: number;
  description: string;
  amount: number;
  /** A `BUY_ITEM_TYPES` key. */
  type?: string | null;
  /** A `BUY_ITEM_METALS` key. */
  metal?: string | null;
  karat?: string | null;
  grams?: number | null;
};
/** `order_id`: only on a `trade_credit` payment — the sale the credit went toward (its number is the `reference`). */
export type BuyReceiptPayment = { method: BuyReceiptPaymentMethod; reference: string | null; amount: number; order_id?: string | null };
/** `draft` (2026-10-09): saved to be finished later, on any device — see `buy-receipt-drafts.ts`. */
export type BuyReceiptStatus = 'draft' | 'recorded' | 'void';

/** The form's state: every field a string, exactly as typed. */
export type BuyReceiptDraftItem = {
  qty: string;
  description: string;
  amount: string;
  type: string;
  metal: string;
  karat: string;
  /** Grams, as typed. */
  grams: string;
};
export type BuyReceiptDraftPayment = { method: string; reference: string; amount: string };
/**
 * The seller section (mockup 2, 2026-12-04): the name in three boxes, ONE ID
 * number box (the full number is kept; the paper prints its last 4), and the
 * details FinderPawn asks for, kept internally and never printed.
 */
export type BuyReceiptDraft = {
  /** '' = a person; a `BUSINESS_KINDS` key, or 'choose' while Business is ticked and no kind is picked (2026-12-31). */
  sellerBusinessKind: string;
  sellerBusinessName: string;
  /** Dealer or resale certificate number (shop copy only). */
  sellerBusinessNumber: string;
  sellerLastName: string;
  sellerFirstName: string;
  sellerMiddleName: string;
  sellerPhone: string;
  sellerEmail: string;
  sellerStreet: string;
  sellerCity: string;
  sellerState: string;
  sellerZip: string;
  sellerIdType: string;
  /** The full ID number as typed (or read off the card). Up to 4 characters = only the last 4 are known. */
  sellerIdNumber: string;
  /** Two letters: the state that issued the ID. */
  sellerIdIssuedBy: string;
  /** Two letters (ISO), starts 'US'. */
  sellerCountry: string;
  /** `SELLER_GENDERS` code. */
  sellerGender: string;
  /** `SELLER_RACES` code — the owner picks it; never read off a card. */
  sellerRace: string;
  /** Total inches, as the Height list's value ("64" = 5' 04"). */
  sellerHeight: string;
  /** Pounds, as typed. */
  sellerWeight: string;
  sellerHair: string;
  sellerEyes: string;
  sellerEmployer: string;
  /** Apartment / suite — prints with the street (2026-12-13). */
  sellerApt: string;
  /** ◇ never printed (FinderPawn "Work Phone"). */
  sellerWorkPhone: string;
  /** ◇ never printed (FinderPawn "Marks/Scars/Tattoos"). */
  sellerMarks: string;
  /** `YYYY-MM-DD`, the value of an `<input type="date">`. */
  sellerDob: string;
  items: BuyReceiptDraftItem[];
  payments: BuyReceiptDraftPayment[];
  notes: string;
  /** The language of the seller's copy (owner, 2026-11-19). The shop copy is always English. */
  sellerLanguage: BuyReceiptLanguage;
};

/** A validated receipt, ready to store. */
export type BuyReceiptInput = {
  /** Null = bought from a person. A business: `sellerName` is the business, first/last the contact. */
  sellerBusinessKind: BusinessKind | null;
  sellerBusinessName: string | null;
  sellerBusinessNumber: string | null;
  /** "First Middle Last", or the business name — what prints, and what the Log, search and emails use. */
  sellerName: string;
  sellerFirstName: string;
  sellerMiddleName: string | null;
  sellerLastName: string;
  sellerPhone: string | null;
  sellerEmail: string | null;
  sellerStreet: string | null;
  sellerCity: string | null;
  sellerState: string | null;
  sellerZip: string | null;
  sellerIdType: BuyReceiptIdType | null;
  /** The full number (5+ letters/digits), or null when only the last 4 were given. ⛔ Never printed or emailed. */
  sellerIdNumber: string | null;
  sellerIdLast4: string | null;
  sellerIdIssuedBy: string | null;
  sellerCountry: string | null;
  sellerGender: string | null;
  sellerRace: string | null;
  sellerHeightIn: number | null;
  sellerWeightLb: number | null;
  sellerHair: string | null;
  sellerEyes: string | null;
  sellerEmployer: string | null;
  sellerApt: string | null;
  sellerWorkPhone: string | null;
  sellerMarks: string | null;
  sellerDob: string | null;
  items: BuyReceiptItem[];
  total: number;
  payments: BuyReceiptPayment[];
  notes: string | null;
  sellerLanguage: BuyReceiptLanguage;
};

/** One `public.buy_receipts` row. */
export type BuyReceiptRow = {
  id: string;
  seq: number;
  receipt_number: string;
  status: BuyReceiptStatus;
  seller_name: string;
  seller_phone: string | null;
  seller_email: string | null;
  seller_street: string | null;
  seller_city: string | null;
  seller_state: string | null;
  seller_zip: string | null;
  seller_id_type: string | null;
  seller_id_last4: string | null;
  seller_dob: string | null;
  /*
   * FinderPawn details (supabase/buy-receipts-finderpawn-2026-12.sql). Optional
   * in the type so an object from before them still fits; every existing
   * receipt has NULL in each. ⛔ Never printed or emailed.
   */
  seller_last_name?: string | null;
  seller_first_name?: string | null;
  seller_middle_name?: string | null;
  seller_id_number?: string | null;
  seller_id_issued_by?: string | null;
  seller_country?: string | null;
  seller_gender?: string | null;
  seller_race?: string | null;
  seller_height_in?: number | null;
  seller_weight_lb?: number | null;
  seller_hair?: string | null;
  seller_eyes?: string | null;
  seller_employer?: string | null;
  /** 2026-12-13 (supabase/buy-receipts-finderpawn-extra-2026-12.sql). Apt prints with the street; work phone and marks ⛔ never printed or emailed. */
  seller_apt?: string | null;
  seller_work_phone?: string | null;
  seller_marks?: string | null;
  /** Bought from a business (supabase/buy-receipts-business-2026-12.sql); null = a person. See `buy-receipt-business.ts`. */
  seller_business_kind?: BusinessKind | null;
  seller_business_name?: string | null;
  seller_business_number?: string | null;
  /** The owner ticked "Done in FinderPawn" (the Log's "Not in FinderPawn yet" filter reads it). */
  finderpawn_entered_at?: string | null;
  finderpawn_entered_by?: string | null;
  seller_id_photo_path: string | null;
  /** The seller's thumbprint, in the same PRIVATE bucket (supabase/buy-receipts-thumbprint-2026-10.sql). A path, never a URL. */
  seller_thumbprint_path: string | null;
  items: BuyReceiptItem[];
  total: number;
  payments: BuyReceiptPayment[];
  notes: string | null;
  /**
   * The seller's copy prints (and emails) in this language — 'en' or 'es'
   * (supabase/buy-receipts-seller-language-2026-11.sql, default 'en'). Optional
   * in the type so an older object without it still means English; read it
   * through `buyReceiptLanguage(row)`.
   */
  seller_language?: BuyReceiptLanguage | null;
  print_requested_at: string | null;
  print_requested_by: string | null;
  print_copies_plain: number;
  print_copies_with_id: number;
  print_copies_seller: number;
  emailed_at: string | null;
  emailed_to: string | null;
  print_claimed_at: string | null;
  print_claimed_by: string | null;
  printed_at: string | null;
  print_count: number;
  void_reason: string | null;
  voided_at: string | null;
  voided_by: string | null;
  duplicated_from: string | null;
  created_by: string | null;
  created_by_email: string | null;
  updated_by_email: string | null;
  created_at: string;
  updated_at: string;
};

/**
 * The street line as it prints and is emailed: "1450 Pine Ridge Rd, Apt 4B" (Spanish copy: "Apto. 4B").
 * The Apt box (2026-12-13) is the only one of FinderPawn's three new boxes that prints.
 */
export function streetWithApt(street: string | null | undefined, apt: string | null | undefined, language: BuyReceiptLanguage = 'en'): string {
  const line = (street ?? '').trim();
  const unit = (apt ?? '').trim();
  if (!unit) return line;
  const tagged = /^(?:apt|apto|apartment|suite|ste|unit|#)/i.test(unit) ? unit : `${language === 'es' ? 'Apto.' : 'Apt'} ${unit}`;
  return line ? `${line}, ${tagged}` : tagged;
}

/** One select list for the routes, the pages and the station. */
export const BUY_RECEIPT_COLUMNS =
  'id, seq, receipt_number, status, seller_name, seller_phone, seller_email, seller_street, seller_city, seller_state, '
  + 'seller_zip, seller_id_type, seller_id_last4, seller_dob, seller_id_photo_path, seller_thumbprint_path, items, total, payments, notes, seller_language, '
  + 'print_requested_at, print_requested_by, print_copies_plain, print_copies_with_id, print_copies_seller, emailed_at, emailed_to, print_claimed_at, '
  + 'print_claimed_by, printed_at, print_count, void_reason, voided_at, voided_by, duplicated_from, created_by, '
  + 'created_by_email, updated_by_email, created_at, updated_at, '
  // ⛔ 2026-12-04: these need supabase/buy-receipts-finderpawn-2026-12.sql run BEFORE the deploy.
  + 'seller_last_name, seller_first_name, seller_middle_name, seller_id_number, seller_id_issued_by, seller_country, '
  + 'seller_gender, seller_race, seller_height_in, seller_weight_lb, seller_hair, seller_eyes, seller_employer, '
  + 'finderpawn_entered_at, finderpawn_entered_by, '
  // ⛔ 2026-12-13: these need supabase/buy-receipts-finderpawn-extra-2026-12.sql run BEFORE the deploy.
  + 'seller_apt, seller_work_phone, seller_marks, '
  // ⛔ 2026-12-31: these need supabase/buy-receipts-business-2026-12.sql run BEFORE the deploy.
  + 'seller_business_kind, seller_business_name, seller_business_number';

/** "$1,460", "1460.50", " 1,460 " → 1460 / 1460.5; anything else → null. */
export function parseBuyAmount(raw: unknown): number | null {
  const text = String(raw ?? '').replace(/[$,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const value = Number(text);
  if (!Number.isFinite(value) || value <= 0 || value > BUY_AMOUNT_MAX) return null;
  return round2(value);
}

/** Blank → 1 (most rows are one piece); otherwise a whole number 1–999. */
export function parseBuyQty(raw: unknown): number | null {
  const text = String(raw ?? '').trim();
  if (!text) return 1;
  if (!/^\d{1,3}$/.test(text)) return null;
  const value = Number(text);
  return value >= 1 && value <= BUY_QTY_MAX ? value : null;
}

/**
 * Whether a saved receipt shows a Qty column — on the printed paper and in the seller's email.
 * The form has had no Qty box since 2026-10-20 (owner: "if theres a quantity i will add it in
 * description"), so every new line is 1 and the column is left out. An older receipt that really
 * has a quantity other than 1 keeps it, so its copy still says what was bought.
 */
export function buyReceiptShowsQty(items: readonly { qty?: number | null }[]): boolean {
  return items.some((item) => Number(item.qty ?? 1) !== 1);
}

export function buyReceiptTotal(items: readonly { amount: number }[]): number {
  return round2(items.reduce((sum, item) => sum + item.amount, 0));
}

/** An empty item row. */
export function blankDraftItem(): BuyReceiptDraftItem {
  return { qty: '', description: '', amount: '', type: '', metal: '', karat: '', grams: '' };
}

/** The seller boxes of a blank receipt. State starts FL and Country US (the boxes the ID read may replace). */
export function blankSellerFields(): Omit<BuyReceiptDraft, 'items' | 'payments' | 'notes' | 'sellerLanguage'> {
  return {
    sellerBusinessKind: '',
    sellerBusinessName: '',
    sellerBusinessNumber: '',
    sellerLastName: '',
    sellerFirstName: '',
    sellerMiddleName: '',
    sellerPhone: '',
    sellerEmail: '',
    sellerStreet: '',
    sellerCity: '',
    sellerState: 'FL',
    sellerZip: '',
    sellerIdType: '',
    sellerIdNumber: '',
    sellerIdIssuedBy: '',
    sellerCountry: DEFAULT_SELLER_COUNTRY,
    sellerGender: '',
    sellerRace: '',
    sellerHeight: '',
    sellerWeight: '',
    sellerHair: '',
    sellerEyes: '',
    sellerEmployer: '',
    sellerApt: '',
    sellerWorkPhone: '',
    sellerMarks: '',
    sellerDob: '',
  };
}

const NAME_SUFFIX = /^(jr|sr|ii|iii|iv|v)\.?$/i;

/**
 * "Maria T Lopez" → { first: Maria, middle: T, last: Lopez }; "John A Smith Jr"
 * keeps the suffix on the last name. ⚠️ Only for a receipt saved before the name
 * had three boxes (and an old draft): the owner sees the three boxes filled and
 * corrects them, or — on the FinderPawn card — a "check the name split" line
 * before submitting FinderPawn's page. Never used on anything nobody reviews.
 * ⚠️ A two-part surname ("Rosa Maldonado Martinez") splits as middle + last.
 */
export function splitSellerName(full: string | null | undefined): { first: string; middle: string; last: string } {
  const parts = String(full ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (parts.length === 0) return { first: '', middle: '', last: '' };
  if (parts.length === 1) return { first: parts[0], middle: '', last: '' };
  let lastIndex = parts.length - 1;
  if (parts.length > 2 && NAME_SUFFIX.test(parts[lastIndex])) lastIndex -= 1;
  return { first: parts[0], middle: parts.slice(1, lastIndex).join(' '), last: parts.slice(lastIndex).join(' ') };
}

/**
 * A saved receipt's name in three parts. A receipt saved before the name had
 * three boxes (before 2026-12-04) has only `seller_name`: it is split here and
 * `split` is true, so the place showing it can ask the owner to check it — the
 * Edit form (three filled boxes) and the FinderPawn card (a "check the name"
 * line; the owner reviews FinderPawn's page before submitting).
 */
export function sellerNameParts(
  row: Pick<BuyReceiptRow, 'seller_name' | 'seller_first_name' | 'seller_middle_name' | 'seller_last_name'>,
): { first: string; middle: string; last: string; split: boolean } {
  if (row.seller_first_name || row.seller_last_name) {
    return { first: row.seller_first_name ?? '', middle: row.seller_middle_name ?? '', last: row.seller_last_name ?? '', split: false };
  }
  return { ...splitSellerName(row.seller_name), split: true };
}

/** First Middle Last — the one name line the paper prints. */
export function composeSellerName(first: string, middle: string, last: string): string {
  return [first, middle, last].map((part) => part.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ');
}

/** The name the draft's boxes make, for the places that show one line (the Log, a trade-in sale, a draft row). */
export function draftSellerName(
  draft: Pick<BuyReceiptDraft, 'sellerFirstName' | 'sellerMiddleName' | 'sellerLastName' | 'sellerBusinessKind' | 'sellerBusinessName'>,
): string {
  const business = draft.sellerBusinessKind ? draft.sellerBusinessName.replace(/\s+/g, ' ').trim() : '';
  return business || composeSellerName(draft.sellerFirstName, draft.sellerMiddleName, draft.sellerLastName);
}

export function blankBuyReceiptDraft(): BuyReceiptDraft {
  return {
    ...blankSellerFields(),
    items: Array.from({ length: BUY_RECEIPT_FORM_ROWS }, () => blankDraftItem()),
    payments: [{ method: '', reference: '', amount: '' }],
    notes: '',
    sellerLanguage: 'en',
  };
}

/** The language a saved receipt's seller's copy prints in. A row from before the column existed is English. */
export function buyReceiptLanguage(row: Pick<BuyReceiptRow, 'seller_language'>): BuyReceiptLanguage {
  return normalizeBuyReceiptLanguage(row.seller_language);
}

function moneyText(value: number): string {
  return value.toFixed(2);
}

/** A saved receipt back into form state — for editing it and for duplicating it. */
export function draftFromReceipt(row: BuyReceiptRow): BuyReceiptDraft {
  const items: BuyReceiptDraftItem[] = (row.items ?? []).map((item) => ({
    qty: String(item.qty ?? 1),
    description: item.description ?? '',
    amount: moneyText(Number(item.amount ?? 0)),
    type: item.type ?? '',
    metal: item.metal ?? '',
    karat: item.karat ?? '',
    grams: typeof item.grams === 'number' ? String(item.grams) : '',
  }));
  while (items.length < BUY_RECEIPT_FORM_ROWS) items.push(blankDraftItem());

  // A trade-in credit belongs to the sale it paid toward: a copy of the receipt is a plain one.
  const saved = (row.payments ?? []).filter((payment) => payment.method !== BUY_RECEIPT_TRADE_CREDIT);
  const payments: BuyReceiptDraftPayment[] = saved.map((payment) => ({
    method: payment.method,
    reference: payment.reference ?? '',
    // A single payment is the whole total, so its amount field stays hidden.
    amount: saved.length > 1 ? moneyText(Number(payment.amount ?? 0)) : '',
  }));
  if (payments.length === 0) payments.push({ method: '', reference: '', amount: '' });

  const name = sellerNameParts(row);

  return {
    sellerBusinessKind: row.seller_business_kind ?? '',
    sellerBusinessName: row.seller_business_name ?? '',
    sellerBusinessNumber: row.seller_business_number ?? '',
    sellerLastName: name.last,
    sellerFirstName: name.first,
    sellerMiddleName: name.middle,
    sellerPhone: row.seller_phone ?? '',
    sellerEmail: row.seller_email ?? '',
    sellerStreet: row.seller_street ?? '',
    sellerCity: row.seller_city ?? '',
    sellerState: row.seller_state ?? '',
    sellerZip: row.seller_zip ?? '',
    sellerIdType: row.seller_id_type ?? '',
    // An older receipt knows only the last 4: the box shows them, and saving keeps it that way.
    sellerIdNumber: row.seller_id_number ?? row.seller_id_last4 ?? '',
    sellerIdIssuedBy: row.seller_id_issued_by ?? '',
    sellerCountry: row.seller_country ?? '',
    sellerGender: row.seller_gender ?? '',
    sellerRace: row.seller_race ?? '',
    sellerHeight: row.seller_height_in != null ? String(row.seller_height_in) : '',
    sellerWeight: row.seller_weight_lb != null ? String(row.seller_weight_lb) : '',
    sellerHair: row.seller_hair ?? '',
    sellerEyes: row.seller_eyes ?? '',
    sellerEmployer: row.seller_employer ?? '',
    sellerApt: row.seller_apt ?? '',
    sellerWorkPhone: row.seller_work_phone ?? '',
    sellerMarks: row.seller_marks ?? '',
    sellerDob: row.seller_dob ?? '',
    items,
    payments,
    notes: row.notes ?? '',
    sellerLanguage: buyReceiptLanguage(row),
  };
}

/** The sum of the amounts typed so far; rows that do not parse yet count as 0. */
export function draftTotal(draft: Pick<BuyReceiptDraft, 'items'>): number {
  return round2(draft.items.reduce((sum, item) => sum + (parseBuyAmount(item.amount) ?? 0), 0));
}

export type PaymentsBalance = { split: boolean; total: number; paid: number; matches: boolean; message: string };

/** The green/red line under a split payment. Only meaningful with two or more rows. */
export function paymentsBalance(draft: Pick<BuyReceiptDraft, 'items' | 'payments'>): PaymentsBalance {
  const total = draftTotal(draft);
  const split = draft.payments.length > 1;
  const paid = round2(draft.payments.reduce((sum, payment) => sum + (parseBuyAmount(payment.amount) ?? 0), 0));
  const matches = split && total > 0 && paid === total;
  const message = matches
    ? `Payments add up to ${formatCurrency(paid)}`
    : `Payments add up to ${formatCurrency(paid)} but the total is ${formatCurrency(total)}`;
  return { split, total, paid, matches, message };
}

function collapse(value: unknown): string {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function optionalText(value: unknown, max: number): string | null {
  const text = collapse(value);
  return text ? text.slice(0, max) : null;
}

/** `YYYY-MM-DD` in the showroom's time zone. */
export function easternDayKey(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BUY_RECEIPT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

const easternClock = new Intl.DateTimeFormat('en-US', { timeZone: BUY_RECEIPT_TIME_ZONE, hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' });

/**
 * A past date (owner, 2026-12-31): a paper receipt from before this system, typed
 * in later. `created_at` IS the receipt's date everywhere (paper, Log, Reports,
 * FinderPawn), so the picked day is stored there as noon in Naples, to the
 * millisecond. That exact noon means "the day is known, the time is not": no time
 * is shown, and the database lets only these dates be corrected
 * (supabase/buy-receipts-past-date-2026-12.sql).
 */
export function isDayOnlyReceipt(createdAt: string | Date): boolean {
  const date = new Date(createdAt);
  return date.getTime() % 60_000 === 0 && easternClock.format(date) === '12:00:00';
}

/** Noon in Naples on that day, summer or winter. */
function noonOf(day: string): string {
  const summer = new Date(`${day}T16:00:00.000Z`);
  return (isDayOnlyReceipt(summer) ? summer : new Date(`${day}T17:00:00.000Z`)).toISOString();
}

/** The form's date box: null = not touched, or today (saved with the real time, as always). */
export function readReceiptDate(value: unknown, now: Date = new Date()): { createdAt: string | null } | { error: string } {
  if (value == null) return { createdAt: null };
  if (typeof value !== 'string' || !isRealDate(value) || value < '2000-01-01') return { error: 'Choose the date of the receipt.' };
  const today = easternDayKey(now);
  if (value > today) return { error: 'The receipt date cannot be in the future.' };
  return { createdAt: value === today ? null : noonOf(value) };
}

function isRealDate(text: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (year < 1900) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/**
 * The one validator: the form runs it before posting and the routes run it
 * again, so the messages match. `now` is only for tests.
 */
export function normalizeBuyReceiptInput(
  body: unknown,
  now: Date = new Date(),
  /** `tradeCredit`: the Trade-in sale route — the FIRST payment may be `trade_credit`. Nowhere else. */
  options: { tradeCredit?: boolean } = {},
): { value: BuyReceiptInput } | { error: string } {
  const source = (body ?? {}) as Record<string, unknown>;

  // Business (2026-12-31). Unticked, anything left in its boxes is not saved.
  const kindText = collapse(source.sellerBusinessKind);
  const business = businessKind(kindText);
  if (kindText && kindText !== BUSINESS_KIND_UNSET && !business) return { error: 'Pick the kind of business from the list.' };
  const businessName = collapse(source.sellerBusinessName).slice(0, BUSINESS_NAME_MAX);
  if (kindText && !/[\p{L}\d]/u.test(businessName)) return { error: 'Enter the business name.' };
  if (kindText && !business) return { error: 'Choose the kind of business.' };

  // The name in three boxes (2026-12-04). A body with only `sellerName` (a page
  // still open from before the change) is split the way an old receipt is.
  const hasNameParts = ['sellerFirstName', 'sellerMiddleName', 'sellerLastName'].some((key) => typeof source[key] === 'string');
  const legacyName = hasNameParts ? null : splitSellerName(normalizePersonName(source.sellerName));
  const firstName = (legacyName ? legacyName.first : collapse(source.sellerFirstName)).slice(0, SELLER_NAME_PART_MAX);
  const middleName = (legacyName ? legacyName.middle : collapse(source.sellerMiddleName)).slice(0, SELLER_NAME_PART_MAX);
  const lastName = (legacyName ? legacyName.last : collapse(source.sellerLastName)).slice(0, SELLER_NAME_PART_MAX);
  const personName = normalizePersonName(composeSellerName(firstName, middleName, lastName));
  if (!personName || !/\p{L}/u.test(firstName) || !/\p{L}/u.test(lastName)) {
    return { error: business ? "Enter the contact's first and last name." : "Enter the seller's first and last name." };
  }
  const sellerName = business ? businessName : personName;

  const phoneText = collapse(source.sellerPhone);
  const sellerPhone = phoneText ? normalizePhoneNumber(phoneText) : null;
  if (phoneText && !sellerPhone) return { error: 'That phone number does not look right.' };

  const emailText = collapse(source.sellerEmail).toLowerCase();
  if (emailText && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailText)) {
    return { error: 'That email does not look right (leave it blank if there is none).' };
  }

  const stateText = collapse(source.sellerState).toUpperCase();
  if (stateText && !/^[A-Z]{2}$/.test(stateText)) return { error: 'State is two letters, e.g. FL.' };

  const zipText = collapse(source.sellerZip);
  if (zipText && !/^\d{5}(-\d{4})?$/.test(zipText)) return { error: 'ZIP code is five digits, e.g. 34109.' };

  const idTypeText = collapse(source.sellerIdType);
  if (idTypeText && !(BUY_RECEIPT_ID_TYPES as readonly string[]).includes(idTypeText)) {
    return { error: 'Pick the ID type from the list.' };
  }

  // ONE box for the ID number (2026-12-04). The full number is kept internally;
  // the paper prints its last 4. Up to 4 characters = only the last 4 are known
  // (every receipt saved before, and a body from a page still open from before).
  const idSource = typeof source.sellerIdNumber === 'string' ? source.sellerIdNumber : source.sellerIdLast4;
  const idText = collapse(idSource).toUpperCase();
  if (idText && !/^[A-Z0-9 -]+$/.test(idText)) return { error: 'The ID number is letters and digits only.' };
  if (idText.length > SELLER_ID_NUMBER_MAX) return { error: `The ID number is at most ${SELLER_ID_NUMBER_MAX} characters.` };
  const idCharacters = idText.replace(/[^A-Z0-9]/g, '');
  const sellerIdNumber = idCharacters.length > 4 ? idText : null;
  const sellerIdLast4 = idCharacters ? idCharacters.slice(-4) : null;

  const issuedByText = collapse(source.sellerIdIssuedBy).toUpperCase();
  if (issuedByText && !/^[A-Z]{2}$/.test(issuedByText)) return { error: 'Issued by is two letters, e.g. FL.' };

  const countryText = collapse(source.sellerCountry).toUpperCase();
  if (countryText && !/^[A-Z]{2}$/.test(countryText)) return { error: 'Pick the country from the list.' };

  const genderText = collapse(source.sellerGender).toUpperCase();
  if (genderText && !SELLER_GENDERS.some((choice) => choice.code === genderText)) return { error: 'Pick the gender from the list.' };

  const raceText = collapse(source.sellerRace).toUpperCase();
  if (raceText && !SELLER_RACES.some((choice) => choice.code === raceText)) return { error: 'Pick the race from the list.' };

  const heightText = collapse(source.sellerHeight);
  let sellerHeightIn: number | null = null;
  if (heightText) {
    const inches = Number(heightText);
    if (!Number.isInteger(inches) || inches < SELLER_HEIGHT_MIN_IN || inches > SELLER_HEIGHT_MAX_IN) {
      return { error: 'Pick the height from the list.' };
    }
    sellerHeightIn = inches;
  }

  const weightText = collapse(source.sellerWeight).replace(/\s*(lbs?|pounds?)\.?$/i, '');
  let sellerWeightLb: number | null = null;
  if (weightText) {
    const pounds = Number(weightText);
    if (!/^\d{1,3}$/.test(weightText) || pounds < 1 || pounds > SELLER_WEIGHT_MAX_LB) {
      return { error: 'Weight is a whole number of pounds, e.g. 165.' };
    }
    sellerWeightLb = pounds;
  }

  const hairText = collapse(source.sellerHair).toUpperCase();
  if (hairText && !SELLER_HAIR.some((choice) => choice.code === hairText)) return { error: 'Pick the hair color from the list.' };

  const eyesText = collapse(source.sellerEyes).toUpperCase();
  if (eyesText && !SELLER_EYES.some((choice) => choice.code === eyesText)) return { error: 'Pick the eye color from the list.' };

  const dobText = collapse(source.sellerDob);
  if (dobText) {
    if (!isRealDate(dobText)) return { error: 'Date of birth is not a real date.' };
    if (dobText > easternDayKey(now)) return { error: 'Date of birth cannot be in the future.' };
  }

  const rawItems = Array.isArray(source.items) ? (source.items as unknown[]) : [];
  const items: BuyReceiptItem[] = [];
  for (let index = 0; index < rawItems.length; index += 1) {
    const row = (rawItems[index] ?? {}) as Record<string, unknown>;
    const description = collapse(row.description);
    const amountText = collapse(row.amount);
    const typeText = collapse(row.type);
    const metalText = collapse(row.metal);
    const karat = normalizeKarat(row.karat);
    const gramsText = collapse(row.grams);
    // A row the owner never touched. Its quantity alone does not make it an item.
    if (!description && !amountText && !typeText && !metalText && !karat && !gramsText) continue;
    const rowNumber = index + 1;
    if (!description) return { error: `Row ${rowNumber} needs a description.` };
    if (description.length > BUY_RECEIPT_DESCRIPTION_MAX) {
      return { error: `Row ${rowNumber}: keep the description under ${BUY_RECEIPT_DESCRIPTION_MAX} characters.` };
    }
    const amount = parseBuyAmount(amountText);
    if (amount == null) return { error: `Row ${rowNumber} needs an amount, e.g. 120.` };
    const qty = parseBuyQty(row.qty);
    if (qty == null) return { error: `Row ${rowNumber}: quantity is a whole number from 1 to ${BUY_QTY_MAX}.` };
    if (typeText && !itemTypeChoice(typeText)) return { error: `Row ${rowNumber}: pick the type from the list.` };
    if (metalText && !itemMetalChoice(metalText)) return { error: `Row ${rowNumber}: pick the metal from the list.` };
    const grams = parseGrams(gramsText);
    if (grams != null && Number.isNaN(grams)) return { error: `Row ${rowNumber}: the weight is in grams, e.g. 18.6.` };
    // The details are stored only when recorded, so a plain line keeps its old shape.
    const item: BuyReceiptItem = { qty, description, amount };
    if (typeText) item.type = typeText;
    if (metalText) item.metal = metalText;
    if (karat) item.karat = karat;
    if (grams != null) item.grams = grams;
    items.push(item);
  }
  if (items.length === 0) return { error: 'Add at least one item with a description and an amount.' };
  if (items.length > BUY_RECEIPT_MAX_ITEMS) return { error: `A receipt holds up to ${BUY_RECEIPT_MAX_ITEMS} items.` };

  // Never trusted from the client.
  const total = buyReceiptTotal(items);

  const rawPayments = Array.isArray(source.payments) ? (source.payments as unknown[]) : [];
  if (rawPayments.length === 0) return { error: 'Choose how the seller was paid.' };
  if (rawPayments.length > BUY_RECEIPT_MAX_PAYMENTS) {
    return { error: `A receipt holds up to ${BUY_RECEIPT_MAX_PAYMENTS} payment methods.` };
  }
  const split = rawPayments.length > 1;
  const payments: BuyReceiptPayment[] = [];
  for (let index = 0; index < rawPayments.length; index += 1) {
    const row = (rawPayments[index] ?? {}) as Record<string, unknown>;
    const method = collapse(row.method) as BuyReceiptPaymentMethod;
    const tradeRow = method === BUY_RECEIPT_TRADE_CREDIT && options.tradeCredit === true && index === 0;
    if (!tradeRow && !(BUY_RECEIPT_PAYMENT_METHODS as readonly string[]).includes(method)) return { error: 'Choose how the seller was paid.' };
    let reference: string | null = null;
    if (method === 'check') {
      reference = optionalText(row.reference, BUY_RECEIPT_REFERENCE_MAX);
      if (!reference) return { error: 'Enter the check number.' };
    }
    let amount = total;
    if (split) {
      const parsed = parseBuyAmount(row.amount);
      if (parsed == null) return { error: 'Enter an amount for each payment.' };
      amount = parsed;
    }
    payments.push({ method, reference, amount });
  }
  if (split) {
    const paid = round2(payments.reduce((sum, payment) => sum + payment.amount, 0));
    if (paid !== total) {
      return { error: `Payments add up to ${formatCurrency(paid)} but the total is ${formatCurrency(total)}.` };
    }
  }

  const notesText = String(source.notes ?? '').replace(/\r\n/g, '\n').trim();

  return {
    value: {
      sellerBusinessKind: business?.key ?? null,
      sellerBusinessName: business ? businessName : null,
      sellerBusinessNumber: business ? optionalText(source.sellerBusinessNumber, BUSINESS_NUMBER_MAX) : null,
      sellerName,
      sellerFirstName: firstName,
      sellerMiddleName: middleName || null,
      sellerLastName: lastName,
      sellerPhone,
      sellerEmail: emailText || null,
      // The short form has no Apt box: a suite left over from a person's form joins the street it prints with.
      sellerStreet: optionalText(business ? streetWithApt(collapse(source.sellerStreet), collapse(source.sellerApt)) : source.sellerStreet, 120),
      sellerCity: optionalText(source.sellerCity, 80),
      sellerState: stateText || null,
      sellerZip: zipText || null,
      sellerIdType: (idTypeText as BuyReceiptIdType) || null,
      sellerIdNumber,
      sellerIdLast4,
      sellerIdIssuedBy: issuedByText || null,
      sellerCountry: countryText || null,
      sellerGender: genderText || null,
      sellerRace: raceText || null,
      sellerHeightIn,
      sellerWeightLb,
      sellerHair: hairText || null,
      sellerEyes: eyesText || null,
      sellerEmployer: optionalText(source.sellerEmployer, SELLER_EMPLOYER_MAX),
      sellerApt: business ? null : optionalText(source.sellerApt, SELLER_APT_MAX),
      sellerWorkPhone: optionalText(source.sellerWorkPhone, SELLER_WORK_PHONE_MAX),
      sellerMarks: optionalText(source.sellerMarks, SELLER_MARKS_MAX),
      sellerDob: dobText || null,
      items,
      total,
      payments,
      notes: notesText ? notesText.slice(0, BUY_RECEIPT_NOTES_MAX) : null,
      sellerLanguage: normalizeBuyReceiptLanguage(source.sellerLanguage),
    },
  };
}

/** The content columns of a row, for both the insert and the update. */
export function buyReceiptContentColumns(input: BuyReceiptInput) {
  return {
    seller_business_kind: input.sellerBusinessKind,
    seller_business_name: input.sellerBusinessName,
    seller_business_number: input.sellerBusinessNumber,
    seller_name: input.sellerName,
    seller_phone: input.sellerPhone,
    seller_email: input.sellerEmail,
    seller_street: input.sellerStreet,
    seller_city: input.sellerCity,
    seller_state: input.sellerState,
    seller_zip: input.sellerZip,
    seller_id_type: input.sellerIdType,
    seller_id_last4: input.sellerIdLast4,
    seller_dob: input.sellerDob,
    seller_first_name: input.sellerFirstName,
    seller_middle_name: input.sellerMiddleName,
    seller_last_name: input.sellerLastName,
    seller_id_number: input.sellerIdNumber,
    seller_id_issued_by: input.sellerIdIssuedBy,
    seller_country: input.sellerCountry,
    seller_gender: input.sellerGender,
    seller_race: input.sellerRace,
    seller_height_in: input.sellerHeightIn,
    seller_weight_lb: input.sellerWeightLb,
    seller_hair: input.sellerHair,
    seller_eyes: input.sellerEyes,
    seller_employer: input.sellerEmployer,
    seller_apt: input.sellerApt,
    seller_work_phone: input.sellerWorkPhone,
    seller_marks: input.sellerMarks,
    items: input.items,
    total: input.total,
    payments: input.payments,
    notes: input.notes,
    seller_language: input.sellerLanguage,
  };
}

/**
 * "Cash" / "Check #2041" — or, for a Spanish seller's copy, "Efectivo" / "Cheque #2041".
 * A trade-in credit names the sale: "Trade-in credit toward purchase NEJ-20261121-7KQ2M".
 */
export function paymentLabel(method: string, reference: string | null | undefined, language: BuyReceiptLanguage = 'en'): string {
  const labels = language === 'es' ? BUY_RECEIPT_PAYMENT_LABELS_ES : BUY_RECEIPT_PAYMENT_LABELS;
  const label = labels[method as BuyReceiptPaymentMethod] ?? method;
  if (method === BUY_RECEIPT_TRADE_CREDIT && reference) {
    return language === 'es' ? `${label} para la compra ${reference}` : `${label} toward purchase ${reference}`;
  }
  return method === 'check' && reference ? `${label} #${reference}` : label;
}

/**
 * The sale a Trade-in receipt's credit went toward (owner, 2026-11-21), or null
 * for an ordinary receipt. Read from the first payment — no column of its own.
 */
export function buyReceiptTrade(
  row: Pick<BuyReceiptRow, 'payments'>,
): { orderId: string | null; orderNumber: string | null; amount: number } | null {
  const first = (row.payments ?? [])[0];
  if (!first || first.method !== BUY_RECEIPT_TRADE_CREDIT) return null;
  return { orderId: first.order_id ?? null, orderNumber: first.reference ?? null, amount: Number(first.amount ?? 0) };
}

/** The "Paid by" line on the paper: one method alone, or each with its amount. */
export function paymentsLine(payments: readonly BuyReceiptPayment[] | null | undefined, language: BuyReceiptLanguage = 'en'): string {
  const list = payments ?? [];
  if (list.length === 0) return '';
  if (list.length === 1) return paymentLabel(list[0].method, list[0].reference, language);
  return list
    .map((payment) => `${paymentLabel(payment.method, payment.reference, language)} ${formatCurrency(payment.amount)}`)
    .join(' · ');
}

/** "Sep 29, 2026" in Eastern time — "29 sept 2026" for a Spanish seller's copy. */
export function formatReceiptDate(value: string | Date | null | undefined, language: BuyReceiptLanguage = 'en'): string {
  if (!value) return '';
  if (language === 'es') return spanishDateFromDayKey(easternDayKey(value));
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BUY_RECEIPT_TIME_ZONE,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(typeof value === 'string' ? new Date(value) : value);
}

/** "2:14 PM" in Eastern time; nothing when only the day is known. */
export function formatReceiptTime(value: string | Date | null | undefined): string {
  if (!value || isDayOnlyReceipt(value)) return '';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BUY_RECEIPT_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
  }).format(typeof value === 'string' ? new Date(value) : value);
}

/** "Sep 29, 2026 · 2:14 PM" in Eastern time. */
export function formatReceiptDateTime(value: string | Date | null | undefined, language: BuyReceiptLanguage = 'en'): string {
  if (!value) return '';
  if (isDayOnlyReceipt(value)) return formatReceiptDate(value, language);
  if (language === 'es') return `${formatReceiptDate(value, 'es')} · ${spanishTimeFromEnglish(formatReceiptTime(value))}`;
  return `${formatReceiptDate(value)} · ${formatReceiptTime(value)}`;
}

/** `1961-04-18` → `04/18/1961`. String work only — a date of birth has no time zone. */
export function formatDob(value: string | null | undefined): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? '');
  return match ? `${match[2]}/${match[3]}/${match[1]}` : '';
}

/** A print was asked for and the station has not finished it yet. */
export function isPrintPending(row: Pick<BuyReceiptRow, 'print_requested_at' | 'printed_at'>): boolean {
  if (!row.print_requested_at) return false;
  return !row.printed_at || row.printed_at < row.print_requested_at;
}

/** No station holds this request, or the one that did went quiet. */
export function isClaimStale(row: Pick<BuyReceiptRow, 'print_claimed_at'>, nowMs: number): boolean {
  if (!row.print_claimed_at) return true;
  return nowMs - new Date(row.print_claimed_at).getTime() > BUY_RECEIPT_CLAIM_STALE_MS;
}

export function receiptPrintLabel(row: Pick<BuyReceiptRow, 'print_requested_at' | 'printed_at' | 'print_count'>): string {
  if (isPrintPending(row)) return 'Waiting for the desktop';
  if (row.print_count > 0) return row.print_count === 1 ? 'Printed' : `Printed ×${row.print_count}`;
  return 'Not printed';
}

/** The ids of the listed receipts that are waiting for the desktop — what the Log watches. */
export function pendingReceiptIds(rows: Pick<BuyReceiptRow, 'id' | 'print_requested_at' | 'printed_at'>[]): string[] {
  return rows.filter((row) => isPrintPending(row)).map((row) => row.id).sort();
}

/**
 * Fresh copies of some listed receipts folded into the list, order kept. Returns
 * the SAME array when nothing changed, so a poll that finds no news re-renders nothing.
 */
export function mergeFreshReceipts<T extends Pick<BuyReceiptRow, 'id' | 'updated_at'>>(current: T[], fresh: T[]): T[] {
  const byId = new Map(fresh.map((row) => [row.id, row]));
  let changed = false;
  const next = current.map((row) => {
    const update = byId.get(row.id);
    if (!update || update.updated_at === row.updated_at) return row;
    changed = true;
    return update;
  });
  return changed ? next : current;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A route param that can be a receipt id; anything else is a 404, not a database error. */
export function isReceiptId(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value);
}

/** A receipt's own folder in the private bucket — everything in it belongs to that receipt. */
export function buyReceiptIdPhotoFolder(receiptId: string): string {
  return `receipts/${receiptId}`;
}

/** Where a receipt's ID photo lives in the private bucket. A new name on every upload. */
export function buyReceiptIdPhotoPath(receiptId: string, fileId: string): string {
  return `${buyReceiptIdPhotoFolder(receiptId)}/${fileId}.webp`;
}

/**
 * Where a receipt's thumbprint lives: the receipt's own folder in the same
 * private bucket, so deleting the receipt (which empties that folder) takes it
 * along. A new name on every upload.
 */
export function buyReceiptThumbprintPath(receiptId: string, fileId: string): string {
  return `${buyReceiptIdPhotoFolder(receiptId)}/thumbprint-${fileId}.webp`;
}

/** Item rows plus wrapped note lines: past `BUY_RECEIPT_ONE_PAGE_LINES` the paper may need a second page. */
export function draftPaperLines(draft: Pick<BuyReceiptDraft, 'items' | 'notes'>): number {
  const noteLines = draft.notes.trim() ? Math.ceil(draft.notes.length / 95) + (draft.notes.match(/\n/g)?.length ?? 0) : 1;
  return Math.max(draft.items.length, BUY_RECEIPT_FORM_ROWS) + noteLines;
}

/** The Print Station's "Test print": a full-looking receipt that is never stored. */
export function sampleBuyReceipt(nowIso: string): BuyReceiptRow {
  return {
    id: 'test-print',
    seq: 0,
    receipt_number: 'BUY-TEST',
    status: 'recorded',
    seller_name: 'Test Print',
    seller_phone: '(239) 555-0100',
    seller_email: null,
    seller_street: '123 Sample St',
    seller_city: 'Naples',
    seller_state: 'FL',
    seller_zip: '34109',
    seller_id_type: 'Driver license',
    seller_id_last4: '0000',
    seller_dob: '1970-01-01',
    seller_id_photo_path: null,
    seller_thumbprint_path: null,
    items: [
      { qty: 1, description: 'This is a test print. Nothing was saved.', amount: 100 },
      // Quantity 1, as every line the form saves since 2026-10-20 (no Qty box): the test print
      // shows the paper without a Qty column, like a real receipt.
      { qty: 1, description: 'Sample second line', amount: 50 },
    ],
    total: 150,
    payments: [{ method: 'cash', reference: null, amount: 150 }],
    notes: 'If this page has no web address printed at the top or bottom, the station is set up correctly.',
    print_requested_at: null,
    print_requested_by: null,
    print_copies_plain: 1,
    print_copies_with_id: 0,
    print_copies_seller: 0,
    emailed_at: null,
    emailed_to: null,
    print_claimed_at: null,
    print_claimed_by: null,
    printed_at: null,
    print_count: 0,
    void_reason: null,
    voided_at: null,
    voided_by: null,
    duplicated_from: null,
    created_by: null,
    created_by_email: null,
    updated_by_email: null,
    created_at: nowIso,
    updated_at: nowIso,
  };
}
