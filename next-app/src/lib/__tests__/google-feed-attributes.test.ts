import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { googleFeedAttributes } from '@/lib/google-feed-attributes';

const row = (title: string, product_type: string | null, metal_variant: string | null = 'yellow_gold') =>
  ({ title, product_type, metal_variant, jewelry_type: null, metal_type: null });

describe('googleFeedAttributes', () => {
  it('covers worn pieces, plural or two-word types included', () => {
    for (const type of ['Ring', 'Signet Ring', 'Earrings', 'Cufflinks', 'Brooch', 'Brooches', 'Watches', 'Pocket Watch', 'Necklace']) {
      expect(googleFeedAttributes(row('Item', type)), type).toEqual({ ageGroup: 'adult', gender: 'unisex', color: 'Gold' });
    }
  });

  it('sends nothing for tableware, coins, bullion or an unknown type', () => {
    for (const type of ['Napkin Ring', 'Napkin Rings', 'Salt Cellar', 'Spoon', 'Trinket Box', 'Coin', 'Bullion', 'Silverware', 'Other', '', null]) {
      expect(googleFeedAttributes(row('Item', type)), String(type)).toBeNull();
    }
  });

  it('falls back to jewelry_type when product_type is empty', () => {
    expect(googleFeedAttributes({ title: 'x', product_type: '', jewelry_type: 'Pendant', metal_variant: 'silver' })?.color).toBe('Silver');
  });

  it('takes the color from the metal, and none when it is unknown', () => {
    const color = (variant: string | null, title = 'Ring') => googleFeedAttributes(row(title, 'Ring', variant))?.color;
    expect(color('white_gold')).toBe('White Gold');
    expect(color('rose_gold')).toBe('Rose Gold');
    expect(color('bicolor_gold')).toBe('Gold/White Gold');
    expect(color('bicolor_gold', '14K Yellow & Rose Gold Ring')).toBe('Gold/Rose Gold');
    expect(color('bicolor_gold', '14K White & Rose Gold Ring')).toBe('White Gold/Rose Gold');
    expect(color('tricolor_gold')).toBe('Gold/White Gold/Rose Gold');
    expect(color(null)).toBeNull();
    expect(color('something new')).toBeNull();
  });

  it('calls a pearl strand pearl, not the color of its clasp', () => {
    expect(googleFeedAttributes(row('Vintage 18” Single-Strand 7mm Pearl Necklace With 14K Yellow Gold Filigree Clasp', 'Necklace'))?.color).toBe('Pearl/Gold');
    expect(googleFeedAttributes(row('14K Yellow Gold Ring With Pearl', 'Ring'))?.color).toBe('Gold');
  });

  it('is unisex unless the title names men or women', () => {
    const gender = (title: string) => googleFeedAttributes(row(title, 'Watch'))?.gender;
    expect(gender('Rolex 18K Men’s Watch')).toBe('male');
    expect(gender("Rolex 18K Men's Watch")).toBe('male');
    expect(gender("Ladies' Rolex Watch")).toBe('female');
    expect(gender("Women's Rolex Watch")).toBe('female');
    expect(gender("Men's or Women's Watch")).toBe('unisex');
    expect(gender('Lady Liberty Pendant')).toBe('unisex');
    expect(gender('Mother & Child Heart Pendant')).toBe('unisex');
  });
});

describe('merchant feed wiring', () => {
  const feed = readFileSync(join(process.cwd(), 'src', 'app', 'api', 'merchant-feed', 'route.ts'), 'utf8');

  it('sends the three attributes to Google only', () => {
    expect(feed).toContain("channel === 'google' ? googleFeedAttributes(row) : null");
    expect(feed).toContain('<g:age_group>');
    expect(feed).toContain('<g:gender>');
    expect(feed).toContain('<g:color>');
  });
});
