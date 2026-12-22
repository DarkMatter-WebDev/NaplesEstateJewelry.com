'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import CartButton from '@/components/shop/CartButton';
import WishlistButton from '@/components/shop/WishlistButton';
import { LiveItemPrice } from '@/components/shop/LivePrices';
import { AppIcon } from '@/components/AppIcon';
import type { CartItem } from '@/context/CartContext';
import type { WishlistItem } from '@/context/WishlistContext';
import { STICKY_BAR_ANCHOR_ATTR, stickyBarFallDistance, stickyBarShouldShow } from '@/lib/product-sticky-bar';

type LivePriceProps = Parameters<typeof LiveItemPrice>[0];

/**
 * Product page sticky action bar (owner, 2026-12-21 (9), "Build A").
 * Phone: photo · price + name · round Call · Add to Cart.
 * Computer (768px+): photo · name + price · Call (239) 404-8505 · Make an Offer
 * (items that take offers) · Save · Add to Cart.
 * Sold / not for sale: Inquire + Call. "Confirm availability" pieces: Check
 * Availability (CartButton's own branch). Comes in once the page's main button
 * is half under the header and stays to the very bottom of the page
 * (lib/product-sticky-bar.ts); hidden for print.
 *
 * Motion (owner, 2026-12-21 (10), sticky bar mockup 5, "P6"): coming in, the bar
 * starts just under the header — where the buttons went — fading in as it moves
 * and gliding down to the bottom (about 1 s). Leaving, it never flies back up: it
 * sinks slowly off the bottom edge (about 0.65 s). `--sticky-bar-fall` is the
 * distance from the header to the bar's resting place, measured each time it comes in.
 */
export default function ProductStickyBar({
  title,
  image,
  cartItem,
  wishlistItem,
  price,
  isPurchasable,
  offerHref,
  inquireHref,
  locale,
}: {
  title: string;
  image: string | null;
  cartItem: CartItem;
  wishlistItem: WishlistItem;
  price: Omit<LivePriceProps, 'locale'>;
  isPurchasable: boolean;
  offerHref: string | null;
  inquireHref: string;
  locale: string;
}) {
  const isEs = locale === 'es';
  // 'hidden' before it has ever come in (no animation on page load), then 'in' / 'out'.
  const [state, setState] = useState<'hidden' | 'in' | 'out'>('hidden');
  const barRef = useRef<HTMLDivElement>(null);
  const wasShown = useRef(false);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const anchor = document.querySelector(`[${STICKY_BAR_ANCHOR_ATTR}]`);
      if (!anchor) { wasShown.current = false; setState((prev) => (prev === 'in' ? 'out' : prev)); return; }
      // The main button = the block's first button (Add to Cart / Check Availability / Inquire).
      const button = (anchor.firstElementChild ?? anchor).getBoundingClientRect();
      const header = document.querySelector('header');
      const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
      const show = stickyBarShouldShow({ buttonTop: button.top, buttonBottom: button.bottom, headerBottom });
      const bar = barRef.current;
      // Measured once, as it starts to come in, so a scroll mid-fall never shifts it.
      if (show && !wasShown.current && bar) {
        bar.style.setProperty('--sticky-bar-fall', `${stickyBarFallDistance(headerBottom, window.innerHeight, bar.offsetHeight)}px`);
      }
      wasShown.current = show;
      // Only a real change moves the bar; it never animates on page load.
      setState((prev) => (show ? 'in' : prev === 'hidden' ? 'hidden' : 'out'));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const shown = state === 'in';

  const callLabel = isEs ? 'Llamar' : 'Call';

  return (
    <>
    {/* Room under the footer for the bar, so its last line is never covered. */}
    <div className="product-sticky-bar-spacer" aria-hidden="true" />
    <div
      ref={barRef}
      className="product-sticky-bar"
      data-state={state}
      aria-hidden={shown ? undefined : true}
      inert={!shown}
      role="region"
      aria-label={isEs ? 'Acciones del producto' : 'Product actions'}
    >
      <div className="product-sticky-bar-inner">
        <div className="product-sticky-bar-item">
          {image && (
            <span className="product-sticky-bar-photo">
              <Image src={image} alt="" fill sizes="48px" className="object-contain" />
            </span>
          )}
          <span className="product-sticky-bar-text">
            <span className="product-sticky-bar-title">{title}</span>
            <span className="product-sticky-bar-price">
              <LiveItemPrice {...price} locale={locale} />
            </span>
          </span>
        </div>
        <div className="product-sticky-bar-actions">
          {/* Phone: round Call icon. Computer: the full number. */}
          <a href="tel:2394048505" className="outline-button product-sticky-bar-call-icon" aria-label={callLabel}>
            <AppIcon name="call" style={{ fontSize: '17px', lineHeight: 1 }} aria-hidden="true" />
          </a>
          <a href="tel:2394048505" className="outline-button product-sticky-bar-wide">
            <AppIcon name="call" style={{ fontSize: '15px', lineHeight: 1 }} aria-hidden="true" />
            (239) 404-8505
          </a>
          {isPurchasable ? (
            <>
              {offerHref && (
                <Link href={offerHref} rel="nofollow" className="outline-button product-sticky-bar-wide">
                  {isEs ? 'Hacer una oferta' : 'Make an Offer'}
                </Link>
              )}
              <span className="product-sticky-bar-wide">
                <WishlistButton item={wishlistItem} variant="button" locale={locale} />
              </span>
              <CartButton item={cartItem} variant="bar" locale={locale} />
            </>
          ) : (
            <Link href={inquireHref} rel="nofollow" className="outline-button">
              {isEs ? 'Consultar' : 'Inquire'}
            </Link>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
