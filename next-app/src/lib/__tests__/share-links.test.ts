import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contactKind } from '@/lib/contact-box';
import { shareHref } from '@/lib/share-links';

const read = (...parts: string[]) => readFileSync(join(process.cwd(), 'src', ...parts), 'utf8');
const piece = {
  url: 'https://naplesestatejewelry.com/es/shop/anillo-12',
  title: 'Tiffany & Co. 18K "Anillo" 5% ñ #1',
  photo: 'https://img.example.com/a b.webp?x=1&y=2',
};

describe('share links', () => {
  it('carry the page address and the name whole, whatever signs they hold', () => {
    expect(new URL(shareHref('facebook', piece)).searchParams.get('u')).toBe(piece.url);
    const pin = new URL(shareHref('pinterest', piece)).searchParams;
    expect([pin.get('url'), pin.get('media'), pin.get('description')]).toEqual([piece.url, piece.photo, piece.title]);
    expect(new URL(shareHref('whatsapp', piece)).searchParams.get('text')).toBe(`${piece.title}\n${piece.url}`);
    const mail = new URL(shareHref('email', piece)).searchParams;
    expect([mail.get('subject'), mail.get('body')]).toEqual([piece.title, `${piece.title}\r\n${piece.url}`]);
  });
  it('leave the photo out when a piece has none', () => {
    expect(shareHref('pinterest', { url: piece.url, title: piece.title })).not.toContain('media=');
  });
  it('never open the shop’s own "Email us" box', () => {
    expect(contactKind(shareHref('email', piece))).toBeNull();
  });
});

describe('share box: wiring', () => {
  it('is for computers only; phones keep their own share menu', () => {
    const link = read('components', 'shop', 'ShareLink.tsx');
    expect(link).toContain('window.matchMedia(COMPUTER_QUERY).matches && !isPhoneOrTablet(');
    expect(link).toContain('navigator.share({ title, url })');
    expect(link).not.toMatch(/^import ShareBox/m);
  });
  it('has every logo it shows', () => {
    const logos = read('components', 'shop', 'ShareBox.tsx').match(/\/assets\/images\/social\/[a-z]+\.webp/g) ?? [];
    expect(logos).toHaveLength(3);
    for (const logo of logos) expect(existsSync(join(process.cwd(), 'public', logo))).toBe(true);
  });
});
