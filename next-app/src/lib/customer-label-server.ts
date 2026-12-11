import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';

// "Customer sends label" (owner, mockup 1 approved 2026-12-11): a shipped
// Instant Sale (In-store or Remote) where the customer emails a prepaid
// shipping label, so nothing is charged for shipping. The mark is
// `orders.customer_sends_label` (supabase/remote-sales-wire-2026-12.sql); the
// order page, the invoice email, the pay page and the invoice card read it.
// Every read here tolerates the column not being there yet; the sale routes
// REFUSE the choice before the SQL has run (`customerLabelNotReadyError`), so
// no order is ever recorded with a $0 shipping line it cannot explain.

export const CUSTOMER_LABEL_SQL_FILE = 'supabase/remote-sales-wire-2026-12.sql';

/** True once the column exists. */
export async function customerLabelColumnReady(service: SupabaseClient): Promise<boolean> {
  const { error } = await service.from('orders').select('customer_sends_label').limit(1);
  return !error;
}

/** The refusal a "Customer sends label" sale gets before the SQL has run; null = go ahead. */
export async function customerLabelNotReadyError(
  service: SupabaseClient,
  delivery: { method: 'pickup' | 'ship'; shipping?: string },
): Promise<string | null> {
  if (delivery.method !== 'ship' || delivery.shipping !== 'customer_label') return null;
  if (await customerLabelColumnReady(service)) return null;
  return `"Customer sends label" needs a one-time database update first (${CUSTOMER_LABEL_SQL_FILE}). Pick another shipping charge, or run the SQL and try again.`;
}

/** Mark the order right after `create_paypal_order` wrote it. Logged, never thrown. */
export async function markCustomerSendsLabel(service: SupabaseClient, orderId: string): Promise<void> {
  const { error } = await service.from('orders').update({ customer_sends_label: true }).eq('id', orderId);
  if (error) console.error('mark customer_sends_label error:', orderId, error);
}

/** Whether the customer sends the label; false before the SQL or on any error. */
export async function loadCustomerSendsLabel(service: SupabaseClient, orderId: string): Promise<boolean> {
  try {
    const { data, error } = await service.from('orders').select('customer_sends_label').eq('id', orderId).maybeSingle();
    if (error) return false;
    return (data as { customer_sends_label?: boolean | null } | null)?.customer_sends_label === true;
  } catch {
    return false;
  }
}
