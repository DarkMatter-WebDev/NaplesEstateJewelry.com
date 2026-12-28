import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTACT_BAR_SECTIONS } from '../contact-bar-paths';
import { CONTACT_PHONE_DIGITS, sellerTextBody, smsQrPayload } from '../contact-links';
import { ADS_CONVERSIONS, textsBusinessNumber } from '../ads-tracking';

const read = (...parts: string[]) => readFileSync(join(process.cwd(), ...parts), 'utf8');

// "Have a photo? Text it anytime." — owner-approved mockup 1, 2026-12-12:
// one band under the hero of every seller lander, a gold Text button on
// phones, a QR card from md up, and a Text tap counted in Google Ads.

/** The eleven lander page files — the contact bar's sections, `/sell` being the city pages. */
const LANDER_PAGES = CONTACT_BAR_SECTIONS.map((section) =>
  section === '/sell' ? ['src', 'app', '[locale]', 'sell', '[city]', 'page.tsx'] : ['src', 'app', '[locale]', section.slice(1), 'page.tsx'],
);

describe('Text a photo band: the component', () => {
  const component = read('src', 'components', 'cta', 'TextPhotoBand.tsx');

  it('is a server component that takes the number and the QR text from contact-links', () => {
    expect(component.trimStart().startsWith("'use client'")).toBe(false);
    expect(component).toContain("from '@/lib/contact-links'");
    expect(component).toContain('smsHref(body)');
    expect(component).toContain('smsQrPayload(body)');
    expect(component).toContain('sellerTextBody(isEs)');
    // Never a typed number — not the cell, never the text-deals line.
    expect(component).not.toMatch(/sms:\d|tel:\d|SMSTO:\d|888|4237522/);
  });

  it('says the approved two lines in both languages, and never "store hours"', () => {
    expect(component).toContain("'Have a photo? Text it anytime.'");
    expect(component).toContain("'We usually reply quickly, depending on the hour.'");
    expect(component).toContain("'¿Tiene una foto? Envíela por texto cuando quiera.'");
    expect(component).toContain("'Solemos responder rápido, según la hora.'");
    expect(component).toContain("'Text a Photo'");
    expect(component).toContain("'Enviar una Foto'");
    // Test the JSX strings, not the file's comment (which names the rule).
    const strings = component.match(/'[^'\n]*'/g)?.join(' ') ?? '';
    expect(strings).not.toMatch(/store hours|showroom hours|horario/i);
  });

  it('draws the QR itself (inline SVG, no image fetch) and prints the number beside it', () => {
    expect(component).toContain("import { qrPath } from '@/lib/qr-path'");
    expect(component).toContain('<svg');
    expect(component).not.toMatch(/<img|<Image/);
    expect(component).toContain('{CONTACT_PHONE_DISPLAY}');
  });
});

describe('Text a photo band: the QR payload', () => {
  it('is SMSTO to the shop number with the seller opening line', () => {
    const en = smsQrPayload(sellerTextBody(false));
    expect(en.startsWith(`SMSTO:${CONTACT_PHONE_DIGITS}:`)).toBe(true);
    expect(en).toContain('Sending photos:');
    expect(en.endsWith(' ')).toBe(true);
    expect(smsQrPayload(sellerTextBody(true))).toContain('vender');
    expect(en).not.toContain('888');
  });
});

describe('Text a photo band: where it is mounted', () => {
  it.each(LANDER_PAGES.map((parts) => [parts.join('/'), parts] as const))(
    '%s mounts it once, right after the hero',
    (_label, parts) => {
      const source = read(...parts);
      expect(source).toContain("import TextPhotoBand from '@/components/cta/TextPhotoBand';");
      expect(source.match(/<TextPhotoBand isEs=\{isEs\} \/>/g)?.length).toBe(1);
      const mount = source.indexOf('<TextPhotoBand');
      const heroClose = source.indexOf('</section>');
      const secondSection = source.indexOf('<section', source.indexOf('<section') + 1);
      expect(mount).toBeGreaterThan(heroClose);
      expect(mount).toBeLessThan(secondSection);
    },
  );

  it('stays off the homepage, the shop and the business-card pages', () => {
    for (const parts of [
      ['src', 'app', '[locale]', '(home)', 'page.tsx'],
      ['src', 'app', '[locale]', 'shop', '(list)', 'page.tsx'],
      ['src', 'components', 'card', 'CardLanding.tsx'],
      ['src', 'app', '[locale]', 'layout.tsx'],
    ]) {
      expect(read(...parts)).not.toContain('TextPhotoBand');
    }
  });

  it('/free-evaluation no longer says "No photos" two inches under it', () => {
    const page = read('src', 'app', '[locale]', 'free-evaluation', 'page.tsx');
    expect(page).toContain("'No appointment or forms needed.");
    expect(page).toContain("'Sin cita ni formularios.");
    expect(page).not.toContain('No photos or forms needed');
  });
});

describe('Text a photo band: the stylesheet', () => {
  const css = read('src', 'app', 'globals.css');

  it('shows the button on phones and the QR card from md, unlayered like the contact bar', () => {
    const start = css.indexOf('.text-photo-band {');
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start);
    // Default (phones): QR hidden, button shown.
    expect(block).toMatch(/\.text-photo-qr \{\s*display: none;/);
    // From md: button hidden, QR shown.
    const md = block.indexOf('@media (min-width: 768px)');
    expect(md).toBeGreaterThan(-1);
    expect(block.slice(md)).toMatch(/\.text-photo-actions \{\s*display: none;/);
    expect(block.slice(md)).toMatch(/\.text-photo-qr \{\s*display: flex;/);
    expect(block).not.toContain('@layer');
  });
});

describe('Text a photo band: the Google Ads text tap', () => {
  it('matches the shop number in an sms: link, body or not, and nothing else', () => {
    expect(textsBusinessNumber('sms:2394048505')).toBe(true);
    expect(textsBusinessNumber('sms:2394048505?&body=Hi%2C%20I%20have')).toBe(true);
    expect(textsBusinessNumber('sms:+12394048505')).toBe(true);
    expect(textsBusinessNumber('sms:18884237522')).toBe(false);
    expect(textsBusinessNumber('tel:2394048505')).toBe(false);
    expect(textsBusinessNumber('sms:5551234567?&body=2394048505')).toBe(false);
    expect(textsBusinessNumber(null)).toBe(false);
  });

  it('has a textTap slot that sends nothing until the Google Ads action exists', () => {
    expect(Object.keys(ADS_CONVERSIONS)).toContain('textTap');
    const browser = read('src', 'lib', 'ads-tracking-browser.ts');
    expect(browser).toMatch(/if \(\/\^sms:\/i\.test\(href\)\) \{\s*[\s\S]*?if \(textsBusinessNumber\(href\)\) sendAdsConversion\('textTap'\);/);
    expect(browser).toMatch(/const sendTo = ADS_CONVERSIONS\[kind\];[\s\S]*?if \(!sendTo\) return false;/);
    // The call branch is untouched: a tel: tap never reaches the sms branch.
    expect(browser.indexOf("sendAdsConversion('callTap')")).toBeLessThan(browser.indexOf("sendAdsConversion('textTap')"));
  });
});
