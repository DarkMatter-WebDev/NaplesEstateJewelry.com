import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('cart and wishlist panels', () => {
  it.each(['cart/CartDrawer.tsx', 'wishlist/WishlistDrawer.tsx'])('%s casts its shadow only while open (closed, it greyed the right edge of every page)', (file) => {
    const source = readFileSync(join(process.cwd(), 'src', 'components', file), 'utf8');
    expect(source).toContain("${drawerOpen ? 'shadow-2xl' : 'shadow-none'}");
    expect(source.match(/shadow-2xl/g)).toHaveLength(1);
  });
});
