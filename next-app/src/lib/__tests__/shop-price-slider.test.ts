import { describe, expect, it } from 'vitest';
import { priceFromSliderMax, priceRangeLabel, priceSliderTop } from '@/lib/shop-price-slider';
import { grabRangeHandle, rangeValueAt } from '@/lib/shop-range-slider';

const shop = { floor: 50, ceiling: 24000 };
const cheap = { floor: 50, ceiling: 1900 };

describe('grabbing the slider (2026-12-31 (22))', () => {
  it('near a dot picks it up without moving it; elsewhere the closer dot comes', () => {
    expect(grabRangeHandle(120, 100, 300)).toEqual({ handle: 'min', offset: 20 });
    expect(grabRangeHandle(280, 100, 300)).toEqual({ handle: 'max', offset: -20 });
    expect(grabRangeHandle(150, 100, 300)).toEqual({ handle: 'min', offset: 0 });
    expect(grabRangeHandle(260, 100, 300)).toEqual({ handle: 'max', offset: 0 });
  });

  it('both dots on one spot: the movement decides, so neither can get stuck', () => {
    expect(grabRangeHandle(305, 300, 300).handle).toBeNull();
    expect(grabRangeHandle(150, 300, 300).handle).toBe('min');
  });

  it('a point on the bar is a price in steps of 50, never off the ends', () => {
    const track = { left: 10, width: 200 };
    const range = { floor: 0, top: 5000, step: 50 };
    expect(rangeValueAt(110, track, range)).toBe(2500);
    expect(rangeValueAt(-40, track, range)).toBe(0);
    expect(rangeValueAt(900, track, range)).toBe(5000);
  });
});

describe('shop price slider', () => {
  it('ends at $5,000, or at the top price when nothing costs more', () => {
    expect(priceSliderTop(shop)).toBe(5000);
    expect(priceSliderTop(cheap)).toBe(1900);
    expect(priceSliderTop({ floor: 6000, ceiling: 9000 })).toBe(9000);
  });

  it('the far end keeps the pieces above $5,000', () => {
    expect(priceFromSliderMax(5000, shop)).toBe(24000);
    expect(priceFromSliderMax(4950, shop)).toBe(4950);
    expect(priceFromSliderMax(1900, cheap)).toBe(1900);
  });

  it('says $5,000+ only when there is no top price', () => {
    expect(priceRangeLabel(50, 24000, shop)).toBe('$50 - $5,000+');
    expect(priceRangeLabel(200, 900, shop)).toBe('$200 - $900');
    expect(priceRangeLabel(200, 8000, shop)).toBe('$200 - $8,000');
    expect(priceRangeLabel(6000, 24000, shop)).toBe('$6,000+');
    expect(priceRangeLabel(50, 1900, cheap)).toBe('$50 - $1,900');
  });
});
