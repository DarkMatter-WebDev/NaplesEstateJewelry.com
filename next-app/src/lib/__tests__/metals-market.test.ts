import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { closedMarket, marketClosedLabel, marketPausedSentence, marketPausedShort, metalsMarket } from '@/lib/metals-market';
import type { SpotData } from '@/types/product';

vi.mock('server-only', () => ({}));

const MIN = 60_000;
const at = (iso: string) => Date.parse(iso);
/** Nothing has moved for `still` minutes; the feed stamped its quote 20 s ago. */
const market = (iso: string, still: number | null) => metalsMarket(at(iso), still == null ? null : at(iso) - still * MIN, at(iso) - 20_000);

describe('is the metals market open (2026-12-25 (20))', () => {
  it('regular hours, winter and summer time', () => {
    expect(market('2027-01-08T16:59:00-05:00', 0.5).closed).toBe(false); // Friday
    expect(market('2027-01-08T17:03:00-05:00', 3)).toMatchObject({ closed: true, resumes: 'sunday' });
    expect(market('2027-01-09T12:00:00-05:00', 900)).toMatchObject({ closed: true, resumes: 'sunday' });
    expect(market('2027-07-11T17:59:00-04:00', 900)).toMatchObject({ closed: true, resumes: 'today', checkAgainMs: MIN });
    expect(market('2027-07-13T17:30:00-04:00', 30)).toMatchObject({ closed: true, resumes: 'today' }); // Tuesday
    expect(market('2027-07-13T18:01:00-04:00', 0.2).closed).toBe(false);
  });

  it('a holiday: both metals still for 10 minutes, and no reopening time is guessed', () => {
    expect(market('2026-12-25T11:00:00-05:00', 9).closed).toBe(false);
    expect(market('2026-12-25T11:00:00-05:00', 11)).toMatchObject({ closed: true, resumes: null });
    expect(market('2026-12-25T22:41:00-05:00', 1900)).toMatchObject({ closed: true, resumes: 'sunday' });
  });

  it('in the regular closed hours the clock alone decides: a wobbling feed is not trading (2026-12-26 (2))', () => {
    expect(market('2026-12-26T09:46:00-05:00', 0)).toMatchObject({ closed: true, resumes: 'sunday' }); // Saturday
    expect(market('2027-01-08T17:00:00-05:00', 0)).toMatchObject({ closed: true, resumes: 'sunday' }); // Friday
    expect(market('2027-01-10T17:59:00-05:00', 0)).toMatchObject({ closed: true, resumes: 'today' }); // Sunday
    expect(market('2027-01-12T17:30:00-05:00', 0)).toMatchObject({ closed: true, resumes: 'today' }); // Tuesday
    expect(market('2027-01-12T16:59:00-05:00', 0).closed).toBe(false);
  });

  it('after the usual reopening it stays closed until a price moves, asking every minute', () => {
    expect(market('2027-01-10T18:02:00-05:00', 2900)).toEqual({ closed: true, resumes: null, checkAgainMs: MIN });
    expect(market('2027-01-10T18:02:00-05:00', 0).closed).toBe(false);
  });

  it('a stuck feed is not a closed market', () => {
    const now = at('2027-01-12T11:00:00-05:00');
    expect(metalsMarket(now, now - 60 * MIN, now - 60 * MIN).closed).toBe(false);
  });

  it('before the SQL is run only the regular hours decide', () => {
    expect(market('2027-01-09T12:00:00-05:00', null).closed).toBe(true);
    expect(market('2026-12-25T11:00:00-05:00', null).closed).toBe(false);
  });

  it('a feed that is down keeps its own words', () => {
    const shut = market('2027-01-09T12:00:00-05:00', 900);
    const spot = { goldPerTroyOz: 1, silverPerTroyOz: 1, fetchedAt: 1, market: shut } as SpotData;
    expect(closedMarket({ ...spot, source: 'api' })).toBe(shut);
    expect(closedMarket({ ...spot, source: 'fallback' })).toBeNull();
  });
});

describe('when the price last moved', () => {
  it('a different gold or silver price = just now; the same = the saved time; unknown = null', async () => {
    const { lastMovedAt } = await import('@/lib/metals-market-server');
    const spot = { goldPerTroyOz: 3636.98999, silverPerTroyOz: 42.622002, fetchedAt: 1, source: 'api' } as SpotData;
    const saved = { gold: { price: 3636.99, changedAt: 100 }, silver: { price: 42.622, changedAt: 200 } };
    expect(lastMovedAt(spot, saved, 9999)).toBe(200);
    expect(lastMovedAt({ ...spot, silverPerTroyOz: 42.63 }, saved, 9999)).toBe(9999);
    expect(lastMovedAt(spot, { gold: saved.gold }, 9999)).toBeNull();
    expect(lastMovedAt({ ...spot, goldPerTroyOz: null }, saved, 9999)).toBeNull();
  });
});

describe('the words (mockup 3)', () => {
  const shut = (resumes: 'sunday' | 'today' | null) => ({ closed: true, resumes, checkAgainMs: MIN });
  it('names the metal, so it cannot read as the store being closed', () => {
    expect(marketClosedLabel('gold', false)).toBe('Gold market closed');
    expect(marketClosedLabel('silver', true)).toBe('Mercado de la plata cerrado');
    expect(marketClosedLabel('all', false)).toBe('Metals market closed');
  });
  it('says when updates resume, or not when it is not known', () => {
    expect(marketPausedSentence(shut('sunday'), false)).toBe('Price updates are paused and resume Sunday at 6 PM ET.');
    expect(marketPausedSentence(shut(null), false)).toBe('Price updates are paused and resume when the market reopens.');
    expect(marketPausedShort(shut('today'), false)).toBe('Price updates paused \u00b7 Resume today 6 PM');
    expect(marketPausedShort(shut('sunday'), true)).toBe('Precios en pausa \u00b7 Se reanudan dom. 6 p. m.');
  });
  it('every page with a tap note is built knowing whether the market is closed', () => {
    // A page newer than the last price answer shows its own price, so it must carry `market` itself.
    for (const file of ['shop/(list)/shop-page-renderer.tsx', 'shop/[id]/product-page.tsx', 'spot-prices/page.tsx']) {
      expect(readFileSync(join(process.cwd(), 'src/app/[locale]', file), 'utf8')).toContain('withMetalsMarket(');
    }
  });
  it('the tap note stays on a phone screen', () => {
    expect(readFileSync(join(process.cwd(), 'src/components/shop/SpotRefreshPill.tsx'), 'utf8')).toContain('ref={keepOnScreen}');
  });
  it('checkout knows nothing about it', () => {
    for (const file of ['src/lib/checkout-pricing.ts', 'src/app/api/checkout/quote/route.ts']) {
      expect(readFileSync(join(process.cwd(), file), 'utf8')).not.toContain('metals-market');
    }
  });
});
