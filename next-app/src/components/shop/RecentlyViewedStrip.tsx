'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Product, SpotData } from '@/types/product';
import {
  hasCardImage,
  ProductStripSection,
  RELATED_COLUMNS,
  RELATED_COLUMNS_WITHOUT_WIDTH,
  RelatedProductCard,
} from '@/components/shop/RelatedProductCard';
import {
  recentlyViewedCandidates,
  recordRecentlyViewed,
  RECENTLY_VIEWED_SHOWN,
} from '@/lib/recently-viewed';

// "Recently Viewed" row above "You Might Also Like" (owner, 2026-12-20,
// recently-viewed mockup 2). Records this piece as viewed, then shows up to 4
// OTHER pieces this browser looked at, newest first. Only for someone who has
// looked at other pieces: with none (or none still for sale) it renders nothing.
// Read fresh each time: sold pieces drop out, prices are today's.
export default function RecentlyViewedStrip({
  currentId,
  spotData,
  locale,
}: {
  currentId: string;
  spotData: SpotData | null;
  locale: string;
}) {
  const isEs = locale === 'es';
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    const ids = recentlyViewedCandidates(recordRecentlyViewed(currentId), currentId);
    if (ids.length === 0) return;
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const query = (columns: string) => supabase
          .from('products')
          .select(columns)
          .in('id', ids)
          .eq('status', 'available');
        const primary = await query(RELATED_COLUMNS);
        const missingWidth = Boolean(primary.error?.message?.toLowerCase().includes('width_mm'));
        const result = missingWidth ? await query(RELATED_COLUMNS_WITHOUT_WIDTH) : primary;
        if (cancelled || result.error || !result.data) return;
        const byId = new Map(
          (result.data as unknown as Product[]).map((row) => [String(row.id), missingWidth ? { ...row, width_mm: null } : row]),
        );
        const ordered = ids
          .map((id) => byId.get(id))
          .filter((item): item is Product => Boolean(item) && hasCardImage(item as Product))
          .slice(0, RECENTLY_VIEWED_SHOWN);
        setItems(ordered);
      } catch {
        // A merchandising row must never break the product page.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentId]);

  if (items.length === 0) return null;

  return (
    <ProductStripSection
      className="product-strip--recent"
      eyebrow={isEs ? 'Continúe Donde Lo Dejó' : 'Pick Up Where You Left Off'}
      heading={isEs ? 'Vistos Recientemente' : 'Recently Viewed'}
      ariaLabel={isEs ? 'Vistos recientemente' : 'Recently viewed'}
      count={items.length}
    >
      {items.map((item) => (
        <RelatedProductCard key={item.id} item={item} spotData={spotData} locale={locale} />
      ))}
    </ProductStripSection>
  );
}
