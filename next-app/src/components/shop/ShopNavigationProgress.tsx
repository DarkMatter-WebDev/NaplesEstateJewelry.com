'use client';

// Shared "is a filter/sort/pagination navigation in flight" state for the shop
// list page. Every control that changes the URL (filters, sort, view toggle,
// year slider, per-page select) routes its router.push() through push() below
// instead of calling useRouter() directly, so one lightweight spinner
// (ShopLoadingOverlay) can reflect all of them without each control needing
// its own loading UI.
//
// Why useTransition: router.push() started inside startTransition keeps
// isPending true until the new RSC payload for the changed segment has
// resolved and committed — exactly the window where the page would otherwise
// look frozen. Plain <Link> pagination isn't visible to this useTransition
// (Next.js starts its own internal transition for <Link>), so it's covered
// separately via LinkPendingBridge + useLinkStatus.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { useLinkStatus } from 'next/link';
import { startRouteProgress } from '@/components/layout/RouteProgressBar';
import { currentPhotoTravel, photoBackLanded } from '@/lib/photo-travel';
import { askShopLanding, landPassedResults } from '@/lib/shop-landing';
import { snapshotShopGrid } from '@/lib/shop-reflow';
import { expectShopList, finishShopResume, rememberShopResume, shopResume, shopResumeSettled } from '@/lib/shop-resume';
import {
  clearHistoryShopReturn,
  clearRequestedShopReturn,
  markHistoryShopReturn,
  readHistoryShopReturn,
  readRequestedShopReturn,
  rememberShopReturn,
  rememberShopUnload,
  takeShopUnload,
} from '@/lib/shop-return';

interface ShopNavigationContextValue {
  isPending: boolean;
  getSearchParams: (fallback: string) => URLSearchParams;
  push: (href: string, options?: { scroll?: boolean; reflow?: boolean; keepPlace?: boolean }) => void;
  reportLinkPending: (pending: boolean) => void;
}

const ShopNavigationContext = createContext<ShopNavigationContextValue | null>(null);

export function ShopNavigationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isTransitionPending, startTransition] = useTransition();
  const [isLinkPending, setIsLinkPending] = useState(false);
  const pendingHrefRef = useRef<string | null>(null);

  const getSearchParams = useCallback((fallback: string) => {
    const source = pendingHrefRef.current;
    if (source != null) {
      const query = source.includes('?') ? source.split('?')[1].split('#')[0] : '';
      return new URLSearchParams(query);
    }
    return new URLSearchParams(fallback);
  }, []);

  const push = useCallback(
    (href: string, options?: { scroll?: boolean; reflow?: boolean; keepPlace?: boolean }) => {
      const currentHref = typeof window === 'undefined'
        ? null
        : `${window.location.pathname}${window.location.search}`;
      pendingHrefRef.current = href === currentHref ? null : href;
      // Filter reflow (owner, 2026-12-21): note where every card is now, so the
      // grid can glide them to their new places once the new list arrives.
      // Paging passes reflow: false (it jumps to the top of the results).
      if (href !== currentHref && options?.reflow !== false) snapshotShopGrid(href);
      // A shorter list must not leave the visitor at the footer (lib/shop-landing.ts).
      if (href !== currentHref && options?.reflow !== false) askShopLanding(href, options?.keepPlace);
      // If this turns into a full page load, the place is carried over (lib/shop-resume.ts).
      if (href !== currentHref && options?.reflow !== false) expectShopList(href);
      // Every shop control reaches the router through here, and none of them is
      // an anchor the global click listener could see — so this is the one place
      // the top progress bar can learn that a filter/sort/view/pagination
      // navigation just started. It no-ops when href is where we already are.
      startRouteProgress(href);
      const routerOptions = options?.scroll === undefined ? undefined : { scroll: options.scroll };
      startTransition(() => {
        router.push(href, routerOptions);
      });
    },
    [router, startTransition],
  );

  const reportLinkPending = useCallback((pending: boolean) => {
    setIsLinkPending(pending);
  }, []);

  useEffect(() => {
    if (!isTransitionPending) pendingHrefRef.current = null;
  }, [isTransitionPending]);

  const value: ShopNavigationContextValue = {
    isPending: isTransitionPending || isLinkPending,
    getSearchParams,
    push,
    reportLinkPending,
  };

  return (
    <ShopNavigationContext.Provider value={value}>
      {children}
    </ShopNavigationContext.Provider>
  );
}

export function useShopNavigation(): ShopNavigationContextValue {
  const ctx = useContext(ShopNavigationContext);
  if (!ctx) {
    throw new Error('useShopNavigation must be used within a ShopNavigationProvider');
  }
  return ctx;
}

// Render as a child of a <Link> to mirror that link's pending state into the
// shared context. Renders nothing.
export function LinkPendingBridge() {
  const { reportLinkPending } = useShopNavigation();
  const { pending } = useLinkStatus();

  useEffect(() => {
    reportLinkPending(pending);
    return () => reportLinkPending(false);
  }, [pending, reportLinkPending]);

  return null;
}

const HOLD_SPOT_MS = 1500;
const USER_MOVES = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
const ITEM_PATH = /^(?:\/es)?\/shop\/[^/]+$/;

// Keeps a visitor's place in the list (owner, 2026-12-20). Leaving for an item,
// from a card or from the Saved/Cart panels, records the spot; coming back by the
// Back to Shop link, the Back button, a swipe or a refresh restores it.
export function ShopScrollRestoration() {
  useEffect(() => {
    // Capture phase: the spot is read before any link or panel reacts.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a');
      if (!link || link.origin !== window.location.origin) return;
      markHistoryShopReturn();
      if (ITEM_PATH.test(link.pathname)) rememberShopReturn();
    };
    // Back on a page the browser kept whole: its position is already right.
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      clearHistoryShopReturn();
      takeShopUnload();
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('pagehide', rememberShopUnload); // refresh, or leaving the site
    window.addEventListener('pagehide', rememberShopResume); // a filter that reloads the page
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('pagehide', rememberShopUnload);
      window.removeEventListener('pagehide', rememberShopResume);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);

  // A photo is shrinking back into its card: the list must be at its spot, and drawn
  // in full, before the browser takes the picture the photo lands on. The effect
  // below still holds the spot afterwards.
  useLayoutEffect(() => {
    if (currentPhotoTravel('back') === null) return;
    document.querySelector('.shop-entry-reveal')?.closest('main')?.classList.add('shop-repeat-visit');
    const scrollY = readRequestedShopReturn() ?? readHistoryShopReturn();
    if (scrollY != null) window.scrollTo({ top: scrollY, behavior: 'instant' });
    photoBackLanded();
  }, []);

  // A filter tap reloaded the page: straight back to the spot, without the entrance.
  useLayoutEffect(() => {
    const resume = shopResume();
    if (!resume) return;
    document.querySelector('.shop-entry-reveal')?.closest('main')?.classList.add('shop-repeat-visit');
    window.scrollTo({ top: resume.scrollY, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const unloadY = takeShopUnload();
    const resume = shopResume();
    const scrollY = resume?.scrollY ?? readRequestedShopReturn() ?? readHistoryShopReturn() ?? unloadY;
    if (scrollY == null) return;

    // The list settles just after it appears (on phones the filter placeholder
    // collapses by about 400px), so hold the spot briefly, or until the visitor moves.
    const restore = () => {
      window.scrollTo({ top: scrollY, behavior: 'instant' });
      if (resume && shopResumeSettled(resume)) landPassedResults();
    };
    const settling = new ResizeObserver(restore);
    const release = () => {
      settling.disconnect();
      window.clearTimeout(releaseTimer);
      USER_MOVES.forEach((name) => window.removeEventListener(name, release));
    };
    const releaseTimer = window.setTimeout(release, HOLD_SPOT_MS);
    USER_MOVES.forEach((name) => window.addEventListener(name, release, { passive: true }));

    let secondFrame: number | undefined;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        restore();
        settling.observe(document.body);
        clearRequestedShopReturn();
        clearHistoryShopReturn();
      });
    });

    return () => {
      release();
      finishShopResume();
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, []);

  return null;
}

// Announce filter/sort/view/pagination waits to assistive technology.
//
// ⚠️ This used to ALSO paint a centred spinner overlay. It was removed on
// 2026-08-17, when the global route progress bar started arming on query-only
// navigations (owner: one consistent top loader everywhere). Both fired for a
// single filter click — measured, both true in the same mutation batch — and two
// indicators for one action is worse than either alone. The top bar sits at the
// base of the FIXED header, so it is on screen however far the visitor has
// scrolled down the catalog; that is what made the centred spinner redundant
// rather than merely duplicated.
//
// What stays is the part the bar cannot do: the bar is deliberately
// `aria-hidden` (Next's route announcer covers path changes), and a query-only
// change is not a route change it announces — so without this live region a
// screen-reader user would get no word of the wait at all.
//
// To bring the spinner back, restore the visual markup here; the pending state
// it needs is unchanged.
export function ShopLoadingOverlay() {
  const { isPending } = useShopNavigation();

  return (
    <div className="shop-loading-status" role="status" aria-live="polite">
      {isPending ? 'Loading...' : ''}
      <style>{`
        .shop-loading-status {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
      `}</style>
    </div>
  );
}
