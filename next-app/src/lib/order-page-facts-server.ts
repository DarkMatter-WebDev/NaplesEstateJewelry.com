import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { itemDetailLine } from '@/lib/buy-receipt-details';
import type { BuyReceiptItem } from '@/lib/buy-receipts';
import { readSaleTradeIn } from '@/lib/in-store-sale';
import { loadRemoteInvoiceRow } from '@/lib/order-edit-server';
import type { OrderPageFacts } from '@/lib/order-page-facts';
import { WIRE_RECEIPT_COLUMN, readWireReceipt } from '@/lib/remote-sale';
import { payOptionsOf } from '@/lib/remote-sale-server';
import { formatPublicPurity } from '@/types/sales';

/**
 * What was saved with an order and used to show nowhere on its admin page
 * (owner, 2026-12-31: "make sure that all fields show up"). Each read stands
 * alone: one that fails leaves its line out and the order still opens.
 */
export async function loadOrderPageFacts(supabase: SupabaseClient, service: SupabaseClient, orderId: string, tradeIn: unknown): Promise<OrderPageFacts> {
  const trade = readSaleTradeIn(tradeIn);
  const [row, receipt, invoice] = await Promise.all([
    supabase.from('orders').select(`paid_at, discount_code, offer_id, ${WIRE_RECEIPT_COLUMN}`).eq('id', orderId).maybeSingle(),
    trade ? supabase.from('buy_receipts').select('items').eq('id', trade.buy_receipt_id).maybeSingle() : Promise.resolve({ data: null }),
    loadRemoteInvoiceRow(service, orderId),
  ]);
  const saved = row.data as unknown as { wire_receipt?: unknown; paid_at: string | null; discount_code: string | null; offer_id: string | null } | null;
  const pay = invoice && payOptionsOf(invoice);
  return {
    wireDay: readWireReceipt(saved?.wire_receipt)?.receivedOn ?? null,
    paidAt: saved ? saved.paid_at : undefined,
    discountCode: saved?.discount_code ?? null,
    fromOffer: Boolean(saved?.offer_id),
    tradeItems: ((receipt.data as { items?: BuyReceiptItem[] } | null)?.items ?? []).map((item) => ({
      title: `${item.qty > 1 ? `${item.qty} × ` : ''}${item.description}`,
      specs: itemDetailLine({ ...item, karat: formatPublicPurity(item.karat) }),
      amount: Number(item.amount) || 0,
    })),
    invoice: invoice && pay && {
      ways: [pay.online && 'Online', pay.zelle && 'Zelle', pay.check && 'Check', pay.phone && 'Phone', pay.wire && 'Wire transfer'].filter((way): way is string => Boolean(way)),
      expiresAt: invoice.expires_at,
      sentCount: invoice.sent_count,
      lastSentAt: invoice.last_sent_at,
      message: invoice.message?.trim() || null,
    },
  };
}
