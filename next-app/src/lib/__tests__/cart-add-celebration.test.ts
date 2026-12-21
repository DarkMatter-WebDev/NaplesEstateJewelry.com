import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Owner, 2026-12-20 (cart mockup 1, option A + C): the tapped Add to Cart
// button's cart backflips, then the header cart flips and the badge pops with
// the new number when it lands. Shopper's own adds only; reduce motion = still.
const root = path.resolve(__dirname, '../..');
const read = (p: string) => readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');
const css = read('app/globals.css');
const button = read('components/shop/CartButton.tsx');
const header = read('components/layout/SiteHeader.tsx');
const context = read('context/CartContext.tsx');

describe('Add to Cart celebration', () => {
  it('flips the button icon only on the shopper\'s own add, never on load', () => {
    expect(button).toContain('const [flip, setFlip] = useState(0);');
    expect(button).toContain('      add(item, variant === \'detail\' ? detailQty : 1);\n      setFlip((n) => n + 1);\n      celebrateAdd();');
    // every variant's cart icon (detail, list, icon, card) is wrapped
    expect(button.match(/<span key=\{flip\} className="cart-flip-icon" data-flip=\{flip > 0 \? '' : undefined\}/g)).toHaveLength(4);
    expect(css).toContain('[aria-pressed="true"] > .cart-flip-icon[data-flip] {\n  animation: cart-icon-backflip 800ms');
  });

  it('keeps programmatic adds quiet: only CartButton celebrates', () => {
    expect(context).toContain('celebration: { id: number; from: number } | null;');
    expect(read('components/checkout/MetaCheckoutHandoff.tsx')).not.toContain('celebrateAdd');
  });

  it('flips the header cart after the button and swaps the badge number on landing', () => {
    expect(header).toContain('key={`icon-${celebration?.id ?? 0}`} className="cart-flip-icon cart-flip-icon--header"');
    expect(header).toContain('key={`badge-${celebration?.id ?? 0}`}');
    expect(css).toContain('.cart-flip-icon--header[data-flip] {\n  animation: cart-header-backflip 800ms linear 260ms both;');
    expect(css).toContain('animation: cart-badge-out 1ms linear 780ms both;');
    expect(css).toContain('animation: cart-badge-in 1ms linear 780ms both;');
  });

  it('turns all of it off under reduce motion, showing the new number at once', () => {
    const block = css.slice(css.indexOf('@keyframes cart-badge-in'));
    expect(block).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^}]*\.cart-flip-icon\[data-flip\][^}]*\.cart-flip-icon--header\[data-flip\][^}]*\.cart-badge-new \{\s*animation: none;\s*\}\s*\.cart-badge-old \{\s*display: none;/);
  });
});

describe('Cart button colours (owner, 2026-12-20: green Add, gold In the cart, cards = product page)', () => {
  it('gives the shop card and the product page the same before/after pair', () => {
    expect(button).toContain("${inCart ? ' cart-in-gold' : canPurchase ? ' cart-add-green' : ''}");
    expect(button).toContain("className={inCart ? 'gold-button detail-cart-button cart-in-gold flex items-center gap-2'");
    // list row and the small round button use the same pair (owner, 2026-12-20: 'Match both')
    expect(button).toContain("shop-list-cart-button flex items-center justify-center gap-1.5${inCart ? ' cart-in-gold' : canPurchase ? ' cart-add-green' : ''}");
    expect(button).toContain("rounded-full transition-colors${inCart ? ' cart-in-gold' : canPurchase ? ' cart-add-green' : ''}");
    expect(button).not.toContain("'linear-gradient(135deg, #d9ad2f, #b98c09)' : 'rgba(255, 252, 246, 0.92)'");
  });

  // Owner, 2026-12-21 (soft cart buttons mockup 1, "Build S2"): outline +
  // light fill + dark words instead of solid green / solid gold.
  it('uses the soft S2 pair: coloured outline, light fill, dark words', () => {
    expect(css).toMatch(/\.cart-add-green \{[^}]*background: #e3f2ea !important;[^}]*border: 1\.5px solid #0f5f46 !important;[^}]*color: #0b4f3b !important;/);
    expect(css).toMatch(/\.cart-in-gold \{[^}]*background: #f8ecc4 !important;[^}]*border: 1\.5px solid #b5890c !important;[^}]*color: #4d3d00 !important;/);
    expect(css).toMatch(/\.detail-cart-button \{[^}]*background: #e3f2ea;[^}]*color: #0b4f3b;/);
    // hover = one step deeper fill, never back to the solid colours
    expect(css).toMatch(/\.cart-add-green:hover \{[^}]*background: #cfe8da !important;/);
    expect(css).toMatch(/\.cart-in-gold:hover \{[^}]*background: #f2df9f !important;/);
    expect(css).not.toContain('background: #0f5f46 !important;');
    expect(css).not.toContain('linear-gradient(135deg, #e2bd48, #c99a17) !important');
  });
});
