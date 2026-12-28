import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { phoneHoursLabel } from '@/lib/business-location';
import { contactKind, contactQrPayload, emailFromHref, isPhoneOrTablet } from '@/lib/contact-box';
import { sellerTextBody, smsHref, TEL_HREF } from '@/lib/contact-links';

const read = (...parts: string[]) => readFileSync(join(process.cwd(), 'src', ...parts), 'utf8');

describe('contact box: which links open it', () => {
  it('takes the shop’s own call, text and email links only', () => {
    expect(contactKind(TEL_HREF)).toBe('call');
    expect(contactKind('tel:+12394048505')).toBe('call');
    expect(contactKind(smsHref(sellerTextBody(false)))).toBe('text');
    expect(contactKind('mailto:info@naplesestatejewelry.com?subject=Sell%20by%20mail')).toBe('email');
    expect(emailFromHref('mailto:info@naplesestatejewelry.com?subject=x')).toBe('info@naplesestatejewelry.com');
    for (const other of ['tel:5550100', 'mailto:buyer@example.com', '/contact', null]) expect(contactKind(other)).toBeNull();
  });
  it('leaves phones and tablets alone, mouse or not', () => {
    expect(isPhoneOrTablet('Mozilla/5.0 (Linux; Android 15; SM-S928U)', 5)).toBe(true);
    expect(isPhoneOrTablet('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
    expect(isPhoneOrTablet('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
    expect(isPhoneOrTablet('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 10)).toBe(false);
  });
});

describe('contact box: what it says', () => {
  it('keeps the opening line of a text link in the QR code', () => {
    expect(contactQrPayload('text', smsHref(sellerTextBody(false)), false)).toBe(`SMSTO:2394048505:${sellerTextBody(false)} `);
    expect(contactQrPayload('text', smsHref(), true)).toBe('SMSTO:2394048505:Hola, tengo una pregunta. ');
    expect(contactQrPayload('call', TEL_HREF, false)).toBe('tel:+12394048505');
  });
  it('shows when the phone is answered, not the showroom hours (owner, 2026-12-27)', () => {
    expect(read('app', '[locale]', 'layout.tsx')).toContain('<ComputerContactLinks isEs={isEs} hours={phoneHoursLabel(isEs)} />');
    expect(phoneHoursLabel(false).replace(/\u00a0/g, ' ')).toBe('Calls answered 9 AM – 6 PM, every day');
  });
});

describe('contact box: wiring', () => {
  it('counts one ad call per click, and CSS and script share one rule', () => {
    expect(read('lib', 'ads-tracking-browser.ts')).toContain('if (anchor.hasAttribute(CONTACT_DIRECT_ATTR)) return;');
    expect(read('components', 'cta', 'ComputerContactLinks.tsx')).not.toMatch(/stopPropagation|stopImmediatePropagation/);
    expect(read('app', 'globals.css')).toContain('@media (hover: hover) and (pointer: fine) {');
  });
  it('the six "What We Appraise" pictures open pages, never the phone', () => {
    const page = read('app', '[locale]', 'free-evaluation', 'page.tsx');
    expect(page).toContain("href={`${isEs ? '/es' : ''}${cat.href}`}");
  });
});
