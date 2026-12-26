import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  PULSE_EARLY_CLICK_MS,
  PULSE_SELECTOR,
  clickAlreadyPulsed,
  earlyPulseTarget,
  pulseTarget,
} from '../button-pulse';

// "Pulse to confirm" (owner, 2026-12-20, pulse mockup 1 → "Build it").

/** A stand-in element: `closest` returns the button, `matches` answers from a set. */
function fakeTarget(opts: { button: boolean; states?: string[]; insideNoPulse?: boolean }) {
  const button = {
    matches: (sel: string) => (opts.states ?? []).some((s) => sel.includes(s)),
    closest: (sel: string) => (sel === '[data-no-pulse]' ? (opts.insideNoPulse ? {} : null) : null),
  };
  return { closest: (sel: string) => (sel === PULSE_SELECTOR && opts.button ? button : null) } as unknown as EventTarget;
}

describe('which clicks pulse', () => {
  it('a gold or outlined button does', () => {
    for (const cls of ['.gold-button', '.outline-button', '.dark-button', '.nav-cta', '.hero-cta', '.home-subscriber-join', '.shop-clear-button', '.mobile-contact-bar a']) {
      expect(PULSE_SELECTOR).toContain(cls);
    }
    expect(pulseTarget(fakeTarget({ button: true }))).not.toBeNull();
  });

  it('anything else, a disabled or busy button, or an opted-out area does not', () => {
    expect(pulseTarget(null)).toBeNull();
    expect(pulseTarget(fakeTarget({ button: false }))).toBeNull();
    expect(pulseTarget(fakeTarget({ button: true, states: [':disabled'] }))).toBeNull();
    expect(pulseTarget(fakeTarget({ button: true, states: ['[aria-disabled="true"]'] }))).toBeNull();
    expect(pulseTarget(fakeTarget({ button: true, states: ['[aria-busy="true"]'] }))).toBeNull();
    expect(pulseTarget(fakeTarget({ button: true, insideNoPulse: true }))).toBeNull();
  });
});

describe('wiring', () => {
  const src = (file: string) => readFileSync(join(process.cwd(), 'src', file), 'utf8');

  it('one listener for every page, admin included', () => {
    expect(src('app/[locale]/layout.tsx')).toContain('<ButtonPulse />');
    expect(src('components/layout/ButtonPulse.tsx')).toContain("addEventListener('click', onClick, { capture: true, passive: true })");
  });

  it('the ring is drawn outside the button, keeps the held press-in, and respects reduce motion', () => {
    const css = src('app/globals.css').replace(/\r\n/g, '\n');
    // The CSS list and PULSE_SELECTOR name the same buttons.
    const list = `:is(${PULSE_SELECTOR})`;
    expect(css).toContain(`${list}[data-pulse]::after {`);
    expect(css).toMatch(/\[data-pulse\]::after \{[^}]*position: absolute;[^}]*animation: button-pulse-ring/);
    expect(css).toMatch(/@keyframes button-pulse-ring \{[\s\S]*?0 0 0 14px/);
    expect(css).toContain(`${list}[data-pulse]:active {\n  animation: none;`);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*:is\([^)]*\)\[data-pulse\](?:,[^{]*)? \{\s*animation: none;[\s\S]*?button-pulse-glow/);
  });
});

// Homepage Buy / Sell (owner, 2026-12-21, Buy/Sell pulse mockup 1 → "Build P1"):
// the pulse starts on the press, nothing waits, the click does not restart it.
describe('early pulse on the press (homepage Buy / Sell)', () => {
  const marked = (early: boolean) => {
    const button = {
      matches: () => false,
      closest: () => null,
      hasAttribute: (name: string) => early && name === 'data-pulse-early',
    };
    return { closest: (sel: string) => (sel === PULSE_SELECTOR ? button : null) } as unknown as EventTarget;
  };

  it('only marked buttons, only the main mouse button / a touch', () => {
    expect(earlyPulseTarget(marked(true))).not.toBeNull();
    expect(earlyPulseTarget(marked(false))).toBeNull();
    expect(earlyPulseTarget(marked(true), 2)).toBeNull();
  });

  it('the click of the same press is not pulsed again; a later click is', async () => {
    const { playEarlyPulse } = await import('../button-pulse');
    const el = { removeAttribute() {}, setAttribute() {}, offsetWidth: 0 } as unknown as HTMLElement;
    (globalThis as Record<string, unknown>).getComputedStyle = () => ({ position: 'relative' });
    playEarlyPulse(el, 1000);
    expect(clickAlreadyPulsed(el, 1100)).toBe(true);
    expect(clickAlreadyPulsed(el, 1150)).toBe(false); // used up
    playEarlyPulse(el, 5000);
    expect(clickAlreadyPulsed(el, 5000 + PULSE_EARLY_CLICK_MS)).toBe(false);
    delete (globalThis as Record<string, unknown>).getComputedStyle;
  });

  it('wired: pointerdown listener, Buy / Sell marked, Visit Us and Call never', () => {
    const src = (file: string) => readFileSync(join(process.cwd(), 'src', file), 'utf8').replace(/\r\n/g, '\n');
    expect(src('components/layout/ButtonPulse.tsx')).toContain("addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })");
    expect(src('components/layout/ButtonPulse.tsx')).toContain('if (el && !clickAlreadyPulsed(el)) playPulse(el);');
    const hero = src('components/home/HomeHeroOverlay.tsx');
    expect(hero.match(/data-pulse-early/g)?.length).toBe(2); // comment + the route <Link> (Buy, Sell)
    expect(hero).not.toMatch(/<a[^>]*data-pulse-early/);
    const css = src('app/globals.css');
    expect(css).toMatch(/\[data-pulse\]\[data-pulse-early\]:active \{\n  animation: button-pulse-pop/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{[\s\S]*?\[data-pulse\]\[data-pulse-early\]:active \{\n    animation: none;/);
    for (const f of ['components/layout/SiteHeader.tsx', 'components/layout/MobileContactBar.tsx']) {
      try { expect(src(f)).not.toContain('data-pulse-early'); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
    }
  });
});
