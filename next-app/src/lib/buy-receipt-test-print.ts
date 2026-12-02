/**
 * TEMPORARY (owner, 2026-12-02): "Print test (No. 1)" on the New receipt form.
 *
 * Owner: "add a temporary button to the 'save buy receipt' area that prints the
 * buy receipt with No. 1 filled in buy receipt number field, and does not save
 * it". This file turns what is typed on the form into a receipt row for the
 * printer ONLY — it is never stored, numbered, uploaded or emailed. It imports
 * nothing that talks to the server; `buy-receipt-test-print.test.ts` pins that.
 *
 * To remove: delete this file and its test, and the TEMPORARY block in
 * `components/admin/buy-receipts/BuyReceiptForm.tsx` (search "TEMPORARY").
 */
import {
  buyReceiptContentColumns,
  buyReceiptTotal,
  normalizeBuyReceiptInput,
  parseBuyAmount,
  parseBuyQty,
  sampleBuyReceipt,
  type BuyReceiptDraft,
  type BuyReceiptIdType,
  type BuyReceiptInput,
  type BuyReceiptItem,
  type BuyReceiptPayment,
  type BuyReceiptPaymentMethod,
  type BuyReceiptRow,
} from '@/lib/buy-receipts';

/** What the paper shows after "No.": the owner asked for 1. */
export const TEST_PRINT_RECEIPT_NUMBER = '1';

function text(value: string | null | undefined): string | null {
  const trimmed = String(value ?? '').trim();
  return trimmed ? trimmed : null;
}

/**
 * The form as typed, without the save's checks: a half-filled (or empty) form
 * still prints, so the owner can look at the paper. Rows with neither a
 * description nor an amount are left out, as on a real save.
 */
function looseInput(draft: BuyReceiptDraft): BuyReceiptInput {
  const items: BuyReceiptItem[] = draft.items
    .filter((row) => row.description.trim() || row.amount.trim())
    .map((row) => ({ qty: parseBuyQty(row.qty) ?? 1, description: row.description.trim(), amount: parseBuyAmount(row.amount) ?? 0 }));
  const total = buyReceiptTotal(items);
  const typed = draft.payments.filter((row) => row.method.trim());
  const payments: BuyReceiptPayment[] = typed.map((row) => ({
    method: row.method.trim() as BuyReceiptPaymentMethod,
    reference: text(row.reference),
    amount: typed.length > 1 ? (parseBuyAmount(row.amount) ?? 0) : total,
  }));
  return {
    sellerName: draft.sellerName.trim(),
    sellerPhone: text(draft.sellerPhone),
    sellerEmail: text(draft.sellerEmail),
    sellerStreet: text(draft.sellerStreet),
    sellerCity: text(draft.sellerCity),
    sellerState: text(draft.sellerState)?.toUpperCase() ?? null,
    sellerZip: text(draft.sellerZip),
    sellerIdType: text(draft.sellerIdType) as BuyReceiptIdType | null,
    sellerIdLast4: text(draft.sellerIdLast4)?.toUpperCase() ?? null,
    sellerDob: text(draft.sellerDob),
    items,
    total,
    payments,
    notes: text(draft.notes.replace(/\r\n/g, '\n')),
    sellerLanguage: draft.sellerLanguage === 'es' ? 'es' : 'en',
  };
}

/**
 * The receipt the test print draws: the form's content (cleaned up exactly as
 * a save would when the form is complete), receipt number "1", dated now.
 */
export function testPrintReceipt(draft: BuyReceiptDraft, nowIso: string): BuyReceiptRow {
  const checked = normalizeBuyReceiptInput(draft, new Date(nowIso));
  const input = 'value' in checked ? checked.value : looseInput(draft);
  return {
    ...sampleBuyReceipt(nowIso),
    id: 'test-print-no-1',
    receipt_number: TEST_PRINT_RECEIPT_NUMBER,
    ...buyReceiptContentColumns(input),
  };
}
