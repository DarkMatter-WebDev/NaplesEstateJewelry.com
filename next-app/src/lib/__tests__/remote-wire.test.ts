import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  abaCheckDigitOk,
  composeWireInstructions,
  normalizeWireInstructions,
  parseWireDetails,
  wireDetailsComplete,
  wireDetailsProblem,
  wireInstructionLines,
} from '../wire-details';
import {
  WIRE_INSTRUCTIONS_MISSING,
  formatWireDate,
  normalizeRemoteSaleInput,
  normalizeWireReceipt,
  readWireReceipt,
  remoteWireBlock,
  saleWireReceipt,
  sanitizeRemoteDraft,
  wirePaidNote,
  wireReceiptColumn,
  wireReceiptReference,
} from '../remote-sale';
import {
  CUSTOMER_LABEL_TEXT,
  IN_STORE_PAYMENT_METHODS,
  IN_STORE_SHIPPING_CHOICES,
  REMOTE_PAYMENT_METHODS,
  inStorePaymentMethodValue,
  inStoreTableShippingFee,
  normalizeSaleDelivery,
  normalizeSalePayments,
  paymentMethodLabel,
  remotePaymentMethodValue,
} from '../in-store-sale';
import { describeShippingService } from '../shipping-service';
import { buildInvoiceEmailContent, type InvoiceEmailOrder } from '../order-invoice-email';

// Remote sale: Wire transfer + "Customer sends label" (owner, mockup 1 approved 2026-12-11).

const ROOT = process.cwd();
const read = (...p: string[]) => readFileSync(join(ROOT, ...p), 'utf8');

const details = {
  bankName: 'Your Bank, N.A.',
  accountName: 'Naples Antiques LLC',
  routingNumber: '021000021',
  accountNumber: '0000000000',
  bankAddress: null,
  note: null,
};
const customer = { firstName: 'Margaret', lastName: 'Collins', email: 'm.collins@example.com', phone: '' };
const chain = { kind: 'unlisted', title: '14K rope chain', metal: 'Gold', price: '1460' };

describe('wire details (Admin → Settings)', () => {
  it('cleans what is typed and composes the lines the invoice prints', () => {
    const parsed = parseWireDetails({ ...details, routingNumber: '0210-00021 ', accountNumber: ' 0000 000000', bankAddress: '  ', note: ' Domestic wires only ' });
    expect(parsed).toEqual({ ...details, note: 'Domestic wires only' });
    expect(wireDetailsComplete(parsed)).toBe(true);
    expect(wireDetailsComplete(parseWireDetails({ bankName: 'X' }))).toBe(false);
    expect(parseWireDetails('nope')).toBeNull();
    expect(composeWireInstructions({ ...details, note: 'Domestic wires only' })).toBe(
      'Bank: Your Bank, N.A.\nAccount name: Naples Antiques LLC\nRouting (ABA): 021000021\nAccount number: 0000000000\nDomestic wires only',
    );
  });

  it('refuses a routing number that fails the ABA check and an account number of the wrong length', () => {
    expect(abaCheckDigitOk('021000021')).toBe(true);
    expect(abaCheckDigitOk('021000022')).toBe(false);
    expect(wireDetailsProblem(details)).toBeNull();
    expect(wireDetailsProblem({ ...details, routingNumber: '12345678' })).toBe('The routing number is 9 digits.');
    expect(wireDetailsProblem({ ...details, routingNumber: '021000022' })).toMatch(/not valid/);
    expect(wireDetailsProblem({ ...details, accountNumber: '12' })).toBe('The account number is 4 to 17 digits.');
    expect(wireDetailsProblem({ ...details, bankName: '' })).toBe('Enter the bank name.');
  });

  it('splits the typed text into label/value rows, keeping plain lines whole', () => {
    expect(wireInstructionLines('Bank: Your Bank, N.A.\n\nRouting (ABA): 021000021\nDomestic wires only\n')).toEqual([
      { label: 'Bank', value: 'Your Bank, N.A.' },
      { label: 'Routing (ABA)', value: '021000021' },
      { label: null, value: 'Domestic wires only' },
    ]);
    expect(normalizeWireInstructions('  Bank:   X \r\n\r\n\r\n\r\nAccount:  Y  ')).toBe('Bank: X\n\nAccount: Y');
    expect(normalizeWireInstructions('   ')).toBeNull();
  });

  it('the repo holds no bank details — only the owner types them, in Settings', () => {
    for (const file of ['src/lib/wire-details.ts', 'src/lib/remote-sale.ts', 'src/lib/remote-sale-server.ts']) {
      expect(read(...file.split('/'))).not.toMatch(/\b\d{9}\b/);
    }
  });
});

describe('a wire invoice', () => {
  it('needs the bank lines when Wire is ticked, and wire alone is a way to pay', () => {
    const noLines = normalizeRemoteSaleInput({ items: [chain], customer, pay: { wire: true } });
    expect(noLines).toEqual({ error: WIRE_INSTRUCTIONS_MISSING });
    const wireOnly = normalizeRemoteSaleInput({ items: [chain], customer, pay: { wire: true }, wireInstructions: composeWireInstructions(details) });
    expect('value' in wireOnly && wireOnly.value).toMatchObject({
      pay: { online: false, zelle: false, check: false, phone: false, wire: true },
      wireInstructions: 'Bank: Your Bank, N.A.\nAccount name: Naples Antiques LLC\nRouting (ABA): 021000021\nAccount number: 0000000000',
      total: 1547.6,
    });
    // Not ticked: the lines are dropped even when sent.
    const zelle = normalizeRemoteSaleInput({ items: [chain], customer, pay: { zelle: true }, wireInstructions: 'Bank: X' });
    expect('value' in zelle && zelle.value.wireInstructions).toBeNull();
  });

  it('prints the owner lines, then the amount and the order number as the reference (EN and ES)', () => {
    const en = remoteWireBlock(composeWireInstructions(details), 2766.6, 'NEJ-20261211-K7Q2M');
    expect(en.heading).toBe('Pay by wire transfer');
    expect(en.rows.slice(-2)).toEqual([{ label: 'Amount', value: '$2,766.60' }, { label: 'Reference', value: 'NEJ-20261211-K7Q2M' }]);
    expect(en.rows[0]).toEqual({ label: 'Bank', value: 'Your Bank, N.A.' });
    expect(en.note).toContain('info@naplesestatejewelry.com');
    const es = remoteWireBlock('Bank: X', 10, 'NEJ-1', true);
    expect(es.heading).toBe('Pague por transferencia bancaria');
    expect(es.rows.slice(-2)).toEqual([{ label: 'Monto', value: '$10.00' }, { label: 'Referencia', value: 'NEJ-1' }]);
    expect(es.note).toMatch(/^Escriba la referencia/);
  });

  it('a draft keeps the Wire tick and the lines typed for it', () => {
    const form = sanitizeRemoteDraft({ pay: { wire: true }, wireInstructions: 'Bank: X\nAccount number: 1234' });
    expect(form.pay).toEqual({ online: false, zelle: false, check: false, phone: false, wire: true });
    expect(form.wireInstructions).toBe('Bank: X\nAccount number: 1234');
    expect(sanitizeRemoteDraft({}).pay.wire).toBe(false);
  });
});

describe('Mark paid by wire', () => {
  const now = new Date('2026-12-11T20:00:00Z');

  it('takes the day the wire landed (not in the future) and an optional memo', () => {
    expect(normalizeWireReceipt({ paidOn: '2026-12-11', memo: '  FH-2291 ' }, now)).toEqual({ value: { receivedOn: '2026-12-11', memo: 'FH-2291' } });
    expect(normalizeWireReceipt({ paidOn: '2026-12-10' }, now)).toEqual({ value: { receivedOn: '2026-12-10', memo: null } });
    expect(normalizeWireReceipt({ paidOn: '2026-12-12' }, now)).toEqual({ error: 'The date received cannot be in the future.' });
    expect(normalizeWireReceipt({ paidOn: '2026-02-30' }, now)).toEqual({ error: 'That date does not exist.' });
    expect(normalizeWireReceipt({ paidOn: '12/11/2026' }, now)).toEqual({ error: 'Enter the date the wire was received.' });
    expect(normalizeWireReceipt({ paidOn: '2020-12-11' }, now)).toEqual({ error: 'Check the year on the date received.' });
  });

  it('writes a readable reference and reads the receipt back', () => {
    expect(formatWireDate('2026-12-11')).toBe('Dec 11, 2026');
    expect(formatWireDate('2026-12-11', true)).toBe('11 de diciembre de 2026');
    expect(wireReceiptReference({ receivedOn: '2026-12-11', memo: 'FH-2291' })).toBe('Invoice · Wire transfer · received Dec 11, 2026 · FH-2291');
    expect(wireReceiptReference({ receivedOn: '2026-12-11', memo: null })).toBe('Invoice · Wire transfer · received Dec 11, 2026');
    expect(readWireReceipt({ received_on: '2026-12-11', memo: 'FH-2291' })).toEqual({ receivedOn: '2026-12-11', memo: 'FH-2291' });
    expect(readWireReceipt({ received_on: 'yesterday' })).toBeNull();
    expect(readWireReceipt(null)).toBeNull();
  });

  it('is a payment method EVERYWHERE (owner, 2026-12-11: "paid by should include wire transfer everywhere" — reverses decision 4)', () => {
    expect(IN_STORE_PAYMENT_METHODS).toContain('wire');
    expect(REMOTE_PAYMENT_METHODS).toBe(IN_STORE_PAYMENT_METHODS);
    // The default list takes it: In-store, Trade-in and the edit engine all normalize with it.
    expect(normalizeSalePayments({ paidBy: 'wire' }, 100)).toEqual({ value: { paidBy: 'wire', payments: [{ method: 'wire', amount: 100 }] } });
    expect(normalizeSalePayments({ payments: [{ method: 'wire', amount: '60' }, { method: 'zelle', amount: '40' }] }, 100))
      .toHaveProperty('value.paidBy', 'split');
    expect(remotePaymentMethodValue('wire')).toBe('remote_wire');
    expect(paymentMethodLabel('remote_wire')).toBe('Invoice · Wire transfer');
    expect(inStorePaymentMethodValue('wire')).toBe('in_store_wire');
    expect(paymentMethodLabel('in_store_wire')).toBe('In store · Wire transfer');
    expect(wireReceiptReference({ receivedOn: '2026-12-11', memo: 'FH-2291' }, 'In store')).toBe('In store · Wire transfer · received Dec 11, 2026 · FH-2291');
    expect(read('src', 'components', 'admin', 'instant-sale', 'RemoteInvoiceCard.tsx')).toContain('methods={REMOTE_PAYMENT_METHODS}');
  });

  it('a wire among the payments carries the day it landed, on every sale body; no wire asks for nothing', () => {
    const now = new Date('2026-12-11T20:00:00Z');
    expect(saleWireReceipt({ paidBy: 'cash' }, [{ method: 'cash' }], now)).toEqual({ value: null });
    expect(saleWireReceipt({ paidBy: 'wire' }, [{ method: 'wire' }], now)).toEqual({ error: 'Enter the date the wire was received.' });
    // The payments editor nests it; the card's "Mark paid by wire" sends the two fields at the top.
    expect(saleWireReceipt({ paidBy: 'wire', wire: { paidOn: '2026-12-10', memo: ' FH-2291 ' } }, [{ method: 'wire' }], now)).toEqual({ value: { receivedOn: '2026-12-10', memo: 'FH-2291' } });
    expect(saleWireReceipt({ paidBy: 'wire', paidOn: '2026-12-10', memo: '' }, [{ method: 'wire' }], now)).toEqual({ value: { receivedOn: '2026-12-10', memo: null } });
    // Inside a split too.
    expect(saleWireReceipt({ wire: { paidOn: '2026-12-10', memo: '' } }, [{ method: 'cash' }, { method: 'wire' }], now)).toEqual({ value: { receivedOn: '2026-12-10', memo: null } });
    expect(wireReceiptColumn({ receivedOn: '2026-12-10', memo: null })).toEqual({ received_on: '2026-12-10', memo: null });
    expect(wireReceiptColumn(null)).toBeNull();
    // Every recording route stores it.
    for (const route of ['in-store-sales', 'trade-in-sales', 'remote-sales/[id]']) {
      expect(read('src', 'app', 'api', 'admin', ...route.split('/'), 'route.ts')).toContain('wire: wireReceiptColumn(');
    }
  });

  it('the paid receipt says when the wire landed (owner decision 6)', () => {
    expect(wirePaidNote({ receivedOn: '2026-12-11', memo: 'FH-2291' })).toBe('Paid in full by wire transfer on Dec 11, 2026 · ref FH-2291 — thank you.');
    expect(wirePaidNote({ receivedOn: '2026-12-11', memo: null })).toBe('Paid in full by wire transfer on Dec 11, 2026 — thank you.');
    expect(wirePaidNote(null)).toBe('Paid in full by wire transfer — thank you.');
    expect(wirePaidNote({ receivedOn: '2026-12-11', memo: 'FH-2291' }, true)).toBe('Pagado en su totalidad por transferencia bancaria el 11 de diciembre de 2026 · ref. FH-2291. ¡Gracias!');
  });
});

describe('Customer sends label', () => {
  it('is a $0 shipping choice on both forms, taxed like any Florida shipment', () => {
    expect(IN_STORE_SHIPPING_CHOICES).toContain('customer_label');
    expect(inStoreTableShippingFee('customer_label', 2610)).toBe(0);
    const delivery = normalizeSaleDelivery({ method: 'ship', address: {}, shipping: 'customer_label' }, 2610, { shipAddress: 'optional' });
    expect(delivery).toEqual({ value: { method: 'ship', address: null, shipping: 'customer_label', shippingFee: 0 } });
    const invoice = normalizeRemoteSaleInput({ items: [chain], customer, pay: { zelle: true }, delivery: { method: 'ship', address: {}, shipping: 'customer_label' } });
    expect('value' in invoice && invoice.value).toMatchObject({ shippingFee: 0, tax: 87.6, total: 1547.6 });
  });

  it('the order page says the label comes from the customer, with no postage to buy', () => {
    const service = describeShippingService({ shipping_method: 'shipping', shipping_fee: 0, subtotal: 2610, payment_method: 'invoice', customer_sends_label: true });
    expect(service).toEqual({ kind: 'customer_label', label: 'Customer sends the label', detail: CUSTOMER_LABEL_TEXT.en.orderDetail });
    // Without the mark a $0 remote shipment reads as before.
    expect(describeShippingService({ shipping_method: 'shipping', shipping_fee: 0, subtotal: 2610, payment_method: 'invoice' }).kind).toBe('unknown');
  });
});

describe('the invoice email', () => {
  const order = {
    id: 'o1', order_number: 'NEJ-20261211-K7Q2M', customer_name: 'Margaret Collins', customer_email: 'm@example.com',
    subtotal: 2610, tax: 156.6, shipping_fee: 0, discount: 0, total: 2766.6,
    payment_status: 'unpaid', fulfillment_status: 'pending', order_status: 'open', shipping_method: 'shipping', shipping_address: null,
    customer_sends_label: true,
    order_items: [{ id: 'i1', title_snapshot: '14K rope chain', price_snapshot: 1460, quantity: 1, image_snapshot: null }],
  } as unknown as InvoiceEmailOrder;
  const wire = remoteWireBlock(composeWireInstructions(details), 2766.6, 'NEJ-20261211-K7Q2M');
  const base = { payLabel: 'Pay $2,766.60 securely', payHint: 'hint', taxHint: null, otherWays: ['Zelle to (239) 304-6229 — put NEJ-20261211-K7Q2M in the memo.'], message: null };

  it('prints the wire block under the Pay button, and the label box', () => {
    const content = buildInvoiceEmailContent(order, null, { payment: { ...base, payUrl: 'https://naplesestatejewelry.com/pay/tok', wire, viewUrl: null, viewLabel: null } });
    expect(content.html).toContain('Pay by wire transfer');
    expect(content.html).toContain('Routing (ABA)');
    expect(content.html).toContain('021000021');
    expect(content.html).toContain('NEJ-20261211-K7Q2M</td>');
    expect(content.html).toContain('once it is sent');
    expect(content.html).not.toContain('View this invoice online');
    expect(content.html).toContain(`Shipping method: ${CUSTOMER_LABEL_TEXT.en.email}`);
    expect(content.text).toContain('PAY BY WIRE TRANSFER');
    expect(content.text).toContain('Account number: 0000000000');
    expect(content.text).toContain('Amount: $2,766.60');
    expect(content.text).toContain('Reference: NEJ-20261211-K7Q2M');
  });

  it('wire alone: no Pay button, a quiet link to see the invoice online (owner decision 1)', () => {
    const content = buildInvoiceEmailContent(order, null, { payment: { ...base, payUrl: null, wire, viewUrl: 'https://naplesestatejewelry.com/pay/tok', viewLabel: 'View this invoice online' } });
    expect(content.html).not.toContain('Pay $2,766.60 securely');
    expect(content.html).toContain('>View this invoice online</a>');
    expect(content.text).toContain('View this invoice online: https://naplesestatejewelry.com/pay/tok');
  });

  it('the paid receipt names the wire date and memo, and drops the wire block', () => {
    const paid = buildInvoiceEmailContent(
      { ...order, payment_status: 'paid', payment_method: 'remote_wire', wire_receipt: { received_on: '2026-12-11', memo: 'FH-2291' } } as unknown as InvoiceEmailOrder,
      null,
      { payment: { ...base, payUrl: null, wire, viewUrl: null, viewLabel: null } },
    );
    expect(paid.html).toContain('Paid in full by wire transfer on Dec 11, 2026 · ref FH-2291');
    expect(paid.html).not.toContain('Pay by wire transfer');
    const es = buildInvoiceEmailContent(
      { ...order, payment_status: 'paid', payment_method: 'remote_wire', wire_receipt: { received_on: '2026-12-11', memo: null } } as unknown as InvoiceEmailOrder,
      null,
      { language: 'es' },
    );
    expect(es.html).toContain('Pagado en su totalidad por transferencia bancaria el 11 de diciembre de 2026.');
    expect(es.html).toContain(CUSTOMER_LABEL_TEXT.es.email.split(':')[0]);
  });

  it('every other invoice and receipt is unchanged', () => {
    const plain = buildInvoiceEmailContent({ ...order, customer_sends_label: false } as InvoiceEmailOrder, null, { payment: { ...base, payUrl: 'https://x/pay/t' } });
    expect(plain.html).not.toContain('wire');
    expect(plain.html).not.toContain('prepaid label');
  });
});

describe('source guards', () => {
  it('one dated SQL file adds the three columns; the explicit column lists never name them', () => {
    const sql = read('..', 'supabase', 'remote-sales-wire-2026-12.sql');
    expect(sql).toMatch(/alter table public\.remote_sale_invoices\s+add column if not exists pay_wire boolean not null default false/);
    expect(sql).toMatch(/add column if not exists wire_instructions text/);
    expect(sql).toMatch(/alter table public\.orders\s+add column if not exists customer_sends_label boolean not null default false/);
    expect(sql).toMatch(/alter table public\.shop_settings\s+add column if not exists wire_instructions jsonb/);
    const server = read('src', 'lib', 'remote-sale-server.ts');
    expect(server).toMatch(/export const REMOTE_INVOICE_COLUMNS =\n\s+'[^']*';/);
    expect(/export const REMOTE_INVOICE_COLUMNS =\n\s+'([^']*)'/.exec(server)?.[1]).not.toContain('pay_wire');
    expect(/export const REMOTE_ORDER_COLUMNS =\n\s+'([^']*)'/.exec(server)?.[1]).not.toContain('customer_sends_label');
    expect(read('src', 'lib', 'order-invoice-mailer.ts')).not.toMatch(/'customer_sends_label'/);
    expect(read('src', 'app', '[locale]', 'admin', 'orders', '[id]', 'page.tsx')).not.toMatch(/ORDER_DETAIL_COLUMNS = \[[^\]]*customer_sends_label/);
  });

  it('both sale routes refuse the new choices before the SQL, and mark the order after', () => {
    for (const route of ['remote-sales', 'in-store-sales']) {
      const src = read('src', 'app', 'api', 'admin', route, 'route.ts');
      expect(src).toContain('customerLabelNotReadyError(service, sale.delivery)');
      expect(src).toContain("delivery.shipping === 'customer_label') await markCustomerSendsLabel(service, orderId)");
    }
    const remote = read('src', 'app', 'api', 'admin', 'remote-sales', 'route.ts');
    expect(remote).toContain('sale.pay.wire && !(await wireInvoiceColumnsReady(service))');
    expect(remote).toContain("...(sale.pay.wire ? { pay_wire: true, wire_instructions: sale.wireInstructions } : {})");
  });

  it('the wire-only pay page opens, but its PayPal order route still refuses', () => {
    expect(read('src', 'app', '[locale]', 'pay', '[token]', 'page.tsx')).toContain('invoiceHasPage(found.invoice)');
    expect(read('src', 'app', 'api', 'pay', '[token]', 'create-order', 'route.ts')).toContain('!found.invoice.pay_online');
    expect(existsSync(join(ROOT, 'src', 'components', 'admin', 'AdminWireDetailsPanel.tsx'))).toBe(true);
    expect(read('src', 'components', 'admin', 'AdminSettingsPanel.tsx')).toContain('<AdminWireDetailsPanel />');
  });
});
