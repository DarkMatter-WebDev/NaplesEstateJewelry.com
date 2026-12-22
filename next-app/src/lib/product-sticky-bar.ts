// Product page sticky action bar (owner, 2026-12-21 (9), mockup sticky-bar-1, version A).
//
// The bar shows only while the page's own buttons (the element marked
// `data-sticky-bar-anchor`) are scrolled up under the fixed header, and hides
// again once the footer comes into view, so the same buttons are never on
// screen twice and the footer is never covered.

export const STICKY_BAR_ANCHOR_ATTR = 'data-sticky-bar-anchor';

export type StickyBarGeometry = {
  /** Bottom edge of the page's own button block, in viewport px. */
  anchorBottom: number;
  /** Bottom edge of the fixed site header, in viewport px (0 when none). */
  headerBottom: number;
  /** Top edge of the site footer, in viewport px (Infinity when none). */
  footerTop: number;
  viewportHeight: number;
};

/** True once the buttons have gone under the header, until the footer appears. */
export function stickyBarShouldShow(g: StickyBarGeometry): boolean {
  const buttonsGone = g.anchorBottom <= g.headerBottom;
  const footerInView = g.footerTop < g.viewportHeight;
  return buttonsGone && !footerInView;
}

/**
 * How far above its resting place the bar starts when it comes in (negative px):
 * from just under the header down to the bottom of the screen (2026-12-21 (10), P6).
 */
export function stickyBarFallDistance(headerBottom: number, viewportHeight: number, barHeight: number): number {
  return Math.min(0, Math.round(headerBottom - (viewportHeight - barHeight)));
}
