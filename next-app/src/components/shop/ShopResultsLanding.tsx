'use client';

import { useLayoutEffect } from 'react';
import { landShopResults } from '@/lib/shop-landing';
import { shopListArrived } from '@/lib/shop-resume';

/** Rendered BEFORE the grid: the page must be in place before the cards start to glide. */
export default function ShopResultsLanding({ listKey }: { listKey: string }) {
  useLayoutEffect(() => {
    landShopResults();
    shopListArrived();
  }, [listKey]);
  return null;
}
