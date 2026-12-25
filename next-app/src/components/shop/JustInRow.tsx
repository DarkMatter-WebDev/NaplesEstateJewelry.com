import { hasCardImage, RELATED_COLUMNS, RelatedProductCard } from '@/components/shop/RelatedProductCard';
import { createPublicClient } from '@/lib/supabase/public';
import type { Product, SpotData } from '@/types/product';

/** The four newest pieces for sale, under an empty shop result. Never breaks the page: no row on an error. */
export default async function JustInRow({ spotData, locale }: { spotData: SpotData | null; locale: string }) {
  const { data } = await createPublicClient()
    .from('products')
    .select(RELATED_COLUMNS)
    .eq('status', 'available')
    .order('created_at', { ascending: false })
    .order('sort_order', { ascending: false })
    .limit(12);
  const pieces = ((data ?? []) as unknown as Product[]).filter(hasCardImage).slice(0, 4);
  if (pieces.length === 0) return null;
  const heading = locale === 'es' ? 'Recién llegado' : 'Just in';
  return (
    <section className="mt-9 text-left" aria-label={heading}>
      <h3 className="mb-3 text-lg font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>
        {heading}
      </h3>
      <div className="related-product-grid">
        {pieces.map((piece) => (
          <RelatedProductCard key={piece.id} item={piece} spotData={spotData} locale={locale} />
        ))}
      </div>
    </section>
  );
}
