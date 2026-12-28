import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(join(process.cwd(), 'src', 'app', 'globals.css'), 'utf8').replace(/\r\n/g, '\n');

// 2026-12-27: the item page's action-button padding squeezed the quantity
// + and − icons to zero width, leaving two empty boxes.
describe('quantity + and − stay visible', () => {
  it('no icon can be shrunk by its button', () => {
    expect(/\.app-icon \{[^}]*\}/.exec(css)?.[0]).toMatch(/flex: 0 0 auto;[\s\S]*max-width: none;/);
  });
  it('the action-button padding skips the quantity buttons', () => {
    const padding = css.indexOf('.product-cta-grid :is(button, a) {');
    const reset = css.indexOf('.product-cta-grid .checkout-quantity-button {\n  padding: 0;');
    expect(padding).toBeGreaterThan(-1);
    expect(reset).toBeGreaterThan(padding);
  });
  it('more than one in stock: quantity and Add to Cart fill the first line', () => {
    const page = readFileSync(join(process.cwd(), 'src', 'app', '[locale]', 'shop', '[id]', 'product-page.tsx'), 'utf8');
    expect(page).toContain("!checkFirst && stockQuantity > 1 ? ' product-cta-grid-quantity' : ''");
    expect(css).toMatch(/\.product-cta-grid-quantity > :first-child \{\n    grid-column: 1 \/ -1;/);
  });
});
