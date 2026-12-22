import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  fadingCrossFadeLayer,
  initialCrossFadeLayers,
  markCrossFadeLayerLoaded,
  pushCrossFadeLayer,
  settleCrossFadeLayers,
} from '@/lib/cross-fade-layers';

const read = (rel: string) => readFileSync(path.join(__dirname, '..', '..', rel), 'utf8');

describe('product photo cross-fade (2026-12-21 (12))', () => {
  it('keeps the photo on screen until the next one has loaded, then drops it after the fade', () => {
    let layers = initialCrossFadeLayers('a.webp');
    expect(layers).toEqual([{ src: 'a.webp', id: 0, loaded: true }]);
    layers = pushCrossFadeLayer(layers, 'b.webp');
    expect(layers.map((l) => [l.src, l.loaded])).toEqual([['a.webp', true], ['b.webp', false]]);
    expect(fadingCrossFadeLayer(layers)).toBeNull(); // nothing fades before it has loaded
    expect(settleCrossFadeLayers(layers, 1)).toBe(layers); // an unloaded photo never replaces the one on screen
    layers = markCrossFadeLayerLoaded(layers, 1);
    expect(fadingCrossFadeLayer(layers)?.src).toBe('b.webp');
    layers = settleCrossFadeLayers(layers, 1);
    expect(layers).toEqual([{ src: 'b.webp', id: 1, loaded: true }]);
  });

  it('rapid clicking drops photos that never arrived, so nothing queues up', () => {
    let layers = initialCrossFadeLayers('a.webp');
    layers = pushCrossFadeLayer(layers, 'b.webp');
    layers = pushCrossFadeLayer(layers, 'c.webp');
    layers = pushCrossFadeLayer(layers, 'd.webp');
    expect(layers.map((l) => l.src)).toEqual(['a.webp', 'd.webp']);
    expect(new Set(layers.map((l) => l.id)).size).toBe(layers.length);
    // Asking again for the photo already on top changes nothing.
    expect(pushCrossFadeLayer(markCrossFadeLayerLoaded(layers, layers[1].id), 'd.webp')).toHaveLength(2);
  });

  it('the page photo and the full-screen viewer both use it; fade is an animation, none for reduce motion', () => {
    const gallery = read('components/shop/ProductImageGallery.tsx');
    expect(gallery.match(/<CrossFadeImage/g)?.length).toBe(2);
    expect(gallery).not.toContain('product-gallery-fade-in');
    expect(gallery).not.toContain('setPrevImage');
    const xfade = read('components/shop/CrossFadeImage.tsx');
    expect(xfade).toContain("layer.loaded && layer.id !== 0 ? ' cross-fade-image-in' : ''");
    expect(xfade).toContain('setLayers(pushCrossFadeLayer(layers, src));'); // plain value while rendering
    expect(xfade).not.toMatch(/setLayers\(\(current\)/); // never an updater (lost on the first click)
    const css = read('app/globals.css');
    expect(css).toMatch(/\.cross-fade-image-in \{\s*animation: cross-fade-image-in 0\.42s ease-in-out both;/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.cross-fade-image-in \{ animation: none; \}/);
  });
});
