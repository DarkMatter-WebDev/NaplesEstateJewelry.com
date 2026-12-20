import { NextResponse } from 'next/server';
import { rememberSpotPrices } from '@/lib/spot-last-known-server';
import { fetchMetalSpotPrices, fetchSpotData } from '@/lib/spot-price';

const GRAMS_PER_TROY_OZ = 31.1034768;

export async function GET() {
  // The first two metals share one cached feed read, so this adds only platinum
  // and palladium, and losing those never costs the gold and silver price.
  const [spot, metals] = await Promise.all([fetchSpotData(), fetchMetalSpotPrices()]);
  await rememberSpotPrices(metals);
  return NextResponse.json({
    ...spot,
    platinumPerTroyOz: metals.platinum,
    palladiumPerTroyOz: metals.palladium,
    quotedAt: metals.quotedAt.gold,
    // Both reads carry their own saved prices; this one covers all four metals.
    ...(metals.lastKnown ? { lastKnown: { ...metals.lastKnown, ...spot.lastKnown } } : {}),
    goldPerGram: spot.goldPerTroyOz == null ? null : spot.goldPerTroyOz / GRAMS_PER_TROY_OZ,
  }, {
    headers: {
      // Short, and never stale-while-revalidate: open pages ask every 5 minutes
      // (lib/live-spot.ts) and must not be handed a 10-minute-old answer. The
      // feed itself is still read at most once per 5 minutes. Same in next.config.ts.
      'Cache-Control': 'public, s-maxage=30',
    },
  });
}
