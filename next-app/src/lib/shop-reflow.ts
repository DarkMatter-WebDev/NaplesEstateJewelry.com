// Shop filter reflow (owner, 2026-12-21, filter reflow mockups 1 + 2 → "Build
// C (1.0 s)"). When a filter or sort changes the shop list, the cards that
// stay glide from their old place to their new one, cards that drop out fade
// and shrink away, and new cards fade up into the free spots, instead of the
// grid blinking from the old list to the new one.
//
// Two halves:
// 1. snapshotShopGrid(href) — called by the shop's one navigation `push()`
//    (ShopNavigationProgress) just before the router moves: it notes where
//    each card is on screen and keeps the card nodes.
// 2. playShopReflow(container, view) — called by ShopProductGrid after the
//    new list is in the page: it takes the snapshot (once, only if it was for
//    this exact URL and view, and recent), then animates with the Web
//    Animations API. Nothing is left behind: transforms are not kept, ghost
//    copies of leaving cards are removed when they finish.
//
// Only cards on screen (before or after) animate, so 60+ cards on a phone stay
// smooth. Paging and the per-page box jump to the top of the results, so they
// pass `reflow: false` and skip this. Reduce motion = no snapshot = instant.

export const SHOP_REFLOW_TIMING = {
  glideMs: 1000,
  leaveMs: 380,
  arriveDelayMs: 650,
  arriveMs: 600,
  staggerMs: 140,
  maxStaggered: 8,
  shrinkDelayMs: 1000,
  shrinkMs: 650,
  maxAgeMs: 15000,
  easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)',
} as const;

const T = SHOP_REFLOW_TIMING;
const SCREEN_MARGIN = 60;

interface CardSnapshot {
  left: number; // page coordinates
  top: number;
  width: number;
  height: number;
  node: HTMLElement;
}

interface GridSnapshot {
  at: number;
  href: string;
  view: string;
  gridHeight: number;
  scrollY: number;
  cards: Map<string, CardSnapshot>;
}

let pending: GridSnapshot | null = null;

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Cards in a reflow container, in list order, paired with their product ids. */
export function readReflowCards(container: HTMLElement): Array<[string, HTMLElement]> {
  const ids = (container.dataset.reflowIds ?? '').split('|').filter(Boolean);
  const cards = Array.from(container.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.tagName === 'ARTICLE' && !el.hasAttribute('data-reflow-ghost'),
  );
  if (cards.length !== ids.length) return [];
  return ids.map((id, i) => [id, cards[i]]);
}

/** Same URL key the grid compares against: path + query, no hash. */
export function currentShopHref(): string {
  return `${window.location.pathname}${window.location.search}`;
}

function normaliseHref(href: string): string {
  try {
    const url = new URL(href, window.location.origin);
    return `${url.pathname}${url.search}`;
  } catch {
    return href;
  }
}

export function snapshotShopGrid(href: string): void {
  pending = null;
  if (typeof document === 'undefined' || prefersReducedMotion()) return;
  const container = document.querySelector<HTMLElement>('[data-shop-reflow]');
  if (!container) return;
  const cards = new Map<string, CardSnapshot>();
  const sx = window.scrollX;
  const sy = window.scrollY;
  for (const [id, el] of readReflowCards(container)) {
    const r = el.getBoundingClientRect();
    cards.set(id, { left: r.left + sx, top: r.top + sy, width: r.width, height: r.height, node: el });
  }
  if (cards.size === 0) return;
  pending = {
    at: Date.now(),
    href: normaliseHref(href),
    view: container.dataset.shopReflow ?? '',
    gridHeight: container.getBoundingClientRect().height,
    scrollY: sy,
    cards,
  };
}

/** The page was moved to the start of the new list: cards still set off from where they were SEEN. */
export function shiftShopGridSnapshot(newScrollY: number): void {
  if (!pending) return;
  const by = newScrollY - pending.scrollY;
  for (const card of pending.cards.values()) card.top += by;
  pending.scrollY = newScrollY;
}

/** Hands over the snapshot once, only for the page it was taken for. */
export function takeShopGridSnapshot(view: string, href: string, now = Date.now()): GridSnapshot | null {
  const snap = pending;
  if (!snap) return null;
  if (now - snap.at > T.maxAgeMs) {
    pending = null;
    return null;
  }
  if (snap.href !== href) return null;
  pending = null;
  if (snap.view !== view) return null;
  return snap;
}

/** Test hook. */
export function clearShopGridSnapshot(): void {
  pending = null;
}

function onScreen(top: number, height: number, viewportHeight: number): boolean {
  return top + height > -SCREEN_MARGIN && top < viewportHeight + SCREEN_MARGIN;
}

export function playShopReflow(container: HTMLElement, view: string): void {
  if (typeof window === 'undefined' || prefersReducedMotion()) return;
  const snap = takeShopGridSnapshot(view, currentShopHref());
  if (!snap || typeof container.animate !== 'function') return;

  const vh = window.innerHeight;
  const sx = window.scrollX;
  const sy = window.scrollY;
  const box = container.getBoundingClientRect();
  const now = readReflowCards(container);
  const nowIds = new Set(now.map(([id]) => id));
  let moved = false;
  let left = false;
  const arrivals: HTMLElement[] = [];

  for (const [id, el] of now) {
    const r = el.getBoundingClientRect();
    const old = snap.cards.get(id);
    if (!old) {
      if (onScreen(r.top, r.height, vh)) arrivals.push(el);
      continue;
    }
    const oldTop = old.top - sy;
    const dx = old.left - sx - r.left;
    const dy = oldTop - r.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
    if (!onScreen(oldTop, old.height, vh) && !onScreen(r.top, r.height, vh)) continue;
    moved = true;
    el.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
      { duration: T.glideMs, easing: T.easing },
    );
  }

  const ghosts: HTMLElement[] = [];
  for (const [id, old] of snap.cards) {
    if (nowIds.has(id)) continue;
    const oldTop = old.top - sy;
    if (!onScreen(oldTop, old.height, vh)) continue;
    const ghost = old.node.cloneNode(true) as HTMLElement;
    ghost.setAttribute('data-reflow-ghost', '');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.setAttribute('inert', '');
    Object.assign(ghost.style, {
      position: 'absolute',
      left: `${old.left - sx - box.left}px`,
      top: `${oldTop - box.top}px`,
      width: `${old.width}px`,
      height: `${old.height}px`,
      margin: '0',
      pointerEvents: 'none',
      contentVisibility: 'visible',
    });
    ghosts.push(ghost);
    left = true;
  }

  if (ghosts.length > 0) {
    if (!container.style.position) container.style.position = 'relative';
    for (const ghost of ghosts) {
      // First in the container, so cards gliding over it paint on top.
      container.insertBefore(ghost, container.firstChild);
      ghost
        .animate(
          [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.9)' }],
          { duration: T.leaveMs, easing: 'ease-out', fill: 'forwards' },
        )
        .finished.catch(() => undefined)
        .finally(() => ghost.remove());
    }
  }

  // Nothing glided or left (e.g. more cards added below): fade up at once.
  const delay = moved || left ? T.arriveDelayMs : 0;
  arrivals
    .sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      return ra.top - rb.top || ra.left - rb.left;
    })
    .forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(16px) scale(0.96)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        {
          duration: T.arriveMs,
          delay: delay + Math.min(i, T.maxStaggered) * T.staggerMs,
          easing: T.easing,
          fill: 'backwards',
        },
      );
    });

  // A shorter list: hold the old height while the cards move, then close up,
  // so the footer does not jump up under the gliding cards.
  const newHeight = box.height;
  if ((moved || left) && newHeight < snap.gridHeight - 1) {
    const total = T.shrinkDelayMs + T.shrinkMs;
    container.animate(
      [
        { height: `${snap.gridHeight}px` },
        { height: `${snap.gridHeight}px`, offset: T.shrinkDelayMs / total, easing: T.easing },
        { height: `${newHeight}px` },
      ],
      { duration: total },
    );
  }
}
