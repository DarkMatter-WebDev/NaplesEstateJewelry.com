// "Pulse to confirm" (owner, 2026-12-20, pulse mockup 1 → "Build it").
//
// When a gold, outlined or dark button is clicked or tapped (or pressed with
// Enter/Space, which also fires a click), it springs back a touch past full
// size and a soft gold ring grows out of its edge and fades (~0.55 s). The look
// lives in globals.css (`[data-pulse]`); this only marks the button for one
// play. "Reduce motion" is handled there: no spring, the ring glows in place.

// The shared gold / outlined / dark buttons, plus the gold-looking buttons that
// carry their own styles: header Call Now, homepage Buy / Sell / Visit Us,
// Join the List, and the phones' bottom call bar. Keep in step with the
// `:is(...)` list in globals.css.
export const PULSE_SELECTOR =
  '.gold-button, .outline-button, .dark-button, .nav-cta, .hero-cta, .home-subscriber-join, .shop-clear-button, .mobile-contact-bar a';
/** Longer than the longest pulse animation, so the marks come off after it. */
export const PULSE_CLEAR_MS = 700;

/** The button a click should pulse, or null. Disabled / busy buttons never pulse. */
export function pulseTarget(target: EventTarget | null): HTMLElement | null {
  if (!target || typeof (target as Element).closest !== 'function') return null;
  const el = (target as Element).closest<HTMLElement>(PULSE_SELECTOR);
  if (!el) return null;
  if (el.matches(':disabled, [aria-disabled="true"], [aria-busy="true"]')) return null;
  if (el.closest('[data-no-pulse]')) return null;
  return el;
}

// Homepage Buy / Sell (owner, 2026-12-21, Buy/Sell pulse mockup 1 → "Build
// P1"): those links leave the page at once, so a pulse started on the click was
// never seen. A button marked `data-pulse-early` starts its pulse when the
// finger touches down / the mouse button goes down instead; nothing waits. The
// click that follows does not restart it. ⛔ Never delay a navigation for the
// pulse, and never mark a Call button (it needs no help: it stays on the page).
export const PULSE_EARLY_ATTR = 'data-pulse-early';
/** A click this soon after an early pulse belongs to the same press. */
export const PULSE_EARLY_CLICK_MS = 1000;

/** The marked button a press should pulse right away, or null. */
export function earlyPulseTarget(target: EventTarget | null, button = 0): HTMLElement | null {
  if (button !== 0) return null;
  const el = pulseTarget(target);
  return el && el.hasAttribute(PULSE_EARLY_ATTR) ? el : null;
}

const earlyAt = new WeakMap<HTMLElement, number>();

/** Starts the pulse on the press and remembers when. */
export function playEarlyPulse(el: HTMLElement, now = Date.now()): void {
  earlyAt.set(el, now);
  playPulse(el);
}

/** True when the click is the end of a press that already pulsed (no restart). */
export function clickAlreadyPulsed(el: HTMLElement, now = Date.now()): boolean {
  const at = earlyAt.get(el);
  earlyAt.delete(el);
  return at !== undefined && now - at < PULSE_EARLY_CLICK_MS;
}

const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

/** Plays the pulse once on `el`, restarting it if it is already playing. */
export function playPulse(el: HTMLElement): void {
  const previous = timers.get(el);
  if (previous) clearTimeout(previous);
  el.removeAttribute('data-pulse');
  // The ring is drawn just outside the button by a positioned layer; a button
  // that is not already positioned is made `relative` for the length of the play
  // only, so nothing about its normal layout changes.
  if (getComputedStyle(el).position === 'static') el.setAttribute('data-pulse-pos', '');
  void el.offsetWidth; // restart the animation on a quick second click
  el.setAttribute('data-pulse', '');
  timers.set(
    el,
    setTimeout(() => {
      el.removeAttribute('data-pulse');
      el.removeAttribute('data-pulse-pos');
      timers.delete(el);
    }, PULSE_CLEAR_MS),
  );
}
