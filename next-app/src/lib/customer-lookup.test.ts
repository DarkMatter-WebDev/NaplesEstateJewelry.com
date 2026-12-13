import { describe, expect, it } from 'vitest';
import { filterPeople, listName, lookupTerms, mergePeople, phoneKey, splitName, type LookupOrder, type LookupReceipt } from './customer-lookup';

const receipt = (over: Partial<LookupReceipt>): LookupReceipt => ({
  id: 'r1',
  receipt_number: 'BUY-00142',
  seller_name: 'Maria Teresa Lopez',
  seller_first_name: 'Maria Teresa',
  seller_last_name: 'Lopez',
  seller_phone: '(239) 555-0142',
  seller_email: 'maria@example.com',
  seller_id_photo_path: 'receipts/r1/a.webp',
  seller_thumbprint_path: null,
  created_at: '2026-03-03T15:00:00Z',
  ...over,
});

const order = (over: Partial<LookupOrder>): LookupOrder => ({
  id: 'o1',
  order_number: 'NEJ-20261112-Q4R7T',
  customer_name: 'Maria Lopez',
  customer_email: 'MARIA@example.com',
  customer_phone: '239-555-0142',
  payment_method: 'in_store_zettle',
  created_at: '2026-11-12T17:00:00Z',
  ...over,
});

describe('mergePeople', () => {
  it('joins a receipt and an order by phone, newest visit first, and keeps the newest spelling', () => {
    const people = mergePeople([receipt({})], [order({})]);
    expect(people).toHaveLength(1);
    const [p] = people;
    expect(p.first).toBe('Maria');
    expect(p.last).toBe('Lopez');
    expect(p.visits.map((v) => v.kind)).toEqual(['bought', 'sold']);
    expect(p.lastReceipt?.receiptNumber).toBe('BUY-00142');
    expect(p.lastReceipt?.hasIdPhoto).toBe(true);
    expect(p.lastAt).toBe('2026-11-12T17:00:00Z');
  });

  it('joins by email when one record has no phone, and never blanks a value', () => {
    const people = mergePeople([receipt({ seller_phone: null })], [order({ customer_phone: '(239) 555-0142' })]);
    expect(people).toHaveLength(1);
    expect(people[0].phone).toBe('(239) 555-0142');
    expect(people[0].email).toBe('MARIA@example.com');
  });

  it('joins by full name as a last resort, and keeps different people apart', () => {
    const people = mergePeople(
      [receipt({ seller_phone: null, seller_email: null }), receipt({ id: 'r2', receipt_number: 'BUY-00150', seller_first_name: 'Daniel', seller_last_name: 'Lopez', seller_name: 'Daniel Lopez', seller_phone: '(239) 555-0198', seller_email: null })],
      [order({ customer_phone: null, customer_email: null, customer_name: 'Maria Teresa Lopez' })],
    );
    expect(people).toHaveLength(2);
    expect(people.find((p) => p.first === 'Maria Teresa')?.visits).toHaveLength(2);
  });

  it('marks website orders and leaves a buyer-only person without a receipt to fill from', () => {
    const [p] = mergePeople([], [order({ payment_method: 'paypal' })]);
    expect(p.lastReceipt).toBeNull();
    expect(p.visits[0]).toMatchObject({ kind: 'bought', web: true });
  });

  it('splits an older receipt that has only seller_name', () => {
    const [p] = mergePeople([receipt({ seller_first_name: null, seller_last_name: null, seller_name: 'Ana Lopez-Reyes' })], []);
    expect(p.first).toBe('Ana');
    expect(p.last).toBe('Lopez-Reyes');
  });
});

describe('filterPeople / lookupTerms', () => {
  const people = mergePeople([receipt({}), receipt({ id: 'r2', receipt_number: 'BUY-00150', seller_first_name: 'Daniel', seller_last_name: 'Lopez', seller_name: 'Daniel Lopez', seller_phone: '(239) 555-0198', seller_email: null })], []);

  it('matches every word against first + last name', () => {
    expect(filterPeople(people, 'lop').map((p) => p.first)).toEqual(['Maria Teresa', 'Daniel']);
    expect(filterPeople(people, 'dan lop').map((p) => p.first)).toEqual(['Daniel']);
    expect(filterPeople(people, 'teresa').map((p) => p.first)).toEqual(['Maria Teresa']);
  });

  it('treats digits as a phone being typed', () => {
    expect(lookupTerms('239 555-01')).toEqual({ words: [], digits: '23955501' });
    expect(filterPeople(people, '0198').map((p) => p.first)).toEqual(['Daniel']);
    expect(filterPeople(people, '(239) 555').map((p) => p.first)).toEqual(['Maria Teresa', 'Daniel']);
  });
});

describe('helpers', () => {
  it('phoneKey normalizes to digits and refuses junk', () => {
    expect(phoneKey('+1 (239) 555-0142')).toBe('2395550142');
    expect(phoneKey('abc')).toBeNull();
    expect(phoneKey('')).toBeNull();
  });
  it('splitName puts everything but the last word in first', () => {
    expect(splitName('Maria Teresa Lopez')).toEqual({ first: 'Maria Teresa', last: 'Lopez' });
    expect(splitName('Cher')).toEqual({ first: 'Cher', last: '' });
  });
  it('listName is "Last, First"', () => {
    expect(listName({ first: 'Maria', last: 'Lopez' })).toBe('Lopez, Maria');
    expect(listName({ first: '', last: '' })).toBe('No name');
  });
});
