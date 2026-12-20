import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SpotData } from '@/types/product';

const feed = vi.hoisted(() => ({ spot: null as unknown as SpotData }));
vi.mock('@/lib/spot-price', () => ({ fetchSpotData: async () => feed.spot }));

import { buildOrderDraft, isOrderDraftError } from '@/lib/checkout-pricing';
import { loadOfferProducts } from '@/lib/offers-server';

// Found 2026-12-20: the feed can answer for gold and not silver. Silver pieces
// were then charged on a built-in $33/oz instead of being refused.
const base = { status: 'available', quantity: 1, price_mode: 'spot-multiplier', pricing_multiplier: 2, images: [], image_urls: [], manual_price_label: null, sold_price: null, sku: null, inventory_number: '1', item_year: null };
const gold = { ...base, id: 'g', title: 'Gold chain', category: 'Gold', purity: 14, weight_grams: 10, gram_weight: 10 };
const silver = { ...base, id: 's', title: 'Silver cuff', category: 'Silver', purity: 925, weight_grams: 100, gram_weight: 100 };
const fixedSilver = { ...silver, id: 'f', title: 'Fixed spoon', price_mode: 'manual', manual_price_label: '$80' };

const client = (rows: unknown[]) => ({ from: () => ({ select: () => ({ in: async () => ({ data: rows, error: null }) }) }) }) as never;
const draft = (...rows: { id: string }[]) =>
  buildOrderDraft(client(rows), rows.map((r) => ({ productId: r.id, quantity: 1 })), 'local-pickup', 'FL');

describe('silver quote missing while gold still answers', () => {
  beforeEach(() => {
    feed.spot = { goldPerTroyOz: 3678, silverPerTroyOz: null, fetchedAt: 1, source: 'api' };
  });

  it('refuses the silver piece, and names only that piece', async () => {
    const result = await draft(gold, silver);
    expect(result).toMatchObject({ status: 503, code: 'spot_unavailable' });
    if (!isOrderDraftError(result)) return;
    expect(result.error).toContain('Silver cuff');
    expect(result.error).not.toContain('Gold chain');
  });

  it('still sells gold and fixed-price silver', async () => {
    expect(isOrderDraftError(await draft(gold))).toBe(false);
    expect(isOrderDraftError(await draft(fixedSilver))).toBe(false);
  });

  it('gives Make an Offer no silver price to work from', async () => {
    const offers = await loadOfferProducts(client([gold, silver, fixedSilver]), ['g', 's', 'f']);
    expect(offers.get('s')?.listedPrice).toBeNull();
    expect(offers.get('g')?.listedPrice).toBeGreaterThan(0);
    expect(offers.get('f')?.listedPrice).toBe(80);
  });
});

describe('silver standing on its last known price', () => {
  const at = (minutes: number) => ({ goldPerTroyOz: 3678, silverPerTroyOz: null, fetchedAt: 1, source: 'api' as const, lastKnown: { silver: { price: 43, at: Date.now() - minutes * 60_000 } } });

  it('sells within two hours of the quote, at that quote', async () => {
    feed.spot = at(119);
    const result = await draft(silver);
    if (isOrderDraftError(result)) throw new Error(result.error);
    expect(result.items[0].price_snapshot).toBe(Math.round((43 / 31.1034768) * 100 * 0.925 * 2));
    expect((await loadOfferProducts(client([silver]), ['s'])).get('s')?.listedPrice).toBeGreaterThan(0);
  });

  it('refuses after two hours, at checkout and in Make an Offer', async () => {
    feed.spot = at(121);
    expect(await draft(silver)).toMatchObject({ code: 'spot_unavailable' });
    expect((await loadOfferProducts(client([silver]), ['s'])).get('s')?.listedPrice).toBeNull();
  });
});

describe('the cases that already worked', () => {
  it('sells silver at the live quote', async () => {
    feed.spot = { goldPerTroyOz: 3678, silverPerTroyOz: 43, fetchedAt: 1, source: 'api' };
    const result = await draft(silver);
    if (isOrderDraftError(result)) throw new Error(result.error);
    expect(result.items[0].price_snapshot).toBe(Math.round((43 / 31.1034768) * 100 * 0.925 * 2));
  });

  it('refuses gold and silver when the whole feed is down', async () => {
    feed.spot = { goldPerTroyOz: 3300, silverPerTroyOz: null, fetchedAt: 1, source: 'fallback' };
    expect(await draft(gold)).toMatchObject({ code: 'spot_unavailable' });
    expect(await draft(silver)).toMatchObject({ code: 'spot_unavailable' });
  });
});
