// Tap a shop card → its photo zooms RIGHT AWAY (owner, 2026-12-25 (13), "zoom right
// away"). The item page takes about 0.9–1.6 s to arrive (measured on the live shop),
// and until then only a 2px gold bar moved: "it almost seems like the page is broken".
//
// So the tap draws an opening screen over the shop, under the header: the card's own
// photo grows into its place on the item page, with the name and price the card
// already knows and soft bars for the rest. When the page arrives (`landPhotoOpening`,
// called by the gallery) the screen fades off it and the photo is handed over.
//
// It is plain DOM on <body>, not React state: it must appear in the tap itself, live
// through the page change, and never make React redraw the shop grid.
//
// The screen uses the item page's OWN layout classes, so CSS decides where the photo
// goes. If the page still differs, the photo glides to the real spot at the end.

import { clearPhotoTravel, currentPhotoTravel, PHOTO_TRAVEL_MAX_AGE_MS } from '@/lib/photo-travel';

/** The approved zoom time, the same as Back to Shop (globals.css, "Card photo"). */
export const PHOTO_ZOOM_MS = 700;
const ZOOM_EASE = 'cubic-bezier(0.25, 0.8, 0.25, 1)';
/** The screen covers the shop this fast; the page is never shown before that. */
const COVER_MS = 260;
const UNCOVER_MS = 350;
/** Never hold the photo longer than this for the page's own big photo. */
const BIG_PHOTO_WAIT_MS = 2500;

export interface PhotoOpeningInput {
  productId: string;
  /** The card's photo square. */
  card: HTMLElement;
  /** The file it is showing (`currentSrc`). */
  photo: string;
  title: string;
  price: string;
  /** How many photos the piece has: the small row is only drawn for more than one. */
  photos: number;
  /** From `productPageTheme`. */
  theme: { isDark: boolean; style: Record<string, unknown> };
  /** The item page's big photo, to start loading now. Left out when the card shows another photo. */
  big?: { src: string; srcset?: string; sizes?: string };
  /** Tapped in a side panel (z-50) that is sliding away: the photo flies above it. */
  overPanel?: boolean;
}

interface Opening {
  productId: string;
  root: HTMLElement;
  /** The photo's own layer, over the cover. */
  flight: HTMLElement;
  cover: HTMLElement;
  photo: HTMLElement;
  panel: HTMLElement;
  name: HTMLElement;
  card: HTMLElement;
  target: DOMRect;
  startedAt: number;
  startHref: string;
  zoom: Promise<unknown>;
  landed: boolean;
  reduce: boolean;
  watch: number;
  stop: () => void;
}

let opening: Opening | null = null;

const wait = (ms: number) => new Promise<void>((resolve) => { window.setTimeout(resolve, ms); });
const here = () => window.location.pathname + window.location.search;
const isItemPath = (pathname: string, productId: string) =>
  pathname.replace(/^\/es(?=\/)/, '') === `/shop/${encodeURI(productId)}`;

function el(tag: string, className = '', style: Record<string, string> = {}) {
  const node = document.createElement(tag);
  node.className = className;
  Object.assign(node.style, style);
  return node;
}

const bar = (width: string, height: string, extra = '') =>
  el('div', `photo-opening-bar ${extra}`, { width, height });

/**
 * The square the photo is drawn in, as it looks on screen. A shop card IS that square;
 * the homepage slideshow's cards are taller, and turned away at the sides.
 */
function photoSquare(card: HTMLElement) {
  const box = card.getBoundingClientRect();
  const scale = card.offsetHeight ? box.height / card.offsetHeight : 1;
  const width = Math.min(card.offsetWidth, card.offsetHeight) * scale;
  return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - width) / 2, width };
}

function moveFrom(from: { left: number; top: number; width: number }, to: DOMRect) {
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
}

/** The item page's layout with the name and price in it (shop/[id]/page.tsx). */
function drawPage({ title, price, photos, theme }: PhotoOpeningInput) {
  const page = el('div', `pt-24 md:pt-28 pb-20${theme.isDark ? ' product-page-dark' : ''}`);
  for (const [name, value] of Object.entries(theme.style)) {
    if (name.startsWith('--')) page.style.setProperty(name, String(value));
  }

  const top = el('div', 'ultrawide-page-medium max-w-7xl mx-auto px-4 md:px-8 mb-6');
  // The trail wraps by the length of the name, and that moves the photo, so its real
  // words are laid out here, unseen.
  const trail = el('div', 'breadcrumb-trail mb-3 text-xs tracking-[0.06em]', { fontFamily: 'var(--font-label)', visibility: 'hidden' });
  const list = el('div', 'flex flex-wrap items-center gap-x-2 gap-y-1');
  for (const [index, name] of (document.documentElement.lang === 'es' ? ['Inicio', 'Tienda', title] : ['Home', 'Shop', title]).entries()) {
    const crumb = el('div', 'flex min-w-0 items-center gap-x-2');
    const word = el('span', index === 2 ? 'truncate' : '');
    word.textContent = name;
    crumb.append(word);
    if (index < 2) {
      const mark = el('span');
      mark.textContent = '›';
      crumb.append(mark);
    }
    list.append(crumb);
  }
  trail.append(list);
  const back = el('div', 'flex items-center text-xs font-bold', { visibility: 'hidden', height: '20px' }); // the Share button's height
  back.textContent = '←';
  top.append(trail, back);

  const canvas = el('div', 'ultrawide-page-medium max-w-7xl mx-auto px-4 md:px-8');
  const layout = el('div', 'product-detail-layout');
  const media = el('div', 'product-detail-media flex flex-col gap-3');
  const frame = el('div', 'aspect-square');
  media.append(frame);
  if (photos > 1) {
    const thumbs = el('div', 'flex items-center justify-center gap-2', { height: '72px' });
    thumbs.append(...[0, 1, 2].slice(0, photos).map(() => bar('64px', '64px')));
    media.append(thumbs);
  }

  const info = el('div', 'product-detail-column-info');
  const panel = el('div', 'product-buy-panel flex flex-col gap-5');
  const facts = el('div', 'flex flex-col gap-2');
  // Real lines of type, so they are exactly as tall as the page's.
  const line = (width: string, box: string) => {
    const words = el('div', `photo-opening-bar text-[0.6875rem] font-bold ${box}`, { width });
    words.textContent = '\u00a0';
    return words;
  };
  facts.append(line('5rem', ''), line('min(18rem, 80%)', 'py-0.5'));
  const name = el('div', 'text-xl md:text-[1.75rem] md:text-balance font-bold leading-tight', { fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' });
  name.textContent = title || '\u00a0';
  if (!title) name.classList.add('photo-opening-bar');
  const priceBox = el('div', 'border-t border-b py-4', { borderColor: 'var(--color-outline-variant)' });
  const amount = el('div', 'text-2xl md:text-3xl font-bold', { color: 'var(--color-primary)', fontFamily: 'var(--font-headline)' });
  amount.textContent = price || '\u00a0';
  if (!price) {
    amount.classList.add('photo-opening-bar');
    amount.style.width = '8rem';
  }
  priceBox.append(amount);
  panel.append(facts, name, priceBox, bar('100%', '2.5rem'), bar('100%', '2.25rem'), bar('100%', '7rem'));
  info.append(panel);

  layout.append(media, info);
  canvas.append(layout);
  page.append(top, canvas);
  return { page, frame, panel, name };
}

/**
 * Start the zoom. False = nothing drawn, the tap simply opens the page as before:
 * no connection (the browser shows its own page), or no Web Animations.
 */
export function startPhotoOpening(input: PhotoOpeningInput): boolean {
  if (typeof document === 'undefined' || typeof Element.prototype.animate !== 'function') return false;
  if (navigator.onLine === false) return false;
  removeOpening();

  const { productId, card, theme } = input;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = el('div', 'photo-opening');
  root.setAttribute('aria-hidden', 'true');
  root.dataset.photoOpening = productId;
  const cover = el('div', 'photo-opening-cover', { background: String(theme.style.background) });
  const { page, frame, panel, name } = drawPage(input);
  cover.append(page);
  root.append(cover);
  const flight = el('div', 'photo-opening photo-opening-flight');
  flight.setAttribute('aria-hidden', 'true');
  if (input.overPanel) flight.dataset.overPanel = '';
  document.body.append(root, flight);

  const from = photoSquare(card);
  const target = frame.getBoundingClientRect();
  const photo = el('div', 'photo-opening-photo', {
    left: `${target.left}px`,
    top: `${target.top}px`,
    width: `${target.width}px`,
    height: `${target.height}px`,
    background: window.getComputedStyle(card).backgroundColor,
  });
  const small = document.createElement('img');
  small.alt = '';
  small.decoding = 'sync';
  small.src = input.photo;
  photo.append(small);
  flight.append(photo);

  // The page's big photo starts loading on the tap and sharpens the zoomed one.
  if (input.big) {
    const big = document.createElement('img');
    big.alt = '';
    big.style.opacity = '0';
    if (input.big.sizes) big.sizes = input.big.sizes;
    if (input.big.srcset) big.srcset = input.big.srcset;
    big.src = input.big.src;
    photo.append(big);
    void big.decode().then(() => {
      big.style.opacity = '1';
      if (!reduce) big.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    }, () => undefined);
  }

  cover.animate([{ opacity: 0 }, { opacity: 1 }], { duration: COVER_MS, easing: 'ease-out' });
  const zoom = reduce
    ? photo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: COVER_MS, easing: 'ease-out' })
    : photo.animate([{ transform: moveFrom(from, target) }, { transform: 'none' }], { duration: PHOTO_ZOOM_MS, easing: ZOOM_EASE });
  card.style.opacity = '0';

  // Anything else the visitor does while waiting puts the shop back.
  const onClick = (event: MouseEvent) => {
    const link = (event.target as Element | null)?.closest?.('a');
    if (link && !opening?.landed && !isItemPath(link.pathname, productId)) cancelPhotoOpening();
  };
  const onLeave = () => { if (!opening?.landed) cancelPhotoOpening(); };
  // The browser kept this page whole and came back to it.
  const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) removeOpening(); };
  document.addEventListener('click', onClick, true);
  window.addEventListener('popstate', onLeave);
  window.addEventListener('pageshow', onPageShow);

  let elsewhere = 0;
  const watch = window.setInterval(() => {
    if (!opening || opening.landed) return;
    // The page came without a photo (a removed piece), or a different page came.
    if (here() !== opening.startHref && ++elsewhere > 5) removeOpening();
    else if (Date.now() - opening.startedAt > PHOTO_TRAVEL_MAX_AGE_MS) cancelPhotoOpening();
  }, 100);

  opening = {
    productId, root, flight, cover, photo, panel, name, card, target, reduce, watch,
    startedAt: Date.now(),
    startHref: here(),
    zoom: zoom.finished.catch(() => undefined).then(() => { delete flight.dataset.overPanel; }),
    landed: false,
    stop: () => {
      window.clearInterval(watch);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onLeave);
      window.removeEventListener('pageshow', onPageShow);
    },
  };
  return true;
}

function removeOpening() {
  if (!opening) return;
  opening.stop();
  opening.card.style.removeProperty('opacity');
  opening.root.remove();
  opening.flight.remove();
  opening = null;
}

/** The page is not coming: shrink the photo back into its card. */
export function cancelPhotoOpening() {
  const trip = opening;
  if (!trip || trip.landed) return;
  trip.landed = true;
  trip.root.style.pointerEvents = 'none';
  if (currentPhotoTravel('open') === trip.productId) clearPhotoTravel('open');
  const spot = photoSquare(trip.card);
  // Its panel or pop-up has closed: there is no card to go back to.
  const gone = !spot.width || spot.left >= window.innerWidth || trip.flight.dataset.overPanel !== undefined;
  const options = { duration: trip.reduce ? COVER_MS : PHOTO_ZOOM_MS / 2, easing: ZOOM_EASE, fill: 'forwards' as const };
  trip.cover.animate([{ opacity: 0 }], options);
  const back = trip.photo.animate(
    trip.reduce || gone ? [{ opacity: 0 }] : [{ transform: moveFrom(spot, trip.target) }],
    options,
  );
  void back.finished.catch(() => undefined).then(() => { if (opening === trip) removeOpening(); });
}

/**
 * The item page is in the document (called before its first paint). Uncover it, and
 * swap our photo for its own once that one can be drawn.
 */
export function landPhotoOpening(productId: string, frame: HTMLElement) {
  const trip = opening;
  if (!trip || trip.landed || trip.productId !== productId) return;
  trip.landed = true;
  trip.root.style.pointerEvents = 'none';
  // One photo on screen, not two, while ours is still on its way.
  frame.style.opacity = '0';

  const finish = () => {
    window.removeEventListener('scroll', onScroll);
    frame.style.removeProperty('opacity');
    if (opening === trip) removeOpening();
  };
  // Our photo is fixed to the screen: the moment the visitor scrolls, the page's own takes over.
  const onScroll = () => { if (window.scrollY > 2) finish(); };

  void (async () => {
    await wait(Math.max(0, trip.startedAt + COVER_MS - Date.now()));
    // The page has scrolled itself to the top by now.
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    // The same name on both layers: if the page's sits elsewhere (its facts took a second
    // line), only the page's may show, or the words double.
    const heading = document.querySelector('h1')?.getBoundingClientRect();
    if (!heading || Math.abs(heading.top - trip.name.getBoundingClientRect().top) > 1) trip.panel.style.visibility = 'hidden';
    trip.cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: UNCOVER_MS, easing: 'ease-in-out', fill: 'forwards' });
    await Promise.all([trip.zoom, wait(UNCOVER_MS)]);
    if (opening !== trip) return finish();

    const spot = frame.getBoundingClientRect();
    const off = Math.max(Math.abs(spot.left - trip.target.left), Math.abs(spot.top - trip.target.top), Math.abs(spot.width - trip.target.width));
    if (off > 0.5 && spot.width) {
      await trip.photo.animate([{ transform: 'none' }, { transform: moveFrom(spot, trip.target) }], {
        duration: trip.reduce ? 0 : 180, easing: 'ease-out', fill: 'forwards',
      }).finished.catch(() => undefined);
    }
    const big = frame.querySelector<HTMLImageElement>('[data-layer="0"]');
    await Promise.race([big?.decode().catch(() => undefined), wait(BIG_PHOTO_WAIT_MS)]);
    // `decode` can beat React's own "it has loaded" by a moment.
    await wait(60);
    frame.style.removeProperty('opacity');
    // A card swiped to another photo: melt into the page's first one.
    if (!trip.reduce) await trip.photo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.catch(() => undefined);
    finish();
  })();
}
