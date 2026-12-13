'use client';

import { useState, type CSSProperties } from 'react';
import type { PickedPerson } from '@/components/admin/CustomerPicker';
import { clearSaleFill, fillSaleCustomer, type SaleCustomer, type SaleCustomerKey } from '@/lib/customer-fill';
import type { LookupPerson } from '@/lib/customer-lookup';
import { newTaxExemptBox, type TaxExemptBoxState } from './TaxExemptSaleBox';

/**
 * "Previous customer" on Instant Sale's "2. Customer" (owner mockup 1, approved
 * 2026-12-12), shared by the In-store and Remote forms. A pick fills first
 * name, last name, cell and email where they are still empty (typed boxes
 * stay; Clear undoes only the fill) and — owner's answer 4 — when the person
 * has a usable Florida certificate on file, ticks "Tax-exempt sale" with that
 * certificate picked and says so; unticking the box is all it takes for a
 * taxable sale. Typing in a filled box makes it the owner's again.
 */

export type SalePicked = { name: string; from: string; certificateId: string | null; certificateSummary: string | null };

/** The gold tint on a box the pick filled (mockup 1). */
const FILLED_STYLE: CSSProperties = { borderColor: '#d4af37', background: '#fffdf3' };

/** "BUY-00142 and NEJ-20261112-Q4R7T" — the newest of each kind of visit. */
export function pickedFrom(person: Pick<LookupPerson, 'visits'>): string {
  const sold = person.visits.find((v) => v.kind === 'sold');
  const bought = person.visits.find((v) => v.kind === 'bought');
  const parts = [sold && sold.kind === 'sold' ? sold.receiptNumber : null, bought && bought.kind === 'bought' ? bought.orderNumber : null].filter(Boolean);
  return parts.join(' and ') || 'a previous visit';
}

export function useSaleCustomerPick({
  customer,
  setCustomer,
  taxBox,
  setTaxBox,
  /** False on an edit (the exemption on file stays) — then no certificate is applied by a pick. */
  allowCertificate,
}: {
  customer: SaleCustomer;
  setCustomer: (next: SaleCustomer) => void;
  taxBox: TaxExemptBoxState;
  setTaxBox: (next: TaxExemptBoxState) => void;
  allowCertificate: boolean;
}) {
  const [picked, setPicked] = useState<SalePicked | null>(null);
  const [filled, setFilled] = useState<ReadonlySet<SaleCustomerKey>>(() => new Set());

  function pick(person: PickedPerson) {
    const result = fillSaleCustomer(customer, person, filled);
    setCustomer(result.customer);
    setFilled(result.filled);
    const certificate = allowCertificate ? person.certificate : null;
    // A certificate applied by an earlier pick gives way; one the owner picked by hand stays.
    const boxIsOurs = picked?.certificateId && taxBox.certificateId === picked.certificateId;
    if (certificate) {
      setTaxBox({ ...newTaxExemptBox(), enabled: true, certificateId: certificate.id, pickedHasCopy: certificate.hasCopy });
    } else if (boxIsOurs) {
      setTaxBox(newTaxExemptBox());
    }
    setPicked({
      name: `${person.first} ${person.last}`.trim(),
      from: pickedFrom(person),
      certificateId: certificate?.id ?? null,
      certificateSummary: certificate?.summary ?? null,
    });
  }

  function clear() {
    setCustomer(clearSaleFill(customer, filled));
    if (picked?.certificateId && taxBox.certificateId === picked.certificateId) setTaxBox(newTaxExemptBox());
    setFilled(new Set());
    setPicked(null);
  }

  /** The form starts over (Clear all / New sale): forget the pick too. */
  function reset() {
    setFilled(new Set());
    setPicked(null);
  }

  /** The owner typed in this box: it is theirs now. */
  function typed(key: SaleCustomerKey) {
    if (filled.has(key)) {
      const next = new Set(filled);
      next.delete(key);
      setFilled(next);
    }
  }

  const fieldStyle = (key: SaleCustomerKey): CSSProperties | undefined => (filled.has(key) ? FILLED_STYLE : undefined);

  /** The green "applied" line under the Tax-exempt box, while the pick's certificate is the one picked. */
  const applied = picked?.certificateId && picked.certificateSummary && taxBox.enabled && taxBox.certificateId === picked.certificateId
    ? { summary: picked.certificateSummary, name: picked.name }
    : null;

  return { picked, pick, clear, reset, typed, fieldStyle, applied };
}
