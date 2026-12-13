import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import TextPhotoBand from '@/components/cta/TextPhotoBand';
import BreadcrumbTrail from '@/components/BreadcrumbTrail';
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd';
import { AppIcon } from '@/components/AppIcon';
import { phoneHoursLabel } from '@/lib/business-location';
import VisitUsPanel from '@/components/contact/VisitUsPanel';

// /gold-silver-coins — the coins half of the old "Coins and Bullion" ads
// (2026-12-02). Owner-approved Mockup 3: gold, silver and platinum coins we
// buy, with a "Coins We Don't Buy" list so pennies / gold-coloured dollars stop
// costing calls. /bullion keeps bars and bullion and is NOT edited beyond one
// link here (it ranks). The page says coins are bought for their metal and
// that rare dates CAN pay more (owner: "we do sometimes pay higher for rare
// date") — never a promise of collector prices.
//
// Coin photos: public domain — U.S. Mint (PD-USGov), Bibliothèque nationale
// de France (PD) and Daderot (CC0, the 50 pesos), via Wikimedia Commons; credit
// line at the bottom of the page. ONE exception (owner, 2026-12-03): the
// Krugerrand is CC BY-SA 4.0 (Gruener Panda / coininvest.com) — it carries its
// own credit + licence link in that line, which must stay while it is used.
// The gold-round photo (cowboy round, 2026-12-03) is the owner's choice from an
// eBay listing photo (not openly licensed, so no credit line); swap it for the
// shop's own photo of a round when there is one — new file name.
// 2026-12-04 (owner-approved mockup 3): the last four drawn discs became the
// owner's photos (war nickel, Tuvalu silver, platinum Maple Leaf, Stillwater
// palladium round) — sent by WhatsApp, cut out locally. The drawn disc stays
// as the fallback for any card without a `photo`.

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isEs = locale === 'es';
  return pageMetadata({
    title: isEs ? 'Vender Monedas de Oro y Plata en Naples, FL' : 'Sell Gold & Silver Coins in Naples, FL',
    description: isEs
      ? 'Venda monedas de oro, plata y platino en Naples, FL: Águilas, Krugerrands, dólares Morgan, monedas de plata anteriores a 1965 y rondas. Probadas frente a usted, ofertas según el mercado en vivo, fechas raras revisadas y pago el mismo día.'
      : 'Sell gold, silver and platinum coins in Naples, FL: Eagles, Krugerrands, Morgan dollars, pre-1965 silver coins and rounds. Tested in front of you, live-market offers, rare dates checked, and same-day payment.',
    path: '/gold-silver-coins',
    locale,
  });
}

type Metal = 'gold' | 'silver' | 'platinum';

interface Coin {
  /** File under /assets/images/pages/coins/ — omitted = drawn disc. */
  photo?: string;
  altEn?: string;
  altEs?: string;
  /** Disc face (only when there is no photo). */
  top?: string;
  bottomEn?: string;
  bottomEs?: string;
  titleEn: string;
  titleEs: string;
  bodyEn: string;
  bodyEs: string;
}

const GOLD: Coin[] = [
  { photo: 'coin-gold-eagle.webp', altEn: 'American Gold Eagle coin', altEs: 'Moneda Águila de Oro americana', titleEn: 'American Gold Eagles', titleEs: 'Águilas de Oro Americanas', bodyEn: '1 oz, ½, ¼ and 1/10 oz.', bodyEs: '1 oz, ½, ¼ y 1/10 oz.' },
  { photo: 'coin-gold-buffalo.webp', altEn: 'American Gold Buffalo coin', altEs: 'Moneda Búfalo de Oro americana', titleEn: 'American Gold Buffalos', titleEs: 'Búfalos de Oro Americanos', bodyEn: 'Any size, .9999 fine gold.', bodyEs: 'Cualquier tamaño, oro fino .9999.' },
  { photo: 'coin-gold-20.webp', altEn: '1927 Saint-Gaudens $20 gold coin', altEs: 'Moneda de oro Saint-Gaudens de $20 de 1927', titleEn: 'U.S. gold before 1933', titleEs: 'Oro de EE. UU. anterior a 1933', bodyEn: '$2½, $5, $10 and $20 gold pieces.', bodyEs: 'Monedas de oro de $2½, $5, $10 y $20.' },
  { photo: 'coin-krugerrand.webp', altEn: '2017 one-ounce gold Krugerrand', altEs: 'Krugerrand de oro de una onza de 2017', titleEn: 'Krugerrands & Maple Leafs', titleEs: 'Krugerrands y Hojas de Arce', bodyEn: '1 oz, ½, ¼, 1/10 oz and smaller.', bodyEs: '1 oz, ½, ¼, 1/10 oz y más pequeñas.' },
  { photo: 'coin-mexico-50-pesos.webp', altEn: '1921 Mexican 50 pesos gold coin', altEs: 'Moneda de oro mexicana de 50 pesos de 1921', titleEn: 'Other world gold', titleEs: 'Otro oro del mundo', bodyEn: 'Sovereigns, 50 pesos, francs — any size.', bodyEs: 'Soberanos, centenarios de 50 pesos, francos: cualquier tamaño.' },
  { photo: 'coin-gold-round-cowboy.webp', altEn: 'One-ounce gold round with a cowboy on horseback', altEs: 'Ronda de oro de una onza con un vaquero a caballo', titleEn: 'Gold rounds', titleEs: 'Rondas de oro', bodyEn: '1 oz and fractional rounds from any mint.', bodyEs: 'Rondas de 1 oz y fraccionarias de cualquier casa de moneda.' },
];

const SILVER: Coin[] = [
  { photo: 'coin-silver-eagle.webp', altEn: 'American Silver Eagle coin', altEs: 'Moneda Águila de Plata americana', titleEn: 'American Silver Eagles', titleEs: 'Águilas de Plata Americanas', bodyEn: '1 oz, any year.', bodyEs: '1 oz, cualquier año.' },
  { photo: 'coin-morgan.webp', altEn: 'Morgan silver dollar', altEs: 'Dólar de plata Morgan', titleEn: 'Morgan & Peace dollars', titleEs: 'Dólares Morgan y Peace', bodyEn: '1878–1935, 90% silver.', bodyEs: '1878–1935, 90% plata.' },
  { photo: 'coin-silver-90.webp', altEn: '1943 Walking Liberty silver half dollar', altEs: 'Medio dólar de plata Walking Liberty de 1943', titleEn: 'Dimes, quarters & halves', titleEs: 'Dimes, cuartos y medios dólares', bodyEn: 'Dated 1964 or earlier — 90% silver.', bodyEs: 'Fechados en 1964 o antes: 90% plata.' },
  { photo: 'coin-kennedy.webp', altEn: 'Kennedy half dollar', altEs: 'Medio dólar Kennedy', titleEn: 'Kennedy halves 1965–1970', titleEs: 'Medios dólares Kennedy 1965–1970', bodyEn: '40% silver.', bodyEs: '40% plata.' },
  { photo: 'coin-war-nickel-1945.webp', altEn: '1945 Jefferson war nickel', altEs: 'Níquel de guerra Jefferson de 1945', titleEn: 'War nickels', titleEs: 'Níqueles de guerra', bodyEn: '1942–1945, 35% silver.', bodyEs: '1942–1945, 35% plata.' },
  { photo: 'coin-silver-tuvalu.webp', altEn: '2021 Tuvalu one-ounce silver coin', altEs: 'Moneda de plata de una onza de Tuvalu de 2021', titleEn: 'Rounds & world silver', titleEs: 'Rondas y plata del mundo', bodyEn: 'Rounds of any size, Maple Leafs, Britannias.', bodyEs: 'Rondas de cualquier tamaño, Hojas de Arce, Britannias.' },
];

const PLATINUM: Coin[] = [
  { photo: 'coin-platinum-eagle.webp', altEn: 'American Platinum Eagle coin', altEs: 'Moneda Águila de Platino americana', titleEn: 'American Platinum Eagles', titleEs: 'Águilas de Platino Americanas', bodyEn: '1 oz, ½, ¼ and 1/10 oz, any year.', bodyEs: '1 oz, ½, ¼ y 1/10 oz, cualquier año.' },
  { photo: 'coin-platinum-maple.webp', altEn: 'One-ounce platinum Maple Leaf coin', altEs: 'Moneda Hoja de Arce de platino de una onza', titleEn: 'Platinum Maple Leafs', titleEs: 'Hojas de Arce de platino', bodyEn: 'And other world platinum coins.', bodyEs: 'Y otras monedas de platino del mundo.' },
  { photo: 'coin-palladium-stillwater.webp', altEn: 'Stillwater one-ounce palladium round', altEs: 'Ronda de paladio de una onza de Stillwater', titleEn: 'Platinum & palladium rounds', titleEs: 'Rondas de platino y paladio', bodyEn: 'Rounds from any mint.', bodyEs: 'Rondas de cualquier casa de moneda.' },
];

// Drawn disc for coins with no free photo. Inline styles: three one-off
// gradients are not worth global classes.
const DISC: Record<Metal, CSSProperties> = {
  gold: {
    background: 'radial-gradient(circle at 35% 30%, #fff3b8, #e9c349 35%, #a8841c 75%, #7a5e0c)',
    color: '#5a4500',
    boxShadow: 'inset 0 0 0 7px rgba(255,255,255,.25), inset 0 0 0 9px rgba(90,69,0,.35)',
  },
  silver: {
    background: 'radial-gradient(circle at 35% 30%, #ffffff, #d9dbdd 38%, #9da2a6 75%, #73787c)',
    color: '#3e4246',
    boxShadow: 'inset 0 0 0 7px rgba(255,255,255,.35), inset 0 0 0 9px rgba(62,66,70,.35)',
  },
  platinum: {
    background: 'radial-gradient(circle at 35% 30%, #ffffff, #e4e6ea 38%, #aab0b8 75%, #7d838c)',
    color: '#3a3f46',
    boxShadow: 'inset 0 0 0 7px rgba(255,255,255,.35), inset 0 0 0 9px rgba(58,63,70,.35)',
  },
};

function CoinCard({ coin, metal, isEs }: { coin: Coin; metal: Metal; isEs: boolean }) {
  return (
    <div className="rounded-2xl border border-[#d0c5af]/60 bg-white p-4 md:p-6 text-center shadow-[0_14px_38px_rgba(38,28,6,0.06)]">
      {coin.photo ? (
        <Image
          src={`/assets/images/pages/coins/${coin.photo}`}
          alt={isEs ? coin.altEs ?? '' : coin.altEn ?? ''}
          width={320}
          height={320}
          sizes="(max-width: 767px) 96px, 130px"
          className="mx-auto h-24 w-24 md:h-[130px] md:w-[130px] drop-shadow-[0_6px_10px_rgba(38,28,6,0.18)]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="mx-auto my-1.5 flex h-[84px] w-[84px] md:h-[118px] md:w-[118px] flex-col items-center justify-center rounded-full font-[family-name:var(--font-headline)] font-bold"
          style={DISC[metal]}
        >
          <span className="text-[17px] md:text-[22px] leading-none">{coin.top}</span>
          <span className="mt-1 text-[10px] md:text-[11px] tracking-[0.18em]">{isEs ? coin.bottomEs : coin.bottomEn}</span>
        </div>
      )}
      <h3 className="mt-3 mb-1.5 font-[family-name:var(--font-headline)] font-bold text-[14px] min-[400px]:text-[15px] md:text-lg text-balance">
        {isEs ? coin.titleEs : coin.titleEn}
      </h3>
      <p className="text-[#4d4635] text-[13px] md:text-sm leading-snug text-pretty">{isEs ? coin.bodyEs : coin.bodyEn}</p>
    </div>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mb-10 text-center">
      <span className="text-[#735c00] text-xs font-bold uppercase tracking-[0.4em]">{eyebrow}</span>
      <h2 className="text-3xl md:text-4xl font-[family-name:var(--font-headline)] font-bold mt-3 mb-3 tracking-tight">{title}</h2>
      {sub && <p className="text-[#4d4635] text-sm md:text-base leading-relaxed max-w-2xl mx-auto text-balance">{sub}</p>}
    </div>
  );
}

export default async function GoldSilverCoinsPage({ params }: Props) {
  const { locale } = await params;
  const isEs = locale === 'es';
  const p = (path: string) => (isEs ? `/es${path}` : path);

  const crumbs = [{ name: isEs ? 'Vender Monedas de Oro y Plata' : 'Sell Gold & Silver Coins', path: '/gold-silver-coins' }];

  const DONT_BUY = isEs
    ? [
        'Centavos y níqueles comunes',
        'Dimes y cuartos de 1965 en adelante',
        'Dólares dorados (Sacagawea, Presidenciales como John Adams): no contienen oro',
        'Dólares Susan B. Anthony y la mayoría de los Eisenhower',
        'Billetes y estampillas',
        'Fichas y medallas de recuerdo',
      ]
    : [
        'Pennies and regular nickels',
        'Dimes and quarters from 1965 on',
        'Gold-coloured dollars (Sacagawea, Presidential such as John Adams) — they contain no gold',
        'Susan B. Anthony and most Eisenhower dollars',
        'Paper money and stamps',
        'Tokens and souvenir medals',
      ];

  const STEPS = isEs
    ? [
        { t: '1. Clasificar', d: 'Separamos sus monedas por metal y pureza, y revisamos fechas y marcas de ceca por si hay algo raro.' },
        { t: '2. Probar y pesar', d: 'Cada moneda se pesa y se verifica su pureza frente a usted, según el mercado actual en vivo.' },
        { t: '3. Oferta clara y pago', d: 'Revisamos los cálculos antes de que decida. Pago el mismo día en efectivo, cheque o transferencia.' },
      ]
    : [
        { t: '1. Sort', d: 'We separate your coins by metal and purity, and check dates and mint marks for anything rare.' },
        { t: '2. Test & weigh', d: 'Each coin is weighed and checked for purity in front of you, against the current live market.' },
        { t: '3. Clear offer & payment', d: 'We walk through the math before you decide. Payment the same day by cash, check, or wire.' },
      ];

  return (
    <>
      <BreadcrumbJsonLd locale={locale} crumbs={crumbs} />
      <SiteHeader />
      <main className="site-header-offset">

        {/* Hero */}
        <section className="relative overflow-hidden pt-16 pb-16 md:pt-20 md:pb-24 border-b border-white/5">
          <div className="absolute inset-0 z-0">
            <Image
              src="/assets/images/pages/bullion.webp"
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: 'center 52%' }}
              priority
            />
          </div>
          <div className="absolute inset-0 z-0 bg-[#1a1c1c]/60" />
          <div className="max-w-5xl mx-auto px-6 md:px-8 text-center relative z-10">
            <BreadcrumbTrail locale={locale} crumbs={crumbs} tone="dark" align="center" />
            <span className="text-[#e9c349] text-xs font-bold uppercase tracking-[0.4em]">
              {isEs ? 'Compradores de Monedas de Oro, Plata y Platino' : 'Gold, Silver & Platinum Coin Buyers'}
            </span>
            <h1 className="text-4xl md:text-5xl text-white font-[family-name:var(--font-headline)] font-bold mt-4 mb-6 tracking-tight">
              {isEs ? 'Venda sus Monedas de Oro y Plata en Naples' : 'Sell Your Gold & Silver Coins in Naples'}
            </h1>
            <p className="text-lg md:text-xl text-[#d7d0c3] italic max-w-3xl mx-auto leading-relaxed">
              {isEs
                ? 'Compramos monedas de oro, plata y platino. Cada moneda se prueba y se pesa frente a usted, la oferta sigue el mercado en vivo y las fechas raras pueden valer más que su metal. El pago es el mismo día.'
                : 'We buy gold, silver and platinum coins. Each coin is tested and weighed in front of you, the offer follows the live market, and rare dates can be worth more than their metal. Payment is the same day.'}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href={p('/free-evaluation')} className="gold-button">
                {isEs ? 'TASACIÓN GRATUITA' : 'FREE APPRAISAL'}
              </Link>
              <a
                href="tel:2394048505"
                className="outline-button"
                style={{ borderColor: 'rgba(255,255,255,0.48)', color: 'white', background: 'rgba(255,255,255,0.08)', gap: '0.5rem' }}
              >
                <AppIcon name="call" className="text-[1rem]" />
                {isEs ? 'LLAMAR (239) 404-8505' : 'CALL (239) 404-8505'}
              </a>
            </div>
            <p className="mt-4 text-sm text-[#d7d0c3]">{phoneHoursLabel(isEs)}</p>
          </div>
        </section>
        <TextPhotoBand isEs={isEs} />

        {/* Gold */}
        <section className="py-14 md:py-20">
          <div className="max-w-5xl mx-auto px-4 md:px-8">
            <SectionHead
              eyebrow={isEs ? 'Oro' : 'Gold'}
              title={isEs ? 'Monedas de Oro que Compramos' : 'Gold Coins We Buy'}
              sub={isEs ? 'Cualquier tamaño o estado, una moneda o toda una colección.' : 'Any size or condition, one coin or a whole collection.'}
            />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
              {GOLD.map((c) => <CoinCard key={c.titleEn} coin={c} metal="gold" isEs={isEs} />)}
            </div>
          </div>
        </section>

        {/* Silver */}
        <section className="py-14 md:py-20 bg-[#f3f3f3]">
          <div className="max-w-5xl mx-auto px-4 md:px-8">
            <SectionHead
              eyebrow={isEs ? 'Plata' : 'Silver'}
              title={isEs ? 'Monedas de Plata que Compramos' : 'Silver Coins We Buy'}
              sub={isEs ? 'Incluidas las monedas comunes de EE. UU. que en realidad son de plata.' : 'Including the everyday U.S. coins that are really silver.'}
            />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
              {SILVER.map((c) => <CoinCard key={c.titleEn} coin={c} metal="silver" isEs={isEs} />)}
            </div>
          </div>
        </section>

        {/* Platinum + rare dates */}
        <section className="py-14 md:py-20">
          <div className="max-w-5xl mx-auto px-4 md:px-8">
            <SectionHead
              eyebrow={isEs ? 'Platino' : 'Platinum'}
              title={isEs ? 'Monedas de Platino que Compramos' : 'Platinum Coins We Buy'}
              sub={isEs ? 'Monedas y rondas de platino y paladio.' : 'Platinum and palladium coins and rounds.'}
            />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
              {PLATINUM.map((c) => <CoinCard key={c.titleEn} coin={c} metal="platinum" isEs={isEs} />)}
            </div>
            <div className="mt-8 flex flex-col md:flex-row md:items-center gap-1.5 md:gap-5 rounded-2xl border border-[#735c00]/30 border-l-[5px] border-l-[#735c00] bg-white px-6 py-5">
              <span className="shrink-0 font-[family-name:var(--font-headline)] font-bold text-xl text-[#735c00]">
                {isEs ? '¿Fechas raras?' : 'Rare dates?'}
              </span>
              <p className="text-[#4d4635] text-sm md:text-[15px] leading-relaxed text-pretty">
                {isEs
                  ? 'La mayoría de las monedas se compran por su oro, plata o platino. Algunas fechas y marcas de ceca valen más como monedas de colección: revisamos cada fecha y le decimos cuándo una moneda vale más que su metal.'
                  : 'Most coins are bought for their gold, silver or platinum. Some dates and mint marks are worth more as collector coins — we look at every date and tell you when a coin is worth more than its metal.'}
              </p>
            </div>
          </div>
        </section>

        {/* Quick check */}
        <section className="py-14 md:py-20 bg-[#f3f3f3]">
          <div className="max-w-5xl mx-auto px-4 md:px-8">
            <SectionHead eyebrow={isEs ? 'Revisión Rápida' : 'Quick Check'} title={isEs ? '¿Mi Moneda Es de Plata?' : 'Is My Coin Silver?'} />
            <div className="grid md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-[#735c00]/25 bg-white p-6">
                <h3 className="font-[family-name:var(--font-headline)] font-bold text-xl mb-2 text-balance">{isEs ? 'Mire la fecha' : 'Look at the date'}</h3>
                <p className="text-[#4d4635] text-[15px] leading-relaxed text-pretty">
                  {isEs
                    ? <>Los dimes, cuartos y medios dólares de EE. UU. fechados en <strong>1964 o antes</strong> son 90% plata. Los medios dólares Kennedy de 1965 a 1970 son 40% plata.</>
                    : <>U.S. dimes, quarters and half dollars dated <strong>1964 or earlier</strong> are 90% silver. Kennedy halves from 1965 to 1970 are 40% silver.</>}
                </p>
              </div>
              <div className="rounded-2xl border border-[#735c00]/25 bg-white p-6">
                <h3 className="font-[family-name:var(--font-headline)] font-bold text-xl mb-2 text-balance">{isEs ? 'Mire el canto' : 'Look at the edge'}</h3>
                <p className="text-[#4d4635] text-[15px] leading-relaxed text-pretty">
                  {isEs
                    ? <>Una <strong>franja de cobre</strong> en el canto significa que la moneda es de cobre-níquel, no de plata. Las monedas de plata son blancas de lado a lado.</>
                    : <>A <strong>copper stripe</strong> on the edge means the coin is copper-nickel, not silver. Silver coins are white all the way through.</>}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Coins we don't buy */}
        <section className="py-14 md:py-20">
          <div className="max-w-5xl mx-auto px-4 md:px-8">
            <SectionHead
              eyebrow={isEs ? 'Para Ahorrarle un Viaje' : 'To Save You a Trip'}
              title={isEs ? 'Monedas que No Compramos' : "Coins We Don't Buy"}
              sub={isEs
                ? 'Estas normalmente no contienen oro ni plata, así que no podemos hacer una oferta por ellas.'
                : "These usually hold no gold or silver, so we can't make an offer on them."}
            />
            <div className="rounded-2xl border border-[#e5e0d4] bg-white p-6 md:p-7">
              <ul className="list-disc pl-5 md:columns-2 md:gap-10 text-[#4d4635] text-[15px] leading-loose">
                {DONT_BUY.map((item) => <li key={item} className="break-inside-avoid">{item}</li>)}
              </ul>
              <p className="mt-5 rounded-xl bg-[#735c00] px-5 py-4 text-white text-[15px] md:text-base leading-relaxed">
                <strong className="font-[family-name:var(--font-headline)] text-lg">
                  {isEs ? '¿No está seguro? Tráigala de todos modos.' : 'Not sure? Bring it in anyway.'}
                </strong>{' '}
                {isEs
                  ? 'Puede traer lo que quiera: lo revisamos gratis para ver si tiene oro o plata y le decimos qué es. O '
                  : "You're welcome to bring in anything — we'll check it for gold or silver for free and tell you what it is. Or "}
                <Link href={p('/contact')} className="underline underline-offset-2 hover:text-[#e9c349] transition-colors">
                  {isEs ? 'envíe una foto de ambos lados' : 'send a photo of both sides'}
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        {/* How selling works */}
        <section className="py-14 md:py-20 bg-[#f3f3f3]">
          <div className="max-w-5xl mx-auto px-4 md:px-8">
            <SectionHead eyebrow={isEs ? 'Cómo Funciona la Venta' : 'How Selling Works'} title={isEs ? 'Probadas, Pesadas y Explicadas' : 'Tested, Weighed, Explained'} />
            <div className="grid md:grid-cols-3 gap-5">
              {STEPS.map((s) => (
                <div key={s.t} className="rounded-2xl border border-[#d0c5af]/60 bg-white p-6">
                  <h3 className="font-[family-name:var(--font-headline)] font-bold text-lg mb-2 text-balance">{s.t}</h3>
                  <p className="text-[#4d4635] text-sm leading-relaxed text-pretty">{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Visit Us (owner-approved mockup v1, 2026-12-03): the coins ads say
            "Walk-Ins Welcome" and the address, so the page they land on shows
            where, when and Get Directions. The /contact panel itself — keep
            them one component. No "Follow Us" tiles on this call-first page. */}
        <VisitUsPanel locale={locale} showFollow={false} />

        {/* Bars → /bullion */}
        <section className="py-12 md:py-16">
          <div className="max-w-5xl mx-auto px-4 md:px-8">
            <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6 rounded-2xl bg-[#1a1c1c] px-7 py-7 md:px-8 text-[#d7d0c3]">
              <div>
                <h2 className="font-[family-name:var(--font-headline)] font-bold text-2xl text-[#e9c349] mb-1.5">
                  {isEs ? '¿También tiene barras de oro o plata?' : 'Have gold or silver bars too?'}
                </h2>
                <p className="leading-relaxed">
                  {isEs ? 'Barras, lingotes, platino y paladio: vea cómo los compramos.' : 'Bars, bullion, platinum and palladium — see how we buy them.'}
                </p>
              </div>
              <Link
                href={p('/bullion')}
                className="md:ml-auto whitespace-nowrap font-bold text-sm tracking-[0.08em] text-[#e9c349] border-b border-[#e9c349] self-start md:self-auto hover:text-white hover:border-white transition-colors"
              >
                {isEs ? 'VENDER LINGOTES Y BARRAS →' : 'SELL BULLION & BARS →'}
              </Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 md:py-24 bg-[#f3f3f3]">
          <div className="max-w-4xl mx-auto px-6 md:px-8 text-center">
            <h2 className="text-4xl md:text-5xl font-[family-name:var(--font-headline)] font-bold mb-6 tracking-tight">
              {isEs ? '¿Listo para Vender sus Monedas?' : 'Ready to Sell Your Coins?'}
            </h2>
            <p className="text-[#4d4635] text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
              {isEs
                ? 'Envíe fotos de sus monedas para una primera revisión, o tráigalas en nuestro horario.'
                : 'Text photos of your coins for a first look, or bring them in during store hours.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center flex-wrap">
              <Link href={p('/contact')} className="gold-button">
                {isEs ? 'ENVIAR FOTOS AHORA' : 'SEND PHOTOS NOW'}
              </Link>
              <a href="tel:2394048505" className="outline-button">
                {isEs ? 'LLAMAR (239) 404-8505' : 'CALL (239) 404-8505'}
              </a>
            </div>
            <p className="mt-10 text-xs text-[#7a7262]">
              {isEs
                ? 'Imágenes de monedas: Casa de Moneda de los Estados Unidos, Bibliothèque nationale de France y Daderot (dominio público).'
                : 'Coin images: United States Mint, Bibliothèque nationale de France and Daderot (public domain).'}
              {/* CC BY-SA 4.0 requires this credit + the licence link (owner chose
                  this photo 2026-12-03, knowing). Remove only with the photo. */}{' '}
              {isEs ? 'Foto del Krugerrand: Gruener Panda / coininvest.com, ' : 'Krugerrand photo: Gruener Panda / coininvest.com, '}
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/"
                target="_blank"
                rel="noopener noreferrer license"
                className="underline underline-offset-2 hover:text-[#1a1c1c] transition-colors"
              >
                CC BY-SA 4.0
              </a>
              {isEs ? ', recortada.' : ', cropped.'}
            </p>
          </div>
        </section>

      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
