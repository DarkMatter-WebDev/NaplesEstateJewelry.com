import { BUSINESS_KIND_UNSET, SELLER_ID_FIELDS } from '@/lib/buy-receipt-business';
import type { BuyReceiptDraft } from '@/lib/buy-receipts';
import type { LookupAddress, LookupPerson } from '@/lib/customer-lookup';

/**
 * What a "Previous customer" pick (2026-12-12) does to the form — the pure rule,
 * shared by the buy receipt and the sale forms:
 *
 * - a box the owner already typed in stays as typed;
 * - an EMPTY box takes the previous record's value (when it has one);
 * - picking someone else afterwards replaces only what the first pick filled.
 *
 * `filled` is the set of boxes the pick filled, kept by the form so Clear and a
 * re-pick know what is theirs. The pick's boxes are tinted on screen from it.
 */

export const SELLER_FILL_KEYS = [
  'sellerBusinessKind',
  'sellerBusinessName',
  'sellerBusinessNumber',
  'sellerLastName',
  'sellerFirstName',
  'sellerMiddleName',
  'sellerPhone',
  'sellerWorkPhone',
  'sellerEmail',
  'sellerStreet',
  'sellerApt',
  'sellerCity',
  'sellerState',
  'sellerZip',
  'sellerIdType',
  'sellerIdNumber',
  'sellerIdIssuedBy',
  'sellerCountry',
  'sellerGender',
  'sellerRace',
  'sellerHeight',
  'sellerWeight',
  'sellerHair',
  'sellerEyes',
  'sellerEmployer',
  'sellerMarks',
  'sellerDob',
] as const satisfies readonly (keyof BuyReceiptDraft)[];

export type SellerFillKey = (typeof SELLER_FILL_KEYS)[number];

/** State and Country start with a default ("FL", "US"): with the address still untouched they count as empty too. */
const DEFAULTED: Partial<Record<SellerFillKey, string>> = { sellerState: 'FL', sellerCountry: 'US' };

function sellerBoxOpen(draft: BuyReceiptDraft, key: SellerFillKey, filled: ReadonlySet<SellerFillKey>): boolean {
  const value = draft[key].trim();
  // Business is ticked, no kind picked yet: still an empty box.
  if (key === 'sellerBusinessKind' && value === BUSINESS_KIND_UNSET) return true;
  if (!value || filled.has(key)) return true;
  const fallback = DEFAULTED[key];
  if (fallback && value.toUpperCase() === fallback) {
    return !draft.sellerStreet.trim() && !draft.sellerCity.trim() && !draft.sellerZip.trim();
  }
  return false;
}

/**
 * Fill the seller boxes from a previous receipt (already turned into a draft by
 * `draftFromReceipt`). Items, payments, notes and the language are never touched.
 */
export function fillSellerFromReceipt(
  current: BuyReceiptDraft,
  from: BuyReceiptDraft,
  previouslyFilled: ReadonlySet<SellerFillKey>,
): { draft: BuyReceiptDraft; filled: Set<SellerFillKey> } {
  const draft = { ...current };
  const filled = new Set<SellerFillKey>();
  // Business ticked, a private person picked: their contact boxes fill, their ID stays with their own receipts.
  const contactOnly = Boolean(current.sellerBusinessKind) && !from.sellerBusinessKind;
  for (const key of SELLER_FILL_KEYS) {
    if (contactOnly && (SELLER_ID_FIELDS as readonly string[]).includes(key)) continue;
    if (!sellerBoxOpen(current, key, previouslyFilled)) continue;
    const value = from[key].trim();
    if (value) {
      draft[key] = from[key];
      // "FL" / "US" from the old receipt is the default, not something the pick brought: no tint for it.
      if (value.toUpperCase() !== DEFAULTED[key]) filled.add(key);
    } else if (previouslyFilled.has(key)) {
      // The first pick filled it, the new person has nothing there: it goes back to empty (or its default).
      draft[key] = DEFAULTED[key] ?? '';
    }
  }
  return { draft, filled };
}

/** "Clear" on the picker: only what the pick filled goes back to blank; everything typed stays. */
export function clearSellerFill(current: BuyReceiptDraft, filled: ReadonlySet<SellerFillKey>): BuyReceiptDraft {
  const draft = { ...current };
  for (const key of filled) draft[key] = DEFAULTED[key] ?? '';
  return draft;
}

/** The sale forms' four customer boxes. */
export type SaleCustomer = { firstName: string; lastName: string; phone: string; email: string };
export type SaleCustomerKey = keyof SaleCustomer;

export function fillSaleCustomer(
  current: SaleCustomer,
  person: Pick<LookupPerson, 'first' | 'last' | 'phone' | 'email'>,
  previouslyFilled: ReadonlySet<SaleCustomerKey>,
): { customer: SaleCustomer; filled: Set<SaleCustomerKey> } {
  const from: SaleCustomer = { firstName: person.first, lastName: person.last, phone: person.phone ?? '', email: person.email ?? '' };
  const customer = { ...current };
  const filled = new Set<SaleCustomerKey>();
  for (const key of ['firstName', 'lastName', 'phone', 'email'] as const) {
    if (current[key].trim() && !previouslyFilled.has(key)) continue;
    const value = from[key].trim();
    if (value) {
      customer[key] = value;
      filled.add(key);
    } else if (previouslyFilled.has(key)) {
      customer[key] = '';
    }
  }
  return { customer, filled };
}

export function clearSaleFill(current: SaleCustomer, filled: ReadonlySet<SaleCustomerKey>): SaleCustomer {
  const customer = { ...current };
  for (const key of filled) customer[key] = '';
  return customer;
}

const NO_ADDRESS: LookupAddress = { line1: '', line2: '', city: '', state: '', zip: '' };
const ADDRESS_KEYS = ['line1', 'line2', 'city', 'state', 'zip'] as const;
const sameAddress = (a: LookupAddress, b: LookupAddress) => ADDRESS_KEYS.every((key) => a[key].trim() === b[key].trim());

/**
 * The sale forms' mailing address (owner, mockup 1, 2026-12-25), filled as ONE
 * piece so two addresses are never mixed: only while every box is empty, or
 * still exactly what the last pick put there. `next` null = Clear, or a person
 * with no address. It shows, and is used, only once "Add a mailing address" is
 * ticked or Ship is chosen.
 */
export function fillSaleAddress(
  current: LookupAddress,
  next: LookupAddress | null,
  previouslyFilled: LookupAddress | null,
): { address: LookupAddress; filled: LookupAddress | null } {
  const ours = sameAddress(current, NO_ADDRESS) || (previouslyFilled !== null && sameAddress(current, previouslyFilled));
  return ours ? { address: next ?? NO_ADDRESS, filled: next } : { address: current, filled: null };
}
