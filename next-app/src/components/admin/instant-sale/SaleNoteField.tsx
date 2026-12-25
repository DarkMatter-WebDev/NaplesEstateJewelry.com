'use client';

import { useLayoutEffect, useRef } from 'react';

/**
 * The sale's "Note" box (owner, 2026-12-25): one line tall, then it wraps and
 * grows with what is typed, so the whole note stays readable. The note is still
 * one line of text on the order: Enter adds nothing (and, unlike the single-line
 * box it replaced, never records the sale) and pasted line breaks become spaces.
 */
export default function SaleNoteField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.height = 'auto';
      // scrollHeight leaves out the border; without it the last line is clipped.
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
    };
    fit();
    // A narrower box (window resized, phone turned) wraps onto more lines.
    let width = el.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (el.offsetWidth === width) return;
      width = el.offsetWidth;
      fit();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      className="form-field block resize-none overflow-hidden"
      value={value}
      maxLength={300}
      placeholder={placeholder}
      onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }}
      onChange={(event) => onChange(event.target.value.replace(/\s*[\r\n]+\s*/g, ' '))}
    />
  );
}
