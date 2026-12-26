import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { stickyBarFallDistance, stickyBarShouldShow } from '@/lib/product-sticky-bar';

const read = (rel: string) => readFileSync(path.join(__dirname, '..', '..', rel), 'utf8');
const header = { headerBottom: 64 };

describe('product sticky action bar (2026-12-21 (9))', () => {
  it('2026-12-21 (11): comes in once the main button is HALF under the header, and stays to the very bottom', () => {
    expect(stickyBarShouldShow({ ...header, buttonTop: 400, buttonBottom: 444 })).toBe(false); // button on screen
    expect(stickyBarShouldShow({ ...header, buttonTop: 43, buttonBottom: 87 })).toBe(false); // less than half under
    expect(stickyBarShouldShow({ ...header, buttonTop: 42, buttonBottom: 86 })).toBe(true); // half under → starts
    expect(stickyBarShouldShow({ ...header, buttonTop: -5000, buttonBottom: -4956 })).toBe(true); // footer / page end: still shown
  });

  it('P6 (2026-12-21 (10)): the bar starts just under the header, never below its resting place', () => {
    expect(stickyBarFallDistance(64, 800, 60)).toBe(-676); // header bottom 64 → resting top 740
    expect(stickyBarFallDistance(0, 800, 60)).toBe(-740);
    expect(stickyBarFallDistance(900, 800, 60)).toBe(0); // odd geometry never pushes it down
  });

  it('the product page marks the main button grid (never the offer row) and renders the bar after the footer', () => {
    const page = read('app/[locale]/shop/[id]/product-page.tsx');
    expect(page.match(/data-sticky-bar-anchor=""/g)?.length).toBe(2); // for-sale grid + sold pair
    expect(page).toContain('<div className="product-offer-row mt-2">');
    expect(page).toContain('<div className="product-cta-grid product-cta-grid-pair mt-3" data-sticky-bar-anchor="">');
    expect(page).toMatch(/<SiteFooter locale=\{locale\} \/>\s*\{\/\*[\s\S]*?\*\/\}\s*<ProductStickyBar[\s\S]*?isPurchasable=\{isPurchasable\}[\s\S]*?\/>\s*<\/>/);
    // The bar measures that grid's FIRST button and leaves a spacer for the footer's last line.
    const bar = read('components/shop/ProductStickyBar.tsx');
    expect(bar).toContain('const button = (anchor.firstElementChild ?? anchor).getBoundingClientRect();');
    expect(bar).toContain('<div className="product-sticky-bar-spacer" aria-hidden="true" />');
    expect(bar).not.toContain("querySelector('footer')");
  });

  it('the bar reuses the real cart / save / price parts and keeps Call on every bar', () => {
    const bar = read('components/shop/ProductStickyBar.tsx');
    expect(bar).toContain('<CartButton item={cartItem} variant="bar" locale={locale} />');
    expect(bar).toContain('<WishlistButton item={wishlistItem} variant="button" locale={locale} />');
    expect(bar).toContain('<LiveItemPrice {...price} locale={locale} />');
    expect(bar.match(/href="tel:2394048505"/g)?.length).toBe(2);
    expect(bar).toContain('inert={!shown}');
    // 'hidden' until it first comes in, so nothing animates on page load; then in / out.
    expect(bar).toContain("setState((prev) => (show ? 'in' : prev === 'hidden' ? 'hidden' : 'out'));");
    expect(bar).toContain('data-state={state}');
    // The fall distance is measured once, as it starts to come in.
    expect(bar).toMatch(/if \(show && !wasShown\.current && bar\) \{\s*bar\.style\.setProperty\('--sticky-bar-fall'/);
    // The bar variant never shows the quantity stepper; it shares the detail look (S2 green / gold).
    const cart = read('components/shop/CartButton.tsx');
    expect(cart).toContain("{variant === 'detail' && !inCart && canPurchase && stockCap > 1 && (");
    expect(cart).toContain("if (variant === 'detail' || variant === 'bar') {");
  });

  it('styles: off-screen until shown, falls in from the top (P6), sinks away down, no motion for reduce motion, never printed', () => {
    const css = read('app/globals.css');
    expect(css).toMatch(/\.product-sticky-bar \{[\s\S]*?position: fixed;[\s\S]*?padding-bottom: env\(safe-area-inset-bottom\);[\s\S]*?transform: translateY\(110%\);/);
    expect(css).toMatch(/\.product-sticky-bar\[data-state="in"\] \{[\s\S]*?product-sticky-bar-fall 1s cubic-bezier\(0\.3, 0\.25, 0\.3, 1\) both,\s*product-sticky-bar-fade 0\.25s linear both;/);
    expect(css).toMatch(/@keyframes product-sticky-bar-fall \{\s*from \{ transform: translateY\(var\(--sticky-bar-fall, -50vh\)\); \}/);
    // Leaving never flies back up: it sinks off the bottom edge.
    expect(css).toMatch(/\.product-sticky-bar\[data-state="out"\] \{\s*animation: product-sticky-bar-sink 0\.65s/);
    expect(css).toMatch(/@keyframes product-sticky-bar-sink \{[\s\S]*?to \{ transform: translateY\(110%\); visibility: hidden; \}/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.product-sticky-bar\[data-state\] \{\s*animation: none;/);
    expect(css).toMatch(/@media print \{\s*\.product-sticky-bar \{\s*display: none !important;/);
    // Spacer after the footer = the bar's height (phone 59px, 768px+ 71px) + the home bar.
    expect(css).toMatch(/\.product-sticky-bar-spacer \{\s*height: calc\(3\.6rem \+ 1px \+ env\(safe-area-inset-bottom\)\);/);
    expect(css).toMatch(/\.product-sticky-bar-spacer \{\s*height: calc\(4\.4rem \+ 1px \+ env\(safe-area-inset-bottom\)\);/);
  });
});
