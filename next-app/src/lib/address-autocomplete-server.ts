import 'server-only';

import {
  ADDRESS_BIAS_CENTER,
  ADDRESS_BIAS_RADIUS_M,
  parseAddressComponents,
  parseAutocompleteResponse,
  type AddressPick,
  type AddressSuggestion,
} from '@/lib/address-autocomplete';

/**
 * Google Places API (New) calls behind `/api/address/suggest` and
 * `/api/address/details` (see `address-autocomplete.ts`).
 *
 * Credential (Netlify only, server-side, never NEXT_PUBLIC): `GOOGLE_PLACES_API_KEY`
 * — a Google Cloud key with ONLY "Places API (New)" allowed. Unset = the
 * feature is off and the address boxes behave exactly as before.
 *
 * Billing: one typing session (many suggest calls + one details call with the
 * same `sessionToken`) is billed as a session; details asks ONLY for
 * `addressComponents` (Essentials field).
 */
const PLACES_BASE = 'https://places.googleapis.com/v1';
const TIMEOUT_MS = 4000;

export function placesApiKey(): string | null {
  const key = (process.env.GOOGLE_PLACES_API_KEY ?? '').trim();
  return key || null;
}

export async function googleAddressSuggestions(
  key: string,
  input: string,
  sessionToken: string,
  isEs: boolean,
): Promise<AddressSuggestion[]> {
  const res = await fetch(`${PLACES_BASE}/places:autocomplete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask':
        'suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat',
    },
    body: JSON.stringify({
      input,
      sessionToken,
      languageCode: isEs ? 'es' : 'en',
      regionCode: 'us',
      includedRegionCodes: ['us'],
      // Street addresses only (no shops or landmarks): we only ship to addresses.
      includedPrimaryTypes: ['street_address', 'premise', 'subpremise'],
      locationBias: { circle: { center: ADDRESS_BIAS_CENTER, radius: ADDRESS_BIAS_RADIUS_M } },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!res.ok) {
    console.warn('[address-suggest] Google answered', res.status);
    return [];
  }
  return parseAutocompleteResponse(await res.json().catch(() => null));
}

export async function googleAddressDetails(
  key: string,
  placeId: string,
  sessionToken: string,
): Promise<AddressPick | null> {
  const url = `${PLACES_BASE}/places/${encodeURIComponent(placeId)}?sessionToken=${encodeURIComponent(sessionToken)}&languageCode=en&regionCode=us`;
  const res = await fetch(url, {
    headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'addressComponents' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!res.ok) {
    console.warn('[address-details] Google answered', res.status);
    return null;
  }
  return parseAddressComponents(await res.json().catch(() => null));
}
