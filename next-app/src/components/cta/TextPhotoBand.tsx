import QRCode from 'qrcode';
import { AppIcon } from '@/components/AppIcon';
import { CONTACT_PHONE_DISPLAY, sellerTextBody, smsHref, smsQrPayload } from '@/lib/contact-links';

/**
 * "Have a photo? Text it anytime." — one slim band under the hero of every
 * seller lander (owner-approved mockup 1, 2026-12-12).
 *
 * Why: the Text buttons already open Messages with the seller line typed, but
 * nothing on the page INVITED a photo; sellers asked "can I just send you a
 * picture?" by phone. This says yes, in two lines, with the fastest route for
 * each device:
 *
 * - Phones (below `md`): a gold "Text a Photo" button → `sms:` to the owner's
 *   cell with the seller opening line, exactly like the bottom contact bar.
 * - Tablets and computers (`md` up): a computer cannot open a text, so the
 *   button gives way to a QR card. A phone camera reads `SMSTO:` and opens
 *   Messages to the same number with the same line. The number is printed
 *   beside it for people who would rather type it.
 *
 * - The QR is built here, at render time, from `contact-links.ts` — the same
 *   number source as every Call link, so it can never drift to another number
 *   (and never the toll-free text-deals number).
 * - ⛔ Wording rules: never "replies during store hours" (owner, 2026-12-12 —
 *   invite texts ANYTIME; reply speed "depends on the hour"); photos are a
 *   first look, never an offer, so no price promise here.
 * - Mounted in each lander's page file right after the hero `</section>`;
 *   `src/lib/__tests__/text-photo-band.test.ts` lists the pages.
 * - No `'use client'`: plain anchors, so the site-wide Ads tap listener counts
 *   the button (`ads-tracking-browser.ts`, `textTap`).
 */

const QUIET_ZONE = 2;

function qrPath(text: string): { d: string; box: number } {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const size = modules.size;
  let d = '';
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (modules.get(row, col)) d += `M${col + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
    }
  }
  return { d, box: size + QUIET_ZONE * 2 };
}

export default function TextPhotoBand({ isEs }: { isEs: boolean }) {
  const body = sellerTextBody(isEs);
  const qr = qrPath(smsQrPayload(body));

  return (
    <section className="text-photo-band" aria-labelledby="text-photo-heading">
      <div className="container mx-auto px-6 md:px-8 max-w-5xl">
        <div className="text-photo-inner">
          <span className="text-photo-icon" aria-hidden="true">
            <AppIcon name="photo_camera" className="text-[1.5rem]" />
          </span>
          <div className="text-photo-copy">
            <h2 id="text-photo-heading" className="text-photo-h">
              {isEs ? '¿Tiene una foto? Envíela por texto cuando quiera.' : 'Have a photo? Text it anytime.'}
            </h2>
            <p className="text-photo-p">
              {isEs ? 'Solemos responder rápido, según la hora.' : 'We usually reply quickly, depending on the hour.'}
            </p>
          </div>
          <div className="text-photo-actions">
            <a
              href={smsHref(body)}
              className="gold-button"
              style={{ gap: '0.5rem' }}
              aria-label={`${isEs ? 'Enviar una foto por texto al' : 'Text a photo to'} ${CONTACT_PHONE_DISPLAY}`}
            >
              <AppIcon name="sms" className="text-[1rem]" />
              {isEs ? 'Enviar una Foto' : 'Text a Photo'}
            </a>
            <span className="text-photo-num">{CONTACT_PHONE_DISPLAY}</span>
          </div>
          <div className="text-photo-qr">
            <svg
              viewBox={`0 0 ${qr.box} ${qr.box}`}
              role="img"
              aria-label={isEs ? `Código QR: enviar un texto al ${CONTACT_PHONE_DISPLAY}` : `QR code: text ${CONTACT_PHONE_DISPLAY}`}
              shapeRendering="crispEdges"
            >
              <rect width={qr.box} height={qr.box} fill="#fff" />
              <path d={qr.d} fill="#1a1c1c" />
            </svg>
            <p>
              <strong>{isEs ? '¿En una computadora?' : 'On a computer?'}</strong>
              {isEs ? 'Escanee con su teléfono, o envíe un texto al ' : 'Scan with your phone, or text '}
              <span className="whitespace-nowrap">{CONTACT_PHONE_DISPLAY}</span>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
