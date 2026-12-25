'use client';

import { useState, type CSSProperties } from 'react';
import type { PickedPerson } from '@/components/admin/CustomerPicker';
import { clearSaleFill, fillSaleAddress, fillSaleCustomer, type SaleCustomer, type SaleCustomerKey } from '@/lib/customer-fill';
import type { IdFile } from '@/lib/customer-id-file';
import type { LookupAddress, LookupPerson } from '@/lib/customer-lookup';
import { newTaxExemptBox, type TaxExemptBoxState } from './TaxExemptSaleBox';

/**
 * "Previous customer" on Instant Sale's "2. Customer" (owner mockup 1, approved
 * 2026-12-12), shared by the In-store and Remote forms. A pick fills first
 * name, last name, cell and email where they are still empty (typed boxes
 * stay; Clear undoes only the fill) and — owner's answer 4 — when the person
 * has a usable Florida certificate on file, ticks "Tax-exempt sale" with that
 * certificate picked and says so; unticking the box is all it takes for a
 * taxable sale. Their mailing address comes along too, and their ID photo and
 * fingerprint on file are shown, view only (`picked.idFile`, IdOnFileBox,
 * 2026-12-25). Typing in a filled box makes it the owner's again.
 */

export type SalePicked = { name: string; from: string; certificateId: string | null; certificateSummary: string | null; idFile: IdFile; contact: { phone: string | null; email: string | null } };

/** The gold tint on a box the pick filled (mockup 1). */
const FILLED_STYLE: CSSProperties = { borderColor: '#d4af37', background: '#fffdf3' };

/** "BUY-00142 and NEJ-20261112-Q4R7T" — the newest of each kind of visit. */
export function pickedFrom(person: Pick<LookupPerson, 'visits' | 'idFile'>): string {
  const sold = person.visits.find((v) => v.kind === 'sold');
  const bought = person.visits.find((v) => v.kind === 'bought');
  const parts = [sold && sold.kind === 'sold' ? sold.receiptNumber : null, bought && bought.kind === 'bought' ? bought.orderNumber : null].filter(Boolean);
  // Nobody but a deleted receipt's kept ID (2026-12-25): name that receipt.
  return parts.join(' and ') || person.idFile.idPhoto?.receiptNumber || person.idFile.thumbprint?.receiptNumber || 'a previous visit';
}

export function useSaleCustomerPick({
  customer,
  setCustomer,
  address,
  setAddress,
  taxBox,
  setTaxBox,
  /** False on an edit (the exemption on file stays) — then no certificate is applied by a pick. */
  allowCertificate,
}: {
  customer: SaleCustomer;
  setCustomer: (next: SaleCustomer) => void;
  address: LookupAddress;
  setAddress: (next: LookupAddress) => void;
  taxBox: TaxExemptBoxState;
  setTaxBox: (next: TaxExemptBoxState) => void;
  allowCertificate: boolean;
}) {
  const [picked, setPicked] = useState<SalePicked | null>(null);
  const [filled, setFilled] = useState<ReadonlySet<SaleCustomerKey>>(() => new Set());
  const [filledAddress, setFilledAddress] = useState<LookupAddress | null>(null);

  function putAddress(next: LookupAddress | null) {
    const result = fillSaleAddress(address, next, filledAddress);
    setAddress(result.address);
    setFilledAddress(result.filled);
  }

  function pick(person: PickedPerson) {
    const result = fillSaleCustomer(customer, person, filled);
    setCustomer(result.customer);
    setFilled(result.filled);
    putAddress(person.address);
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
      idFile: person.idFile,
      contact: { phone: person.phone, email: person.email },
    });
  }

  function clear() {
    setCustomer(clearSaleFill(customer, filled));
    putAddress(null);
    if (picked?.certificateId && taxBox.certificateId === picked.certificateId) setTaxBox(newTaxExemptBox());
    setFilled(new Set());
    setPicked(null);
  }

  /** The form starts over (Clear all / New sale): forget the pick too. */
  function reset() {
    setFilled(new Set());
    setFilledAddress(null);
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
