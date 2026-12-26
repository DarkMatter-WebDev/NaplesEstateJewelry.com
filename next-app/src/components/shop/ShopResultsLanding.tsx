'use client';

import { useLayoutEffect } from 'react';
import { landShopResults } from '@/lib/shop-landing';

/** Rendered BEFORE the grid: the page must be in place before the cards start to glide. */
export default function ShopResultsLanding({ listKey }: { listKey: string }) {
  useLayoutEffect(() => landShopResults(), [listKey]);
  return null;
}
