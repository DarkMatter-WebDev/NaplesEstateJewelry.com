import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Owner, 2026-12-20 (heart mockup 1): saved heart = red, the shopper's own save
// pops it, reduce motion = red only, Save button skips the pulse ring on save.
const root = path.resolve(__dirname, '../..');
const css = readFileSync(path.join(root, 'app/globals.css'), 'utf8').replace(/\r\n/g, '\n');
const button = readFileSync(path.join(root, 'components/shop/WishlistButton.tsx'), 'utf8');
const header = readFileSync(path.join(root, 'components/layout/SiteHeader.tsx'), 'utf8');
const context = readFileSync(path.join(root, 'context/WishlistContext.tsx'), 'utf8');

describe('wishlist heart pop', () => {
  it('colours a saved heart red and pops only a marked save', () => {
    expect(css).toContain('[aria-pressed="true"] > .wishlist-heart {\n  color: #d4344a;');
    expect(css).toContain('[aria-pressed="true"] > .wishlist-heart[data-pop] > svg {\n  animation: wishlist-heart-pop');
  });

  it('turns the pop off under reduce motion', () => {
    const block = css.slice(css.indexOf('@keyframes wishlist-heart-dots'));
    expect(block).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^}]*wishlist-heart\[data-pop\][^{]*\{\s*animation: none;/);
  });

  it('never pops a heart that was already saved on load, and skips the pulse ring on save', () => {
    expect(button).toContain('useState(0)');
    expect(button).toContain("data-pop={pop > 0 ? '' : undefined}");
    expect(button).toMatch(/if \(!saved\) \{\s*setPop\(\(n\) => n \+ 1\);/);
    expect(button).toContain("data-no-pulse={saved ? undefined : ''}");
  });
});

// Owner, 2026-12-21 (header heart mockup 1, option A + picks): header heart red
// while anything is saved, pops on the shopper's own save (card or product
// Save button), gold number pops like the cart's; phone menu count red.
describe('header heart pop', () => {
  it('only a save made with the heart button pops the header, never page load', () => {
    expect(context).toContain('const [saveCelebration, setSaveCelebration] = useState<{ id: number; from: number } | null>(null);');
    // From-zero is fixed at the save, so a later removal never replays the number pop.
    expect(header).toContain("data-from-zero={saveCelebration?.from === 0 ? '' : undefined}");
    expect(button).toContain('celebrateSave();');
    expect(button.indexOf('celebrateSave();')).toBeGreaterThan(button.indexOf('if (!saved) {'));
    expect(header).toContain("data-pop={saveCelebration && wishlistCount > 0 ? '' : undefined}");
    expect(header).toContain('key={`heart-${saveCelebration?.id ?? 0}`}');
  });

  it('colours the header heart and the phone menu count red, number stays gold', () => {
    expect(header).toContain("style={{ color: wishlistCount > 0 ? WISHLIST_RED : '#5e5e5d' }}");
    expect(header).toContain("style={{ background: WISHLIST_RED, color: '#fff' }}");
    expect(header).toContain("const WISHLIST_RED = '#d4344a';");
  });

  it('pops the header a beat after the card and turns it off under reduce motion', () => {
    expect(css).toContain('.wishlist-heart--header[data-pop] > svg {\n  animation: wishlist-heart-pop 450ms cubic-bezier(0.3, 0.7, 0.4, 1) 280ms both;');
    expect(css).toContain('.site-header-count-badge[data-heart-pop] {\n  animation: cart-badge-pop');
    const block = css.slice(css.indexOf('.site-header-count-badge[data-heart-pop][data-from-zero]'));
    expect(block).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^}]*\.site-header-count-badge\[data-heart-pop\]\s*\{\s*animation: none;/);
  });
});
