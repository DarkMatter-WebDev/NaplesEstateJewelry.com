'use client';

import RollingPrice from '@/components/shop/RollingPrice';
import { useLiveSpot } from '@/lib/live-spot';
import { closedMarket, marketPausedSentence } from '@/lib/metals-market';
import { formatLastKnownTime, formatSpotFigure, lastKnownSpot, shownSpot, type LiveSpot, type SpotMetal } from '@/lib/spot-figures';
import {
  calcSpotMeltValue,
  formatUsdPrice,
  getProductPriceValue,
  getStorefrontDisplayPrice,
  isSpotPriceUnavailable,
  type PricedProduct,
} from '@/lib/pricing';
import { resolveAdvertisedTradeInPrice, type Product, type SiteTradeInDefault, type SpotData } from '@/types/product';

/**
 * Prices on server-rendered pages that keep themselves current. Each one runs
 * the same helper the server uses, so a figure can never be computed two ways.
 * Pass `pricedFields(product)` from a server page: the rest of the row stays
 * on the server.
 */
type InitialSpot = LiveSpot | SpotData | null;

export function LiveItemPrice({ product, initialSpot, hideSoldItemPrices = false, locale }: {
  product: PricedProduct;
  initialSpot: InitialSpot;
  hideSoldItemPrices?: boolean;
  locale: string;
}) {
  const spot = useLiveSpot(initialSpot);
  return <RollingPrice text={getStorefrontDisplayPrice(product as Product, spot, hideSoldItemPrices, locale)} />;
}

/** The metal (scrap) value of an item. */
export function LiveMeltPrice({ product, initialSpot }: { product: PricedProduct; initialSpot: InitialSpot }) {
  const spot = useLiveSpot(initialSpot);
  const value = isSpotPriceUnavailable(product, spot) ? null : calcSpotMeltValue(product as Product, spot);
  return <RollingPrice text={value == null ? '—' : formatUsdPrice(value)} />;
}

export type TradeInFields = Parameters<typeof resolveAdvertisedTradeInPrice>[0];

/** "…pay as little as ___" on the product page. */
export function LiveTradeInPrice({ product, override, siteDefault, initialSpot }: {
  product: PricedProduct;
  override: TradeInFields;
  siteDefault: SiteTradeInDefault | null;
  initialSpot: InitialSpot;
}) {
  const spot = useLiveSpot(initialSpot);
  const melt = isSpotPriceUnavailable(product, spot) ? null : calcSpotMeltValue(product as Product, spot);
  const value = melt == null
    ? null
    : resolveAdvertisedTradeInPrice(override, melt, siteDefault, getProductPriceValue(product as Product, spot));
  return <RollingPrice text={value == null ? '—' : formatUsdPrice(value)} />;
}

/** A spot quote, or a share of one (`factor`: per gram, by karat). Dash when the feed is down. */
export function LiveSpotFigure({ metal, initialSpot, digits = 2, factor = 1 }: {
  metal: SpotMetal;
  initialSpot: InitialSpot;
  digits?: number;
  factor?: number;
}) {
  const value = shownSpot(useLiveSpot(initialSpot), metal);
  return <RollingPrice text={value == null ? '—' : formatSpotFigure(value * factor, digits)} />;
}

/** " as of Dec 20, 11:13 AM" beside a figure, only while it is the last known price. */
export function LiveSpotAsOf({ metal, initialSpot, isEs }: { metal: SpotMetal; initialSpot: InitialSpot; isEs: boolean }) {
  const saved = lastKnownSpot(useLiveSpot(initialSpot), metal);
  if (!saved) return null;
  return <span suppressHydrationWarning>{` · ${isEs ? 'al' : 'as of'} ${formatLastKnownTime(saved.at, isEs)}`}</span>;
}

const SPOT_METALS: SpotMetal[] = ['gold', 'silver', 'platinum', 'palladium'];
const METAL_NAMES = {
  en: { gold: 'gold', silver: 'silver', platinum: 'platinum', palladium: 'palladium' },
  es: { gold: 'oro', silver: 'plata', platinum: 'platino', palladium: 'paladio' },
};

/** The "Updated 10:56:04 AM EST · source: gold-api.com" line on /spot-prices (the countdown above it shows the cycle). */
export function LiveSpotUpdatedLine({ initialSpot, isEs }: { initialSpot: LiveSpot; isEs: boolean }) {
  const spot = useLiveSpot(initialSpot) as LiveSpot;
  // Any metal standing on a saved price is named with its time (the oldest one, when several).
  const saved = SPOT_METALS.flatMap((metal) => {
    const price = lastKnownSpot(spot, metal);
    return price ? [{ metal, at: price.at }] : [];
  });
  if (saved.length > 0) {
    const time = formatLastKnownTime(Math.min(...saved.map(({ at }) => at)), isEs);
    const names = new Intl.ListFormat(isEs ? 'es' : 'en').format(saved.map(({ metal }) => METAL_NAMES[isEs ? 'es' : 'en'][metal]));
    const all = saved.length === SPOT_METALS.length;
    return (
      <span suppressHydrationWarning>
        {isEs
          ? `${all ? 'El feed de precios no está disponible en este momento' : `Sin precio en vivo de ${names} en este momento`} — último precio conocido: ${time}`
          : `${all ? 'The price feed is temporarily unavailable' : `No live ${names} price right now`} — last known price: ${time}`}
      </span>
    );
  }
  if (shownSpot(spot, 'gold') == null) {
    return isEs
      ? 'El feed de precios no está disponible en este momento — los gráficos de abajo siguen en vivo desde TradingView.'
      : 'The price feed is temporarily unavailable — the charts below are still live from TradingView.';
  }
  // Closed: the feed still gives a new time every 30 s, so no "Updated" time then.
  const shut = closedMarket(spot);
  if (shut) {
    return (
      <>
        <span className="mb-1 block text-balance text-sm font-semibold leading-snug text-[#d7d0c3]">{marketPausedSentence(shut, isEs)}</span>
        {isEs ? 'Último precio del mercado · fuente: gold-api.com' : 'Last market price · source: gold-api.com'}
      </>
    );
  }
  const updated = formatQuoteTime(spot.quotedAt, isEs);
  return (
    // Node and the browser may space the time differently; the words are the same.
    <span suppressHydrationWarning>
      {isEs
        ? `${updated ? `Actualizado ${updated} · ` : ''}fuente: gold-api.com`
        : `${updated ? `Updated ${updated} · ` : ''}source: gold-api.com`}
    </span>
  );
}

/** Seconds shown (2026-12-21: the price moves every 30 s); the date only when the quote is from another day. */
export function formatQuoteTime(iso: string | null | undefined, isEs: boolean, now = Date.now()): string | null {
  const at = iso ? new Date(iso) : null;
  if (!at || Number.isNaN(at.getTime())) return null;
  const locale = isEs ? 'es-US' : 'en-US';
  const day = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', dateStyle: 'short' }).format(d);
  const today = day(at) === day(new Date(now));
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'America/New_York',
    ...(today ? {} : { month: 'short', day: 'numeric', year: 'numeric' }),
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short',
  }).format(at);
}
