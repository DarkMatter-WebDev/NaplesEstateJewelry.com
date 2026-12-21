'use client';

import { useEffect } from 'react';
import { clickAlreadyPulsed, earlyPulseTarget, playEarlyPulse, playPulse, pulseTarget } from '@/lib/button-pulse';

/**
 * One listener for the whole site: every `.gold-button` / `.outline-button`
 * pulses when clicked (see `lib/button-pulse.ts`). Renders nothing. Capture
 * phase, so a handler that stops the click from bubbling cannot skip it.
 */
export default function ButtonPulse() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = pulseTarget(event.target);
      if (el && !clickAlreadyPulsed(el)) playPulse(el);
    };
    // Buttons marked data-pulse-early (homepage Buy / Sell) start on the press,
    // so the pulse shows before their page changes. Keyboard presses have no
    // pointerdown and still pulse on the click.
    const onPointerDown = (event: PointerEvent) => {
      const el = earlyPulseTarget(event.target, event.button);
      if (el) playEarlyPulse(el);
    };
    document.addEventListener('click', onClick, { capture: true, passive: true });
    document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
    return () => {
      document.removeEventListener('click', onClick, { capture: true });
      document.removeEventListener('pointerdown', onPointerDown, { capture: true });
    };
  }, []);
  return null;
}
