import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import PieceLink from '@/components/shop/PieceLink';
import { LiveItemPrice } from '@/components/shop/LivePrices';
import { pricedFields } from '@/lib/pricing';
import { normalizeLegacyLocalImageUrl } from '@/lib/image-url';
import { pickPrimaryImage } from '../../../carousel/lib/carouselConfig';
import {
  inferProductJewelryType,
  productImagePaddingBackground,
  productImagePaddingForImage,
  productLengthSizeDisplay,
  productWidthDisplay,
  type Product,
  type SpotData,
} from '@/types/product';
import {
  formatLengthChip,
  formatPurity,
  formatWeight,
  getPurityChipStyle,
  MEASUREMENT_CHIP_STYLE,
  NEUTRAL_CHIP_STYLE,
} from '@/lib/product-spec-chips';

// One card for both rows at the foot of a product page — "Recently Viewed"
// (client) and "You Might Also Like" (server) — so a piece reads the same in
// either. No hooks here: it renders on the server or the client.
//
// 2026-12-20 (owner, recently-viewed mockup 2): the spec chips are centred and
// the price sits centred at the foot of the card, larger, under a hairline;
// margin-top:auto lines every price in a row up on the same level.

// Only the columns the card and the price math need (DECISIONS card guidance).
export const RELATED_COLUMN_LIST = [
  'id',
  'category',
  'title',
  'title_es',
  'status',
  'images',
  'image_padding',
  'image_padding_by_image',
  'price_label',
  'manual_price_label',
  'price_mode',
  'purity',
  'weight_grams',
  'gram_weight',
  'pricing_multiplier',
  'product_type',
  'jewelry_type',
  'chain_type',
  'length',
  'tags',
  'tags_es',
  'width_mm',
];
export const RELATED_COLUMNS = RELATED_COLUMN_LIST.join(', ');
// `width_mm` arrived in a later migration. On a database that has not run it the
// select would 400 and the row would fail soft (vanish), so it is retried
// without that column.
export const RELATED_COLUMNS_WITHOUT_WIDTH = RELATED_COLUMN_LIST
  .filter((column) => column !== 'width_mm')
  .join(', ');

/** Has a photo to show — a card without one is never drawn. */
export function hasCardImage(item: Product): boolean {
  return Boolean(pickPrimaryImage(item.images));
}

export function ProductStripSection({
  eyebrow,
  heading,
  ariaLabel,
  className = '',
  count,
  children,
}: {
  eyebrow: string;
  heading: string;
  ariaLabel: string;
  className?: string;
  /** Cards in the row. Fewer than a full row are centred at full card size. */
  count?: number;
  children: ReactNode;
}) {
  return (
    <section
      className={`product-strip border-t px-6 py-12 md:px-8 md:py-16 ${className}`}
      style={{ borderColor: 'var(--color-outline-variant)' }}
      aria-label={ariaLabel}
    >
      {/* ultrawide-page = the standard 1800px ultra-wide tier; the source
          guard requires every large canvas to pick a tier explicitly. */}
      <div className="ultrawide-page mx-auto w-full max-w-6xl">
        <p
          className="text-center text-[0.65rem] font-bold uppercase tracking-[0.35em] mb-3"
          style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}
        >
          {eyebrow}
        </p>
        <h2
          className="text-center text-2xl font-bold mb-10 tracking-tight"
          style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
        >
          {heading}
        </h2>
        <div
          className="related-product-grid"
          data-short={count !== undefined && count < 4 ? 'true' : undefined}
          style={count !== undefined ? ({ '--n2': Math.min(count, 2), '--n4': Math.min(count, 4) } as CSSProperties) : undefined}
        >
          {children}
        </div>
      </div>
    </section>
  );
}

export function RelatedProductCard({
  item,
  spotData,
  locale,
}: {
  item: Product;
  spotData: SpotData | null;
  locale: string;
}) {
  const isEs = locale === 'es';
  const prefix = isEs ? '/es' : '';
  const title = isEs && item.title_es ? item.title_es : item.title;
  const image = normalizeLegacyLocalImageUrl(pickPrimaryImage(item.images)) ?? '';
  if (!image) return null;
  const frameBackground = productImagePaddingBackground(
    productImagePaddingForImage(item.image_padding, item.image_padding_by_image, image, 0),
  );
  // Same at-a-glance specs the shop cards carry, through the same shared
  // formatters. Purity and weight always (weight prints an em dash when unset);
  // length and width only when the piece has them — productWidthDisplay keeps
  // width to necklaces and bracelets.
  const purityLabel = formatPurity(item, isEs);
  const purityChipStyle = getPurityChipStyle(item);
  const weightLabel = formatWeight(item.gram_weight ?? item.weight_grams);
  const lengthLabel = formatLengthChip(productLengthSizeDisplay(item), isEs);
  const widthLabel = productWidthDisplay(item);
  const chips: Array<{ key: string; text: string; label: string; style: Record<string, string> }> = [
    { key: 'purity', text: purityLabel, label: isEs ? 'Pureza' : 'Purity', style: purityChipStyle },
    { key: 'weight', text: weightLabel, label: isEs ? 'Peso' : 'Weight', style: NEUTRAL_CHIP_STYLE },
  ];
  if (lengthLabel) {
    chips.push({
      key: 'length',
      text: lengthLabel,
      label: inferProductJewelryType(item) === 'Ring' ? (isEs ? 'Talla' : 'Size') : (isEs ? 'Largo' : 'Length'),
      style: MEASUREMENT_CHIP_STYLE,
    });
  }
  if (widthLabel) {
    chips.push({
      key: 'width',
      text: widthLabel.replace(/\s*mm$/, 'mm'),
      label: isEs ? 'Ancho' : 'Width',
      style: MEASUREMENT_CHIP_STYLE,
    });
  }
  return (
    <PieceLink
      href={`${prefix}/shop/${item.id}`}
      data-piece=""
      piece={{
        id: item.id,
        title,
        image,
        imagePadding: item.image_padding,
        imagePaddingByImage: item.image_padding_by_image,
        photos: item.images?.length,
      }}
      // `product-light-surface`: the card paints its own light background, so
      // on a dark product page it has to restore the light text tokens or it
      // inherits near-white type onto white.
      className="related-product-card product-light-surface group flex flex-col gap-2 rounded-2xl border p-3 transition-shadow hover:shadow-[0_14px_38px_rgba(38,28,6,0.10)]"
      style={{ borderColor: 'var(--color-outline-variant)', background: 'var(--color-surface-container-lowest)' }}
    >
      <span data-piece-photo="" className="relative block aspect-square w-full overflow-hidden rounded-xl" style={{ background: frameBackground }}>
        <Image
          src={image}
          alt={title}
          fill
          sizes="(max-width: 768px) 45vw, 22vw"
          className="object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          unoptimized={image.startsWith('/assets/')}
        />
      </span>
      <span
        className="related-product-title font-bold"
        style={{
          fontFamily: 'var(--font-headline)',
          color: 'var(--color-on-surface)',
          display: '-webkit-box',
          WebkitBoxOrient: 'vertical',
          WebkitLineClamp: 2,
          overflow: 'hidden',
        }}
      >
        {title}
      </span>
      <span className="related-product-meta">
        <span className="related-product-chips">
          {chips.map((chip) => (
            <span
              key={chip.key}
              className="related-product-chip"
              style={chip.style}
              aria-label={`${chip.label}: ${chip.text}`}
            >
              {chip.text}
            </span>
          ))}
        </span>
      </span>
      <span data-piece-price="" className="related-product-price">
        <LiveItemPrice product={pricedFields(item)} initialSpot={spotData} locale={locale} />
      </span>
    </PieceLink>
  );
}
