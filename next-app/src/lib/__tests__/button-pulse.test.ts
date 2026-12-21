import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PULSE_SELECTOR, pulseTarget } from '../button-pulse';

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
    for (const cls of ['.gold-button', '.outline-button', '.dark-button', '.nav-cta', '.hero-cta', '.home-subscriber-join', '.mobile-contact-bar a']) {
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
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*:is\([^)]*\)\[data-pulse\] \{\s*animation: none;[\s\S]*?button-pulse-glow/);
  });
});
