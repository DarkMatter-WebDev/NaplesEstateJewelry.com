'use client';

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AppIcon } from '@/components/AppIcon';
import { useShopNavigation } from '@/components/shop/ShopNavigationProgress';

export interface ShopFilterSection {
  key: string;
  label: string;
  /** What is picked, shown on the closed line. */
  value?: string;
  content: ReactNode;
}

/**
 * The computer's filter list: one line per filter, opened by a click (owner,
 * 2026-12-31 (24), version A). Any number can be open at once. Moving the year in here
 * (version B) is one more section. Phones and tablets have their own panel (ShopFilters).
 */
export function ShopFilterAccordion({ sections }: { sections: ShopFilterSection[] }) {
  const id = useId();
  const [open, setOpen] = useState<string[]>([]);
  const opened = useRef<HTMLElement | null>(null);

  // A section opened near the bottom of the column: scroll the column, never the page.
  useLayoutEffect(() => {
    const section = opened.current;
    opened.current = null;
    const column = section?.closest<HTMLElement>('.shop-filter-sidebar');
    if (!section || !column) return;
    // A long list (brands, item types) opens on what is picked.
    const list = section.querySelector<HTMLElement>('.shop-acc-choices');
    const picked = list?.querySelector('input:checked')?.parentElement;
    if (list && picked) list.scrollTop += picked.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom + 40;
    const box = section.getBoundingClientRect();
    const view = column.getBoundingClientRect();
    const hidden = box.bottom + 8 - view.bottom;
    const room = box.top - view.top - parseFloat(getComputedStyle(column).scrollPaddingTop || '0');
    if (hidden > 0 && room > 0) column.scrollTop += Math.min(hidden, room);
  }, [open]);

  return (
    <div className="shop-acc-list">
      {sections.map(({ key, label, value, content }) => {
        const isOpen = open.includes(key);
        return (
          <div key={key} className="shop-acc-section" data-section={key}>
            <button
              type="button"
              className="shop-acc-row"
              aria-expanded={isOpen}
              aria-controls={`${id}-${key}`}
              onClick={(event) => {
                opened.current = isOpen ? null : event.currentTarget.parentElement;
                setOpen(isOpen ? open.filter((item) => item !== key) : [...open, key]);
              }}
            >
              <span className="shop-acc-label">{label}</span>
              {!isOpen && value && <span className="shop-acc-value" title={value}>{value}</span>}
              <AppIcon name="expand_more" aria-hidden="true" strokeWidth={2.4} />
            </button>
            {isOpen && (
              <div id={`${id}-${key}`} className="shop-acc-body" role="group" aria-label={label}>
                {content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface ChoicesProps {
  options: { value: string; label: string }[];
  selected: string[];
  onPick: (value: string) => void;
  /** Tick as many as wanted (length, width) instead of one. */
  multiple?: boolean;
}

export function ShopFilterChoices({ options, selected, onPick, multiple = false }: ChoicesProps) {
  const name = useId();
  const { isPending } = useShopNavigation();
  // The dot moves at the click, not when the new list arrives.
  const [picked, setPicked] = useState<string[] | null>(null);
  if (picked && !isPending) setPicked(null);
  const shown = (isPending && picked) || selected;

  return (
    <div className="shop-acc-choices" data-long={options.length > 7 ? '' : undefined}>
      {options.map(({ value, label }) => (
        <label key={value} className="shop-acc-choice">
          <input
            type={multiple ? 'checkbox' : 'radio'}
            name={name}
            value={value}
            checked={shown.includes(value)}
            onChange={() => {
              setPicked(!multiple ? [value] : shown.includes(value) ? shown.filter((item) => item !== value) : [...shown, value]);
              onPick(value);
            }}
          />
          <span>{label}</span>
        </label>
      ))}
    </div>
  );
}
