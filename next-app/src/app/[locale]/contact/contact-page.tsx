import SiteHeader from '@/components/layout/SiteHeader';
import BreadcrumbTrail from '@/components/BreadcrumbTrail';
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd';
import SiteFooter from '@/components/layout/SiteFooter';
import { HeroSection, PageContainer } from '@/components/layout/ResponsiveLayout';
import InquiryForm from '@/components/contact/InquiryForm';
import MessageUsForm from '@/components/contact/MessageUsForm';
import VisitUsPanel from '@/components/contact/VisitUsPanel';
import { getStoreHours } from '@/lib/store-hours';
import { getPublicClosures } from '@/lib/store-closures-server';

/** Shared by `/contact` (saved ready-made) and `/contact?item=` (`item/page.tsx`, through the proxy). */
export default async function ContactPageView({ locale, inquiryItem = null }: { locale: string; inquiryItem?: string | null }) {
  const isEs = locale === 'es';

  // One crumbs array feeds both the JSON-LD and the visible trail.
  const crumbs = [{ name: isEs ? 'Contáctenos' : 'Contact Us', path: '/contact' }];

  return (
    <>
      <BreadcrumbJsonLd locale={locale} crumbs={crumbs} />
      <SiteHeader />
      <main data-keep-left="" className="site-header-offset">
        <div className="max-w-4xl mx-auto px-6 md:px-8 pt-8">
          <BreadcrumbTrail locale={locale} crumbs={crumbs} tone="light" align="center" />
        </div>

        {inquiryItem ? (
          <>
            {/* Hero is kept ONLY for the product-inquiry flow (reached from a product
                page), which needs the heading context. The normal contact page has no
                hero and opens directly with the "Message Us Directly" section. */}
            <HeroSection
              className="border-b text-center"
              style={{ borderColor: 'var(--color-outline-variant)', background: 'var(--color-surface-container-low)' }}
            >
              <PageContainer max="narrow">
                <span
                  className="text-xs font-bold uppercase tracking-[0.4em]"
                  style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}
                >
                  {isEs ? 'Consulta de Artículo' : 'Item Inquiry'}
                </span>
                <h1
                  className="responsive-title-lg font-bold mt-4 mb-6 tracking-tight"
                  style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
                >
                  {isEs ? 'Consultar Sobre Este Artículo' : 'Inquire About This Item'}
                </h1>
                <p className="responsive-copy max-w-2xl mx-auto" style={{ color: 'var(--color-on-surface-variant)' }}>
                  {isEs
                    ? 'Déjenos su nombre y número de teléfono y nos comunicaremos pronto.'
                    : 'Leave your name and phone number and we\'ll be in touch shortly.'}
                </p>
                <div className="responsive-actions justify-center mt-10">
                  <a href="#inquiry-form" className="gold-button">
                    {isEs ? 'Enviar mensaje' : 'Send a message'}
                  </a>
                  <a href="tel:2394048505" className="outline-button">
                    {isEs ? 'Llamar (239) 404-8505' : 'Call (239) 404-8505'}
                  </a>
                </div>
              </PageContainer>
            </HeroSection>

            <div id="inquiry-form">
              <InquiryForm locale={locale} itemName={inquiryItem} submitted={false} />
            </div>
          </>
        ) : (
          <MessageUsForm locale={locale} storeHours={await getStoreHours()} closures={(await getPublicClosures()).closures} />
        )}

        {/* Visit Us — the contact page had no address, no hours and no map
            until 2026-08-17, only a call button and a form. It is the first
            place someone looks for "where are you", so it carries the full
            two-sentence wayfinding line rather than the compact one. */}
        <VisitUsPanel locale={locale} />

      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
