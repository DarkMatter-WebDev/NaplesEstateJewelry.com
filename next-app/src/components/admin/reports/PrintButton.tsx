'use client';

export default function PrintButton() {
  return <button type="button" className="outline-button text-sm" onClick={() => window.print()}>Print</button>;
}
