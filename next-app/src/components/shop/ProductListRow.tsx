'use client';

import { Fragment, useMemo } from 'react';
import PieceLink from '@/components/shop/PieceLink';
import type { PieceToOpen } from '@/lib/open-piece';
import {
  formatProductItemYear,
  isProductPurchasable,
  isProductSold,
  normalizeProductQuantity,
  normalizeProductStatus,
  productImagePaddingBackground,
  productImagePaddingForImage,
  productLengthSizeDisplay,
  productStatusLabel,
  productWidthDisplay,
  type Product,
  type SpotData,
} from '@/types/product';
import RollingPrice from '@/components/shop/RollingPrice';
import { useLiveSpot } from '@/lib/live-spot';
import { getProductPriceValue, getStorefrontDisplayPrice } from '@/lib/pricing';
import { DEFAULT_SHIPPING_METHOD, getCheckoutShippingFee } from '@/lib/checkout-shipping';
import { formatLengthChip, formatPurity, formatWeight } from '@/lib/product-spec-chips';
import WishlistButton from '@/components/shop/WishlistButton';
import type { WishlistItem } from '@/context/WishlistContext';
import CartButton from '@/components/shop/CartButton';
import type { CartItem } from '@/context/CartContext';
import { normalizeLegacyLocalImageUrl } from '@/lib/image-url';
import ShopListPhoto from '@/components/shop/ShopListPhoto';

interface Props {
  product: Product;
  spotData: SpotData | null;
  locale: string;
  hideSoldItemPrices?: boolean;
  prioritizeImage?: boolean;
}

export default function ProductListRow({ product, spotData, locale, hideSoldItemPrices = false, prioritizeImage = false }: Props) {
  const isEs = locale === 'es';
  const title = isEs && product.title_es ? product.title_es : product.title;
  const liveSpot = useLiveSpot(spotData);
  const price = getStorefrontDisplayPrice(product, liveSpot, hideSoldItemPrices, locale);
  const weight = product.gram_weight ?? product.weight_grams;
  const lengthLabel = formatLengthChip(productLengthSizeDisplay(product), isEs)?.replace(/^Sz /, 'Size ');
  const widthLabel = productWidthDisplay(product);
  const itemDateLabel = formatProductItemYear(product.item_year);
  const images = useMemo(
    () =>
      (product.image_urls?.length ? product.image_urls : product.images ?? [])
        .map((image) => normalizeLegacyLocalImageUrl(image))
        .filter((image): image is string => Boolean(image)),
    [product.image_urls, product.images],
  );
  const thumb = images[0] ?? null;
  const thumbPadding = productImagePaddingForImage(product.image_padding, product.image_padding_by_image, thumb, 0);
  const imageFrameBackground = productImagePaddingBackground(thumbPadding);
  const href = locale === 'es' ? `/es/shop/${product.id}` : `/shop/${product.id}`;
  const piece: PieceToOpen = {
    id: product.id,
    title,
    image: thumb,
    imagePadding: product.image_padding,
    imagePaddingByImage: product.image_padding_by_image,
    photos: images.length,
  };
  const normalizedStatus = normalizeProductStatus(product.status);
  const isSold = isProductSold(product.status);
  const isPurchasable = isProductPurchasable(product.status, product.quantity);
  const stockQuantity = normalizeProductQuantity(product.quantity);
  const checkFirst = product.confirm_availability === true;
  const canBuyNow = isPurchasable && !checkFirst;
  // What checkout charges to send this one piece (the same table and price).
  const priceValue = canBuyNow ? getProductPriceValue(product, liveSpot) : null;
  const shippingFee = priceValue ? getCheckoutShippingFee(DEFAULT_SHIPPING_METHOD, priceValue) : null;
  // Only a piece that cannot simply be bought carries a tag on its photo.
  const statusTag = isSold
    ? (isEs ? 'Vendido' : 'Sold')
    : !isPurchasable
      ? productStatusLabel(product.status)
      : checkFirst
        ? (isEs ? 'Consultar' : 'Inquire')
        : '';
  const specs = [
    { text: product.purity ? formatPurity(product, isEs) : '' },
    { text: weight ? formatWeight(weight) : '' },
    { text: lengthLabel ?? '' },
    { text: widthLabel ?? '', wide: true },
    { text: itemDateLabel ? `Ca. ${itemDateLabel}` : '' },
  ].filter((spec) => spec.text);

  const cartItem: CartItem = {
    id: product.id,
    title: product.title,
    title_es: product.title_es,
    description: product.description,
    description_es: product.description_es,
    public_notes: product.public_notes,
    image: thumb,
    image_padding: thumbPadding,
    status: normalizedStatus,
    stockQuantity: product.quantity,
    checkFirst: product.confirm_availability === true,
    priceLabel: price,
    category: product.category,
    metal_type: product.metal_type,
    metal_variant: product.metal_variant,
    purity: product.purity,
    weight_grams: product.weight_grams,
    gram_weight: product.gram_weight,
    product_type: product.product_type,
    jewelry_type: product.jewelry_type,
    chain_type: product.chain_type,
    length: product.length,
    brand: product.brand,
    item_year: product.item_year,
    tags: product.tags,
    tags_es: product.tags_es,
    gender: product.gender,
  };

  const wishlistItem: WishlistItem = {
    id: product.id,
    title: product.title,
    title_es: product.title_es,
    image: thumb,
    image_padding: thumbPadding,
    status: normalizedStatus,
    price_mode: product.price_mode,
    purity: product.purity,
    weight_grams: product.weight_grams,
    pricing_multiplier: product.pricing_multiplier,
    manual_price_label: product.manual_price_label,
    sold_price: product.sold_price,
  };

  return (
    <article className="shop-list-row" data-piece="">
      <ShopListPhoto href={href} piece={piece} images={images} background={imageFrameBackground} prioritizeImage={prioritizeImage} isEs={isEs}>
        {statusTag && (
          <span className="shop-list-status" data-sold={isSold || undefined} data-pending={(!isSold && !isPurchasable) || undefined}>
            {statusTag}
          </span>
        )}
        <div className="shop-list-heart">
          <WishlistButton item={wishlistItem} variant="icon" locale={locale} />
        </div>
      </ShopListPhoto>

      <div className="shop-list-main">
        <PieceLink href={href} piece={piece} prefetch={false} className="shop-list-title-link">
          <h3 className="shop-list-title">{title}</h3>
        </PieceLink>
        <p className="shop-list-specs">
          {specs.map((spec, index) => (
            <Fragment key={spec.text}>
              {index > 0 && ' '}
              <span className={spec.wide ? 'shop-list-wide' : undefined}>{index > 0 && '· '}{spec.text}</span>
            </Fragment>
          ))}
        </p>
        <div className="shop-list-buy">
          <div>
            <p className="shop-list-price-value" data-piece-price=""><RollingPrice text={price} /></p>
            {canBuyNow && product.accepts_offers === true && <p>{isEs ? 'o mejor oferta' : 'or Best Offer'}</p>}
          </div>
          {!isSold && <CartButton item={cartItem} variant="list" locale={locale} />}
        </div>
        {canBuyNow && stockQuantity > 1 && <p>{isEs ? `${stockQuantity} disponibles` : `${stockQuantity} available`}</p>}
        {shippingFee !== null && <p className="shop-list-shipping">{isEs ? `+$${shippingFee} envío asegurado` : `+$${shippingFee} insured shipping`}</p>}
        {canBuyNow && <p>{isEs ? 'Recogida gratis en Naples, FL' : 'Free pickup in Naples, FL'}</p>}
      </div>
    </article>
  );
}
