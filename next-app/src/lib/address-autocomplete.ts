import { normalizeUsState, normalizeUsZip } from '@/lib/us-address';

/**
 * Address suggestions while typing a street address (owner, 2026-12-20,
 * address mockup 1: "auto search known addresses and show them options in a
 * dropdown, when they choose one, it autofills the rest of the fields").
 *
 * Google Places API (New), always through our own server routes
 * (`/api/address/suggest`, `/api/address/details`) so the key never reaches
 * the page. Pure helpers here (shared by the routes, the box and the tests);
 * the Google calls are in `address-autocomplete-server.ts`; the box is
 * `components/checkout/AddressAutocompleteInput.tsx`.
 *
 * ⛔ The suggestions are a convenience only. Typing by hand must always work,
 * and the box behaves like a plain input when the key is missing, Google is
 * down, the rate limit is hit, or nothing matches.
 */

/** Characters typed before the first lookup. */
export const ADDRESS_SUGGEST_MIN_CHARS = 3;
/** Longest input sent to Google. */
export const ADDRESS_SUGGEST_MAX_CHARS = 120;
/** Most suggestions shown under the box. */
export const ADDRESS_SUGGEST_MAX_RESULTS = 5;
/** Wait after the last keystroke before looking up (ms). */
export const ADDRESS_SUGGEST_DEBOUNCE_MS = 250;

/** Bias toward the store: suggestions nearest Naples come first (U.S. only). */
export const ADDRESS_BIAS_CENTER = { latitude: 26.142, longitude: -81.7948 };
export const ADDRESS_BIAS_RADIUS_M = 50000;

export type AddressSuggestion = {
  placeId: string;
  /** "1940 Gulf Shore Blvd N" */
  main: string;
  /** "Naples, FL, USA" */
  secondary: string;
  /** [start, end) character ranges of `main` that match what was typed (bolded). */
  matches: Array<[number, number]>;
};

export type AddressPick = {
  line1: string;
  line2: string;
  city: string;
  /** Two-letter U.S. state code, or '' when Google gave none we recognise. */
  state: string;
  /** Five-digit ZIP, or ''. */
  zip: string;
};

/** Google session tokens: a UUID from the browser (letters, digits, dashes). */
export function isValidSessionToken(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(value);
}

/** Google place ids: URL-safe letters, digits, `_` and `-`. */
export function isValidPlaceId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{10,400}$/.test(value);
}

/** Trimmed input worth a lookup, or null. */
export function normalizeSuggestInput(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.replace(/\s+/g, ' ').trim();
  if (text.length < ADDRESS_SUGGEST_MIN_CHARS || text.length > ADDRESS_SUGGEST_MAX_CHARS) return null;
  return text;
}

type GoogleText = { text?: string; matches?: Array<{ startOffset?: number; endOffset?: number }> };
type GoogleSuggestion = {
  placePrediction?: {
    placeId?: string;
    text?: GoogleText;
    structuredFormat?: { mainText?: GoogleText; secondaryText?: GoogleText };
  };
};

/** Google's autocomplete answer → at most five clean suggestions. */
export function parseAutocompleteResponse(body: unknown): AddressSuggestion[] {
  const list = (body as { suggestions?: GoogleSuggestion[] } | null)?.suggestions;
  if (!Array.isArray(list)) return [];
  const out: AddressSuggestion[] = [];
  for (const entry of list) {
    const p = entry?.placePrediction;
    if (!p || !isValidPlaceId(p.placeId)) continue;
    const mainText = p.structuredFormat?.mainText ?? p.text;
    const main = (mainText?.text ?? '').trim();
    if (!main) continue;
    const secondary = (p.structuredFormat?.secondaryText?.text ?? '').trim();
    const matches: Array<[number, number]> = [];
    for (const m of mainText?.matches ?? []) {
      const start = Math.max(0, Math.min(main.length, Number(m?.startOffset ?? 0)));
      const end = Math.max(start, Math.min(main.length, Number(m?.endOffset ?? 0)));
      if (end > start) matches.push([start, end]);
    }
    out.push({ placeId: p.placeId, main, secondary, matches });
    if (out.length >= ADDRESS_SUGGEST_MAX_RESULTS) break;
  }
  return out;
}

type GoogleComponent = { longText?: string; shortText?: string; types?: string[] };

/**
 * Google's address components → our boxes. Null when the place is not a U.S.
 * address or has no street at all (the shopper then keeps what they typed).
 */
export function parseAddressComponents(body: unknown): AddressPick | null {
  const list = (body as { addressComponents?: GoogleComponent[] } | null)?.addressComponents;
  if (!Array.isArray(list)) return null;
  const find = (type: string) => list.find((c) => Array.isArray(c?.types) && c.types.includes(type));
  const long = (type: string) => (find(type)?.longText ?? '').trim();
  const short = (type: string) => (find(type)?.shortText ?? find(type)?.longText ?? '').trim();

  const country = short('country');
  if (country && country.toUpperCase() !== 'US') return null;

  const number = long('street_number');
  // shortText is the postal form ("Gulf Shore Blvd N"), as on an envelope.
  const route = short('route');
  const line1 = [number, route].filter(Boolean).join(' ') || long('premise');
  if (!line1) return null;

  const unit = long('subpremise');
  const line2 = !unit ? '' : /^[A-Za-z0-9-]+$/.test(unit) ? `#${unit}` : unit;

  const city =
    long('locality') ||
    long('postal_town') ||
    long('sublocality_level_1') ||
    long('sublocality') ||
    long('neighborhood') ||
    long('administrative_area_level_3');

  return {
    line1,
    line2,
    city,
    state: normalizeUsState(short('administrative_area_level_1')) ?? '',
    zip: normalizeUsZip(long('postal_code'))?.slice(0, 5) ?? '',
  };
}

/** Splits a suggestion's main line into plain and bold (matched) pieces. */
export function highlightPieces(main: string, matches: Array<[number, number]>): Array<{ text: string; bold: boolean }> {
  const sorted = [...matches].sort((a, b) => a[0] - b[0]);
  const pieces: Array<{ text: string; bold: boolean }> = [];
  let at = 0;
  for (const [start, end] of sorted) {
    if (start < at) continue;
    if (start > at) pieces.push({ text: main.slice(at, start), bold: false });
    pieces.push({ text: main.slice(start, end), bold: true });
    at = end;
  }
  if (at < main.length) pieces.push({ text: main.slice(at), bold: false });
  return pieces;
}
