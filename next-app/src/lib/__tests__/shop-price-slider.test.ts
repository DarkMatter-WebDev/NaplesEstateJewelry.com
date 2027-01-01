import { describe, expect, it } from 'vitest';
import { priceFromSliderMax, priceRangeLabel, priceSliderTop } from '@/lib/shop-price-slider';

const shop = { floor: 50, ceiling: 24000 };
const cheap = { floor: 50, ceiling: 1900 };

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
