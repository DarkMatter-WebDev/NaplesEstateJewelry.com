// Where a finger on the shop's two-dot sliders (price, years) lands (owner, 2026-12-31 (22), (23)).

export type RangeHandle = 'min' | 'max';

/** This close to a dot picks it up where it is; farther away brings the dot to the finger. */
const GRAB_REACH = 28;

/** Which handle a press means. null = both sit on one spot, so the first movement decides. */
export function grabRangeHandle(x: number, minX: number, maxX: number): { handle: RangeHandle | null; offset: number } {
  const toMin = Math.abs(x - minX);
  const toMax = Math.abs(x - maxX);
  const near = Math.min(toMin, toMax) <= GRAB_REACH;
  if (maxX - minX < 1) {
    if (near) return { handle: null, offset: x - minX };
    return { handle: x < minX ? 'min' : 'max', offset: 0 };
  }
  const handle = toMin === toMax ? (x < minX ? 'min' : 'max') : toMin < toMax ? 'min' : 'max';
  return { handle, offset: near ? x - (handle === 'min' ? minX : maxX) : 0 };
}

export function rangeValueAt(
  x: number,
  track: { left: number; width: number },
  { floor, top, step }: { floor: number; top: number; step: number },
): number {
  const share = Math.min(1, Math.max(0, (x - track.left) / track.width));
  return Math.min(top, floor + Math.round((share * (top - floor)) / step) * step);
}
