'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { copyTextToClipboard } from '@/lib/clipboard';
import { CONTACT_DIRECT_ATTR, contactQrPayload, emailFromHref, type ContactKind } from '@/lib/contact-box';
import { CONTACT_PHONE_DISPLAY } from '@/lib/contact-links';
import { qrPath } from '@/lib/qr-path';

export type ContactBoxProps = { kind: ContactKind; href: string; isEs: boolean; hours: string; onClose: () => void };

const WORDS = {
  en: {
    copyNumber: 'Copy number', copyAddress: 'Copy address', copied: 'Copied', failed: 'Could not copy', message: 'Send a message', close: 'Close',
    call: { title: 'Call us', scan: 'Scan to call from your phone', how: 'Point your phone’s camera at the code, then tap the number.', ask: 'Calls set up on this computer?', direct: 'Call from here' },
    text: { title: 'Text us', line: 'We usually reply quickly, depending on the hour.', scan: 'Scan to text from your phone', how: 'Your phone opens a new text to us, ready to send.', ask: 'Texts set up on this computer?', direct: 'Text from here' },
    email: { title: 'Email us', line: 'Use whichever is easiest.', ask: 'Email set up on this computer?', direct: 'Open my email app' },
  },
  es: {
    copyNumber: 'Copiar número', copyAddress: 'Copiar correo', copied: 'Copiado', failed: 'No se copió', message: 'Enviar mensaje', close: 'Cerrar',
    call: { title: 'Llámenos', scan: 'Escanee para llamar desde su teléfono', how: 'Apunte la cámara del teléfono al código y toque el número.', ask: '¿Este equipo hace llamadas?', direct: 'Llamar desde aquí' },
    text: { title: 'Envíenos un texto', line: 'Solemos responder rápido, según la hora.', scan: 'Escanee para escribir desde su teléfono', how: 'Su teléfono abre un mensaje nuevo, listo para enviar.', ask: '¿Este equipo envía textos?', direct: 'Escribir desde aquí' },
    email: { title: 'Escríbanos', line: 'Use la opción que prefiera.', ask: '¿Usa correo en este equipo?', direct: 'Abrir mi correo' },
  },
} as const;

/** The box a call, text or email link opens on a computer. Styles: `.contact-box` in globals.css. */
export default function ContactBox({ kind, href, isEs, hours, onClose }: ContactBoxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copy, setCopy] = useState<'copied' | 'failed' | null>(null);
  const t = WORDS[isEs ? 'es' : 'en'];
  const words = t[kind];
  const value = kind === 'email' ? emailFromHref(href) : CONTACT_PHONE_DISPLAY;
  const qr = kind === 'email' ? null : qrPath(contactQrPayload(kind, href, isEs));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  useEffect(() => {
    if (!copy) return;
    const timer = window.setTimeout(() => setCopy(null), 3000);
    return () => window.clearTimeout(timer);
  }, [copy]);

  const close = () => dialogRef.current?.close();
  return (
    <dialog
      ref={dialogRef}
      className="contact-box"
      aria-labelledby="contact-box-title"
      onClose={onClose}
      // A click on the dark area around the box lands on the dialog itself.
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <div className="contact-box-body">
        <button type="button" className="contact-box-close" aria-label={t.close} onClick={close}>×</button>
        <h2 id="contact-box-title" className="contact-box-title">{words.title}</h2>
        <p className={`contact-box-value${kind === 'email' ? ' contact-box-email' : ''}`}>{value}</p>
        <p className="contact-box-line">{'line' in words ? words.line : hours}</p>
        {qr && 'scan' in words && (
          <div className="contact-box-scan">
            <svg viewBox={`0 0 ${qr.box} ${qr.box}`} role="img" aria-label={words.scan} shapeRendering="crispEdges">
              <rect width={qr.box} height={qr.box} fill="#fff" />
              <path d={qr.d} fill="#1a1c1c" />
            </svg>
            <p><b>{words.scan}</b><br />{words.how}</p>
          </div>
        )}
        <div className="contact-box-buttons">
          <button type="button" className="gold-button" onClick={() => void copyTextToClipboard(value).then((ok) => setCopy(ok ? 'copied' : 'failed'))}>
            <span aria-live="polite">{copy ? t[copy] : kind === 'email' ? t.copyAddress : t.copyNumber}</span>
          </button>
          <Link href={`${isEs ? '/es' : ''}/contact#message-us`} prefetch={false} className="outline-button" onClick={close}>{t.message}</Link>
        </div>
        <p className="contact-box-direct">{words.ask} <a href={href} {...{ [CONTACT_DIRECT_ATTR]: '' }}>{words.direct}</a></p>
      </div>
    </dialog>
  );
}
