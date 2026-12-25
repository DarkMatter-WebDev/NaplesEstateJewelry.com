import { describe, expect, it } from 'vitest';
import { pieceProfit } from '@/lib/piece-profit';
import { savedItemPrice, savedPriceDrop } from '@/lib/saved-price';
import { activeShopFilters, withoutShopFilter, type ShopActiveFilterFacts } from '@/lib/shop-active-filters';
import { shopCountRest } from '@/lib/shop-filter-state';
import type { SpotData } from '@/types/product';

const spot = (gold: number) => ({ source: 'api', goldPerTroyOz: gold, silverPerTroyOz: 40, fetchedAt: 1 }) as unknown as SpotData;
const manual = { price_mode: 'manual' as const, purity: 14, weight_grams: 4, pricing_multiplier: null, manual_price_label: '$638', status: 'available' as const };
const linked = { ...manual, price_mode: 'spot-multiplier' as const, pricing_multiplier: 2, manual_price_label: null };

describe('savedPriceDrop', () => {
  it('shows a drop of $10 or more', () => {
    expect(savedPriceDrop({ ...manual, saved_price: 684 }, null)).toBe(46);
    expect(savedPriceDrop({ ...manual, saved_price: 648 }, null)).toBe(10);
  });

  it('says nothing for a small drop, a rise, an old save, no price, or a sold piece', () => {
    expect(savedPriceDrop({ ...manual, saved_price: 647 }, null)).toBeNull();
    expect(savedPriceDrop({ ...manual, saved_price: 600 }, null)).toBeNull();
    expect(savedPriceDrop(manual, null)).toBeNull();
    expect(savedPriceDrop({ ...manual, saved_price: null }, null)).toBeNull();
    expect(savedPriceDrop({ ...manual, manual_price_label: 'Ask for price', saved_price: 684 }, null)).toBeNull();
    expect(savedPriceDrop({ ...manual, status: 'sold', saved_price: 684 }, null)).toBeNull();
  });

  it('follows the metal price', () => {
    const saved = savedItemPrice(linked, spot(3600))!;
    expect(saved).toBeGreaterThan(0);
    expect(savedPriceDrop({ ...linked, saved_price: saved }, spot(3000))).toBe(saved - savedItemPrice(linked, spot(3000))!);
    expect(savedPriceDrop({ ...linked, saved_price: saved }, null)).toBeNull();
  });
});

describe('pieceProfit', () => {
  it('needs a sold piece with a price and a cost', () => {
    expect(pieceProfit({ status: 'sold', sold_price: 605, cost_basis: 340 })).toEqual({ soldFor: 605, profit: 265, marketplace: null });
    expect(pieceProfit({ status: 'sold', sold_price: 605, cost_basis: null })).toBeNull();
    expect(pieceProfit({ status: 'sold', sold_price: null, cost_basis: 340 })).toBeNull();
    expect(pieceProfit({ status: 'available', sold_price: 605, cost_basis: 340 })).toBeNull();
  });

  it('gives a loss and names the marketplace', () => {
    expect(pieceProfit({ status: 'sold', sold_price: 300, cost_basis: 340.5, sold_channel: 'ebay' })).toEqual({ soldFor: 300, profit: -40.5, marketplace: 'eBay' });
  });
});

describe('shop filters as chips', () => {
  const facts: ShopActiveFilterFacts = {
    itemTypeOptions: [{ value: 'brooch', label: 'Brooches', labelEs: 'Broches' }, { value: 'necklace', label: 'Necklaces', labelEs: 'Collares' }],
    lengths: [], widths: [], yearMin: null, yearMax: null, priceMin: null, priceMax: null,
  };
  const labels = (chips: { label: string }[]) => chips.map((chip) => chip.label);

  it('names each filter in both languages', () => {
    const filters = { metal: 'silver', itemType: 'brooch', q: ' pin ', gender: 'Women', brand: 'Taxco' };
    expect(labels(activeShopFilters(filters, { ...facts, priceMax: 50 }, false))).toEqual(['“pin”', 'Brooches', 'Silver', 'Women', 'Taxco', 'Up to $50']);
    expect(labels(activeShopFilters(filters, { ...facts, priceMax: 50 }, true))).toEqual(['«pin»', 'Broches', 'Plata', 'Mujeres', 'Taxco', 'Hasta $50']);
  });

  it('leaves out filters that are not doing anything', () => {
    expect(activeShopFilters({ status: 'available', itemType: 'brooch', chainType: 'box-link' }, facts, false).map((c) => c.key)).toEqual(['itemType']);
    expect(activeShopFilters({ itemGroup: 'everything-else', metal: 'silver', gender: 'Women' }, facts, false).map((c) => c.key)).toEqual(['itemGroup']);
  });

  it('takes off one filter and keeps the rest', () => {
    const source = new URLSearchParams('metal=silver&itemType=necklace&chainType=box-link&length=16&priceMin=10&priceMax=50&page=2');
    expect(withoutShopFilter(source, 'metal').toString()).toBe('itemType=necklace&chainType=box-link&length=16&priceMin=10&priceMax=50');
    expect(withoutShopFilter(source, 'price').toString()).toBe('metal=silver&itemType=necklace&chainType=box-link&length=16');
    expect(withoutShopFilter(source, 'itemType').toString()).toBe('metal=silver&priceMin=10&priceMax=50');
    expect(withoutShopFilter(new URLSearchParams('itemGroup=everything-else&metal=silver&q=cup'), 'itemGroup').toString()).toBe('q=cup');
  });

  it('writes the count line', () => {
    expect(shopCountRest(12, 162, false)).toBe(' of 162 pieces');
    expect(shopCountRest(162, 162, true)).toBe(' piezas');
  });
});
