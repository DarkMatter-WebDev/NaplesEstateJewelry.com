import { describe, expect, it } from 'vitest';
import { EBAY_EXCLUDED_PRODUCT_IDS, isKeptOffEbay } from '../guards';

const rolex = { id: [...EBAY_EXCLUDED_PRODUCT_IDS][0], confirm_availability: false };

describe('isKeptOffEbay', () => {
  it('is true for the pieces held back and for "Confirm availability first"', () => {
    expect(isKeptOffEbay(rolex, { ebay_listing_id: null })).toBe(true);
    expect(isKeptOffEbay({ id: 'necklace', confirm_availability: true }, { ebay_listing_id: null })).toBe(true);
  });
  it('is never true while a listing exists on eBay', () => {
    expect(isKeptOffEbay(rolex, { ebay_listing_id: '123' })).toBe(false);
    expect(isKeptOffEbay({ id: 'necklace', confirm_availability: true }, { ebay_listing_id: '123' })).toBe(false);
  });
  it('leaves every other piece, and an unloaded list, alone', () => {
    expect(isKeptOffEbay({ id: 'ring', confirm_availability: false }, { ebay_listing_id: null })).toBe(false);
    expect(isKeptOffEbay(rolex, undefined)).toBe(false);
  });
});
