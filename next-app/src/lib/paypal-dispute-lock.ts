import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Why Cancel, Delete and Restore to inventory are refused right now, or null.
 * Asked at the click, since a dispute can open while the page is on screen.
 * Cancel and Delete are refused by the database as well (guard_disputed_order).
 */
export async function openDisputeLock(supabase: SupabaseClient, orderId: string): Promise<string | null> {
  const { data, error } = await supabase.from('paypal_disputes').select('dispute_id').eq('order_id', orderId).neq('status', 'RESOLVED').limit(1);
  if (error) {
    // Before supabase/paypal-disputes-2026-12.sql there is no table to ask.
    if (error.code === '42P01' || error.code === 'PGRST205') return null;
    return 'Could not check for an open PayPal dispute, so nothing was changed. Try again.';
  }
  return data.length > 0 ? 'This order has an open PayPal dispute. Cancel, Delete and Restore to inventory are locked until it closes.' : null;
}
