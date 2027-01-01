import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Image from 'next/image';
import SiteHeader from '@/components/layout/SiteHeader';
import BreadcrumbTrail from '@/components/BreadcrumbTrail';
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd';
import SiteFooter from '@/components/layout/SiteFooter';
import TextPhotoBand from '@/components/cta/TextPhotoBand';
import EvalForm from '@/components/free-evaluation/EvalForm';
import { AppIcon } from '@/components/AppIcon';
import ClayMark, { type ClayMarkName } from '@/components/ClayMark';
import ShowroomAddress from '@/components/ShowroomAddress';
import { hoursSegmentsCompact, mapsUrl, phoneHoursLabel } from '@/lib/business-location';
import { getStoreHours } from '@/lib/store-hours';
import { getPublicClosures } from '@/lib/store-closures-server';
import ClosureNotice from '@/components/closures/ClosureNotice';
import { SERVICE_AREAS } from '@/lib/service-areas';
import Link from 'next/link';
import TextUsLink from '@/components/cta/TextUsLink';
import { GOOGLE_REVIEWS_URL, TESTIMONIALS } from '@/lib/testimonials';
import { freeEvaluationReviewsLabel } from '@/lib/google-reviews';
import { getGoogleReviews } from '@/lib/google-reviews-server';
import GoogleWordmark from '@/components/GoogleWordmark';

// Review strip under the hero's Call / Visit buttons (2026-10-31, owner-approved
// mockup "B + Set 1"). Three SHORT reviews shown whole, so nothing here trims a
// customer's words (DECISIONS: "A review is published verbatim or not at all");
// the text comes from TESTIMONIALS, never retyped. Chosen for trust and price —
// the questions a stranger scanning a car magnet has.
const HERO_REVIEW_NAMES = ['Scott Tallent', 'Ruthe Lloyd', 'Judith Lam'];
const HERO_REVIEWS = HERO_REVIEW_NAMES.map((name) => TESTIMONIALS.find((t) => t.name === name)).filter(
  (t): t is (typeof TESTIMONIALS)[number] => Boolean(t),
);

// One photo file, two renders: on phones it sits right after the "I'm Chris"
// paragraph as a 4:3 crop (face on the first screen); from lg it is the square
// in the hero's right column, beside that same paragraph. Same src + sizes on
// both, so the browser fetches the file once.
const OWNER_PHOTO = '/assets/images/pages/chris-owner.webp';
const OWNER_PHOTO_SIZES = '(min-width: 1024px) 42vw, 100vw';

// 2026-09-11 (owner): this page leads with CALLING and VISITING, not with the
// photo form. The free-evaluation calls were the valuable ones, people who
// want one don't want to deal with photos, and they'd rather come in or have
// Chris come out. The form stays, lower down, as the optional route.
//
// Title says "Appraisal" because that is what people search (GSC Aug 1–Sep 9:
// 94 impressions on "apprais…" queries, 0 on "evaluat…"). It is the ESTATE /
// collection angle on purpose: /jewelry-appraisal already owns "Free Jewelry
// Appraisal in Naples, FL", and two pages with one title compete. The URL stays
// /free-evaluation — the GBP booking link and every CTA on the site point here.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isEs = locale === 'es';
  return pageMetadata({
    title: isEs ? 'Tasación Gratuita de Joyas de Herencia — Casa o Salón' : 'Free Estate Jewelry Appraisal — Home or Showroom',
    // ≤ ~155 characters with the phone last (DECISIONS.md, 2026-09-08).
    description: isEs
      ? 'Tasación gratuita y sin compromiso de oro, plata, diamantes, relojes y herencias — en nuestro salón de Naples o en su casa. Llame al (239) 404-8505.'
      : 'Free, no-obligation appraisal of gold, silver, diamonds, watches and whole estates — at our Naples showroom or your home. Call (239) 404-8505.',
    path: '/free-evaluation',
    locale,
  });
}

/** Saved ready-made (2026-12-25 (16)). ⛔ Never read searchParams here: that rebuilt the page on every visit. */
export const dynamic = 'force-static';

interface Props {
  params: Promise<{ locale: string }>;
}

export default async function FreeEvaluationPage({ params }: Props) {
  const { locale } = await params;
  const isEs = locale === 'es';
  // Live showroom hours (admin-editable) — never hardcode days here.
  const hourSegments = hoursSegmentsCompact(await getStoreHours(), isEs);
  const { closures, renderedOn } = await getPublicClosures();
  const googleReviews = await getGoogleReviews();
  const serviceCities = SERVICE_AREAS.map((a) => a.city);
  const cityList = isEs
    ? `${serviceCities.slice(0, -1).join(', ')} y ${serviceCities[serviceCities.length - 1]}`
    : `${serviceCities.slice(0, -1).join(', ')} and ${serviceCities[serviceCities.length - 1]}`;

  // `mark` names a clay illustration in /assets/images/icons, not an AppIcon.
  // These are decorative illustrated marks rather than functional UI icons —
  // see DECISIONS, "Illustrated clay marks are images; UI icons stay Lucide".
  const categories = isEs
    ? [
        { mark: 'chain' as ClayMarkName, href: '/gold-services', label: 'Oro y Cadenas' },
        { mark: 'signet-ring' as ClayMarkName, href: '/diamond-buyers', label: 'Diamantes y Anillos' },
        { mark: 'watch' as ClayMarkName, href: '/watch-buyers', label: 'Relojes' },
        { mark: 'sterling-flatware' as ClayMarkName, href: '/silver-services', label: 'Plata Esterlina' },
        { mark: 'coins' as ClayMarkName, href: '/bullion', label: 'Monedas y Lingotes' },
        { mark: 'heirloom' as ClayMarkName, href: '/estate-services', label: 'Antigüedades y Reliquias' },
      ]
    : [
        { mark: 'chain' as ClayMarkName, href: '/gold-services', label: 'Gold & Chains' },
        { mark: 'signet-ring' as ClayMarkName, href: '/diamond-buyers', label: 'Diamonds & Rings' },
        { mark: 'watch' as ClayMarkName, href: '/watch-buyers', label: 'Watches' },
        { mark: 'sterling-flatware' as ClayMarkName, href: '/silver-services', label: 'Sterling Silver' },
        { mark: 'coins' as ClayMarkName, href: '/bullion', label: 'Coins & Bullion' },
        { mark: 'heirloom' as ClayMarkName, href: '/estate-services', label: 'Antiques & Heirlooms' },
      ];

  const steps = isEs
    ? [
        {
          num: '01',
          title: 'Llame o Pase por el Salón',
          body: 'Llámenos o envíenos un texto al (239) 404-8505, visite el salón en horario de atención o pida una visita a domicilio.',
        },
        {
          num: '02',
          title: 'Clasificamos y Probamos Todo',
          body: 'En nuestro mostrador o en la mesa de su cocina. Probamos, pesamos y explicamos cómo llegamos a cada número — usando precios de oro en vivo, nada oculto.',
        },
        {
          num: '03',
          title: 'Obtiene un Número Honesto',
          body: 'Sepa exactamente cuánto valen sus artículos. Si desea vender, hacemos una oferta el mismo día — efectivo, cheque o transferencia bancaria. Si no, no hay problema.',
        },
      ]
    : [
        {
          num: '01',
          title: 'Call or Stop By',
          body: 'Call or text (239) 404-8505, walk into the showroom during open hours, or ask for a home visit.',
        },
        {
          num: '02',
          title: 'We Sort & Test Everything',
          body: "At our counter or your kitchen table. We test, weigh, and explain how we arrive at each number — using live gold pricing, nothing hidden.",
        },
        {
          num: '03',
          title: 'You Get an Honest Number',
          body: "Know exactly what your items are worth. If you want to sell, we make a same-day offer — cash, check, or wire. If not, no problem at all.",
        },
      ];

  // One crumbs array feeds both the JSON-LD and the visible trail.
  const crumbs = [{ name: isEs ? 'Tasación Gratuita' : 'Free Appraisal', path: '/free-evaluation' }];
  const ownerPhotoAlt = isEs
    ? 'Chris, el propietario, en su mesa de tasación en el salón de Naples, con básculas y una cadena de oro'
    : 'Chris, the owner, at his appraisal table in the Naples showroom, with scales and a gold chain';

  return (
    <>
      <BreadcrumbJsonLd locale={locale} crumbs={crumbs} />
      <SiteHeader />
      {/* data-magnet-landing: with the URL flag from layout.tsx, hides the
          cookie notice for car-magnet scanners on this page only (globals.css). */}
      <main className="site-header-offset" data-magnet-landing>

        {/* Hero — descriptive, no form. This page is built to be SENT to someone
            who is unsure what they have, so the first screen explains the
            service and shows who they would be dealing with. The form moved down
            to its own block below: leading with it read as being asked to hand
            over details before anything had been explained. */}
        <section className="relative overflow-hidden" style={{ background: '#0e0f0f' }}>
          {/* ultrawide-page: a max-w-6xl canvas has to opt into an ultra-wide
              tier — enforced by ultrawide-layout.test.ts, and it matches the
              What We Evaluate section below. */}
          <div className="ultrawide-page container mx-auto px-6 md:px-8 max-w-6xl relative z-10 pt-14 pb-14 md:pt-20 md:pb-20">
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
              <div>
                {/* --color-primary (#735c00) is the LIGHT-surface gold and only
                    reaches ~2.96:1 on this near-black hero — below AA, and it
                    read as dimmed. #f2ca50 is the on-dark gold already used by
                    the kicker, the metal terms and the trust chips below, at
                    12:1. Tinted fill so the pill still reads as a pill now that
                    the border is no longer carrying it alone. */}
                <BreadcrumbTrail locale={locale} crumbs={crumbs} tone="dark" />
                <span
                  className="inline-block text-xs font-bold uppercase tracking-[0.4em] border rounded-full px-4 py-1.5 mb-6"
                  style={{
                    color: '#f2ca50',
                    borderColor: 'rgba(242, 202, 80, 0.38)',
                    background: 'rgba(242, 202, 80, 0.08)',
                    fontFamily: 'var(--font-label)',
                  }}
                >
                  {isEs ? 'Tasación Gratuita · Sin Obligación' : 'Free Appraisal · No Obligation'}
                </span>

                {/* 2026-10-19 (owner, mockup v1): the H1 carries the search
                    phrase; the old headline stays as the line under it. The
                    ESTATE angle is deliberate — /jewelry-appraisal owns "Free
                    Jewelry Appraisal in Naples, FL" and the two must not
                    compete. The non-breaking space keeps "Naples, FL" on one
                    line; `text-balance` evens the three lines on a phone. */}
                <h1
                  className="text-3xl md:text-5xl font-bold mb-3 tracking-tight leading-[1.06] text-balance"
                  style={{ fontFamily: 'var(--font-headline)', color: '#f7f2e7' }}
                >
                  {isEs
                    ? 'Tasación Gratuita de Joyas de Herencia en Naples,\u00a0FL'
                    : 'Free Estate Jewelry Appraisal in Naples,\u00a0FL'}
                </h1>
                <p
                  className="text-xl md:text-[1.7rem] font-bold leading-[1.25] mb-[1.4rem]"
                  style={{ fontFamily: 'var(--font-headline)', color: '#ecdcb0' }}
                >
                  {isEs
                    ? 'Traiga lo que tenga. Le diré exactamente qué es.'
                    : "Bring Whatever You Have. I'll Tell You Exactly What It Is."}
                </p>

                <div className="text-base md:text-lg leading-relaxed" style={{ color: '#d8d1c2' }}>
                  <p className="fe-hero-lede">
                    {isEs
                      ? 'Soy Chris. Llevo más de 15 años tasando joyería de patrimonio en el suroeste de Florida. Traiga su oro, plata, diamantes, relojes, monedas o una colección completa — le diré qué es cada pieza, sin ninguna obligación de vender.'
                      : "I'm Chris. I've spent 15+ years appraising estate jewelry across Southwest Florida. Bring your gold, silver, diamonds, watches, coins, or a whole collection — I'll tell you what each piece is, with no obligation to sell any of it."}
                  </p>
                  {/* Phones only (owner, 2026-10-31: "see my pic when they read
                      'I'm Chris'"). It pushes the gold Call button ~276px lower,
                      which is fine because the pinned Call · Text · Directions bar
                      (contact-bar-paths.ts) is on screen the whole time. */}
                  <div className="lg:hidden mt-5">
                    <Image
                      src={OWNER_PHOTO}
                      alt={ownerPhotoAlt}
                      width={1302}
                      height={1302}
                      priority
                      sizes={OWNER_PHOTO_SIZES}
                      className="fe-owner-photo-crop w-full rounded-2xl"
                      style={{ boxShadow: '0 18px 50px rgba(0,0,0,0.45)' }}
                    />
                  </div>
                  <p className="mt-4">
                    {isEs
                      ? 'Llámeme, pase por el salón o voy a su casa. Colecciones completas son bienvenidas — yo clasifico y pruebo todo por usted.'
                      : "Call me, stop by the showroom, or I'll come to your home. Whole collections welcome — I sort and test everything for you."}
                  </p>

                  <h2 className="fe-hero-kicker mt-7">
                    {isEs ? 'Cada pieza, identificada' : 'Every piece, identified'}
                  </h2>
                  <p>
                    {isEs
                      ? 'No hace falta ordenar nada primero. Traiga la caja entera, el cajón entero, el patrimonio entero. Yo separo lo que es oro y plata de lo que no lo es, y luego le digo exactamente qué es cada pieza:'
                      : "You don't need to sort anything first. Bring the whole box, the whole drawer, the whole estate. I separate what is gold and silver from what isn't, then tell you exactly what each piece is:"}
                  </p>

                  {/* Grouped by metal and ascending within each group, ending
                      open — the list is an illustration of the detail you get
                      back, not the full set of things we handle. */}
                  <dl className="fe-metal-panel mt-4">
                    {(isEs
                      ? [
                          ['Oro', '9k, 10k, 14k, 18k, 22k y más'],
                          ['Plata', 'esterlina .925, europea 800 y 900, plata de monedas'],
                          ['Y lo demás', 'platino, paladio, relleno de oro, chapado, bisutería — se lo digo tal cual'],
                        ]
                      : [
                          ['Gold', '9k, 10k, 14k, 18k, 22k and up'],
                          ['Silver', 'sterling .925, European 800 and 900, coin silver'],
                          ['Everything else', 'platinum, palladium, gold-filled, plated, costume — I tell you straight'],
                        ]
                    ).map(([label, list]) => (
                      <div key={label} className="fe-metal-row">
                        <dt className="fe-metal-term">{label}</dt>
                        <dd className="fe-metal-detail">{list}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="fe-hero-note mt-3">
                    {isEs
                      ? 'Y si aparece algo que no está en esa lista, también se lo identifico — rara vez llega una caja sin alguna sorpresa.'
                      : "And if something turns up that isn't on that list, I'll identify that too — a box rarely arrives without at least one surprise in it."}
                  </p>

                  <p className="fe-hero-closer mt-7">
                    {isEs
                      ? 'Y si no está seguro de qué conservar y qué vender, valoro las piezas una por una para que pueda decidir con números reales delante.'
                      : "And if you're not sure what to keep and what to sell, I'll price pieces individually so you can decide with real numbers in front of you."}
                  </p>
                </div>

                {/* Site button classes, not one-off inline styles. The primary
                    previously painted itself with --color-primary (#735c00) and
                    dark text on top, which reads as a disabled control rather
                    than a call to action. `.gold-button` is the brighter
                    gradient used for every other primary CTA and brings its
                    hover / active / focus-visible states with it. */}
                {/* Centred below lg for the same reason as the trust chips
                    further down: the hero is one stacked column there. */}
                {/* 2026-09-11: calling is primary, the showroom second; the
                    form drops to a quiet text link (it moved down the page). */}
                <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3">
                  <a href="tel:2394048505" className="gold-button" style={{ gap: '0.5rem' }}>
                    <AppIcon name="call" className="text-[1rem]" />
                    {isEs ? 'Llamar (239) 404-8505' : 'Call (239) 404-8505'}
                  </a>
                  <a href="#ways" className="outline-button outline-button-on-dark">
                    {isEs ? 'Visitar el Salón' : 'Visit the Showroom'}
                  </a>
                </div>
                <p className="mt-4 text-sm text-center lg:text-left" style={{ color: '#d7d0c3' }}>
                  {phoneHoursLabel(isEs)}
                </p>
                <p className="mt-2 text-sm text-center lg:text-left" style={{ color: '#d7d0c3' }}>
                  {isEs ? '¿Prefiere escribir? ' : 'Prefer to write? '}
                  <a href="#request" className="underline underline-offset-4" style={{ color: '#f2ca50' }}>
                    {isEs ? 'Envíe una nota rápida ↓' : 'Send a quick note instead ↓'}
                  </a>
                </p>

                <div className="fe-reviews">
                  {/* Admin-edited count (owner, 2026-11-01): "From our 50+ five-star Google reviews". */}
                  {/* The one colour Google logo in this box (owner rule, 2026-11-01). */}
                  <p className="fe-reviews-label">
                    {freeEvaluationReviewsLabel(googleReviews, isEs).split('Google').map((part, i) => (
                      <span key={i}>{i > 0 && <GoogleWordmark height="1.5em" />}{part}</span>
                    ))}
                  </p>
                  <ul className="fe-reviews-list">
                    {HERO_REVIEWS.map((review) => (
                      <li key={review.name} className="fe-review">
                        <blockquote className="fe-review-quote">
                          &ldquo;{isEs ? review.quoteEs : review.quote}&rdquo;
                        </blockquote>
                        <p className="fe-review-by">
                          <span className="fe-review-stars" aria-hidden="true">★★★★★</span>
                          <span className="sr-only">{isEs ? 'Cinco estrellas, ' : 'Five stars, '}</span>
                          {review.name}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="fe-reviews-link">
                    {isEs ? 'Ver todas las reseñas en Google' : 'Read all our reviews on Google'}
                    <span aria-hidden="true"> →</span>
                  </a>
                </div>
              </div>

              {/* From lg only: the square beside the "I'm Chris" paragraph. It
                  replaced a generated placeholder (face out of shot) on
                  2026-10-31; phones get the 4:3 copy inside the text column. */}
              <div className="relative hidden lg:block">
                <Image
                  src={OWNER_PHOTO}
                  alt={ownerPhotoAlt}
                  width={1302}
                  height={1302}
                  priority
                  sizes={OWNER_PHOTO_SIZES}
                  className="w-full h-auto rounded-2xl"
                  style={{ boxShadow: '0 24px 70px rgba(0,0,0,0.45)' }}
                />
              </div>
            </div>

            {/* Trust chips. Centred below lg: the hero is a single stacked
                column there, and a ragged left-aligned wrap (2 / 1 / 1) reads as
                broken rather than deliberate. From lg the hero is two columns
                with everything left-aligned, so the row follows. */}
            <ul className="flex flex-wrap justify-center lg:justify-start gap-2.5 md:gap-3 mt-10">
              {(isEs
                ? ['Sin obligación', 'Colecciones completas bienvenidas', 'En el salón o en su casa', 'Oferta en efectivo el mismo día']
                : ['No obligation', 'Whole collections welcome', 'Showroom or your home', 'Same-day cash offer']
              ).map((chip) => (
                <li
                  key={chip}
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs"
                  style={{
                    border: '1px solid rgba(242,202,80,0.34)',
                    background: 'rgba(242,202,80,0.07)',
                    color: '#ecdcb0',
                    letterSpacing: '0.04em',
                    fontFamily: 'var(--font-label)',
                  }}
                >
                  <AppIcon name="check_circle" className="text-sm" aria-hidden="true" />
                  {chip}
                </li>
              ))}
            </ul>
          </div>
        </section>
        <TextPhotoBand isEs={isEs} />

        {/* Two ways to get the appraisal (2026-09-11, owner-approved mockup).
            Replaces the form in second position: people who want a free
            appraisal would rather call, walk in, or have Chris come out. The
            hours are the live admin schedule; the cities are SERVICE_AREAS. */}
        <section id="ways" className="scroll-mt-24 py-16 md:py-24" style={{ background: 'var(--color-surface-container-low)' }}>
          <div className="container mx-auto px-6 md:px-8 max-w-5xl">
            <div className="text-center mb-10">
              <span
                className="text-xs font-bold uppercase tracking-[0.4em]"
                style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}
              >
                {isEs ? 'Su Tasación Gratuita' : 'Your Free Appraisal'}
              </span>
              <h2
                className="text-3xl md:text-4xl font-bold mt-3 mb-4 tracking-tight"
                style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
              >
                {isEs ? 'Venga a Vernos, o Vamos a Usted' : 'Come to Us, or We Come to You'}
              </h2>
              <p className="text-lg max-w-2xl mx-auto" style={{ color: 'var(--color-on-surface-variant)' }}>
                {isEs
                  ? 'Sin cita ni formularios. Traiga un solo anillo o una herencia completa — clasifico, pruebo y peso todo delante de usted y le explico cada número.'
                  : 'No appointment or forms needed. Bring a single ring or a whole estate — I sort, test and weigh everything in front of you and explain every number.'}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article
                className="flex flex-col gap-4 rounded-2xl p-7 shadow-[0_14px_38px_rgba(38,28,6,0.06)]"
                style={{ background: 'var(--color-surface-container-lowest)' }}
              >
                <span
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{ background: 'rgba(115,92,0,0.08)', color: 'var(--color-primary)' }}
                >
                  <AppIcon name="store" className="text-[1.4rem]" aria-hidden="true" />
                </span>
                <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>
                  {isEs ? 'Visite el Salón' : 'Visit the Showroom'}
                </h3>
                <p className="leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
                  {isEs
                    ? 'Pase durante el horario del salón — no necesita cita. Traiga la caja o el cajón entero; no tiene que ordenar nada primero. Si decide vender, traiga una identificación oficial con foto — Florida la exige cuando compramos metales preciosos. Para colecciones grandes que llevan más tiempo, le recomendamos llamar antes para reservar una cita.'
                    : "Walk in during showroom hours — no appointment needed. Bring the whole box or drawer; you don't have to sort anything first. If you decide to sell, bring a government photo ID — Florida requires it when we buy precious metals. For larger collections that take more time, we recommend calling ahead to book an appointment."}
                </p>
                <div className="text-sm leading-relaxed" style={{ color: 'var(--color-on-surface)' }}>
                  <ShowroomAddress locale={locale} />
                  {hourSegments.length > 0 && (
                    <p className="mt-2" style={{ color: 'var(--color-on-surface-variant)' }}>
                      {hourSegments.map((seg) => `${seg.days} ${seg.times}`).join(' · ')}
                    </p>
                  )}
                  {closures.length > 0 && <ClosureNotice closures={closures} renderedOn={renderedOn} locale={locale} className="mt-3" />}
                </div>
                <div className="mt-auto flex flex-wrap gap-3 pt-2">
                  <a href={mapsUrl()} target="_blank" rel="noopener noreferrer" className="gold-button" style={{ gap: '0.5rem' }}>
                    <AppIcon name="location_on" className="text-[1rem]" />
                    {isEs ? 'Cómo Llegar' : 'Get Directions'}
                  </a>
                  <a href="tel:2394048505" className="outline-button">
                    {isEs ? 'Llamar Antes' : 'Call Ahead'}
                  </a>
                </div>
              </article>

              <article
                className="flex flex-col gap-4 rounded-2xl p-7 shadow-[0_14px_38px_rgba(38,28,6,0.06)]"
                style={{ background: 'var(--color-surface-container-lowest)' }}
              >
                <span
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{ background: 'rgba(115,92,0,0.08)', color: 'var(--color-primary)' }}
                >
                  <AppIcon name="home" className="text-[1.4rem]" aria-hidden="true" />
                </span>
                <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>
                  {isEs ? 'Vamos a Su Casa' : 'We Come to Your Home'}
                </h3>
                <p className="leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
                  {isEs
                    ? 'Para colecciones completas, herencias o piezas que prefiere no trasladar — llevo el equipo de prueba y una báscula calibrada, y clasifico y pruebo todo en la mesa de su cocina.'
                    : "For whole collections, estates, or pieces you'd rather not carry — I bring the testing kit and a calibrated scale and sort and test everything at your kitchen table."}
                </p>
                <ul className="space-y-1.5 text-sm leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
                  <li>
                    <strong style={{ color: 'var(--color-on-surface)' }}>
                      {isEs ? `Visitas gratuitas en ${cityList}` : `Free home visits in ${cityList}`}
                    </strong>
                    {isEs ? ' — y más lejos para colecciones grandes.' : ' — and farther for larger collections.'}
                  </li>
                  <li>
                    {isEs
                      ? 'Ideal para albaceas, mudanzas y joyas y plata esterlina heredadas.'
                      : 'Ideal for executors, downsizing, and inherited jewelry and sterling.'}
                  </li>
                  <li>
                    {isEs
                      ? 'La misma tasación gratuita y la misma oferta sin obligación.'
                      : 'Same free appraisal, same no-obligation offer.'}
                  </li>
                </ul>
                <div className="one-line-link-box mt-auto flex flex-wrap gap-3 pt-2">
                  <a href="tel:2394048505" className="gold-button one-line-button" style={{ gap: '0.5rem', '--label-em': isEs ? 15.2 : 13.6, '--label-icon': '1.55rem' } as CSSProperties}>
                    <AppIcon name="call" className="text-[1rem]" />
                    {isEs ? 'Llame para una Visita a Domicilio' : 'Call to Schedule a Home Visit'}
                  </a>
                </div>
              </article>
            </div>

            {/* Mirrors /jewelry-appraisal: a buying appraisal is not paperwork. */}
            <p className="mt-8 text-center text-sm leading-relaxed max-w-2xl mx-auto" style={{ color: 'var(--color-on-surface-variant)' }}>
              {isEs
                ? '¿Necesita una tasación escrita para su seguro o una sucesión? Es un servicio distinto — se lo diremos con honestidad y le indicaremos un tasador independiente certificado.'
                : 'Need a written appraisal for insurance or probate? That is a different service — we will tell you so honestly and point you to a certified independent appraiser.'}
            </p>
          </div>
        </section>

        {/* What We Evaluate */}
        <section className="py-16 md:py-24" style={{ background: 'var(--color-surface-container-low)' }}>
          <div className="ultrawide-page container mx-auto px-6 md:px-8 max-w-6xl">
            <div className="text-center mb-12">
              <span
                className="text-xs font-bold uppercase tracking-[0.4em]"
                style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}
              >
                {isEs ? 'Lo que Tasamos' : 'What We Appraise'}
              </span>
              <h2
                className="text-3xl md:text-4xl font-bold mt-3 mb-4 tracking-tight"
                style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
              >
                {isEs
                  ? 'Traiga Cualquier Joyería Antigua — Oro, Plata, Patrimonio y Más'
                  : 'Bring Any Old Jewelry — Gold, Silver, Estate & More'}
              </h2>
              <p className="text-lg max-w-2xl mx-auto" style={{ color: 'var(--color-on-surface-variant)' }}>
                {isEs
                  ? 'No es necesario ordenarla primero. Piezas individuales o colecciones enteras — tasamos todo y le damos un número honesto.'
                  : "No need to sort it first. Single pieces or whole unsorted collections — we'll appraise everything and give you one honest number."}
              </p>
            </div>

            {/* Generous row gap because there are no longer cards to separate
                these — the whitespace is the only thing grouping each mark with
                its own label rather than the row below. */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-10 sm:gap-x-8 sm:gap-y-12 max-w-4xl mx-auto">
              {categories.map((cat) => (
                <Link
                  key={cat.label}
                  href={`${isEs ? '/es' : ''}${cat.href}`}
                  className="fe-icon-tile"
                >
                  {/* Deliberately oversized — responsive sizing and the hover
                      tilt live in `.fe-icon-mark` (globals.css). */}
                  <ClayMark name={cat.mark} size={136} className="fe-icon-mark" />
                  <span className="text-sm font-bold leading-tight" style={{ fontFamily: 'var(--font-label)' }}>
                    {cat.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-6 md:px-8 max-w-4xl">
            <div className="text-center mb-12">
              <h2
                className="text-3xl md:text-4xl font-bold mb-4 tracking-tight"
                style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
              >
                {isEs ? 'Cómo Funciona la Tasación Gratuita' : 'How the Free Appraisal Works'}
              </h2>
              <p className="text-lg max-w-2xl mx-auto" style={{ color: 'var(--color-on-surface-variant)' }}>
                {isEs
                  ? 'Simple, rápido y completamente gratuito. Nunca está obligado a vender nada.'
                  : "Simple, fast, and completely free. You're never obligated to sell anything."}
              </p>
            </div>

            <div className="space-y-4">
              {steps.map((step) => (
                <div
                  key={step.num}
                  className="flex flex-col rounded-2xl px-6 py-8 shadow-[0_14px_38px_rgba(38,28,6,0.05)] md:flex-row md:items-center md:px-8"
                  style={{ background: 'var(--color-surface-container-high)' }}
                >
                  <span
                    className="font-bold italic text-4xl md:mr-12 mb-4 md:mb-0 opacity-50"
                    style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-primary)' }}
                  >
                    {step.num}
                  </span>
                  <div className="flex-1">
                    <h4
                      className="text-xl font-bold mb-1"
                      style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
                    >
                      {step.title}
                    </h4>
                    <p style={{ color: 'var(--color-on-surface-variant)' }}>{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What actually happens on the table. The detail here is the point of
            the page: someone who does not know what they own needs to see that
            the sorting is methodical and that nothing gets lumped together. */}
        <section className="py-16 md:py-24" style={{ background: 'var(--color-surface-container-low)' }}>
          <div className="container mx-auto px-6 md:px-8 max-w-4xl">
            <div className="text-center mb-12">
              <span
                className="text-xs font-bold uppercase tracking-[0.4em]"
                style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}
              >
                {isEs ? 'En la Mesa' : 'On the Table'}
              </span>
              <h2
                className="text-3xl md:text-4xl font-bold mt-3 mb-4 tracking-tight"
                style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
              >
                {isEs ? 'Cómo Clasifico Realmente Sus Piezas' : 'How I Actually Sort Through Your Pieces'}
              </h2>
              <p className="text-lg max-w-2xl mx-auto" style={{ color: 'var(--color-on-surface-variant)' }}>
                {isEs
                  ? 'Nada se junta en un solo montón. Esto es exactamente lo que hago, en orden, mientras usted observa — en nuestro mostrador o en la mesa de su cocina.'
                  : 'Nothing gets lumped into one pile. This is exactly what I do, in order, while you watch — at our counter or your kitchen table.'}
              </p>
            </div>

            <ol className="space-y-5">
              {(isEs
                ? [
                    {
                      n: '01',
                      t: 'Primero: qué es metal precioso y qué no',
                      b: 'Antes que nada separo lo que realmente es oro o plata de lo que no lo es. Mucho de lo que llega es chapado, relleno de oro, bañado o simplemente bisutería — y eso está bien, es completamente normal. Uso imán, piedra de toque y prueba ácida para saberlo con certeza, y le digo qué es cada cosa sin rodeos.',
                    },
                    {
                      n: '02',
                      t: 'Después: por pureza, en subcategorías',
                      b: 'El oro se separa por quilataje, de menor a mayor: 9k (habitual en piezas británicas antiguas), 10k, 14k, 18k, 22k y más. La plata se separa en esterlina .925, europea 800 y 900, y plata de monedas. El platino y el paladio van a su propio grupo cuando aparecen. Cada grupo se pesa por separado, porque cada pureza vale distinto por gramo — juntarlos le restaría valor a las mejores piezas.',
                    },
                    {
                      n: '03',
                      t: 'Luego: pesar y calcular contra el spot en vivo',
                      b: 'Cada grupo va a una báscula calibrada delante de usted. Aplico el precio spot en vivo de ese día a la pureza de cada montón y le muestro la cuenta. Nada de números sacados del aire — usted ve el peso, la pureza y el cálculo.',
                    },
                    {
                      n: '04',
                      t: 'Y si no sabe qué conservar: pieza por pieza',
                      b: 'Muchas personas llegan sin saber qué quieren vender y qué quieren guardar. En ese caso valoro las piezas individualmente y le doy un número por cada una, para que pueda separar lo sentimental de lo que quiere convertir en efectivo. Puede quedarse con todo, vender una sola cosa, o vender el lote entero. La decisión es suya y no cambia nada de mi lado.',
                    },
                  ]
                : [
                    {
                      n: '01',
                      t: 'First: what is precious metal and what isn’t',
                      b: 'Before anything else I separate what is genuinely gold or silver from what isn’t. A lot of what comes in is plated, gold-filled, vermeil or simply costume — and that is completely normal, it happens with nearly every box. I use a magnet, a touchstone and acid testing to know for certain, and I tell you straight what each piece is.',
                    },
                    {
                      n: '02',
                      t: 'Then: by purity, into subcategories',
                      b: 'Gold gets separated by karat, lowest to highest: 9k (common in older British pieces), 10k, 14k, 18k, 22k and up. Silver splits into sterling .925, European 800 and 900, and coin silver. Platinum and palladium get their own group when they turn up. Each group is weighed on its own, because each purity is worth a different amount per gram — weighing them together would quietly cost you money on the better pieces.',
                    },
                    {
                      n: '03',
                      t: 'Next: weighed and calculated against live spot',
                      b: 'Every group goes on a calibrated scale in front of you. I apply that day’s live spot price to the purity of each pile and show you the arithmetic. No numbers pulled out of the air — you see the weight, the purity, and the math.',
                    },
                    {
                      n: '04',
                      t: 'And if you’re unsure what to keep: piece by piece',
                      b: 'Plenty of people arrive not knowing what they want to sell and what they want to hold on to. When that’s the case I price pieces individually and give you a number for each one, so you can separate what’s sentimental from what you’d rather turn into cash. Keep everything, sell one thing, or sell the lot — it’s your call and it changes nothing on my end.',
                    },
                  ]
              ).map((row) => (
                <li
                  key={row.n}
                  className="flex flex-col rounded-2xl px-6 py-7 shadow-[0_14px_38px_rgba(38,28,6,0.05)] md:flex-row md:px-8"
                  style={{ background: 'var(--color-surface-container-high)' }}
                >
                  <span
                    className="font-bold italic text-3xl md:mr-10 mb-3 md:mb-0 opacity-50 md:pt-1"
                    style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-primary)' }}
                  >
                    {row.n}
                  </span>
                  <div className="flex-1">
                    <h3
                      className="text-lg font-bold mb-2"
                      style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
                    >
                      {row.t}
                    </h3>
                    <p className="leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
                      {row.b}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <p
              className="mt-10 text-center text-base leading-relaxed max-w-2xl mx-auto"
              style={{ color: 'var(--color-on-surface-variant)' }}
            >
              {isEs
                ? 'Al final sabrá exactamente qué tiene, aunque no venda absolutamente nada. Esa parte siempre es gratis.'
                : 'At the end of it you’ll know exactly what you have, even if you sell none of it. That part is always free.'}
            </p>
          </div>
        </section>

        {/* Trust pillars */}
        <section className="py-16 md:py-24" style={{ background: 'var(--color-surface-container-low)' }}>
          <div className="container mx-auto px-6 md:px-8 max-w-4xl">
            <div className="grid md:grid-cols-3 gap-6 text-center">
              {(isEs
                ? [
                    { mark: 'nocost' as ClayMarkName, title: 'Sin Costo, Sin Trampa', body: 'La tasación es genuinamente gratuita y no tiene ninguna obligación de vender.' },
                    { mark: 'pricing' as ClayMarkName, title: 'Precios de Mercado en Vivo', body: 'El oro y la plata se valoran según los precios spot en tiempo real, mostrados abiertamente.' },
                    { mark: 'private' as ClayMarkName, title: 'Privado y Discreto', body: 'En el salón o en su casa. Sus artículos e información permanecen confidenciales.' },
                  ]
                : [
                    { mark: 'nocost' as ClayMarkName, title: 'No Cost, No Catch', body: 'The appraisal is genuinely free and carries zero obligation to sell.' },
                    { mark: 'pricing' as ClayMarkName, title: 'Live Market Pricing', body: 'Gold and silver are valued against real-time spot prices, shown openly.' },
                    { mark: 'private' as ClayMarkName, title: 'Private & Discreet', body: 'At the showroom or in your home. Your items and information stay confidential.' },
                  ]
              ).map((pillar) => (
                <div key={pillar.title} className="p-6">
                  {/* 72px, not the old 2.2rem/35px: the clay modelling and the
                      float are both invisible at icon size — see DECISIONS.
                      The drop-shadow is what makes the mark read as floating,
                      and it works here because this band is light. */}
                  <ClayMark name={pillar.mark} size={72} className="mb-3 block mx-auto" />
                  <h3
                    className="text-lg font-bold mb-2"
                    style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
                  >
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About Chris */}
        <section
          className="py-16 md:py-24"
          style={{ background: 'var(--color-surface-container-low)', borderTop: '1px solid var(--color-outline-variant)' }}
        >
          <div className="container mx-auto px-6 md:px-8 max-w-5xl">
            <div className="grid md:grid-cols-[280px_1fr] gap-10 md:gap-14 items-center">
              <div className="flex justify-center">
                <Image
                  src="/assets/images/pages/chris-owner.webp"
                  alt={isEs ? 'Chris, propietario de Naples Estate Jewelry' : 'Chris, owner of Naples Estate Jewelry'}
                  width={256}
                  height={256}
                  className="rounded-full object-cover"
                  style={{ width: '12rem', height: '12rem', border: '2px solid color-mix(in srgb, var(--color-primary) 30%, transparent)', boxShadow: '0 24px 60px rgba(0,0,0,0.4)' }}
                />
              </div>
              <div className="text-center md:text-left">
                <span
                  className="text-xs font-bold uppercase tracking-[0.4em]"
                  style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}
                >
                  {isEs ? 'Hable con un Experto Real' : 'Talk to a Real Expert'}
                </span>
                <h2
                  className="text-2xl md:text-3xl font-bold mt-3 mb-4 tracking-tight"
                  style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
                >
                  {isEs ? "Tratará Directamente con Chris" : "You'll Deal Directly With Chris"}
                </h2>
                <p className="text-lg leading-relaxed mb-6" style={{ color: 'var(--color-on-surface-variant)' }}>
                  {isEs
                    ? 'Sin centros de llamadas, sin intermediarios. Con más de 15 años tasando joyería de patrimonio en todo el suroeste de Florida, Chris revisa personalmente cada pieza y explica exactamente cómo llega a cada número — para que pueda tomar una decisión informada sin ninguna presión.'
                    : "No call centers, no middlemen. With 15+ years appraising estate jewelry across Southwest Florida, Chris personally reviews every piece and explains exactly how he reaches each number — so you can make an informed decision with zero pressure."}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start items-center">
                  <a href="tel:2394048505" className="gold-button">
                    {isEs ? 'Llame a Chris' : 'Call Chris'}
                  </a>
                  {/* The button above only dials; this one really texts (2026-09-20). */}
                  <TextUsLink isEs={isEs} opening="seller" className="outline-button" style={{ gap: '0.5rem' }}>
                    {isEs ? 'Texto a Chris' : 'Text Chris'}
                  </TextUsLink>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* The form — the optional route since 2026-09-11 (it led the page
            before). Photos stay optional; the fields are unchanged. */}
        <section id="request" className="scroll-mt-24 py-14 md:py-20" style={{ background: '#141616' }}>
          <div className="container mx-auto px-6 md:px-8 max-w-3xl">
            <div className="text-center mb-8">
              <h2
                className="text-2xl md:text-3xl font-bold mb-3 tracking-tight"
                style={{ fontFamily: 'var(--font-headline)', color: '#f7f2e7' }}
              >
                {isEs ? '¿Prefiere Escribir? Envíe una Nota Rápida' : 'Prefer to Write? Send a Quick Note'}
              </h2>
              <p className="text-base leading-relaxed" style={{ color: '#c9c2b3' }}>
                {isEs
                  ? 'Cuéntenos qué tiene y cuál es el mejor momento para llamarle — le devolvemos la llamada. Las fotos son opcionales y nos dan un primer vistazo antes de que venga.'
                  : "Tell us what you have and the best time to reach you — we'll call you back. Photos are optional, and they give us a first look before you come in."}
              </p>
            </div>
            <EvalForm locale={locale} submitted={false} />
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20 md:py-28">
          <div className="container mx-auto px-6 md:px-8 max-w-4xl text-center">
            <h2
              className="text-4xl md:text-5xl font-bold mb-6 tracking-tight"
              style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
            >
              {isEs ? 'Descubra Cuánto Vale' : "Find Out What It's Worth"}
            </h2>
            <p className="text-lg mb-10 max-w-2xl mx-auto" style={{ color: 'var(--color-on-surface-variant)' }}>
              {isEs
                ? 'Solo toma una llamada — o pase por el salón. Nunca hay presión para vender.'
                : "It only takes a phone call — or stop by the showroom. There's never any pressure to sell."}
            </p>
            {/* 2026-09-11: "Request a Call" (another form, on /contact) became
                directions — the page's routes are now call or visit. */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center flex-wrap">
              <a href="tel:2394048505" className="gold-button">
                (239) 404-8505
              </a>
              <a href={mapsUrl()} target="_blank" rel="noopener noreferrer" className="outline-button">
                {isEs ? 'Cómo Llegar' : 'Get Directions'}
              </a>
            </div>
            <p className="mt-5 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
              {phoneHoursLabel(isEs)}
            </p>
          </div>
        </section>

      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
