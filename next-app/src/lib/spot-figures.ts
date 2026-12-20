import type { SpotData } from '@/types/product';

/** SpotData plus what only the live-prices surfaces need. Safe on both server and client. */
export interface LiveSpot extends SpotData {
  platinumPerTroyOz?: number | null;
  palladiumPerTroyOz?: number | null;
  /** ISO time of the feed's own gold quote. */
  quotedAt?: string | null;
}

export type SpotMetal = 'gold' | 'silver' | 'platinum' | 'palladium';

const FIELD = {
  gold: 'goldPerTroyOz',
  silver: 'silverPerTroyOz',
  platinum: 'platinumPerTroyOz',
  palladium: 'palladiumPerTroyOz',
} as const;

/**
 * How old a saved price may be and still SELL something. Past this, pages keep
 * showing it but checkout and Make an Offer ask the buyer to call.
 */
export const LAST_KNOWN_SELL_LIMIT_MS = 2 * 60 * 60 * 1000;

type Spot = SpotData | LiveSpot | null;

/** The feed's own quote, or null. For anything published off the site (eBay, Etsy, feeds). */
export function liveSpot(spot: Spot, metal: SpotMetal): number | null {
  if (spot?.source !== 'api') return null;
  const value = (spot as LiveSpot)[FIELD[metal]];
  return typeof value === 'number' && value > 0 ? value : null;
}

/** The saved price standing in for this metal, or null while the live one is in use. */
export function lastKnownSpot(spot: Spot, metal: SpotMetal): { price: number; at: number } | null {
  if (liveSpot(spot, metal) != null) return null;
  const saved = spot?.lastKnown?.[metal];
  return saved && saved.price > 0 ? saved : null;
}

/** What the site SHOWS: the live quote, else the last known one, else null. Never a built-in number. */
export function shownSpot(spot: Spot, metal: SpotMetal): number | null {
  return liveSpot(spot, metal) ?? lastKnownSpot(spot, metal)?.price ?? null;
}

/** What the site may SELL at: the same figure, unless it rests on a saved price past the limit. */
export function sellableSpot(spot: Spot, metal: SpotMetal, now = Date.now()): number | null {
  const saved = lastKnownSpot(spot, metal);
  if (saved && now - saved.at > LAST_KNOWN_SELL_LIMIT_MS) return null;
  return shownSpot(spot, metal);
}

export function formatSpotFigure(value: number, digits: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/** "Dec 20, 11:13 AM" in Naples time: when a last known price was real. */
export function formatLastKnownTime(at: number, isEs: boolean): string {
  return new Intl.DateTimeFormat(isEs ? 'es-US' : 'en-US', {
    timeZone: 'America/New_York',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(at);
}
