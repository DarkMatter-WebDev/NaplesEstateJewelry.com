/**
 * TEMPORARY (owner, 2026-12-02): "Print test (No. 1)" on the New receipt form,
 * printed on the desktop through the Print Station. Delete this file together
 * with `lib/buy-receipt-test-print.ts`, `app/api/admin/buy-receipts/test-print/`
 * and the TEMPORARY pieces in `BuyReceiptForm.tsx` + `PrintStation.tsx`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { BUY_RECEIPT_PRINT_SETS, blankBuyReceiptDraft, buyReceiptContentColumns, normalizeBuyReceiptInput, type BuyReceiptDraft } from '../buy-receipts';
import { isPaperReceipt } from '../sale-print-requests';
import {
  TEST_PRINT_ID,
  TEST_PRINT_RECEIPT_NUMBER,
  coerceTestDraft,
  readTestPrintPaper,
  testPrintCopies,
  testPrintPaper,
  testPrintReceipt,
} from '../buy-receipt-test-print';

// The paper pulls in the signature face through next/font, which only exists inside a Next build.
vi.mock('next/font/google', () => ({ Alex_Brush: () => ({ className: 'sig', style: { fontFamily: 'Alex Brush' } }) }));

const NOW = '2026-12-02T20:45:00.000Z';
const src = (...parts: string[]) => readFileSync(join(process.cwd(), 'src', ...parts), 'utf8');
const ROUTE = src('app', 'api', 'admin', 'buy-receipts', 'test-print', 'route.ts');
const FORM = src('components', 'admin', 'buy-receipts', 'BuyReceiptForm.tsx');
const STATION = src('components', 'admin', 'buy-receipts', 'PrintStation.tsx');

function filledDraft(): BuyReceiptDraft {
  return {
    ...blankBuyReceiptDraft(),
    sellerName: 'jane   doe',
    sellerPhone: '2395550100',
    sellerState: 'fl',
    sellerZip: '34109',
    items: [{ qty: '1', description: '14k gold chain', amount: '$1,250' }],
    payments: [{ method: 'cash', reference: '', amount: '' }],
  };
}

/** The text between a TEMPORARY START marker and its END. */
function temporary(source: string, start: string, end: string): string {
  const a = source.indexOf(start);
  const b = source.indexOf(end, a);
  expect(a).toBeGreaterThan(-1);
  expect(b).toBeGreaterThan(a);
  return source.slice(a, b);
}

describe('temporary "Print test (No. 1)"', () => {
  it('numbers the receipt 1 and uses the form as a save would clean it up', () => {
    const draft = filledDraft();
    const row = testPrintReceipt(draft, NOW);
    expect(TEST_PRINT_RECEIPT_NUMBER).toBe('1');
    expect(row.receipt_number).toBe('1');
    expect(row.id).toBe(TEST_PRINT_ID);
    expect(row.created_at).toBe(NOW);
    const checked = normalizeBuyReceiptInput(draft, new Date(NOW));
    if (!('value' in checked)) throw new Error(checked.error);
    expect(row).toMatchObject(buyReceiptContentColumns(checked.value));
  });

  it('still prints a half-filled or empty form (nothing is checked, nothing is saved)', () => {
    const empty = testPrintReceipt(blankBuyReceiptDraft(), NOW);
    expect(empty.receipt_number).toBe('1');
    expect(empty.seller_name).toBe('');
    expect(empty.items).toEqual([]);
    const half = testPrintReceipt({ ...blankBuyReceiptDraft(), items: [{ qty: '1', description: 'Silver tray', amount: '' }] }, NOW);
    expect(half.items).toEqual([{ qty: 1, description: 'Silver tray', amount: 0 }]);
  });

  it('cleans whatever the browser sends before building the receipt', () => {
    expect(coerceTestDraft(null)).toMatchObject({ sellerName: '', items: [], payments: [], notes: '', sellerLanguage: 'en' });
    const odd = coerceTestDraft({ sellerName: 42, items: 'x', payments: [null, { method: 'cash' }], sellerLanguage: 'fr' });
    expect(odd.sellerName).toBe('');
    expect(odd.items).toEqual([]);
    expect(odd.payments).toEqual([{ method: '', reference: '', amount: '' }, { method: 'cash', reference: '', amount: '' }]);
    expect(odd.sellerLanguage).toBe('en');
    expect(() => testPrintReceipt(odd, NOW)).not.toThrow();
    expect(testPrintCopies('shop_only')).toEqual({ plain: 1, withId: 0, seller: 0 });
    expect(testPrintCopies('nonsense')).toEqual({ plain: 1, withId: 0, seller: 1 });
  });

  it('round-trips through the request paper, which no sale-paper printer will ever print', () => {
    const receipt = testPrintReceipt(filledDraft(), NOW);
    const paper = JSON.parse(JSON.stringify(testPrintPaper(receipt, BUY_RECEIPT_PRINT_SETS.shop_and_seller)));
    expect(isPaperReceipt(paper)).toBe(false);
    const read = readTestPrintPaper(paper);
    expect(read?.receipt).toEqual(receipt);
    expect(read?.copies).toEqual({ plain: 1, withId: 0, seller: 1 });
    // A tampered row still prints as the never-recorded test.
    const tampered = readTestPrintPaper({ buyReceiptTest: { receipt: { ...receipt, id: 'a1b2', receipt_number: 'BUY-00009' }, copies: { plain: 99 } } });
    expect(tampered?.receipt.id).toBe(TEST_PRINT_ID);
    expect(tampered?.receipt.receipt_number).toBe('1');
    expect(tampered?.copies).toEqual({ plain: 3, withId: 0, seller: 0 });
    expect(readTestPrintPaper({ title: 'Sale', css: '', body: '<p>x</p>' })).toBeNull();
    expect(readTestPrintPaper(null)).toBeNull();
  });

  it('draws "No. 1" on the real printed paper, shop and seller copies alike', async () => {
    const { default: BuyReceiptSheet } = await import('@/components/admin/buy-receipts/BuyReceiptSheet');
    for (const draft of [filledDraft(), blankBuyReceiptDraft()]) {
      const receipt = testPrintReceipt(draft, NOW);
      for (const variant of ['shop', 'seller'] as const) {
        const html = renderToStaticMarkup(createElement(BuyReceiptSheet, { mode: 'print', variant, receipt, idPhotoUrl: null, showIdPhoto: false, thumbprintUrl: null }));
        expect(html).toMatch(/No\.\s*(<!-- -->)?\s*1<\/div>/);
      }
    }
  });

  it('the route only adds a print request: no buy receipt saved, numbered, uploaded or emailed', () => {
    expect(ROUTE).toContain('requireAdmin()');
    expect(ROUTE).toContain('.from(SALE_PRINT_TABLE)');
    expect(ROUTE).toContain('order_id: null');
    // buy_receipts is only READ (a saved draft's picture paths).
    expect(ROUTE.match(/\.from\('buy_receipts'\)\s*\.(\w+)/g)).toEqual([".from('buy_receipts')\n      .select"]);
    // Calls only (the comments may name what it does NOT do).
    for (const word of ['.update(', '.upsert(', '.delete(', '.rpc(', '.storage', 'uploadIdPhoto', 'uploadThumbprint', 'sendBuyReceiptEmail', 'buy-receipt-mailer', 'resend', 'createReceipt', 'createServiceClient', 'fetch(']) {
      expect(ROUTE, word).not.toContain(word);
    }
    expect(ROUTE.match(/\.insert\(/g)).toHaveLength(1);
  });

  it('the form button goes to the test route and nowhere else', () => {
    const strip = temporary(FORM, '{/* TEMPORARY START', '{/* TEMPORARY END');
    expect(strip).toContain('endpoint="/api/admin/buy-receipts/test-print"');
    expect(strip).toContain('label="Print test (No. 1)"');
    for (const call of ['createReceipt', 'finishDraftReceipt', 'saveDraftReceipt', 'uploadIdPhoto', 'uploadThumbprint', 'emailReceipt', 'requestPrint', 'submit(', 'saveDraft(', 'onClick']) {
      expect(strip, call).not.toContain(call);
    }
  });

  it('the station prints a test request as the never-recorded `test-print`, then marks only the request', () => {
    const block = temporary(STATION, '// TEMPORARY START', '// TEMPORARY END');
    expect(block).toContain('await runPrint(test.receipt, test.copies, false)');
    expect(block).not.toContain("from('buy_receipts')");
    expect(block).toContain('.from(SALE_PRINT_TABLE).update({ printed_at: printedAt })');
    // runPrint's own guard: the test id is never written back to buy_receipts.
    expect(STATION).toContain("row.id === 'test-print') return;");
    expect(TEST_PRINT_ID).toBe('test-print');
    expect(STATION).toContain('if (!(await runTestPrint(sale, true))) await runSalePrint(sale, true);');
  });

  it('builds the receipt without anything that talks to the server', () => {
    const lib = src('lib', 'buy-receipt-test-print.ts');
    const imports = [...lib.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    expect(imports).toEqual(['@/lib/buy-receipts']);
    for (const word of ['fetch(', 'createClient', 'buy-receipt-client']) expect(lib).not.toContain(word);
  });
});
