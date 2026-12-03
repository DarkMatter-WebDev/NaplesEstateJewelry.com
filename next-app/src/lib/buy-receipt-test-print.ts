/**
 * TEMPORARY (owner, 2026-12-02): "Print test (No. 1)" on the New receipt form.
 *
 * Owner: "add a temporary button to the 'save buy receipt' area that prints the
 * buy receipt with No. 1 filled in buy receipt number field, and does not save
 * it" — then, the same day: "adjust so that the test prints on the desktop
 * printer through the print station like the regular receipts do".
 *
 * So the form is sent to the Print Station as ONE print request — a row in
 * `sale_print_requests` with no order (supabase/buy-receipt-test-print-2026-12.sql
 * lets `order_id` be empty) whose `paper` carries the receipt built here. No buy
 * receipt is saved: no `buy_receipts` row, no BUY number, no upload, no email.
 * The station prints it with the SAME printer as a real buy receipt (its
 * `runPrint`), under the id `test-print`, which it never records.
 *
 * Pure: no React, no Supabase client — `buy-receipt-test-print.test.ts` pins that.
 *
 * To remove: delete this file, its test, `app/api/admin/buy-receipts/test-print/`,
 * and every `TEMPORARY` piece in `BuyReceiptForm.tsx`, `PrintStation.tsx` and
 * `SaleStationPrint.tsx` (search "TEMPORARY"); empty the `test-print/` folder of
 * the `buy-receipt-ids` bucket; the SQL file says how to put `order_id` back.
 */
import {
  BUY_RECEIPT_DEFAULT_PRINT_SET,
  BUY_RECEIPT_PRINT_SETS,
  blankBuyReceiptDraft,
  buyReceiptContentColumns,
  buyReceiptTotal,
  normalizeBuyReceiptInput,
  parseBuyAmount,
  parseBuyQty,
  sampleBuyReceipt,
  type BuyReceiptCopies,
  type BuyReceiptDraft,
  type BuyReceiptIdType,
  type BuyReceiptInput,
  type BuyReceiptItem,
  type BuyReceiptPayment,
  type BuyReceiptPaymentMethod,
  type BuyReceiptPrintSetKey,
  type BuyReceiptRow,
} from '@/lib/buy-receipts';

/** What the paper shows after "No.": the owner asked for 1. */
export const TEST_PRINT_RECEIPT_NUMBER = '1';
/** The id the Print Station already treats as "print, never record" (its own Test print uses it). */
export const TEST_PRINT_ID = 'test-print';
/** How the request shows in the station's "Sale receipts sent today" list. */
export const TEST_PRINT_ORDER_NUMBER = 'TEST No. 1';
/** Said when the SQL file has not been run yet (Postgres 23502: `order_id` still NOT NULL). */
export const TEST_PRINT_NEEDS_SQL = 'The desktop test print needs supabase/buy-receipt-test-print-2026-12.sql run in Supabase first.';

/**
 * 2026-12-03 (owner: "it needs to print out" the ID photo and thumbprint): on a
 * form that was never saved, the ID photo and thumbprint exist only in the
 * laptop's browser, so the desktop could not print them. The test print now
 * sends them along; the route stores them in the PRIVATE `buy-receipt-ids`
 * bucket under this folder (never on a receipt), and the station loads them by
 * path exactly like a real receipt's. Each new test print clears the folder's
 * pictures older than `TEST_PRINT_PICTURE_KEEP_MS`; removing the feature
 * empties the folder (TASKS.md 2026-12-02 (13)).
 */
export const TEST_PRINT_PICTURE_FOLDER = 'test-print';
/** Long enough for the station to print (and "Print again") it; short enough that an ID photo does not linger. */
export const TEST_PRINT_PICTURE_KEEP_MS = 60 * 60 * 1000;

export function testPrintPicturePath(kind: 'id' | 'thumbprint', fileId: string): string {
  return `${TEST_PRINT_PICTURE_FOLDER}/${fileId}-${kind}.webp`;
}

/** The folder's pictures to clear: listed objects created before `nowMs - TEST_PRINT_PICTURE_KEEP_MS` (no date → kept). */
export function staleTestPrintPictures(files: { name: string; created_at?: string | null }[], nowMs: number): string[] {
  return files
    .filter((file) => {
      const made = Date.parse(String(file.created_at ?? ''));
      return file.name.endsWith('.webp') && Number.isFinite(made) && made < nowMs - TEST_PRINT_PICTURE_KEEP_MS;
    })
    .map((file) => `${TEST_PRINT_PICTURE_FOLDER}/${file.name}`);
}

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
    id: TEST_PRINT_ID,
    receipt_number: TEST_PRINT_RECEIPT_NUMBER,
    ...buyReceiptContentColumns(input),
  };
}

const str = (value: unknown, max = 2000) => (typeof value === 'string' ? value.slice(0, max) : '');

/** Whatever the browser sent, as a form draft of strings (the route never trusts its shape). */
export function coerceTestDraft(value: unknown): BuyReceiptDraft {
  const source = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  const rows = (list: unknown) => (Array.isArray(list) ? list.slice(0, 40) : []).map((row) => (row && typeof row === 'object' ? row : {}) as Record<string, unknown>);
  const blank = blankBuyReceiptDraft();
  return {
    ...blank,
    sellerName: str(source.sellerName, 200),
    sellerPhone: str(source.sellerPhone, 40),
    sellerEmail: str(source.sellerEmail, 200),
    sellerStreet: str(source.sellerStreet, 200),
    sellerCity: str(source.sellerCity, 120),
    sellerState: str(source.sellerState, 10),
    sellerZip: str(source.sellerZip, 20),
    sellerIdType: str(source.sellerIdType, 60),
    sellerIdLast4: str(source.sellerIdLast4, 10),
    sellerDob: str(source.sellerDob, 20),
    items: rows(source.items).map((row) => ({ qty: str(row.qty, 10), description: str(row.description, 500), amount: str(row.amount, 30) })),
    payments: rows(source.payments).map((row) => ({ method: str(row.method, 40), reference: str(row.reference, 80), amount: str(row.amount, 30) })),
    notes: str(source.notes, 2000),
    sellerLanguage: source.sellerLanguage === 'es' ? 'es' : 'en',
  };
}

/** The copies the form's "Print:" box names (an unknown name → the default set). */
export function testPrintCopies(setKey: unknown): BuyReceiptCopies {
  const key = (typeof setKey === 'string' && setKey in BUY_RECEIPT_PRINT_SETS ? setKey : BUY_RECEIPT_DEFAULT_PRINT_SET) as BuyReceiptPrintSetKey;
  const set = BUY_RECEIPT_PRINT_SETS[key];
  return { plain: set.plain, withId: set.withId, seller: set.seller };
}

/** What a test request's `paper` holds. `body` stays empty, so nothing else ever prints it as a sale paper. */
export type TestPrintPaper = { title: string; css: string; body: string; buyReceiptTest: { receipt: BuyReceiptRow; copies: BuyReceiptCopies } };

export function testPrintPaper(receipt: BuyReceiptRow, copies: BuyReceiptCopies): TestPrintPaper {
  return { title: `Buy receipt test print No. ${TEST_PRINT_RECEIPT_NUMBER}`, css: '', body: '', buyReceiptTest: { receipt, copies } };
}

/** The station's question: is this request a buy-receipt test print? Then what to print, as the test (always id `test-print`). */
export function readTestPrintPaper(paper: unknown): { receipt: BuyReceiptRow; copies: BuyReceiptCopies } | null {
  const test = (paper as { buyReceiptTest?: { receipt?: unknown; copies?: unknown } } | null)?.buyReceiptTest;
  if (!test || !test.receipt || typeof test.receipt !== 'object') return null;
  const copies = (test.copies ?? {}) as Partial<BuyReceiptCopies>;
  const count = (n: unknown) => (Number.isInteger(n) ? Math.min(Math.max(Number(n), 0), 3) : 0);
  return {
    receipt: { ...(test.receipt as BuyReceiptRow), id: TEST_PRINT_ID, receipt_number: TEST_PRINT_RECEIPT_NUMBER },
    copies: { plain: count(copies.plain), withId: count(copies.withId), seller: count(copies.seller) },
  };
}
