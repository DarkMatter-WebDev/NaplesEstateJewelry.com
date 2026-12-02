/**
 * TEMPORARY (owner, 2026-12-02): "Print test (No. 1)" on the New receipt form.
 * Delete this file together with `lib/buy-receipt-test-print.ts` and the
 * TEMPORARY blocks in `BuyReceiptForm.tsx`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { blankBuyReceiptDraft, buyReceiptContentColumns, normalizeBuyReceiptInput, type BuyReceiptDraft } from '../buy-receipts';
import { TEST_PRINT_RECEIPT_NUMBER, testPrintReceipt } from '../buy-receipt-test-print';

// The paper pulls in the signature face through next/font, which only exists inside a Next build.
vi.mock('next/font/google', () => ({ Alex_Brush: () => ({ className: 'sig', style: { fontFamily: 'Alex Brush' } }) }));

const NOW = '2026-12-02T20:45:00.000Z';
const src = (...parts: string[]) => readFileSync(join(process.cwd(), 'src', ...parts), 'utf8');

function filledDraft(): BuyReceiptDraft {
  const blank = blankBuyReceiptDraft();
  return {
    ...blank,
    sellerName: 'jane   doe',
    sellerPhone: '2395550100',
    sellerState: 'fl',
    sellerZip: '34109',
    items: [{ qty: '1', description: '14k gold chain', amount: '$1,250' }],
    payments: [{ method: 'cash', reference: '', amount: '' }],
  };
}

/** The TEMPORARY function in the form: the text between the first START and its END marker. */
function printTestSource(): string {
  const form = src('components', 'admin', 'buy-receipts', 'BuyReceiptForm.tsx');
  const start = form.indexOf('// TEMPORARY START');
  const end = form.indexOf('// TEMPORARY END', start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  return form.slice(start, end);
}

describe('temporary "Print test (No. 1)"', () => {
  it('numbers the receipt 1 and uses the form as a save would clean it up', () => {
    const draft = filledDraft();
    const row = testPrintReceipt(draft, NOW);
    expect(TEST_PRINT_RECEIPT_NUMBER).toBe('1');
    expect(row.receipt_number).toBe('1');
    expect(row.created_at).toBe(NOW);
    const checked = normalizeBuyReceiptInput(draft, new Date(NOW));
    if (!('value' in checked)) throw new Error(checked.error);
    expect(row).toMatchObject(buyReceiptContentColumns(checked.value));
    expect(row.seller_id_photo_path).toBeNull();
    expect(row.seller_thumbprint_path).toBeNull();
  });

  it('still prints a half-filled or empty form (nothing is checked, nothing is saved)', () => {
    const empty = testPrintReceipt(blankBuyReceiptDraft(), NOW);
    expect(empty.receipt_number).toBe('1');
    expect(empty.seller_name).toBe('');
    expect(empty.items).toEqual([]);
    expect(empty.total).toBe(0);

    const half = testPrintReceipt({ ...blankBuyReceiptDraft(), items: [{ qty: '1', description: 'Silver tray', amount: '' }] }, NOW);
    expect(half.items).toEqual([{ qty: 1, description: 'Silver tray', amount: 0 }]);
  });

  it('draws "No. 1" on the real printed paper, shop and seller copies alike', async () => {
    const { default: BuyReceiptSheet } = await import('@/components/admin/buy-receipts/BuyReceiptSheet');
    const receipt = testPrintReceipt(filledDraft(), NOW);
    for (const variant of ['shop', 'seller'] as const) {
      const html = renderToStaticMarkup(createElement(BuyReceiptSheet, { mode: 'print', variant, receipt, idPhotoUrl: null, showIdPhoto: false, thumbprintUrl: null }));
      expect(html).toMatch(/No\.\s*(<!-- -->)?\s*1<\/div>/);
      expect(html).toContain('14k gold chain');
      // An empty form prints too: the paper with blank lines, still No. 1.
      const blank = renderToStaticMarkup(createElement(BuyReceiptSheet, { mode: 'print', variant, receipt: testPrintReceipt(blankBuyReceiptDraft(), NOW), idPhotoUrl: null, showIdPhoto: false, thumbprintUrl: null }));
      expect(blank).toMatch(/No\.\s*(<!-- -->)?\s*1<\/div>/);
    }
  });

  it('never reaches the save, upload, email or print-request code', () => {
    const body = printTestSource();
    expect(body).toContain('async function printTest()');
    expect(body).toContain('testPrinter.print(');
    expect(body).toContain('testPrintReceipt(draft');
    for (const call of [
      'createReceipt(',
      'finishDraftReceipt(',
      'saveDraftReceipt(',
      'uploadIdPhoto(',
      'uploadThumbprint(',
      'emailReceipt(',
      'requestPrint(',
      'markPrinted(',
      'fetch(',
      'submit(',
      'saveDraft(',
      'storePhoto(',
      'setLinked(',
      'setSaved(',
    ]) {
      expect(body, call).not.toContain(call);
    }
    // The button runs printTest and nothing else.
    const form = src('components', 'admin', 'buy-receipts', 'BuyReceiptForm.tsx');
    const strip = form.slice(form.indexOf('{/* TEMPORARY START'), form.indexOf('{/* TEMPORARY END'));
    expect(strip).toContain('Print test (No. 1)');
    expect(strip.match(/onClick=\{[^}]*\}/g)).toEqual(['onClick={() => void printTest()}']);
  });

  it('builds the row without anything that talks to the server', () => {
    const lib = src('lib', 'buy-receipt-test-print.ts');
    const imports = [...lib.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    expect(imports).toEqual(['@/lib/buy-receipts']);
    for (const word of ['fetch(', 'supabase', 'createClient', 'buy-receipt-client']) expect(lib).not.toContain(word);
  });
});
