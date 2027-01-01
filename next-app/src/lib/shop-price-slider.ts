// The shop's price slider (owner, 2026-12-31 (21)). One very expensive piece used to
// stretch it until $200 and $900 sat on top of each other, so it stops at $5,000+.

export const PRICE_SLIDER_TOP = 5000;

type Limits = { floor: number; ceiling: number };

/** Where the slider ends. Shops (or pages) with nothing above $5,000 end at their own top price. */
export function priceSliderTop({ floor, ceiling }: Limits): number {
  return ceiling > PRICE_SLIDER_TOP && floor < PRICE_SLIDER_TOP ? PRICE_SLIDER_TOP : ceiling;
}

/** The right handle at the very end means "no top price", never "up to $5,000". */
export function priceFromSliderMax(value: number, limits: Limits): number {
  return value >= priceSliderTop(limits) ? limits.ceiling : value;
}

const usd = (value: number) => `$${Math.round(value).toLocaleString('en-US')}`;

export function priceRangeLabel(low: number, high: number, limits: Limits): string {
  if (high < limits.ceiling || limits.ceiling <= PRICE_SLIDER_TOP) return `${usd(low)} - ${usd(high)}`;
  return low >= PRICE_SLIDER_TOP ? `${usd(low)}+` : `${usd(low)} - ${usd(PRICE_SLIDER_TOP)}+`;
}
