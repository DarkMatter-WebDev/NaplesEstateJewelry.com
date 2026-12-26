import 'server-only';

import { metalsMarket } from '@/lib/metals-market';
import type { SpotData } from '@/types/product';

interface SavedMetal { price: number; changedAt: number }
type Saved = Partial<Record<'gold' | 'silver', SavedMetal>>;

const REUSE_MS = 20 * 1000;
let recent: { at: number; saved: Promise<Saved> } | null = null;

/** `changed_at` in `spot_last_known`. Empty before the SQL is run: only the regular hours decide then. */
async function readSaved(live: boolean): Promise<Saved> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return {};
  try {
    const res = await fetch(`${url}/rest/v1/spot_last_known?select=metal,price,changed_at&metal=in.(gold,silver)`, {
      headers: { apikey: key },
      ...(live ? { cache: 'no-store' as const } : { next: { revalidate: 300 } }),
      signal: AbortSignal.timeout(1500),
    });
    const rows: unknown = res.ok ? await res.json() : null;
    const saved: Saved = {};
    for (const row of Array.isArray(rows) ? rows : []) {
      const changedAt = Date.parse(row?.changed_at);
      if ((row?.metal === 'gold' || row?.metal === 'silver') && Number.isFinite(changedAt)) saved[row.metal as 'gold' | 'silver'] = { price: Number(row.price), changedAt };
    }
    return saved;
  } catch {
    return {};
  }
}

/** When gold or silver last moved; `now` when a price differs from the saved one; null = not known. */
export function lastMovedAt(spot: SpotData, saved: Saved, now: number): number | null {
  const pairs = [[spot.goldPerTroyOz, saved.gold], [spot.silverPerTroyOz, saved.silver]] as const;
  let moved = 0;
  for (const [price, was] of pairs) {
    if (price == null || !was) return null;
    // The table keeps 4 decimals.
    moved = Math.max(moved, Math.abs(price - was.price) > 0.00006 ? now : was.changedAt);
  }
  return moved;
}

/**
 * Adds whether the market is open to a price. `live` = the open pages' price check;
 * pages being built share a 5-minute read.
 */
export async function withMetalsMarket<T extends SpotData>(spot: T, { live = false } = {}): Promise<T> {
  let reading: Promise<Saved>;
  if (!live) reading = readSaved(false);
  else {
    if (!recent || Date.now() - recent.at >= REUSE_MS) recent = { at: Date.now(), saved: readSaved(true) };
    reading = recent.saved;
  }
  const saved = await reading;
  const now = Date.now();
  const quotedAt = spot.quotedAt ? Date.parse(spot.quotedAt) : null;
  return { ...spot, market: metalsMarket(now, lastMovedAt(spot, saved, now), quotedAt) };
}
