import type { SupabaseClient } from '@supabase/supabase-js';
import { buildAdminToday, type AdminToday, type TodayOrder } from '@/lib/admin-today';
import { easternDayStartIso } from '@/lib/buy-receipt-periods';
import { easternDayKey } from '@/lib/buy-receipts';
import { loadMarketplaceSaleRecords } from '@/lib/marketplace-sale-records-server';
import { isMissingOffersSchemaError } from '@/lib/offers-server';
import { readAllRows } from '@/lib/read-all-rows';

const ORDER_COLUMNS = 'id, total, refund_amount, payment_status, order_status, fulfillment_status, shipping_method, created_at, hold_expires_at';

/** Reads only. Throws when a count could not be read: a missing count must never look like "nothing is waiting". */
export async function loadAdminToday(service: SupabaseClient, now: Date = new Date()): Promise<AdminToday> {
  const dayStart = easternDayStartIso(easternDayKey(now));
  const [orders, offers, messages, bought, marketplace] = await Promise.all([
    // Today's orders for "Sold", and any older one that may still need something.
    readAllRows((from, to) => service
      .from('orders')
      .select(ORDER_COLUMNS)
      .is('deleted_at', null)
      .or(`created_at.gte.${dayStart},payment_status.eq.authorized,fulfillment_status.in.(pending,packed)`)
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, to)),
    service.from('product_offers').select('expires_at').eq('status', 'open').limit(1000),
    service.from('admin_notifications').select('id', { count: 'exact', head: true }).eq('is_read', false),
    service.from('buy_receipts').select('id', { count: 'exact', head: true }).eq('status', 'recorded').gte('created_at', dayStart),
    loadMarketplaceSaleRecords(),
  ]);
  if (offers.error && !isMissingOffersSchemaError(offers.error)) throw offers.error;
  const failed = orders.error ?? messages.error ?? bought.error;
  if (failed) throw failed;
  return buildAdminToday({
    now,
    dayStart,
    orders: (orders.data ?? []) as TodayOrder[],
    marketplace: marketplace.active,
    offerEnds: (offers.data ?? []).map((offer) => (offer.expires_at as string | null) ?? null),
    messages: messages.count ?? 0,
    bought: bought.count ?? 0,
  });
}
