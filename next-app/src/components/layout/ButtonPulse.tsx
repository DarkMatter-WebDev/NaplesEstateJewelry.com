'use client';

import { useEffect } from 'react';
import { playPulse, pulseTarget } from '@/lib/button-pulse';

/**
 * One listener for the whole site: every `.gold-button` / `.outline-button`
 * pulses when clicked (see `lib/button-pulse.ts`). Renders nothing. Capture
 * phase, so a handler that stops the click from bubbling cannot skip it.
 */
export default function ButtonPulse() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = pulseTarget(event.target);
      if (el) playPulse(el);
    };
    document.addEventListener('click', onClick, { capture: true, passive: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);
  return null;
}
