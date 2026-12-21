'use client';

import { useEffect, useId, useRef, useState } from 'react';
import GoogleWordmark from '@/components/GoogleWordmark';
import {
  ADDRESS_SUGGEST_DEBOUNCE_MS,
  ADDRESS_SUGGEST_MIN_CHARS,
  highlightPieces,
  type AddressPick,
  type AddressSuggestion,
} from '@/lib/address-autocomplete';

/**
 * A Street Address box that suggests real U.S. addresses while you type and
 * fills the other boxes when you pick one (owner, 2026-12-20, address mockup 1).
 * Lookups go through our own routes (lib/address-autocomplete.ts).
 *
 * ⛔ It must always behave like a plain input when anything goes wrong: no key
 * (`enabled: false` → no more lookups this page visit), Google down, rate
 * limit, nothing found, or the shopper chooses "Type it in yourself".
 * Browser autofill keeps working: the `autoComplete` token is passed through.
 */

// Once the server says the feature is off, no box on the page asks again.
let serviceOff = false;

function newSessionToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

const pinIcon = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);
const pencilIcon = (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20h9" />
    <path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

export default function AddressAutocompleteInput({
  id,
  value,
  onChange,
  onPick,
  isEs,
  autoComplete,
  required,
  className = 'form-field',
  focusAfterPickId,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  /** The picked address. The parent sets its boxes (Street included). */
  onPick: (address: AddressPick) => void;
  isEs: boolean;
  autoComplete: string;
  required?: boolean;
  className?: string;
  /** The box to move to after a pick (the Apartment box). */
  focusAfterPickId?: string;
  /** Overrides the "Start typing your address" hint ('' = none, e.g. a printed sheet). */
  placeholder?: string;
}) {
  const listId = useId();
  const [items, setItems] = useState<AddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [dismissed, setDismissed] = useState(false);
  const session = useRef<string>('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const request = useRef<AbortController | null>(null);
  const latest = useRef(value);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    request.current?.abort();
  }, []);

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function lookUp(text: string) {
    if (timer.current) clearTimeout(timer.current);
    request.current?.abort();
    if (serviceOff || dismissed || text.trim().length < ADDRESS_SUGGEST_MIN_CHARS) {
      setItems([]);
      close();
      return;
    }
    timer.current = setTimeout(async () => {
      const controller = new AbortController();
      request.current = controller;
      if (!session.current) session.current = newSessionToken();
      try {
        const res = await fetch('/api/address/suggest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ input: text, session: session.current, locale: isEs ? 'es' : 'en' }),
          signal: controller.signal,
        });
        const data = await res.json().catch(() => null);
        if (data?.enabled === false) serviceOff = true;
        const found: AddressSuggestion[] = Array.isArray(data?.suggestions) ? data.suggestions : [];
        // Ignore an answer for text the shopper has since changed or left.
        if (latest.current !== text || document.activeElement !== inputRef.current) return;
        setItems(found);
        setActive(found.length ? 0 : -1);
        setOpen(found.length > 0);
      } catch {
        // Aborted or offline: stay a plain box.
      }
    }, ADDRESS_SUGGEST_DEBOUNCE_MS);
  }

  async function pick(item: AddressSuggestion) {
    close();
    setItems([]);
    if (timer.current) clearTimeout(timer.current);
    request.current?.abort();
    const token = session.current;
    session.current = '';
    // Show the street at once; the rest arrives with the details answer.
    latest.current = item.main;
    onChange(item.main);
    try {
      const res = await fetch('/api/address/details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ placeId: item.placeId, session: token }),
      });
      const data = await res.json().catch(() => null);
      if (data?.address && latest.current === item.main) {
        latest.current = data.address.line1;
        onPick(data.address as AddressPick);
      }
    } catch {
      // Keep the street line; the shopper fills the rest.
    }
    if (focusAfterPickId) document.getElementById(focusAfterPickId)?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || items.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      void pick(items[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      close();
    }
  }

  const optionId = (i: number) => `${listId}-opt-${i}`;

  return (
    <div className="address-suggest">
      <input
        ref={inputRef}
        id={id}
        className={`${className}${open ? ' address-suggest__input--open' : ''}`}
        autoComplete={autoComplete}
        required={required}
        value={value}
        placeholder={placeholder ?? (isEs ? 'Empiece a escribir su dirección' : 'Start typing your address')}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        onChange={(e) => {
          const next = e.target.value;
          latest.current = next;
          onChange(next);
          if (dismissed && next.trim().length < ADDRESS_SUGGEST_MIN_CHARS) setDismissed(false);
          lookUp(next);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => close()}
      />
      <div
        id={listId}
        className="address-suggest__list"
        role="listbox"
        aria-label={isEs ? 'Direcciones sugeridas' : 'Suggested addresses'}
        hidden={!open}
        // Keep focus in the box while a suggestion is pressed, so blur does
        // not close the list before the click lands.
        onMouseDown={(e) => e.preventDefault()}
      >
        {items.map((item, i) => (
          <div
            key={item.placeId}
            id={optionId(i)}
            role="option"
            aria-selected={i === active}
            className={`address-suggest__option${i === active ? ' is-active' : ''}`}
            onMouseEnter={() => setActive(i)}
            onClick={() => void pick(item)}
          >
            <span className="address-suggest__pin">{pinIcon}</span>
            <span className="address-suggest__text">
              <span className="address-suggest__main">
                {highlightPieces(item.main, item.matches).map((piece, j) =>
                  piece.bold ? <b key={j}>{piece.text}</b> : <span key={j}>{piece.text}</span>,
                )}
              </span>
              {item.secondary && <span className="address-suggest__secondary">{item.secondary.replace(/, (USA|EE\. UU\.|Estados Unidos)$/, '')}</span>}
            </span>
          </div>
        ))}
        <button
          type="button"
          className="address-suggest__manual"
          onClick={() => {
            setDismissed(true);
            close();
            setItems([]);
            inputRef.current?.focus();
          }}
        >
          {pencilIcon}
          <span>
            {isEs ? '¿No la encuentra? ' : 'Can’t find it? '}
            <u>{isEs ? 'Escríbala usted' : 'Type it in yourself'}</u>
          </span>
        </button>
        {/* Google requires its logo under suggestions shown without a map. */}
        <div className="address-suggest__powered">
          powered by <GoogleWordmark height="0.95em" />
        </div>
      </div>
    </div>
  );
}

/** Gold tint + tick on a box Google filled, until the shopper changes it. */
export function AutofilledBox({ on, select = false, children }: { on: boolean; select?: boolean; children: React.ReactNode }) {
  return (
    <div className={`address-filled${on ? ' is-filled' : ''}${select ? ' is-select' : ''}`}>
      {children}
    </div>
  );
}

/** The one-line note under the boxes after a pick. */
export function AutofilledNote({ show, isEs }: { show: boolean; isEs: boolean }) {
  if (!show) return null;
  return (
    <p className="address-filled-note" role="status">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 6 9 17l-5-5" />
      </svg>
      {isEs
        ? 'Completado con su selección — puede cambiar cualquier casilla.'
        : 'Filled in from your pick — you can still change any box.'}
    </p>
  );
}
