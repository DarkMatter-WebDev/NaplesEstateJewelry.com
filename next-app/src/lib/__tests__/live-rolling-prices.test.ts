import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildRoll } from '@/lib/rolling-digits';
import { FEED_LAG_MS, FEED_STEP_MS, firstCheckAt, newerSpot, nextCheckTime, SPOT_CHECK_INTERVAL_MS, SPOT_PAGE_CHECK_INTERVAL_MS } from '@/lib/live-spot';
import { cycleProgress, formatRemaining } from '@/components/shop/SpotCountdown';
import { formatQuoteTime } from '@/components/shop/LivePrices';
import { shownSpot } from '@/lib/spot-figures';
import { getStorefrontDisplayPrice, isItemPriceUnavailable, pricedFields } from '@/lib/pricing';
import type { Product, SpotData } from '@/types/product';

const api = (over: Partial<SpotData> = {}): SpotData => ({ goldPerTroyOz: 3678.37, silverPerTroyOz: 42.79, fetchedAt: 1000, source: 'api', ...over });
const fallback = api({ goldPerTroyOz: 3300, silverPerTroyOz: null, source: 'fallback' });
const chain = {
  id: 'x', title: 'Chain', status: 'available', category: 'Gold', price_mode: 'spot-multiplier',
  pricing_multiplier: 1.35, purity: 10, weight_grams: 40, gram_weight: null, manual_price_label: null, sold_price: null,
} as unknown as Product;

const moving = (from: string, to: string) => buildRoll(from, to)?.map((c) => c.strip.join('')) ?? null;

describe('rolling digits', () => {
  it('rolls only the digits that changed, up for a rise', () => {
    expect(moving('$2,661', '$2,670')).toEqual(['', '', '', '', '67', '1234567890']);
    expect(buildRoll('$2,661', '$2,670')?.[4]).toMatchObject({ up: true, order: 1 });
  });
  it('rolls down for a fall, ending on the new digit', () => {
    expect(moving('$2,670', '$2,669')).toEqual(['', '', '', '', '67', '90']);
    expect(buildRoll('$2,670', '$2,669')?.[5]).toMatchObject({ char: '9', up: false });
  });
  it('lines up from the right when the price gains or loses a digit', () => {
    expect(moving('$999', '$1,002')).toEqual(['', '1', '', '90', '90', '9012']);
    expect(buildRoll('$1,002', '$999')).toHaveLength(4);
  });
  it('keeps a suffix still and never rolls words or an unchanged amount', () => {
    expect(moving('$3,678/oz', '$3,679/oz')?.slice(-3)).toEqual(['', '', '']);
    expect(buildRoll('Sold', '$100')).toBeNull();
    expect(buildRoll('$2,661', '$2,661.00')).toBeNull();
  });
});

describe('which spot a page shows', () => {
  it('uses the newer quote, and never lets a backup number stand', () => {
    const live = api({ fetchedAt: 2000 });
    expect(newerSpot(api(), live)).toBe(live);
    const newerPage = api({ fetchedAt: 3000 });
    expect(newerSpot(newerPage, live)).toBe(newerPage);
    expect(newerSpot({ ...fallback, fetchedAt: 9000 }, live)).toBe(live);
    expect(newerSpot(null, live)).toBe(live);
  });
  it('checks an old or failed page at once, a fresh one after one cycle', () => {
    const now = 10_000_000;
    expect(firstCheckAt(now - 60_000, true, now)).toBe(now - 60_000 + SPOT_CHECK_INTERVAL_MS);
    expect(firstCheckAt(now - 3_600_000, true, now)).toBe(now);
    expect(firstCheckAt(now, false, now)).toBe(now);
    // A visitor whose clock is slow must not wait longer than one interval.
    expect(firstCheckAt(now + 3_600_000, true, now)).toBe(now + SPOT_CHECK_INTERVAL_MS);
  });
  it('asks at once when the page is new but its quote is old (2026-12-21 stuck hero)', () => {
    const now = 10_000_000;
    expect(firstCheckAt(now, true, now, SPOT_PAGE_CHECK_INTERVAL_MS, now - 12 * 3_600_000)).toBe(now);
  });
});

describe('the countdown cycle (2026-12-21)', () => {
  it('is one minute by default and 30 seconds on /spot-prices, the feed\'s own step', () => {
    expect(SPOT_CHECK_INTERVAL_MS).toBe(60_000);
    expect(SPOT_PAGE_CHECK_INTERVAL_MS).toBe(30_000);
    expect(FEED_STEP_MS).toBe(30_000);
  });
  it('lands each check just after the feed\'s next quote', () => {
    const tick = 1_000_000_000;
    // Checked 3.2 s after a quote: next /spot-prices check 30 s on, the product page's 60 s on.
    expect(nextCheckTime(tick + 3_200, 30_000, tick)).toBe(tick + FEED_STEP_MS + FEED_LAG_MS);
    expect(nextCheckTime(tick + 3_200, 60_000, tick)).toBe(tick + 2 * FEED_STEP_MS + FEED_LAG_MS);
    // A page opened mid-step waits for the next quote, never less than half a cycle.
    expect(nextCheckTime(tick + 20_000, 30_000, tick)).toBe(tick + 2 * FEED_STEP_MS + FEED_LAG_MS);
    expect(nextCheckTime(tick + 10_000, 30_000, tick)).toBe(tick + FEED_STEP_MS + FEED_LAG_MS);
  });
  it('falls back to a plain cycle when the quote time is unknown, old or ahead of the clock', () => {
    const now = 1_000_000_000;
    expect(nextCheckTime(now, 30_000, null)).toBe(now + 30_000);
    expect(nextCheckTime(now, 30_000, now - 3_600_000)).toBe(now + 30_000);
    expect(nextCheckTime(now, 30_000, now + 5_000)).toBe(now + 30_000);
  });
  it('fills the bar from empty to full across the cycle, whatever its length', () => {
    expect(cycleProgress(100, 100, 40_100)).toBe(0);
    expect(cycleProgress(20_100, 100, 40_100)).toBe(0.5);
    expect(cycleProgress(99_999, 100, 40_100)).toBe(1);
    expect(cycleProgress(0, 100, 40_100)).toBe(0);
  });
  it('counts down in minutes and seconds', () => {
    expect(formatRemaining(29_200)).toBe('0:30');
    expect(formatRemaining(1)).toBe('0:01');
    expect(formatRemaining(-5)).toBe('0:00');
    expect(formatRemaining(60_000)).toBe('1:00');
  });
  it('shows the quote time to the second, with the date only on another day', () => {
    const at = '2026-12-21T15:56:04Z';
    expect(formatQuoteTime(at, false, Date.parse('2026-12-21T16:00:00Z'))).toMatch(/^10:56:04\sAM EST$/);
    expect(formatQuoteTime(at, false, Date.parse('2026-12-22T16:00:00Z'))).toMatch(/^Dec 21, 2026, 10:56:04\sAM EST$/);
  });
});

describe('with the price feed down', () => {
  it('never shows the backup gold number, or a price built on it', () => {
    expect(shownSpot(fallback, 'gold')).toBeNull();
    expect(getStorefrontDisplayPrice(chain, fallback, false, 'en')).toBe('Call for price');
    expect(getStorefrontDisplayPrice(chain, fallback, false, 'es')).toBe('Llame para precio');
    expect(getStorefrontDisplayPrice(chain, api(), false, 'en')).toBe('$2,661');
  });
  it('treats a missing silver quote the same way, for silver only', () => {
    const noSilver = api({ silverPerTroyOz: null });
    expect(isItemPriceUnavailable({ ...chain, category: 'Silver' } as Product, noSilver)).toBe(true);
    expect(isItemPriceUnavailable(chain, noSilver)).toBe(false);
  });
  it('leaves fixed and sold prices alone', () => {
    expect(getStorefrontDisplayPrice({ ...chain, price_mode: 'manual', manual_price_label: '500' } as Product, fallback, false)).toBe('$500');
    expect(getStorefrontDisplayPrice({ ...chain, status: 'sold', sold_price: 900 } as Product, fallback, false)).toBe('$900');
  });
  it('sends the browser every column the price needs', () => {
    expect(getStorefrontDisplayPrice(pricedFields(chain) as Product, api(), false)).toBe(getStorefrontDisplayPrice(chain, api(), false));
  });
});

describe('the shared spot store', () => {
  const T0 = Date.UTC(2026, 11, 21, 15, 0, 0);
  let visible: (() => void) | null;
  let doc: { hidden: boolean; addEventListener: (n: string, f: () => void) => void; removeEventListener: () => void };
  const quote = (gold: number, ageMs = 0) => ({ ok: true, json: async () => ({ ...api({ goldPerTroyOz: gold, fetchedAt: Date.now() }), quotedAt: new Date(Date.now() - ageMs).toISOString() }) });

  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers({ now: T0 });
    visible = null;
    doc = { hidden: false, addEventListener: (_n, f) => { visible = f; }, removeEventListener: () => { visible = null; } };
    vi.stubGlobal('document', doc);
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.doUnmock('react'); });

  /** The store as a mounted price sees it, without a DOM. */
  async function mount(fetchedAt = T0) {
    let read: () => SpotData | null = () => null;
    let stop: () => void = () => {};
    vi.doMock('react', () => ({
      useSyncExternalStore: (sub: (f: () => void) => () => void, get: () => SpotData | null) => { stop = sub(() => {}); read = get; return get(); },
      useEffect: (f: () => void) => f(),
    }));
    const store = await import('@/lib/live-spot');
    store.useLiveSpot(api({ fetchedAt }));
    return { gold: () => read()?.goldPerTroyOz, stop: () => stop(), store };
  }

  it('checks after one cycle, then every cycle, and stops when nothing shows a price', async () => {
    const fetchMock = vi.fn(async () => quote(3700));
    vi.stubGlobal('fetch', fetchMock);
    const page = await mount();
    await vi.advanceTimersByTimeAsync(SPOT_CHECK_INTERVAL_MS - 1);
    expect(fetchMock).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(page.gold()).toBe(3700);
    await vi.advanceTimersByTimeAsync(SPOT_CHECK_INTERVAL_MS);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    page.stop();
    await vi.advanceTimersByTimeAsync(SPOT_CHECK_INTERVAL_MS * 3);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('asks again seconds later when the first answer is an old quote', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(quote(3600, 3_600_000)).mockImplementation(async () => quote(3700));
    vi.stubGlobal('fetch', fetchMock);
    const page = await mount(T0 - 3_600_000);
    await vi.advanceTimersByTimeAsync(0);
    expect(page.gold()).toBe(3600);
    await vi.advanceTimersByTimeAsync(4000);
    expect(page.gold()).toBe(3700);
    expect(fetchMock).toHaveBeenLastCalledWith(expect.stringMatching(/^\/api\/metal-prices\?at=\d+&again=1$/), expect.anything());
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('/spot-prices brings the next check forward to its 30-second cycle', async () => {
    const fetchMock = vi.fn(async () => quote(3700));
    vi.stubGlobal('fetch', fetchMock);
    const page = await mount();
    page.store.useSpotCheckInterval(SPOT_PAGE_CHECK_INTERVAL_MS);
    await vi.advanceTimersByTimeAsync(SPOT_PAGE_CHECK_INTERVAL_MS);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    // Fresh quote → the next one lands just after the feed's next quote, 33 s on.
    await vi.advanceTimersByTimeAsync(FEED_STEP_MS + FEED_LAG_MS);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('asks at once for the saved-items drawer opened on a fresh page', async () => {
    const fetchMock = vi.fn(async () => quote(3700));
    vi.stubGlobal('fetch', fetchMock);
    const page = await mount();
    page.store.useLiveSpot(null);
    await vi.advanceTimersByTimeAsync(0);
    expect(page.gold()).toBe(3700);
    page.store.useLiveSpot(null);
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('waits while the tab is hidden and checks when it is looked at again', async () => {
    const fetchMock = vi.fn(async () => quote(3700));
    vi.stubGlobal('fetch', fetchMock);
    await mount();
    doc.hidden = true;
    await vi.advanceTimersByTimeAsync(SPOT_CHECK_INTERVAL_MS * 4);
    expect(fetchMock).not.toHaveBeenCalled();
    doc.hidden = false;
    visible?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('keeps the last good price when the feed fails, and retries in a minute', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(quote(3700)).mockResolvedValueOnce({ ok: true, json: async () => fallback }).mockImplementation(async () => quote(3710));
    vi.stubGlobal('fetch', fetchMock);
    const page = await mount();
    await vi.advanceTimersByTimeAsync(SPOT_CHECK_INTERVAL_MS * 2);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(page.gold()).toBe(3700);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(page.gold()).toBe(3710);
  });
});

describe('where it is allowed', () => {
  const read = (p: string) => readFileSync(join(process.cwd(), 'src', p), 'utf8');
  it('checkout totals never follow the live store', () => {
    const src = read('components/checkout/CheckoutClient.tsx');
    expect(src).not.toContain('live-spot');
    expect(src).not.toContain('RollingPrice');
  });
  it('respects reduced motion', () => {
    expect(read('app/globals.css')).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.rolling-price-final \{ opacity: 1; \}/);
    expect(read('app/globals.css')).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.spot-live-dot \{ animation: none; \}\s*\.spot-countdown-bar \{ display: none !important; \}/);
  });
  it('wires the countdown: hero on /spot-prices, a filling bar on the product line (2026-12-21)', () => {
    expect(read('app/[locale]/spot-prices/page.tsx')).toContain('<SpotHeroCountdown initialSpot={initialSpot} isEs={isEs} />');
    const ticker = read('components/shop/PriceUpdateTicker.tsx');
    expect(ticker).toContain('<SpotCountdownBar');
    expect(ticker).toContain('useSpotCountdown()');
  });
  it('reads the feed fresh for open pages, and lets the CDN keep an answer only 10 s', () => {
    const route = read('app/api/metal-prices/route.ts');
    expect(route).toContain('fetchSpotData({ live: true })');
    expect(route).toContain('fetchMetalSpotPrices({ live: true })');
    expect(route).toContain("'public, s-maxage=10'");
    expect(readFileSync(join(process.cwd(), 'next.config.ts'), 'utf8')).toContain("value: 'public, s-maxage=10'");
  });
});
