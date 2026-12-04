import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { showsContactBar } from '../contact-bar-paths';

// /gold-silver-coins (2026-12-02, owner-approved Mockup 3).
const read = (...parts: string[]) => readFileSync(join(process.cwd(), ...parts), 'utf8');
const page = read('src', 'app', '[locale]', 'gold-silver-coins', 'page.tsx');

describe('/gold-silver-coins', () => {
  it('every coin photo exists and is really WebP (not PNG under a .webp name)', () => {
    const photos = [...page.matchAll(/photo: '([^']+)'/g)].map((m) => m[1]);
    // + Krugerrand, 50 pesos, gold round (2026-12-03); + war nickel, Tuvalu,
    // platinum Maple, Stillwater (owner's photos, 2026-12-04) — no drawn disc left.
    expect(photos.length).toBe(15);
    for (const file of photos) {
      const buf = readFileSync(join(process.cwd(), 'public', 'assets', 'images', 'pages', 'coins', file));
      expect(buf.subarray(0, 4).toString('latin1'), file).toBe('RIFF');
      expect(buf.subarray(8, 12).toString('latin1'), file).toBe('WEBP');
    }
  });

  it('credits the public-domain photo sources in both languages', () => {
    expect(page).toContain('Coin images: United States Mint, Bibliothèque nationale de France and Daderot (public domain).');
    expect(page).toContain('Imágenes de monedas: Casa de Moneda de los Estados Unidos');
  });

  it('the CC BY-SA Krugerrand photo carries its required credit + licence link (EN + ES)', () => {
    expect(page).toContain("photo: 'coin-krugerrand.webp'");
    expect(page).toContain("'Krugerrand photo: Gruener Panda / coininvest.com, '");
    expect(page).toContain("'Foto del Krugerrand: Gruener Panda / coininvest.com, '");
    expect(page).toContain('href="https://creativecommons.org/licenses/by-sa/4.0/"');
  });

  it('says rare dates CAN pay more, never promises collector prices', () => {
    // Visible text only: the file's own comments explain the rule in these words.
    const code = page.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').toLowerCase();
    expect(code).toContain('rare dates can be worth more than their metal');
    expect(code).not.toContain('collector prices');
    expect(code).not.toContain('no minimum');
  });

  it('is in the sitemap and shows the phone contact bar', () => {
    expect(read('src', 'app', 'sitemap.ts')).toContain("path: '/gold-silver-coins'");
    expect(showsContactBar('/gold-silver-coins')).toBe(true);
    expect(showsContactBar('/es/gold-silver-coins')).toBe(true);
  });

  it('shows the showroom (address, hours, Get Directions) after "How Selling Works", before the bars strip (owner, 2026-12-03)', () => {
    const steps = page.indexOf("'How Selling Works'");
    const visit = page.indexOf('<VisitUsPanel locale={locale} showFollow={false} />');
    const bars = page.indexOf("'Have gold or silver bars too?'");
    expect(steps).toBeGreaterThan(-1);
    expect(visit).toBeGreaterThan(steps);
    expect(bars).toBeGreaterThan(visit);
    expect(page.match(/<VisitUsPanel/g)?.length).toBe(1);
  });

  it('coin cards name the sizes we buy (owner, 2026-12-02)', () => {
    expect(page).toContain("bodyEn: '1 oz, ½, ¼ and 1/10 oz.'");
    expect(page).toContain("bodyEn: '1 oz, ½, ¼, 1/10 oz and smaller.'");
    expect(page).toContain("bodyEn: '1 oz, ½, ¼ and 1/10 oz, any year.'");
    expect(page).toContain("'Any size or condition, one coin or a whole collection.'");
  });

  it('/bullion shows "Bars We Buy" between the price ticker and the live charts', () => {
    const bullion = read('src', 'app', '[locale]', 'bullion', 'page.tsx');
    const ticker = bullion.indexOf('<TradingViewTicker />');
    const bars = bullion.indexOf('<BarsWeBuy isEs={isEs} />');
    const charts = bullion.indexOf('id="live-charts"');
    expect(ticker).toBeGreaterThan(-1);
    expect(bars).toBeGreaterThan(ticker);
    expect(charts).toBeGreaterThan(bars);
    const section = read('src', 'components', 'bullion', 'BarsWeBuy.tsx');
    expect(section).toContain("'Bars We Buy'");
    expect(section).toContain("'Barras que Compramos'");
  });

  it('every "Bars We Buy" card shows a real WebP photo of the owner\'s (2026-12-04)', () => {
    const section = read('src', 'components', 'bullion', 'BarsWeBuy.tsx');
    const files = [...section.matchAll(/file: '([^']+)'/g)].map((m) => m[1]);
    expect(files.length).toBe(4);
    for (const file of files) {
      const buf = readFileSync(join(process.cwd(), 'public', 'assets', 'images', 'pages', 'bars', file));
      expect(buf.subarray(0, 4).toString('latin1'), file).toBe('RIFF');
      expect(buf.subarray(8, 12).toString('latin1'), file).toBe('WEBP');
    }
    // the poured bar is the plain Monarch bar, never the iron-cross one (owner, 2026-12-04)
    expect(section).toContain("file: 'bar-silver-poured-monarch.webp'");
  });

  it('/bullion gains only the one link to it (EN + ES)', () => {
    const bullion = read('src', 'app', '[locale]', 'bullion', 'page.tsx');
    expect(bullion.match(/gold-silver-coins/g)?.length).toBe(2);
    expect(bullion).toContain("'Sell Bullion, Coins & Precious Metals'");
  });
});
