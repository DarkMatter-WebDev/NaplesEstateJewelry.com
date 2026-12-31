import {
  DEFAULT_SELLER_COUNTRY,
  SELLER_COUNTRIES,
  SELLER_EYES,
  SELLER_GENDERS,
  SELLER_HAIR,
  SELLER_HEIGHT_MAX_IN,
  SELLER_HEIGHT_MIN_IN,
  SELLER_WEIGHT_MAX_LB,
  US_STATE_CODES,
  type CodeChoice,
} from '@/lib/buy-receipt-details';
import {
  BUY_RECEIPT_ID_TYPES,
  SELLER_ID_NUMBER_MAX,
  easternDayKey,
  splitSellerName,
  type BuyReceiptDraft,
  type BuyReceiptIdType,
} from '@/lib/buy-receipts';

/**
 * "Fill form from ID" on the buy receipt (owner, 2026-10-09).
 *
 * With the box ticked, the photo of the seller's ID is read by the AI and the
 * seller boxes that are still EMPTY are filled in. Anything already typed is left
 * exactly as it is. Phone and email are not on a license, so they are never filled.
 *
 * 2026-12-04 (FinderPawn): the name comes back in its three parts, the WHOLE ID
 * number (it fills the one ID number box; the paper still prints only its last
 * 4), the issuing state, and — when the card prints them — sex, height, weight,
 * hair and eyes. Race and employer are never read: the owner picks those.
 *
 * 2026-12-05 (owner: "make sure the form can read passports and all sorts of
 * ids"): height in every printed style (the owner's Florida card prints
 * `6' -02"`, which the old pattern dropped), metric height/weight, sex "X",
 * the address's country, and a prompt that knows passports, passport cards,
 * military IDs, permanent resident cards, consular IDs and foreign licenses —
 * most of which print no address and are not issued by a US state.
 *
 * This file is the pure half: what the AI is asked for, how its answer is
 * checked, and which boxes may be written. The call itself lives in
 * `buy-receipt-id-read-provider.ts` (server only).
 *
 * ⛔ The model's answer is never trusted as it comes: every value goes through
 * `coerceIdRead`, and a value that does not have the shape the form accepts is
 * dropped (the box stays empty) rather than written.
 */

/** What can be read off an ID, in the form's own shapes. `null` = not read; the box stays as it is. */
export type IdReadFields = {
  lastName: string | null;
  firstName: string | null;
  middleName: string | null;
  street: string | null;
  /** Apartment / suite / unit from the address (2026-12-13: its own Apt box, FinderPawn "Apt"). */
  apt: string | null;
  city: string | null;
  /** Two capital letters. */
  state: string | null;
  /** `12345` or `12345-6789`. */
  zip: string | null;
  idType: BuyReceiptIdType | null;
  /** The whole ID number as printed (letters, digits, spaces, dashes). Kept internally; the paper prints its last 4. */
  idNumber: string | null;
  /** Two capital letters: the US state that issued the card (`US_STATE_CODES`); null for passports and federal or foreign IDs. */
  issuedBy: string | null;
  /** `SELLER_COUNTRIES` code of the printed address's country. */
  country: string | null;
  /** `SELLER_GENDERS` code. */
  gender: string | null;
  /** Total inches. */
  heightIn: number | null;
  /** Pounds. */
  weightLb: number | null;
  /** `SELLER_HAIR` code. */
  hair: string | null;
  /** `SELLER_EYES` code. */
  eyes: string | null;
  /** `YYYY-MM-DD`. */
  dob: string | null;
};

export const EMPTY_ID_READ: IdReadFields = {
  lastName: null,
  firstName: null,
  middleName: null,
  street: null,
  apt: null,
  city: null,
  state: null,
  zip: null,
  idType: null,
  idNumber: null,
  issuedBy: null,
  country: null,
  gender: null,
  heightIn: null,
  weightLb: null,
  hair: null,
  eyes: null,
  dob: null,
};

/** The state a blank receipt starts with (`blankBuyReceiptDraft`). */
const DEFAULT_STATE = 'FL';

export const ID_READ_PROMPT_VERSION = 'buy-receipt-id-read-v3';

export const ID_READ_SYSTEM_PROMPT = `You transcribe the printed text of a government-issued photo ID for a licensed secondhand-goods dealer in Florida. The dealer must record the seller's identity on every purchase receipt. A staff member photographed the ID with the seller present and checks every value against the card afterwards.

The ID may be any kind: a US driver license or learner permit, a US state ID card, a US or foreign passport (the photo page) or passport card, a military or veteran ID, a permanent resident card, a consular ID (for example a Mexican matricula consular), or a driver license from another country. Many of these print no address, no height and no eye colour: that is normal — return null for whatever the card does not print.

Transcribe only what is printed on the card. Never guess: if a value is missing, cut off, blurred or you are not sure of every character, return null for that value. A wrong digit is worse than an empty box.

Respond with a single raw JSON object (no markdown, no commentary), shaped exactly:
{"lastName": string|null, "firstName": string|null, "middleName": string|null, "street": string|null, "apt": string|null, "city": string|null, "state": string|null, "zip": string|null, "country": string|null, "idType": string|null, "idNumber": string|null, "issuedBy": string|null, "sex": string|null, "height": string|null, "weight": string|null, "hair": string|null, "eyes": string|null, "dob": string|null}

- lastName: the holder's last name (surname), with any suffix such as Jr or III. Normal capitalisation, e.g. "Lopez", not capitals. Keep both surnames when the card prints two, e.g. "Garcia Lopez".
- firstName: the holder's first name, normal capitalisation. On a passport this is the first of the "Given names".
- middleName: the middle name or initial as printed (on a passport, any further given names), or null when there is none.
- Passports and some cards carry machine-readable lines at the bottom (letters, digits and < signs). You may use them to confirm a name's spelling, the document number, the sex and the date of birth, but never copy a < sign into any value.
- street, city, state, zip, country: from the holder's printed home ADDRESS only. Passports, passport cards, military IDs and permanent resident cards normally print no address — then all five are null. Never use the place of birth, the issuing office or the issuing authority as an address.
- street: the street line of the address WITHOUT any apartment, suite or unit. Normal capitalisation, e.g. "1250 Pine Ridge Rd".
- apt: the apartment, suite or unit on that address, just its number or letters, e.g. "4" or "4B" (not "Apt 4"); null when there is none.
- city: the city of the address, normal capitalisation.
- state: the two-letter postal abbreviation of the state (or province) in the ADDRESS, in capitals.
- zip: the ZIP code of a US address, "12345" or "12345-6789"; null for a postal code outside the US.
- country: the two-letter code of the ADDRESS's country, e.g. "US", "CA", "MX"; "US" for any US address; null when there is no address.
- idType: exactly one of ${BUY_RECEIPT_ID_TYPES.map((type) => `"${type}"`).join(', ')}. A driver license or learner permit from any US state or any country is "Driver license"; a US state identification card is "State ID"; a passport or passport card from any country is "Passport"; a military, uniformed-services or veteran ID is "Military ID"; use "Other" for any other government ID (permanent resident card, consular ID, national ID card).
- idNumber: the license, passport or document number exactly as printed, including any dashes.
- issuedBy: the two-letter postal abbreviation of the US STATE that issued the card, in capitals. null for a passport, a passport card, a military ID, a permanent resident card, or any ID not issued by a US state.
- sex: "M", "F" or "X" as printed in the SEX field; null when the card has none.
- height: as printed in the HGT or HEIGHT field, keeping its marks, e.g. "5-04", "5'04\"", "6' -02\"" or "188 cm"; null when the card has none.
- weight: the WGT or WEIGHT field as printed with any unit, e.g. "135", "135 lb" or "80 kg"; null when the card has none.
- hair: the HAIR field as printed, e.g. "BRO"; null when the card has none.
- eyes: the EYES field as printed, e.g. "HAZ"; null when the card has none.
- dob: the date of birth as YYYY-MM-DD. US cards print MM/DD/YYYY; passports print the day, the month's name and the year, e.g. "14 MAR 1958" or "14 Mar/Mars 1958"; most other countries print the day before the month. If you cannot be sure which number is the day and which the month, return null.

If the picture does not show an ID, or nothing on it can be read, return the object with every value null.`;

function collapse(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

/** "MARIA T LOPEZ" → "Maria T Lopez". Only applied when the text came back with no lower-case letter at all. */
function titleCase(text: string): string {
  return text.toLowerCase().replace(/(^|[\s\-'’./])(\p{L})/gu, (_match, lead: string, letter: string) => lead + letter.toUpperCase());
}

function cleanText(value: unknown, max: number): string | null {
  const text = collapse(value);
  if (!text || !/\p{L}/u.test(text)) return null;
  const cased = /\p{Ll}/u.test(text) ? text : titleCase(text);
  return cased.slice(0, max);
}

function cleanState(value: unknown): string | null {
  const text = collapse(value).toUpperCase();
  return /^[A-Z]{2}$/.test(text) ? text : null;
}

function cleanZip(value: unknown): string | null {
  const text = collapse(value);
  if (/^\d{5}(-\d{4})?$/.test(text)) return text;
  // Some cards print the nine digits with a space, or run together.
  const digits = text.replace(/[\s-]/g, '');
  if (/^\d{9}$/.test(digits)) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return null;
}

function cleanIdType(value: unknown): BuyReceiptIdType | null {
  const text = collapse(value).toLowerCase();
  return BUY_RECEIPT_ID_TYPES.find((type) => type.toLowerCase() === text) ?? null;
}

/** The whole number, as the form's one ID number box accepts it. A number of 4 or fewer characters is not a real one. */
function cleanIdNumber(value: unknown): string | null {
  const text = collapse(value).toUpperCase();
  if (!/^[A-Z0-9 -]+$/.test(text) || text.length > SELLER_ID_NUMBER_MAX) return null;
  return text.replace(/[^A-Z0-9]/g, '').length > 4 ? text : null;
}

/** "M" / "Male" → the list's code. */
function cleanCode(value: unknown, list: readonly CodeChoice[]): string | null {
  const text = collapse(value).toUpperCase();
  if (!text) return null;
  return list.find((choice) => choice.code === text || choice.label.toUpperCase() === text)?.code ?? null;
}

/**
 * Card hair/eye wording → the NCIC code. Cards print the code ("BRO") or the
 * word ("BROWN"); a few use other spellings ("BLN"/"BLD" for blond, "BAL" for bald).
 */
const HAIR_ALIASES: Record<string, string> = { BAL: 'BLD', BALD: 'BLD', BLOND: 'BLN', BLONDE: 'BLN', GREY: 'GRY', SAN: 'SDY', WHT: 'WHI', BRN: 'BRO', BLACK: 'BLK' };
const EYE_ALIASES: Record<string, string> = { BRN: 'BRO', GREY: 'GRY', HAZEL: 'HAZ', BLUE: 'BLU', GREEN: 'GRN', BLACK: 'BLK', BROWN: 'BRO', MULTI: 'MUL' };

function cleanColor(value: unknown, list: readonly CodeChoice[], aliases: Record<string, string>): string | null {
  const text = collapse(value).toUpperCase();
  if (!text) return null;
  return cleanCode(aliases[text] ?? text, list);
}

/**
 * Upper-case, label stripped ("HGT", "WGT:"), curly and prime marks made plain:
 * ’ ′ → '   ” ″ '' → ". Cards and the model write the same height many ways.
 */
function measureText(value: unknown, labels: RegExp): string {
  return collapse(value)
    .toUpperCase()
    .replace(labels, '')
    .replace(/[’‘′`´]/g, "'")
    .replace(/[”“″]|''/g, '"')
    .trim();
}

function inRange(inches: number): number | null {
  return Number.isInteger(inches) && inches >= SELLER_HEIGHT_MIN_IN && inches <= SELLER_HEIGHT_MAX_IN ? inches : null;
}

/**
 * Height → total inches, or null. Every way a card prints it:
 * "5-04", "5'04\"", "6' -02\"" (Florida, owner's card 2026-12-05), "6'-02\"",
 * "5’04”", "5 ft 4 in", "504", "HGT 5-04", "6'"; inches alone "72 in"; and
 * metric on foreign IDs, "188 cm" / "1.88 m". "64" with no mark is ambiguous → null.
 */
function cleanHeight(value: unknown): number | null {
  const text = measureText(value, /^(HGT|HEIGHT|HT)\s*[:.]?\s*/);
  if (!text) return null;

  const cm = /^(\d{3})(?:[.,]\d+)?\s*CM$/.exec(text);
  if (cm) return inRange(Math.round(Number(cm[1]) / 2.54));
  const metres = /^(\d)[.,](\d{2})\s*M$/.exec(text);
  if (metres) return inRange(Math.round((Number(metres[1]) * 100 + Number(metres[2])) / 2.54));

  const totalInches = /^(\d{2,3})\s*(?:"|IN\.?|INCH(?:ES)?)$/.exec(text);
  if (totalInches) return inRange(Number(totalInches[1]));

  const feetOnly = /^(\d)\s*(?:'|FT\.?|FEET)$/.exec(text);
  if (feetOnly) return inRange(Number(feetOnly[1]) * 12);

  const compact = /^(\d)(\d{2})$/.exec(text);
  const feetInches = /^(\d)\s*('|FT\.?|FEET)?\s*(-)?\s*(\d{1,2})\s*(?:"|IN\.?|INCH(?:ES)?)?$/.exec(text);
  // "5 4" is fine, "54" is not: a feet/inches reading needs a mark, a dash or a space.
  const separated = feetInches && (feetInches[2] || feetInches[3] || /\d\s+\d/.test(text));
  const feet = compact ? compact[1] : separated ? feetInches![1] : null;
  const inches = compact ? compact[2] : separated ? feetInches![4] : null;
  if (feet == null || inches == null || Number(inches) > 11) return null;
  return inRange(Number(feet) * 12 + Number(inches));
}

/** "135", "135 lb", "WGT 135 LBS" → 135; "80 kg" (foreign IDs) → 176. */
function cleanWeight(value: unknown): number | null {
  const text = measureText(value, /^(WGT|WEIGHT|WT)\s*[:.]?\s*/);
  const kg = /^(\d{2,3})(?:[.,]\d+)?\s*KGS?$/.exec(text);
  const pounds = kg
    ? Math.round(Number(kg[1]) * 2.20462)
    : /^\d{2,3}$/.test(text.replace(/\s*(LBS?|POUNDS?)\.?$/, ''))
      ? Number(text.replace(/\s*(LBS?|POUNDS?)\.?$/, ''))
      : null;
  return pounds != null && pounds >= 1 && pounds <= SELLER_WEIGHT_MAX_LB ? pounds : null;
}

/** Sex as printed. "X" (US passports since 2022, some states) has no FinderPawn code → Unknown. */
function cleanGender(value: unknown): string | null {
  const text = collapse(value).toUpperCase();
  return cleanCode(text === 'X' ? 'U' : text, SELLER_GENDERS);
}

/** Only a US state (or DC / territory) can be "Issued by": that is the list the form and FinderPawn offer. */
function cleanIssuedBy(value: unknown): string | null {
  const text = cleanState(value);
  return text && (US_STATE_CODES as readonly string[]).includes(text) ? text : null;
}

const COUNTRY_ALIASES: Record<string, string> = {
  USA: 'US', 'U.S.A.': 'US', 'U.S.': 'US', 'UNITED STATES': 'US', 'UNITED STATES OF AMERICA': 'US',
  CAN: 'CA', MEX: 'MX', 'MÉXICO': 'MX', UK: 'GB', GBR: 'GB', 'GREAT BRITAIN': 'GB', DEU: 'DE', FRA: 'FR',
  ITA: 'IT', ESP: 'ES', BRA: 'BR', CHN: 'CN', IND: 'IN', JPN: 'JP', AUS: 'AU',
};

/** The address's country → a code on the form's Country list, or null (the box keeps its value). */
function cleanCountry(value: unknown): string | null {
  const text = collapse(value).toUpperCase();
  if (!text) return null;
  return cleanCode(COUNTRY_ALIASES[text] ?? text, SELLER_COUNTRIES);
}

function cleanDob(value: unknown, now: Date): string | null {
  const text = collapse(value);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (year < 1900) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return text > easternDayKey(now) ? null : text;
}

/** The model's reply as text → an object, or null. Tolerates a code fence or a sentence around the JSON. */
export function parseIdReadJson(text: string): Record<string, unknown> | null {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const parsed: unknown = JSON.parse(text.slice(start, end + 1));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** "Apt 4B", "#4b", "Unit 12" → "4B" / "12"; anything longer than an apartment number → null. */
function cleanApt(value: unknown): string | null {
  const text = collapse(value).slice(0, 40);
  if (!text) return null;
  const bare = text.replace(/^(?:apt\.?|apartment|suite|ste\.?|unit|#)\s*#?\s*/i, '').toUpperCase();
  return /^[A-Z0-9-]{1,10}$/.test(bare) ? bare : null;
}

/** Whatever came back → values the form accepts, or null for each one that does not qualify. */
export function coerceIdRead(raw: unknown, now: Date = new Date()): IdReadFields {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...EMPTY_ID_READ };
  const source = raw as Record<string, unknown>;
  // The name in parts; an answer in the old shape ("name") is split.
  const legacy = source.lastName === undefined && source.firstName === undefined && typeof source.name === 'string'
    ? splitSellerName(source.name)
    : null;
  return {
    lastName: cleanText(legacy ? legacy.last : source.lastName, 60),
    firstName: cleanText(legacy ? legacy.first : source.firstName, 60),
    middleName: cleanText(legacy ? legacy.middle : source.middleName, 60),
    street: cleanText(source.street, 120),
    apt: cleanApt(source.apt),
    city: cleanText(source.city, 80),
    state: cleanState(source.state),
    zip: cleanZip(source.zip),
    idType: cleanIdType(source.idType),
    idNumber: cleanIdNumber(source.idNumber),
    issuedBy: cleanIssuedBy(source.issuedBy),
    country: cleanCountry(source.country),
    gender: cleanGender(source.sex ?? source.gender),
    heightIn: cleanHeight(source.height),
    weightLb: cleanWeight(source.weight),
    hair: cleanColor(source.hair, SELLER_HAIR, HAIR_ALIASES),
    eyes: cleanColor(source.eyes, SELLER_EYES, EYE_ALIASES),
    dob: cleanDob(source.dob, now),
  };
}

export function idReadIsEmpty(fields: IdReadFields): boolean {
  return Object.values(fields).every((value) => value === null);
}

/**
 * Write what was read into the boxes that are still empty. Never overwrites.
 *
 * State and Country are the boxes a blank receipt does not start empty: "FL" and "US".
 * That default gives way to the ID's state only when nobody has typed any part
 * of the address — otherwise an out-of-state license would put "OH" beside a
 * Naples street the seller typed themselves.
 */
export function applyIdReadToDraft(draft: BuyReceiptDraft, fields: IdReadFields): BuyReceiptDraft {
  const empty = (value: string) => value.trim() === '';
  const fill = (current: string, read: string | null) => (empty(current) && read ? read : current);
  // For a business the address boxes are the company's: the card's home address never goes there.
  const business = Boolean(draft.sellerBusinessKind);
  const addressUntouched = !business && empty(draft.sellerStreet) && empty(draft.sellerCity) && empty(draft.sellerZip);
  const stateOpen = empty(draft.sellerState) || (draft.sellerState.trim().toUpperCase() === DEFAULT_STATE && addressUntouched);
  // Country starts "US" the same way; a Canadian or Mexican license may replace it on the same terms.
  const countryOpen = empty(draft.sellerCountry) || (draft.sellerCountry.trim().toUpperCase() === DEFAULT_SELLER_COUNTRY && addressUntouched);
  const number = (current: string, read: number | null) => (empty(current) && read != null ? String(read) : current);

  return {
    ...draft,
    sellerLastName: fill(draft.sellerLastName, fields.lastName),
    sellerFirstName: fill(draft.sellerFirstName, fields.firstName),
    sellerMiddleName: fill(draft.sellerMiddleName, fields.middleName),
    sellerStreet: business ? draft.sellerStreet : fill(draft.sellerStreet, fields.street),
    // The Apt belongs to the street it was read with: filled only when the Street box was empty too.
    sellerApt: !business && empty(draft.sellerStreet) ? fill(draft.sellerApt, fields.apt) : draft.sellerApt,
    sellerCity: business ? draft.sellerCity : fill(draft.sellerCity, fields.city),
    sellerState: !business && stateOpen && fields.state ? fields.state : draft.sellerState,
    sellerZip: business ? draft.sellerZip : fill(draft.sellerZip, fields.zip),
    sellerIdType: fill(draft.sellerIdType, fields.idType),
    sellerIdNumber: fill(draft.sellerIdNumber, fields.idNumber),
    sellerIdIssuedBy: fill(draft.sellerIdIssuedBy, fields.issuedBy),
    sellerCountry: countryOpen && fields.country ? fields.country : draft.sellerCountry,
    sellerGender: fill(draft.sellerGender, fields.gender),
    sellerHeight: number(draft.sellerHeight, fields.heightIn),
    sellerWeight: number(draft.sellerWeight, fields.weightLb),
    sellerHair: fill(draft.sellerHair, fields.hair),
    sellerEyes: fill(draft.sellerEyes, fields.eyes),
    sellerDob: fill(draft.sellerDob, fields.dob),
  };
}

/** "First Middle Last" from what was read — for the Local Pickup log, which keeps one name. */
export function idReadFullName(fields: Pick<IdReadFields, 'firstName' | 'middleName' | 'lastName'>): string | null {
  const name = [fields.firstName, fields.middleName, fields.lastName].filter(Boolean).join(' ');
  return name || null;
}

/** The last four letters or digits of the number read — the Local Pickup log keeps only these. */
export function idReadLast4(fields: Pick<IdReadFields, 'idNumber'>): string | null {
  const characters = (fields.idNumber ?? '').replace(/[^A-Za-z0-9]/g, '');
  return characters.length >= 4 ? characters.slice(-4).toUpperCase() : null;
}
