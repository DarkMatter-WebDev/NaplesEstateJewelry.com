import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { isReceiptId } from '@/lib/buy-receipts';
import { isMissingSalePrintTable, SALE_PRINT_MESSAGES, SALE_PRINT_TABLE } from '@/lib/sale-print-requests';
import {
  TEST_PRINT_NEEDS_SQL,
  TEST_PRINT_ORDER_NUMBER,
  coerceTestDraft,
  testPrintCopies,
  testPrintPaper,
  testPrintReceipt,
} from '@/lib/buy-receipt-test-print';

/**
 * TEMPORARY (owner, 2026-12-02): "Print test (No. 1)" → the desktop printer.
 *
 * Adds ONE print request for the Print Station: a `sale_print_requests` row
 * with no order, whose paper carries the form as receipt No. 1
 * (`lib/buy-receipt-test-print.ts`). It saves no buy receipt — nothing is
 * written to `buy_receipts`, nothing is uploaded or emailed. A saved draft's
 * ID photo / thumbprint paths are READ so the station can print them; a photo
 * that is only in the laptop's browser cannot reach the desktop and is left off.
 *
 * Body: `{ draft, setKey, draftId? }`. Answers `{ request: { id, requestedAt } }`,
 * which `SaleStationPrint` watches until the station says it printed.
 */
export const runtime = 'nodejs';

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;

  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const receipt = testPrintReceipt(coerceTestDraft(body.draft), new Date().toISOString());

  // A saved draft's pictures are already in the private bucket: the station loads them by path.
  if (isReceiptId(body.draftId)) {
    const { data } = await admin.supabase
      .from('buy_receipts')
      .select('seller_id_photo_path, seller_thumbprint_path')
      .eq('id', body.draftId)
      .maybeSingle();
    receipt.seller_id_photo_path = (data?.seller_id_photo_path as string | null) ?? null;
    receipt.seller_thumbprint_path = (data?.seller_thumbprint_path as string | null) ?? null;
  }

  const { data, error } = await admin.supabase
    .from(SALE_PRINT_TABLE)
    .insert({
      order_id: null,
      order_number: TEST_PRINT_ORDER_NUMBER,
      customer_name: receipt.seller_name || null,
      total: receipt.total,
      paper: testPrintPaper(receipt, testPrintCopies(body.setKey)),
      requested_by: admin.user.email ?? null,
    })
    .select('id, requested_at')
    .single();

  if (error || !data) {
    console.error('[buy-receipt-test-print] request failed', error?.message);
    if (error?.code === '23502') return NextResponse.json({ error: TEST_PRINT_NEEDS_SQL }, { status: 503 });
    if (isMissingSalePrintTable(error)) return NextResponse.json({ error: SALE_PRINT_MESSAGES.needsSql }, { status: 503 });
    return NextResponse.json({ error: 'Could not send the test to the desktop printer.' }, { status: 500 });
  }
  return NextResponse.json({ request: { id: data.id as string, requestedAt: data.requested_at as string } });
}
