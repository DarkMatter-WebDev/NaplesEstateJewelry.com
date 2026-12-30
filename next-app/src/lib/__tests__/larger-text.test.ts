import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BANNER_MAX_CHARS, bannerPhoneFit } from '@/lib/home-banner';

// Guard for the larger customer text (Version 4, owner, 2026-12-27). How to go
// back to Version 2, 3 or the old sizes: project-docs/features/LARGER_TEXT_VERSIONS.md.

const read = (...path: string[]) => readFileSync(join(process.cwd(), 'src', ...path), 'utf8');
const css = read('app', 'larger-text.css');

describe('larger customer text', () => {
  it('loads after globals.css, from one import', () => {
    const layout = read('app', 'layout.tsx');
    expect(layout.indexOf("import './larger-text.css';")).toBeGreaterThan(layout.indexOf("import './globals.css';"));
  });

  it('stays off admin screens and off paper', () => {
    // Printed receipts are fitted to one page; admin keeps its own sizes.
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').trim();
    expect(rules).toMatch(/^@media screen \{\s*html:not\(:has\(\[data-admin-text\]\)\) \{/);
    expect(read('app', '[locale]', 'admin', 'layout.tsx')).toContain('data-admin-text=""');
  });

  it('puts dark words on the gold buttons', () => {
    expect(css).toMatch(/\.gold-button:not\(\.cart-in-gold\),[\s\S]{0,120}?color: #1a1c1c;/);
  });

  it('writes buttons in normal letters, medium weight', () => {
    // Owner, 2026-12-29: options P3 (phones) and C3 (computers).
    const rule = css.match(/\.gold-button,[^{}]*\{[^}]*text-transform: none !important;[^}]*\}/)?.[0] ?? '';
    for (const name of ['.outline-button', '.dark-button', '.nav-cta', '.shop-clear-button', '.shop-list-cart-button', '.hero-cta', '.home-subscriber-join', '.mobile-contact-bar a']) {
      expect(rule).toContain(name);
    }
    expect(rule).toContain('font-weight: 600 !important;');
    // The tiles on /card, /kittcard and /magnet.
    expect(css).toMatch(/\.lift-tile \{[^}]*text-transform: none;/);
    // The shop's two Category buttons match (option A).
    expect(css).toMatch(/\.modern-sidebar-gender-button \{ font-size: 0\.875rem; font-weight: 600; letter-spacing: 0; text-transform: none;/);
  });

  it('keeps the hero sizes adjustable, so short screens keep their compact controls', () => {
    const overlay = read('components', 'home', 'HomeHeroOverlay.tsx');
    for (const token of ['--hero-cta-size', '--hero-cta-min']) {
      expect(css).toContain(`var(${token}, `);
      expect(overlay).toContain(`${token}: `);
    }
  });

  it('leaves room for the phone icon in the item page bottom bar', () => {
    // The wider button padding squeezed the round Call icon to 1px (2026-12-27).
    const pad = css.indexOf('padding-inline: 1.15rem;');
    const icon = css.search(/\.product-sticky-bar-call-icon \{\s*padding-inline: 0;/);
    expect(pad).toBeGreaterThan(-1);
    expect(icon).toBeGreaterThan(pad);
  });

  it('keeps the bottom bar buttons off the price on tablets', () => {
    // Four wide buttons covered "$34,999" at 768-900px, worse in Spanish (2026-12-27).
    expect(css).toMatch(/min-width: 48rem\) and \(max-width: 63\.99rem\) \{\s*\.product-sticky-bar-actions :is\(\.outline-button, \.gold-button\) \{[^}]*padding-inline: 0\.7rem;/);
  });

  it('keeps the "more below" arrow off the magnet page tiles', () => {
    expect(read('components', 'magnet', 'MagnetLanding.tsx')).toMatch(/data-long-label=\{[^}]+\} data-cue-avoid="box"/);
    expect(read('components', 'card', 'CardJoinListButton.tsx')).toContain('data-cue-avoid="box"');
  });
});

describe('homepage banner size on phones', () => {
  it('is full size up to 47 characters and shrinks with longer wording', () => {
    expect(bannerPhoneFit(['Holiday special', 'Free evaluation'])).toBe(3.2);
    const english = bannerPhoneFit(['Holiday special', 'Schedule a free evaluation today']);
    const spanish = bannerPhoneFit(['Especial!', 'Programe su evaluación gratuita hoy mismo.']);
    expect(spanish).toBeLessThan(english);
  });

  it('keeps the longest wording the admin panel allows inside the screen', () => {
    // 0.62em per character is the measured average, gaps and arrow included.
    const vw = bannerPhoneFit(['x'.repeat(BANNER_MAX_CHARS)]);
    expect(vw * 0.62 * BANNER_MAX_CHARS).toBeLessThanOrEqual(94);
  });

  it('never divides by zero', () => {
    expect(bannerPhoneFit([])).toBe(3.2);
  });
});
