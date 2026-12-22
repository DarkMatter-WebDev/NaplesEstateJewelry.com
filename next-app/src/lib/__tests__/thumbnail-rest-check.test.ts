import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  REST_CHECK_DELAY_MS,
  REST_RECHECK_DELAY_MS,
  cancelThumbnailRestCheck,
  scheduleThumbnailRestCheck,
} from '@/lib/thumbnail-rest-check';

// 64px cards, 8px gaps, a 280px strip (4 frames), as on the owner's iPhone.
function fakeTrack(start: number) {
  const writes: number[] = [];
  let left = start;
  const track = {
    isConnected: true,
    scrollWidth: 1000,
    clientWidth: 280,
    get scrollLeft() { return left; },
    set scrollLeft(value: number) { left = value; writes.push(value); },
    getBoundingClientRect: () => ({ left: 80 }),
    querySelectorAll: () => Array.from({ length: 14 }, (_, i) => ({
      getBoundingClientRect: () => ({ left: 80 + i * 72 - left }),
    })),
  };
  return { track: track as unknown as HTMLElement, writes, push: (value: number) => { left = value; } };
}

describe('thumbnail strip rest check', () => {
  let coarse = false;
  let frames: Array<() => void> = [];
  const runFrames = () => { const due = frames; frames = []; due.forEach((run) => run()); };

  beforeEach(() => {
    vi.useFakeTimers();
    frames = [];
    vi.stubGlobal('window', {
      setTimeout: (run: () => void, ms: number) => setTimeout(run, ms),
      clearTimeout: (id: ReturnType<typeof setTimeout>) => clearTimeout(id),
      requestAnimationFrame: (run: () => void) => frames.push(run),
      cancelAnimationFrame: () => { frames = []; },
      matchMedia: () => ({ matches: coarse }),
    });
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

  it('mouse: pulls a strip 2px short onto the whole frame, and leaves an exact one alone', () => {
    coarse = false;
    const short = fakeTrack(214);
    scheduleThumbnailRestCheck(short.track, 0);
    vi.advanceTimersByTime(REST_RECHECK_DELAY_MS);
    expect(short.writes).toEqual([216]);

    const exact = fakeTrack(216);
    scheduleThumbnailRestCheck(exact.track, 0);
    vi.advanceTimersByTime(REST_RECHECK_DELAY_MS);
    expect(exact.writes).toEqual([]);
  });

  it('touch: steps aside and back on separate frames even when it already measures exact', () => {
    coarse = true;
    for (const start of [214, 216]) {
      const { track, writes } = fakeTrack(start);
      scheduleThumbnailRestCheck(track, 0);
      vi.advanceTimersByTime(REST_CHECK_DELAY_MS);
      expect(writes).toEqual([215]);
      runFrames();
      expect(writes).toEqual([215, 216]);
      cancelThumbnailRestCheck(track);
    }
  });

  it('touch: steps the other way at the very start of the strip', () => {
    coarse = true;
    const { track, writes } = fakeTrack(0);
    scheduleThumbnailRestCheck(track, 0);
    vi.advanceTimersByTime(REST_CHECK_DELAY_MS);
    runFrames();
    expect(writes).toEqual([1, 0]);
  });

  it('catches a late shift on the second look', () => {
    coarse = false;
    const strip = fakeTrack(216);
    scheduleThumbnailRestCheck(strip.track, 0);
    vi.advanceTimersByTime(REST_CHECK_DELAY_MS + 50);
    strip.push(214);
    vi.advanceTimersByTime(REST_RECHECK_DELAY_MS);
    expect(strip.writes).toEqual([216]);
  });

  it('a cancelled check never moves the strip (finger down, or a new move)', () => {
    coarse = true;
    const { track, writes } = fakeTrack(214);
    scheduleThumbnailRestCheck(track, 0);
    cancelThumbnailRestCheck(track);
    vi.advanceTimersByTime(REST_RECHECK_DELAY_MS);
    runFrames();
    expect(writes).toEqual([]);
  });

  it('is wired to every move, and gives way to a finger or the wheel', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/shop/ProductImageGallery.tsx'), 'utf8');
    const between = (from: string, to: string) => source.slice(source.indexOf(from), source.indexOf(to));
    expect(between('function cancelThumbnailTrackAnimation(', 'function findThumbnail(')).toContain('cancelThumbnailRestCheck(track)');
    // instant, already there, end of the glide
    expect(between('function positionThumbnailPair(', 'function fitWholeThumbnailCards(').match(/scheduleThumbnailRestCheck\(/g)).toHaveLength(3);
    // already lined up, instant, end of the glide
    expect(between('function settleThumbnailTrack(', 'function useCircularThumbnailTrack(').match(/scheduleThumbnailRestCheck\(/g)).toHaveLength(3);
    expect(between('const onWheel =', 'const onTouchStart =')).toContain('cancelThumbnailRestCheck(track)');
    expect(between('const onTouchStart =', 'const onTouchEnd =')).toContain('cancelThumbnailTrackAnimation(track)');
  });
});
