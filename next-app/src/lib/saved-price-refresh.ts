import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';

const SITE = 'https://naplesestatejewelry.com';
/** UTC hours: about 5 AM and 5 PM in Naples. */
const REFRESH_HOURS = [10, 22];
const AT_ONCE = 6;

/** The offers sweep runs every 15 minutes; only the first run of these hours refreshes. */
export function isSavedPriceRefreshTime(now: Date): boolean {
  return REFRESH_HOURS.includes(now.getUTCHours()) && now.getUTCMinutes() < 15;
}

/**
 * Opens each gold/silver-priced item page twice a day so a page nobody has visited
 * does not keep showing Google an old price (2026-12-25 (16)). Opening a page
 * older than 5 minutes makes the site rebuild it. Shoppers do not depend on this:
 * the price on an open page corrects itself.
 */
export async function refreshSavedPrices(service: SupabaseClient): Promise<number> {
  const { data, error } = await service
    .from('products').select('id').in('status', ['available', 'Available']).eq('price_mode', 'spot-multiplier');
  if (error) throw error;
  const ids = (data ?? []).map((row) => String(row.id));
  let opened = 0;
  for (let i = 0; i < ids.length; i += AT_ONCE) {
    const results = await Promise.allSettled(ids.slice(i, i + AT_ONCE).map(async (id) => {
      const res = await fetch(`${SITE}/shop/${encodeURIComponent(id)}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      await res.arrayBuffer();
      return res.ok;
    }));
    opened += results.filter((r) => r.status === 'fulfilled' && r.value).length;
  }
  return opened;
}
