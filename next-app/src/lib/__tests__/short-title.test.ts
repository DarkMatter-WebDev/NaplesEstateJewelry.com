import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { automaticShortTitle, normalizeShortTitle, SHORT_TITLE_FIT, SHORT_TITLE_MAX, shopCardShortTitle } from '@/lib/short-title';

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');

describe('automatic short title', () => {
  it.each([
    ['14K Yellow Gold Semi-Solid Wide Link Bracelet — Ribbed Barrel & Open Rectangular Links', null, 'Wide Link Bracelet'],
    ['Vintage Mikimoto Akoya Pearl 34” Necklace With 18K Yellow Gold Clasp - 8.5mm+ ', 'Mikimoto', 'Akoya Pearl Necklace'],
    ['10K Yellow Gold Mother & Child Heart Pendant With Natural Emeralds & Diamonds', null, 'Mother & Child Heart Pendant'],
    ['14K Yellow Gold Natural Sapphire & Diamond Tennis Bracelet — 3.74 ctw Diamonds', null, 'Tennis Bracelet'],
    ['Vintage Cartier 18K Yellow Gold & Ruby Flower Brooch', 'Cartier', 'Cartier Ruby Flower Brooch'],
    ['Gorham Sterling Silver Handle Carving Knife With Stainless Steel Blade', 'Gorham', 'Gorham Carving Knife'],
    ['Bracelet ', null, 'Bracelet'],
  ])('English: %s', (title, brand, short) => {
    expect(automaticShortTitle(title, 'en', brand)).toBe(short);
  });

  it.each([
    ['Dije de Piña en Oro Amarillo 14K con Diseño de Jaula de Celosía y Piedras de Peridoto', 'Dije de Piña'],
    ['Pulsera Vintage de Oro Amarillo 14K y Diamantes Naturales con Eslabones de Cuatrifolio — 5.31 ctw', 'Pulsera Vintage'],
    ['Dije en Oro Amarillo 14K con Forma de Silla Chippendale y Asiento de Zafiro Sintético Naranja', 'Dije con Forma de Silla'],
  ])('Spanish: %s', (title, short) => {
    expect(automaticShortTitle(title, 'es')).toBe(short);
  });

  it('fits the card and never comes back empty for a real title', () => {
    for (const title of ['14K Gold', 'Sterling Silver — Marked', '18K', 'Pair']) {
      const short = automaticShortTitle(title, 'en');
      expect(short).not.toBe('');
      expect(short.length).toBeLessThanOrEqual(SHORT_TITLE_FIT);
    }
    expect(automaticShortTitle(null, 'en')).toBe('');
  });
});

describe('the Short title box', () => {
  const title = '14K Yellow Gold Diamond Bumble Bee Ring';
  it('saves nothing for an empty box or the automatic wording, so it keeps following the title', () => {
    expect(normalizeShortTitle('', title, 'en')).toBeNull();
    expect(normalizeShortTitle('Diamond Bumble Bee Ring', title, 'en')).toBeNull();
    expect(normalizeShortTitle('  Bee   Ring ', title, 'en')).toBe('Bee Ring');
    expect(normalizeShortTitle('x'.repeat(60), title, 'en')).toHaveLength(SHORT_TITLE_MAX);
  });

  it('the card uses the typed one, each language its own', () => {
    const item = { title, title_es: 'Anillo Abeja con Diamante', brand: null, short_title: 'Bee Ring', short_title_es: null };
    expect(shopCardShortTitle(item, 'en')).toBe('Bee Ring');
    expect(shopCardShortTitle(item, 'es')).toBe('Anillo Abeja');
    expect(shopCardShortTitle({ ...item, title_es: null }, 'es')).toBe('Bee Ring');
  });

  it('before the SQL runs, only the short titles are dropped', () => {
    expect(read('src/components/admin/AdminShell.tsx').match(/\? withoutShortTitleColumns\(payload\)/g)).toHaveLength(2);
    expect(read('src/app/[locale]/shop/(list)/shop-page-renderer.tsx')).toContain('buildProductQuery(withoutShortTitles(columns))');
  });
});

describe('the shop card corner', () => {
  it('has no round cart button, and shows the Available chip at every width', () => {
    const card = read('src/components/shop/ProductCard.tsx');
    expect(card).not.toContain('shop-card-cart-icon');
    expect(card).not.toMatch(/shop-card-status-available \{\s*display: none/);
    expect(card).toContain('variant="card"');
  });
});
