'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { PHONE_TEXT_EVENT } from '@/lib/phone-text-size';

declare global {
  interface Window {
    __nejTextSize?: () => void;
  }
}

const isBig = () => document.documentElement.hasAttribute('data-big-text');

const reread = () => {
  window.__nejTextSize?.();
  window.dispatchEvent(new Event(PHONE_TEXT_EVENT));
};

const listen = (changed: () => void) => {
  window.addEventListener(PHONE_TEXT_EVENT, changed);
  return () => window.removeEventListener(PHONE_TEXT_EVENT, changed);
};

/** True when the customer's phone asks for larger text. */
export function usePhoneLargerText() {
  return useSyncExternalStore(listen, isBig, () => false);
}

/*
  A "·" between two facts is left hanging when the larger text wraps there. It is
  hidden with a text highlight, so the words React owns are never edited.
  The rule is added here, not in phone-larger-text.css: the build's CSS reader does
  not know ::highlight() and warns on every page.
*/
let strayDotSheet: CSSStyleSheet | null = null;

function addStrayDotRule() {
  if (!strayDotSheet) {
    strayDotSheet = new CSSStyleSheet();
    strayDotSheet.replaceSync('@media screen{::highlight(stray-dot){color:transparent}}');
  }
  if (!document.adoptedStyleSheets.includes(strayDotSheet)) {
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, strayDotSheet];
  }
}

function hideStrayDots() {
  if (typeof Highlight === 'undefined' || !CSS.highlights) return;
  CSS.highlights.delete('stray-dot');
  const main = isBig() && document.querySelector('main');
  if (!main) return;

  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.data.trim() && !node.parentElement?.closest('script,style')) texts.push(node);
  }
  const middle = (node: Text, at: number) => {
    const range = document.createRange();
    range.setStart(node, at);
    range.setEnd(node, at + 1);
    const box = range.getClientRects()[0];
    return box ? box.top + box.height / 2 : null;
  };
  const neighbour = (index: number, at: number, step: 1 | -1) => {
    for (let i = index, k = at + step; i >= 0 && i < texts.length; ) {
      const data = texts[i].data;
      for (; k >= 0 && k < data.length; k += step) {
        if (data[k].trim()) return middle(texts[i], k);
      }
      i += step;
      k = step > 0 ? 0 : (texts[i]?.data.length ?? 0) - 1;
    }
    return null;
  };

  const stray: Range[] = [];
  texts.forEach((node, index) => {
    for (let at = node.data.indexOf('·'); at >= 0; at = node.data.indexOf('·', at + 1)) {
      const dot = middle(node, at);
      if (dot === null) continue;
      const wraps = ([-1, 1] as const).some((step) => {
        const other = neighbour(index, at, step);
        return other !== null && Math.abs(other - dot) > 14;
      });
      if (!wraps) continue;
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + 1);
      stray.push(range);
    }
  });
  if (!stray.length) return;
  addStrayDotRule();
  CSS.highlights.set('stray-dot', new Highlight(...stray));
}

/** Keeps the page in step with the phone's text size setting. Renders nothing. */
export default function PhoneTextSize() {
  const pathname = usePathname();

  // Before paint: a language switch drops the attribute from <html>.
  useLayoutEffect(reread, []);

  // The customer can change the setting and come back to the open page.
  useEffect(() => {
    const back = () => {
      if (document.visibilityState === 'visible') reread();
    };
    document.addEventListener('visibilitychange', back);
    window.addEventListener('pageshow', back);
    return () => {
      document.removeEventListener('visibilitychange', back);
      window.removeEventListener('pageshow', back);
    };
  }, []);

  useEffect(() => {
    let timers: number[] = [];
    const later = () => {
      timers.forEach(clearTimeout);
      timers = isBig() || CSS.highlights?.has('stray-dot')
        ? [200, 1500].map((ms) => window.setTimeout(hideStrayDots, ms))
        : [];
    };
    later();
    window.addEventListener('resize', later);
    window.addEventListener(PHONE_TEXT_EVENT, later);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('resize', later);
      window.removeEventListener(PHONE_TEXT_EVENT, later);
    };
  }, [pathname]);

  return null;
}
