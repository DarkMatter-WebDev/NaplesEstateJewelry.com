import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Owner, 2026-12-20 (address mockup 1): suggestions while typing a street
// address; a pick fills the other boxes. Typing by hand must always work.

const mocks = vi.hoisted(() => ({ checkRateLimit: vi.fn() }));
vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: mocks.checkRateLimit,
  getClientIp: vi.fn().mockReturnValue('192.0.2.1'),
}));

import {
  highlightPieces,
  normalizeSuggestInput,
  parseAddressComponents,
  parseAutocompleteResponse,
} from '@/lib/address-autocomplete';
import { POST as suggest } from '@/app/api/address/suggest/route';
import { POST as details } from '@/app/api/address/details/route';

const root = path.resolve(__dirname, '../..');
const read = (p: string) => readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');
const SESSION = '0b6c5d4e-1f2a-4b3c-9d8e-7f6a5b4c3d2e';
const PLACE = 'ChIJ_abcdefghijklmnop12345';
const post = (url: string, body: unknown) =>
  new Request(`https://example.com${url}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

describe('address suggestion helpers', () => {
  it('only looks up 3–120 characters', () => {
    expect(normalizeSuggestInput('19')).toBeNull();
    expect(normalizeSuggestInput('  1940   Gulf ')).toBe('1940 Gulf');
    expect(normalizeSuggestInput('x'.repeat(121))).toBeNull();
    expect(normalizeSuggestInput(42)).toBeNull();
  });

  it('keeps at most five suggestions with their bold ranges', () => {
    const one = (i: number) => ({
      placePrediction: {
        placeId: `${PLACE}${i}`,
        structuredFormat: {
          mainText: { text: `194${i} Gulf Shore Blvd N`, matches: [{ endOffset: 12 }] },
          secondaryText: { text: 'Naples, FL, USA' },
        },
      },
    });
    const list = parseAutocompleteResponse({ suggestions: [1, 2, 3, 4, 5, 6, 7].map(one) });
    expect(list).toHaveLength(5);
    expect(list[0]).toEqual({ placeId: `${PLACE}1`, main: '1941 Gulf Shore Blvd N', secondary: 'Naples, FL, USA', matches: [[0, 12]] });
    expect(parseAutocompleteResponse({ suggestions: [{ placePrediction: { placeId: 'bad id!' } }] })).toEqual([]);
    expect(parseAutocompleteResponse(null)).toEqual([]);
    expect(highlightPieces('1940 Gulf Shore', [[0, 12]])).toEqual([
      { text: '1940 Gulf Sh', bold: true },
      { text: 'ore', bold: false },
    ]);
  });

  it('turns Google address parts into our boxes', () => {
    const c = (longText: string, shortText: string, ...types: string[]) => ({ longText, shortText, types });
    expect(
      parseAddressComponents({
        addressComponents: [
          c('1940', '1940', 'street_number'),
          c('Gulf Shore Boulevard North', 'Gulf Shore Blvd N', 'route'),
          c('3', '3', 'subpremise'),
          c('Naples', 'Naples', 'locality', 'political'),
          c('Collier County', 'Collier County', 'administrative_area_level_2'),
          c('Florida', 'FL', 'administrative_area_level_1'),
          c('United States', 'US', 'country'),
          c('34102', '34102', 'postal_code'),
          c('5233', '5233', 'postal_code_suffix'),
        ],
      }),
    ).toEqual({ line1: '1940 Gulf Shore Blvd N', line2: '#3', city: 'Naples', state: 'FL', zip: '34102' });
    // Brooklyn-style: no locality, the borough is the city.
    expect(
      parseAddressComponents({
        addressComponents: [
          c('12', '12', 'street_number'),
          c('Main Street', 'Main St', 'route'),
          c('Brooklyn', 'Brooklyn', 'sublocality_level_1', 'sublocality'),
          c('New York', 'NY', 'administrative_area_level_1'),
          c('United States', 'US', 'country'),
          c('11201', '11201', 'postal_code'),
        ],
      }),
    ).toEqual({ line1: '12 Main St', line2: '', city: 'Brooklyn', state: 'NY', zip: '11201' });
    // Not the U.S., or no street: nothing filled.
    expect(parseAddressComponents({ addressComponents: [c('1', '1', 'street_number'), c('Rue', 'Rue', 'route'), c('France', 'FR', 'country')] })).toBeNull();
    expect(parseAddressComponents({ addressComponents: [c('Naples', 'Naples', 'locality'), c('United States', 'US', 'country')] })).toBeNull();
  });
});

describe('address routes', () => {
  const realFetch = globalThis.fetch;
  beforeEach(() => {
    mocks.checkRateLimit.mockReset().mockResolvedValue(true);
    vi.stubEnv('GOOGLE_PLACES_API_KEY', 'test-key');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    globalThis.fetch = realFetch;
  });

  it('says "off" without a key, so the box stays a plain box', async () => {
    vi.stubEnv('GOOGLE_PLACES_API_KEY', '');
    const res = await suggest(post('/api/address/suggest', { input: '1940 Gulf', session: SESSION }));
    expect(await res.json()).toEqual({ enabled: false, suggestions: [] });
    const d = await details(post('/api/address/details', { placeId: PLACE, session: SESSION }));
    expect(await d.json()).toEqual({ address: null });
  });

  it('asks Google for U.S. street addresses near Naples, with the session token, and never errors', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      suggestions: [{ placePrediction: { placeId: PLACE, structuredFormat: { mainText: { text: '1940 Gulf Shore Blvd N' }, secondaryText: { text: 'Naples, FL, USA' } } } }],
    })));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const res = await suggest(post('/api/address/suggest', { input: '1940 Gulf', session: SESSION, locale: 'es' }));
    const data = await res.json();
    expect(data.enabled).toBe(true);
    expect(data.suggestions[0].main).toBe('1940 Gulf Shore Blvd N');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://places.googleapis.com/v1/places:autocomplete');
    expect(init.headers['X-Goog-Api-Key']).toBe('test-key');
    const sent = JSON.parse(init.body);
    expect(sent).toMatchObject({ input: '1940 Gulf', sessionToken: SESSION, languageCode: 'es', includedRegionCodes: ['us'] });
    expect(sent.includedPrimaryTypes).toEqual(['street_address', 'premise', 'subpremise']);

    // Google error / rate limit / bad input → an empty list, still 200.
    globalThis.fetch = vi.fn().mockResolvedValue(new Response('nope', { status: 500 })) as unknown as typeof fetch;
    expect(await (await suggest(post('/api/address/suggest', { input: '1940 Gulf', session: SESSION }))).json()).toEqual({ enabled: true, suggestions: [] });
    mocks.checkRateLimit.mockResolvedValue(false);
    expect((await (await suggest(post('/api/address/suggest', { input: '1940 Gulf', session: SESSION }))).json()).suggestions).toEqual([]);
    expect((await (await suggest(post('/api/address/suggest', { input: '19', session: SESSION }))).json()).suggestions).toEqual([]);
  });

  it('asks Google for the address parts only (cheapest fields), billed in the same session', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      addressComponents: [
        { longText: '1940', shortText: '1940', types: ['street_number'] },
        { longText: 'Gulf Shore Boulevard North', shortText: 'Gulf Shore Blvd N', types: ['route'] },
        { longText: 'Naples', shortText: 'Naples', types: ['locality'] },
        { longText: 'Florida', shortText: 'FL', types: ['administrative_area_level_1'] },
        { longText: 'United States', shortText: 'US', types: ['country'] },
        { longText: '34102', shortText: '34102', types: ['postal_code'] },
      ],
    })));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const res = await details(post('/api/address/details', { placeId: PLACE, session: SESSION }));
    expect((await res.json()).address).toEqual({ line1: '1940 Gulf Shore Blvd N', line2: '', city: 'Naples', state: 'FL', zip: '34102' });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain(`/places/${PLACE}?sessionToken=${SESSION}`);
    expect(init.headers['X-Goog-FieldMask']).toBe('addressComponents');
  });
});

describe('address box wiring', () => {
  it('keeps the Google key server-side and the logo under the list', () => {
    const box = read('components/checkout/AddressAutocompleteInput.tsx');
    const server = read('lib/address-autocomplete-server.ts');
    expect(server).toContain("process.env.GOOGLE_PLACES_API_KEY");
    expect(box).not.toMatch(/GOOGLE_PLACES_API_KEY|googleapis/);
    expect(box).toContain('<GoogleWordmark');
    expect(box).toContain('autoComplete={autoComplete}');
  });

  it('is on checkout shipping and card billing, and the privacy page says so', () => {
    expect(read('components/checkout/CheckoutClient.tsx')).toContain('focusAfterPickId="checkout-address2"');
    expect(read('components/checkout/CardBillingInputs.tsx')).toContain('<AddressAutocompleteInput');
    // Make an Offer's own shipping street (2026-12-20 (20)) — tinted and noted like checkout.
    const offer = read('components/offers/OfferCheckoutClient.tsx');
    expect(offer).toContain('focusAfterPickId="offer-address2"');
    expect(offer).toContain('<AutofilledNote');
    expect(offer).not.toMatch(/<input id="offer-address1"/);
  });

  it('is on every other form where an address is typed (2026-12-20 (20))', () => {
    const forms: Array<[string, string]> = [
      ['components/account/AccountProfileForm.tsx', 'focusAfterPickId="profile-address2"'],
      ['components/pay/PayInvoiceClient.tsx', 'focusAfterPickId="pay-address2"'],
      ['components/admin/OrdersPanel.tsx', 'focusAfterPickId="manual-order-address2"'],
      ['components/admin/order-edit/EditOrderWindow.tsx', 'focusAfterPickId={`edit-${key}-line2`}'],
      ['components/admin/instant-sale/SaleDeliverySection.tsx', 'focusAfterPickId="sale-address2"'],
      ['components/admin/buy-receipts/BuyReceiptSheet.tsx', 'focusAfterPickId="brs-seller-apt"'],
    ];
    for (const [file, marker] of forms) {
      const src = read(file);
      expect(src, file).toContain('<AddressAutocompleteInput');
      expect(src, file).toContain(marker);
      // The box it moves to after a pick must exist.
      const target = marker.match(/focusAfterPickId=(?:"([^"]+)"|\{`([^`]+)`\})/)!;
      expect(src, file).toContain(target[1] ? `id="${target[1]}"` : `id={\`${target[2]}\`}`);
    }
    // The printed buy receipt never prints a hint in an empty Street box.
    expect(read('components/admin/buy-receipts/BuyReceiptSheet.tsx')).toMatch(/className="sheet-input"\s+autoComplete="off"\s+isEs=\{false\}\s+placeholder=""/);
    expect(read('app/[locale]/privacy/page.tsx')).toContain('Google address suggestions when you type an address');
    expect(read('lib/spanish-legal-copy.ts')).toContain('Sugerencias de direcciones de Google al escribir una dirección');
  });
});
