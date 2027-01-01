'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { PRODUCT_METAL_VARIANTS, type SpotData } from '@/types/product';
import { ShopFilterAccordion, ShopFilterChoices, type ShopFilterSection } from '@/components/shop/ShopFilterAccordion';
import ShopPriceBox from '@/components/shop/ShopPriceBox';
import ShopRangeSlider from '@/components/shop/ShopRangeSlider';
import ShopSortSelect from '@/components/shop/ShopSortSelect';
import SpotRefreshPill from '@/components/shop/SpotRefreshPill';
import { useShopNavigation } from '@/components/shop/ShopNavigationProgress';
import {
  changeShopItemGroupParams,
  changeShopItemTypeParams,
  getExplicitShopItemGroup,
  normalizeShopLengthInches,
  normalizeShopSearchQuery,
  normalizeShopWidthRanges,
  SHOP_LINK_TYPE_OPTIONS,
  SHOP_WIDTH_RANGE_OPTIONS,
  shopItemTypeSupportsLinkType,
} from '@/lib/shop-filter-state';
import { scrollToShopCatalog } from '@/lib/shop-landing';
import { priceFromSliderMax, priceRangeLabel, priceSliderTop } from '@/lib/shop-price-slider';
import { shopResume } from '@/lib/shop-resume';
import { AppIcon } from '@/components/AppIcon';
import { usePhoneLargerText } from '@/components/layout/PhoneTextSize';

const GOLD = '#735c00';
const BORDER = 'rgba(115, 92, 0, 0.35)';

type LengthOption = {
  value: string;
  label: string;
  labelEs?: string;
  labelEn?: string;
};

type PurityOption = {
  value: string;
  label: string;
  labelEs?: string;
};

const NECKLACE_LENGTH_OPTIONS: LengthOption[] = [
  { value: '16 in', label: '16 in' },
  { value: '18 in', label: '18 in' },
  { value: '20 in', label: '20 in' },
  { value: '22 in', label: '22 in' },
  { value: '24 in', label: '24 in' },
  { value: '26 in', label: '26 in' },
  { value: '28 in', label: '28 in' },
  { value: '30 in', label: '30 in' },
];

const BRACELET_LENGTH_OPTIONS: LengthOption[] = [
  { value: '7 in', label: '7 in', labelEs: '7 in (pulsera)', labelEn: '7 in (bracelet)' },
  { value: '7.5 in', label: '7.5 in', labelEs: '7.5 in (pulsera)', labelEn: '7.5 in (bracelet)' },
  { value: '8 in', label: '8 in', labelEs: '8 in (pulsera)', labelEn: '8 in (bracelet)' },
];

const GOLD_PURITY_OPTIONS: PurityOption[] = [
  { value: '18', label: '18K' },
  { value: '14', label: '14K' },
  { value: '10', label: '10K' },
];

const SILVER_PURITY_OPTIONS: PurityOption[] = [
  { value: '925', label: '925 Sterling', labelEs: '925 Esterlina' },
];

function getLengthOptionsForItemType(itemType: string | undefined) {
  if (itemType === 'necklace') return NECKLACE_LENGTH_OPTIONS;
  if (itemType === 'bracelet') return BRACELET_LENGTH_OPTIONS;
  return [];
}

function itemTypeSupportsLinkType(itemType: string | undefined) {
  return shopItemTypeSupportsLinkType(itemType);
}

function getMetalColorOptions(metal: string | undefined) {
  if (metal === 'gold') return PRODUCT_METAL_VARIANTS.Gold;
  if (metal === 'silver') return PRODUCT_METAL_VARIANTS.Silver;
  return [...PRODUCT_METAL_VARIANTS.Gold, ...PRODUCT_METAL_VARIANTS.Silver];
}

interface Props {
  locale: string;
  currentFilters: {
    metal?: string;
    metalColor?: string;
    metalType?: string;
    purity?: string;
    status?: string;
    itemType?: string;
    chainType?: string;
    length?: string | string[];
    width?: string | string[];
    gender?: string;
    brand?: string;
    q?: string;
    sort?: string;
    page?: string;
    perPage?: string;
    priceMin?: string;
    priceMax?: string;
    yearMin?: string;
    yearMax?: string;
    itemGroup?: string;
  };
  brandOptions: string[];
  filteredCount: number;
  spotData: SpotData | null;
  priceRange: { min: number; max: number } | null;
  itemTypeOptions?: ItemTypeOption[];
  variant?: 'classic' | 'modern';
  yearFilterNode?: ReactNode;
}

function parseFilterPrice(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function clampPrice(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

const ITEM_TYPE_OPTIONS = [
  { value: 'necklace', label: 'Necklaces', labelEs: 'Collares' },
  { value: 'bracelet', label: 'Bracelets', labelEs: 'Pulseras' },
  { value: 'earrings', label: 'Earrings', labelEs: 'Aretes' },
  { value: 'ring', label: 'Rings', labelEs: 'Anillos' },
  { value: 'pendant', label: 'Pendants', labelEs: 'Dijes' },
  { value: 'charm', label: 'Charms', labelEs: 'Charms' },
  { value: 'brooch', label: 'Brooches', labelEs: 'Broches' },
  { value: 'cufflinks', label: 'Cufflinks', labelEs: 'Gemelos' },
  { value: 'watch', label: 'Watches', labelEs: 'Relojes' },
  { value: 'coin', label: 'Coins', labelEs: 'Monedas' },
  { value: 'silverware', label: 'Silverware / Sterling', labelEs: 'Platería / sterling' },
];

type ItemTypeOption = (typeof ITEM_TYPE_OPTIONS)[number];

export default function ShopFilters({ locale, currentFilters, brandOptions, filteredCount, spotData, priceRange, itemTypeOptions, variant = 'classic', yearFilterNode }: Props) {
  const { getSearchParams, push } = useShopNavigation();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isEs = locale === 'es';
  // The full examples are cut off mid-word when the phone's text is set larger.
  const largerText = usePhoneLargerText();
  const searchHint = isEs
    ? (largerText ? 'Buscar' : 'Buscar oro, cadena, pulsera, collar, anillo…')
    : (largerText ? 'Search' : 'Search gold, chain, bracelet, necklace, ring…');
  const priceFloor = priceRange?.min ?? 0;
  const priceCeiling = priceRange?.max ?? 0;
  const parsedPriceMin = parseFilterPrice(currentFilters.priceMin);
  const parsedPriceMax = parseFilterPrice(currentFilters.priceMax);
  const currentPriceMin = priceRange ? clampPrice(parsedPriceMin ?? priceFloor, priceFloor, priceCeiling) : 0;
  const currentPriceMax = priceRange ? clampPrice(parsedPriceMax ?? priceCeiling, priceFloor, priceCeiling) : 0;
  const selectedPriceMin = Math.min(currentPriceMin, currentPriceMax);
  const selectedPriceMax = Math.max(currentPriceMin, currentPriceMax);
  const priceFilterActive = !!priceRange && (
    selectedPriceMin > priceFloor ||
    selectedPriceMax < priceCeiling
  );
  const selectedMetalColor = currentFilters.metalColor ?? currentFilters.metalType;
  const metalColorOptions = getMetalColorOptions(currentFilters.metal);
  const silverwareOnlyMetal = currentFilters.itemType === 'silverware';
  const purityOptions = currentFilters.metal === 'silver'
    ? SILVER_PURITY_OPTIONS
    : currentFilters.metal === 'gold'
      ? GOLD_PURITY_OPTIONS
      : [...GOLD_PURITY_OPTIONS, ...SILVER_PURITY_OPTIONS];
  const visiblePurity = purityOptions.some((option) => option.value === currentFilters.purity)
    ? currentFilters.purity
    : '';
  const visibleMetalColor = metalColorOptions.some((variant) => variant.value === selectedMetalColor)
    ? selectedMetalColor
    : undefined;
  const lengthOptions = getLengthOptionsForItemType(currentFilters.itemType);
  const selectedLengthInches = normalizeShopLengthInches(currentFilters.length);
  const visibleSelectedLengths = lengthOptions
    .filter((option) => selectedLengthInches.includes(normalizeShopLengthInches(option.value)[0]))
    .map((option) => option.value);
  const selectedWidthRanges = normalizeShopWidthRanges(currentFilters.width);
  const showLengthFilter = lengthOptions.length > 0;
  const showWidthFilter = itemTypeSupportsLinkType(currentFilters.itemType);
  const showLinkTypeFilter = itemTypeSupportsLinkType(currentFilters.itemType);
  const currentItemGroup = getExplicitShopItemGroup(currentFilters.itemGroup);
  const showMetalFilter = currentItemGroup !== 'everything-else';
  const showGenderFilter = currentItemGroup !== 'everything-else';
  const selectedStatus = currentFilters.status?.toLowerCase() === 'sold' ? 'sold' : 'available';
  const [filtersOpen, setFiltersOpen] = useState(false);
  const selectedPriceSource = `${selectedPriceMin}:${selectedPriceMax}`;
  const [draftPrice, setDraftPrice] = useState({
    source: selectedPriceSource,
    min: selectedPriceMin,
    max: selectedPriceMax,
  });
  // A new range arrived (or Clear, or Back): drop the draft for good, or it comes back
  // the next time the same range does.
  const activeDraftPrice = draftPrice.source === selectedPriceSource
    ? draftPrice
    : { source: selectedPriceSource, min: selectedPriceMin, max: selectedPriceMax };
  if (activeDraftPrice !== draftPrice) setDraftPrice(activeDraftPrice);
  const draftPriceMin = activeDraftPrice.min;
  const draftPriceMax = activeDraftPrice.max;
  const liveSearchParams = useCallback(
    () => getSearchParams(searchParams.toString()),
    [getSearchParams, searchParams],
  );

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = liveSearchParams();
      const normalizedValue = key === 'q' ? normalizeShopSearchQuery(value) : value;
      if (normalizedValue) {
        params.set(key, normalizedValue);
      } else {
        params.delete(key);
      }
      params.delete('page');
      push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [liveSearchParams, pathname, push]
  );

  const updateItemTypeFilter = useCallback(
    (value: string) => {
      const params = changeShopItemTypeParams(liveSearchParams(), value, currentItemGroup);
      const qs = params.toString();
      push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [currentItemGroup, liveSearchParams, pathname, push]
  );

  const updateMetalFilter = useCallback(
    (value: string) => {
      const params = liveSearchParams();
      if (value) {
        params.set('metal', value);
      } else {
        params.delete('metal');
      }

      const selectedColor = visibleMetalColor;
      params.delete('metalColor');
      params.delete('metalType');
      if (selectedColor) params.set('metalColor', selectedColor);
      const goldTypes = new Set<string>(PRODUCT_METAL_VARIANTS.Gold.map((variant) => variant.value));
      const silverTypes = new Set<string>(PRODUCT_METAL_VARIANTS.Silver.map((variant) => variant.value));
      if ((value === 'gold' && selectedColor && !goldTypes.has(selectedColor)) ||
          (value === 'silver' && selectedColor && !silverTypes.has(selectedColor))) {
        params.delete('metalColor');
        params.delete('metalType');
      }
      const selectedPurity = visiblePurity;
      params.delete('purity');
      if (selectedPurity) params.set('purity', selectedPurity);
      if ((value === 'gold' && selectedPurity && !GOLD_PURITY_OPTIONS.some((option) => option.value === selectedPurity)) ||
          (value === 'silver' && selectedPurity && !SILVER_PURITY_OPTIONS.some((option) => option.value === selectedPurity))) {
        params.delete('purity');
      }
      params.delete('page');

      const qs = params.toString();
      push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [liveSearchParams, pathname, push, visibleMetalColor, visiblePurity]
  );

  const updateMetalColorFilter = (value: string) => {
    const params = liveSearchParams();
    if (value) params.set('metalColor', value);
    else params.delete('metalColor');
    params.delete('metalType');
    params.delete('page');
    const qs = params.toString();
    push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const updateItemGroupFilter = useCallback(
    (value: 'jewelry' | 'everything-else') => {
      const params = changeShopItemGroupParams(liveSearchParams(), value, currentItemGroup);
      const qs = params.toString();
      push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [currentItemGroup, liveSearchParams, pathname, push],
  );

  const toggleLengthFilter = useCallback(
    (value: string) => {
      const params = liveSearchParams();
      const allowedOptions = getLengthOptionsForItemType(currentFilters.itemType);
      const currentInches = normalizeShopLengthInches(params.getAll('length'));
      const current = allowedOptions
        .filter((option) => currentInches.includes(normalizeShopLengthInches(option.value)[0]))
        .map((option) => option.value);
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      if (next.length > 0) {
        params.set('length', next.join(','));
      } else {
        params.delete('length');
      }
      params.delete('page');
      const qs = params.toString();
      push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [currentFilters.itemType, liveSearchParams, pathname, push]
  );

  const toggleWidthFilter = useCallback(
    (value: string) => {
      const params = liveSearchParams();
      const current = normalizeShopWidthRanges(params.getAll('width'));
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      if (next.length > 0) {
        params.set('width', next.join(','));
      } else {
        params.delete('width');
      }
      params.delete('page');
      const qs = params.toString();
      push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [liveSearchParams, pathname, push]
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const lastTypedAt = useRef(0);

  function clearAll() {
    // Now, not when the page answers: Safari leaves the box focused after a button press.
    lastTypedAt.current = 0;
    rootRef.current?.querySelectorAll<HTMLInputElement>('input[type="search"]').forEach((box) => { box.value = ''; });
    push(pathname, { scroll: false });
  }

  const yearFilterActive = !!(currentFilters.yearMin || currentFilters.yearMax);
  const hasFilters = !!(
    currentFilters.metal ||
    visibleMetalColor ||
    currentFilters.purity ||
    selectedStatus === 'sold' ||
    currentFilters.itemType ||
    (showLinkTypeFilter && currentFilters.chainType) ||
    visibleSelectedLengths.length > 0 ||
    selectedWidthRanges.length > 0 ||
    currentFilters.gender ||
    currentFilters.brand ||
    currentFilters.q ||
    priceFilterActive ||
    yearFilterActive ||
    currentFilters.sort ||
    currentFilters.itemGroup
  );

  const activeDrawerFilterCount = [
    currentFilters.metal,
    visibleMetalColor,
    currentFilters.purity,
    selectedStatus === 'sold' ? 'sold' : undefined,
    currentFilters.itemType,
    showLinkTypeFilter ? currentFilters.chainType : undefined,
    ...visibleSelectedLengths,
    ...selectedWidthRanges,
    currentFilters.gender,
    currentFilters.brand,
    priceFilterActive ? 'price' : undefined,
    yearFilterActive ? 'year' : undefined,
    currentFilters.sort,
    currentFilters.itemGroup,
  ].filter(Boolean).length;
  // The computer panel's count also names a search (the phone badge does not: its
  // search box is always in view).
  const activeFilterCount = activeDrawerFilterCount + (currentFilters.q ? 1 : 0);
  // One button, two places (computer: the bar on top of the panel; phones: beside
  // Filters). Grey, not hidden, when nothing is picked, so nothing jumps. aria-disabled
  // rather than disabled keeps the keyboard's place after clearing.
  const clearFiltersButton = (label: string) => (
    <button
      type="button"
      className="shop-clear-button"
      aria-disabled={!hasFilters}
      aria-label={isEs ? 'Limpiar filtros' : 'Clear filters'}
      onClick={() => {
        if (hasFilters) clearAll();
      }}
    >
      <AppIcon name="close" aria-hidden="true" />
      {label}
    </button>
  );
  const isModern = variant === 'modern';
  const visibleItemType = currentFilters.itemType ?? '';
  const allItemTypeOptions = (() => {
    const seen = new Set<string>();
    return (itemTypeOptions ?? ITEM_TYPE_OPTIONS).filter((option) => {
      if (seen.has(option.value)) return false;
      seen.add(option.value);
      return true;
    });
  })();
  const pickedItemType = allItemTypeOptions.find((option) => option.value === visibleItemType);
  const itemTypeChoices = [
    { value: '', label: isEs ? 'Todos' : 'All items' },
    ...allItemTypeOptions.map((option) => ({ value: option.value, label: isEs ? option.labelEs : option.label })),
  ];
  const itemTypeSelectOptions = itemTypeChoices.map((option) => (
    <option key={option.value} value={option.value}>{option.label}</option>
  ));
  const metalChoices = [
    ...(silverwareOnlyMetal ? [] : [
      { value: '', label: isEs ? 'Todos los metales' : 'All metals' },
      { value: 'gold', label: isEs ? 'Oro' : 'Gold' },
    ]),
    { value: 'silver', label: isEs ? 'Plata' : 'Silver' },
  ];
  const metalOptions = (
    <>
      {metalChoices.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </>
  );
  const itemGroupOptions = [
    { value: 'jewelry' as const, label: isEs ? 'Joyería y relojes' : 'Jewelry & Watches' },
    { value: 'everything-else' as const, label: isEs ? 'Todo lo demás' : 'Everything Else' },
  ];

  const labelStyle = {
    color: GOLD,
    fontFamily: 'var(--font-label)',
    fontSize: 'var(--larger-filter-label, 0.58rem)',
    fontWeight: 700,
    letterSpacing: '0.14em',
    textTransform: 'uppercase' as const,
    display: 'block',
    marginBottom: '0.2rem',
  };

  const selectStyle = {
    width: '100%',
    border: `1px solid ${BORDER}`,
    borderRadius: '2px',
    background: 'var(--color-background)',
    color: 'var(--color-on-surface)',
    fontFamily: 'var(--font-label)',
    fontSize: '0.8125rem',
    padding: '0.4rem 0.6rem',
    outline: 'none',
  };

  // Price opens only its own box, under the button row (owner, 2026-12-31 (21)).
  const [priceOpen, setPriceOpen] = useState(false);
  const commitPriceRange = useCallback(
    (low: number, high: number) => {
      if (!priceRange) return;
      const nextLow = clampPrice(Math.min(low, high), priceFloor, priceCeiling);
      const nextHigh = clampPrice(Math.max(low, high), priceFloor, priceCeiling);
      // Shown at once, and kept for the next box, while the list is still loading.
      setDraftPrice({ source: selectedPriceSource, min: nextLow, max: nextHigh });
      const params = liveSearchParams();
      const before = params.toString();
      if (nextLow > priceFloor) {
        params.set('priceMin', String(nextLow));
      } else {
        params.delete('priceMin');
      }
      if (nextHigh < priceCeiling) {
        params.set('priceMax', String(nextHigh));
      } else {
        params.delete('priceMax');
      }
      // Leaving a handle or box untouched must not reload the list or lose the page.
      if (params.toString() === before) return;
      params.delete('page');
      const qs = params.toString();
      // From the box under the button row the page must not move (owner, 2026-12-31 (22)).
      push(qs ? `${pathname}?${qs}` : pathname, { scroll: false, keepPlace: priceOpen });
    },
    [liveSearchParams, pathname, priceCeiling, priceFloor, priceOpen, priceRange, push, selectedPriceSource],
  );
  // Phones: the panel is taller than the screen, so folding it away would leave the
  // visitor far down the page. Land on the start of the results instead.
  const appliedRef = useRef(false);
  // A filter tap that reloaded the page: the panel comes back open, as it was.
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the server cannot know this
    if (shopResume()?.filtersOpen) setFiltersOpen(true);
  }, []);
  useLayoutEffect(() => {
    if (filtersOpen || !appliedRef.current) return;
    appliedRef.current = false;
    scrollToShopCatalog();
  }, [filtersOpen]);
  // The button row stays pinned while the page scrolls, so Filters can be pressed far
  // down the list: the panel comes into view under the row, and closing it part-way
  // through goes back to the start of the results.
  const panelHiddenBy = () => {
    const row = rootRef.current?.querySelector('.shop-filter-toggle-row');
    const panel = rootRef.current?.querySelector('.shop-filter-panel');
    return row && panel ? row.getBoundingClientRect().bottom - panel.getBoundingClientRect().top : 0;
  };
  const toggleFilters = () => {
    if (filtersOpen) {
      appliedRef.current = panelHiddenBy() > 1;
      setFiltersOpen(false);
      return;
    }
    setFiltersOpen(true);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const hidden = panelHiddenBy();
      if (hidden > 1) window.scrollBy({ top: -hidden, behavior: 'instant' });
    }));
  };
  const priceDropRef = useRef<HTMLDivElement>(null);
  const pricePillRef = useRef<HTMLButtonElement>(null);
  const closePrice = () => {
    // A price still being typed counts: leaving the box applies it.
    const typing = document.activeElement;
    if (typing instanceof HTMLElement && priceDropRef.current?.contains(typing)) typing.blur();
    setPriceOpen(false);
  };
  useEffect(() => {
    if (!priceOpen) return;
    const box = priceDropRef.current;
    const row = box?.parentElement;
    const header = document.querySelector('header');
    if (box && row && header) {
      // Before the row is pinned it can sit low on the screen: bring the whole box into view.
      const below = box.getBoundingClientRect().bottom + 12 - window.innerHeight;
      const room = row.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
      if (below > 0 && room > 0) window.scrollBy({ top: Math.min(below, room), behavior: 'instant' });
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setPriceOpen(false);
      pricePillRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [priceOpen]);
  const applyAndCloseFilters = useCallback(() => {
    if (priceRange) commitPriceRange(draftPriceMin, draftPriceMax);
    appliedRef.current = true;
    setFiltersOpen(false);
  }, [commitPriceRange, draftPriceMax, draftPriceMin, priceRange]);
  // The search boxes keep what was typed on their own, so Clear filters (or removing the
  // search chip, or Back) has to bring them in line. Never while someone is typing.
  const appliedSearch = currentFilters.q ?? '';
  useLayoutEffect(() => {
    const typing = performance.now() - lastTypedAt.current < 1500;
    rootRef.current?.querySelectorAll<HTMLInputElement>('input[type="search"]').forEach((box) => {
      if (box === document.activeElement && (appliedSearch || typing)) return;
      if (box.value !== appliedSearch) box.value = appliedSearch;
    });
  }, [appliedSearch]);
  const typeSearch = (value: string) => {
    lastTypedAt.current = performance.now();
    updateFilter('q', value);
  };
  const showPriceFilter = !!priceRange && priceCeiling > priceFloor;
  const priceLimits = { floor: priceFloor, ceiling: priceCeiling };
  const sliderTop = priceSliderTop(priceLimits);
  const sliderMin = Math.min(draftPriceMin, sliderTop);
  const sliderMax = Math.min(draftPriceMax, sliderTop);
  const movedPrice = (handle: 'min' | 'max', value: number) => handle === 'min'
    ? { min: value, max: draftPriceMax }
    : { min: draftPriceMin, max: priceFromSliderMax(value, priceLimits) };
  const noTopPrice = draftPriceMax >= priceCeiling;
  // The same controls in the full panel and in the box under the Price button.
  const priceControls = () => (
    <div className="shop-price-filter">
      <div className="shop-price-filter-header">
        <div>
          <span style={labelStyle}>{isEs ? 'Precio' : 'Price'}</span>
          <strong>{priceRangeLabel(draftPriceMin, draftPriceMax, priceLimits)}</strong>
        </div>
        {priceFilterActive && (
          <button
            type="button"
            onClick={() => commitPriceRange(priceFloor, priceCeiling)}
          >
            {isEs ? 'Restablecer' : 'Reset'}
          </button>
        )}
      </div>
      <ShopRangeSlider
        step={50}
        floor={priceFloor}
        top={sliderTop}
        min={sliderMin}
        max={sliderMax}
        labels={isEs ? { min: 'Precio mínimo', max: 'Precio máximo' } : { min: 'Minimum price', max: 'Maximum price' }}
        valueTexts={{
          min: priceRangeLabel(draftPriceMin, priceCeiling, priceLimits).split(' - ')[0],
          max: priceRangeLabel(priceFloor, draftPriceMax, priceLimits).split(' - ').at(-1)!,
        }}
        onMove={(handle, value) => {
          const next = movedPrice(handle, value);
          setDraftPrice({ source: selectedPriceSource, min: next.min, max: next.max });
        }}
        onDone={(handle, value) => {
          const next = movedPrice(handle, value);
          commitPriceRange(next.min, next.max);
        }}
        onCancel={() => setDraftPrice({ source: selectedPriceSource, min: selectedPriceMin, max: selectedPriceMax })}
        onBlur={() => commitPriceRange(draftPriceMin, draftPriceMax)}
      />
      <div className="shop-price-input-row">
        <ShopPriceBox
          label="Min"
          value={String(draftPriceMin)}
          onCommit={(price) => commitPriceRange(price ?? priceFloor, draftPriceMax)}
        />
        <ShopPriceBox
          label="Max"
          value={noTopPrice && priceCeiling > sliderTop ? '' : String(draftPriceMax)}
          placeholder={`${sliderTop}+`}
          onCommit={(price) => commitPriceRange(draftPriceMin, price ?? priceCeiling)}
        />
      </div>
    </div>
  );

  // Computers: one line per filter, all closed at first (owner, 2026-12-31 (24)).
  const pickOne = (key: string, label: string, options: { value: string; label: string }[], value: string, onPick: (value: string) => void): ShopFilterSection => ({
    key,
    label,
    value: value ? options.find((option) => option.value === value)?.label : undefined,
    content: <ShopFilterChoices options={options} selected={[value]} onPick={onPick} />,
  });
  const pickMany = (key: string, label: string, options: { value: string; label: string }[], values: string[], onPick: (value: string) => void): ShopFilterSection => ({
    key,
    label,
    value: options.filter((option) => values.includes(option.value)).map((option) => option.label).join(', '),
    content: <ShopFilterChoices multiple options={options} selected={values} onPick={onPick} />,
  });
  const inLanguage = (option: { value: string; label: string; labelEs?: string }) => ({
    value: option.value,
    label: isEs ? option.labelEs ?? option.label : option.label,
  });
  const sections: ShopFilterSection[] = [
    ...(isModern ? [pickOne(
      'category',
      isEs ? 'Categoría' : 'Category',
      [{ value: '', label: isEs ? 'Todo' : 'Everything' }, ...itemGroupOptions],
      currentItemGroup ?? '',
      (value) => {
        // Asking for the picked one again is what takes it off.
        const group = itemGroupOptions.find((option) => option.value === (value || currentItemGroup));
        if (group) updateItemGroupFilter(group.value);
      },
    )] : []),
    pickOne('type', isEs ? 'Artículo' : 'Item Type', itemTypeChoices, visibleItemType, updateItemTypeFilter),
    ...(showLinkTypeFilter ? [pickOne(
      'link',
      isEs ? 'Tipo de enlace' : 'Link Type',
      [{ value: '', label: isEs ? 'Todos los enlaces' : 'All link types' }, ...SHOP_LINK_TYPE_OPTIONS.map(inLanguage)],
      currentFilters.chainType ?? '',
      (value) => updateFilter('chainType', value),
    )] : []),
    ...(showLengthFilter ? [pickMany(
      'length',
      isEs ? 'Longitud' : 'Length',
      lengthOptions.map((option) => ({ value: option.value, label: option.label })),
      visibleSelectedLengths,
      toggleLengthFilter,
    )] : []),
    ...(showWidthFilter ? [pickMany(
      'width',
      isEs ? 'Ancho' : 'Width',
      SHOP_WIDTH_RANGE_OPTIONS.map(inLanguage),
      selectedWidthRanges,
      toggleWidthFilter,
    )] : []),
    ...(showPriceFilter ? [{
      key: 'price',
      label: isEs ? 'Precio' : 'Price',
      value: priceFilterActive ? priceRangeLabel(selectedPriceMin, selectedPriceMax, priceLimits) : undefined,
      content: priceControls(),
    }] : []),
    ...(showMetalFilter ? [pickOne('metal', 'Metal', metalChoices, currentFilters.metal ?? '', updateMetalFilter)] : []),
    pickOne(
      'color',
      isEs ? 'Color del metal' : 'Metal Color',
      [{ value: '', label: isEs ? 'Todos los colores' : 'All colors' }, ...metalColorOptions.map(inLanguage)],
      visibleMetalColor ?? '',
      updateMetalColorFilter,
    ),
    pickOne(
      'purity',
      isEs ? 'Pureza' : 'Purity',
      [{ value: '', label: isEs ? 'Todas' : 'All purities' }, ...purityOptions.map(inLanguage)],
      visiblePurity ?? '',
      (value) => updateFilter('purity', value),
    ),
    pickOne(
      'brand',
      isEs ? 'Marca' : 'Brand',
      [{ value: '', label: isEs ? 'Todas las marcas' : 'All brands' }, ...brandOptions.map((brand) => ({ value: brand, label: brand }))],
      currentFilters.brand ?? '',
      (value) => updateFilter('brand', value),
    ),
    ...(showGenderFilter ? [pickOne(
      'gender',
      isEs ? 'Género' : 'Gender',
      [
        { value: '', label: isEs ? 'Todos' : 'All' },
        { value: 'Women', label: isEs ? 'Mujeres' : 'Women' },
        { value: 'Men', label: isEs ? 'Hombres' : 'Men' },
        { value: 'Unisex', label: 'Unisex' },
      ],
      currentFilters.gender ?? '',
      (value) => updateFilter('gender', value),
    )] : []),
    pickOne(
      'status',
      isEs ? 'Disponibilidad' : 'Availability',
      [
        { value: 'available', label: isEs ? 'Disponible' : 'Available' },
        { value: 'sold', label: isEs ? 'Vendido' : 'Sold' },
      ],
      selectedStatus,
      (value) => updateFilter('status', value),
    ),
  ];

  return (
    <div ref={rootRef} className={`shop-filters${isModern ? ' shop-filters-modern' : ''}`} style={{ marginBottom: '1.5rem' }} data-filters-open={filtersOpen ? 'true' : 'false'}>

      {/* Phones and tablets: one row of buttons under the search bar (owner, 2026-12-31,
          shop rows mockup 3). Sort, Metal and Type are the phone's own picker laid over
          the words, like the toolbar's sort box; Price opens its own box under the row. */}
      <div className="shop-filter-toggle-row">
        {priceOpen && <div className="shop-price-backdrop" aria-hidden="true" onClick={closePrice} />}
        <div
          className="shop-pills"
          onClickCapture={(event) => {
            if (priceOpen && !pricePillRef.current?.contains(event.target as Node)) closePrice();
          }}
        >
          <button
            type="button"
            className="shop-pill"
            aria-expanded={filtersOpen}
            aria-controls="shop-filter-panel"
            data-active={filtersOpen || activeDrawerFilterCount > 0 ? '' : undefined}
            onClick={toggleFilters}
          >
            {isEs ? 'Filtros' : 'Filters'}
            {activeDrawerFilterCount > 0 && <span className="shop-pill-count">{activeDrawerFilterCount}</span>}
          </button>
          <ShopSortSelect locale={locale} currentSort={currentFilters.sort} appearance="pill" />
          {showPriceFilter && (
            <button
              ref={pricePillRef}
              type="button"
              className="shop-pill shop-pill-price"
              aria-expanded={priceOpen}
              aria-controls="shop-price-drop"
              data-active={priceOpen || priceFilterActive ? '' : undefined}
              onClick={() => {
                if (priceOpen) closePrice();
                else setPriceOpen(true);
              }}
            >
              {priceFilterActive ? priceRangeLabel(selectedPriceMin, selectedPriceMax, priceLimits) : (isEs ? 'Precio' : 'Price')}
              <AppIcon name="arrow_drop_down" aria-hidden="true" />
            </button>
          )}
          {showMetalFilter && (
            <label className="shop-pill" data-active={currentFilters.metal ? '' : undefined}>
              <span aria-hidden="true">
                {currentFilters.metal === 'gold' ? (isEs ? 'Oro' : 'Gold') : currentFilters.metal === 'silver' ? (isEs ? 'Plata' : 'Silver') : 'Metal'}
              </span>
              <AppIcon name="arrow_drop_down" aria-hidden="true" />
              <select value={currentFilters.metal ?? ''} aria-label="Metal" onChange={(e) => updateMetalFilter(e.target.value)}>
                {metalOptions}
              </select>
            </label>
          )}
          <label className="shop-pill" data-active={visibleItemType ? '' : undefined}>
            <span aria-hidden="true">{pickedItemType ? (isEs ? pickedItemType.labelEs : pickedItemType.label) : (isEs ? 'Tipo' : 'Type')}</span>
            <AppIcon name="arrow_drop_down" aria-hidden="true" />
            <select value={visibleItemType} aria-label={isEs ? 'Artículo' : 'Item Type'} onChange={(e) => updateItemTypeFilter(e.target.value)}>
              {itemTypeSelectOptions}
            </select>
          </label>
        </div>
        {clearFiltersButton(isEs ? 'Limpiar' : 'Clear')}
        {priceOpen && showPriceFilter && (
          <div ref={priceDropRef} id="shop-price-drop" className="shop-price-drop" role="group" aria-label={isEs ? 'Precio' : 'Price'}>
            {priceControls()}
            <button type="button" className="gold-button shop-price-done" onClick={closePrice}>
              {filteredCount === 0
                ? (isEs ? 'Ninguna pieza en este rango' : 'No pieces in this range')
                : isEs
                  ? `Ver ${filteredCount} ${filteredCount === 1 ? 'pieza' : 'piezas'}`
                  : `Show ${filteredCount} ${filteredCount === 1 ? 'piece' : 'pieces'}`}
            </button>
          </div>
        )}
      </div>

      {/* Computers: every filter on its own line. */}
      <div className="shop-acc">
        <div className="shop-clear-bar">
          <span className="shop-clear-bar-title">
            {isEs ? 'Filtros' : 'Filters'}
            {activeFilterCount > 0 && <span className="shop-pill-count">{activeFilterCount}</span>}
          </span>
          {clearFiltersButton(isEs ? 'Limpiar' : 'Clear')}
        </div>
        <div className="shop-acc-search">
          <AppIcon name="search" aria-hidden="true" />
          <input
            type="search"
            defaultValue={currentFilters.q ?? ''}
            placeholder={isEs ? 'Buscar' : 'Search'}
            aria-label={isEs ? 'Buscar productos' : 'Search products'}
            onChange={(e) => typeSearch(e.target.value)}
          />
        </div>
        <ShopFilterAccordion sections={sections} />
        <div className="shop-acc-spot">
          <SpotRefreshPill
            isEs={isEs}
            label={isEs ? 'Oro' : 'Gold'}
            suffix="/oz"
            ariaLabel={isEs ? 'Precio de oro en vivo por onza troy' : 'Live gold price per troy ounce'}
            metal="gold"
            initialSpot={spotData}
            priceStyle={{ color: GOLD, fontWeight: 700 }}
          />
          <SpotRefreshPill
            isEs={isEs}
            label={isEs ? 'Plata' : 'Silver'}
            suffix="/oz"
            ariaLabel={isEs ? 'Precio de plata en vivo por onza troy' : 'Live silver price per troy ounce'}
            metal="silver"
            initialSpot={spotData}
            priceStyle={{ color: '#4b565e', fontWeight: 700 }}
          />
        </div>
      </div>

      {/* Phones and tablets: the full panel behind the Filters button. */}
      <div id="shop-filter-panel" className={`shop-filter-panel${filtersOpen ? ' is-open' : ''}`}>
        {/* Computers show the year slider above the catalog */}
        {yearFilterNode && (
          <div className="shop-year-filter-in-panel">
            {yearFilterNode}
          </div>
        )}

        {/* Category */}
        {isModern && (
          <div className="modern-sidebar-gender">
            <span className="modern-sidebar-label">{isEs ? 'Categoría' : 'Category'}</span>
            <div className="modern-sidebar-gender-grid">
              {itemGroupOptions.map((option) => {
                const active = currentItemGroup === option.value;
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => updateItemGroupFilter(option.value)}
                    aria-pressed={active}
                    className="modern-sidebar-gender-button"
                    data-active={active ? 'true' : 'false'}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

          {/* Labeled dropdowns */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
              gap: '0.6rem',
              maxWidth: '66rem',
              margin: '0 auto 0.85rem',
            }}
            className="shop-filter-grid"
          >
            {showGenderFilter && (
              <div>
                <label style={labelStyle}>{isEs ? 'Género' : 'Gender'}</label>
                {/* aria-label rather than htmlFor: this filter bar renders twice
                    (desktop rail + mobile sheet), so ids would collide. The
                    adjacent <label> is visual only and names nothing without it. */}
                <select
                  value={currentFilters.gender ?? ''}
                  onChange={(e) => updateFilter('gender', e.target.value)}
                  aria-label={isEs ? 'Género' : 'Gender'}
                  style={selectStyle}
                >
                  <option value="">{isEs ? 'Todos' : 'All'}</option>
                  <option value="Unisex">{isEs ? 'Unisex' : 'Unisex'}</option>
                  <option value="Men">{isEs ? 'Hombres' : 'Men'}</option>
                  <option value="Women">{isEs ? 'Mujeres' : 'Women'}</option>
                </select>
              </div>
            )}

            {/* Item Type */}
            <div>
              <label style={labelStyle}>{isEs ? 'Artículo' : 'Item Type'}</label>
              <select
                value={visibleItemType}
                onChange={(e) => updateItemTypeFilter(e.target.value)}
                aria-label={isEs ? 'Artículo' : 'Item Type'}
                style={selectStyle}
              >
                {itemTypeSelectOptions}
              </select>
            </div>

            {/* Link Type */}
            {showLinkTypeFilter && (
              <div>
                <label style={labelStyle}>{isEs ? 'Tipo de enlace' : 'Link Type'}</label>
                <select
                  value={currentFilters.chainType ?? ''}
                  onChange={(e) => updateFilter('chainType', e.target.value)}
                  aria-label={isEs ? 'Tipo de enlace' : 'Link Type'}
                  style={selectStyle}
                >
                  <option value="">{isEs ? 'Todos los enlaces' : 'All link types'}</option>
                  {SHOP_LINK_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{isEs ? option.labelEs : option.label}</option>
                  ))}
                </select>
              </div>
            )}

            {(showLengthFilter || showWidthFilter) && (
              <div
                className="shop-dependent-measure-filters"
                style={{
                  gridColumn: '1 / -1',
                  display: 'grid',
                  gap: '0.75rem',
                  padding: '0.15rem 0 0.25rem 0.7rem',
                  borderLeft: '2px solid rgba(115, 92, 0, 0.22)',
                }}
              >
                {showLengthFilter && (
                  <div>
                    <span style={labelStyle}>{isEs ? 'Longitud' : 'Length'}</span>
                    <div
                      className="shop-length-multi"
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.4rem',
                        alignItems: 'center',
                      }}
                    >
                      {lengthOptions.map((option) => {
                        const selected = visibleSelectedLengths.includes(option.value);
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => toggleLengthFilter(option.value)}
                            aria-pressed={selected}
                            className="shop-length-button"
                            style={{
                              minHeight: '2rem',
                              minWidth: currentFilters.itemType === 'bracelet' ? '6.2rem' : '4.3rem',
                              padding: '0.38rem 0.65rem',
                              border: `1px solid ${selected ? GOLD : BORDER}`,
                              borderRadius: '2px',
                              background: selected
                                ? 'color-mix(in srgb, var(--color-primary) 10%, var(--color-background))'
                                : 'var(--color-background)',
                              color: selected ? GOLD : 'var(--color-on-surface)',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.35rem',
                              fontFamily: 'var(--font-label)',
                              fontSize: '0.74rem',
                              fontWeight: selected ? 800 : 700,
                              lineHeight: 1.1,
                              textAlign: 'center',
                            }}
                          >
                            <AppIcon name="check"
                              aria-hidden="true"
                              style={{
                                width: '0.8rem',
                                height: '0.8rem',
                                border: `1px solid ${selected ? GOLD : 'rgba(115, 92, 0, 0.5)'}`,
                                borderRadius: '2px',
                                background: selected ? GOLD : 'transparent',
                                color: selected ? 'var(--color-background)' : 'transparent',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flex: '0 0 auto',
                                fontSize: '0.72rem',
                                fontWeight: 900,
                                lineHeight: 1,
                              }}
                              
                             />
                            <span>{isEs ? (option.labelEs ?? option.label) : (option.labelEn ?? option.label)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {showWidthFilter && (
                  <div>
                    <span style={labelStyle}>{isEs ? 'Ancho' : 'Width'}</span>
                    <div
                      className="shop-length-multi shop-width-multi"
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.4rem',
                        alignItems: 'center',
                      }}
                    >
                      {SHOP_WIDTH_RANGE_OPTIONS.map((option) => {
                        const selected = selectedWidthRanges.includes(option.value);
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => toggleWidthFilter(option.value)}
                            aria-pressed={selected}
                            className="shop-length-button shop-width-button"
                            style={{
                              minHeight: '2rem',
                              minWidth: '6.2rem',
                              padding: '0.38rem 0.65rem',
                              border: `1px solid ${selected ? GOLD : BORDER}`,
                              borderRadius: '2px',
                              background: selected
                                ? 'color-mix(in srgb, var(--color-primary) 10%, var(--color-background))'
                                : 'var(--color-background)',
                              color: selected ? GOLD : 'var(--color-on-surface)',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'flex-start',
                              gap: '0.35rem',
                              fontFamily: 'var(--font-label)',
                              fontSize: '0.74rem',
                              fontWeight: selected ? 800 : 700,
                              lineHeight: 1.1,
                              textAlign: 'left',
                            }}
                          >
                            <AppIcon name="check"
                              aria-hidden="true"
                              style={{
                                width: '0.8rem',
                                height: '0.8rem',
                                border: `1px solid ${selected ? GOLD : 'rgba(115, 92, 0, 0.5)'}`,
                                borderRadius: '2px',
                                background: selected ? GOLD : 'transparent',
                                color: selected ? 'var(--color-background)' : 'transparent',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flex: '0 0 auto',
                                fontSize: '0.72rem',
                                fontWeight: 900,
                                lineHeight: 1,
                              }}
                              
                             />
                            <span>{isEs ? option.labelEs : option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Brand */}
            <div>
              <label style={labelStyle}>{isEs ? 'Marca' : 'Brand'}</label>
              <select
                value={currentFilters.brand ?? ''}
                onChange={(e) => updateFilter('brand', e.target.value)}
                aria-label={isEs ? 'Marca' : 'Brand'}
                style={selectStyle}
              >
                <option value="">{isEs ? 'Todas las marcas' : 'All brands'}</option>
                {brandOptions.map((brand) => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </div>

            {showMetalFilter && (
              <div>
                <label style={labelStyle}>{isEs ? 'Metal' : 'Metal'}</label>
                <select
                  value={currentFilters.metal ?? ''}
                  onChange={(e) => updateMetalFilter(e.target.value)}
                  aria-label={isEs ? 'Metal' : 'Metal'}
                  style={selectStyle}
                >
                  {metalOptions}
                </select>
              </div>
            )}

            {/* Metal Color */}
            <div>
              <label style={labelStyle}>{isEs ? 'Color del metal' : 'Metal Color'}</label>
              <select
                value={visibleMetalColor ?? ''}
                aria-label={isEs ? 'Color del metal' : 'Metal Color'}
                onChange={(e) => updateMetalColorFilter(e.target.value)}
                style={selectStyle}
              >
                <option value="">{isEs ? 'Todos los colores' : 'All colors'}</option>
                {metalColorOptions.map((variant) => (
                  <option key={variant.value} value={variant.value}>{isEs ? variant.labelEs : variant.label}</option>
                ))}
              </select>
            </div>

            {/* Purity */}
            <div>
              <label style={labelStyle}>{isEs ? 'Pureza' : 'Purity'}</label>
              <select
                value={visiblePurity}
                onChange={(e) => updateFilter('purity', e.target.value)}
                aria-label={isEs ? 'Pureza' : 'Purity'}
                style={selectStyle}
              >
                <option value="">{isEs ? 'Todas' : 'All purities'}</option>
                {purityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {isEs ? option.labelEs ?? option.label : option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <ShopSortSelect
              locale={locale}
              currentSort={currentFilters.sort}
              appearance="filter"
              labelStyle={labelStyle}
              selectStyle={selectStyle}
            />

          </div>

          {showPriceFilter && priceControls()}

          {/* Exactly one public inventory status is active at a time. */}
          <fieldset
            className="shop-status-row"
            aria-label={isEs ? 'Estado del inventario' : 'Inventory status'}
          >
            {([
              { value: 'available', label: isEs ? 'Disponible' : 'Available' },
              { value: 'sold', label: isEs ? 'Vendido' : 'Sold' },
            ] as const).map((option) => (
              <label key={option.value} className="shop-status-option">
                <input
                  type="radio"
                  name="shop-status"
                  value={option.value}
                  checked={selectedStatus === option.value}
                  onChange={() => updateFilter('status', option.value)}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </fieldset>

          <div className="shop-apply-filters-row">
            <button
              type="button"
              className="shop-apply-filters-button"
              onClick={applyAndCloseFilters}
            >
              <AppIcon name="check"  aria-hidden="true" />
              <span>{isEs ? 'Guardar y aplicar filtros' : 'Save and Apply Filters'}</span>
            </button>
          </div>
        </div>

      {/* Phones and tablets: the search bar that is always in view. */}
      <div className="shop-filters-meta">
        <div className="shop-filters-meta-search">
          <input
            type="search"
            defaultValue={currentFilters.q ?? ''}
            placeholder={searchHint}
            onChange={(e) => typeSearch(e.target.value)}
            aria-label={isEs ? 'Buscar productos' : 'Search products'}
          />
        </div>
      </div>

      <style>{`
        .shop-filter-panel {
          display: none;
        }
        .shop-filter-panel.is-open {
          display: block;
        }
        .shop-filters-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 0.6rem 1rem;
          font-size: 0.8125rem;
          color: var(--color-on-surface-variant);
          font-family: var(--font-label);
        }
        .shop-filters-meta-search {
          flex: 1 1 100%;
          min-width: 0;
        }
        .shop-filters-meta-search input[type='search'] {
          width: 100%;
          padding: 0.6rem 1rem;
          border: 1px solid rgba(115, 92, 0, 0.5);
          border-radius: 999px;
          background: var(--color-background);
          color: var(--color-on-surface);
          font-family: var(--font-label);
          font-size: 0.9rem;
        }
        .shop-acc {
          display: none;
        }
        @media (min-width: 1024px) {
          .shop-acc {
            display: block;
            font-family: var(--font-label);
          }
          .shop-filters .shop-filters-meta,
          .shop-filter-panel.is-open {
            display: none;
          }
        }
        .shop-acc .shop-clear-bar-title {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--color-on-surface);
          font-size: 1.0625rem;
          font-weight: 600;
          letter-spacing: 0;
          text-transform: none;
        }
        .shop-acc .shop-clear-bar .shop-clear-button {
          min-height: 1.875rem;
          padding: 0 0.85rem;
        }
        .shop-acc .shop-clear-bar .shop-clear-button .app-icon {
          display: none;
        }
        .shop-acc-search {
          position: relative;
        }
        .shop-acc-search .app-icon {
          position: absolute;
          top: 50%;
          left: 0.8rem;
          font-size: 1rem;
          color: #77705c;
          transform: translateY(-50%);
          pointer-events: none;
        }
        .shop-filters .shop-acc-search input[type='search'] {
          width: 100%;
          min-height: 2.4rem;
          padding: 0 0.9rem 0 2.25rem;
          border: 1px solid transparent !important;
          border-radius: 999px !important;
          background: #f3f2ed !important;
          box-shadow: none;
          color: var(--color-on-surface);
          font-family: var(--font-label);
          font-size: 0.9375rem;
        }
        .shop-filters .shop-acc-search input[type='search']:focus-visible {
          outline: 2px solid ${GOLD};
          outline-offset: 1px;
        }
        .shop-acc-list {
          margin-top: 0.5rem;
        }
        .shop-acc-section {
          border-bottom: 1px solid #ebe7da;
        }
        .shop-acc-row {
          display: flex;
          width: 100%;
          min-height: 2.625rem;
          align-items: center;
          gap: 0.6rem;
          padding: 0;
          border: 0;
          background: none;
          color: var(--color-on-surface);
          cursor: pointer;
          font-family: var(--font-label);
          font-size: 0.9375rem;
          font-weight: 600;
          line-height: 1.2;
          text-align: left;
          transition: color 140ms ease;
        }
        .shop-acc-label {
          flex: none;
        }
        .shop-acc-value {
          min-width: 0;
          margin-left: auto;
          overflow: hidden;
          color: ${GOLD};
          font-size: 0.875rem;
          font-weight: 500;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .shop-acc-row .app-icon {
          flex: none;
          margin-left: auto;
          color: ${GOLD};
          font-size: 1rem;
          transition: transform 160ms ease;
        }
        .shop-acc-value + .app-icon {
          margin-left: 0;
        }
        .shop-acc-row[aria-expanded='true'] .app-icon {
          transform: rotate(180deg);
        }
        .shop-acc-row:active .app-icon {
          transform: translateY(2px);
        }
        .shop-acc-row[aria-expanded='true']:active .app-icon {
          transform: rotate(180deg) translateY(2px);
        }
        .shop-acc-row:focus-visible {
          border-radius: 4px;
          outline: 2px solid ${GOLD};
          outline-offset: -2px;
        }
        .shop-acc-body {
          padding-bottom: 0.7rem;
          animation: shop-acc-in 160ms ease-out;
        }
        @keyframes shop-acc-in {
          from { opacity: 0; transform: translateY(-0.3rem); }
        }
        .shop-acc-choices {
          margin-inline: -0.4rem;
        }
        /* Brands and item types scroll in their own box, so the bar stays small (owner,
           2026-12-31 (24)). Six and a half lines: the cut one shows there is more. */
        .shop-acc-choices[data-long] {
          max-height: 12.2rem;
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-color: rgba(115, 92, 0, 0.34) transparent;
          scrollbar-width: thin;
        }
        .shop-acc-choice {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          min-height: 1.875rem;
          padding: 0.2rem 0.4rem;
          border-radius: 6px;
          color: var(--color-on-surface);
          cursor: pointer;
          font-size: 0.9375rem;
          line-height: 1.25;
        }
        .shop-acc-choice input {
          flex: none;
          width: 1rem;
          height: 1rem;
          margin: 0;
          accent-color: ${GOLD};
          cursor: pointer;
        }
        .shop-acc-choice:has(input:checked) {
          color: #4d3d00;
          font-weight: 600;
        }
        .shop-acc-choice:has(input:focus-visible) {
          outline: 2px solid ${GOLD};
          outline-offset: -1px;
        }
        @media (hover: hover) {
          .shop-acc-row:hover {
            color: ${GOLD};
          }
          .shop-acc-choice:hover {
            background: #fbf3da;
          }
        }
        .shop-acc .shop-price-filter {
          margin: 0;
          padding: 0;
          border: 0;
          background: none;
          box-shadow: none;
        }
        /* The line above already says Price. */
        .shop-acc .shop-price-filter-header span {
          display: none !important;
        }
        .shop-acc .shop-price-filter-header {
          margin-bottom: 0.3rem;
        }
        .shop-acc-spot {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 0.4rem 0.75rem;
          padding-top: 0.75rem;
          color: var(--color-on-surface-variant);
          font-size: 0.8125rem;
          line-height: 1.2;
        }
        .shop-acc-spot > div {
          display: inline-flex;
          gap: 0.3rem;
          white-space: nowrap;
        }
        @media (prefers-reduced-motion: reduce) {
          .shop-acc-body { animation: none; }
          .shop-acc-row,
          .shop-acc-row .app-icon { transition: none; }
        }
        .shop-filter-toggle-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        /* The row scrolls sideways under the finger; Clear stays put beside it. */
        .shop-pills {
          display: flex;
          flex: 1;
          gap: 0.5rem;
          min-width: 0;
          overflow-x: auto;
          padding: 0.5rem 1.25rem 0.5rem 3px;
          margin-left: -3px;
          scrollbar-width: none;
          -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 1.25rem), transparent);
          mask-image: linear-gradient(90deg, #000 calc(100% - 1.25rem), transparent);
        }
        .shop-pills::-webkit-scrollbar {
          display: none;
        }
        .shop-pill {
          position: relative;
          display: inline-flex;
          flex: none;
          align-items: center;
          gap: 0.25rem;
          /* Slim ovals (owner, 2026-12-31). The tap area below is taller than the oval. */
          min-height: 1.875rem;
          padding: 0 0.95rem;
          border: 1px solid #b9b19a;
          border-radius: 999px;
          background: #ffffff;
          color: var(--color-on-surface);
          cursor: pointer;
          font-family: var(--font-label);
          font-size: 0.9375rem;
          font-weight: 500;
          line-height: 1;
          white-space: nowrap;
          transition: transform 120ms ease, background-color 120ms ease;
        }
        button.shop-pill::after,
        .shop-filter-toggle-row .shop-clear-button::before {
          content: '';
          position: absolute;
          inset: -0.5rem 0;
        }
        .shop-pill .app-icon {
          margin-right: -0.2rem;
          font-size: 1rem;
        }
        .shop-pill[data-active] {
          border-color: #b5890c;
          background: #f8ecc4;
          color: #4d3d00;
        }
        .shop-pill:active {
          transform: scale(0.95);
        }
        .shop-pill:focus-visible,
        .shop-pill:has(select:focus-visible) {
          outline: 2px solid ${GOLD};
          outline-offset: 1px;
        }
        @media (hover: hover) {
          .shop-pill:hover {
            background: #fbf3da;
          }
        }
        .shop-pill select {
          position: absolute;
          inset: -0.5rem 0;
          width: 100%;
          height: calc(100% + 1rem);
          opacity: 0;
          cursor: pointer;
          appearance: none;
        }
        .shop-pill-count {
          display: grid;
          place-items: center;
          min-width: 1.2rem;
          height: 1.2rem;
          margin-right: -0.35rem;
          padding: 0 0.3rem;
          border-radius: 999px;
          background: var(--color-primary);
          color: #ffffff;
          font-size: 0.78rem;
        }
        /* Phones and tablets: search bar first, then the buttons, then the open panel. */
        @media (max-width: 1023.98px) {
          /* No box of its own, so the button row can stay pinned for the whole catalog
             (owner, 2026-12-31: "sticky to the top … just like on eBay"). */
          .shop-filters {
            display: contents;
          }
          .shop-filter-toggle-row {
            position: sticky;
            top: var(--site-header-height);
            z-index: 30;
            margin-inline: calc(-1 * var(--shop-gutter));
            padding: 0.0625rem var(--shop-gutter);
            border-bottom: 1px solid #eae7dc;
            background: #ffffff;
          }
          .shop-filters.shop-filters-modern > .shop-filters-meta {
            order: -1;
            margin: 0 0 0.25rem;
            padding: 0;
            border: 0;
          }
          .shop-filters .shop-filters-meta-search input[type='search'] {
            min-height: 2.75rem;
            border-color: transparent !important;
            border-radius: 999px !important;
            background: #f3f2ed !important;
            box-shadow: none;
          }
          .shop-filters .shop-filters-meta-search input[type='search']:focus-visible {
            outline: 2px solid ${GOLD};
            outline-offset: 1px;
          }
          .shop-filter-panel.is-open {
            margin-top: 0.9rem;
          }
          .shop-filter-toggle-row .shop-clear-button {
            position: relative;
            flex: none;
            min-height: 1.875rem !important; /* beats the taller Clear in larger-text.css */
            padding: 0 0.95rem;
          }
          .shop-filter-toggle-row .shop-clear-button .app-icon {
            display: none;
          }
        }
        .shop-pill-price .app-icon {
          transition: transform 160ms ease;
        }
        .shop-pill-price[aria-expanded='true'] .app-icon {
          transform: rotate(180deg);
        }
        /* Catches the tap that closes the box. Under the row's own buttons, over the page. */
        .shop-price-backdrop {
          position: fixed;
          inset: 0;
          z-index: -1;
        }
        .shop-price-drop {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          max-height: calc(var(--app-vh) - var(--site-header-height) - 3.25rem);
          overflow-y: auto;
          overscroll-behavior: contain;
          padding: 1rem var(--shop-gutter) 1.1rem;
          border-bottom: 1px solid #e3ddca;
          border-radius: 0 0 14px 14px;
          background: #ffffff;
          box-shadow: 0 18px 30px rgba(42, 34, 12, 0.18);
          animation: shop-price-drop-in 160ms ease-out;
        }
        @keyframes shop-price-drop-in {
          from { opacity: 0; transform: translateY(-0.5rem); }
        }
        .shop-price-drop > .shop-price-filter {
          margin: 0 auto;
          padding: 0;
          border: 0;
          box-shadow: none;
        }
        .shop-price-drop .shop-price-input-row input {
          min-height: 2.75rem;
        }
        .shop-price-drop > .shop-price-done {
          display: flex;
          width: 100%;
          max-width: 38rem;
          min-height: 2.9rem;
          margin: 0.9rem auto 0;
          border-radius: 8px;
        }
        @media (prefers-reduced-motion: reduce) {
          .shop-price-drop { animation: none; }
          .shop-pill-price .app-icon { transition: none; }
        }
        /* Phones: tight enough that part of the next button shows, so the row reads as scrollable. */
        @media (max-width: 480px) {
          .shop-pills {
            gap: 0.375rem;
            -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 0.75rem), transparent);
            mask-image: linear-gradient(90deg, #000 calc(100% - 0.75rem), transparent);
          }
          .shop-pill {
            gap: 0.15rem;
            padding: 0 0.75rem;
          }
          .shop-filter-toggle-row {
            gap: 0.375rem;
          }
          .shop-filter-toggle-row .shop-clear-button {
            padding-inline: 0.75rem;
          }
        }
        .shop-clear-bar {
          display: none;
        }
        .shop-clear-bar-title {
          color: ${GOLD};
          font-family: var(--font-label);
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          line-height: 1;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .shop-clear-button {
          min-height: 2.25rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          border: 1.5px solid #b5890c;
          border-radius: 999px;
          background: #fbf3da;
          color: #4a3b00;
          cursor: pointer;
          font-family: var(--font-label);
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          line-height: 1;
          padding: 0.4rem 0.9rem;
          text-transform: uppercase;
          white-space: nowrap;
          transition: transform 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
        }
        .shop-clear-button .app-icon {
          font-size: 1rem;
          line-height: 1;
        }
        .shop-clear-button:focus-visible {
          outline: 2px solid ${GOLD};
          outline-offset: 2px;
        }
        .shop-clear-button[aria-disabled='true'] {
          border-color: rgba(115, 92, 0, 0.18);
          background: #ffffff;
          color: rgba(80, 70, 40, 0.45);
          cursor: default;
          filter: none;
        }
        .shop-clear-button[aria-disabled='false']:active {
          transform: scale(0.95);
          transition-duration: 0.05s;
        }
        @media (hover: hover) {
          .shop-clear-button[aria-disabled='false']:hover:not(:active) {
            transform: translateY(-1px);
            background: #f6e6b4;
            box-shadow: 0 6px 16px rgba(115, 92, 0, 0.2);
          }
        }
        /* Computer: stays in view while the panel scrolls inside itself. */
        @media (min-width: 1024px) {
          .shop-clear-bar {
            position: sticky;
            top: 0;
            z-index: 5;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.5rem;
            padding: 0.7rem 0;
            background: #ffffff;
          }
          /* Out to the edges of the white panel (its padding is 1rem). */
          .shop-filters-modern .shop-clear-bar {
            top: -1rem;
            margin: -1rem -1rem 0;
            padding: 0.7rem 1rem;
          }
        }
        .shop-length-button,
        .shop-price-filter-header button {
          transition: transform 100ms ease, opacity 100ms ease;
        }
        .shop-length-button:active,
        .shop-price-filter-header button:active {
          transform: scale(0.93);
          transition-duration: 0.05s;
        }
        .shop-apply-filters-row {
          display: flex;
          justify-content: center;
          margin: 1rem auto 0.15rem;
          max-width: 32rem;
        }
        .shop-apply-filters-button {
          min-height: 3.2rem;
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          border: 1px solid rgba(145, 105, 0, 0.18);
          border-radius: 8px;
          background: linear-gradient(135deg, #dcb336, #b5890c);
          color: #fffdf7;
          cursor: pointer;
          font-family: var(--font-label);
          font-size: 0.78rem;
          font-weight: 900;
          letter-spacing: 0.1em;
          line-height: 1.15;
          padding: 0.75rem 1rem;
          text-align: center;
          text-transform: uppercase;
          box-shadow: 0 14px 30px rgba(181, 137, 12, 0.22);
          transition: transform 160ms ease, box-shadow 160ms ease, filter 160ms ease;
        }
        .shop-apply-filters-button:hover {
          filter: brightness(1.04);
          box-shadow: 0 16px 34px rgba(181, 137, 12, 0.28);
          transform: translateY(-1px);
        }
        .shop-apply-filters-button:active {
          transform: scale(0.97);
          filter: brightness(0.98);
          transition-duration: 0.05s;
        }
        .shop-apply-filters-button .app-icon {
          font-size: 1.15rem;
          line-height: 1;
        }
        .shop-price-filter {
          max-width: 38rem;
          margin: 0 auto 0.95rem;
          padding: 0.8rem 0.9rem 0.9rem;
          border: 1px solid rgba(115, 92, 0, 0.18);
          border-radius: 7px;
          background: rgba(255, 255, 255, 0.76);
          box-shadow: 0 10px 24px rgba(42, 34, 12, 0.05);
        }
        .shop-price-filter-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
          margin-bottom: 0.85rem;
        }
        .shop-price-filter-header strong {
          display: block;
          color: var(--color-on-surface);
          font-family: var(--font-label);
          font-size: 0.9rem;
          font-weight: 900;
          line-height: 1.1;
        }
        .shop-price-filter-header button {
          border: 0;
          background: none;
          color: ${GOLD};
          cursor: pointer;
          font-family: var(--font-label);
          font-size: 0.62rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          line-height: 1.4;
          padding: 0.05rem 0;
          text-decoration: underline;
          text-transform: uppercase;
          text-underline-offset: 3px;
        }
        .shop-range-slider {
          --range-dot: 16px;
          position: relative;
          height: 1.7rem;
          margin: 0.15rem 0 0.75rem;
          cursor: pointer;
          /* Up and down still scrolls the filters; sideways moves a dot. */
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-touch-callout: none;
          -webkit-tap-highlight-color: transparent;
        }
        .shop-range-slider::before,
        .shop-range-slider::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          top: 50%;
          height: 0.28rem;
          border-radius: 999px;
          transform: translateY(-50%);
        }
        .shop-range-slider::before {
          background: rgba(115, 92, 0, 0.16);
        }
        .shop-range-slider::after {
          left: calc(var(--range-dot) / 2 + (100% - var(--range-dot)) * var(--range-from));
          right: calc(var(--range-dot) / 2 + (100% - var(--range-dot)) * (1 - var(--range-to)));
          background: linear-gradient(90deg, #d8ad2d, #9c7608);
        }
        /* The bar handles the finger (ShopRangeSlider); these draw the dots and serve the keyboard. */
        .shop-range-slider input[type='range'] {
          position: absolute;
          inset: 0;
          z-index: 2;
          width: 100%;
          height: 100%;
          margin: 0;
          padding: 0 !important;
          appearance: none;
          background: transparent;
          outline: none;
          pointer-events: none;
        }
        .shop-range-slider input[type='range']::-webkit-slider-runnable-track {
          height: 0.28rem;
          background: transparent;
        }
        .shop-range-slider input[type='range']::-webkit-slider-thumb {
          box-sizing: border-box;
          width: var(--range-dot);
          height: var(--range-dot);
          margin-top: calc((0.28rem - var(--range-dot)) / 2);
          appearance: none;
          border: 2px solid #fffdf7;
          border-radius: 999px;
          background: ${GOLD};
          box-shadow: 0 3px 10px rgba(42, 34, 12, 0.24);
        }
        .shop-range-slider input[type='range']::-moz-range-track {
          height: 0.28rem;
          background: transparent;
        }
        .shop-range-slider input[type='range']::-moz-range-thumb {
          box-sizing: border-box;
          width: var(--range-dot);
          height: var(--range-dot);
          border: 2px solid #fffdf7;
          border-radius: 999px;
          background: ${GOLD};
          box-shadow: 0 3px 10px rgba(42, 34, 12, 0.24);
        }
        .shop-range-slider input[type='range']:focus-visible::-webkit-slider-thumb {
          outline: 2px solid rgba(115, 92, 0, 0.34);
          outline-offset: 3px;
        }
        .shop-range-slider input[type='range']:focus-visible::-moz-range-thumb {
          outline: 2px solid rgba(115, 92, 0, 0.34);
          outline-offset: 3px;
        }
        /* Fingers: bigger dots, and a bar tall enough to hit without aiming. */
        @media (max-width: 1023.98px), (pointer: coarse) {
          .shop-range-slider {
            --range-dot: 26px;
            height: 3rem;
            margin: 0 0 0.35rem;
          }
        }
        .shop-price-drop .shop-range-slider {
          touch-action: none;
        }
        .shop-price-input-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.6rem;
        }
        .shop-price-input-row label {
          display: grid;
          gap: 0.25rem;
          color: var(--color-on-surface-variant);
          font-family: var(--font-label);
          font-size: 0.58rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }
        .shop-price-input-row input {
          min-height: 2.25rem;
          width: 100%;
          border: 1px solid rgba(115, 92, 0, 0.22);
          border-radius: 5px;
          background: #ffffff;
          color: var(--color-on-surface);
          font-family: var(--font-label);
          font-size: 0.82rem;
          font-weight: 800;
          padding: 0.3rem 0.55rem;
        }
        @media (min-width: 1024px) {
          .shop-filters {
            border: 1px solid rgba(115, 92, 0, 0.22);
            background: color-mix(in srgb, var(--color-primary) 3%, var(--color-background));
            padding: 0.85rem;
            margin-bottom: 0 !important;
          }
          .shop-filter-toggle-row {
            display: none !important;
          }
        }
        .shop-filters-modern {
          border: none !important;
          background: transparent !important;
          padding: 0 !important;
        }
        .shop-filters-modern input[type="search"] {
          min-height: 2.75rem;
          border-color: rgba(115, 92, 0, 0.16) !important;
          border-radius: 7px !important;
          background: #ffffff !important;
          box-shadow: 0 10px 24px rgba(42, 34, 12, 0.05);
        }
        .modern-sidebar-gender {
          margin: 0.9rem 0;
        }
        .modern-sidebar-label {
          display: block;
          margin-bottom: 0.45rem;
          color: var(--color-on-surface-variant);
          font-family: var(--font-label);
          font-size: 0.62rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          line-height: 1;
          text-transform: uppercase;
        }
        .modern-sidebar-gender-grid {
          display: grid;
          /* Each button as wide as its words need, so both stay on one line. */
          grid-template-columns: auto auto;
          gap: 0.55rem;
        }
        .modern-sidebar-gender-button {
          min-height: 2.7rem;
          border: 1px solid rgba(115, 92, 0, 0.16);
          border-radius: var(--radius-lg);
          background: #ffffff;
          color: var(--color-on-surface-variant);
          cursor: pointer;
          font-family: var(--font-label);
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          box-shadow: 0 8px 18px rgba(42, 34, 12, 0.05);
          transition: background 160ms ease, color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
        }
        .modern-sidebar-gender-button[data-active="true"] {
          background: linear-gradient(135deg, #dbb236, #b88a0b);
          border-color: transparent;
          color: #fffdf7;
          box-shadow: 0 12px 22px rgba(181, 137, 12, 0.18);
        }
        .modern-sidebar-gender-button:hover {
          transform: translateY(-1px);
        }
        .modern-sidebar-gender-button:active {
          transform: scale(0.95);
          transition-duration: 0.05s;
        }
        .shop-filters-modern .shop-filter-grid {
          gap: 0.72rem !important;
        }
        .shop-filters-modern select {
          min-height: 2.65rem;
          border-color: rgba(115, 92, 0, 0.18) !important;
          border-radius: 7px !important;
          background-color: #ffffff !important;
          box-shadow: 0 8px 18px rgba(42, 34, 12, 0.04);
        }
        .shop-status-row {
          display: flex;
          justify-content: center;
          gap: 1.25rem;
          margin: 0 0 0.5rem;
          padding: 0;
          border: 0;
        }
        .shop-status-option {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          color: var(--color-on-surface-variant);
          cursor: pointer;
          font-family: var(--font-label);
          font-size: 0.8125rem;
        }
        .shop-status-option input {
          width: 0.9rem;
          height: 0.9rem;
          accent-color: #735c00;
          cursor: pointer;
        }
        .shop-filters-modern .shop-status-row {
          padding-top: 0.1rem;
        }
        .shop-filters-modern > div:last-of-type {
          justify-content: space-between !important;
          border-top: 1px solid rgba(115, 92, 0, 0.12);
          margin-top: 0.9rem;
          padding-top: 0.8rem;
        }
        @media (max-width: 900px) {
          .shop-filter-grid { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
        }
        @media (max-width: 600px) {
          .shop-filter-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .shop-length-button { flex: 1 1 calc(33.333% - 0.4rem); min-width: 0 !important; }
          .shop-price-filter {
            padding: 0.7rem;
          }
        }
        @media (max-width: 400px) {
          .shop-filter-grid { grid-template-columns: 1fr !important; }
          .shop-length-button { flex-basis: calc(50% - 0.4rem); }
        }
        /* ERA/Year slider embedded in the filter panel (mobile/tablet only) */
        .shop-year-filter-in-panel {
          margin-bottom: 0.85rem;
        }
        @media (prefers-reduced-motion: reduce) {
          .modern-sidebar-gender-button,
          .shop-clear-button,
          .shop-length-button,
          .shop-price-filter-header button,
          .shop-apply-filters-button {
            transition: none;
          }
          .modern-sidebar-gender-button:hover,
          .modern-sidebar-gender-button:active,
          .shop-clear-button[aria-disabled='false']:hover:not(:active),
          .shop-clear-button[aria-disabled='false']:active,
          .shop-length-button:active,
          .shop-price-filter-header button:active,
          .shop-apply-filters-button:hover,
          .shop-apply-filters-button:active {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
}
