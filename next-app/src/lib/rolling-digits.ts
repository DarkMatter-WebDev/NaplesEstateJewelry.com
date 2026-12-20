/**
 * The math behind prices that roll into place (owner, 2026-12-20, mockup style
 * A): only the digits that CHANGED roll, one step at a time through the numbers
 * in between, up when the price rose and down when it fell.
 */
export interface RollCell {
  /** The character that ends up on screen. */
  char: string;
  /** Digits the strip passes through, top to bottom. Empty = this character does not move. */
  strip: string[];
  /** True when the strip moves up (the price rose). */
  up: boolean;
  /** 0 for the rightmost moving digit, then 1, 2… to the left (the stagger). */
  order: number;
}

const isDigit = (c: string | undefined): c is string => c != null && c >= '0' && c <= '9';

function amount(text: string): number | null {
  const value = Number(text.replace(/[^0-9.]/g, ''));
  return /\d/.test(text) && Number.isFinite(value) ? value : null;
}

/** Null when there is nothing to roll ("Sold" → "$100", or the same amount). */
export function buildRoll(from: string, to: string): RollCell[] | null {
  const before = amount(from);
  const after = amount(to);
  if (before == null || after == null || before === after) return null;

  const up = after > before;
  const offset = to.length - from.length;
  // Line the two up from the right, so $999 → $1,002 moves the matching columns.
  const cells: RollCell[] = [...to].map((char, i) => {
    const old = from[i - offset];
    if (!isDigit(char) || char === old) return { char, strip: [], up, order: 0 };
    if (!isDigit(old)) return { char, strip: up ? ['', char] : [char, ''], up, order: 0 };
    const steps = up ? (+char - +old + 10) % 10 : (+old - +char + 10) % 10;
    const path = Array.from({ length: steps + 1 }, (_, s) => String((+old + (up ? s : -s) + 10) % 10));
    return { char, strip: up ? path : path.reverse(), up, order: 0 };
  });

  let order = 0;
  for (let i = cells.length - 1; i >= 0; i -= 1) {
    if (cells[i].strip.length) cells[i].order = order++;
  }
  return order > 0 ? cells : null;
}
