// The seller and item details the Collier County Sheriff's FinderPawn ticket
// asks for (owner, 2026-12-04, mockup 2 "Yes, build it"). Pure data and small
// helpers, safe to import from client components.
//
// Every `code` here is the value of the matching <option> on FinderPawn's own
// Create Ticket page, read off the live page on 2026-12-04 (Gender, Race,
// HairColor, EyeColor, IDType, Country, State, Height, JW_JewelryType, JW_Metal,
// AR_ArticleType). The database stores these codes, so the "Copy for FinderPawn"
// ticket hands over exactly what FinderPawn's lists hold. ⛔ Never rename a code:
// receipts already saved carry it. A new choice is a new entry.
//
// ⛔ None of this is printed on the seller's copy or emailed. Only the shop copy
// prints the item detail line (type · metal · karat · weight).

export type CodeChoice = { code: string; label: string };

export const SELLER_GENDERS: readonly CodeChoice[] = [
  { code: 'M', label: 'Male' },
  { code: 'F', label: 'Female' },
  { code: 'U', label: 'Unknown' },
];

export const SELLER_RACES: readonly CodeChoice[] = [
  { code: 'W', label: 'White' },
  { code: 'B', label: 'Black' },
  { code: 'H', label: 'Hispanic' },
  { code: 'I', label: 'American Indian' },
  { code: 'A', label: 'Asian/Pacific Islander' },
  { code: 'U', label: 'Other/Unknown' },
];

/** NCIC hair codes, in FinderPawn's order. Bald is BLD (not BAL) on FinderPawn. */
export const SELLER_HAIR: readonly CodeChoice[] = [
  { code: 'BLD', label: 'Bald' },
  { code: 'BLK', label: 'Black' },
  { code: 'BLN', label: 'Blond' },
  { code: 'BLU', label: 'Blue' },
  { code: 'BRO', label: 'Brown' },
  { code: 'GRY', label: 'Gray' },
  { code: 'GRN', label: 'Green' },
  { code: 'ONG', label: 'Orange' },
  { code: 'PNK', label: 'Pink' },
  { code: 'PLE', label: 'Purple' },
  { code: 'RED', label: 'Red' },
  { code: 'SDY', label: 'Sandy' },
  { code: 'WHI', label: 'White' },
  { code: 'XXX', label: 'Unknown' },
];

export const SELLER_EYES: readonly CodeChoice[] = [
  { code: 'BLK', label: 'Black' },
  { code: 'BRO', label: 'Brown' },
  { code: 'GRN', label: 'Green' },
  { code: 'MAR', label: 'Maroon' },
  { code: 'PNK', label: 'Pink' },
  { code: 'BLU', label: 'Blue' },
  { code: 'GRY', label: 'Gray' },
  { code: 'HAZ', label: 'Hazel' },
  { code: 'MUL', label: 'Multicolored' },
  { code: 'XXX', label: 'Unknown' },
];

/** The countries FinderPawn's list starts with; the US first, as it defaults. */
export const SELLER_COUNTRIES: readonly CodeChoice[] = [
  { code: 'US', label: 'USA' },
  { code: 'CA', label: 'Canada' },
  { code: 'MX', label: 'Mexico' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'DE', label: 'Germany' },
  { code: 'FR', label: 'France' },
  { code: 'IT', label: 'Italy' },
  { code: 'ES', label: 'Spain' },
  { code: 'BR', label: 'Brazil' },
  { code: 'CN', label: 'China' },
  { code: 'IN', label: 'India' },
  { code: 'JP', label: 'Japan' },
  { code: 'AU', label: 'Australia' },
];
export const DEFAULT_SELLER_COUNTRY = 'US';

/** Two-letter postal codes FinderPawn's State / Issued-by lists accept (states, DC, territories). */
export const US_STATE_CODES = [
  'AL', 'AK', 'AS', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FM', 'FL', 'GA', 'GU', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS',
  'KY', 'LA', 'ME', 'MH', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'MP',
  'OH', 'OK', 'OR', 'PW', 'PA', 'PR', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VI', 'VA', 'WA', 'WV', 'WI', 'WY',
] as const;

/** Heights the form offers, in inches: 3'00" – 8'11", the range FinderPawn's list covers. */
export const SELLER_HEIGHT_MIN_IN = 36;
export const SELLER_HEIGHT_MAX_IN = 107;
export const SELLER_WEIGHT_MAX_LB = 500;
export const SELLER_EMPLOYER_MAX = 80;
/** FinderPawn's optional Apt / Work Phone / Marks boxes (2026-12-13; supabase/buy-receipts-finderpawn-extra-2026-12.sql). */
export const SELLER_APT_MAX = 20;
export const SELLER_WORK_PHONE_MAX = 30;
export const SELLER_MARKS_MAX = 120;

/** 64 → `5' 04"` (FinderPawn's own wording). */
export function formatHeightInches(inches: number): string {
  return `${Math.floor(inches / 12)}' ${String(inches % 12).padStart(2, '0')}"`;
}

/** 64 → 504: FinderPawn's Height option value (feet × 100 + inches). */
export function finderPawnHeightCode(inches: number): string {
  return String(Math.floor(inches / 12) * 100 + (inches % 12));
}

export function labelFor(list: readonly CodeChoice[], code: string | null | undefined): string {
  return list.find((choice) => choice.code === code)?.label ?? '';
}

// ---- Items -----------------------------------------------------------------

/** Where an item goes on the FinderPawn ticket: the Jewelry form (with a type code) or the Article form. */
export type FinderPawnItemTarget = { kind: 'jewelry'; code: string } | { kind: 'article'; code: string; label: string };

export type ItemTypeChoice = { key: string; label: string; finderPawn: FinderPawnItemTarget };

/**
 * The Type list on each item row. Jewelry first (FinderPawn's Jewelry form,
 * which has metal / karat / weight), then the other things the shop buys
 * (FinderPawn's Article form, which has none of those — the ticket folds them
 * into the description). Owner, 2026-12-04: coins → "Coin Sets
 * (Commerative/Collector)" (FinderPawn's spelling), bars → "Bar (Gold or Silver)".
 */
export const BUY_ITEM_TYPES: readonly ItemTypeChoice[] = [
  { key: 'ring', label: 'Ring', finderPawn: { kind: 'jewelry', code: 'R' } },
  { key: 'necklace', label: 'Necklace', finderPawn: { kind: 'jewelry', code: 'N' } },
  { key: 'chain', label: 'Chain', finderPawn: { kind: 'jewelry', code: 'C' } },
  { key: 'bracelet', label: 'Bracelet', finderPawn: { kind: 'jewelry', code: 'B' } },
  { key: 'earrings', label: 'Earrings', finderPawn: { kind: 'jewelry', code: 'E' } },
  { key: 'pendant', label: 'Pendant', finderPawn: { kind: 'jewelry', code: 'P' } },
  { key: 'watch', label: 'Watch', finderPawn: { kind: 'jewelry', code: 'W' } },
  { key: 'cufflinks', label: 'Cufflinks', finderPawn: { kind: 'jewelry', code: 'L' } },
  { key: 'brooch', label: 'Brooch / pin', finderPawn: { kind: 'jewelry', code: 'X' } },
  { key: 'other_jewelry', label: 'Other jewelry', finderPawn: { kind: 'jewelry', code: 'X' } },
  { key: 'coin', label: 'Coin', finderPawn: { kind: 'article', code: 'KCOIN', label: 'Coin Sets (Commerative/Collector)' } },
  { key: 'bar', label: 'Bar (bullion)', finderPawn: { kind: 'article', code: 'KBULLIO', label: 'Bar (Gold or Silver)' } },
  { key: 'silver_bowl', label: 'Silver bowl', finderPawn: { kind: 'article', code: 'HSILVER', label: 'Bowl (silver)' } },
  { key: 'figurine', label: 'Figurine', finderPawn: { kind: 'article', code: 'KFIGURI', label: 'Figurine' } },
  { key: 'clock', label: 'Clock', finderPawn: { kind: 'article', code: 'FCLOCK', label: 'Clock' } },
  { key: 'painting', label: 'Painting', finderPawn: { kind: 'article', code: 'KPAINTI', label: 'Painting' } },
  { key: 'vase', label: 'Vase', finderPawn: { kind: 'article', code: 'FVASE', label: 'Vase (Non-Collector)' } },
];

export type MetalChoice = { key: string; label: string; finderPawn: string };

/** FinderPawn has no rose gold: it goes as Other and the ticket's description says "rose gold". */
export const BUY_ITEM_METALS: readonly MetalChoice[] = [
  { key: 'yellow_gold', label: 'Yellow gold', finderPawn: 'Y' },
  { key: 'white_gold', label: 'White gold', finderPawn: 'W' },
  { key: 'rose_gold', label: 'Rose gold', finderPawn: 'X' },
  { key: 'tri_color', label: 'Tri-color gold', finderPawn: 'T' },
  { key: 'sterling', label: 'Sterling silver', finderPawn: 'S' },
  { key: 'platinum', label: 'Platinum', finderPawn: 'P' },
  { key: 'other', label: 'Other', finderPawn: 'X' },
];

export const BUY_ITEM_KARAT_MAX = 12;
export const BUY_ITEM_GRAMS_MAX = 100_000;

export function itemTypeChoice(key: string | null | undefined): ItemTypeChoice | null {
  return BUY_ITEM_TYPES.find((choice) => choice.key === key) ?? null;
}

export function itemMetalChoice(key: string | null | undefined): MetalChoice | null {
  return BUY_ITEM_METALS.find((choice) => choice.key === key) ?? null;
}

/** "14k", " 14 K " → "14K"; "925" stays; "" → null. */
export function normalizeKarat(raw: unknown): string | null {
  const text = String(raw ?? '').replace(/\s+/g, '').toUpperCase();
  if (!text) return null;
  return text.slice(0, BUY_ITEM_KARAT_MAX);
}

/** "18.6", "18.6 g", "18.6g" → 18.6 (two decimals at most); blank → null; anything else → NaN. */
export function parseGrams(raw: unknown): number | null {
  const text = String(raw ?? '').trim().replace(/\s*(g|gr|grams?)$/i, '').replace(/,/g, '');
  if (!text) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return Number.NaN;
  const value = Number(text);
  return value > 0 && value <= BUY_ITEM_GRAMS_MAX ? value : Number.NaN;
}

/** "18.6 g" — the shop copy's way of writing a weight. */
export function formatGrams(grams: number): string {
  return `${Number(grams.toFixed(2))} g`;
}

/** The shop copy's line under an item: "Chain · Yellow gold · 14K · 18.6 g". Empty when nothing was recorded. */
export function itemDetailLine(item: { type?: string | null; metal?: string | null; karat?: string | null; grams?: number | null }): string {
  return [
    itemTypeChoice(item.type)?.label,
    itemMetalChoice(item.metal)?.label,
    item.karat || null,
    typeof item.grams === 'number' && item.grams > 0 ? formatGrams(item.grams) : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
