import { createPublicClient } from '@/lib/supabase/public';
import { inferProductJewelryType, type Product, type SpotData } from '@/types/product';
import {
  hasCardImage,
  ProductStripSection,
  RELATED_COLUMNS,
  RELATED_COLUMNS_WITHOUT_WIDTH,
  RelatedProductCard,
} from '@/components/shop/RelatedProductCard';

// "You might also like" strip for product detail pages (2026-08-04, from the
// mels-treasures.com review). Server-rendered inside the page's existing
// 300-second revalidation window. Per the DECISIONS card-performance
// guidance: one lean query of only the columns the cards and price math
// need, lazy images with accurate sizes, and no virtualization.

// Candidate pool. Larger than the display count so the same-type ranking has
// something to choose from without a second query.
const CANDIDATE_LIMIT = 24;
const DISPLAY_COUNT = 4;

// Columns and the card itself live in RelatedProductCard.tsx, shared with the
// Recently Viewed row (2026-12-20).

type Props = {
  current: Product;
  spotData: SpotData | null;
  locale: string;
};

export default async function RelatedProductsStrip({ current, spotData, locale }: Props) {
  const isEs = locale === 'es';

  const supabase = createPublicClient();
  const query = (columns: string) => supabase
    .from('products')
    .select(columns)
    .eq('status', 'available')
    .eq('category', current.category)
    .neq('id', current.id)
    .order('id')
    .limit(CANDIDATE_LIMIT);

  const primary = await query(RELATED_COLUMNS);
  const missingWidthColumn = Boolean(primary.error?.message?.toLowerCase().includes('width_mm'));
  const fallback = missingWidthColumn ? await query(RELATED_COLUMNS_WITHOUT_WIDTH) : null;
  const result = fallback ?? primary;

  // A merchandising strip must never break the product page.
  if (result.error || !result.data || result.data.length === 0) return null;

  const rows = (result.data as unknown as Product[]).map(
    (row) => (missingWidthColumn ? { ...row, width_mm: null } : row),
  );
  const candidates = rows.filter(hasCardImage);

  // Same inferred type first (a bracelet suggests bracelets), then the rest
  // of the same metal category — stable within each group for a calm page.
  const currentType = inferProductJewelryType(current);
  const related = [
    ...candidates.filter((item) => inferProductJewelryType(item) === currentType),
    ...candidates.filter((item) => inferProductJewelryType(item) !== currentType),
  ].slice(0, DISPLAY_COUNT);

  if (related.length === 0) return null;

  return (
    <ProductStripSection
      eyebrow={isEs ? 'Siga Explorando' : 'Keep Exploring'}
      heading={isEs ? 'También Le Puede Gustar' : 'You Might Also Like'}
      ariaLabel={isEs ? 'Piezas relacionadas' : 'Related pieces'}
    >
      {related.map((item) => (
        <RelatedProductCard key={item.id} item={item} spotData={spotData} locale={locale} />
      ))}
    </ProductStripSection>
  );
}
