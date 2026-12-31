import type { ReactNode } from 'react';

// Shared look of Admin → Reports (mockup 1, 2026-12-31).

export const money = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' }).replace('-', '−');
export const orders = (count: number) => `${count} ${count === 1 ? 'order' : 'orders'}`;
export const line = { borderColor: 'var(--color-outline-variant)' } as const;
export const muted = { color: 'var(--color-on-surface-variant)' } as const;
export const headline = { fontFamily: 'var(--font-headline)' } as const;

export function Card({ title, children, tone }: { title: string; children: ReactNode; tone?: 'main' | 'look' }) {
  const look = tone === 'main'
    ? { ...line, background: '#fffdf6', borderTop: '3px solid #b5890c' }
    : tone === 'look' ? { borderColor: '#d9a520', background: '#fff7e3' } : { ...line, background: '#fff' };
  return (
    <section className="min-w-0 break-inside-avoid border p-4 md:p-6" style={look}>
      <h2 className="text-xl font-bold" style={headline}>{title}</h2>
      {children}
    </section>
  );
}

export function Tag({ kind, children }: { kind: 'due' | 'ok' | 'quiet' | 'late'; children: ReactNode }) {
  const colors = { due: ['#f2ca50', '#3d3000'], ok: ['#e4f1e4', '#235c2a'], quiet: ['#eee9db', '#5d5846'], late: ['#a3261b', '#fff'] }[kind];
  return <span className="inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: colors[0], color: colors[1] }}>{children}</span>;
}

export function Lines({ rows }: { rows: { label: string; note?: string; amount: number | null; sum?: boolean }[] }) {
  return (
    <table className="mt-3 w-full text-sm tabular-nums" style={{ borderCollapse: 'collapse' }}>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} style={row.sum ? { borderTop: '2px solid #b5890c', fontWeight: 700 } : { borderBottom: '1px solid #ece5d2' }}>
            <th scope="row" className="py-2 pr-3 text-left" style={{ fontWeight: 'inherit' }}>
              {row.label}
              {row.note && <span className="block text-xs font-normal" style={muted}>{row.note}</span>}
            </th>
            <td className="whitespace-nowrap py-2 text-right align-top">{row.amount == null ? <span className="font-normal" style={muted}>Not typed yet</span> : money(row.amount)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Stats({ items }: { items: { label: string; value: string; note?: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 border bg-white p-4" style={line}>
          <p className="text-xs font-semibold" style={muted}>{item.label}</p>
          <p className="text-[1.35rem] font-bold leading-snug md:text-2xl" style={{ ...headline, color: 'var(--color-primary)' }}>{item.value}</p>
          {item.note && <p className="text-xs" style={muted}>{item.note}</p>}
        </div>
      ))}
    </div>
  );
}

/** Rows of text and figures; every column but the first is right aligned. */
export function Table({ head, rows, total }: { head: string[]; rows: { key: string; cells: ReactNode[] }[]; total?: ReactNode[] }) {
  const cell = (index: number) => (index === 0 ? 'py-2 pr-2 text-left' : 'py-2 pl-2 text-right align-top');
  return (
    <table className="mt-3 w-full text-sm tabular-nums" style={{ borderCollapse: 'collapse' }}>
      <thead>
        <tr className="text-xs" style={{ ...muted, borderBottom: '1px solid #ece5d2' }}>{head.map((label, index) => <th key={label} className={cell(index)}>{label}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key} style={{ borderBottom: '1px solid #ece5d2' }}>
            {row.cells.map((content, index) => (index === 0
              ? <th key={index} scope="row" className={`${cell(index)} font-normal`}>{content}</th>
              : <td key={index} className={cell(index)}>{content}</td>))}
          </tr>
        ))}
        {total && <tr style={{ borderTop: '2px solid #b5890c', fontWeight: 700 }}>{total.map((content, index) => <td key={index} className={cell(index)}>{content}</td>)}</tr>}
      </tbody>
    </table>
  );
}

export function NotRun({ what }: { what: string }) {
  return <p className="mt-3 text-sm" style={muted}>{what} turns on after reports-year-end-2026-12.sql is run in Supabase.</p>;
}
