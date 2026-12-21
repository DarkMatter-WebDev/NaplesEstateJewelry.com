import 'server-only';

import { createServiceClient } from '@/lib/supabase/service';
import type { MetalSpotPrices } from '@/lib/spot-price';
import type { SpotMetal } from '@/lib/spot-figures';

const METALS: SpotMetal[] = ['gold', 'silver', 'platinum', 'palladium'];

/** The quotes this server already saved, so an unchanged price costs no write. */
let savedKey = '';
/**
 * At most one save a minute per server (2026-12-21): the price check now runs
 * every 10-15 s, and a backup a minute old is as good as one 10 s old.
 */
const SAVE_EVERY_MS = 60 * 1000;
let savedAt = 0;

/**
 * Save the live quotes as the site's backup (`spot_last_known`). Called by the
 * price check every open page makes and by the 30-minute eBay job, so the backup
 * stays fresh with no visitors. Never throws and never slows a caller past 1.5 s.
 * The database keeps the newer quote when two servers save at once.
 */
export async function rememberSpotPrices(spot: MetalSpotPrices): Promise<void> {
  const quotes = METALS.flatMap((metal) => {
    const price = spot[metal];
    const quotedAt = spot.quotedAt[metal];
    return price != null && quotedAt && Number.isFinite(Date.parse(quotedAt)) ? [{ metal, price, quoted_at: quotedAt }] : [];
  });
  const key = JSON.stringify(quotes);
  if (quotes.length === 0 || key === savedKey || Date.now() - savedAt < SAVE_EVERY_MS) return;
  try {
    const { error } = await createServiceClient()
      .rpc('remember_spot_prices', { p_quotes: quotes })
      .abortSignal(AbortSignal.timeout(1500));
    if (error) console.error('Last known spot price not saved:', error.message);
    else {
      savedKey = key;
      savedAt = Date.now();
    }
  } catch (err) {
    console.error('Last known spot price not saved:', err instanceof Error ? err.message : err);
  }
}
