import type { Metadata } from 'next';
import { createPublicClient } from '@/lib/supabase/public';
import { productPageMetadata, ProductPageView } from './product-page';

/**
 * The plain item address, saved ready-made and served from Netlify's network
 * (2026-12-25 (16)): it was built on every visit because it read `?returnTo=`.
 * ⛔ Never read searchParams, cookies or headers here; `?returnTo=` goes to
 * `return/page.tsx` through the proxy. Cleared by `lib/shop-refresh.ts`.
 *
 * `force-static`, not `dynamicParams = false`: see (home)/page.tsx.
 */
export const dynamic = 'force-static';
export const revalidate = 300;
/** The reads themselves are never saved, or a cleared page could be rebuilt from an old row. */
export const fetchCache = 'default-no-store';

interface Props {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateStaticParams() {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('products')
    .select('id')
    .in('status', ['available', 'Available', 'sold', 'Sold'])
    .order('sort_order', { ascending: true });

  return (data ?? []).flatMap((product) => [
    { locale: 'en', id: product.id },
    { locale: 'es', id: product.id },
  ]);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return productPageMetadata({ ...(await params), viewer: 'anyone' });
}

export default async function ProductDetailPage({ params }: Props) {
  return <ProductPageView {...(await params)} viewer="anyone" />;
}
