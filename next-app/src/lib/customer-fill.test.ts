import { describe, expect, it } from 'vitest';
import { blankBuyReceiptDraft } from './buy-receipts';
import { clearSaleFill, clearSellerFill, fillSaleCustomer, fillSellerFromReceipt } from './customer-fill';

const maria = () => ({
  ...blankBuyReceiptDraft(),
  sellerFirstName: 'Maria Teresa',
  sellerLastName: 'Lopez',
  sellerPhone: '(239) 555-0142',
  sellerEmail: 'maria@example.com',
  sellerStreet: '4120 Gulf Shore Blvd N',
  sellerCity: 'Naples',
  sellerState: 'FL',
  sellerZip: '34103',
  sellerIdType: 'Driver license',
  sellerIdNumber: 'L120-540-82-311-0',
  sellerIdIssuedBy: 'FL',
  sellerDob: '1958-04-11',
  sellerGender: 'F',
  sellerHeight: '64',
});

describe('fillSellerFromReceipt', () => {
  it('fills the empty boxes and leaves typed ones alone', () => {
    const current = { ...blankBuyReceiptDraft(), sellerPhone: '(239) 555-9999', notes: 'keep me' };
    const { draft, filled } = fillSellerFromReceipt(current, maria(), new Set());
    expect(draft.sellerLastName).toBe('Lopez');
    expect(draft.sellerPhone).toBe('(239) 555-9999');
    expect(draft.notes).toBe('keep me');
    expect(filled.has('sellerLastName')).toBe(true);
    expect(filled.has('sellerPhone')).toBe(false);
    // Blank boxes on the old receipt are not "filled".
    expect(filled.has('sellerEmployer')).toBe(false);
  });

  it('treats the default state and country as empty while the address is untouched', () => {
    const from = { ...maria(), sellerState: 'GA', sellerCountry: 'CA' };
    const { draft } = fillSellerFromReceipt(blankBuyReceiptDraft(), from, new Set());
    expect(draft.sellerState).toBe('GA');
    expect(draft.sellerCountry).toBe('CA');
    const typed = { ...blankBuyReceiptDraft(), sellerCity: 'Naples' };
    expect(fillSellerFromReceipt(typed, from, new Set()).draft.sellerState).toBe('FL');
  });

  it('a second pick replaces only what the first pick filled', () => {
    const first = fillSellerFromReceipt({ ...blankBuyReceiptDraft(), sellerEmail: 'typed@example.com' }, maria(), new Set());
    const daniel = { ...blankBuyReceiptDraft(), sellerFirstName: 'Daniel', sellerLastName: 'Lopez', sellerPhone: '(239) 555-0198' };
    const second = fillSellerFromReceipt(first.draft, daniel, first.filled);
    expect(second.draft.sellerFirstName).toBe('Daniel');
    expect(second.draft.sellerPhone).toBe('(239) 555-0198');
    expect(second.draft.sellerEmail).toBe('typed@example.com');
    // Maria's street came from the pick; Daniel has none: it goes back to empty, not left as hers.
    expect(second.draft.sellerStreet).toBe('');
    expect(second.draft.sellerIdNumber).toBe('');
    expect(second.draft.sellerState).toBe('FL');
    expect([...second.filled].sort()).toEqual(['sellerFirstName', 'sellerLastName', 'sellerPhone']);
  });

  it('Clear blanks only the filled boxes', () => {
    const { draft, filled } = fillSellerFromReceipt({ ...blankBuyReceiptDraft(), sellerEmployer: 'Retired' }, maria(), new Set());
    const cleared = clearSellerFill(draft, filled);
    expect(cleared.sellerLastName).toBe('');
    expect(cleared.sellerState).toBe('FL');
    expect(cleared.sellerEmployer).toBe('Retired');
  });
});

describe('fillSaleCustomer', () => {
  const person = { first: 'Maria', last: 'Lopez', phone: '(239) 555-0142', email: 'maria@example.com' };
  it('fills empty boxes only, and a re-pick swaps what it filled', () => {
    const one = fillSaleCustomer({ firstName: '', lastName: '', phone: '', email: 'typed@example.com' }, person, new Set());
    expect(one.customer).toEqual({ firstName: 'Maria', lastName: 'Lopez', phone: '(239) 555-0142', email: 'typed@example.com' });
    const two = fillSaleCustomer(one.customer, { first: 'Daniel', last: 'Lopez', phone: null, email: null }, one.filled);
    expect(two.customer).toEqual({ firstName: 'Daniel', lastName: 'Lopez', phone: '', email: 'typed@example.com' });
    expect(clearSaleFill(two.customer, two.filled)).toEqual({ firstName: '', lastName: '', phone: '', email: 'typed@example.com' });
  });
});
