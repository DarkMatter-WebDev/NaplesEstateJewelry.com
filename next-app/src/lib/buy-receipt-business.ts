import type { BuyReceiptLanguage } from '@/lib/buy-receipt-language';
import type { BuyReceiptDraft, BuyReceiptRow } from '@/lib/buy-receipts';

/**
 * Buying from a business (owner, mockup 2, 2026-12-31: "a checkbox that says
 * business … in case we buy from a business and dont need the full compliant
 * form"). Pure, and safe to import from client components.
 *
 * On a business receipt `seller_name` is the BUSINESS name, so the paper, the
 * Log, the search and the print station need no special case; the person who
 * came in is `seller_first_name` / `seller_last_name`.
 *
 * Which kinds skip the ID boxes and the sheriff's ticket follows Florida
 * Statutes 538.03(2) (2025 text): another secondhand dealer, an auction
 * business, a registered charity, an executor or trustee. An ordinary company
 * is NOT exempt just for being one, so `other` keeps the ticket and shows a
 * reminder — a reminder only, it never blocks a save.
 */

export const BUSINESS_KINDS = [
  { key: 'dealer', label: 'Jeweler or secondhand dealer', note: 'This is for a dealer who keeps their own Florida dealer records.' },
  { key: 'auction', label: 'Auction house', note: '' },
  { key: 'charity', label: 'Charity or nonprofit', note: 'They must be registered with the state.' },
  { key: 'estate', label: 'Estate executor or trustee', note: 'Ask to see their court papers first.' },
  { key: 'other', label: 'Other business', note: '' },
] as const;
export type BusinessKind = (typeof BUSINESS_KINDS)[number]['key'];

/** The form's value while Business is ticked and no kind is picked yet. Never stored on a finished receipt. */
export const BUSINESS_KIND_UNSET = 'choose';
export const BUSINESS_NAME_MAX = 120;
export const BUSINESS_NUMBER_MAX = 40;

export function businessKind(key: string | null | undefined) {
  return BUSINESS_KINDS.find((kind) => kind.key === key) ?? null;
}

/** No ID boxes and no sheriff's ticket for this kind. A person, "Other business" and no pick yet are not. */
export function isExemptBusiness(kind: string | null | undefined): boolean {
  const found = businessKind(kind);
  return found !== null && found.key !== 'other';
}

/** The seller boxes only the full (person) form shows. */
export const SELLER_ID_FIELDS = [
  'sellerMiddleName', 'sellerDob', 'sellerGender', 'sellerWorkPhone', 'sellerIdType', 'sellerIdNumber', 'sellerIdIssuedBy',
  'sellerRace', 'sellerHeight', 'sellerWeight', 'sellerHair', 'sellerEyes', 'sellerEmployer', 'sellerMarks',
] as const satisfies readonly (keyof BuyReceiptDraft)[];

/** Something is typed in the boxes the short form puts away. They then stay on screen: nothing is ever saved unseen. */
export function hasSellerIdDetails(draft: Pick<BuyReceiptDraft, (typeof SELLER_ID_FIELDS)[number]>): boolean {
  return SELLER_ID_FIELDS.some((key) => draft[key].trim() !== '');
}

type NamedRow = Pick<BuyReceiptRow, 'seller_first_name' | 'seller_last_name' | 'seller_business_name'> & { seller_name: string | null };

/** The person who sold for a business — "Jane Smith" — or null on an ordinary receipt. */
export function businessContact(row: NamedRow): string | null {
  if (!row.seller_business_name) return null;
  return [row.seller_first_name, row.seller_last_name].map((part) => (part ?? '').trim()).filter(Boolean).join(' ') || null;
}

/** A person's name for a greeting or a mailing list: the contact of a business (never "Hi Gulf"), else the seller. */
export function sellerPersonName(row: NamedRow): string | null {
  return row.seller_business_name ? businessContact(row) : row.seller_name;
}

/** What the person signing for a business certifies. ⚠️ The owner has the wording checked by their attorney. */
export const BUSINESS_ATTESTATION: Record<BuyReceiptLanguage, string> = {
  en: 'I certify that the business named above is the lawful owner of the items listed, that they are not stolen or subject to '
    + 'any lien, and that I am authorized to sell them on its behalf. I am 18 years of age or older.',
  es: 'Certifico que la empresa indicada arriba es la legítima propietaria de los artículos indicados, que no son robados ni '
    + 'están sujetos a ningún gravamen, y que estoy autorizado a venderlos en su nombre. Tengo 18 años o más.',
};

/** The same in the third person, for the emailed copy. */
export const BUSINESS_ATTESTATION_SELLER: Record<BuyReceiptLanguage, string> = {
  en: 'The person selling for the business named above certifies that the business is the lawful owner of the items listed, that '
    + 'the items are not stolen or subject to any lien, that they are authorized to sell them on its behalf, and that they are '
    + '18 years of age or older.',
  es: 'La persona que vende en nombre de la empresa indicada arriba certifica que la empresa es la legítima propietaria de los '
    + 'artículos indicados, que no son robados ni están sujetos a ningún gravamen, que está autorizada a venderlos en su nombre '
    + 'y que tiene 18 años o más.',
};
