import type { LiveSpot, SpotMetal } from '@/lib/spot-figures';
import type { SpotData } from '@/types/product';

// Cap how long a cold render will wait on the upstream metal API. The values are
// cached for 300s, so only the first request per window pays the network cost —
// but a slow/cold upstream must never hold the whole page render hostage.
const SPOT_FETCH_TIMEOUT_MS = 1500;
const FEED_CACHE_SECONDS = 300;
/**
 * /api/metal-prices only (2026-12-21): open pages count down to the feed's next
 * quote (gold-api.com moves every 30 s, measured 12-21), so that route reads the
 * feed fresh, at most once per 5 s per server — no stale-while-revalidate answer.
 * gold-api.com allows 6 requests a second. Pages keep the 5-minute cached read.
 */
const LIVE_READ_REUSE_MS = 5 * 1000;
const liveReads = new Map<SpotMetal, { at: number; quote: Promise<FeedQuote | null> }>();

function readFeedLive(metal: SpotMetal): Promise<FeedQuote | null> {
  const recent = liveReads.get(metal);
  if (recent && Date.now() - recent.at < LIVE_READ_REUSE_MS) return recent.quote;
  const quote = readFeed(metal, true);
  liveReads.set(metal, { at: Date.now(), quote });
  return quote;
}

export const GRAMS_PER_TROY_OZ = 31.1034768;
export const GRAMS_PER_PENNYWEIGHT = 1.55517384;

const METAL_SYMBOLS = { gold: 'XAU', silver: 'XAG', platinum: 'XPT', palladium: 'XPD' } as const;

interface FeedQuote {
  price: number;
  /** ISO time the feed gives for its own quote. */
  quotedAt: string | null;
}

/**
 * One metal from the feed, or null. Each metal fails alone: a slow silver answer
 * must not cost the gold price. `fresh` skips the 5-minute cache (scheduled job
 * only; never from a page, which it would make uncacheable).
 */
async function readFeed(metal: SpotMetal, fresh = false): Promise<FeedQuote | null> {
  try {
    const res = await fetch(`https://api.gold-api.com/price/${METAL_SYMBOLS[metal]}/USD`, {
      ...(fresh ? { cache: 'no-store' as const } : { next: { revalidate: FEED_CACHE_SECONDS } }),
      signal: AbortSignal.timeout(SPOT_FETCH_TIMEOUT_MS),
    });
    const data = res.ok ? await res.json() : null;
    if (typeof data?.price !== 'number' || !(data.price > 0)) return null;
    return { price: data.price, quotedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null };
  } catch {
    return null;
  }
}

/**
 * The last real quotes we saved (`spot_last_known`), read only when the feed
 * cannot answer. Empty before the SQL is run or if the read fails — there is
 * deliberately NO built-in number behind this.
 *
 * Plain REST with the public key, not a Supabase client: this module also
 * reaches the browser bundle through checkout-pricing.ts. The time bucket in the
 * header is part of Next's cache key, so an outage never gets a row cached
 * during an earlier one.
 */
async function readLastKnown(): Promise<NonNullable<SpotData['lastKnown']>> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return {};
  try {
    const res = await fetch(`${url}/rest/v1/spot_last_known?select=metal,price,quoted_at`, {
      headers: { apikey: key, 'X-Client-Info': `naples-spot-${Math.floor(Date.now() / (FEED_CACHE_SECONDS * 1000))}` },
      next: { revalidate: FEED_CACHE_SECONDS },
      signal: AbortSignal.timeout(SPOT_FETCH_TIMEOUT_MS),
    });
    const rows: unknown = res.ok ? await res.json() : null;
    const saved: NonNullable<SpotData['lastKnown']> = {};
    for (const row of Array.isArray(rows) ? rows : []) {
      const price = Number(row?.price);
      const at = Date.parse(row?.quoted_at);
      if (row?.metal in METAL_SYMBOLS && price > 0 && Number.isFinite(at)) saved[row.metal as SpotMetal] = { price, at };
    }
    return saved;
  } catch {
    return {};
  }
}

/** Saved prices for the metals the feed did not answer for, or undefined when it answered for all. */
async function lastKnownFor(quotes: Partial<Record<SpotMetal, FeedQuote | null>>): Promise<SpotData['lastKnown']> {
  const missing = (Object.keys(quotes) as SpotMetal[]).filter((metal) => !quotes[metal]);
  if (missing.length === 0) return undefined;
  const saved = await readLastKnown();
  return Object.fromEntries(missing.flatMap((metal) => (saved[metal] ? [[metal, saved[metal]]] : [])));
}

export interface MetalSpotPrices {
  gold: number | null;
  silver: number | null;
  platinum: number | null;
  palladium: number | null;
  quotedAt: Record<SpotMetal, string | null>;
  source: 'api' | 'fallback';
  /** When this server read the feed. */
  fetchedAt: number;
  lastKnown?: SpotData['lastKnown'];
}

/** The same quote in the shape the live price components share. */
export function toLiveSpot(spot: MetalSpotPrices): LiveSpot {
  return {
    goldPerTroyOz: spot.gold,
    silverPerTroyOz: spot.silver,
    platinumPerTroyOz: spot.platinum,
    palladiumPerTroyOz: spot.palladium,
    quotedAt: spot.quotedAt.gold,
    fetchedAt: spot.fetchedAt,
    source: spot.source,
    ...(spot.lastKnown ? { lastKnown: spot.lastKnown } : {}),
  };
}

/** All four metals for /spot-prices and the live price check. Null = the feed did not answer. */
/** `live`: the open pages' price check (/api/metal-prices) — fresh, briefly shared. */
export async function fetchMetalSpotPrices({ fresh = false, live = false } = {}): Promise<MetalSpotPrices> {
  const read = (metal: SpotMetal) => (live ? readFeedLive(metal) : readFeed(metal, fresh));
  const [gold, silver, platinum, palladium] = await Promise.all([
    read('gold'), read('silver'), read('platinum'), read('palladium'),
  ]);
  const quotes = { gold, silver, platinum, palladium };
  const lastKnown = await lastKnownFor(quotes);
  return {
    gold: gold?.price ?? null,
    silver: silver?.price ?? null,
    platinum: platinum?.price ?? null,
    palladium: palladium?.price ?? null,
    quotedAt: {
      gold: gold?.quotedAt ?? null,
      silver: silver?.quotedAt ?? null,
      platinum: platinum?.quotedAt ?? null,
      palladium: palladium?.quotedAt ?? null,
    },
    source: gold ? 'api' : 'fallback',
    fetchedAt: Date.now(),
    ...(lastKnown ? { lastKnown } : {}),
  };
}

/**
 * Gold and silver for product pricing. `goldPerTroyOz` / `silverPerTroyOz` are
 * LIVE quotes or null; a saved price travels separately in `lastKnown`, so code
 * that must only use live prices (eBay, Etsy, the feeds) cannot pick it up by
 * accident.
 */
export async function fetchSpotData({ live = false } = {}): Promise<SpotData> {
  const read = (metal: SpotMetal) => (live ? readFeedLive(metal) : readFeed(metal));
  const [gold, silver] = await Promise.all([read('gold'), read('silver')]);
  const lastKnown = await lastKnownFor({ gold, silver });
  return {
    goldPerTroyOz: gold?.price ?? null,
    silverPerTroyOz: silver?.price ?? null,
    quotedAt: gold?.quotedAt ?? null,
    fetchedAt: Date.now(),
    source: gold ? 'api' : 'fallback',
    ...(lastKnown ? { lastKnown } : {}),
  };
}
