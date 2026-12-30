import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Header menus grow out of the button that opened them (owner, 2026-12-20, menus mockup 1 "Build it").
const src = readFileSync(join(process.cwd(), 'src/components/layout/SiteHeader.tsx'), 'utf8');
const globals = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');

describe('header menus grow from their button', () => {
  it('computer: the drop-down scales out of the middle of its word', () => {
    expect(src).toContain('<div className="nav-dropdown-anchor">');
    expect(src).toMatch(/\.nav-dropdown-anchor \{[^}]*left: 0;[^}]*right: 0;[^}]*transform: scale\(0\.5\);[^}]*transform-origin: 50% -8px;/);
    // The old slide-down utilities are gone.
    expect(src).not.toContain('-translate-y-1 transition-all duration-150');
  });

  it('phone: the panel and the Sell/About lists stay in the page, hidden and inert while shut', () => {
    expect(src).not.toContain('{menuOpen && (');
    expect(src).not.toContain('{open && <div className="mobile-sub-list');
    expect(src).toMatch(/data-open=\{menuOpen \? 'true' : 'false'\}\s+inert=\{!menuOpen\}/);
    expect(src).toContain("className=\"mobile-sub-list\" data-open={open ? 'true' : 'false'} inert={!open}");
  });

  it('phone: the circle starts at the button that opened it', () => {
    expect(src).toContain('openMenuFrom(event.currentTarget)');
    expect(src).toContain("panel.style.setProperty('--menu-origin-x'");
    expect(src).toMatch(/clip-path: circle\(0px at var\(--menu-origin-x/);
  });

  it('motion turned off on the device = no movement', () => {
    expect(src).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.nav-dropdown-anchor,/);
    expect(src).toContain('.mobile-menu-panel { clip-path: none !important; }');
  });

  it('writes the menu and its button in normal letters', () => {
    // Owner, 2026-12-30, menu mockup 2: list 5 (headline font), button C, icon G.
    expect(src).not.toMatch(/mobile-nav-link[^"]*uppercase/);
    expect(src).toMatch(/\.mobile-nav-link \{[^}]*font-family: var\(--font-headline\);/);
    const word = src.match(/min-width: 430px\) \{\s*\.menu-toggle \{[^}]*\}/)?.[0] ?? '';
    expect(word).toContain('font-weight: 600;');
    expect(word).not.toContain('text-transform');
    expect(src).toContain('var(--site-header-menu-icon-size, 24px)');
  });

  it('the old fade-in on mount is not applied to the menus any more', () => {
    expect(globals).not.toMatch(/\.customer-reveal-enabled \.mobile-menu-panel/);
  });
});
