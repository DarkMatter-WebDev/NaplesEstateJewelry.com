'use client';

import { useEffect, useState } from 'react';
import { AppIcon } from '@/components/AppIcon';
import { copyTextToClipboard } from '@/lib/clipboard';

/**
 * Share, across from "Back to Shop" (owner, small touches mockup 1, 2026-12-25).
 * A phone or tablet opens its own share menu; a computer copies the link.
 */
export default function ShareLink({ url, title, isEs }: { url: string; title: string; isEs: boolean }) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => setResult(null), 3000);
    return () => window.clearTimeout(timer);
  }, [result]);

  async function share() {
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // Closing the menu is not a failure.
        if ((error as Error)?.name === 'AbortError') return;
      }
    }
    setResult(await copyTextToClipboard(url) ? 'copied' : 'failed');
  }

  const label = result === 'copied'
    ? (isEs ? 'Enlace copiado' : 'Link copied')
    : result === 'failed'
      ? (isEs ? 'No se copió' : 'Could not copy')
      : (isEs ? 'Compartir' : 'Share');

  return (
    <button
      type="button"
      onClick={() => void share()}
      className="hover-underline-grow -my-2 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap py-2 text-xs font-bold uppercase tracking-widest"
      style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}
    >
      <AppIcon name={result === 'copied' ? 'check' : 'ios_share'} aria-hidden="true" style={{ fontSize: '15px', lineHeight: 1 }} />
      <span aria-live="polite">{label}</span>
    </button>
  );
}
