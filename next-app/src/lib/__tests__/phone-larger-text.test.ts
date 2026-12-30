import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PHONE_TEXT_MAX, PHONE_TEXT_SCRIPT, phoneTextScale } from '@/lib/phone-text-size';

// Guard for the phone Larger Text setting (owner, 2026-12-27).
// Notes: project-docs/features/PHONE_LARGER_TEXT.md.

const read = (...path: string[]) => readFileSync(join(process.cwd(), 'src', ...path), 'utf8');
const css = read('app', 'phone-larger-text.css');

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 Chrome/146.0 Mobile';

/** Runs the <head> script in a stand-in page and returns what it put on <html>. */
function run(userAgent: string, measuredPx: number, maxTouchPoints = 5) {
  const attributes = new Set<string>();
  const variables = new Map<string, string>();
  let probe = '';
  const html = {
    style: {
      setProperty: (name: string, value: unknown) => variables.set(name, String(value)),
      removeProperty: (name: string) => variables.delete(name),
    },
    setAttribute: (name: string) => attributes.add(name),
    removeAttribute: (name: string) => attributes.delete(name),
    appendChild: (el: { style: { cssText: string } }) => { probe = el.style.cssText; },
    removeChild: () => {},
  };
  vi.stubGlobal('window', {});
  vi.stubGlobal('navigator', { userAgent, maxTouchPoints });
  vi.stubGlobal('document', { documentElement: html, createElement: () => ({ style: { cssText: '' } }) });
  vi.stubGlobal('getComputedStyle', () => ({ fontSize: `${measuredPx}px` }));
  new Function(PHONE_TEXT_SCRIPT)();
  return { big: attributes.has('data-big-text'), scale: variables.get('--ts-phone'), probe };
}

afterEach(() => vi.unstubAllGlobals());

describe('reading the phone text size', () => {
  it('changes nothing at the normal size, or smaller', () => {
    for (const px of [14, 16, 17]) {
      expect(phoneTextScale(px, 17)).toBe(1);
      expect(run(IPHONE, px)).toMatchObject({ big: false, scale: undefined });
    }
    expect(run(ANDROID, 100)).toMatchObject({ big: false, scale: undefined });
  });

  it('follows an iPhone from one step up to the top', () => {
    expect(run(IPHONE, 19)).toMatchObject({ big: true, scale: '1.12' });
    expect(run(IPHONE, 23)).toMatchObject({ big: true, scale: '1.35' });
    expect(run(IPHONE, 53)).toMatchObject({ big: true, scale: String(PHONE_TEXT_MAX) });
    expect(phoneTextScale(19, 17)).toBe(1.12);
    expect(run(IPHONE, 19).probe).toContain('font:-apple-system-body');
  });

  it('follows Android, except inside other apps, which already enlarge the page', () => {
    expect(run(ANDROID, 130)).toMatchObject({ big: true, scale: '1.3' });
    expect(run(ANDROID, 130).probe).toContain('env(preferred-text-scale,1)');
    expect(run(ANDROID.replace('Pixel 10', 'Pixel 10; wv'), 130).big).toBe(false);
  });

  it('never touches a computer', () => {
    expect(run('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 30, 0).big).toBe(false);
    expect(run('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 30, 0).big).toBe(false);
  });

  it('runs before first paint and does not also use the Android meta tag', () => {
    const layout = read('app', '[locale]', 'layout.tsx');
    expect(layout.indexOf('__html: PHONE_TEXT_SCRIPT')).toBeGreaterThan(0);
    expect(layout.indexOf('__html: PHONE_TEXT_SCRIPT')).toBeLessThan(layout.indexOf('</head>'));
    expect(layout).toContain('<PhoneTextSize />');
    expect(layout + read('app', 'layout.tsx')).not.toMatch(/name="text-scale"|'text-scale'/);
  });
});

describe('the larger layout', () => {
  it('applies only when the phone asks, never on admin or paper', () => {
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').trim();
    expect(rules).toMatch(
      /^@media screen \{\s*html\[data-big-text\]:not\(:has\(\[data-admin-text\]\)\)\{/,
    );
    expect(rules.match(/html\[data-big-text\]/g)).toHaveLength(1);
    expect(rules.split('{').length).toBe(rules.split('}').length);
    // The one big block closes at the very end, so no rule sits outside it.
    let depth = 0;
    const closings: number[] = [];
    [...rules].forEach((ch, i) => {
      if (ch === '{') depth += 1;
      if (ch === '}') { depth -= 1; if (depth <= 1) closings.push(i); }
    });
    expect(closings).toHaveLength(2); // the block, @media screen
  });

  it('loads last', () => {
    const layout = read('app', 'layout.tsx');
    expect(layout.indexOf("'./phone-larger-text.css'")).toBeGreaterThan(layout.indexOf("'./larger-text.css'"));
  });

  it('keeps the pages the owner wanted left-aligned', () => {
    for (const page of [
      ['contact', 'contact-page.tsx'], ['shop', '[id]', 'product-page.tsx'], ['checkout', 'page.tsx'],
      ['silver-services', 'silver-marks', 'page.tsx'], ['gold-services', 'gold-marks', 'page.tsx'],
    ]) expect(read('app', '[locale]', ...page)).toContain('<main data-keep-left=""');
  });

  it('never makes the bottom bar button text smaller than normal', () => {
    // Owner, 2026-12-27: Add to Cart was 14.5px at Larger Text and 16.5px at normal.
    expect(css).toMatch(/\.product-sticky-bar \.gold-button:not\(#a#b\)\{[^}]*font-size:min\(calc\(16\.5px \+/);
  });

  it('shows the menu icon, not the word, on every phone width', () => {
    // From 430px the word MENU appears and was squeezed into the icon's square.
    expect(css).toContain('& .menu-toggle-word:not(#a){display:none!important}');
  });

  it('starts the menu rows at their normal size, so they never shrink', () => {
    expect(read('app', 'larger-text.css')).toMatch(/\.mobile-nav-link \{\s*font-size: 1\.375rem;/); // 22px
    expect(css).toContain('& .mobile-nav-link:not(#a){font-size:calc(22px + ');
  });

  it('starts headings at their normal size, so they never shrink', () => {
    expect(css).toMatch(/main h1:not[^{]*\{font-size:min\(calc\(36px \+/);
    expect(css).toMatch(/main h2:not\(#a\)\{font-size:min\(calc\(30px \+/);
  });
});

describe('item page specs, every size', () => {
  it('puts the name left, the value right and a line between rows', () => {
    expect(read('app', '[locale]', 'shop', '[id]', 'product-page.tsx')).toContain('<dl className="product-spec-list">');
    const base = read('app', 'globals.css');
    expect(base).toMatch(/\.product-spec-list > div \{[^}]*justify-content: space-between;/);
    expect(base).toMatch(/\.product-spec-list > div \+ div \{\s*border-top: 1px solid/);
    expect(base).toMatch(/\.product-spec-list dd \{\s*text-align: right;/);
  });
});
