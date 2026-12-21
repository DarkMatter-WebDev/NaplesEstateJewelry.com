import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Owner, 2026-12-20 (heart mockup 1): saved heart = red, the shopper's own save
// pops it, reduce motion = red only, Save button skips the pulse ring on save.
const root = path.resolve(__dirname, '../..');
const css = readFileSync(path.join(root, 'app/globals.css'), 'utf8').replace(/\r\n/g, '\n');
const button = readFileSync(path.join(root, 'components/shop/WishlistButton.tsx'), 'utf8');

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
    expect(button).toContain('if (!saved) setPop((n) => n + 1);');
    expect(button).toContain("data-no-pulse={saved ? undefined : ''}");
  });
});
