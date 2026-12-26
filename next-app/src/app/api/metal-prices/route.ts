import { NextResponse } from 'next/server';
import { withMetalsMarket } from '@/lib/metals-market-server';
import { rememberSpotPrices } from '@/lib/spot-last-known-server';
import { fetchMetalSpotPrices, fetchSpotData } from '@/lib/spot-price';

const GRAMS_PER_TROY_OZ = 31.1034768;

export async function GET() {
  // The first two metals share one cached feed read, so this adds only platinum
  // and palladium, and losing those never costs the gold and silver price.
  const [spot, metals] = await Promise.all([
    fetchSpotData({ live: true }),
    fetchMetalSpotPrices({ live: true }),
  ]);
  await rememberSpotPrices(metals);
  const { market } = await withMetalsMarket(spot, { live: true });
  return NextResponse.json({
    ...spot,
    platinumPerTroyOz: metals.platinum,
    palladiumPerTroyOz: metals.palladium,
    quotedAt: metals.quotedAt.gold,
    market,
    // Both reads carry their own saved prices; this one covers all four metals.
    ...(metals.lastKnown ? { lastKnown: { ...metals.lastKnown, ...spot.lastKnown } } : {}),
    goldPerGram: spot.goldPerTroyOz == null ? null : spot.goldPerTroyOz / GRAMS_PER_TROY_OZ,
  }, {
    headers: {
      // Short, and never stale-while-revalidate: open pages ask just after each
      // 30-second feed quote (lib/live-spot.ts), adding `?at=<that moment>` so the
      // CDN cannot hand back an answer from before it. The feed itself is read at
      // most once per 5 s per server. Same in next.config.ts.
      'Cache-Control': 'public, s-maxage=10',
    },
  });
}
