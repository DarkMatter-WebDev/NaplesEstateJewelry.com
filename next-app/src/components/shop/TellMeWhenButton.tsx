'use client';

import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';

type Scope = 'close' | 'any';

/**
 * "Tell me when one like this comes in" on a SOLD piece (owner, mockup 1,
 * 2026-12-25). The labels come from `lib/piece-requests.ts` on the server; the
 * server also works out what is wanted from the piece itself when it saves.
 * Not the newsletter and not text deals: a cell number is only for a call.
 */
export default function TellMeWhenButton(props: TellMeWhenProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const isEs = props.locale === 'es';
  return (
    <div className="mt-3">
      <button type="button" className="gold-button w-full" onClick={() => setOpen(true)}>
        {isEs ? 'Avíseme cuando llegue algo así' : 'Tell me when one like this comes in'}
      </button>
      <p className="mt-1.5 text-center text-xs text-balance" style={{ color: 'var(--color-on-surface-variant)' }}>
        {isEs
          ? 'Un correo solo cuando llegue una pieza así. Sin boletines.'
          : 'An email only when a match comes in. No newsletter.'}
      </p>
      {open && <TellMeWhenWindow {...props} onClose={close} />}
    </div>
  );
}

interface TellMeWhenProps {
  productId: string;
  title: string;
  image: string | null;
  /** "Gold Cuban link bracelets"; null when nothing sets the piece apart, and then there is no choice to make. */
  closeLabel: string | null;
  anyLabel: string;
  /** "a gold Cuban link bracelet", for the thank-you line. */
  closePhrase: string | null;
  anyPhrase: string;
  locale: string;
}

function TellMeWhenWindow({
  productId, title, image, closeLabel, anyLabel, closePhrase, anyPhrase, locale, onClose,
}: TellMeWhenProps & { onClose: () => void }) {
  const isEs = locale === 'es';
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [scope, setScope] = useState<Scope>(closeLabel ? 'close' : 'any');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'done'>('idle');
  const [error, setError] = useState('');

  // Escape closes, the page behind stays put, and focus goes back to the button.
  useEffect(() => {
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    panelRef.current?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = overflow;
      before?.focus({ preventScroll: true });
    };
  }, [onClose]);

  useEffect(() => { if (status === 'done') panelRef.current?.focus(); }, [status]);

  const trapTab = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !panelRef.current) return;
    const stops = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([tabindex="-1"])');
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'saving') return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(isEs ? 'Ingrese un correo electrónico válido.' : 'Please enter a valid email address.');
      return;
    }
    setError('');
    setStatus('saving');
    const failed = isEs
      ? 'No se pudo guardar. Llame al (239) 404-8505 y lo anotaremos.'
      : 'That did not save. Please call (239) 404-8505 and we will write it down.';
    try {
      const res = await fetch('/api/piece-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, scope, email, name, phone, locale, 'bot-field': trap }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setError(data?.error ?? failed);
        setStatus('idle');
        return;
      }
      setStatus('done');
    } catch {
      setError(failed);
      setStatus('idle');
    }
  }

  const label = 'mb-1.5 block text-[0.6875rem] font-bold uppercase tracking-[0.14em]';
  const labelStyle = { color: 'var(--color-primary)', fontFamily: 'var(--font-label)' } as const;
  const optional = <span className="font-medium normal-case tracking-normal" style={{ color: 'var(--color-on-surface-variant)' }}>{isEs ? 'opcional' : 'optional'}</span>;
  const heading = { fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' } as const;
  const phrase = scope === 'close' && closePhrase ? closePhrase : anyPhrase;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex overflow-y-auto p-4"
      style={{ background: 'rgba(24,19,9,0.55)' }}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={trapTab}
        onClick={(event) => event.stopPropagation()}
        className="relative m-auto w-full max-w-[480px] rounded-[1.25rem] px-[18px] pb-5 pt-[22px] outline-none sm:px-[30px] sm:pb-[26px] sm:pt-7"
        style={{ background: '#fffdf8', boxShadow: '0 30px 80px rgba(0,0,0,0.35)', color: 'var(--color-on-surface)' }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={isEs ? 'Cerrar' : 'Close'}
          className="lift-tile absolute right-3.5 top-3.5 grid h-11 w-11 place-items-center rounded-full border text-xl leading-none"
          style={{ borderColor: '#e0d6bb', color: 'var(--color-primary)', background: '#fffdf8' }}
        >
          <span aria-hidden="true">×</span>
        </button>

        {status === 'done' ? (
          <div className="px-1.5 pb-1 pt-3.5 text-center" role="status">
            <div className="mx-auto mb-3.5 grid h-[58px] w-[58px] place-items-center rounded-full text-[1.75rem]" style={{ background: '#e2f1e9', color: '#12633f' }} aria-hidden="true">✓</div>
            <h2 id={titleId} className="mb-2 text-[1.625rem] font-bold leading-tight" style={heading}>
              {isEs ? 'Ya está en la lista' : 'You’re on the list'}
            </h2>
            <p className="mx-auto mb-[18px] max-w-[34ch] text-[0.9375rem] leading-normal text-balance [overflow-wrap:anywhere]" style={{ color: 'var(--color-on-surface-variant)' }}>
              {isEs ? `Le escribiremos a ${email.trim()} cuando llegue ${phrase}.` : `We’ll email ${email.trim()} when ${phrase} comes in.`}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <a href="tel:2394048505" className="outline-button">{isEs ? 'Llámenos' : 'Call us'}</a>
              <Link href={isEs ? '/es/shop' : '/shop'} className="gold-button">{isEs ? 'Ver tienda' : 'See the shop'}</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 id={titleId} className="mb-3 mr-12 text-2xl font-bold leading-tight text-balance" style={heading}>
              {isEs ? 'Avíseme cuando llegue algo así' : 'Tell me when one like this comes in'}
            </h2>
            <div className="mb-4 flex items-center gap-3 rounded-xl p-2.5" style={{ background: '#f6f1e2' }}>
              {/* The photo already on the page behind; no second size to fetch. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {image && <img src={image} alt="" className="h-[58px] w-[58px] flex-none rounded-lg bg-white object-contain" />}
              <span className="text-[0.84rem] leading-snug text-pretty">
                <strong className="block" style={{ color: 'var(--color-primary)' }}>{isEs ? 'Como esta' : 'Like this one'}</strong>
                {title}
              </span>
            </div>

            {closeLabel ? (
              <fieldset className="mb-4">
                <legend className={label} style={labelStyle}>{isEs ? '¿Qué tan parecida?' : 'How close a match?'}</legend>
                <div className="grid grid-cols-2 gap-2">
                  {([['close', closeLabel], ['any', anyLabel]] as const).map(([value, text]) => (
                    <label
                      key={value}
                      className="lift-tile grid cursor-pointer place-items-center rounded-xl border-2 px-2 py-2.5 text-center text-sm font-bold leading-snug text-balance has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
                      style={scope === value
                        ? { borderColor: '#b8860b', background: '#fff6d8', color: 'var(--color-primary)' }
                        : { borderColor: '#d8cfb4', background: '#fff' }}
                    >
                      <input type="radio" name="tell-me-scope" value={value} checked={scope === value} onChange={() => setScope(value)} className="sr-only" />
                      {text}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : (
              <p className="mb-4 text-sm">
                <span className={label} style={labelStyle}>{isEs ? 'Le avisaremos de' : 'We’ll watch for'}</span>
                <strong>{anyLabel}</strong>
              </p>
            )}

            <div className="mb-4 grid gap-3">
              <label className="block">
                <span className={label} style={labelStyle}>{isEs ? 'Correo electrónico' : 'Email'}</span>
                <input type="email" inputMode="email" autoComplete="email" required maxLength={320} className="form-field w-full" placeholder={isEs ? 'nombre@ejemplo.com' : 'name@example.com'} value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block min-w-0">
                  <span className={label} style={labelStyle}>{isEs ? 'Nombre' : 'First name'} {optional}</span>
                  <input autoComplete="given-name" maxLength={200} className="form-field w-full" value={name} onChange={(event) => setName(event.target.value)} />
                </label>
                <label className="block min-w-0">
                  <span className={label} style={labelStyle}>{isEs ? 'Celular' : 'Cell'} {optional}</span>
                  <input type="tel" inputMode="tel" autoComplete="tel" maxLength={60} className="form-field w-full" value={phone} onChange={(event) => setPhone(event.target.value)} />
                </label>
              </div>
              <input name="bot-field" value={trap} onChange={(event) => setTrap(event.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            </div>

            {error && <p role="alert" className="mb-3 text-center text-sm font-semibold text-balance" style={{ color: 'var(--color-error)' }}>{error}</p>}
            <button type="submit" disabled={status === 'saving'} className="gold-button w-full disabled:opacity-60">
              {status === 'saving' ? (isEs ? 'Guardando…' : 'Saving…') : isEs ? 'Avíseme' : 'Tell me'}
            </button>
            <p className="mt-2.5 text-center text-xs leading-normal text-balance" style={{ color: 'var(--color-on-surface-variant)' }}>
              {isEs ? 'Solo correos sobre piezas parecidas. Puede cancelar cuando quiera.' : 'Only emails about matching pieces. Stop any time.'}{' '}
              <Link href={isEs ? '/es/privacy' : '/privacy'} className="whitespace-nowrap underline underline-offset-2">{isEs ? 'Privacidad' : 'Privacy'}</Link>
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
