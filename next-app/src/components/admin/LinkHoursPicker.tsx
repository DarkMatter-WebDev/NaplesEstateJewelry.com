'use client';

import { useId, useState } from 'react';
import { formatOfferDeadline } from '@/lib/offers';
import {
  LINK_HOURS_MAX,
  LINK_HOURS_MIN,
  LINK_HOUR_PRESETS,
  formatLinkHours,
  linkDeadline,
  linkHourPresetLabel,
  parseLinkHours,
} from '@/lib/link-hours';

/**
 * "Buy link good for" (owner mockup 1, 2026-11-29): 1 hour · 24 hours ·
 * 48 hours · 3 days · 7 days · Custom hours (any whole number 1–720), and the
 * exact moment the link stops working, in Naples time. The same picker on a
 * counter-offer, a Check Availability Buy link, a Remote Sale pay link and
 * every "Change deadline". `value` is null while a custom entry is not a whole
 * number in range — the caller keeps its Send button off then.
 */
export default function LinkHoursPicker({
  value,
  onChange,
  label = 'Buy link good for',
  help,
  from = 'now',
}: {
  value: number | null;
  onChange: (hours: number | null) => void;
  label?: string;
  /** A short tail after the end time ("shown to Mary in the email"). */
  help?: string;
  /** Words for where the clock starts ("now" → "from now"). */
  from?: 'now';
}) {
  const id = useId();
  const isPreset = value != null && (LINK_HOUR_PRESETS as readonly number[]).includes(value);
  const [custom, setCustom] = useState(!isPreset && value != null);
  const [customText, setCustomText] = useState(value != null && !isPreset ? String(value) : '');
  const customHours = parseLinkHours(customText);
  const showCustom = custom || (!isPreset && value != null);

  function pickPreset(hours: number) {
    setCustom(false);
    onChange(hours);
  }

  function pickCustom() {
    setCustom(true);
    const start = customText || (value != null ? String(value) : '');
    setCustomText(start);
    onChange(parseLinkHours(start));
  }

  const ends = value != null ? formatOfferDeadline(linkDeadline(new Date(), value)) : null;

  return (
    <div className="link-hours">
      <span className="form-label" id={`${id}-label`}>{label}</span>
      <div className="link-hours-chips" role="radiogroup" aria-labelledby={`${id}-label`}>
        {LINK_HOUR_PRESETS.map((hours) => {
          const on = !showCustom && value === hours;
          return (
            <button key={hours} type="button" role="radio" aria-checked={on} className="link-hours-chip" data-on={on ? 'true' : 'false'} onClick={() => pickPreset(hours)}>
              {linkHourPresetLabel(hours)}
            </button>
          );
        })}
        <button type="button" role="radio" aria-checked={showCustom} className="link-hours-chip" data-on={showCustom ? 'true' : 'false'} onClick={pickCustom}>
          Custom hours
        </button>
      </div>
      {showCustom && (
        <div className="link-hours-custom">
          <input
            id={`${id}-custom`}
            className="form-field"
            inputMode="numeric"
            autoComplete="off"
            aria-label="Hours the link works"
            aria-invalid={customText.trim() !== '' && customHours == null}
            placeholder="36"
            value={customText}
            onChange={(event) => {
              const next = event.target.value.replace(/[^\d]/g, '').slice(0, 3);
              setCustomText(next);
              onChange(parseLinkHours(next));
            }}
          />
          <span className="text-xs" style={{ color: customText.trim() !== '' && customHours == null ? 'var(--color-error)' : 'var(--color-on-surface-variant)' }}>
            hours {from === 'now' ? 'from now' : ''} · whole hours, {LINK_HOURS_MIN} to {LINK_HOURS_MAX} (30 days)
          </span>
        </div>
      )}
      <p className="link-hours-ends">
        {ends ? (
          <>Link stops working: <strong>{ends}</strong>{showCustom && value != null ? ` (${formatLinkHours(value)})` : ''}{help ? ` · ${help}` : ''}</>
        ) : (
          <span style={{ color: 'var(--color-error)' }}>Type a whole number of hours from {LINK_HOURS_MIN} to {LINK_HOURS_MAX}.</span>
        )}
      </p>
      <style jsx>{`
        .link-hours { margin-top: 0.9rem; }
        .link-hours-chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .link-hours-chip {
          border: 1px solid var(--color-outline-variant);
          background: #fff;
          border-radius: 999px;
          padding: 0.42rem 0.85rem;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--color-on-surface);
          cursor: pointer;
          transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s, background 0.15s;
        }
        .link-hours-chip:hover { transform: translateY(-1px); border-color: var(--color-primary); box-shadow: 0 6px 14px rgba(38, 28, 6, 0.08); }
        .link-hours-chip:active { transform: scale(0.95); transition-duration: 0.05s; }
        .link-hours-chip:focus-visible { outline: 2px solid color-mix(in srgb, var(--color-primary) 72%, transparent); outline-offset: 2px; }
        .link-hours-chip[data-on='true'] { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
        .link-hours-custom { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-top: 0.5rem; }
        .link-hours-custom :global(.form-field) { width: 6.5rem; }
        .link-hours-ends { margin-top: 0.45rem; font-size: 0.82rem; color: var(--color-on-surface-variant); }
        .link-hours-ends strong { color: var(--color-on-surface); }
      `}</style>
    </div>
  );
}
