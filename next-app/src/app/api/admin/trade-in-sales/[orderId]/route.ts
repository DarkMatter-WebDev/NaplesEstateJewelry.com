import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { sendBuyReceiptEmail } from '@/lib/buy-receipt-mailer';
import { BUY_RECEIPT_COLUMNS, buyReceiptContentColumns, type BuyReceiptPayment, type BuyReceiptRow } from '@/lib/buy-receipts';
import { SALE_TRADE_CREDIT, readSaleTradeIn, salePaymentReference, type SalePaidBy, type SalePaymentPart, type SaleTradeIn } from '@/lib/in-store-sale';
import { normalizeOrderLanguage } from '@/lib/order-language';
import { applyOrderEdit, loadOrderForEdit } from '@/lib/order-edit-server';
import { loadPaperReceipt } from '@/lib/order-receipt-paper-server';
import { saleRecordedBy } from '@/lib/sale-edit';
import { normalizeTradeInSaleInput } from '@/lib/trade-in-sale';
import { formatCurrency } from '@/types/sales';

export const runtime = 'nodejs';
export const maxDuration = 60;

type Params = { params: Promise<{ orderId: string }> };
const UUID = /^[0-9a-f-]{36}$/i;

/**
 * PUT: a Trade-in sale reopened on its own screen (owner decision 4, 2026-12-11:
 * "both halves open together on one screen"). The body is what the screen
 * saves a new trade with — `receipt` (the paper as typed) and `sale` (what
 * they buy, the payments on top of the credit) — plus `edit`, the sale as the
 * edit engine's state (which lines are which `order_items` rows). The same
 * rules as a new trade decide the credit, the difference and the payout; then:
 *   1. the SALE is saved through the edit engine (`applyOrderEdit`, the Change
 *      history row "Edit order"), the credit re-figured with the receipt;
 *   2. the BUY RECEIPT is updated in place — the same columns a new one gets,
 *      its credit line still naming the sale;
 *   3. the order's trade snapshot (`payment_response.trade`) follows the receipt.
 * Nothing is emailed unless "Email copy" is ticked (then the seller's copy here;
 * the sale's receipt is sent by the screen, as on every reopened form).
 */
export async function PUT(req: Request, { params }: Params) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const { orderId } = await params;
  if (!UUID.test(orderId)) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  const email = admin.user.email ?? null;
  const service = createServiceClient();

  const loaded = await loadOrderForEdit(service, orderId).catch(() => null);
  if (!loaded) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  const { order } = loaded;
  const tradeIn = readSaleTradeIn(order.trade_in);
  if (!tradeIn) return NextResponse.json({ error: 'This order is not a Trade-in sale. Use ✎ Edit order on the order page.' }, { status: 409 });
  if (order.deleted_at) return NextResponse.json({ error: 'This sale is in the Recycle Bin. Restore it before editing.' }, { status: 409 });

  const { data: currentReceipt } = await admin.supabase.from('buy_receipts').select(BUY_RECEIPT_COLUMNS).eq('id', tradeIn.buy_receipt_id).maybeSingle();
  if (!currentReceipt) return NextResponse.json({ error: `Buy receipt ${tradeIn.receipt_number} was not found.` }, { status: 404 });
  const receiptBefore = currentReceipt as unknown as BuyReceiptRow;
  if (receiptBefore.status === 'void') return NextResponse.json({ error: `Buy receipt ${receiptBefore.receipt_number} is void. Record the trade again instead.` }, { status: 409 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const input = normalizeTradeInSaleInput(body);
  if ('error' in input) return NextResponse.json({ error: input.error }, { status: 400 });
  const trade = input.value;
  const { sale, balance } = trade;
  const edit = body?.edit && typeof body.edit === 'object' ? (body.edit as Record<string, unknown>) : null;
  if (!edit) return NextResponse.json({ error: 'The sale’s saved lines were not sent. Reload the page and try again.' }, { status: 400 });

  // 1. The sale, through the edit engine — the credit is the receipt's new amount.
  const tradePart: SalePaymentPart = { method: SALE_TRADE_CREDIT, amount: balance.credit, reference: receiptBefore.receipt_number };
  const parts: SalePaymentPart[] = [tradePart, ...sale.collect];
  const paidBy: SalePaidBy = parts.length > 1 ? 'split' : SALE_TRADE_CREDIT;
  const saleSource = (body?.sale ?? {}) as Record<string, unknown>;
  const tradeHead = [
    `Trade-in sale · ${receiptBefore.receipt_number} (${formatCurrency(trade.receipt.total)} received)`,
    salePaymentReference('In store', paidBy, parts),
    balance.payout > 0 ? `Paid to the seller: ${formatCurrency(balance.payout)} (on ${receiptBefore.receipt_number})` : null,
    `recorded by ${saleRecordedBy(order.internal_notes, email) || email || 'admin'}`,
  ].filter((part): part is string => Boolean(part));
  const result = await applyOrderEdit(
    service,
    orderId,
    {
      ...edit,
      customerName: sale.customer.name,
      customerEmail: sale.customer.email ?? '',
      customerPhone: sale.customer.phone,
      shippingMethod: 'pickup',
      shippingFee: 0,
      orderDiscount: sale.discount,
      chargesTax: true,
      payments: parts,
      // A wire among the customer's payments carries the day it landed (`sale.wire`, as the new-trade save sends it).
      wire: saleSource.wire ?? undefined,
      sale: {
        kind: 'trade',
        note: sale.note ?? '',
        receiptLanguage: normalizeOrderLanguage(trade.receipt.sellerLanguage),
        discountPercent: sale.discountPercent,
        deliveryNote: null,
        taxExempt: null,
        invoice: null,
      },
    },
    email,
    'edit',
    { tradeEditable: true, tradeHead, tradeValue: trade.receipt.total },
  );
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  const warnings = [...result.warnings];

  // 2. The buy receipt, in place; its credit line keeps naming the sale.
  const linkedPayments: BuyReceiptPayment[] = trade.receipt.payments.map((payment, index) =>
    index === 0 && payment.method === SALE_TRADE_CREDIT ? { ...payment, reference: order.order_number, order_id: orderId } : payment,
  );
  let receipt = receiptBefore;
  const { data: updated, error: updateError } = await admin.supabase
    .from('buy_receipts')
    .update({ ...buyReceiptContentColumns(trade.receipt), payments: linkedPayments, updated_by_email: email })
    .eq('id', receiptBefore.id)
    .select(BUY_RECEIPT_COLUMNS)
    .single();
  if (updateError || !updated) {
    console.error('[trade-in-sales] receipt update failed', updateError?.message);
    warnings.push(`The sale was saved, but buy receipt ${receiptBefore.receipt_number} was NOT updated: ${updateError?.message ?? 'unknown error'}. Fix it on Buy Receipts.`);
  } else {
    receipt = updated as unknown as BuyReceiptRow;
    // 3. The order's trade snapshot follows the receipt (what the customer's receipt prints).
    const snapshot: SaleTradeIn = { buy_receipt_id: receipt.id, receipt_number: receipt.receipt_number, description: trade.tradeDescription, value: trade.receipt.total };
    const { data: current } = await service.from('orders').select('payment_response').eq('id', orderId).maybeSingle();
    const response = current && typeof current.payment_response === 'object' && current.payment_response ? (current.payment_response as Record<string, unknown>) : {};
    // "Trade-in — no sales tax" (2026-12-20): the edit engine has just written the ticked lines; keep them.
    const marks = readSaleTradeIn(response.trade);
    if (marks?.no_tax_items) snapshot.no_tax_items = marks.no_tax_items;
    if (marks?.no_tax_amount) snapshot.no_tax_amount = marks.no_tax_amount;
    const { error: snapshotError } = await service.from('orders').update({ payment_response: { ...response, trade: snapshot } }).eq('id', orderId);
    if (snapshotError) warnings.push('The sale’s trade-in line could not be refreshed; the receipt may still show the old gold amount.');
  }

  // 4. The seller's copy, only when asked.
  let emailed = false;
  let emailError: string | null = null;
  if (trade.emailCopy && receipt.seller_email) {
    const sent = await sendBuyReceiptEmail({ supabase: admin.supabase, receipt });
    if (sent.ok) {
      receipt = sent.receipt;
      emailed = true;
    } else {
      emailError = sent.error;
    }
  }

  const paper = body?.print === true ? await loadPaperReceipt(service, orderId) : null;
  return NextResponse.json({
    receipt,
    orderId,
    orderNumber: order.order_number,
    changes: result.changes,
    historySaved: result.historySaved,
    warnings,
    emailed,
    emailError,
    paper,
  });
}
