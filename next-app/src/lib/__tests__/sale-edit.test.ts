import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SALE_FORM_PATH,
  inStoreNoteHead,
  inferShippingChoice,
  readSaleEditExtras,
  remotePayOptionsText,
  rewriteSaleNote,
  saleDeliveryNote,
  saleDiscountPercentFromNote,
  saleFormKind,
  saleFreeNote,
  saleRecordedBy,
  splitCustomerName,
} from '@/lib/sale-edit';
import { editItemsPayload, saleDiscountFromEdit, saleItemsFromEdit, salePaymentsFromEdit } from '@/components/admin/instant-sale/sale-edit-form';
import type { EditItem } from '@/lib/order-edit';

/**
 * "✎ Edit order reopens the original form" (owner, mockup 3 approved 2026-12-11).
 * The pure pieces: which form an order came from, the internal note rewritten
 * around the owner's own words, and a saved order read back into the forms.
 */

const IN_STORE_NOTE = 'In-store sale · Cash · recorded by chris@example.com | Ship · Insured shipping $25.00 | Tax-exempt · Resale ··6789 | Discount 10% ($120.00) | Bullion, no FL tax: 1 oz Eagle $2,900.00 | Traded in a ring';

describe('which form an order came from', () => {
  it('In-store, Remote and Trade-in orders reopen on their form; a web-checkout order keeps the small window', () => {
    expect(saleFormKind({ payment_method: 'in_store_cash' })).toBe('in_store');
    expect(saleFormKind({ payment_method: 'in_store_split', internal_notes: IN_STORE_NOTE })).toBe('in_store');
    expect(saleFormKind({ payment_method: 'invoice' })).toBe('remote');
    expect(saleFormKind({ payment_method: 'remote_zelle' })).toBe('remote');
    // An invoice paid online reads PayPal — the invoice row says it is a Remote sale.
    expect(saleFormKind({ payment_method: 'paypal', remote_invoice: true })).toBe('remote');
    expect(saleFormKind({ payment_method: 'in_store_split', trade_in: { buy_receipt_id: 'r', receipt_number: 'BUY-1', value: 600 } })).toBe('trade');
    expect(saleFormKind({ payment_method: 'paypal' })).toBeNull();
    expect(saleFormKind({ payment_method: null })).toBeNull();
    expect(SALE_FORM_PATH).toEqual({ in_store: 'in-store', remote: 'remote', trade: 'trade' });
  });
});

describe('the internal note around the owner’s own words', () => {
  it('reads the free note, the percent and who recorded it off the saved note', () => {
    expect(saleFreeNote(IN_STORE_NOTE)).toBe('Traded in a ring');
    expect(saleFreeNote('Remote sale · invoice · sent by chris@example.com')).toBe('');
    expect(saleDiscountPercentFromNote(IN_STORE_NOTE)).toBe(10);
    expect(saleDiscountPercentFromNote('In-store sale · Cash · recorded by x | Discount $50.00')).toBeNull();
    expect(saleRecordedBy(IN_STORE_NOTE, null)).toBe('chris@example.com');
    expect(saleRecordedBy('Remote sale · invoice · sent by sam@example.com | hello', null)).toBe('sam@example.com');
    expect(saleRecordedBy(null, 'fallback@example.com')).toBe('fallback@example.com');
    expect(saleRecordedBy(null, null)).toBe('');
  });

  it('rewrites the automatic part from the new state, keeps the saved exemption, and ends with the free note', () => {
    const rewritten = rewriteSaleNote(IN_STORE_NOTE, {
      head: inStoreNoteHead('Zelle', 'chris@example.com'),
      deliveryNote: null,
      exemptNote: null,
      discount: { amount: 60, percent: null },
      bullion: [],
      note: 'Picked up instead',
    });
    expect(rewritten).toBe('In-store sale · Zelle · recorded by chris@example.com | Tax-exempt · Resale ··6789 | Discount $60.00 | Picked up instead');
    // No head given: the saved head stays (a Remote sale keeps "sent by"); an undefined delivery keeps the saved segment.
    expect(rewriteSaleNote('Remote sale · invoice · sent by sam@example.com | Ship · Insured shipping $25.00 | old note', { discount: { amount: 0, percent: null }, bullion: [], note: '' }))
      .toBe('Remote sale · invoice · sent by sam@example.com | Ship · Insured shipping $25.00');
    expect(rewriteSaleNote(null, { discount: { amount: 0, percent: null }, bullion: [], note: '' })).toBeNull();
  });

  it('the Ship segment and the shipping chip round-trip', () => {
    expect(saleDeliveryNote({ method: 'pickup', shipping: 'insured', shippingFee: 0, hasAddress: false })).toBeNull();
    expect(saleDeliveryNote({ method: 'ship', shipping: 'insured', shippingFee: 25, hasAddress: true })).toBe('Ship · Insured shipping $25.00');
    expect(saleDeliveryNote({ method: 'ship', shipping: 'custom', shippingFee: 40, hasAddress: false })).toBe('Ship · Custom amount $40.00 · address from the customer');
    expect(inferShippingChoice({ subtotal: 1200, shippingFee: 25, customerLabel: false, notes: IN_STORE_NOTE })).toBe('insured');
    expect(inferShippingChoice({ subtotal: 1200, shippingFee: 0, customerLabel: true })).toBe('customer_label');
    expect(inferShippingChoice({ subtotal: 1200, shippingFee: 0, customerLabel: false })).toBe('none');
    expect(inferShippingChoice({ subtotal: 1200, shippingFee: 123.45, customerLabel: false })).toBe('custom');
  });

  it('reads the forms’ extras off the body; the small window sends none', () => {
    expect(readSaleEditExtras({ customerName: 'x' })).toEqual({ value: null });
    expect(readSaleEditExtras({ sale: { kind: 'bogus' } })).toEqual({ error: 'Which sale form this is was not sent. Reload the page and try again.' });
    const read = readSaleEditExtras({ sale: { kind: 'in_store', note: '  two   words ', receiptLanguage: 'es', discountPercent: 12.5, deliveryNote: null, taxExempt: { enabled: false }, customerLabel: true } });
    expect(read).toEqual({ value: { kind: 'in_store', note: 'two words', receiptLanguage: 'es', discountPercent: 12.5, deliveryNote: null, taxExempt: null, customerLabel: true, invoice: null } });
    const remote = readSaleEditExtras({ sale: { kind: 'remote', invoice: { pay: { online: true }, linkHours: 48, message: ' Hi ', resend: true } } });
    expect('value' in remote && remote.value?.invoice).toEqual({ pay: { online: true, zelle: false, check: false, phone: false, wire: false }, wireInstructions: null, linkHours: 48, message: 'Hi', resend: true });
    expect(readSaleEditExtras({ sale: { kind: 'remote', invoice: { pay: {}, linkHours: 48 } } })).toEqual({ error: 'Tick at least one way for the customer to pay.' });
    expect(remotePayOptionsText({ online: true, zelle: false, check: true, phone: false, wire: true })).toBe('Online, Check, Wire transfer');
    expect(splitCustomerName('Chris Surette')).toEqual({ firstName: 'Chris', lastName: 'Surette' });
    expect(splitCustomerName('Cher')).toEqual({ firstName: 'Cher', lastName: '' });
    // Everything before the last word is the first name (the form's two boxes).
    expect(splitCustomerName('Mary Ann de la Cruz')).toEqual({ firstName: 'Mary Ann de la', lastName: 'Cruz' });
  });
});

const listed: EditItem = { id: 'line-1', productId: 'prod-1', title: 'Cuban bracelet', price: 1460, quantity: 1, discount: 0, bullion: false, removed: false, inventoryNumber: '53', details: { metal: 'Gold', purity: '14K', gramWeight: 22.4, photoUrl: null } };
const unlisted: EditItem = { id: 'line-2', productId: null, title: 'Scrap chain', price: 300, quantity: 1, discount: 0, bullion: false, removed: false, details: { metal: 'Silver', purity: '925', gramWeight: 40, photoUrl: 'https://x/y.webp' } };

describe('a saved order read back into the form, and the form’s cards back into the engine', () => {
  it('the saved lines become cards that remember their rows; a sold listed piece shows from its snapshot', () => {
    const cards = saleItemsFromEdit([listed, unlisted, { ...unlisted, id: 'line-3', removed: true }], []);
    expect(cards).toHaveLength(2);
    expect(cards[0]).toMatchObject({ lineId: 'line-1', mode: 'listed', price: '1460', bullion: false });
    expect(cards[0].selected).toMatchObject({ id: 'prod-1', title: 'Cuban bracelet', inventory_number: '53', status: 'sold' });
    expect(cards[1]).toMatchObject({ lineId: 'line-2', mode: 'unlisted', title: 'Scrap chain', metal: 'Silver', purity: '925', gramWeight: '40', price: '300', photoUrl: 'https://x/y.webp' });
    // A live listing (an unpaid invoice holds it) is taken from the for-sale list instead.
    const live = { id: 'prod-1', title: 'Cuban bracelet (live)', inventory_number: '53' } as unknown as Parameters<typeof saleItemsFromEdit>[1][number];
    expect(saleItemsFromEdit([listed], [live])[0].selected).toBe(live);
    expect(saleItemsFromEdit([], [])).toHaveLength(1);
  });

  it('cards go back as the engine’s items: same line updated, a swapped piece replaced, a missing card removed', () => {
    const cards = saleItemsFromEdit([listed, unlisted], []);
    // Price fixed on the bracelet, the chain’s weight corrected.
    const changed = [{ ...cards[0], price: '1400' }, { ...cards[1], gramWeight: '41.5', purity: '' }];
    const items = editItemsPayload([listed, unlisted], changed);
    expect(items).toEqual([
      { id: 'line-1', productId: 'prod-1', title: 'Cuban bracelet', price: 1400, quantity: 1, discount: 0, bullion: false, removed: false, inventoryNumber: '53' },
      { id: 'line-2', productId: null, title: 'Scrap chain', price: 300, quantity: 1, discount: 0, bullion: false, removed: false, inventoryNumber: null, details: { metal: 'Silver', purity: null, gramWeight: 41.5, photoUrl: 'https://x/y.webp' } },
    ]);
    // The chain’s card removed: its line is sent as removed.
    const fewer = editItemsPayload([listed, unlisted], [cards[0]]);
    expect(fewer.map((item) => [item.id, item.removed])).toEqual([['line-1', false], ['line-2', true]]);
    // Another listed piece picked on the bracelet’s card: a new line, the old one removed (so the bracelet goes back on sale).
    const swapped = editItemsPayload([listed], [{ ...cards[0], selected: { ...(cards[0].selected as object), id: 'prod-9', title: 'Signet ring', inventory_number: 61 } as typeof cards[0]['selected'], price: '900' }]);
    expect(swapped.map((item) => [item.id, item.productId, item.removed])).toEqual([[null, 'prod-9', false], ['line-1', 'prod-1', true]]);
    expect(swapped[0]).toMatchObject({ title: 'Signet ring', price: 900, inventoryNumber: '61' });
  });

  it('the saved Paid by and discount come back as the editors’ drafts', () => {
    expect(salePaymentsFromEdit([], null, 'zelle')).toMatchObject({ paidBy: 'zelle', split: false, lines: [] });
    expect(salePaymentsFromEdit([{ method: 'wire', amount: 500 }], { receivedOn: '2026-12-10', memo: 'FH-1' })).toMatchObject({ paidBy: 'wire', split: false, wire: { paidOn: '2026-12-10', memo: 'FH-1' } });
    const split = salePaymentsFromEdit([{ method: 'trade_credit', amount: 600, reference: 'BUY-1' }, { method: 'cash', amount: 300 }, { method: 'zelle', amount: 100.5 }], null);
    expect(split.split).toBe(true);
    expect(split.lines.map((line) => [line.method, line.amount, line.typed])).toEqual([['cash', '300', true], ['zelle', '100.5', true]]);
    expect(saleDiscountFromEdit(120, 10)).toEqual({ kind: 'percent', value: '10' });
    expect(saleDiscountFromEdit(60, null)).toEqual({ kind: 'amount', value: '60' });
    expect(saleDiscountFromEdit(0, null)).toEqual({ kind: 'amount', value: '' });
  });
});

describe('wiring', () => {
  const src = (path: string) => readFileSync(join(process.cwd(), 'src', path), 'utf8');
  it('the three Instant Sale pages take ?edit= and send a sale to the form it was made on', () => {
    for (const page of ['in-store', 'remote', 'trade']) {
      const text = src(`app/[locale]/admin/instant-sale/${page}/page.tsx`);
      expect(text).toContain('loadSaleForEdit(');
      expect(text).toContain('SALE_FORM_PATH[edit.kind]');
      expect(text).toContain('edit={edit}');
    }
  });
  it('✎ Edit order is ONE button: the form for an Instant Sale order, the small window for a web order', () => {
    const panel = src('components/admin/OrderDetailPanel.tsx');
    expect(panel).toContain('SALE_FORM_PATH[saleForm]}?edit=${order.id}');
    expect(panel).toContain('setShowEditOrder(true)');
    // One button, not a second "Reopen" one (owner, 2026-12-11: "reopen and edit order are basically the same").
    expect(panel).not.toMatch(/Reopen (the )?(sale|form)<\/button>/);
    expect(panel.match(/>\s*✎ Edit order\s*<\/button>/g)?.length).toBe(1);
    expect(src('app/[locale]/admin/orders/[id]/page.tsx')).toContain('saleForm={await loadSaleFormKind(createServiceClient(), id)}');
    expect(src('components/admin/instant-sale/RemoteInvoiceCard.tsx')).toContain('/instant-sale/remote?edit=${invoice.orderId}');
  });
  it('every reopened form saves through the edit engine, never a new order; nothing is emailed unless ticked', () => {
    for (const form of ['components/admin/InStoreSaleForm.tsx', 'components/admin/instant-sale/RemoteSaleForm.tsx']) {
      const text = src(form);
      expect(text).toContain('/api/admin/orders/${edit.orderId}/edit');
      expect(text).toContain('<SaleEditBanner');
      expect(text).toContain('<SaleEditChanges');
      expect(text).toContain('<SaleEditSaved');
      expect(text).toContain('Email the customer the updated receipt');
    }
    const remote = src('components/admin/instant-sale/RemoteSaleForm.tsx');
    expect(remote).toContain('Save & resend invoice');
    expect(remote).toContain('5. Paid by');
    expect(remote).toContain("resend: resend && !recordPaid");
    const tradeForm = src('components/admin/buy-receipts/BuyReceiptForm.tsx');
    expect(tradeForm).toContain('/api/admin/trade-in-sales/${edit.source.orderId}');
    expect(tradeForm).toContain("method: 'PUT'");
    const tradeRoute = src('app/api/admin/trade-in-sales/[orderId]/route.ts');
    expect(tradeRoute).toContain('{ tradeEditable: true, tradeHead, tradeValue: trade.receipt.total }');
    expect(tradeRoute).toContain('buyReceiptContentColumns(trade.receipt)');
    // The old "void it and record the trade again" refusal points at the Trade-in screen now.
    const receiptRoute = src('app/api/admin/buy-receipts/[id]/route.ts');
    expect(receiptRoute).not.toContain('record the trade again');
    expect(receiptRoute).toContain('✎ Edit order reopens both halves together');
    expect(src('components/admin/buy-receipts/BuyReceiptDetail.tsx')).toContain('/instant-sale/trade?edit=${trade.orderId}');
  });
  it('the engine: Paid by on an unpaid order records the payment; the small window carries a wire date', () => {
    const server = src('lib/order-edit-server.ts');
    expect(server).toContain('rules.recordsPayment && after.payments.length > 0');
    expect(server).toContain('recordOfflinePayment(service, {');
    expect(server).toContain('rewriteSaleNote(order.internal_notes, {');
    const win = src('components/admin/order-edit/EditOrderWindow.tsx');
    expect(win).toContain('Wire received on');
    expect(win).toContain('describeChanges(before, after, rules.emptyPaidBy)');
    expect(win).toContain('{rules.emptyPaidBy}');
  });
});
