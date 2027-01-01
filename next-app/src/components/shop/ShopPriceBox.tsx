'use client';

import { useState } from 'react';

/** Min or Max under the price slider. Keeps what is typed until the visitor is done; empty means no limit. */
export default function ShopPriceBox({ label, value, placeholder, onCommit }: {
  label: string;
  value: string;
  placeholder?: string;
  onCommit: (value: number | null) => void;
}) {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <label>
      <span>{label}</span>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={typed ?? value}
        placeholder={placeholder}
        onFocus={(event) => event.target.select()}
        onChange={(event) => setTyped(event.target.value.split('.')[0].replace(/\D/g, '').slice(0, 7))}
        onBlur={() => {
          if (typed === null) return;
          setTyped(null);
          onCommit(typed === '' ? null : Number(typed));
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
        }}
      />
    </label>
  );
}
