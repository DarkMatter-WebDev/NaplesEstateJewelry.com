'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ProductCard from '@/components/shop/ProductCard';
import ProductListRow from '@/components/shop/ProductListRow';
import { SHOP_LIST_ROW_CSS } from '@/components/shop/shop-list-row-css';
import type { Product, SpotData } from '@/types/product';
import { onLayoutAffectingResize } from '@/lib/viewport-resize';
import { playShopReflow } from '@/lib/shop-reflow';

interface Props {
  products: Product[];
  spotData: SpotData | null;
  locale: string;
  hideSoldItemPrices?: boolean;
  variant?: 'classic' | 'modern';
  view?: 'gallery' | 'list';
}

function getShopGridColumnCount() {
  if (typeof window === 'undefined') return 3;

  const width = window.innerWidth;
  if (width >= 2320) return 7;
  if (width >= 1960) return 6;
  if (width >= 1720) return 5;
  if (width >= 1280) return 4;
  if (width >= 768) return 3;
  if (width >= 360) return 2;
  return 1;
}

export default function ShopProductGrid({ products, spotData, locale, hideSoldItemPrices = false, variant = 'classic', view = 'gallery' }: Props) {
  const [columnCount, setColumnCount] = useState(3);
  const containerRef = useRef<HTMLDivElement>(null);
  // Filter reflow (owner, 2026-12-21, "Build C (1.0 s)"): the container lists
  // its product ids in order; after a filter/sort brings a new list, cards
  // that stay glide to their new places (lib/shop-reflow.ts). Runs before
  // paint, so the old positions never flash.
  const reflowIds = products.map((product) => product.id).join('|');
  useLayoutEffect(() => {
    if (containerRef.current) playShopReflow(containerRef.current, view);
  }, [reflowIds, view]);

  useEffect(() => {
    const updateColumnCount = () => {
      setColumnCount(getShopGridColumnCount());
    };

    updateColumnCount();
    // Column count is a pure function of innerWidth, so the in-app-browser
    // toolbar sliding in and out (height-only, fires resize constantly while
    // scrolling) can never change it. Guarding keeps this handler off the
    // scroll path entirely instead of re-running it every frame.
    return onLayoutAffectingResize(updateColumnCount);
  }, []);

  // overflowAnchor 'none', both views: Chrome scrolls by itself when cards above the
  // screen go away; where the page lands is lib/shop-landing.ts's job (2026-12-31 (22)).
  if (view === 'list') {
    return (
      <div ref={containerRef} className="shop-product-list" style={{ overflowAnchor: 'none' }} data-shop-reflow="list" data-reflow-ids={reflowIds}>
        {products.map((product, index) => (
          <ProductListRow
            key={product.id}
            product={product}
            spotData={spotData}
            locale={locale}
            hideSoldItemPrices={hideSoldItemPrices}
            prioritizeImage={index < 4}
          />
        ))}
        <style>{SHOP_LIST_ROW_CSS}</style>
      </div>
    );
  }

  return (
    // alignContent 'start': the filter reflow holds the old grid height for a moment
    // (lib/shop-reflow.ts); without it the rows stretch to fill that height and a lone
    // card grows as tall as the old grid, then squeezes back (2026-12-21 (7)).
    <div
      ref={containerRef}
      className="shop-product-grid grid gap-2 sm:gap-5"
      style={{ alignContent: 'start', overflowAnchor: 'none' }}
      data-shop-reflow="gallery"
      data-reflow-ids={reflowIds}
    >
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          spotData={spotData}
          locale={locale}
          hideSoldItemPrices={hideSoldItemPrices}
          variant={variant}
          prioritizeImage={index < columnCount}
          includeModernStyles={index === 0}
        />
      ))}
      <style>{`
        .shop-product-grid > article {
          content-visibility: auto;
          contain-intrinsic-size: auto 19rem;
        }
        @media (min-width: 768px) {
          .shop-product-grid > article {
            contain-intrinsic-size: auto 20rem;
          }
        }
        @media (min-width: 1536px) {
          .shop-product-grid > article {
            contain-intrinsic-size: auto 24rem;
          }
        }
      `}</style>
    </div>
  );
}
