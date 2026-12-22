// Product page sticky action bar (owner, 2026-12-21 (9), mockup sticky-bar-1, version A).
//
// The bar comes in once the page's main button — the first button of the element
// marked `data-sticky-bar-anchor` (Add to Cart / Check Availability / Inquire) — is
// half under the fixed header, and leaves when it is more than half back.
// 2026-12-21 (11), owner: start "a little bit sooner" (it used to wait for the
// LAST button block, Make an Offer's row, to be fully gone), and stay "all the way
// to the bottom" (it used to step aside at the footer; a spacer after the footer
// now keeps the footer's last line clear of it).

export const STICKY_BAR_ANCHOR_ATTR = 'data-sticky-bar-anchor';

export type StickyBarGeometry = {
  /** Top and bottom edges of the page's main button, in viewport px. */
  buttonTop: number;
  buttonBottom: number;
  /** Bottom edge of the fixed site header, in viewport px (0 when none). */
  headerBottom: number;
};

/** True once the main button is at least half under the header — all the way to the bottom of the page. */
export function stickyBarShouldShow(g: StickyBarGeometry): boolean {
  return (g.buttonTop + g.buttonBottom) / 2 <= g.headerBottom;
}

/**
 * How far above its resting place the bar starts when it comes in (negative px):
 * from just under the header down to the bottom of the screen (2026-12-21 (10), P6).
 */
export function stickyBarFallDistance(headerBottom: number, viewportHeight: number, barHeight: number): number {
  return Math.min(0, Math.round(headerBottom - (viewportHeight - barHeight)));
}
