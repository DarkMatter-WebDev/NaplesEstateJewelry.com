import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import ContactPageView from './contact-page';

/** Saved ready-made (2026-12-25 (16)). ⛔ Never read searchParams here; `?item=` goes to `item/page.tsx`. */
export const dynamic = 'force-static';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isEs = locale === 'es';
  return pageMetadata({
    title: isEs ? 'Contáctenos y Solicite una Cita' : 'Contact Us & Request an Appointment',
    description: isEs
      ? 'Solicite una cita o envíe fotos de joyería, oro, plata, relojes, monedas o antigüedades. 6240 Shirley St, Ste 104, Naples. Llame o envíe un texto al (239) 404-8505.'
      : 'Request an appointment or send photos of jewelry, gold, silver, watches, coins, or antiques. 6240 Shirley St, Ste 104, Naples. Call or text (239) 404-8505.',
    path: '/contact',
    locale,
  });
}

export default async function ContactPage({ params }: Props) {
  return <ContactPageView locale={(await params).locale} />;
}
