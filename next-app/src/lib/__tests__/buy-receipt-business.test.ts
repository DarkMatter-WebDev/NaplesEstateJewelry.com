import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hasSellerIdDetails, isExemptBusiness, sellerPersonName } from '../buy-receipt-business';
import { normalizeBuyReceiptDraftSave, sanitizeBuyReceiptDraft } from '../buy-receipt-drafts';
import { buildBuyReceiptEmail } from '../buy-receipt-email';
import { applyIdReadToDraft, type IdReadFields } from '../buy-receipt-id-read';
import { blankBuyReceiptDraft, buyReceiptContentColumns, draftFromReceipt, normalizeBuyReceiptInput, sampleBuyReceipt, type BuyReceiptDraft, type BuyReceiptRow } from '../buy-receipts';
import { clearSellerFill, fillSellerFromReceipt } from '../customer-fill';
import { filterPeople, listName, mergePeople, type LookupReceipt } from '../customer-lookup';
import { finderPawnApplies } from '../finderpawn';

/** Buying from a business (owner, mockup 2, 2026-12-31). */

const draft = (patch: Partial<BuyReceiptDraft> = {}): BuyReceiptDraft => ({
  ...blankBuyReceiptDraft(),
  sellerBusinessKind: 'dealer',
  sellerBusinessName: '  Gulf  Coins LLC ',
  sellerBusinessNumber: ' AB-1234 ',
  sellerFirstName: 'Jane',
  sellerLastName: 'Smith',
  items: [{ ...blankBuyReceiptDraft().items[0], description: '14K chain', amount: '500' }],
  payments: [{ method: 'cash', reference: '', amount: '' }],
  ...patch,
});
const saved = (patch: Partial<BuyReceiptDraft> = {}) => {
  const result = normalizeBuyReceiptInput(draft(patch));
  if ('error' in result) throw new Error(result.error);
  return result.value;
};
const failed = (patch: Partial<BuyReceiptDraft>) => {
  const result = normalizeBuyReceiptInput(draft(patch));
  return 'error' in result ? result.error : null;
};
const row = (patch: Partial<BuyReceiptDraft> = {}): BuyReceiptRow => ({ ...sampleBuyReceipt('2026-12-31T18:00:03Z'), ...buyReceiptContentColumns(saved(patch)) });
const src = (path: string) => readFileSync(join(__dirname, '..', '..', path), 'utf8');

describe('saving', () => {
  it('puts the business in the name line and keeps the contact', () => {
    expect(buyReceiptContentColumns(saved())).toMatchObject({
      seller_name: 'Gulf Coins LLC',
      seller_business_name: 'Gulf Coins LLC',
      seller_business_kind: 'dealer',
      seller_business_number: 'AB-1234',
      seller_first_name: 'Jane',
      seller_last_name: 'Smith',
    });
  });
  it('asks for the business name, its kind and a contact, and never for an ID', () => {
    expect(failed({ sellerBusinessName: ' ' })).toBe('Enter the business name.');
    expect(failed({ sellerBusinessKind: 'choose' })).toBe('Choose the kind of business.');
    expect(failed({ sellerBusinessKind: 'bank' })).toBe('Pick the kind of business from the list.');
    expect(failed({ sellerFirstName: '' })).toBe("Enter the contact's first and last name.");
    expect(failed({ sellerBusinessKind: 'other' })).toBeNull();
  });
  it('unticked, saves a person whatever is left in the business boxes', () => {
    expect(saved({ sellerBusinessKind: '' })).toMatchObject({ sellerName: 'Jane Smith', sellerBusinessKind: null, sellerBusinessName: null, sellerBusinessNumber: null });
  });
  it('joins a leftover suite to the street, and keeps ID details that were typed', () => {
    expect(saved({ sellerStreet: '1 Main St', sellerApt: '200', sellerIdNumber: 'D123456' })).toMatchObject({ sellerStreet: '1 Main St, Apt 200', sellerApt: null, sellerIdNumber: 'D123456' });
    expect(hasSellerIdDetails(draft())).toBe(false);
    expect(hasSellerIdDetails(draft({ sellerIdNumber: '1' }))).toBe(true);
  });
  it('opens again as it was saved', () => {
    expect(draftFromReceipt(row())).toMatchObject({ sellerBusinessKind: 'dealer', sellerBusinessName: 'Gulf Coins LLC', sellerBusinessNumber: 'AB-1234', sellerFirstName: 'Jane', sellerLastName: 'Smith' });
  });
  it('a draft needs only the business name; an older draft is a person', () => {
    expect(normalizeBuyReceiptDraftSave(draft({ sellerFirstName: '', sellerLastName: '', sellerBusinessKind: 'choose' }))).toMatchObject({ value: { sellerName: 'Gulf Coins LLC' } });
    expect(sanitizeBuyReceiptDraft({ sellerFirstName: 'Al' }).sellerBusinessKind).toBe('');
  });
});

describe("the sheriff's ticket", () => {
  it('is skipped for the exempt kinds only', () => {
    const at = '2026-12-31T18:00:00Z';
    for (const kind of ['dealer', 'auction', 'charity', 'estate'] as const) expect(finderPawnApplies({ created_at: at, seller_business_kind: kind })).toBe(false);
    expect(finderPawnApplies({ created_at: at, seller_business_kind: 'other' })).toBe(true);
    expect(finderPawnApplies({ created_at: at, seller_business_kind: null })).toBe(true);
    expect(isExemptBusiness('choose')).toBe(false);
    expect(src('lib/buy-receipt-log.ts')).toContain("seller_business_kind.is.null,seller_business_kind.eq.other");
  });
});

describe('the emailed copy', () => {
  it('names the business and its contact, never the certificate number', () => {
    const { html, text } = buildBuyReceiptEmail(row());
    for (const part of [html, text]) {
      expect(part).toContain('Gulf Coins LLC');
      expect(part).toContain('Jane Smith');
      expect(part).toContain('selling for the business named above');
      expect(part).not.toContain('AB-1234');
    }
    expect(buildBuyReceiptEmail(row({ sellerLanguage: 'es' })).text).toContain('en nombre de la empresa');
    expect(buildBuyReceiptEmail(row({ sellerBusinessKind: '' })).text).toContain('The seller certifies');
  });
  it('greets the person, not the business', () => {
    expect(sellerPersonName(row())).toBe('Jane Smith');
    expect(sellerPersonName({ seller_name: 'Al Bo', seller_first_name: null, seller_last_name: null, seller_business_name: null })).toBe('Al Bo');
  });
});

describe('Previous customer and the ID reader', () => {
  const receipt: LookupReceipt = { id: 'a', receipt_number: 'BUY-1', seller_name: 'Gulf Coins LLC', seller_business_name: 'Gulf Coins LLC', seller_first_name: 'Jane', seller_last_name: 'Smith', seller_phone: '2395550100', seller_email: null, seller_id_photo_path: null, seller_thumbprint_path: null, created_at: '2026-12-31T18:00:00Z' };
  it('finds a business by its name or its contact', () => {
    const people = mergePeople([receipt], []);
    expect(filterPeople(people, 'gulf')).toHaveLength(1);
    expect(filterPeople(people, 'smith')).toHaveLength(1);
    expect(listName(people[0])).toBe('Gulf Coins LLC (Smith, Jane)');
  });
  it('fills the business form, and Clear puts it back', () => {
    const blank = blankBuyReceiptDraft();
    const result = fillSellerFromReceipt(blank, draft(), new Set());
    expect(result.draft).toMatchObject({ sellerBusinessKind: 'dealer', sellerFirstName: 'Jane' });
    expect(clearSellerFill(result.draft, result.filled).sellerBusinessKind).toBe('');
  });
  it("leaves a private person's ID off a business receipt", () => {
    const ticked = { ...blankBuyReceiptDraft(), sellerBusinessKind: 'choose' };
    const person = { ...blankBuyReceiptDraft(), sellerFirstName: 'Al', sellerLastName: 'Bo', sellerIdNumber: 'D1234567', sellerDob: '1970-01-01' };
    expect(fillSellerFromReceipt(ticked, person, new Set()).draft).toMatchObject({ sellerBusinessKind: 'choose', sellerFirstName: 'Al', sellerIdNumber: '', sellerDob: '' });
  });
  it("never puts the card's home address in the business address", () => {
    const fields = { lastName: 'Bo', street: '9 Home Rd', city: 'Miami', state: 'GA', zip: '33101', apt: '3' } as unknown as IdReadFields;
    expect(applyIdReadToDraft(draft({ sellerLastName: '' }), fields)).toMatchObject({ sellerLastName: 'Bo', sellerStreet: '', sellerApt: '', sellerCity: '', sellerState: 'FL', sellerZip: '' });
  });
});
