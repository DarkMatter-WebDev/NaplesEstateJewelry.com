import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const revalidateTag = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidateTag: (...args: unknown[]) => revalidateTag(...args), unstable_cache: vi.fn() }));

import { perVisitPath } from '@/lib/per-visit-pages';
import { isSavedPriceRefreshTime } from '@/lib/saved-price-refresh';
import { refreshAllPieces, refreshPieces } from '@/lib/shop-refresh';

const SRC = join(process.cwd(), 'src');
const read = (path: string) => readFileSync(join(SRC, path), 'utf8');
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (
  entry.isDirectory() ? (entry.name === '__tests__' ? [] : files(join(dir, entry.name)))
    : /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : []
));
/** Code only: the rules are also written in comments. */
const code = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

describe('pages saved ready-made (2026-12-25 (16))', () => {
  beforeEach(() => revalidateTag.mockClear());

  it.each(['app/[locale]/shop/[id]/page.tsx', 'app/[locale]/contact/page.tsx', 'app/[locale]/free-evaluation/page.tsx'])(
    '%s stays saved: nothing about the visitor is read', (path) => {
      const page = code(read(path));
      expect(page).toContain("export const dynamic = 'force-static';");
      expect(page).not.toMatch(/searchParams|cookies\(|headers\(|supabase\/server|dynamicParams/);
    });

  it('a hidden piece can only be shown on the per-visit page', () => {
    expect(read('app/[locale]/shop/[id]/page.tsx')).toContain('viewer="anyone"');
    const view = code(read('app/[locale]/shop/[id]/product-page.tsx'));
    const checks = view.match(/await viewerMaySeeHiddenProduct\(\)/g) ?? [];
    expect(checks).toHaveLength(2);
    expect(view.match(/viewer === 'personal' && await viewerMaySeeHiddenProduct\(\)/g)).toHaveLength(2);
    expect(read('app/[locale]/shop/[id]/return/page.tsx')).toContain('index: false');
  });

  it('a sold or edited piece: its page and the lists now, the other pages behind the scenes', () => {
    refreshPieces(['a', 'a', null, 'b']);
    expect(revalidateTag.mock.calls).toEqual([
      ['shop-catalog', { expire: 0 }], ['piece:a', { expire: 0 }], ['piece:b', { expire: 0 }], ['piece-neighbours', 'max'],
    ]);
    revalidateTag.mockClear();
    refreshAllPieces();
    expect(revalidateTag.mock.calls).toEqual([['shop-catalog', { expire: 0 }], ['piece-pages', { expire: 0 }]]);
  });

  it('every sale and edit goes through lib/shop-refresh.ts', () => {
    const strays = files(SRC).filter((file) => !file.endsWith('shop-refresh.ts')
      && /revalidateTag\('shop-catalog'|revalidatePath\([`']\/(es\/)?shop\//.test(code(readFileSync(file, 'utf8'))));
    expect(strays).toEqual([]);
  });

  it('only the links that need it go to the per-visit pages', () => {
    const at = (url: string) => { const u = new URL(url, 'https://x.test'); return perVisitPath(u.pathname, u.searchParams); };
    expect(at('/shop/ring-1?returnTo=admin')).toBe('/shop/ring-1/return');
    expect(at('/es/shop/ring-1?returnTo=%2Fes%2Faccount')).toBe('/es/shop/ring-1/return');
    expect(at('/contact?item=Ring')).toBe('/contact/item');
    expect(at('/es/contact?item=Ring')).toBe('/es/contact/item');
    for (const url of ['/shop/ring-1', '/shop/ring-1?utm_source=x', '/shop?returnTo=admin', '/shop/ring-1/return?returnTo=admin', '/contact', '/contact?gclid=1', '/contact/item?item=Ring']) {
      expect(at(url)).toBeNull();
    }
  });

  it('saved prices refresh twice a day, once each time', () => {
    const at = (time: string) => isSavedPriceRefreshTime(new Date(`2026-12-26T${time}Z`));
    expect(at('10:00:05')).toBe(true);
    expect(at('22:14:00')).toBe(true);
    expect(at('10:15:00')).toBe(false);
    expect(at('12:00:00')).toBe(false);
  });
});
