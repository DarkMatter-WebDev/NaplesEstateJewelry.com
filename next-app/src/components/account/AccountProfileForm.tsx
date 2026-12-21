'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { AppIcon } from '@/components/AppIcon';
import AddressAutocompleteInput, { AutofilledBox, AutofilledNote } from '@/components/checkout/AddressAutocompleteInput';
import type { AddressPick } from '@/lib/address-autocomplete';

const GOLD = '#735c00';
const BORDER = 'var(--color-outline-variant)';

export interface CustomerProfile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  alternate_phone: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
  marketing_opt_in: boolean | null;
  marketing_opt_out: boolean | null;
}

type ProfileFormState = {
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  alternate_phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  marketing_subscribed: boolean;
};

function valueOrEmpty(value: string | null | undefined) {
  return value ?? '';
}

function buildInitialState(profile: CustomerProfile, fallbackEmail: string | null): ProfileFormState {
  return {
    first_name: valueOrEmpty(profile.first_name),
    last_name: valueOrEmpty(profile.last_name),
    full_name: valueOrEmpty(profile.full_name),
    email: valueOrEmpty(profile.email || fallbackEmail),
    phone: valueOrEmpty(profile.phone),
    alternate_phone: valueOrEmpty(profile.alternate_phone),
    address_line1: valueOrEmpty(profile.address_line1),
    address_line2: valueOrEmpty(profile.address_line2),
    city: valueOrEmpty(profile.city),
    state: valueOrEmpty(profile.state),
    postal_code: valueOrEmpty(profile.postal_code),
    country: valueOrEmpty(profile.country || 'United States'),
    marketing_subscribed: profile.marketing_opt_out !== true,
  };
}

function displayValue(value: string | null | undefined, fallback: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

export default function AccountProfileForm({
  profile,
  fallbackEmail,
  locale,
  headingLabel,
  headingCopy,
}: {
  profile: CustomerProfile;
  fallbackEmail: string | null;
  locale: string;
  headingLabel?: string;
  headingCopy?: string;
}) {
  const isEs = locale === 'es';
  const [form, setForm] = useState<ProfileFormState>(() => buildInitialState(profile, fallbackEmail));
  const [isEditing, setIsEditing] = useState(false);
  // Address suggestions (2026-12-20 (20)): the pick that filled the boxes, for the gold tint.
  const [addressPick, setAddressPick] = useState<AddressPick | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function updateField(key: keyof ProfileFormState, value: string | boolean) {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === 'first_name' || key === 'last_name') {
        const fullName = `${key === 'first_name' ? value : next.first_name} ${key === 'last_name' ? value : next.last_name}`.trim();
        next.full_name = fullName;
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    const supabase = createClient();
    const payload = {
      id: profile.id,
      first_name: form.first_name.trim() || null,
      last_name: form.last_name.trim() || null,
      full_name: form.full_name.trim() || null,
      // email is intentionally NOT written here — it is the account email, set at
      // signup from auth.users and shown read-only below. Letting the browser write
      // it allowed setting an arbitrary (e.g. someone else's) address on this row,
      // which the marketing audience keys on. (audit M3)
      phone: form.phone.trim() || null,
      alternate_phone: form.alternate_phone.trim() || null,
      address_line1: form.address_line1.trim() || null,
      address_line2: form.address_line2.trim() || null,
      city: form.city.trim() || null,
      state: form.state.trim() || null,
      postal_code: form.postal_code.trim() || null,
      country: form.country.trim() || 'United States',
      marketing_opt_in: form.marketing_subscribed,
      marketing_opt_out: !form.marketing_subscribed,
    };

    const { error: saveError } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' });

    if (saveError) {
      setError(saveError.message);
      setSaving(false);
      return;
    }

    setMessage(isEs ? 'Perfil guardado.' : 'Profile saved.');
    setIsEditing(false);
    setSaving(false);
  }

  const inputStyle = 'form-field w-full';
  const missingLabel = isEs ? 'No agregado' : 'Not added';
  const displayName = displayValue(form.full_name || `${form.first_name} ${form.last_name}`.trim(), missingLabel);
  const displayEmail = displayValue(form.email, missingLabel);
  const displayPhone = displayValue(form.phone, missingLabel);
  const displayAltPhone = displayValue(form.alternate_phone, missingLabel);
  const streetAddress = [form.address_line1, form.address_line2].map((part) => part.trim()).filter(Boolean).join(', ');
  const cityLine = [form.city, form.state, form.postal_code].map((part) => part.trim()).filter(Boolean).join(', ');
  const displayAddress = displayValue([streetAddress, cityLine, form.country.trim()].filter(Boolean).join(' · '), missingLabel);

  return (
    <form
      onSubmit={handleSubmit}
      className="account-profile-form border p-6 md:p-10 mb-6"
      style={{ borderColor: BORDER, background: 'var(--color-surface-container-lowest)' }}
    >
      <div className="flex flex-col gap-1 mb-5">
        <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD, fontFamily: 'var(--font-label)' }}>
          {headingLabel ?? (isEs ? 'Resumen de cuenta' : 'Account Overview')}
        </h2>
        <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
          {headingCopy ?? (isEs
            ? 'Resumen rápido de tu información de cuenta.'
            : 'Quick summary of your account information.')}
        </p>
      </div>

      {!isEditing && (
        <>
          <div className="account-profile-preview">
            {[
              ['person', isEs ? 'Nombre' : 'Name', displayName, ''],
              ['mail', isEs ? 'Correo' : 'Email', displayEmail, ''],
              ['call', isEs ? 'Teléfono' : 'Phone', displayPhone, ''],
              ['phone_in_talk', isEs ? 'Teléfono alternativo' : 'Alternate Phone', displayAltPhone, ''],
              ['location_on', isEs ? 'Dirección' : 'Address', displayAddress, 'sm:col-span-2'],
              ['notifications', isEs ? 'Actualizaciones' : 'Updates', form.marketing_subscribed ? (isEs ? 'Recibiendo actualizaciones' : 'Receiving updates') : (isEs ? 'No recibe actualizaciones' : 'Opted out'), 'sm:col-span-2'],
            ].map(([icon, label, value, className]) => (
              <div key={label} className={className}>
                <AppIcon name={icon} className="account-profile-preview-icon" aria-hidden="true" />
                <div className="account-profile-preview-copy">
                  <span className="account-profile-preview-label">{label}</span>
                  <strong className="account-profile-preview-value">{value}</strong>
                </div>
              </div>
            ))}
          </div>

          {message && <p className="mt-4 text-sm font-bold" style={{ color: GOLD }}>{message}</p>}
          {error && <p className="mt-4 text-sm" style={{ color: 'var(--color-error)' }}>{error}</p>}

          <button
            type="button"
            className="gold-button mt-5"
            onClick={() => {
              setMessage(null);
              setError(null);
              setIsEditing(true);
            }}
          >
            {isEs ? 'Editar perfil' : 'Edit Profile'}
          </button>
        </>
      )}

      {isEditing && (
        <>

      <div className="grid sm:grid-cols-2 gap-5">
        <label>
          <span className="form-label">{isEs ? 'Nombre' : 'First Name'}</span>
          <input className={inputStyle} autoComplete="given-name" value={form.first_name} onChange={(e) => updateField('first_name', e.target.value)} />
        </label>
        <label>
          <span className="form-label">{isEs ? 'Apellido' : 'Last Name'}</span>
          <input className={inputStyle} autoComplete="family-name" value={form.last_name} onChange={(e) => updateField('last_name', e.target.value)} />
        </label>
        <label>
          <span className="form-label">{isEs ? 'Correo de contacto' : 'Contact Email'}</span>
          <input
            className={inputStyle}
            type="email"
            autoComplete="email"
            value={form.email}
            readOnly
            aria-readonly="true"
            style={{ opacity: 0.7, cursor: 'not-allowed' }}
          />
          <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            {isEs
              ? 'Vinculado a tu cuenta. Para cambiarlo, actualiza el correo de tu cuenta.'
              : 'Tied to your account. To change it, update your account email.'}
          </span>
        </label>
        <label>
          <span className="form-label">{isEs ? 'Teléfono' : 'Phone'}</span>
          <input className={inputStyle} type="tel" autoComplete="tel" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
        </label>
        <label>
          <span className="form-label">{isEs ? 'Teléfono alternativo' : 'Alternate Phone'}</span>
          <input className={inputStyle} type="tel" autoComplete="tel" value={form.alternate_phone} onChange={(e) => updateField('alternate_phone', e.target.value)} />
        </label>
      </div>

      <div className="mt-6 mb-3">
        <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD, fontFamily: 'var(--font-label)' }}>
          {isEs ? 'Dirección' : 'Address'}
        </h3>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <label className="sm:col-span-2">
          <span className="form-label">{isEs ? 'Dirección línea 1' : 'Address Line 1'}</span>
          <AutofilledBox on={!!addressPick && form.address_line1 === addressPick.line1}>
            <AddressAutocompleteInput
              id="profile-address1"
              className={inputStyle}
              autoComplete="address-line1"
              isEs={isEs}
              value={form.address_line1}
              onChange={(line1) => updateField('address_line1', line1)}
              onPick={(a) => {
                setAddressPick(a);
                setForm((c) => ({
                  ...c,
                  address_line1: a.line1,
                  address_line2: a.line2 || c.address_line2,
                  city: a.city || c.city,
                  state: a.state || c.state,
                  postal_code: a.zip || c.postal_code,
                  country: 'United States',
                }));
              }}
              focusAfterPickId="profile-address2"
            />
          </AutofilledBox>
        </label>
        <label className="sm:col-span-2">
          <span className="form-label">{isEs ? 'Dirección línea 2' : 'Address Line 2'}</span>
          <input id="profile-address2" className={inputStyle} autoComplete="address-line2" value={form.address_line2} onChange={(e) => updateField('address_line2', e.target.value)} />
        </label>
        <label>
          <span className="form-label">{isEs ? 'Ciudad' : 'City'}</span>
          <AutofilledBox on={!!addressPick?.city && form.city === addressPick.city}>
            <input className={inputStyle} autoComplete="address-level2" value={form.city} onChange={(e) => updateField('city', e.target.value)} />
          </AutofilledBox>
        </label>
        <label>
          <span className="form-label">{isEs ? 'Estado' : 'State'}</span>
          <AutofilledBox on={!!addressPick?.state && form.state === addressPick.state}>
            <input className={inputStyle} autoComplete="address-level1" value={form.state} onChange={(e) => updateField('state', e.target.value)} />
          </AutofilledBox>
        </label>
        <label>
          <span className="form-label">{isEs ? 'Código postal' : 'ZIP / Postal Code'}</span>
          <AutofilledBox on={!!addressPick?.zip && form.postal_code === addressPick.zip}>
            <input className={inputStyle} autoComplete="postal-code" value={form.postal_code} onChange={(e) => updateField('postal_code', e.target.value)} />
          </AutofilledBox>
        </label>
        <label>
          <span className="form-label">{isEs ? 'País' : 'Country'}</span>
          <input className={inputStyle} autoComplete="country-name" value={form.country} onChange={(e) => updateField('country', e.target.value)} />
        </label>
      </div>
      <div className="mt-3"><AutofilledNote isEs={isEs} show={!!addressPick && form.address_line1 === addressPick.line1 && form.city === addressPick.city} /></div>

      <label className="mt-5 flex items-center gap-2 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
        <input
          type="checkbox"
          checked={form.marketing_subscribed}
          onChange={(e) => updateField('marketing_subscribed', e.target.checked)}
          style={{ accentColor: GOLD }}
        />
        {isEs ? 'Enviarme actualizaciones ocasionales y novedades.' : 'Send me occasional updates and new arrivals.'}
      </label>

      {message && <p className="mt-4 text-sm font-bold" style={{ color: GOLD }}>{message}</p>}
      {error && <p className="mt-4 text-sm" style={{ color: 'var(--color-error)' }}>{error}</p>}

      <button type="submit" disabled={saving} className="gold-button mt-5 disabled:opacity-50">
        {saving ? (isEs ? 'Guardando...' : 'Saving...') : (isEs ? 'Guardar perfil' : 'Save Profile')}
      </button>
        </>
      )}
    </form>
  );
}
