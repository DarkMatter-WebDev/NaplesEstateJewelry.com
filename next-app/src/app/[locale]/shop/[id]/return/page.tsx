import type { Metadata } from 'next';
import { productPageMetadata, ProductPageView } from '../product-page';

/** `/shop/<id>?returnTo=…` lands here through the proxy: "Back to Orders / Admin", built per visit. */
export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ returnTo?: string | string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const metadata = await productPageMetadata({ ...(await params), viewer: 'personal' });
  return { ...metadata, robots: { index: false, follow: false } };
}

export default async function ProductReturnPage({ params, searchParams }: Props) {
  const { returnTo } = await searchParams;
  return <ProductPageView {...(await params)} viewer="personal" returnTo={typeof returnTo === 'string' ? returnTo : undefined} />;
}
