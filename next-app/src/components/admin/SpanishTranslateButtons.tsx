'use client';

import { useState } from 'react';
import type { ShortCopyKind } from '@/lib/ai-translate';

type Words = Record<string, string>;
const filled = (words: Words) => Object.values(words).some((value) => value.trim());
const same = (a: Words, b: Words) => Object.keys(a).every((key) => a[key].trim() === (b[key] ?? '').trim());

/**
 * "Translate to Spanish", "Translate shorter" and "Undo" (owner, 2026-12-31).
 * Fills the Spanish boxes and nothing else: typing by hand always works, and
 * nothing is live until the form's own Save.
 */
export default function SpanishTranslateButtons({ kind, english, spanish, savedEnglish, disabled, onChange }: {
  kind: ShortCopyKind;
  english: Words;
  spanish: Words;
  /** The English the Spanish on screen was written for, as loaded. */
  savedEnglish: Words;
  disabled: boolean;
  onChange: (words: Words) => void;
}) {
  const [busy, setBusy] = useState<'normal' | 'shorter' | null>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [before, setBefore] = useState<Words | null>(null);
  const [translatedFrom, setTranslatedFrom] = useState<Words | null>(null);

  const run = async (shorter: boolean) => {
    setBusy(shorter ? 'shorter' : 'normal');
    setMessage(null);
    try {
      const res = await fetch('/api/admin/translate-short', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind, fields: english, shorter, current: spanish }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.fields) throw new Error(data?.error || 'The translation did not come back. Try again, or type it yourself.');
      if (shorter && !data.shorterFound) {
        setMessage({ text: 'No shorter wording was found. You can shorten it by hand.', ok: false });
        return;
      }
      setBefore(spanish);
      setTranslatedFrom(english);
      onChange(data.fields);
      setMessage(data.tooLong
        ? { text: 'Still too long. Press Translate shorter, or shorten it by hand.', ok: false }
        : { text: `${shorter ? 'Shorter version ready' : 'Translated'}. Read it before saving.`, ok: true });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : 'The translation did not come back.', ok: false });
    } finally {
      setBusy(null);
    }
  };

  const off = disabled || busy !== null || !filled(english);
  const outdated = !busy && filled(spanish) && filled(english) && !same(english, translatedFrom ?? savedEnglish);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" className="admin-line-button" disabled={off} onClick={() => void run(false)}>
          {busy === 'normal' ? 'Translating…' : 'Translate to Spanish'}
        </button>
        <button type="button" className="admin-line-button" disabled={off || !filled(spanish)} onClick={() => void run(true)}>
          {busy === 'shorter' ? 'Translating…' : 'Translate shorter'}
        </button>
        {before && !busy && (
          <button
            type="button"
            className="text-[0.8125rem] font-semibold underline underline-offset-4 hover:no-underline"
            style={{ color: 'var(--color-primary)', cursor: 'pointer' }}
            onClick={() => { onChange(before); setBefore(null); setMessage(null); }}
          >
            Undo
          </button>
        )}
      </div>
      <p role="status" className="text-xs font-semibold" style={{ marginTop: message || outdated ? '0.5rem' : 0, color: outdated || !message?.ok ? '#854f0b' : '#1b6b45' }}>
        {outdated ? 'The English changed after this Spanish was written. Translate it again, or check it.' : message?.text}
      </p>
    </div>
  );
}
