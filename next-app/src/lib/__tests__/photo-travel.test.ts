import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  armPhotoOpen,
  travellingPhoto,
  clearPhotoTravel,
  currentPhotoTravel,
  isPhotoTravelArrival,
  markOpenedFromShop,
  photoTravelName,
  PHOTO_TRAVEL_MAX_AGE_MS,
  travelBackToShop,
  wasOpenedFromShop,
} from '@/lib/photo-travel';
import { PHOTO_ZOOM_MS } from '@/lib/photo-opening';

// Card photo ⇄ item page (owner, 2026-12-25). What matters: nothing moves unless a
// tap armed it, and every case that cannot move still changes the page.

let reduceMotion = false;
let history: { state: Record<string, unknown>; replaceState: (state: Record<string, unknown>) => void };

beforeEach(() => {
  vi.useFakeTimers();
  reduceMotion = false;
  history = { state: { __NA: true }, replaceState: (state) => { history.state = state; } };
  vi.stubGlobal('window', {
    location: { pathname: '/shop', search: '?metal=gold' },
    history,
    matchMedia: () => ({ matches: reduceMotion }),
    innerHeight: 800,
  });
  vi.stubGlobal('document', {
    startViewTransition: vi.fn(),
    documentElement: { dataset: {}, style: { viewTransitionName: '' } },
    querySelector: () => null,
  });
});

afterEach(() => {
  clearPhotoTravel('open');
  clearPhotoTravel('back');
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('arming', () => {
  it('a tap arms one trip, to that item only', () => {
    expect(armPhotoOpen('ring-42')).toBe(true);
    expect(currentPhotoTravel('open')).toBe('ring-42');
    expect(currentPhotoTravel('back')).toBeNull();
    expect(isPhotoTravelArrival('/shop/ring-42')).toBe(true);
    expect(isPhotoTravelArrival('/es/shop/ring-42')).toBe(true);
    expect(isPhotoTravelArrival('/shop/ring-4')).toBe(false);
    expect(isPhotoTravelArrival('/shop')).toBe(false);
  });

  // Every tap must answer at once (2026-12-25 (13)); with reduce motion it fades instead of zooming.
  it('opens with reduce motion on, or without view transitions', () => {
    reduceMotion = true;
    expect(armPhotoOpen('ring-42')).toBe(true);
    vi.stubGlobal('document', { documentElement: { dataset: {}, style: {} } });
    expect(armPhotoOpen('ring-42')).toBe(true);
    expect(isPhotoTravelArrival('/shop/ring-42')).toBe(true);
  });

  it('forgets a trip whose page never came', () => {
    armPhotoOpen('ring-42');
    vi.advanceTimersByTime(PHOTO_TRAVEL_MAX_AGE_MS + 1);
    expect(isPhotoTravelArrival('/shop/ring-42')).toBe(false);
  });

  it('carries the card picture to that item only, until the trip is over', () => {
    armPhotoOpen('ring-42', '/ring.webp');
    expect(travellingPhoto('ring-42')).toBe('/ring.webp');
    expect(travellingPhoto('ring-43')).toBeNull();
    clearPhotoTravel('open');
    expect(travellingPhoto('ring-42')).toBeNull();
    armPhotoOpen('ring-42');
    expect(travellingPhoto('ring-42')).toBeNull();
  });

  it('makes a safe CSS name out of any id', () => {
    expect(photoTravelName('a b/é')).toBe('card-photo-a_b__');
  });
});

describe('Back to Shop', () => {
  it('steps back only from an item opened from that exact list', () => {
    armPhotoOpen('ring-42');
    markOpenedFromShop('other-item');
    expect(wasOpenedFromShop('/shop?metal=gold')).toBe(false);
    markOpenedFromShop('ring-42');
    expect(wasOpenedFromShop('/shop?metal=gold')).toBe(true);
    expect(wasOpenedFromShop('/shop')).toBe(false);
    expect(history.state.__NA).toBe(true);
  });

  it('still goes back, once, when there is no photo to move', () => {
    const goBack = vi.fn();
    travelBackToShop('ring-42', goBack);
    expect(goBack).toHaveBeenCalledTimes(1);
    expect(document.startViewTransition).not.toHaveBeenCalled();
  });
});

it('the approved 0.7 s, both ways', () => {
  const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');
  expect(css).toMatch(/::view-transition-group\(\.card-photo\) \{\s*animation-duration: 0\.7s;/);
  expect(PHOTO_ZOOM_MS).toBe(700);
});

it('the zoom loads the very file the item page shows', () => {
  const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
  expect(read('src/lib/open-piece.ts')).toContain('sizes: PRODUCT_PHOTO_SIZES');
  expect(read('src/components/shop/ProductImageGallery.tsx')).toContain('sizes={PRODUCT_PHOTO_SIZES}');
});
