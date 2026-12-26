import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { matchShopSearch } from '@/lib/shop-filter-state';
import { correctShopSearch } from '@/lib/shop-search-spelling';

// Owner, 2026-12-26: "does our custom search field forgive spelling mistakes?" It did not.

const texts = [
  'Vintage 14K Gold Necklace collar',
  'Cartier 18K Gold Ring anillo',
  'Diamond Earrings aretes',
  'Sterling Silver Bracelet pulsera 7.5 in',
  'Oval Sapphire Pendant corazón',
  'Leather strap watch NEJ-1034',
];
const fix = (query: string) => correctShopSearch(texts, query);

describe('a misspelled shop search', () => {
  it.each([
    ['neckless', 'necklace'], ['necklce', 'necklace'], ['braclet', 'bracelet'], ['braclets', 'bracelet'],
    ['earings', 'earrings'], ['dimond', 'diamond'], ['saphire', 'sapphire'], ['pendent', 'pendant'],
    ['pulcera', 'pulsera'], ['corazom', 'corazón'], ['gold rign', 'gold ring'], ['14K neckless', '14K necklace'],
  ])('%s -> %s, and it finds the piece', (typed, meant) => {
    expect(fix(typed)).toBe(meant);
    expect(matchShopSearch(texts, typed)).not.toContain(true);
    expect(matchShopSearch(texts, meant)).toContain(true);
  });

  it('leaves a search that already finds something alone, half-typed words too', () => {
    for (const query of ['necklace', 'rings', 'neckl', 'gold ring by cartier', 'corazon', '7.5']) expect(fix(query)).toBeNull();
  });

  it('never guesses at numbers or short words', () => {
    for (const query of ['14j', '15k', '926', 'NEJ-1035', 'rin', 'pin', 'gild']) expect(fix(query)).toBeNull();
  });

  it('a real word with no such piece stays "nothing", never something else', () => {
    for (const query of ['opal', 'scrap', 'platinum', 'gucci', 'coral']) expect(fix(query)).toBeNull();
  });

  it('gives up when any word has no close match', () => {
    expect(fix('neckless zzzzqq')).toBeNull();
    expect(fix('&')).toBeNull();
  });

  it('the shop shows the line only with results, and searches with the corrected words', () => {
    const page = readFileSync(path.resolve(__dirname, '../../app/[locale]/shop/(list)/shop-page-renderer.tsx'), 'utf8');
    expect(page).toContain('matchShopSearch(searchTexts, correctedSearch ?? filters.q)');
    expect(page.indexOf('className="shop-search-corrected"')).toBeGreaterThan(page.indexOf('<ShopNoMatch'));
    expect(page.indexOf('className="shop-search-corrected"')).toBeLessThan(page.indexOf('<ShopProductGrid'));
  });
});
