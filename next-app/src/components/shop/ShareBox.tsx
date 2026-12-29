'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AppIcon } from '@/components/AppIcon';
import { copyTextToClipboard } from '@/lib/clipboard';
import { qrPath } from '@/lib/qr-path';
import { shareHref } from '@/lib/share-links';

export type ShareBoxProps = { url: string; title: string; photo?: string; isEs: boolean; onClose: () => void };

const WORDS = {
  en: {
    title: 'Share this piece', copy: 'Copy link', copied: 'Link copied', failed: 'Could not copy', close: 'Close', email: 'Email', newTab: 'opens in a new tab',
    scan: 'Scan to open it on your phone', how: 'Then text it, or share it to Instagram or any app you use.',
  },
  es: {
    title: 'Compartir esta pieza', copy: 'Copiar enlace', copied: 'Enlace copiado', failed: 'No se copió', close: 'Cerrar', email: 'Correo', newTab: 'se abre en una pestaña nueva',
    scan: 'Escanee para abrirla en su teléfono', how: 'Luego envíela por texto o compártala en Instagram o en la aplicación que use.',
  },
} as const;

// Official colour logos from each brand's own page. ⛔ Never recolour or redraw.
const NETWORKS = [
  { target: 'facebook', name: 'Facebook', logo: '/assets/images/social/facebook.webp' },
  { target: 'pinterest', name: 'Pinterest', logo: '/assets/images/social/pinterest.webp' },
  { target: 'whatsapp', name: 'WhatsApp', logo: '/assets/images/social/whatsapp.webp' },
] as const;

/**
 * The box the Share button opens on a computer. It wears the contact box's look
 * (`.contact-box`, `.share-box` in globals.css). Drawn on <body>, so a dark
 * product page's lightened colours never reach it.
 */
export default function ShareBox({ url, title, photo, isEs, onClose }: ShareBoxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copy, setCopy] = useState<'copied' | 'failed' | null>(null);
  const t = WORDS[isEs ? 'es' : 'en'];
  const qr = qrPath(url);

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

  async function copyLink() {
    if (await copyTextToClipboard(url)) {
      setCopy('copied');
      return;
    }
    setCopy('failed');
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      className="contact-box share-box"
      aria-labelledby="share-box-title"
      onClose={onClose}
      // A click on the dark area around the box lands on the dialog itself.
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <div className="contact-box-body">
        <button type="button" className="contact-box-close" aria-label={t.close} onClick={close}>×</button>
        <h2 id="share-box-title" className="contact-box-title">{t.title}</h2>
        <div className="share-box-piece">
          {photo && <Image src={photo} alt="" width={84} height={84} sizes="84px" />}
          <p>{title}</p>
        </div>
        <div className="share-box-link">
          <span className="share-box-url">{url.replace(/^https:\/\//, '')}</span>
          <button type="button" className="gold-button" onClick={() => void copyLink()}>
            <span aria-live="polite">{copy === 'copied' ? `✓ ${t.copied}` : copy === 'failed' ? t.failed : t.copy}</span>
          </button>
        </div>
        <div className="share-box-ways">
          <a href={shareHref('email', { url, title })} className="lift-tile">
            <AppIcon name="mail" aria-hidden="true" style={{ fontSize: '32px', lineHeight: 1, color: 'var(--color-primary)' }} />
            {t.email}
          </a>
          {NETWORKS.map(({ target, name, logo }) => (
            <a key={target} href={shareHref(target, { url, title, photo })} target="_blank" rel="noopener noreferrer" className="lift-tile" aria-label={`${name} (${t.newTab})`}>
              <Image src={logo} alt="" width={32} height={32} />
              {name}
            </a>
          ))}
        </div>
        <div className="contact-box-scan">
          <svg viewBox={`0 0 ${qr.box} ${qr.box}`} role="img" aria-label={t.scan} shapeRendering="crispEdges">
            <rect width={qr.box} height={qr.box} fill="#fff" />
            <path d={qr.d} fill="#1a1c1c" />
          </svg>
          <p><b>{t.scan}</b><br />{t.how}</p>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
