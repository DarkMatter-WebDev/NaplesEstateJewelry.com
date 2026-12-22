// Product photo cross-fade (owner, 2026-12-21 (12): "the big photo flashes and kind
// of stutters … make it just do a smooth fade into each new photo").
//
// Measured cause of the stutter: the old gallery started the new photo's 280 ms
// fade the moment it was asked for, before it had downloaded, and removed the old
// photo on a fixed 320 ms timer. The fade played on an empty picture, the old photo
// vanished, and the new one popped in whenever it arrived (blank frames between).
//
// Now every photo is a layer. A new layer waits invisible until it has LOADED, then
// fades in on top of whatever is showing; once its fade is over, the layers under
// it are dropped. The bottom layer is always a photo that is fully showing.

export type CrossFadeLayer = {
  src: string;
  id: number;
  /** The photo has downloaded and may fade in. */
  loaded: boolean;
};

export function initialCrossFadeLayers(src: string): CrossFadeLayer[] {
  return [{ src, id: 0, loaded: true }];
}

/**
 * Ask for a new photo. A layer still waiting for its photo is dropped (the shopper
 * has moved past it and it was never visible), so rapid clicking never builds a
 * pile of downloads waiting to fade in one after another.
 */
export function pushCrossFadeLayer(layers: CrossFadeLayer[], src: string): CrossFadeLayer[] {
  const kept = layers.filter((layer) => layer.loaded);
  if (kept.length && kept[kept.length - 1].src === src) return kept;
  const id = layers.reduce((max, layer) => Math.max(max, layer.id), -1) + 1;
  return [...kept, { src, id, loaded: false }];
}

export function markCrossFadeLayerLoaded(layers: CrossFadeLayer[], id: number): CrossFadeLayer[] {
  return layers.some((layer) => layer.id === id && !layer.loaded)
    ? layers.map((layer) => (layer.id === id ? { ...layer, loaded: true } : layer))
    : layers;
}

/** The layer `id` has finished fading in: everything beneath it can go. */
export function settleCrossFadeLayers(layers: CrossFadeLayer[], id: number): CrossFadeLayer[] {
  const index = layers.findIndex((layer) => layer.id === id);
  return index > 0 && layers[index].loaded ? layers.slice(index) : layers;
}

/** The loaded layer that still has layers under it (the one fading in now), if any. */
export function fadingCrossFadeLayer(layers: CrossFadeLayer[]): CrossFadeLayer | null {
  for (let i = layers.length - 1; i > 0; i -= 1) {
    if (layers[i].loaded) return layers[i];
  }
  return null;
}
