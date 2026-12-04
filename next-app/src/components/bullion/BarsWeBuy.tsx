import type { CSSProperties } from 'react';
import Image from 'next/image';

// "Bars We Buy" on /bullion (2026-12-02, owner-approved mockup). Its own file so
// the ranking page only gains one import + one line — the /bullion title, H1
// and copy stay exactly as they were.
//
// 2026-12-04 (owner-approved mockup 3): every card shows the owner's own photo
// (cut out, transparent WebP under /assets/images/pages/bars/). The drawn CSS
// bars (`faces`) stay as the fallback for a card without a `photo`. A changed
// photo = a NEW file name (immutable caching); verify RIFF/WEBP.
//
// 2026-12-04 (2): 2 columns until lg (4 narrow columns at 768–1023 broke
// "Name-brand & poured bars" over 4 lines); titles text-balance, bodies
// text-pretty — no one-word last lines.

type Metal = 'gold' | 'silver' | 'platinum';
type Shape = 'minted' | 'cast';

interface Face {
  shape: Shape;
  metal: Metal;
  weight: string;
  en: string;
  es: string;
}

interface BarPhoto {
  /** File under /assets/images/pages/bars/. */
  file: string;
  width: number;
  height: number;
  altEn: string;
  altEs: string;
}

interface BarCard {
  /** The owner's photo; omitted = the two drawn `faces`. */
  photo?: BarPhoto;
  faces: [Face, Face];
  titleEn: string;
  titleEs: string;
  bodyEn: string;
  bodyEs: string;
}

const CARDS: BarCard[] = [
  {
    photo: { file: 'bar-gold-pile.webp', width: 319, height: 320, altEn: 'A handful of PAMP, Valcambi and Argor-Heraeus gold bars', altEs: 'Un puñado de barras de oro PAMP, Valcambi y Argor-Heraeus' },
    faces: [
      { shape: 'minted', metal: 'gold', weight: '1 oz', en: 'FINE GOLD', es: 'ORO FINO' },
      { shape: 'cast', metal: 'gold', weight: '1 kg', en: 'GOLD', es: 'ORO' },
    ],
    titleEn: 'Gold bars', titleEs: 'Barras de oro',
    bodyEn: '1 gram to 1 kilo, any refiner.', bodyEs: 'De 1 gramo a 1 kilo, de cualquier refinería.',
  },
  {
    photo: { file: 'bar-silver-jm-100oz.webp', width: 131, height: 320, altEn: 'Johnson Matthey 100 oz silver bar', altEs: 'Barra de plata Johnson Matthey de 100 oz' },
    faces: [
      { shape: 'minted', metal: 'silver', weight: '10 oz', en: 'FINE SILVER', es: 'PLATA FINA' },
      { shape: 'cast', metal: 'silver', weight: '100 oz', en: 'SILVER', es: 'PLATA' },
    ],
    titleEn: 'Silver bars', titleEs: 'Barras de plata',
    bodyEn: '1 oz, 10 oz, 100 oz and kilo bars.', bodyEs: 'De 1 oz, 10 oz, 100 oz y de kilo.',
  },
  {
    photo: { file: 'bar-platinum-valcambi-1g.webp', width: 227, height: 320, altEn: 'Valcambi 1 gram platinum bar', altEs: 'Barra de platino Valcambi de 1 gramo' },
    faces: [
      { shape: 'minted', metal: 'platinum', weight: '1 oz', en: 'PLATINUM', es: 'PLATINO' },
      { shape: 'minted', metal: 'platinum', weight: '1 oz', en: 'PALLADIUM', es: 'PALADIO' },
    ],
    titleEn: 'Platinum & palladium bars', titleEs: 'Barras de platino y paladio',
    bodyEn: 'Any size, any refiner.', bodyEs: 'Cualquier tamaño, de cualquier refinería.',
  },
  {
    photo: { file: 'bar-silver-poured-monarch.webp', width: 467, height: 320, altEn: 'Monarch Precious Metals 1 oz poured silver bar', altEs: 'Barra de plata fundida Monarch Precious Metals de 1 oz' },
    faces: [
      { shape: 'minted', metal: 'gold', weight: '10 g', en: 'REFINER', es: 'REFINERÍA' },
      { shape: 'cast', metal: 'silver', weight: '5 oz', en: 'POURED', es: 'FUNDIDA' },
    ],
    titleEn: 'Name-brand & poured bars', titleEs: 'Barras de marca y fundidas',
    bodyEn: 'PAMP, Valcambi, Engelhard, Johnson Matthey and more — poured and unbranded bars too.',
    bodyEs: 'PAMP, Valcambi, Engelhard, Johnson Matthey y más; también barras fundidas y sin marca.',
  },
];

const METAL: Record<Metal, CSSProperties> = {
  gold: { background: 'linear-gradient(135deg, #fff3b8, #e9c349 35%, #a8841c 75%, #7a5e0c)', color: '#5a4500' },
  silver: { background: 'linear-gradient(135deg, #ffffff, #d9dbdd 38%, #9da2a6 75%, #73787c)', color: '#3e4246' },
  platinum: { background: 'linear-gradient(135deg, #ffffff, #e4e6ea 38%, #aab0b8 75%, #7d838c)', color: '#3a3f46' },
};

const BAR_SHADOW = '0 8px 14px rgba(38,28,6,0.2), inset 0 0 0 4px rgba(255,255,255,0.28), inset 0 0 0 5px rgba(0,0,0,0.15)';

function DrawnBar({ face, isEs }: { face: Face; isEs: boolean }) {
  const cast = face.shape === 'cast';
  return (
    <div
      className={
        'flex flex-col items-center justify-center font-[family-name:var(--font-headline)] font-bold ' +
        (cast ? 'h-[46px] w-[64px] md:h-[62px] md:w-[92px] rounded-[4px]' : 'h-[78px] w-[44px] md:h-[104px] md:w-[62px] rounded-md')
      }
      style={{
        ...METAL[face.metal],
        boxShadow: BAR_SHADOW,
        clipPath: cast ? 'polygon(8% 0, 92% 0, 100% 100%, 0 100%)' : undefined,
      }}
    >
      <span className="text-xs md:text-base leading-none">{face.weight}</span>
      <span className="mt-1 text-[6.5px] md:text-[8.5px] tracking-[0.14em] text-center leading-tight">{isEs ? face.es : face.en}</span>
      {!cast && <span className="mt-0.5 text-[6px] md:text-[8px] tracking-[0.1em] opacity-85">999.9</span>}
    </div>
  );
}

export default function BarsWeBuy({ isEs }: { isEs: boolean }) {
  return (
    <section id="bars-we-buy" className="scroll-mt-28 py-14 md:py-20">
      <div className="ultrawide-page max-w-6xl mx-auto px-4 md:px-8">
        <div className="mb-10 text-center">
          <span className="text-[#735c00] text-xs font-bold uppercase tracking-[0.4em]">
            {isEs ? 'Barras y Lingotes' : 'Bars & Bullion'}
          </span>
          <h2 className="text-3xl md:text-4xl font-[family-name:var(--font-headline)] font-bold mt-3 mb-3 tracking-tight">
            {isEs ? 'Barras que Compramos' : 'Bars We Buy'}
          </h2>
          <p className="text-[#4d4635] text-sm md:text-base leading-relaxed max-w-2xl mx-auto text-balance">
            {isEs
              ? 'Barras de oro, plata, platino y paladio de cualquier tamaño. Cada barra se pesa y se prueba frente a usted.'
              : 'Gold, silver, platinum and palladium bars of any size. Every bar is weighed and tested in front of you.'}
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
          {CARDS.map((card) => (
            <div
              key={card.titleEn}
              className="rounded-2xl border border-[#d0c5af]/60 bg-white p-4 md:p-6 text-center shadow-[0_14px_38px_rgba(38,28,6,0.06)]"
            >
              {card.photo ? (
                <div className="flex h-[100px] md:h-[128px] items-center justify-center">
                  <Image
                    src={`/assets/images/pages/bars/${card.photo.file}`}
                    alt={isEs ? card.photo.altEs : card.photo.altEn}
                    width={card.photo.width}
                    height={card.photo.height}
                    sizes="(max-width: 767px) 150px, 200px"
                    className="h-auto w-auto max-h-full max-w-full object-contain drop-shadow-[0_6px_10px_rgba(38,28,6,0.18)]"
                  />
                </div>
              ) : (
                <div aria-hidden="true" className="flex h-[100px] md:h-[128px] items-end justify-center gap-2 md:gap-3">
                  <DrawnBar face={card.faces[0]} isEs={isEs} />
                  <DrawnBar face={card.faces[1]} isEs={isEs} />
                </div>
              )}
              <h3 className="mt-3 mb-1.5 font-[family-name:var(--font-headline)] font-bold text-[14px] min-[400px]:text-[15px] md:text-lg text-balance">
                {isEs ? card.titleEs : card.titleEn}
              </h3>
              <p className="text-[#4d4635] text-[13px] md:text-sm leading-snug text-pretty">{isEs ? card.bodyEs : card.bodyEn}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
