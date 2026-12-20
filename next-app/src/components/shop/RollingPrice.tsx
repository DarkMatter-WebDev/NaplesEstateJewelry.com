'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { buildRoll, type RollCell } from '@/lib/rolling-digits';

/** Keep in step with `.rolling-price-strip` in globals.css. */
const ROLL_MS = 900;
const STAGGER_MS = 70;

/**
 * A price whose changed digits roll into place. Plain text at rest — the strips
 * exist only for the second a roll lasts, so a page of cards costs nothing and
 * the layout, search text and first paint are the same as an ordinary price.
 * With "reduce motion" on, the number simply changes (globals.css).
 */
export default function RollingPrice({ text }: { text: string }) {
  const [shown, setShown] = useState(text);
  const [roll, setRoll] = useState<{ id: number; cells: RollCell[] } | null>(null);

  if (text !== shown) {
    const cells = buildRoll(shown, text);
    setShown(text);
    setRoll(cells ? { id: (roll?.id ?? 0) + 1, cells } : null);
  }

  // Back to plain text on a clock, not on `animationend`: a price inside a closed
  // panel, or with "reduce motion" on, never fires one.
  useEffect(() => {
    if (!roll) return;
    const last = Math.max(...roll.cells.map((cell) => cell.order));
    const done = window.setTimeout(() => setRoll(null), ROLL_MS + last * STAGGER_MS + 50);
    return () => window.clearTimeout(done);
  }, [roll]);

  if (!roll) return <>{text}</>;

  return (
    <span key={roll.id} className="rolling-price">
      {roll.cells.map((cell, i) => cell.strip.length === 0 ? cell.char : (
        <span key={i} className="rolling-price-cell">
          <span className="rolling-price-final">{cell.char}</span>
          <span className="rolling-price-window" aria-hidden="true">
            <span
              className="rolling-price-strip"
              style={{
                '--roll-from': `${cell.up ? 0 : -(cell.strip.length - 1) * 100}%`,
                '--roll-to': `${cell.up ? -(cell.strip.length - 1) * 100 : 0}%`,
                animationDelay: `${cell.order * STAGGER_MS}ms`,
              } as CSSProperties}
            >
              {cell.strip.map((digit, d) => <span key={d}>{digit}</span>)}
            </span>
          </span>
        </span>
      ))}
    </span>
  );
}
