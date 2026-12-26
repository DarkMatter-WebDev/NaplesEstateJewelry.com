import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SHOP_LIST_CDN_HEADERS, SHOP_LIST_SOURCES } from '@/lib/shop-list-cdn';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const value = (key: string) => SHOP_LIST_CDN_HEADERS.find((header) => header.key === key)?.value;

describe('saved shop gallery copies (2026-12-25 (17))', () => {
  it('every filter combination is its own copy, never a list of names', () => {
    expect(value('Netlify-Vary')).toBe('query');
  });

  it('a sale or an edit clears them: the tag is the one shop-refresh.ts expires', () => {
    expect(read('src/lib/shop-refresh.ts')).toContain(`const SHOP_LIST_TAG = '${value('Netlify-Cache-Tag')}';`);
  });

  it('only the gallery: never an item page, the cart or the account', () => {
    expect(SHOP_LIST_SOURCES).toEqual(['/shop', '/:locale(en|es)/shop']);
    expect(read('next.config.ts')).toContain('SHOP_LIST_SOURCES.map');
  });

  it('the gallery reads nothing about the visitor, and never saves a failed read', () => {
    const page = read('src/app/[locale]/shop/(list)/shop-page-renderer.tsx');
    expect(page).not.toMatch(/next\/headers|supabase\/server|auth-claims/);
    expect(page).toContain('if (errorMessage) throw new Error(errorMessage);');
  });
});

describe('a server that wakes up (2026-12-25 (18))', () => {
  it('does not load every page before its first answer', () => {
    expect(read('next.config.ts')).toMatch(/^\s*preloadEntriesOnStart: false,/m);
  });
});

describe('ready-made pages survive a deploy (2026-12-25 (19))', () => {
  it('Next keeps a saved page longer than the age Netlify stamps on it', async () => {
    const { default: config } = await import('../../../next.config');
    const resolved = config as { expireTime?: number };
    expect(resolved.expireTime).toBeGreaterThan(31_536_000);
    // The stamp itself: if Netlify changes it, this rule can be looked at again.
    expect(read('node_modules/@netlify/plugin-nextjs/dist/build/content/prerendered.js')).toContain('Date.now() - 31536e6');
  });
});
