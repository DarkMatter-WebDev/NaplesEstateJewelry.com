import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HOME_CAROUSEL_FALLBACK_SETTINGS } from '@/lib/home-carousel-payload';

// Admin on/off boxes for homepage slideshows 2 and 3 (2026-12-26). See
// DECISIONS, "Slideshows 2 and 3 can be switched off".
const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const stack = read('src/components/home/HomeHeroStack.tsx');
const server = read('src/lib/home-carousel-server.ts');
const data = read('carousel/lib/carouselData.ts');

describe('slideshow 2 / 3 on or off', () => {
  it('shows every slideshow by default and before the SQL has been run', () => {
    expect(HOME_CAROUSEL_FALLBACK_SETTINGS.showSlideshowAlt).toBe(true);
    expect(HOME_CAROUSEL_FALLBACK_SETTINGS.showSlideshowThird).toBe(true);
    for (const source of [server, data]) {
      expect(source).toContain('showSlideshowAlt: data?.show_slideshow_alt !== false');
      expect(source).toContain('showSlideshowThird: data?.show_slideshow_third !== false');
    }
  });

  it('scales both runways to the number of slideshows switched on', () => {
    expect(stack).toContain('crossings === 0 ? 0 : crossings === 1 ? ONE_CROSSING_RUNWAY_SHARE : 1');
    expect(stack.match(/\+ var\(--hero-runway-share, 1\) \* min\(var\(--app-vh\) \* 2\.[14],/g)).toHaveLength(2);
  });

  it('never mounts a slideshow that is switched off', () => {
    expect(stack).toContain('{slideshowB && (');
    expect(stack).toContain('{slideshowC && (');
    expect(stack).toContain('.filter((slideshow) => slideshow.on)');
  });
});
