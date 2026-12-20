import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product, SpotData } from '@/types/product';

const saved = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: () => ({ rpc: saved.rpc }) }));

import { fetchMetalSpotPrices, fetchSpotData } from '@/lib/spot-price';
import { formatLastKnownTime, LAST_KNOWN_SELL_LIMIT_MS, lastKnownSpot, liveSpot, sellableSpot, shownSpot } from '@/lib/spot-figures';
import { getMarketplaceSpotPriceError, getProductPriceValue, isLiveSpotMissing, isSpotPriceTooOldToSell } from '@/lib/pricing';
import { newerSpot } from '@/lib/live-spot';

// Owner, 2026-12-20: fall back to the last known gold or silver price, not a
// built-in $3,300 / $33.
const NOW = Date.UTC(2026, 11, 20, 17, 0, 0);
const QUOTED = '2026-12-20T16:13:00.000Z';
const ROWS = [
  { metal: 'gold', price: 3678.37, quoted_at: QUOTED },
  { metal: 'silver', price: '42.79', quoted_at: QUOTED },
  { metal: 'platinum', price: 0, quoted_at: QUOTED },
];
const ring = { status: 'available', category: 'Gold', price_mode: 'spot-multiplier', pricing_multiplier: 2, purity: 14, weight_grams: 10, gram_weight: 10, sold_price: null, manual_price_label: null } as unknown as Product;
const cuff = { ...ring, category: 'Silver', purity: 925 } as Product;

/** `feed` = price per symbol; a missing symbol is an outage for that metal only. */
function stubFetch(feed: Record<string, number>, rows: unknown = ROWS) {
  const mock = vi.fn(async (url: string) => {
    if (url.includes('/rest/v1/spot_last_known')) {
      return rows === 'missing' ? { ok: false, json: async () => ({ code: 'PGRST205' }) } : { ok: true, json: async () => rows };
    }
    const price = feed[url.split('/price/')[1].slice(0, 3)];
    if (price == null) throw new Error('timeout');
    return { ok: true, json: async () => ({ price, updatedAt: QUOTED }) };
  });
  vi.stubGlobal('fetch', mock);
  return mock;
}
const readsOf = (mock: ReturnType<typeof stubFetch>) => mock.mock.calls.filter(([url]) => url.includes('spot_last_known')).length;

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://db.test');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon');
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe('reading the feed', () => {
  it('does not touch the saved prices while every metal answers', async () => {
    const mock = stubFetch({ XAU: 3700, XAG: 43 });
    const spot = await fetchSpotData();
    expect(spot).toMatchObject({ goldPerTroyOz: 3700, silverPerTroyOz: 43, source: 'api' });
    expect(spot.lastKnown).toBeUndefined();
    expect(readsOf(mock)).toBe(0);
  });

  it('keeps live gold and fills in only silver', async () => {
    stubFetch({ XAU: 3700 });
    const spot = await fetchSpotData();
    expect(spot.source).toBe('api');
    expect(shownSpot(spot, 'gold')).toBe(3700);
    expect(shownSpot(spot, 'silver')).toBe(42.79);
    expect(lastKnownSpot(spot, 'gold')).toBeNull();
    expect(lastKnownSpot(spot, 'silver')).toEqual({ price: 42.79, at: Date.parse(QUOTED) });
  });

  it('uses the saved prices when the whole feed is down, and ignores a bad row', async () => {
    stubFetch({});
    const spot = await fetchMetalSpotPrices();
    expect(spot).toMatchObject({ gold: null, silver: null, source: 'fallback' });
    expect(spot.lastKnown?.gold?.price).toBe(3678.37);
    expect(spot.lastKnown?.platinum).toBeUndefined();
  });

  it('has no price at all, and no built-in one, before the SQL is run', async () => {
    stubFetch({}, 'missing');
    const spot = await fetchSpotData();
    expect(shownSpot(spot, 'gold')).toBeNull();
    expect(getProductPriceValue(ring, spot)).toBeNull();
    expect(getProductPriceValue(ring, null)).toBeNull();
  });
});

describe('what a last known price may be used for', () => {
  const at = NOW - 60_000;
  const down: SpotData = { goldPerTroyOz: null, silverPerTroyOz: null, fetchedAt: NOW, source: 'fallback', lastKnown: { gold: { price: 3678, at }, silver: { price: 43, at } } };

  it('prices the item exactly as a live quote of the same figure would', () => {
    const live: SpotData = { goldPerTroyOz: 3678, silverPerTroyOz: 43, fetchedAt: NOW, source: 'api' };
    expect(getProductPriceValue(ring, down)).toBe(getProductPriceValue(ring, live));
    expect(getProductPriceValue(cuff, down)).toBe(getProductPriceValue(cuff, live));
  });

  it('sells up to the limit, then only shows', () => {
    expect(sellableSpot(down, 'gold', at + LAST_KNOWN_SELL_LIMIT_MS)).toBe(3678);
    expect(sellableSpot(down, 'gold', at + LAST_KNOWN_SELL_LIMIT_MS + 1)).toBeNull();
    expect(shownSpot(down, 'gold')).toBe(3678);
    const recent: SpotData = { ...down, lastKnown: { gold: { price: 3678, at: Date.now() - 60_000 } } };
    expect(isSpotPriceTooOldToSell(ring, recent)).toBe(false);
    expect(isSpotPriceTooOldToSell(cuff, recent)).toBe(true);
  });

  it('is never sent to eBay, Etsy, Facebook, Instagram or a feed', () => {
    expect(liveSpot(down, 'gold')).toBeNull();
    expect(isLiveSpotMissing(ring, down)).toBe(true);
    expect(getMarketplaceSpotPriceError(ring, down)).toMatch(/unavailable/);
    expect(getMarketplaceSpotPriceError(cuff, { ...down, source: 'api', goldPerTroyOz: 3700 })).toMatch(/silver/);
  });

  it('stands in on an open page only until a live quote is heard', () => {
    const live: SpotData = { goldPerTroyOz: 3700, silverPerTroyOz: 43, fetchedAt: NOW - 9000, source: 'api' };
    expect(newerSpot(null, down)).toBe(down);
    expect(newerSpot(live, down)).toBe(live);
    expect(newerSpot(down, live)).toBe(live);
  });

  it('says when it was real, in Naples time', () => {
    expect(formatLastKnownTime(Date.parse(QUOTED), false).replace(/\s/g, ' ')).toBe('Dec 20, 11:13 AM');
  });
});

describe('saving the live quotes', () => {
  const quotes = { gold: 3700, silver: 43, platinum: null, palladium: 1500, quotedAt: { gold: QUOTED, silver: QUOTED, platinum: null, palladium: null }, source: 'api' as const, fetchedAt: NOW };
  const reply = (error: unknown) => ({ abortSignal: async () => ({ error }) });

  it('saves only quotes with a price and a time, and skips an unchanged one', async () => {
    vi.resetModules();
    const { rememberSpotPrices } = await import('@/lib/spot-last-known-server');
    saved.rpc.mockReset().mockReturnValue(reply(null));
    await rememberSpotPrices(quotes);
    await rememberSpotPrices(quotes);
    expect(saved.rpc).toHaveBeenCalledTimes(1);
    expect(saved.rpc).toHaveBeenCalledWith('remember_spot_prices', { p_quotes: [
      { metal: 'gold', price: 3700, quoted_at: QUOTED },
      { metal: 'silver', price: 43, quoted_at: QUOTED },
    ] });
  });

  it('never throws, and tries again after a failure', async () => {
    vi.resetModules();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rememberSpotPrices } = await import('@/lib/spot-last-known-server');
    saved.rpc.mockReset().mockReturnValueOnce(reply({ message: 'no function' })).mockImplementationOnce(() => { throw new Error('down'); }).mockReturnValue(reply(null));
    for (let i = 0; i < 4; i += 1) await rememberSpotPrices(quotes);
    expect(saved.rpc).toHaveBeenCalledTimes(3);
  });
});
