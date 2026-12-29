'use client';

import { useEffect, useState, type ComponentType } from 'react';
import { AppIcon } from '@/components/AppIcon';
import type { ShareBoxProps } from '@/components/shop/ShareBox';
import { copyTextToClipboard } from '@/lib/clipboard';
import { COMPUTER_QUERY, isPhoneOrTablet } from '@/lib/contact-box';

const loadBox = () => import('@/components/shop/ShareBox');

function onComputer(): boolean {
  return window.matchMedia(COMPUTER_QUERY).matches && !isPhoneOrTablet(navigator.userAgent, navigator.maxTouchPoints);
}

/**
 * Share, across from "Back to Shop" (owner, small touches mockup 1, 2026-12-25).
 * A phone or tablet opens its own share menu; a computer opens the Share box
 * (owner, share mockup 1, 2026-12-28), downloaded only when it is wanted. If
 * neither is possible the link is copied.
 */
export default function ShareLink({ url, title, photo, isEs }: { url: string; title: string; photo?: string; isEs: boolean }) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);
  const [Box, setBox] = useState<ComponentType<ShareBoxProps> | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => setResult(null), 3000);
    return () => window.clearTimeout(timer);
  }, [result]);

  async function share() {
    if (onComputer()) {
      try {
        const { default: Loaded } = await loadBox();
        setBox(() => Loaded);
        setOpen(true);
        return;
      } catch {
        // The box could not be downloaded: copy the link instead.
      }
    } else if (typeof navigator.share === 'function') {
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
    <>
      <button
        type="button"
        onClick={() => void share()}
        onPointerEnter={() => { if (onComputer()) void loadBox().catch(() => undefined); }}
        className="hover-underline-grow -my-2 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap py-2 text-xs font-bold uppercase tracking-widest"
        style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}
      >
        <AppIcon name={result === 'copied' ? 'check' : 'ios_share'} aria-hidden="true" style={{ fontSize: '15px', lineHeight: 1 }} />
        <span aria-live="polite">{label}</span>
      </button>
      {open && Box && <Box url={url} title={title} photo={photo} isEs={isEs} onClose={() => setOpen(false)} />}
    </>
  );
}
