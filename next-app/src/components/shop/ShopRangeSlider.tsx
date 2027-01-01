'use client';

import { useRef } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { grabRangeHandle, rangeValueAt, type RangeHandle } from '@/lib/shop-range-slider';

interface Props {
  className?: string;
  step: number;
  floor: number;
  top: number;
  min: number;
  max: number;
  labels: { min: string; max: string };
  valueTexts: { min: string; max: string };
  /** While a handle moves. */
  onMove: (handle: RangeHandle, value: number) => void;
  /** When it is let go. */
  onDone: (handle: RangeHandle, value: number) => void;
  /** The finger turned out to be scrolling the page. */
  onCancel: () => void;
  /** Keyboard changes apply when the handle loses focus. */
  onBlur: () => void;
}

/**
 * Two handles on one bar: the price and the year slider. Styles: ShopFilters. The whole bar takes the finger, not only the dots (owner,
 * 2026-12-31 (22): "really hard to grab"): near a dot picks it up, anywhere else brings
 * the closer dot there. The two range inputs stay for the keyboard and screen readers.
 */
export default function ShopRangeSlider({ className = '', step, floor, top, min, max, labels, valueTexts, onMove, onDone, onCancel, onBlur }: Props) {
  const barRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ handle: RangeHandle | null; offset: number; startX: number; value: number; moved: boolean } | null>(null);
  const span = top > floor ? top - floor : 1;
  const share = (value: number) => (value - floor) / span;

  const dotSize = () => parseFloat(getComputedStyle(barRef.current!).getPropertyValue('--range-dot')) || 16;
  const track = () => {
    const box = barRef.current!.getBoundingClientRect();
    const dot = dotSize();
    return { left: box.left + dot / 2, width: Math.max(1, box.width - dot) };
  };
  const valueAt = (x: number, handle: RangeHandle) => {
    const value = rangeValueAt(x, track(), { floor, top, step });
    return handle === 'min' ? Math.min(value, max) : Math.max(value, min);
  };
  const move = (handle: RangeHandle, x: number) => {
    const value = valueAt(x, handle);
    if (!drag.current || drag.current.value === value) return;
    drag.current.value = value;
    onMove(handle, value);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    const { left, width } = track();
    const grab = grabRangeHandle(event.clientX, left + share(min) * width, left + share(max) * width);
    const typing = document.activeElement;
    if (typing instanceof HTMLElement && typing.matches('input')) typing.blur();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { ...grab, startX: event.clientX, value: grab.handle === 'max' ? max : min, moved: false };
    if (grab.handle) move(grab.handle, event.clientX - grab.offset);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const now = drag.current;
    if (!now) return;
    if (Math.abs(event.clientX - now.startX) > 3) now.moved = true;
    if (!now.handle) {
      // Both dots on one spot: the way the finger goes says which one is meant.
      const moved = event.clientX - now.startX;
      if (Math.abs(moved) < 2) return;
      now.handle = moved < 0 ? 'min' : 'max';
      now.value = now.handle === 'min' ? min : max;
    }
    move(now.handle, event.clientX - now.offset);
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const now = drag.current;
    drag.current = null;
    if (!now) return;
    // A plain tap: the closer dot goes to the finger, also when it was only just beside it.
    if (!now.moved && Math.abs(now.offset) > dotSize() / 2) {
      const handle = now.handle ?? (now.offset < 0 ? 'min' : 'max');
      onDone(handle, valueAt(event.clientX, handle));
      return;
    }
    if (now.handle) onDone(now.handle, now.value);
  };
  const onPointerCancel = () => {
    if (!drag.current) return;
    drag.current = null;
    onCancel();
  };

  const input = (handle: RangeHandle) => (
    <input
      type="range"
      min={floor}
      max={top}
      step={step}
      value={handle === 'min' ? min : max}
      aria-label={labels[handle]}
      aria-valuetext={valueTexts[handle]}
      onChange={(event) => {
        const value = Number(event.target.value);
        onMove(handle, handle === 'min' ? Math.min(value, max) : Math.max(value, min));
      }}
      onBlur={onBlur}
    />
  );

  return (
    <div
      ref={barRef}
      className={`shop-range-slider ${className}`}
      style={{ '--range-from': share(min), '--range-to': share(max) } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      {input('min')}
      {input('max')}
    </div>
  );
}
