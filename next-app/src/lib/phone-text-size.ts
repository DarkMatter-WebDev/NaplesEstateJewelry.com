/*
  Follows the phone's own text size setting (owner, 2026-12-27).
  iPhone: Settings → Accessibility → Display & Text Size → Larger Text.
  Android: Settings → Display → Font size.

  A phone at its normal size gets NOTHING from this: no attribute, no variable,
  so every rule in app/phone-larger-text.css stays off.

  - iPhone/iPad: Safari has no number for it, but text set in the system font
    `-apple-system-body` follows it: 17px is normal, 19 is one step up, 53 the top.
  - Android: `env(preferred-text-scale)` (Chrome 138+). ⛔ Never also add the
    `<meta name="text-scale">` tag: the text would be enlarged twice. Android
    pages opened inside another app ("; wv)") already enlarge their own text.
  - Computers: never. A Mac answers 13px and is not a touch device.
*/

/** Largest enlargement the pages are laid out for. */
export const PHONE_TEXT_MAX = 1.8;
/** Anything below one full step up counts as normal. */
export const PHONE_TEXT_MIN = 1.1;

/** The enlargement for a reading of the phone, or 1 for normal. */
export function phoneTextScale(measuredPx: number, normalPx: number): number {
  const scale = Math.round((measuredPx / normalPx) * 100) / 100;
  return scale >= PHONE_TEXT_MIN ? Math.min(scale, PHONE_TEXT_MAX) : 1;
}

export const PHONE_TEXT_EVENT = 'nej-text-size';

/*
  Runs in <head> before anything is painted, so nobody sees the page change size.
  It stays on `window.__nejTextSize` because React drops the attribute when it
  re-acquires <html> (language switch); PhoneTextSize then calls it again.
*/
export const PHONE_TEXT_SCRIPT = `(window.__nejTextSize=function(){try{var h=document.documentElement,u=navigator.userAgent,i=/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1),a=/Android/.test(u)&&!/; wv\\)/.test(u),s=1;if(i||a){var p=document.createElement('span');p.style.cssText='position:absolute;visibility:hidden;'+(i?'font:-apple-system-body':'font-size:calc(100px*env(preferred-text-scale,1))');h.appendChild(p);s=Math.round(parseFloat(getComputedStyle(p).fontSize)/(i?17:100)*100)/100;h.removeChild(p)}if(s>=${PHONE_TEXT_MIN}){h.style.setProperty('--ts-phone',Math.min(s,${PHONE_TEXT_MAX}));h.setAttribute('data-big-text','')}else{h.style.removeProperty('--ts-phone');h.removeAttribute('data-big-text')}}catch(e){}})()`;
