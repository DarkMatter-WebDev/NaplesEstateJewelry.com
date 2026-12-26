import type { Metadata } from 'next';
import { generateMetadata as contactMetadata } from '../page';
import ContactPageView from '../contact-page';

/** `/contact?item=<name>` lands here through the proxy: the question form for one piece. */
export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ item?: string | string[] }>;
}

// The same words and canonical address (/contact) as before.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return contactMetadata({ params });
}

export default async function ContactItemPage({ params, searchParams }: Props) {
  const { item } = await searchParams;
  return <ContactPageView locale={(await params).locale} inquiryItem={typeof item === 'string' && item.trim() ? item : null} />;
}
