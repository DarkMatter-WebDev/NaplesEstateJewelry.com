'use client';

import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { hasIdFile } from '@/lib/customer-id-file';
import { CUSTOMER_LOOKUP_MIN_CHARS, listName, type LookupPerson, type PersonCertificate } from '@/lib/customer-lookup';

/**
 * "Previous customer" (owner mockup 1, approved 2026-12-12): one line at the
 * top of a buy receipt's Seller section (`variant="sheet"`, drawn like the
 * paper's other boxes) and of Instant Sale's "2. Customer" (`variant="sale"`,
 * a form field). Start typing a first name, a last name or a phone; the list
 * under the box shows the people who sold to us or bought from us, newest visit
 * first; pick one and the parent fills its boxes. Once picked, the line shows
 * who, where from, and Clear.
 *
 * The component only searches and reports the pick. What gets filled, what
 * stays as typed, and what comes along (ID photo, thumbprint, a certificate) is
 * the parent's business — see lib/customer-fill.ts.
 *
 * ⛔ The list carries names, phones, emails and visit dates only — never an ID
 * number or a picture, only an "ID on file" tag (2026-12-25). The pick carries
 * WHERE the pictures are; showing one still takes the admin's own signed link.
 */

export type PickedPerson = LookupPerson & { certificate: PersonCertificate | null };

const WAIT_MS = 220;

function shortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
}

/** "Sold to us Mar 3, 2026 · Bought Nov 12, 2026" — one tag per kind, newest of each. */
function visitLine(person: LookupPerson): { sold: string | null; bought: string | null; web: boolean } {
  const sold = person.visits.find((v) => v.kind === 'sold');
  const bought = person.visits.find((v) => v.kind === 'bought');
  return {
    sold: sold ? shortDate(sold.at) : null,
    bought: bought ? shortDate(bought.at) : null,
    web: bought?.kind === 'bought' ? bought.web : false,
  };
}

export default function CustomerPicker({
  variant,
  picked,
  onPick,
  onClear,
  withCertificates = false,
  disabled = false,
}: {
  variant: 'sheet' | 'sale';
  /** Who is picked: the line then shows this and Clear instead of the search box. */
  picked: { name: string; from: string } | null;
  onPick: (person: PickedPerson) => void;
  onClear: () => void;
  /** The sale forms: each person also brings their usable Florida certificate on file. */
  withCertificates?: boolean;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [people, setPeople] = useState<PickedPerson[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const run = useRef(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const listId = useId();

  /** Typing: the list is cleared at once below the minimum; otherwise the search below runs after a short wait. */
  function changeQuery(value: string) {
    setQuery(value);
    if (value.trim().length < CUSTOMER_LOOKUP_MIN_CHARS) {
      run.current += 1;
      setPeople(null);
      setSearching(false);
      setOpen(false);
    } else {
      setSearching(true);
    }
  }

  useEffect(() => {
    const q = query.trim();
    if (q.length < CUSTOMER_LOOKUP_MIN_CHARS) return;
    const mine = ++run.current;
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/customers/search?q=${encodeURIComponent(q)}${withCertificates ? '&certificates=1' : ''}`, { cache: 'no-store' });
        const data = (await res.json().catch(() => ({}))) as { people?: PickedPerson[] };
        if (mine !== run.current) return;
        setPeople(Array.isArray(data.people) ? data.people : []);
        setFailed(!res.ok);
        setActive(0);
        setOpen(true);
      } catch {
        if (mine !== run.current) return;
        setPeople([]);
        setFailed(true);
      } finally {
        if (mine === run.current) setSearching(false);
      }
    }, WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [query, withCertificates]);

  // A click anywhere else closes the list.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  function pick(person: PickedPerson) {
    run.current += 1;
    setQuery('');
    setPeople(null);
    setOpen(false);
    onPick(person);
  }

  function onKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || !people || people.length === 0) {
      if (event.key === 'Escape') setOpen(false);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, people.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const person = people[active];
      if (person) pick(person);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  }

  const sheet = variant === 'sheet';
  const hintText = picked
    ? 'filled from the last record; anything you typed first stayed as typed'
    : 'start typing a first name, last name or phone';
  const showList = open && people !== null;

  return (
    <div ref={boxRef} className={`cust-pick no-print${sheet ? ' is-sheet' : ' is-sale'}${picked ? ' is-picked' : ''}`}>
      <div className="cust-pick-line">
        {sheet && <span className="cust-pick-icon" aria-hidden="true">⌕</span>}
        {picked ? (
          <span className={sheet ? 'sheet-input cust-pick-picked' : 'form-field cust-pick-picked'} aria-live="polite">
            <strong>{picked.name}</strong>
            <span className="cust-pick-from"> · from {picked.from}</span>
          </span>
        ) : (
          <input
            id={inputId}
            className={sheet ? 'sheet-input' : 'form-field'}
            type="text"
            inputMode="search"
            role="combobox"
            value={query}
            disabled={disabled}
            autoComplete="off"
            spellCheck={false}
            placeholder={sheet ? undefined : 'Start typing a name or phone'}
            aria-label="Previous customer"
            aria-autocomplete="list"
            aria-expanded={showList}
            aria-controls={listId}
            onChange={(e) => changeQuery(e.target.value)}
            onFocus={() => { if (people) setOpen(true); }}
            onKeyDown={onKey}
          />
        )}
        {picked && (
          <button type="button" className="cust-pick-clear" disabled={disabled} onClick={onClear}>Clear</button>
        )}
        <label htmlFor={inputId} className={sheet ? 'brs-label cust-pick-label' : 'form-label cust-pick-label'}>
          Previous customer<span className="cust-pick-hint"> · {searching ? 'looking…' : hintText}</span>
        </label>
      </div>

      {showList && (
        <ul id={listId} role="listbox" className="cust-pick-drop" aria-label="Previous customers">
          {people.length === 0 ? (
            <li className="cust-pick-none">{failed ? 'Could not search right now.' : 'Nobody on file matches. Fill the boxes in as usual.'}</li>
          ) : (
            people.map((person, index) => {
              const line = visitLine(person);
              return (
                <li key={person.key} role="option" aria-selected={index === active}>
                  <button
                    type="button"
                    className={`cust-pick-row${index === active ? ' is-active' : ''}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => pick(person)}
                  >
                    <span className="cust-pick-name">{listName(person)}</span>
                    <span className="cust-pick-phone">{person.phone ?? person.email ?? ''}</span>
                    <span className="cust-pick-when">
                      {[
                        line.sold && <><span className="cust-pick-tag is-sold">Sold to us</span> {line.sold}</>,
                        line.bought && <><span className="cust-pick-tag is-bought">Bought</span> {line.bought}{line.web ? ' · web order' : null}</>,
                        hasIdFile(person.idFile) && <span className="cust-pick-tag is-id">ID on file</span>,
                        person.certificate && 'tax certificate on file',
                      ].filter(Boolean).map((piece, at) => (
                        // Each piece stays whole; a person with several takes a second line instead of being cut off.
                        <Fragment key={at}>{at > 0 && ' '}<span className="cust-pick-piece">{at > 0 && '· '}{piece}</span></Fragment>
                      ))}
                    </span>
                  </button>
                </li>
              );
            })
          )}
          <li className="cust-pick-foot">{people.length > 0 ? 'Newest visit first · ↑ ↓ then Enter' : ''}</li>
        </ul>
      )}
      <style>{PICKER_CSS}</style>
    </div>
  );
}

/** Mockup 1's picker, in the paper's own colours. `is-sheet` sits inside `.buy-receipt-sheet`; `is-sale` beside `.form-field`s. */
const PICKER_CSS = `
.cust-pick{position:relative;margin:6px 0 10px}
.cust-pick.is-sale{margin:0}
.cust-pick-line{display:grid;grid-template-columns:22px minmax(0,1fr) auto;grid-template-areas:'icon input clear' 'label label label';align-items:center;column-gap:6px}
.cust-pick.is-sale .cust-pick-line{grid-template-columns:0 minmax(0,1fr) auto;column-gap:0}
.cust-pick-icon{grid-area:icon;font-size:14px;color:#735c00;text-align:center}
.cust-pick-line > input,.cust-pick-line > .cust-pick-picked{grid-area:input;min-width:0}
.cust-pick.is-sheet .sheet-input{background:#fbf9f2}
.cust-pick.is-sheet .sheet-input:focus{background:#fffdf3}
.cust-pick.is-sheet .cust-pick-picked{display:block;height:30px;line-height:30px;padding:0 6px;background:#fffdf3;border-bottom:1px solid #d4af37;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cust-pick.is-sale .cust-pick-picked{border-color:#d4af37;background:#fffdf3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cust-pick-from{font-size:11.5px;color:#746b5b;font-style:italic;margin-left:2px}
.cust-pick-clear{grid-area:clear;font-size:11.5px;text-decoration:underline;color:#746b5b;padding:0 4px;background:none;border:0;cursor:pointer}
.cust-pick.is-sale .cust-pick-clear{margin-left:8px;font-size:12px}
.cust-pick-label{grid-area:label;display:block;margin:2px 0 0 28px}
.cust-pick.is-sale .cust-pick-label{margin:4px 0 0 2px}
.cust-pick-hint{text-transform:none;letter-spacing:0;font-style:italic;font-weight:400}
.cust-pick.is-sale .cust-pick-hint{color:#4d4635}
.cust-pick-drop{position:absolute;left:28px;right:0;top:31px;z-index:20;margin:0;padding:4px;list-style:none;background:#fff;border:1px solid #d5c697;border-radius:8px;box-shadow:0 12px 30px rgba(60,48,0,.16);font-size:13px;font-family:var(--font-body,Arial),Arial,Helvetica,sans-serif;text-transform:none;letter-spacing:0}
.cust-pick.is-sale .cust-pick-drop{left:0;top:46px}
.cust-pick-row{display:grid;width:100%;grid-template-columns:minmax(0,1.3fr) auto minmax(0,1.6fr);gap:4px 14px;align-items:baseline;padding:8px 10px;border:0;border-radius:6px;background:none;text-align:left;cursor:pointer;color:#1a1c1c;font:inherit}
.cust-pick-row.is-active{background:#fbf5dd}
.cust-pick-name{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cust-pick-phone{color:#4d4635;white-space:nowrap;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis}
.cust-pick-when{color:#746b5b;font-size:12px;text-align:right}
.cust-pick-piece{white-space:nowrap}
.cust-pick-tag{display:inline-block;font-size:9.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;padding:1px 6px;border-radius:999px;vertical-align:1px}
.cust-pick-tag.is-sold{background:#eef6ea;color:#3b6d11}
.cust-pick-tag.is-bought{background:#fbf5dd;color:#735c00}
.cust-pick-tag.is-id{background:#e8eef4;color:#33526f}
.cust-pick-none{padding:8px 10px;color:#746b5b;font-size:12.5px}
.cust-pick-foot{padding:6px 10px 3px;border-top:1px solid #efe9d6;font-size:10.5px;color:#a79e8b;letter-spacing:.04em}
.cust-pick-foot:empty{display:none}
@media (max-width: 560px){
  .cust-pick-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:'name phone' 'when when'}
  .cust-pick-name{grid-area:name}.cust-pick-phone{grid-area:phone}.cust-pick-when{grid-area:when;text-align:left}
  .cust-pick-hint{display:none}
}
`;
