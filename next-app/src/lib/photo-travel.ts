// Card photo grows into the product page (owner, 2026-12-25, card-photo mockup 1
// → "Build the 0.7 second one"). Tapping a card photo or title in the shop grows
// that photo into its place on the item page; Back to Shop shrinks it back into
// its card. The browser's own view transition does the drawing; the look and the
// 0.7 s live in globals.css, "Card photo".
//
// Opening runs through React's <ViewTransition> (the shop stays usable until the
// item page arrives). Going back runs here, because React never animates a step
// back in the history; that step needs no fetch, so nothing has to wait.
//
// Nothing on the site moves unless one of those two taps ARMED it here: a card
// only carries the shared name while its own trip is on. Every other page change
// (menus, filters, the browser's Back) stays exactly as it was.
// Reduce motion, or a browser without view transitions = never armed.

export type PhotoTravelDirection = 'open' | 'back';

interface PhotoTravel {
  productId: string;
  direction: PhotoTravelDirection;
  at: number;
  /** Opening only: the picture file the card was showing. */
  photo?: string;
}

/** How long after arriving the trip counts as over: the 0.7 s and the entrance sweep. */
export const PHOTO_TRAVEL_SETTLE_MS = 1200;
/** A trip still waiting for its page after this long is forgotten. */
export const PHOTO_TRAVEL_MAX_AGE_MS = 15000;
/** The item page's own history entry: the shop address it was opened from. */
const OPENED_FROM_KEY = 'nejOpenedFromShop';

/** Never hold the screen longer than this for the list. */
const BACK_WAIT_MS = 700;

let landed: (() => void) | null = null;
let travel: PhotoTravel | null = null;
let openedFrom: { productId: string; href: string } | null = null;

export function photoTravelName(productId: string) {
  return `card-photo-${productId.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

function canTravel() {
  return typeof document !== 'undefined'
    && typeof document.startViewTransition === 'function'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function arm(productId: string, direction: PhotoTravelDirection) {
  if (!canTravel()) return false;
  travel = { productId, direction, at: Date.now() };
  document.documentElement.dataset.photoTravel = direction;
  // Named by hand, or React decides the page around the photo "did not change" and
  // drops its fade (react-dom commitAfterMutationEffects).
  document.documentElement.style.viewTransitionName = 'root';
  return true;
}

/** A plain tap on a shop card. `photo` = the file its picture is drawn from. */
export function armPhotoOpen(productId: string, photo?: string) {
  openedFrom = { productId, href: window.location.pathname + window.location.search };
  if (!arm(productId, 'open')) return false;
  if (travel && photo) travel.photo = photo;
  return true;
}

/**
 * The card's own picture, already in the browser, for the item page to show in the
 * frame until the big photo has loaded. Without it the travelling photo faded out
 * over an empty frame and back in (owner, 2026-12-25 (12): "a flicker").
 */
export function travellingPhoto(productId: string): string | null {
  return currentPhotoTravel('open') === productId ? travel?.photo ?? null : null;
}

/** The shop list is in the page and at its spot (ShopScrollRestoration). */
export function photoBackLanded() {
  landed?.();
}

/**
 * Back to Shop: run `goBack`, shrinking the main photo into its card. With the photo
 * scrolled out of view, or motion off, it is a plain step back.
 */
export function travelBackToShop(productId: string, goBack: () => void) {
  const frame = document.querySelector<HTMLElement>('.product-gallery-frame');
  const rect = frame?.getBoundingClientRect();
  const visible = rect && rect.bottom > 0 && rect.top < window.innerHeight;
  if (!frame || !visible || !arm(productId, 'back')) {
    goBack();
    return;
  }

  nameElement(frame, productId);
  let card: HTMLElement | null = null;
  const transition = document.startViewTransition(async () => {
    const arrived = new Promise<void>((resolve) => { landed = resolve; });
    goBack();
    await Promise.race([arrived, new Promise((resolve) => window.setTimeout(resolve, BACK_WAIT_MS))]);
    landed = null;
    frame.style.viewTransitionName = '';
    card = document.querySelector<HTMLElement>(`[data-card-photo="${CSS.escape(productId)}"]`);
    const spot = card?.getBoundingClientRect();
    if (card && spot && spot.bottom > 0 && spot.top < window.innerHeight) {
      nameElement(card, productId);
      // Its tags, heart and cart fade in as the photo lands on them.
      const face = card.parentElement;
      if (face) {
        face.dataset.photoLanding = '';
        window.setTimeout(() => delete face.dataset.photoLanding, PHOTO_TRAVEL_SETTLE_MS);
      }
    }
  });
  // A skipped animation (hidden tab, window resized) still changes the page.
  transition.ready.catch(() => undefined);
  void transition.finished.catch(() => undefined).then(() => {
    for (const element of [frame, card]) {
      element?.style.removeProperty('view-transition-name');
      element?.style.removeProperty('view-transition-class');
    }
    clearPhotoTravel('back');
  });
}

function nameElement(element: HTMLElement, productId: string) {
  element.style.setProperty('view-transition-name', photoTravelName(productId));
  element.style.setProperty('view-transition-class', 'card-photo');
}

export function currentPhotoTravel(direction: PhotoTravelDirection): string | null {
  if (!travel || travel.direction !== direction) return null;
  return Date.now() - travel.at <= PHOTO_TRAVEL_MAX_AGE_MS ? travel.productId : null;
}

/** Only the trip that has arrived: a new one may already be on its way. */
export function clearPhotoTravel(direction: PhotoTravelDirection) {
  if (travel && travel.direction !== direction) return;
  travel = null;
  if (typeof document === 'undefined') return;
  delete document.documentElement.dataset.photoTravel;
  document.documentElement.style.viewTransitionName = '';
}

/** Is `pathname` the page a photo is travelling to? Its entrance fade would hide the photo. */
export function isPhotoTravelArrival(pathname: string): boolean {
  const path = pathname.replace(/^\/(?:en|es)(?=\/|$)/, '');
  const opening = currentPhotoTravel('open');
  if (opening && path === `/shop/${encodeURI(opening)}`) return true;
  return path === '/shop' && currentPhotoTravel('back') !== null;
}

/** On the item page: note on its history entry that the entry before it is the shop list. */
export function markOpenedFromShop(productId: string) {
  if (openedFrom?.productId !== productId) return;
  window.history.replaceState({ ...window.history.state, [OPENED_FROM_KEY]: openedFrom.href }, '');
  openedFrom = null;
}

/** True when stepping back one entry lands on exactly this shop address. */
export function wasOpenedFromShop(href: string): boolean {
  return window.history.state?.[OPENED_FROM_KEY] === href;
}
