import type { Metadata } from 'next';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import OfferCheckoutClient from '@/components/offers/OfferCheckoutClient';
import OfferUnavailable from '@/components/offers/OfferUnavailable';
import { createServiceClient } from '@/lib/supabase/service';
import { counterBackOptions, findCounterByToken, type CounterBackOptions, type CounterLookup } from '@/lib/offers-server';
import { formatOfferDeadline } from '@/lib/offers';
import { getProductImages } from '@/lib/sales';
import { parseFullName } from '@/lib/person-name';
import { hoursLine } from '@/lib/business-location';
import { getStoreHours } from '@/lib/store-hours';
import { getPublicClosures } from '@/lib/store-closures-server';

interface Props {
  params: Promise<{ locale: string; token: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'es' ? 'Su enlace de compra' : 'Your Buy link',
    robots: { index: false, follow: false },
    // The token is the whole permission — never let it travel in a Referer.
    referrer: 'no-referrer',
  };
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/**
 * /offer/counter/[token] — the private Buy-now link from a counter-offer email
 * (owner, 2026-10-15). One piece, the agreed price, paid at once through the
 * normal checkout route; the link works once and until the deadline the owner
 * picked (2026-11-29: 1–720 hours). On a counter-offer the buyer may instead
 * make a counter-offer back (above their last offer, below the counter).
 */
export default async function CounterOfferPage({ params }: Props) {
  const { locale, token } = await params;
  const isEs = locale === 'es';

  let lookup: CounterLookup = { state: 'missing' };
  let counterBack: CounterBackOptions | null = null;
  try {
    const service = createServiceClient();
    lookup = await findCounterByToken(service, decodeURIComponent(token));
    if (lookup.state === 'live') counterBack = await counterBackOptions(service, lookup.counter.offer);
  } catch (error) {
    console.error('Counter page lookup error:', error);
  }
  const pickupHoursLine = hoursLine(await getStoreHours(), isEs);
  const closures = await getPublicClosures();

  let content;
  if (lookup.state === 'live') {
    const { offer, product } = lookup.counter;
    const name = parseFullName(offer.customer_name);
    const address = offer.shipping_address ?? {};
    content = (
      <OfferCheckoutClient
        mode="counter"
        locale={locale}
        paypalClientId={process.env.PAYPAL_CLIENT_ID ?? null}
        pickupHoursLine={pickupHoursLine}
        closures={closures}
        item={{
          id: product.product.id,
          title: (isEs ? product.product.title_es : null) || product.product.title,
          image: getProductImages(product.product)[0] ?? null,
          listedPrice: product.listedPrice ?? offer.listed_price ?? offer.counter_amount ?? 0,
        }}
        counter={{
          kind: offer.kind === 'availability' ? 'availability' : 'counter',
          token: decodeURIComponent(token),
          amount: offer.counter_amount ?? 0,
          until: formatOfferDeadline(offer.counter_expires_at, isEs),
          note: offer.counter_note,
          counterBack: counterBack?.allowed
            ? { lastOffer: counterBack.lastOffer, counterAmount: counterBack.counterAmount, left: counterBack.left }
            : null,
          prefill: {
            first_name: name.first,
            last_name: name.last,
            email: offer.customer_email,
            phone: offer.customer_phone,
            shippingMethod: offer.shipping_method,
            address_line1: text(address.line1),
            address_line2: text(address.line2),
            city: text(address.city),
            state: text(address.state),
            postal_code: text(address.postal_code),
          },
        }}
      />
    );
  } else if (lookup.kind === 'availability') {
    // Check Availability's Buy link (2026-11-05) — no "counter-offer" words.
    const title = lookup.state === 'sold'
      ? (isEs ? 'Lo sentimos, esta pieza se vendió' : 'Sorry, this piece has sold')
      : lookup.state === 'used'
        ? (isEs ? 'Esta pieza ya se pagó' : 'This piece has been paid for')
        : (isEs ? 'Este enlace de compra venció' : 'This Buy link has expired');
    const body = lookup.state === 'used'
      ? (isEs ? 'Su recibo está en su correo electrónico.' : 'Your receipt is in your email.')
      : (isEs
          ? 'No se le ha cobrado nada. Llámenos o envíenos un texto y vemos si aún está disponible.'
          : 'You have not been charged. Call or text us and we’ll check whether it’s still available.');
    content = <OfferUnavailable isEs={isEs} title={title} body={body} productHref={null} />;
  } else {
    const title = lookup.state === 'sold'
      ? (isEs ? 'Lo sentimos, esta pieza se vendió' : 'Sorry, this piece has sold')
      : lookup.state === 'used'
        ? (isEs ? 'Esta contraoferta ya se pagó' : 'This counter-offer has been paid')
        : lookup.state === 'answered'
          ? (isEs ? 'Recibimos su contraoferta' : 'We have your counter-offer')
          : (isEs ? 'Esta contraoferta ya no está disponible' : 'This counter-offer is no longer available');
    const body = lookup.state === 'used'
      ? (isEs ? 'Su recibo está en su correo electrónico.' : 'Your receipt is in your email.')
      : lookup.state === 'answered'
        ? (isEs
            ? 'Este enlace se cerró cuando nos envió su contraoferta. Le responderemos por correo electrónico.'
            : 'This link closed when you sent us your counter-offer. We’ll answer by email.')
      : (isEs
          ? 'No se le ha cobrado nada. Llámenos si desea hablar de otra pieza o de una nueva oferta.'
          : 'You have not been charged. Call us if you would like to talk about this or another piece.');
    content = <OfferUnavailable isEs={isEs} title={title} body={body} productHref={null} />;
  }

  return (
    <>
      <SiteHeader />
      <main data-keep-left="" className="site-header-offset">{content}</main>
      <SiteFooter locale={locale} />
    </>
  );
}
