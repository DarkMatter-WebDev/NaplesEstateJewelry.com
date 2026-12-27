'use client';

import { useState } from 'react';
import type { BillingForm } from '@/lib/card-billing';
import { normalizeUsState } from '@/lib/us-address';
import type { AddressPick } from '@/lib/address-autocomplete';
import AddressAutocompleteInput, { AutofilledBox, AutofilledNote } from '@/components/checkout/AddressAutocompleteInput';

/** "1200 Sample Ave, Unit 4" + "Naples, FL 34102"; empty until the address is complete. */
function sameAddressLines(address: Record<string, unknown> | undefined): string[] {
  const get = (key: string) => (typeof address?.[key] === 'string' ? (address[key] as string).trim() : '');
  const [line1, line2, city, state, zip] = [get('address_line1'), get('address_line2'), get('city'), get('state'), get('postal_code')];
  if (!line1 || !city || !state || !zip) return [];
  return [[line1, line2].filter(Boolean).join(', '), `${city}, ${normalizeUsState(state) ?? state} ${zip}`];
}

/**
 * The billing boxes under the card form: "Billing address same as shipping"
 * (unticked = street / apt / city / state / ZIP). Local Pickup and a shipped
 * gift always show the boxes. Shared by the checkout pay box and the Make an Offer hold box; the
 * address itself is built by `buildCardBillingAddress` (lib/card-billing.ts).
 */
export default function CardBillingInputs({
  idPrefix,
  pickup,
  billingSame,
  onBillingSameChange,
  billing,
  onBillingChange,
  isEs,
  separateOnly = false,
  shippingAddress,
}: {
  /** The address typed above, shown under a ticked "same as shipping" so the
   *  buyer sees what the card is checked against (billing mockup 1, 2026-12-27). */
  shippingAddress?: Record<string, unknown>;
  /** A shipped gift: no "same as shipping" box (that address is the
   *  recipient's) — the billing boxes always show. */
  separateOnly?: boolean;
  /** Keeps the input ids unique if two forms ever share a page. */
  idPrefix: string;
  pickup: boolean;
  billingSame: boolean;
  onBillingSameChange: (same: boolean) => void;
  billing: BillingForm;
  onBillingChange: (billing: BillingForm) => void;
  isEs: boolean;
}) {
  // Last address picked from the suggestions (gold tint while a box still holds it).
  const [pick, setPick] = useState<AddressPick | null>(null);
  const set = (key: keyof BillingForm) => (e: { target: { value: string } }) => onBillingChange({ ...billing, [key]: e.target.value });

  const showBoxes = pickup || !billingSame;
  const same = billingSame && !pickup ? sameAddressLines(shippingAddress) : [];

  return (
    <>
      {pickup ? (
        <p className="mt-3 text-pretty text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
          {isEs
            ? 'Escriba la dirección de facturación que aparece en su estado de cuenta.'
            : 'Enter the billing address on your card statement.'}
        </p>
      ) : separateOnly ? (
        <p className="mt-2 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
          {isEs
            ? 'Su dirección de facturación (la de la tarjeta, no la de quien recibe el regalo):'
            : 'Your billing address (the card’s — not the gift recipient’s):'}
        </p>
      ) : (
        <label className="mt-2 flex items-center gap-2 text-sm" style={{ cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={billingSame}
            onChange={(e) => onBillingSameChange(e.target.checked)}
            style={{ accentColor: 'var(--color-primary)', width: '1.05rem', height: '1.05rem', flexShrink: 0, cursor: 'pointer' }}
          />
          <span className="text-balance">{isEs ? 'Dirección de facturación igual a la de envío' : 'Billing address same as shipping'}</span>
        </label>
      )}
      {same.length > 0 && (
        <div
          className="mt-2 text-sm"
          style={{ marginLeft: '1.55rem', padding: '0.5rem 0.75rem', borderLeft: '3px solid var(--color-primary-container)', background: '#fbf6e6', color: 'var(--color-on-surface)', overflowWrap: 'anywhere' }}
        >
          {isEs ? 'Facturación de la tarjeta:' : 'Card billing address:'}
          {same.map((line) => <span key={line} className="block">{line}</span>)}
        </div>
      )}
      {showBoxes && (
        <div className="mt-2 grid gap-2">
          <div>
            <label className="form-label" htmlFor={`${idPrefix}-line1`}>{isEs ? 'Dirección de facturación' : 'Billing street address'}</label>
            <AutofilledBox on={!!pick && billing.line1 === pick.line1}>
              <AddressAutocompleteInput
                id={`${idPrefix}-line1`}
                autoComplete="billing address-line1"
                isEs={isEs}
                value={billing.line1}
                onChange={(line1) => onBillingChange({ ...billing, line1 })}
                onPick={(a) => {
                  setPick(a);
                  onBillingChange({
                    ...billing,
                    line1: a.line1,
                    line2: a.line2 || billing.line2,
                    city: a.city || billing.city,
                    state: a.state || billing.state,
                    zip: a.zip || billing.zip,
                  });
                }}
                focusAfterPickId={`${idPrefix}-line2`}
              />
            </AutofilledBox>
          </div>
          <div>
            <label className="form-label" htmlFor={`${idPrefix}-line2`}>{isEs ? 'Apto., suite (opcional)' : 'Apt, suite (optional)'}</label>
            <input id={`${idPrefix}-line2`} className="form-field" autoComplete="billing address-line2" value={billing.line2} onChange={set('line2')} />
          </div>
          <div>
            <label className="form-label" htmlFor={`${idPrefix}-city`}>{isEs ? 'Ciudad' : 'City'}</label>
            <AutofilledBox on={!!pick?.city && billing.city === pick.city}>
              <input id={`${idPrefix}-city`} className="form-field" autoComplete="billing address-level2" value={billing.city} onChange={set('city')} />
            </AutofilledBox>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label" htmlFor={`${idPrefix}-state`}>{isEs ? 'Estado' : 'State'}</label>
              <AutofilledBox on={!!pick?.state && billing.state === pick.state}>
                <input id={`${idPrefix}-state`} className="form-field" autoComplete="billing address-level1" value={billing.state} onChange={set('state')} />
              </AutofilledBox>
            </div>
            <div>
              <label className="form-label" htmlFor={`${idPrefix}-zip`}>{isEs ? 'Código postal' : 'ZIP code'}</label>
              <AutofilledBox on={!!pick?.zip && billing.zip === pick.zip}>
                <input id={`${idPrefix}-zip`} className="form-field" inputMode="numeric" autoComplete="billing postal-code" value={billing.zip} onChange={set('zip')} />
              </AutofilledBox>
            </div>
          </div>
          <AutofilledNote isEs={isEs} show={!!pick && billing.line1 === pick.line1 && billing.city === pick.city} />
        </div>
      )}
    </>
  );
}
