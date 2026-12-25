'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { SpotData } from '@/types/product';
import { formatCurrency } from '@/types/sales';
import {
  IN_STORE_PAYMENT_LABELS,
  IN_STORE_SHIPPING_LABELS,
  salePaymentsCollectPhrase,
  inStoreChargesTax,
  inStoreTableShippingFee,
  inStoreTotals,
  parseInStorePrice,
  parseInStoreShippingFee,
  type InStoreShippingChoice,
  type SalePaymentPart,
} from '@/lib/in-store-sale';
import { round2 } from '@/lib/checkout-pricing';
import { normalizeUsState } from '@/lib/us-address';
import SaleItemsEditor, {
  newSaleItem,
  saleItemLabel,
  saleItemPayload,
  saleItemsProblem,
  saleItemsFromDraft,
  saleItemsTaxFree,
  type InStoreProduct,
  type SaleItemDraft,
} from '@/components/admin/instant-sale/SaleItemsEditor';

import SaleDeliverySection, { type DeliveryMethod } from '@/components/admin/instant-sale/SaleDeliverySection';
import { paperReceiptDocument, type PaperReceipt } from '@/lib/order-receipt-paper';
import { printPaperInFrame } from '@/lib/print-paper';
import { SALE_PRINT_MESSAGES, type SalePrintRequestRef } from '@/lib/sale-print-requests';
import SaleStationPrint from '@/components/admin/instant-sale/SaleStationPrint';
import TaxExemptSaleBox, {
  newTaxExemptBox,
  taxExemptApplies,
  taxExemptPayload,
  taxExemptProblem,
} from '@/components/admin/instant-sale/TaxExemptSaleBox';
import { exemptShortTag } from '@/lib/tax-exempt';
import ReceiptLanguageSwitch from '@/components/admin/instant-sale/ReceiptLanguageSwitch';
import IdOnFileBox from '@/components/admin/IdOnFileBox';
import CustomerPicker from '@/components/admin/CustomerPicker';
import { useSaleCustomerPick } from '@/components/admin/instant-sale/sale-customer-pick';
import type { OrderLanguage } from '@/lib/order-language';
import SalePaymentsEditor, {
  newSalePayments,
  salePaymentParts,
  salePaymentsPayload,
  salePaymentsProblem,
} from '@/components/admin/instant-sale/SalePaymentsEditor';
import SaleDiscountRow, {
  newSaleDiscount,
  saleDiscountAmount,
  saleDiscountPayload,
  saleDiscountProblem,
} from '@/components/admin/instant-sale/SaleDiscountRow';
import { saleWirePayload, salePaymentsHaveWire } from '@/components/admin/instant-sale/SalePaymentsEditor';
import { EMPTY_ADDRESS, describeChanges, totalsChanges, type OrderChange, type OrderEditState } from '@/lib/order-edit';
import { saleDeliveryNote, splitCustomerName, type SaleEditSource } from '@/lib/sale-edit';
import {
  editAddressFromSale,
  editItemsPayload,
  saleDiscountFromEdit,
  saleItemsFromEdit,
  salePaymentsFromEdit,
} from '@/components/admin/instant-sale/sale-edit-form';
import SaleNoteField from '@/components/admin/instant-sale/SaleNoteField';
import KeptSaleBar from '@/components/admin/instant-sale/KeptSaleBar';
import { forgetKeptSale } from '@/lib/kept-sale-storage';
import { keptSaleHasContent, readKeptSale, writeKeptSale, type KeptSale, type KeptSaleForm } from '@/lib/in-store-sale-keep';
import { SaleEditBanner, SaleEditChanges, SaleEditSaved, type SaleEditSavedResult } from '@/components/admin/instant-sale/SaleEditParts';

export type { InStoreProduct } from '@/components/admin/instant-sale/SaleItemsEditor';

type Recorded = {
  orderId: string;
  orderNumber: string;
  receiptEmailed: boolean;
  /** Was "Email copy" ticked (with an email)? */
  emailCopy: boolean;
  summary: string[];
  /** "Record & print receipt": the one-page paper the route returned. */
  paper: PaperReceipt | null;
  /** "Record & send to desktop printer" (2026-10-26): the Print Station request, or why it was not sent. */
  stationRequest: SalePrintRequestRef | null;
  stationError: string | null;
  total: number;
  /** "Discount" (2026-12-11): the dollars taken off the items; 0 when none. */
  discount: number;
  /** One part for a single method; several for a split (2026-11-16). */
  payments: SalePaymentPart[];
  customer: string;
  /** Shipped sales only: the address lines and the charge chosen. */
  shipTo: { lines: string[]; shipping: string } | null;
  /** "Tax-exempt · Resale ··6789", or null for a taxed sale. */
  exempt: string | null;
};

/** "Record sale" · "Record & print receipt" (print here) · "Record & send to desktop printer" (the Print Station). */
type RecordAction = 'record' | 'print' | 'station';

const label = 'form-label';
const labelStyle = { color: 'var(--color-primary)' } as const;
const hintStyle = { color: 'var(--color-on-surface-variant)' } as const;
const cardStyle = { borderColor: 'var(--color-outline-variant)' } as const;

function Optional() {
  return <span style={{ color: 'var(--color-on-surface-variant)', letterSpacing: '0.06em' }}> optional</span>;
}

export default function InStoreSaleForm({
  adminBasePath,
  products,
  spotData,
  edit = null,
}: {
  adminBasePath: string;
  products: InStoreProduct[];
  spotData: SpotData | null;
  /**
   * "✎ Edit order" on a saved In-store sale (owner, mockup 3, 2026-12-11): the
   * form opens filled in exactly as saved and saves to the SAME order through
   * the edit engine (lib/order-edit-server.ts) — no new order number.
   */
  edit?: SaleEditSource | null;
}) {
  const before = edit?.state ?? null;
  const startName = splitCustomerName(before?.customerName);
  const startAddress = before?.shippingAddress ?? EMPTY_ADDRESS;
  const startAddressTyped = Boolean(before) && Object.values(startAddress).some((value) => value.trim());
  const [items, setItems] = useState<SaleItemDraft[]>(() => (before ? saleItemsFromEdit(before.items, products) : [newSaleItem()]));
  const [firstName, setFirstName] = useState(startName.firstName);
  const [lastName, setLastName] = useState(startName.lastName);
  const [phone, setPhone] = useState(before?.customerPhone ?? '');
  const [email, setEmail] = useState(before?.customerEmail ?? '');
  // "Email copy" (owner, 2026-10-21): ticks itself when an email is typed in;
  // unticking it keeps the email on the order but sends no receipt now. On an
  // edit it is "Email the customer the updated receipt" — OFF unless ticked.
  const [emailCopy, setEmailCopy] = useState(false);
  // "Receipt language" (owner, 2026-11-21): starts on English every sale.
  const [receiptLanguage, setReceiptLanguage] = useState<OrderLanguage>(edit?.receiptLanguage ?? 'en');
  const [delivery, setDelivery] = useState<DeliveryMethod>(before?.shippingMethod === 'shipping' ? 'ship' : 'pickup');
  const [mailingOn, setMailingOn] = useState(Boolean(before) && before?.shippingMethod !== 'shipping' && startAddressTyped);
  const [line1, setLine1] = useState(startAddress.line1);
  const [line2, setLine2] = useState(startAddress.line2);
  const [city, setCity] = useState(startAddress.city);
  const [shipState, setShipState] = useState(startAddress.state);
  const [zip, setZip] = useState(startAddress.postalCode);
  const [shipping, setShipping] = useState<InStoreShippingChoice>(edit?.shippingChoice ?? 'insured');
  const [customFee, setCustomFee] = useState(edit?.shippingChoice === 'custom' && before ? String(before.shippingFee) : '');
  // "Paid by": one method, or a split across several (owner, 2026-11-16).
  const [payments, setPayments] = useState(() => (before ? salePaymentsFromEdit(before.payments, before.wire, 'zettle') : newSalePayments('zettle')));
  const [note, setNote] = useState(edit?.note ?? '');
  // "Discount" (owner, mockup 1 approved 2026-12-11): dollars or a percent off the items, before tax.
  const [discount, setDiscount] = useState(() => (edit && before ? saleDiscountFromEdit(before.orderDiscount, edit.discountPercent) : newSaleDiscount()));
  const [saved, setSaved] = useState<SaleEditSavedResult | null>(null);
  // "Tax-exempt sale" (owner, 2026-10-27): Florida certificate, AI-read photo or physical copy.
  const [taxBox, setTaxBox] = useState(newTaxExemptBox);
  // "Previous customer" (2026-12-12): fills the four boxes above and, when they have one, applies their certificate.
  const previous = useSaleCustomerPick({
    customer: { firstName, lastName, phone, email },
    setCustomer: (next) => { setFirstName(next.firstName); setLastName(next.lastName); setPhone(next.phone); changeEmail(next.email); },
    address: { line1, line2, city, state: shipState, zip },
    setAddress: (next) => { setLine1(next.line1); setLine2(next.line2); setCity(next.city); setShipState(next.state); setZip(next.zip); },
    taxBox,
    setTaxBox,
    allowCertificate: !edit,
  });
  const [busy, setBusy] = useState<RecordAction | null>(null);
  const [printNote, setPrintNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recorded, setRecorded] = useState<Recorded | null>(null);
  // "Pick up where you left off?" (owner, 2026-12-25): the form as typed, kept in this browser only.
  const [kept, setKept] = useState<KeptSale | null>(null);
  const [keptNotes, setKeptNotes] = useState<string[]>([]);
  const keptWritten = useRef(false);
  const recordPressed = useRef(false);

  const prices = items.map((item) => parseInStorePrice(item.price));
  // The items' total — every price typed — is what the shipping table and the tax go by.
  const priceValue = prices.every((value) => value != null) ? round2(prices.reduce<number>((sum, value) => sum + (value ?? 0), 0)) : null;
  const subtotal = priceValue;
  const shipped = delivery === 'ship';
  const showAddress = shipped || mailingOn;
  const stateCode = normalizeUsState(shipState);
  // Same rules the route records with (lib/in-store-sale.ts). Until a valid
  // state is typed a shipment is shown taxed, so the total never drops on a typo.
  const owesTax = shipped && stateCode ? inStoreChargesTax('ship', stateCode) : true;
  // A saved exemption stays (the certificate is on the order); the box only adds one to a sale that had none.
  const exempt = Boolean(edit?.exempt) || taxExemptApplies(taxBox);
  const chargesTax = owesTax && !exempt;
  const shippingFee = !shipped
    ? 0
    : shipping === 'custom'
      ? parseInStoreShippingFee(customFee)
      : priceValue != null ? inStoreTableShippingFee(shipping, priceValue) : null;
  // "Bullion — no sales tax" items (2026-11-24) are left out of the 6%.
  const taxFree = saleItemsTaxFree(items);
  // The discount in dollars for the items typed so far; null while the box holds something that is not one.
  const discountAmount = saleDiscountAmount(discount, priceValue);
  const totals = priceValue != null && shippingFee != null && discountAmount != null
    ? inStoreTotals(priceValue, { shippingFee, chargesTax, taxFree, discount: discountAmount })
    : null;
  const paymentParts = salePaymentParts(payments, totals?.total ?? null);
  const paymentsProblem = salePaymentsProblem(payments, totals?.total ?? null);

  /** Edit mode: the form as the edit engine's "after" state (null until the totals are known). */
  const after: OrderEditState | null = edit && before && totals && shippingFee != null
    ? {
      ...before,
      customerName: `${firstName.trim()} ${lastName.trim()}`.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      shippingAddress: showAddress ? editAddressFromSale({ line1, line2, city, state: shipState, zip }, startAddress.country) : { ...EMPTY_ADDRESS },
      shippingMethod: shipped ? 'shipping' : 'pickup',
      shippingFee,
      orderDiscount: totals.discount,
      // An exempt order is saved with the tax rule off (the certificate decides): keep it, or the list shows a change nobody made.
      chargesTax: exempt ? before.chargesTax : true,
      items: editItemsPayload(before.items, items),
      payments: paymentParts ?? before.payments,
      wire: salePaymentsHaveWire(payments) ? { receivedOn: payments.wire.paidOn, memo: payments.wire.memo.trim() || null } : null,
    }
    : null;
  const editChanges: OrderChange[] = edit && before && after && totals
    ? [
      ...describeChanges(before, after, edit.rules.emptyPaidBy),
      ...totalsChanges(edit.saved, { subtotal: totals.subtotal, discount: totals.discount, shippingFee: totals.shippingFee, tax: totals.tax, total: totals.total, taxNotCharged: 0 }),
      ...(!edit.exempt && taxExemptApplies(taxBox) ? [{ label: 'Tax-exempt', before: '—', after: taxBox.certificateId ? 'certificate on file' : exemptShortTag({ certType: taxBox.certType || null, certNumber: taxBox.certNumber }) }] : []),
      ...(note.trim() !== edit.note ? [{ label: 'Note', before: edit.note || '—', after: note.trim() || '—' }] : []),
      ...(receiptLanguage !== edit.receiptLanguage ? [{ label: 'Receipt language', before: edit.receiptLanguage === 'es' ? 'Spanish' : 'English', after: receiptLanguage === 'es' ? 'Spanish' : 'English' }] : []),
    ]
    : [];

  // The form as kept in the browser. Photos and the ID on file are left out (lib/in-store-sale-keep.ts).
  const keptForm: KeptSaleForm = {
    items: items.map((item) => ({
      mode: item.mode, productId: item.selected?.id ?? null, title: item.title, metal: item.metal, gramWeight: item.gramWeight,
      purity: item.purity, price: item.price, photoUrl: null, bullion: item.bullion,
    })),
    customer: { firstName, lastName, phone, email },
    delivery: { method: delivery, mailingOn, address: { line1, line2, city, state: shipState, zip }, shipping, customFee },
    discount,
    receiptLanguage,
    emailCopy,
    payments: { paidBy: payments.paidBy, split: payments.split, lines: payments.lines.map(({ method, amount, typed }) => ({ method, amount, typed })), wire: payments.wire },
    note,
    tax: {
      enabled: taxBox.enabled, certificateId: taxBox.certificateId, pickedHasCopy: taxBox.pickedHasCopy, certType: taxBox.certType,
      businessName: taxBox.businessName, certNumber: taxBox.certNumber, expiresOn: taxBox.expiresOn, flAuthNumber: taxBox.flAuthNumber,
      physicalCopySeen: taxBox.physicalCopySeen, paperCopyKept: taxBox.paperCopyKept, saveForNextTime: taxBox.saveForNextTime,
      aiState: taxBox.aiState, numberNeedsCheck: taxBox.numberNeedsCheck,
    },
    itemPhotos: items.flatMap((item, index) => (item.photoUrl ? [index + 1] : [])),
    certificatePhoto: Boolean(taxBox.photoPath),
  };
  const keptHasContent = keptSaleHasContent(keptForm);
  const keptText = JSON.stringify(keptForm);
  const keeping = !edit && !recorded;

  useEffect(() => {
    if (edit) return;
    // Read after mount (the server has no localStorage), so the flag below is a false positive.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setKept(readKeptSale());
  }, [edit]);

  useEffect(() => {
    if (!keeping) return;
    if (keptHasContent) {
      writeKeptSale(JSON.parse(keptText) as KeptSaleForm, recordPressed.current);
      keptWritten.current = true;
    } else if (keptWritten.current) {
      // Emptied by hand. A sale from an earlier visit, still offered above, is left alone.
      forgetKeptSale();
      keptWritten.current = false;
    }
  }, [keeping, keptHasContent, keptText]);

  function dropKept() {
    forgetKeptSale();
    keptWritten.current = false;
    recordPressed.current = false;
    setKept(null);
    setKeptNotes([]);
  }

  /** "Start fresh" drops the offered sale; anything typed since stays, and stays kept. */
  function startFresh() {
    if (keptHasContent) writeKeptSale(keptForm, false);
    else forgetKeptSale();
    setKept(null);
  }

  function pickUpKept() {
    if (!kept) return;
    const { form } = kept;
    const back = saleItemsFromDraft(form.items, products);
    setItems(back.items);
    setFirstName(form.customer.firstName); setLastName(form.customer.lastName); setPhone(form.customer.phone); setEmail(form.customer.email);
    setEmailCopy(form.emailCopy); setReceiptLanguage(form.receiptLanguage);
    previous.reset();
    setDelivery(form.delivery.method); setMailingOn(form.delivery.mailingOn);
    setLine1(form.delivery.address.line1); setLine2(form.delivery.address.line2); setCity(form.delivery.address.city);
    setShipState(form.delivery.address.state); setZip(form.delivery.address.zip);
    setShipping(form.delivery.shipping); setCustomFee(form.delivery.customFee);
    setPayments({ ...form.payments, lines: form.payments.lines.map((line, index) => ({ ...line, key: `kept-${kept.savedAt}-${index}` })) });
    setNote(form.note);
    setDiscount(form.discount);
    setTaxBox({ ...newTaxExemptBox(), ...form.tax });
    setError(null); setPrintNote(null);
    const photos = form.itemPhotos.length > 0 ? (form.items.length > 1 ? `Add the photo again on item ${form.itemPhotos.join(', ')}.` : 'Add the item photo again.') : null;
    setKeptNotes([
      ...back.gone.map((number) => `Item ${number} is no longer for sale on the site. Pick it again or remove it.`),
      ...(photos ? [photos] : []),
      ...(form.certificatePhoto ? ['Add the tax certificate photo again.'] : []),
    ]);
    recordPressed.current = kept.recordPressed;
    setKept(null);
  }

  function changeEmail(next: string) {
    if (!edit && !email.trim() && next.trim()) setEmailCopy(true);
    if (!next.trim()) setEmailCopy(false);
    setEmail(next);
  }

  function clearAll() {
    setItems([newSaleItem()]);
    setFirstName(''); setLastName(''); setPhone(''); setEmail(''); setEmailCopy(false); setReceiptLanguage('en'); setPayments(newSalePayments('zettle')); setNote('');
    previous.reset();
    setDelivery('pickup'); setMailingOn(false); setLine1(''); setLine2(''); setCity(''); setShipState(''); setZip('');
    setShipping('insured'); setCustomFee('');
    setDiscount(newSaleDiscount());
    setTaxBox(newTaxExemptBox());
    setError(null); setRecorded(null); setPrintNote(null);
    dropKept();
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    await record('record');
  }

  /** Print the one-page receipt in place (a hidden frame — no pop-up to block). */
  async function printReceipt(paper: PaperReceipt) {
    setPrintNote(null);
    try {
      await printPaperInFrame(paperReceiptDocument(paper));
    } catch {
      setPrintNote('The sale is recorded, but printing did not open. Press Print receipt to try again.');
    }
  }

  /** "Record sale", "Record & print receipt" (owner, 2026-10-21) or "Record & send to desktop printer" (2026-10-26). */
  async function record(action: RecordAction) {
    const print = action === 'print';
    if (busy) return;
    setError(null);
    const problem = saleItemsProblem(items);
    if (problem) { setError(problem.charAt(0).toUpperCase() + problem.slice(1)); return; }
    if (priceValue == null) { setError('Enter the price sold, e.g. 1460.'); return; }
    const discountProblem = saleDiscountProblem(discount, priceValue);
    if (discountProblem) { setError(discountProblem); return; }
    const exemptProblem = taxExemptProblem(taxBox);
    if (exemptProblem) { setError(exemptProblem); return; }
    if (!totals) {
      setError(shipping === 'custom' ? 'Enter the shipping charge, e.g. 25.' : 'Express 1–2 day is not offered at $5,000 and up. Pick another shipping charge.');
      return;
    }
    if (paymentsProblem || !paymentParts) { setError(paymentsProblem ?? 'Enter each payment amount.'); return; }
    if (edit) { await saveEdit(print); return; }
    setBusy(action);
    setPrintNote(null);
    // If the page closes before the answer, the kept sale says it may already be in Orders.
    recordPressed.current = true;
    writeKeptSale(keptForm, true);
    try {
      const res = await fetch('/api/admin/in-store-sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(saleItemPayload),
          customer: { firstName, lastName, phone, email },
          emailCopy: emailCopy && Boolean(email.trim()),
          receiptLanguage,
          delivery: {
            method: delivery,
            address: showAddress ? { line1, line2, city, state: shipState, postalCode: zip } : null,
            shipping,
            shippingFee: customFee,
          },
          ...salePaymentsPayload(payments, totals.total),
          note,
          discount: saleDiscountPayload(discount),
          taxExempt: taxExemptPayload(taxBox),
          print,
          sendToStation: action === 'station',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'Could not record the sale.');
        recordPressed.current = false;
        writeKeptSale(keptForm, false);
        return;
      }
      dropKept();
      const paper: PaperReceipt | null = data.paper ?? null;
      setRecorded({
        paper,
        stationRequest: data.stationRequest ?? null,
        stationError: action === 'station' && !data.stationRequest
          ? `${SALE_PRINT_MESSAGES.notSent}${data.stationError ? ` (${data.stationError})` : ''}`
          : null,
        orderId: data.orderId,
        orderNumber: data.orderNumber,
        receiptEmailed: Boolean(data.receiptEmailed),
        emailCopy: emailCopy && Boolean(email.trim()),
        summary: items.map((item) => (item.mode === 'listed' && item.selected ? `#${item.selected.inventory_number ?? '—'} · ${item.selected.title}` : saleItemLabel(item))),
        total: totals.total,
        discount: totals.discount,
        payments: paymentParts,
        customer: `${firstName.trim()} ${lastName.trim()} · ${phone.trim()}`,
        shipTo: data.shipped
          ? {
            lines: [
              [line1.trim(), line2.trim()].filter(Boolean).join(', '),
              `${city.trim()}, ${stateCode ?? shipState.trim()} ${zip.trim()}`,
            ],
            shipping: shipping === 'none' ? 'No shipping charge' : `${IN_STORE_SHIPPING_LABELS[shipping]} · ${formatCurrency(totals.shippingFee)}`,
          }
          : null,
        exempt: exempt
          ? `Tax-exempt · ${taxBox.certificateId ? 'certificate on file' : exemptShortTag({ certType: taxBox.certType || null, certNumber: taxBox.certNumber })}`
          : null,
      });
      if (print) {
        if (paper) void printReceipt(paper);
        else setPrintNote('The sale is recorded, but the receipt could not be read back to print. Press Print receipt.');
      }
    } catch {
      setError('Could not reach the server. Nothing was recorded — try again.');
    } finally {
      setBusy(null);
    }
  }

  /**
   * Edit mode (owner, mockup 3, 2026-12-11): the same save as ✎ Edit order —
   * `/api/admin/orders/[id]/edit` with the form as the "after" state plus
   * `sale: {…}` (the note, the receipt language, a new certificate). The engine
   * writes the Change history row; nothing is emailed unless ticked.
   */
  async function saveEdit(print: boolean) {
    if (!edit || !after || !totals) return;
    setBusy(print ? 'print' : 'record');
    setPrintNote(null);
    try {
      const res = await fetch(`/api/admin/orders/${edit.orderId}/edit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...after,
          ...saleWirePayload(payments),
          sale: {
            kind: 'in_store',
            note,
            receiptLanguage,
            discountPercent: discount.kind === 'percent' && discountAmount ? Number(discount.value) : null,
            deliveryNote: saleDeliveryNote({ method: delivery, shipping, shippingFee: shippingFee ?? 0, hasAddress: showAddress && [line1, line2, city, shipState, zip].some((value) => value.trim()) }),
            taxExempt: edit.exempt ? null : taxExemptPayload(taxBox),
          },
          print,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error ?? 'Could not save the changes.'); return; }
      const warnings: string[] = Array.isArray(data.warnings) ? data.warnings : [];
      let emailed: boolean | null = data.recorded ? Boolean(data.receiptEmailed) : null;
      if (emailCopy && email.trim() && !data.recorded) {
        const sent = await fetch(`/api/admin/orders/${edit.orderId}/email-invoice`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipient: email.trim(), itemDiscounts: {} }),
        });
        emailed = sent.ok;
        if (!sent.ok) warnings.push('Saved, but the updated receipt was not emailed. Send it from the order.');
      }
      const paper: PaperReceipt | null = data.paper ?? null;
      setSaved({ changes: Array.isArray(data.changes) ? data.changes : [], warnings, emailed, recorded: Boolean(data.recorded), paper, historySaved: data.historySaved !== false });
      if (print) {
        if (paper) void printReceipt(paper);
        else setPrintNote('The changes are saved, but the receipt could not be read back to print. Press Print receipt.');
      }
      window.scrollTo({ top: 0 });
    } catch {
      setError('Could not reach the server. Nothing was saved — try again.');
    } finally {
      setBusy(null);
    }
  }

  if (saved && edit) {
    return (
      <SaleEditSaved
        edit={edit}
        result={saved}
        adminBasePath={adminBasePath}
        onPrint={(paper) => void printReceipt(paper)}
        printNote={printNote}
        onEditAgain={() => window.location.reload()}
      />
    );
  }

  if (recorded) {
    return (
      <div className="max-w-md mx-auto grid gap-4" role="status">
        <div className="text-center grid gap-2 justify-items-center pt-2">
          <span className="w-14 h-14 rounded-full border flex items-center justify-center" style={{ borderColor: 'var(--color-primary)', background: '#fbf5dd' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
          </span>
          <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>Sale recorded</h2>
          <span className="text-xs" style={hintStyle}>Order <strong>{recorded.orderNumber}</strong></span>
        </div>
        <div className="rounded-[1.25rem] border bg-white p-5 grid gap-2 text-sm" style={cardStyle}>
          <div className="flex justify-between gap-3">
            <span style={hintStyle}>{recorded.summary.length > 1 ? `Items · ${recorded.summary.length}` : 'Item'}</span>
            <span className="text-right">{recorded.summary.map((line, index) => <span key={`${index}-${line}`} className="block">{line}</span>)}</span>
          </div>
          <div className="flex justify-between gap-3"><span style={hintStyle}>Customer</span><span className="text-right">{recorded.customer}</span></div>
          <div className="flex justify-between gap-3">
            <span style={hintStyle}>Paid by</span>
            <span className="text-right">
              {recorded.payments.length > 1
                ? recorded.payments.map((part, index) => <span key={`${index}-${part.method}`} className="block">{IN_STORE_PAYMENT_LABELS[part.method]} {formatCurrency(part.amount)}</span>)
                : IN_STORE_PAYMENT_LABELS[recorded.payments[0]?.method ?? 'zettle']}
            </span>
          </div>
          {recorded.exempt && <div className="flex justify-between gap-3"><span style={hintStyle}>Tax</span><span className="font-bold" style={{ color: '#16653c' }}>{recorded.exempt}</span></div>}
          {recorded.shipTo && (
            <div className="flex justify-between gap-3">
              <span style={hintStyle}>Ship to</span>
              <span className="text-right">
                {recorded.shipTo.lines.map((line) => <span key={line} className="block">{line}</span>)}
                <span className="block font-bold" style={{ color: 'var(--color-primary)' }}>{recorded.shipTo.shipping} · waiting to ship</span>
              </span>
            </div>
          )}
          {recorded.discount > 0 && <div className="flex justify-between gap-3"><span style={hintStyle}>Discount</span><span>−{formatCurrency(recorded.discount)}</span></div>}
          <div className="flex justify-between gap-3 border-t pt-3 text-xl font-bold" style={{ ...cardStyle, fontFamily: 'var(--font-headline)' }}><span>Total</span><span>{formatCurrency(recorded.total)}</span></div>
        </div>
        <div className="rounded-[1.25rem] border bg-white p-5 grid gap-2 text-sm" style={cardStyle}>
          <div className="flex justify-between gap-3"><span style={hintStyle}>Receipt</span><span className="font-bold" style={{ color: recorded.receiptEmailed ? 'var(--color-primary)' : 'var(--color-on-surface-variant)' }}>{recorded.receiptEmailed ? 'Emailed' : 'Not emailed'}</span></div>
          {!recorded.receiptEmailed && (
            <span className="text-xs" style={hintStyle}>
              {recorded.emailCopy ? 'The receipt did not send. Open the order to send it again.' : 'Open the order to send the receipt later.'}
            </span>
          )}
        </div>
        <div className="grid gap-2 pt-1">
          {printNote && <span className="text-xs text-center" role="alert" style={{ color: 'var(--color-error)' }}>{printNote}</span>}
          <button type="button" className="gold-button text-xs" onClick={clearAll}>New sale</button>
          {recorded.paper ? (
            <button type="button" className="outline-button text-xs" onClick={() => void printReceipt(recorded.paper as PaperReceipt)}>Print receipt</button>
          ) : (
            <Link href={`${adminBasePath}/orders/${recorded.orderId}/invoice`} target="_blank" rel="noopener noreferrer" className="outline-button text-xs">Print receipt</Link>
          )}
          <SaleStationPrint orderId={recorded.orderId} initialRequest={recorded.stationRequest} initialError={recorded.stationError} />
          <Link href={`${adminBasePath}/orders/${recorded.orderId}`} className="outline-button text-xs">
            {recorded.shipTo ? 'Open order to ship it' : `Open order ${recorded.orderNumber}`}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
    {edit && <SaleEditBanner edit={edit} adminBasePath={adminBasePath} />}
    {kept && <KeptSaleBar kept={kept} onPickUp={pickUpKept} onStartFresh={startFresh} disabled={Boolean(busy)} />}
    {keptNotes.length > 0 && (
      <div className="rounded-2xl border px-4 py-3 text-sm grid gap-1" role="status" style={{ borderColor: '#d4af37', background: '#fffdf3' }}>
        {keptNotes.map((line) => <span key={line}>{line}</span>)}
      </div>
    )}
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1.25fr_1fr] items-start">
      <div className="grid gap-4">
        <section className="rounded-[1.25rem] border bg-white p-5 grid gap-4" style={cardStyle}>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>1. Items</h2>
            {items.length > 1 && (
              <span className="text-xs" style={hintStyle}>{items.length} items{subtotal != null ? ` · ${formatCurrency(subtotal)}` : ''}</span>
            )}
          </div>
          <SaleItemsEditor
            items={items}
            setItems={setItems}
            products={products}
            spotData={spotData}
            priceLabel="Price sold (before tax)"
            listedNote={edit ? 'a piece removed here goes back on sale; one added is marked sold' : 'marketplace listings end on save'}
          />
        </section>

        <section className="rounded-[1.25rem] border bg-white p-5 grid gap-4" style={cardStyle}>
          <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>2. Customer</h2>
          {/* Not on an edit: the order already has its customer. */}
          {!edit && (
            <CustomerPicker
              variant="sale"
              picked={previous.picked ? { name: previous.picked.name, from: previous.picked.from } : null}
              onPick={previous.pick}
              onClear={previous.clear}
              withCertificates
              disabled={Boolean(busy)}
            />
          )}
          {previous.picked && <IdOnFileBox file={previous.picked.idFile} name={previous.picked.name} contact={previous.picked.contact} />}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block"><span className={label} style={labelStyle}>First name</span><input className="form-field" style={previous.fieldStyle('firstName')} value={firstName} onChange={(e) => { previous.typed('firstName'); setFirstName(e.target.value); }} autoComplete="off" required /></label>
            <label className="block"><span className={label} style={labelStyle}>Last name</span><input className="form-field" style={previous.fieldStyle('lastName')} value={lastName} onChange={(e) => { previous.typed('lastName'); setLastName(e.target.value); }} autoComplete="off" required /></label>
            <label className="block"><span className={label} style={labelStyle}>Cell</span><input className="form-field" style={previous.fieldStyle('phone')} inputMode="tel" value={phone} onChange={(e) => { previous.typed('phone'); setPhone(e.target.value); }} placeholder="(239) 555-0134" autoComplete="off" required /></label>
            <div className="block">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="in-store-email" className={label} style={{ ...labelStyle, margin: 0 }}>Email<Optional /></label>
                {!edit && <label className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer" style={{ color: 'var(--color-on-surface)', opacity: email.trim() ? 1 : 0.45 }}>
                  <input
                    type="checkbox"
                    checked={emailCopy && Boolean(email.trim())}
                    disabled={!email.trim()}
                    onChange={(e) => setEmailCopy(e.target.checked)}
                    aria-label="Email a copy of the receipt to the customer"
                    className="w-[17px] h-[17px]"
                    style={{ accentColor: 'var(--color-primary)' }}
                  />
                  Email copy
                </label>}
              </div>
              <input id="in-store-email" className="form-field mt-[0.3rem]" style={previous.fieldStyle('email')} inputMode="email" value={email} onChange={(e) => { previous.typed('email'); changeEmail(e.target.value); }} placeholder="name@example.com" autoComplete="off" />
              <span className="mt-1 block text-xs" style={hintStyle}>
                {edit
                  ? 'Where receipts for this order go. Tick “Email the customer the updated receipt” under the total to send one now.'
                  : !email.trim()
                  ? 'Type an email to send the receipt.'
                  : emailCopy
                    ? (shipped ? 'The receipt is emailed when you record the sale; the tracking email goes here too.' : 'The receipt is emailed when you record the sale.')
                    : (shipped ? 'No receipt now — you can send it from the order. The tracking email still goes here.' : 'No receipt is emailed. You can send it later from the order.')}
              </span>
            </div>
          </div>
          <div className="grid gap-1">
            <ReceiptLanguageSwitch value={receiptLanguage} onChange={setReceiptLanguage} disabled={Boolean(busy)} />
            {receiptLanguage === 'es' && (
              <span className="text-xs" style={hintStyle}>The receipt you print and the emails the customer gets are in Spanish. Your copy of the order stays in English.</span>
            )}
          </div>
          {edit?.exempt ? (
            <div className="rounded-xl border px-3 py-2 text-sm flex items-center gap-2" style={{ borderColor: '#b7dcc4', background: '#f1f8f3' }}>
              <strong style={{ color: '#16653c' }}>Tax-exempt · {edit.exempt}</strong>
              <span className="text-xs" style={hintStyle}>on file for this order — the exemption stays; the certificate is under the order.</span>
            </div>
          ) : (
            <TaxExemptSaleBox box={taxBox} onChange={(next) => { setTaxBox(next); setError(null); }} applied={previous.applied} />
          )}
        </section>

        <SaleDeliverySection
          variant="in-store"
          delivery={delivery}
          onDelivery={(value) => { setDelivery(value); setError(null); }}
          mailingOn={mailingOn}
          onMailingOn={setMailingOn}
          address={{ line1, line2, city, state: shipState, zip }}
          onAddress={(patch) => {
            if (patch.line1 !== undefined) setLine1(patch.line1);
            if (patch.line2 !== undefined) setLine2(patch.line2);
            if (patch.city !== undefined) setCity(patch.city);
            if (patch.state !== undefined) setShipState(patch.state);
            if (patch.zip !== undefined) setZip(patch.zip);
          }}
          shipping={shipping}
          onShipping={setShipping}
          customFee={customFee}
          onCustomFee={setCustomFee}
          priceValue={priceValue}
          itemCount={items.length}
        />

        <section className="rounded-[1.25rem] border bg-white p-5 grid gap-4" style={cardStyle}>
          <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>{payments.split ? '4. Paid by · split' : '4. Paid by'}</h2>
          {edit && before && before.payments.length === 0 && (
            <span className="text-xs" style={hintStyle}>Saved as <strong>{edit.paymentLabel}</strong>. The method picked here {edit.rules.recordsPayment ? 'records the payment with this save' : 'only changes our record of how it was paid'}.</span>
          )}
          <SalePaymentsEditor draft={payments} onChange={(next) => { setPayments(next); setError(null); }} total={totals?.total ?? null} />
          {edit?.rules.notes.map((warning) => <span key={warning} className="text-xs" style={{ color: '#8a6d00' }}>{warning}</span>)}
          <label className="block">
            <span className={label} style={labelStyle}>Note<Optional /></span>
            <SaleNoteField value={note} onChange={setNote} placeholder="Traded in a ring, $200 credit applied" />
          </label>
        </section>
      </div>

      <div className="grid gap-4 lg:sticky lg:top-6">
        <section className="rounded-[1.25rem] border p-5 grid gap-3" style={{ ...cardStyle, background: 'var(--color-surface-container-low)' }}>
          <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>Total</h2>
          {items.length > 1 && items.map((item, index) => (
            <div key={item.key} className="flex justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">
                {index + 1} · {saleItemLabel(item)}
                {item.bullion && <span className="ml-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em]" style={{ color: '#16653c' }}>no tax</span>}
              </span>
              <span>{prices[index] != null ? formatCurrency(prices[index] as number) : '—'}</span>
            </div>
          ))}
          <div className={`flex justify-between text-sm${items.length > 1 ? ' border-t border-dashed pt-2' : ''}`} style={items.length > 1 ? cardStyle : undefined}>
            <span>{items.length > 1 ? `Items · ${items.length}` : 'Item'}</span>
            <span>{priceValue != null ? formatCurrency(priceValue) : '—'}</span>
          </div>
          <SaleDiscountRow draft={discount} onChange={(next) => { setDiscount(next); setError(null); }} subtotal={priceValue} totals={totals} disabled={Boolean(busy)} />
          {shipped && (
            <div className="flex justify-between text-sm">
              <span>{shipping === 'none' ? 'Shipping · no charge' : `Shipping · ${shipping === 'custom' ? 'custom' : IN_STORE_SHIPPING_LABELS[shipping].replace(' shipping', '')}`}</span>
              <span>{shippingFee != null ? formatCurrency(shippingFee) : '—'}</span>
            </div>
          )}
          <div className="flex justify-between text-sm gap-3">
            <span>
              {exempt && owesTax
                ? <>FL sales tax · <strong style={{ color: '#16653c' }}>exempt</strong></>
                : chargesTax
                  ? totals && (totals.taxFree > 0 || totals.discount > 0)
                    ? totals.tax > 0 ? `FL sales tax · 6% on ${formatCurrency(totals.taxable)}` : 'FL sales tax · none'
                    : 'FL sales tax · 6%'
                  : 'FL sales tax'}
              {chargesTax && totals && totals.taxFree > 0 && (
                <span className="text-xs" style={hintStyle}> (bullion {formatCurrency(totals.taxFree)} · <strong style={{ color: '#16653c' }}>no tax</strong>)</span>
              )}
              {shipped && !exempt && !(chargesTax && (totals?.taxFree ?? 0) > 0) && (
                <span className="text-xs" style={hintStyle}>
                  {chargesTax ? (shippingFee ? ' (item + shipping)' : '') : ` · none, ships to ${stateCode}`}
                </span>
              )}
            </span>
            <span>{totals ? formatCurrency(totals.tax) : '—'}</span>
          </div>
          <div className="flex justify-between border-t pt-3 text-2xl font-bold" style={{ ...cardStyle, fontFamily: 'var(--font-headline)' }}><span>Total</span><span>{totals ? formatCurrency(totals.total) : '—'}</span></div>
          {payments.split && paymentParts && paymentParts.map((part, index) => (
            <div key={`${index}-${part.method}`} className={`flex justify-between text-sm${index === 0 ? ' border-t border-dashed pt-2' : ''}`} style={{ ...cardStyle, ...hintStyle }}>
              <span>{IN_STORE_PAYMENT_LABELS[part.method]}</span><span>{formatCurrency(part.amount)}</span>
            </div>
          ))}
          {!edit && <span className="text-xs" style={hintStyle}>
            {payments.split
              ? paymentParts && !paymentsProblem
                ? <>Collect <strong>{salePaymentsCollectPhrase(paymentParts)}</strong> before recording.</>
                : 'Split payment — the amounts must add up to the total before recording.'
              : payments.paidBy === 'zettle' && totals
                ? <>Collect <strong>{formatCurrency(totals.total)}</strong> on Zettle before recording.</>
                : payments.paidBy === 'store_credit'
                  ? 'Recording does not take a payment — the customer’s store credit covers it.'
                  : 'Recording does not take a payment — the money is already in hand.'}
          </span>}
          {payments.split && paymentsProblem && paymentParts && (
            <div className="rounded-lg px-3 py-2 text-sm" role="alert" style={{ background: 'color-mix(in srgb, var(--color-error) 10%, transparent)', color: 'var(--color-error)' }}>{paymentsProblem}</div>
          )}
          {error && (
            <div className="rounded-lg px-3 py-2 text-sm" role="alert" style={{ background: 'color-mix(in srgb, var(--color-error) 10%, transparent)', color: 'var(--color-error)' }}>{error}</div>
          )}
          {edit ? (
            <>
              <SaleEditChanges changes={editChanges} />
              <label className="flex items-start gap-2.5 text-sm cursor-pointer" style={{ opacity: email.trim() ? 1 : 0.5 }}>
                <input type="checkbox" checked={emailCopy && Boolean(email.trim())} disabled={!email.trim()} onChange={(e) => setEmailCopy(e.target.checked)} className="w-[18px] h-[18px] mt-0.5 flex-shrink-0" style={{ accentColor: 'var(--color-primary)' }} />
                <span>Email the customer the updated receipt<span className="block text-xs" style={hintStyle}>{email.trim() ? `To ${email.trim()} — off unless ticked.` : 'Type an email above to send one.'}</span></span>
              </label>
              <div className="grid gap-2 pt-1">
                <button type="submit" className="gold-button text-xs" disabled={Boolean(busy) || (payments.split && Boolean(paymentsProblem))}>{busy === 'record' ? 'Saving…' : totals ? `Save changes · ${formatCurrency(totals.total)}` : 'Save changes'}</button>
                <button type="button" className="outline-button text-xs" style={{ borderWidth: '1.5px', borderColor: '#b5890c' }} disabled={Boolean(busy) || (payments.split && Boolean(paymentsProblem))} onClick={() => void record('print')}>
                  {busy === 'print' ? 'Saving…' : 'Save & print receipt'}
                </button>
                <Link href={`${adminBasePath}/orders/${edit.orderId}`} className="outline-button text-xs">Cancel</Link>
              </div>
              <span className="text-xs" style={hintStyle}>Saved to the same order (no new order number). The order’s Change history gets an “Edit order” entry with every before → after.</span>
            </>
          ) : (
          <div className="grid gap-2 pt-1">
            <button type="submit" className="gold-button text-xs" disabled={Boolean(busy) || (payments.split && Boolean(paymentsProblem))}>{busy === 'record' ? 'Recording…' : totals ? `Record sale · ${formatCurrency(totals.total)}` : 'Record sale'}</button>
            <button type="button" className="outline-button text-xs" style={{ borderWidth: '1.5px', borderColor: '#b5890c' }} disabled={Boolean(busy) || (payments.split && Boolean(paymentsProblem))} onClick={() => void record('print')}>
              {busy === 'print' ? 'Recording…' : 'Record & print receipt'}
            </button>
            <button type="button" className="outline-button text-xs" style={{ borderWidth: '1.5px', borderColor: '#b5890c' }} disabled={Boolean(busy) || (payments.split && Boolean(paymentsProblem))} onClick={() => void record('station')}>
              {busy === 'station' ? 'Recording…' : 'Record & send to desktop printer'}
            </button>
            <div className="flex items-baseline justify-between gap-3 text-xs" style={hintStyle}>
              <span>{keptHasContent ? 'Kept on this device until you record the sale.' : ''}</span>
              <button type="button" className="underline" onClick={clearAll} disabled={Boolean(busy)}>Clear</button>
            </div>
          </div>
          )}
        </section>
        <section className="rounded-[1.25rem] border bg-white p-5 grid gap-2" style={cardStyle}>
          <h2 className="text-sm font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>On record</h2>
          {edit ? (
            <span className="text-xs" style={hintStyle}>
              The same order, corrected: the receipt, the order page and the Change history all show the new values. A listed piece removed here goes back on sale; one added is marked sold. The internal note is rewritten to match; your note stays as you leave it here.
            </span>
          ) : shipped ? (
            <span className="text-xs" style={hintStyle}>
              An order like any web sale, marked paid and <strong>waiting to ship</strong>. Listed items are marked sold and their eBay/Etsy listings end on the next sweep. The receipt shows the Ship-to address. When you mark it <strong>Shipped</strong> in Orders and add the tracking number, the customer gets the &ldquo;Your order has shipped&rdquo; email.
            </span>
          ) : (
            <span className="text-xs" style={hintStyle}>
              An order like any web sale, marked paid and picked up. Listed items are marked sold and their eBay/Etsy listings end on the next sweep. The receipt goes out when Email copy is ticked, and the sale shows under Orders.
            </span>
          )}
        </section>
      </div>
    </form>
    </div>
  );
}
