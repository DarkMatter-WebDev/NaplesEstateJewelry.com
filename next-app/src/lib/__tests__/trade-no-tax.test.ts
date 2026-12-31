import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import SaleItemsEditor, { newSaleItem, saleItemPayload, saleItemsTradeNoTax, tradeTaxSwitchFrom, withTradeTaxSwitch } from '@/components/admin/instant-sale/SaleItemsEditor';
import { editItemsPayload, saleItemsFromEdit } from '@/components/admin/instant-sale/sale-edit-form';
import { blankBuyReceiptDraft } from '../buy-receipts';
import { normalizeInStoreSaleInput, orderTradeNoTax, readSaleTradeIn, saleTaxLabel, tradeNoTaxNote } from '../in-store-sale';
import { computeEditTotals, describeChanges, editStateFromOrder, editTotals, editTradeNoTax, moneyChanged, type OrderRowForEdit } from '../order-edit';
import { buildPaperReceipt, type PaperReceiptOrder } from '../order-receipt-paper';
import { buildInvoiceEmailContent, type InvoiceEmailOrder } from '../order-invoice-email';
import { rewriteSaleNote, saleFreeNote } from '../sale-edit';
import { normalizeTradeInSaleInput } from '../trade-in-sale';

// "Trade-in — no sales tax" (owner, mockup 1 → "Yes, build it", 2026-12-20).
// Florida taxes the price less the trade-in credit (s. 212.09, F.S.): a ticked
// item is untaxed up to what the gold is worth, and taxed on the rest.
const now = new Date('2026-12-20T17:00:00Z');
const chain = { kind: 'unlisted', title: '14K rope chain', metal: 'Gold', price: '600', tradeNoTax: true };

function trade(gold: string, items: Record<string, unknown>[], sale: Record<string, unknown> = {}) {
  const result = normalizeTradeInSaleInput({
    receipt: {
      ...blankBuyReceiptDraft(),
      sellerFirstName: 'Maria',
      sellerLastName: 'Alvarez',
      sellerPhone: '(239) 555-0134',
      items: [{ qty: '', description: '14K scrap', amount: gold }],
      payments: [{ method: 'cash', reference: '', amount: '' }],
    },
    sale: { items, paidBy: 'zettle', note: '', ...sale },
  }, now);
  if ('error' in result) throw new Error(result.error);
  return result.value;
}

describe('the tax', () => {
  it('gold covers the item: no tax, and only the price comes off the payout', () => {
    const value = trade('1500', [chain]);
    expect(value.sale).toMatchObject({ tax: 0, total: 600, tradeNoTax: 600 });
    expect(value.balance).toEqual({ credit: 600, customerPays: 0, payout: 900 });
    expect(trade('1500', [{ ...chain, tradeNoTax: false }]).balance.payout).toBe(864);
  });

  it('item over the gold: 6% on the difference only', () => {
    const value = trade('1000', [{ ...chain, price: '1460' }]);
    expect(value.sale).toMatchObject({ tax: 27.6, taxable: 460, total: 1487.6, tradeNoTax: 1000 });
    expect(value.balance).toEqual({ credit: 1000, customerPays: 487.6, payout: 0 });
  });

  it('an unticked item beside it stays fully taxed', () => {
    expect(trade('1500', [chain, { ...chain, title: 'Ring', price: '500', tradeNoTax: false }]).sale).toMatchObject({ tax: 30, total: 1130, tradeNoTax: 600 });
  });

  it('with bullion and a discount the two parts stay apart', () => {
    const bar = { kind: 'unlisted', title: 'Bar', metal: 'Silver', price: '400', bullion: true, tradeNoTax: true };
    expect(trade('2000', [chain, bar], { discount: { kind: 'amount', value: '100' } }).sale).toMatchObject({ tax: 0, total: 900, taxFree: 900, tradeNoTax: 500 });
  });

  it('the In-store form cannot be sent the box', () => {
    const result = normalizeInStoreSaleInput({ items: [chain], customer: { firstName: 'Maria', lastName: 'Lopez', phone: '(239) 555-0134', email: 'Maria@Example.com' }, paidBy: 'cash' });
    expect('value' in result && result.value).toMatchObject({ tax: 36, total: 636 });
    expect('value' in result && result.value.items[0]).not.toHaveProperty('tradeNoTax');
  });
});

const line = { id: 'line-1', product_id: null, inventory_number: null, title_snapshot: '14K rope chain', item_year_snapshot: null, metal_snapshot: 'Gold', purity_snapshot: '14K', gram_weight_snapshot: 12, price_snapshot: 600, quantity: 1, discount: 0, image_snapshot: null };
const snapshot = { buy_receipt_id: 'b1', receipt_number: 'BUY-00116', description: '14K scrap', value: 1500, no_tax_items: ['line-1'], no_tax_amount: 600 };
const order = {
  id: 'o1', order_number: 'NEJ-1', customer_name: 'Maria Alvarez', customer_email: 'm@example.com', customer_phone: '2395550134',
  subtotal: 600, tax: 0, shipping_fee: 0, discount: 0, total: 600, payment_status: 'paid', order_status: 'completed', fulfillment_status: 'picked_up',
  payment_method: 'in_store_trade_credit', shipping_method: 'pickup', shipping_address: null, billing_address: null, customer_notes: null,
  created_at: '2026-12-20T17:00:00Z', trade_in: snapshot,
  split_payments: [{ method: 'trade_credit', amount: 600, reference: 'BUY-00116' }], order_items: [line],
};
const partly = { ...order, subtotal: 1460, tax: 27.6, total: 1487.6, trade_in: { ...snapshot, value: 1000, no_tax_amount: 1000 }, order_items: [{ ...line, price_snapshot: 1460 }] };

describe('the receipts', () => {
  it('paper: the line and the tax say trade-in', () => {
    const paper = (o: unknown, language?: 'es') => buildPaperReceipt(o as PaperReceiptOrder, language ? { language } : undefined).body;
    expect(paper(order)).toContain('Trade-in — not taxed');
    expect(paper(order)).toContain('FL sales tax · none — trade-in');
    expect(paper(partly)).toContain('Trade-in — tax only on the rest');
    expect(paper(partly)).toContain('6% on $460.00');
    expect(paper(order, 'es')).toContain('Intercambio — sin impuesto');
    expect(paper({ ...order, tax: 36, total: 636, trade_in: { ...snapshot, no_tax_items: undefined, no_tax_amount: undefined } })).not.toContain('not taxed');
  });

  it('email: the same words', () => {
    const content = buildInvoiceEmailContent(order as unknown as InvoiceEmailOrder);
    expect(content.totals.taxLabel).toBe('Tax · none — trade-in');
    expect(content.items[0].details).toContain('Trade-in — not taxed');
  });

  it('an ordinary order has no label of its own', () => {
    expect(orderTradeNoTax({ tax: 36, trade_in: null, order_items: [line] })).toBeNull();
    expect(saleTaxLabel({ subtotal: 600, tax: 36 }, 0, 0, 'Tax')).toBeNull();
    expect(readSaleTradeIn(snapshot)).toEqual(snapshot);
  });
});

describe('✎ Edit order', () => {
  const state = editStateFromOrder(order as unknown as OrderRowForEdit, null);

  it('reopens ticked and gives the same totals', () => {
    expect(state).toMatchObject({ tradeValue: 1500, chargesTax: true, items: [{ tradeNoTax: true }] });
    expect(editTotals(state, false)).toMatchObject({ tax: 0, total: 600 });
    const cards = saleItemsFromEdit(state.items, []);
    expect(cards[0].tradeNoTax).toBe(true);
    const back = { ...state, items: editItemsPayload(state.items, cards) };
    expect(describeChanges(state, back)).toEqual([]);
    expect(moneyChanged(state, back)).toBe(false);
  });

  it('less gold, or unticking it, brings the tax back', () => {
    const less = { ...state, tradeValue: 400 };
    expect(editTradeNoTax(less)).toBe(400);
    expect(moneyChanged(state, less)).toBe(true);
    expect(editTotals(less, false)).toMatchObject({ tax: 12, total: 612 });
    const off = { ...state, items: state.items.map((item) => ({ ...item, tradeNoTax: undefined })) };
    expect(moneyChanged(state, off)).toBe(true);
    expect(describeChanges(state, off)).toEqual([{ label: 'Tax only the difference · 14K rope chain', before: 'Yes', after: 'No' }]);
    expect(editTotals(off, false).tax).toBe(36);
  });

  it('a mark without any gold is taxed in full', () => {
    expect(computeEditTotals({ items: state.items, orderDiscount: 0, shippingFee: 0, chargesTax: true, taxExempt: false }).tax).toBe(36);
  });

  it('the automatic note is rewritten and never read as the owner’s own', () => {
    const note = tradeNoTaxNote(['14K rope chain'], 600) as string;
    expect(note).toBe('Trade-in, no FL tax on $600.00: 14K rope chain');
    const saved = `Trade-in sale · BUY-00116 ($1,500.00 received) | ${note} | gift box`;
    expect(saleFreeNote(saved)).toBe('gift box');
    expect(rewriteSaleNote(saved, { discount: { amount: 0, percent: null }, bullion: [], tradeNoTax: { titles: [], amount: 0 }, note: 'gift box' })).not.toContain('no FL tax');
  });
});

describe('the "Tax only the difference" switch (2026-12-31)', () => {
  const card = { ...newSaleItem(), title: '14K rope chain', price: '600', tradeNoTax: true };
  const plain = { ...newSaleItem(), title: 'Ring', price: '500' };
  const bar = { ...newSaleItem(), title: 'Bar', price: '400', bullion: true };

  it('the item cards have no box of their own any more', () => {
    const html = renderToStaticMarkup(createElement(SaleItemsEditor, { items: [card], setItems: () => {}, products: [], spotData: null, priceLabel: 'Price', listedNote: '' }));
    expect(html).toContain('Bullion — no sales tax');
    expect(html).not.toContain('Trade-in');
  });

  it('on marks every item except bullion; off clears them all', () => {
    expect(withTradeTaxSwitch([card, plain, bar], true).map((item) => item.tradeNoTax)).toEqual([true, true, false]);
    expect(withTradeTaxSwitch([card, plain, bar], false).some((item) => item.tradeNoTax)).toBe(false);
  });

  it('starts off, and reopens as saved, also when only some items were marked', () => {
    expect(tradeTaxSwitchFrom([newSaleItem()])).toBe(false);
    expect(tradeTaxSwitchFrom([bar])).toBe(false);
    expect(tradeTaxSwitchFrom([card, bar])).toBe(true);
    expect(tradeTaxSwitchFrom([card, plain])).toBe('mixed');
    expect(withTradeTaxSwitch([card, plain], 'mixed').map((item) => item.tradeNoTax)).toEqual([true, false]);
  });

  it('is sent with the item and counted', () => {
    expect(saleItemPayload(card)).toMatchObject({ tradeNoTax: true });
    expect(saleItemPayload(newSaleItem())).not.toHaveProperty('tradeNoTax');
    expect(saleItemsTradeNoTax([card, newSaleItem()])).toBe(600);
  });
});
