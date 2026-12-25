import {
  changeShopItemGroupParams,
  changeShopItemTypeParams,
  getExplicitShopItemGroup,
  normalizeShopSearchQuery,
  SHOP_LINK_TYPE_OPTIONS,
  SHOP_WIDTH_RANGE_OPTIONS,
  shopItemTypeSupportsLinkType,
  type ShopFilterState,
} from '@/lib/shop-filter-state';
import { PRODUCT_METAL_VARIANTS } from '@/types/product';

/**
 * The filters in force, as buttons that each take one off: the shop's "Nothing
 * like that right now" page (owner, small touches mockup 1, 2026-12-25).
 */
export type ShopActiveFilterKey =
  | 'q' | 'itemGroup' | 'itemType' | 'chainType' | 'metal' | 'metalColor' | 'purity'
  | 'length' | 'width' | 'gender' | 'brand' | 'year' | 'price' | 'status';

export interface ShopActiveFilter {
  key: ShopActiveFilterKey;
  label: string;
}

type Labelled = { value: string; label: string; labelEs?: string };

/** What the page worked out while filtering: already checked, so a chip never names a filter that does nothing. */
export interface ShopActiveFilterFacts {
  itemTypeOptions: readonly Labelled[];
  metalColor?: string;
  lengths: readonly string[];
  widths: readonly string[];
  yearMin: number | null;
  yearMax: number | null;
  priceMin: number | null;
  priceMax: number | null;
}

export function activeShopFilters(filters: ShopFilterState, facts: ShopActiveFilterFacts, isEs: boolean): ShopActiveFilter[] {
  const chips: ShopActiveFilter[] = [];
  const add = (key: ShopActiveFilterKey, label: string | null | undefined) => { if (label) chips.push({ key, label }); };
  const named = (options: readonly Labelled[], value: string | undefined) => {
    const option = options.find((o) => o.value === value);
    return option && (isEs ? option.labelEs ?? option.label : option.label);
  };
  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  const range = (min: string | null, max: string | null) => {
    if (min && max) return isEs ? `${min} a ${max}` : `${min} to ${max}`;
    if (max) return isEs ? `Hasta ${max}` : `Up to ${max}`;
    return min && (isEs ? `Desde ${min}` : `From ${min}`);
  };
  const usd = (value: number | null) => (value == null ? null : `$${Math.round(value).toLocaleString('en-US')}`);
  const year = (value: number | null) => (value == null ? null : String(value));

  const q = normalizeShopSearchQuery(filters.q);
  add('q', q && (isEs ? `«${q}»` : `“${q}”`));
  const group = getExplicitShopItemGroup(filters.itemGroup);
  add('itemGroup', group && (group === 'jewelry'
    ? (isEs ? 'Joyería y relojes' : 'Jewelry & Watches')
    : (isEs ? 'Todo lo demás' : 'Everything Else')));
  if (filters.itemType && filters.itemType !== 'all') add('itemType', named(facts.itemTypeOptions, filters.itemType) ?? filters.itemType);
  if (shopItemTypeSupportsLinkType(filters.itemType)) add('chainType', named(SHOP_LINK_TYPE_OPTIONS, filters.chainType));
  // Everything Else pins Silver itself; its own chip takes both off.
  if (group !== 'everything-else' && filters.metal === 'gold') add('metal', isEs ? 'Oro' : 'Gold');
  if (group !== 'everything-else' && filters.metal === 'silver') add('metal', isEs ? 'Plata' : 'Silver');
  add('metalColor', named([...PRODUCT_METAL_VARIANTS.Gold, ...PRODUCT_METAL_VARIANTS.Silver], facts.metalColor));
  const purity = parseInt(text(filters.purity), 10);
  add('purity', Number.isFinite(purity) ? (purity <= 24 ? `${purity}K` : String(purity)) : null);
  add('length', facts.lengths.map((length) => `${length} in`).join(', '));
  add('width', facts.widths.map((width) => named(SHOP_WIDTH_RANGE_OPTIONS, width)).filter(Boolean).join(', '));
  if (group !== 'everything-else') {
    add('gender', filters.gender === 'Women' ? (isEs ? 'Mujeres' : 'Women')
      : filters.gender === 'Men' ? (isEs ? 'Hombres' : 'Men') : text(filters.gender));
  }
  add('brand', text(filters.brand));
  add('year', range(year(facts.yearMin), year(facts.yearMax)));
  add('price', range(usd(facts.priceMin), usd(facts.priceMax)));
  if (filters.status === 'sold') add('status', isEs ? 'Vendido' : 'Sold');
  return chips;
}

const PARAMS: Partial<Record<ShopActiveFilterKey, string[]>> = {
  metalColor: ['metalColor', 'metalType'],
  year: ['yearMin', 'yearMax'],
  price: ['priceMin', 'priceMax'],
};

/** The address without that one filter, by the same rules as the filter panel. */
export function withoutShopFilter(source: URLSearchParams, key: ShopActiveFilterKey): URLSearchParams {
  const group = getExplicitShopItemGroup(source.get('itemGroup') ?? undefined);
  if (key === 'itemGroup' && group) return changeShopItemGroupParams(source, group, group);
  if (key === 'itemType') {
    const next = changeShopItemTypeParams(source, '', undefined);
    if (group) next.set('itemGroup', group);
    return next;
  }
  const params = new URLSearchParams(source);
  for (const name of PARAMS[key] ?? [key]) params.delete(name);
  params.delete('page');
  return params;
}
