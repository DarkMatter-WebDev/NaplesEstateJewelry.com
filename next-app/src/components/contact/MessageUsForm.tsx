'use client';

import ClickOrTap from '@/components/ClickOrTap';
import { useRef, useState } from 'react';
import FormPrivacyNotice from '@/components/legal/FormPrivacyNotice';
import { LocationField, PreferredContactField } from '@/components/contact/InquiryPreferenceFields';
import { parsePreferredContact, preferredContactEmailErrorMessage, preferredContactNeedsEmail } from '@/lib/inquiry-fields';
import { isValidPhoneNumber, phoneErrorMessage } from '@/lib/phone';
import FormSuccessPanel, { scrollToFormStart } from '@/components/contact/FormSuccessPanel';
import LeadPhotoCount from '@/components/contact/LeadPhotoCount';
import { LeadSendError, leadSendErrorMessage } from '@/lib/lead-form-errors';
import { leadPhotoCapHint } from '@/lib/lead-photo-limits';
import { leadPhotosTooLargeMessage, shrinkFormPhotos } from '@/lib/lead-photo-prep';
import { phoneHoursLabel } from '@/lib/business-location';
import { AppIcon } from '@/components/AppIcon';
import { TEL_HREF, directionsHref } from '@/lib/contact-links';
import { appendAdClickFields, sendAdsConversion } from '@/lib/ads-tracking-browser';
import { FormGrid, PageContainer, Section } from '@/components/layout/ResponsiveLayout';
import AppointmentRequestField from '@/components/contact/AppointmentRequestField';
import type { StoreHoursSchedule } from '@/lib/business-location';
import type { PublicClosure } from '@/lib/store-closures';
import {
  appointmentInvalidMessage,
  formatAppointment,
  parseAppointmentRequest,
  type AppointmentRequest,
} from '@/lib/appointment-request';

interface Props {
  locale: string;
  /** Admin showroom hours — the appointment calendar's days and times. */
  storeHours: StoreHoursSchedule;
  /** Closures & special hours that may be shown today. */
  closures?: PublicClosure[];
}

export default function MessageUsForm({ locale, storeHours, closures }: Props) {
  const isEs = locale === 'es';
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [photoCount, setPhotoCount] = useState(0);
  // "Request an appointment" ticked: the message turns optional and the
  // success panel repeats the requested day and time.
  const [appointment, setAppointment] = useState(false);
  const [requested, setRequested] = useState<AppointmentRequest | null>(null);
  const formAnchorRef = useRef<HTMLDivElement>(null);

  // "Send another": the form is unmounted while the success panel shows, so it
  // comes back empty — only our own state needs clearing.
  function sendAnother() {
    setDone(false);
    setPhotoCount(0);
    setAppointment(false);
    setRequested(null);
    setErr('');
    setPhoneError('');
    setEmailError('');
    scrollToFormStart(formAnchorRef.current);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    // Shared rule — this form used to carry its own looser "10 to 15 digits"
    // copy, which accepted unreachable strings like 0000000000.
    const phoneVal = String(fd.get('phone') ?? '').trim();
    if (!isValidPhoneNumber(phoneVal)) {
      setPhoneError(phoneErrorMessage(isEs));
      return;
    }
    setPhoneError('');
    // "Email" chosen as the way to reach them, but no email given.
    if (preferredContactNeedsEmail(parsePreferredContact(fd.get('preferred_contact')), String(fd.get('email') ?? ''))) {
      setEmailError(preferredContactEmailErrorMessage(isEs));
      return;
    }
    setEmailError('');
    const appt = parseAppointmentRequest((field) => fd.get(field));
    if (appt === 'invalid') {
      setErr(appointmentInvalidMessage(isEs));
      return;
    }
    setSending(true);
    setErr('');
    try {
      // Camera originals would blow Netlify's 6 MB request cap after two
      // photos (see lead-photo-prep.ts) — shrink them to fit one request.
      const photos = await shrinkFormPhotos(fd);
      if (!photos.fits) {
        setErr(leadPhotosTooLargeMessage(isEs));
        return;
      }
      // The Google Ads click this visitor arrived with, if any.
      appendAdClickFields(fd);
      // Sent as multipart so optional photos ride along with the message.
      const res = await fetch('/api/contact-message', {
        method: 'POST',
        body: fd,
      });
      if (!res.ok) throw new LeadSendError(res.status);
      setRequested(appt);
      setDone(true);
      // ⛔ Only here: after the server accepted the message.
      sendAdsConversion('leadForm');
    } catch (error) {
      setErr(leadSendErrorMessage(error, isEs, isEs
        ? 'Error al enviar. Por favor inténtelo de nuevo o llámenos.'
        : 'Failed to send. Please try again or call us.'));
    } finally {
      setSending(false);
    }
  }

  return (
    <Section
      id="message-us"
      className="scroll-mt-28 border-b"
      style={{ background: 'var(--color-surface-container-lowest, #fff)', borderColor: 'var(--color-outline-variant)' }}
      aria-labelledby="message-us-heading"
    >
      <PageContainer max="narrow">
        <div className="text-center">
          <span
            className="text-xs font-bold uppercase tracking-[0.4em]"
            style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}
          >
            {isEs ? 'Mensaje Directo' : 'Direct Message'}
          </span>
          <h1
            id="message-us-heading"
            className="responsive-title-lg font-bold mt-4 mb-3 tracking-tight"
            style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
          >
            {isEs ? 'Envíenos un Mensaje Directamente' : 'Message Us Directly'}
          </h1>
          <p className="responsive-copy max-w-xl mx-auto mb-4" style={{ color: 'var(--color-on-surface-variant)' }}>
            {isEs
              ? 'Envíenos un mensaje y adjunte fotos si lo desea — nos dan un primer vistazo. Le responderemos lo antes posible.'
              : 'Send us a note and attach photos if you like — they give us a first look. We\'ll get back to you as soon as we can.'}
          </p>
          {/* Call + Get Directions, side by side (they stack on a phone) —
              owner-approved mockup A, 2026-11-26. Before this, the only
              directions button on /contact sat far down in Visit Us, and on a
              desktop the site had no quick directions link at all. Same
              Google Maps link as every directions button, so the site-wide
              Ads listener counts it with no extra wiring. Call stays first. */}
          <div className="mb-8 flex flex-col items-center gap-2">
            <div className="flex flex-wrap justify-center gap-3">
              <a href={TEL_HREF} className="outline-button">
                <AppIcon name="call" className="text-[1rem]" />
                {isEs ? 'Llamar (239) 404-8505' : 'Call (239) 404-8505'}
              </a>
              <a href={directionsHref()} target="_blank" rel="noopener noreferrer" className="outline-button">
                <AppIcon name="location_on" className="text-[1rem]" />
                {isEs ? 'Cómo Llegar' : 'Get Directions'}
              </a>
            </div>
            <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>{phoneHoursLabel(isEs)}</p>
          </div>
        </div>

        {/* Anchor for "Send another": present in both states, clear of the header. */}
        <div ref={formAnchorRef} className="scroll-mt-28" />
        {done ? (
          <div
            className="rounded-2xl border px-6 py-12 shadow-[0_18px_54px_rgba(38,28,6,0.07)] md:px-8 md:py-16"
            style={{ background: 'rgba(255,255,255,0.86)', borderColor: 'rgba(115, 92, 0, 0.14)' }}
          >
            <FormSuccessPanel
              isEs={isEs}
              kind={requested ? 'appointment' : 'message'}
              body={requested
                ? (isEs
                  ? `Gracias. Pidió una cita para el ${formatAppointment(requested, true)}. Le llamaremos o enviaremos un texto para confirmarla.`
                  : `Thanks — you asked for ${formatAppointment(requested, false)}. We’ll call or text to confirm.`)
                : (isEs
                  ? 'Gracias por escribirnos. Nos comunicaremos con usted pronto.'
                  : 'Thanks for reaching out. We\'ll be in touch soon.')}
              onSendAnother={sendAnother}
            />
          </div>
        ) : (
          <form
            name="message-us"
            onSubmit={handleSubmit}
            encType="multipart/form-data"
            className="grid gap-4 rounded-2xl border p-5 shadow-[0_18px_54px_rgba(38,28,6,0.07)] md:p-8"
            style={{ background: 'rgba(255,255,255,0.86)', borderColor: 'rgba(115, 92, 0, 0.14)' }}
          >
            <p className="sr-only" aria-hidden="true">
              <label>
                Do not fill this out if you are human:{' '}
                <input name="bot-field" tabIndex={-1} autoComplete="off" />
              </label>
            </p>

            <FormGrid>
              <div className="grid gap-1">
                <label htmlFor="message-name" className="form-label">
                  {isEs ? 'Su nombre' : 'Your name'}
                </label>
                <input
                  id="message-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  className="form-field"
                />
              </div>
              <div className="grid gap-1">
                <label htmlFor="message-email" className="form-label">
                  {isEs ? 'Correo electrónico' : 'Email'}
                </label>
                <input
                  id="message-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={emailError !== ''}
                  className="form-field"
                  onChange={() => emailError && setEmailError('')}
                />
                {emailError && (
                  <p className="text-sm" style={{ color: 'var(--color-error, #b91c1c)' }}>{emailError}</p>
                )}
              </div>
            </FormGrid>

            <div className="grid gap-1">
              <label htmlFor="message-phone" className="form-label">
                {isEs ? 'Número de teléfono' : 'Phone number'} *
              </label>
              <input
                id="message-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                placeholder="(239) 555-0123"
                autoComplete="tel"
                required
                aria-invalid={phoneError !== ''}
                className="form-field"
                onChange={() => phoneError && setPhoneError('')}
              />
              {phoneError && (
                <p className="text-sm" style={{ color: 'var(--color-error, #b91c1c)' }}>{phoneError}</p>
              )}
            </div>

            {/* Location + preferred contact (2026-09-08, owner-approved mockup option A) */}
            <LocationField locale={locale} idPrefix="message" />
            <PreferredContactField locale={locale} idPrefix="message" />

            {/* Appointment request (2026-10-29, owner-approved mockup) */}
            <AppointmentRequestField
              locale={locale}
              schedule={storeHours}
              closures={closures}
              idPrefix="message"
              checked={appointment}
              onCheckedChange={setAppointment}
            />

            <div className="grid gap-1">
              <label htmlFor="message-body" className="form-label">
                {isEs ? 'Su mensaje' : 'Your message'}
                {appointment ? (
                  <span className="normal-case tracking-normal font-medium" style={{ color: 'var(--color-on-surface-variant)' }}>
                    {isEs ? ' (opcional con una cita)' : ' (optional with an appointment)'}
                  </span>
                ) : ' *'}
              </label>
              <textarea
                id="message-body"
                name="message"
                required={!appointment}
                placeholder={
                  appointment
                    ? (isEs ? '¿Qué le gustaría traer? (opcional)' : 'What would you like to bring in? (optional)')
                    : isEs
                      ? 'Escriba su mensaje aquí. Cuéntenos en qué podemos ayudarle.'
                      : 'Write your message here. Tell us how we can help.'
                }
                className="form-field"
                style={{ minHeight: '13rem', resize: 'vertical' }}
              />
            </div>

            {/* Optional photos */}
            <div className="grid gap-1">
              <label className="form-label" htmlFor="message-photos">
                {isEs
                  ? 'Adjuntar fotos (opcional — la mayoría de las piezas aún deben verse en persona)'
                  : 'Attach photos (optional — most pieces still need to be seen in person)'}
              </label>
              <label
                htmlFor="message-photos"
                className="flex flex-col items-center justify-center rounded-2xl text-center cursor-pointer transition-colors"
                style={{
                  minHeight: '7rem',
                  border: '1.5px dashed rgba(115, 92, 0, 0.22)',
                  background: '#fffdf8',
                  color: 'var(--color-on-surface-variant)',
                  padding: '1.25rem',
                }}
              >
                <input
                  id="message-photos"
                  type="file"
                  name="photos"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => setPhotoCount(e.target.files?.length ?? 0)}
                />
                <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
                  <ClickOrTap click={isEs ? 'Haga clic para añadir fotos' : 'Click to add photos'} tap={isEs ? 'Toca para añadir fotos' : 'Tap to add photos'} />
                </span>
                <span className="text-xs mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
                  {isEs ? 'Opcional — adjunte imágenes de su artículo' : 'Optional — attach images of your item'}
                  {' — '}{leadPhotoCapHint(isEs)}
                </span>
                <LeadPhotoCount isEs={isEs} selected={photoCount} color="var(--color-primary)" />
              </label>
            </div>

            <FormPrivacyNotice locale={locale} />

            {err && (
              <p className="text-sm" style={{ color: 'var(--color-error, #b91c1c)' }}>{err}</p>
            )}

            <div className="responsive-actions pt-1">
              <button type="submit" className="gold-button" disabled={sending}>
                {sending
                  ? (isEs ? 'Enviando…' : 'Sending…')
                  : appointment
                    ? (isEs ? 'Enviar solicitud' : 'Send request')
                    : (isEs ? 'Enviar mensaje' : 'Send message')}
              </button>
              <a href="tel:2394048505" className="outline-button">
                {isEs ? 'O llámenos' : 'Or call us'}
              </a>
            </div>
          </form>
        )}
      </PageContainer>
    </Section>
  );
}
