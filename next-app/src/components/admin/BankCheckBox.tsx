import type { BankCheck } from '@/lib/bank-check';

const TONES = {
  yes: { edge: '#16653c', text: '#16653c', background: '#f0f7f2' },
  no: { edge: '#b56a00', text: '#7a4500', background: '#fdf6ea' },
  none: { edge: '#7f7663', text: 'var(--color-on-surface)', background: '#f6f5f1' },
} as const;

/** "Bank verified: …" right above Approve and Accept (owner, 2026-12-27). Words: lib/bank-check.ts. It never blocks a button. */
export default function BankCheckBox({ check, note, className = '' }: { check: BankCheck; note?: string | null; className?: string }) {
  const tone = TONES[check.tone];
  return (
    <div
      role="note"
      className={`text-pretty border px-3.5 py-2.5 text-[0.94rem] leading-normal ${className}`}
      style={{ borderColor: tone.edge, borderLeftWidth: 5, background: tone.background, color: 'var(--color-on-surface)' }}
    >
      <b className="block text-[1.06rem] leading-snug" style={{ color: tone.text }}>{check.title}</b>
      {check.text}
      {note && <span className="mt-1 block text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>{note}</span>}
    </div>
  );
}

/** Repeated in the "are you sure" box when the bank did not confirm the buyer. */
export function BankCheckWarning({ check }: { check: BankCheck }) {
  if (check.tone !== 'no') return null;
  return <p className="my-2" style={{ color: '#7a4500' }}><b>The bank did not verify this buyer.</b> Have you spoken with them?</p>;
}
