import { escapeHtml } from '@/lib/marketing-email-html';
import { addressOneLine } from '@/lib/business-location';
import { BUSINESS_PHONE, SITE_DOMAIN_LABEL, getSiteUrl, pinPhoneToOneLine } from '@/lib/order-email-branding';
import {
  ARRIVAL_REMINDER, arrivalHeading, wantPhrase,
  type PieceLanguage, type PieceRequestProduct, type PieceWant,
} from '@/lib/piece-requests';

/** "You asked us to watch for this / A gold bracelet just came in" (owner's wording, 2026-12-25). */
export function buildPieceArrivalEmail(input: {
  language: PieceLanguage;
  product: PieceRequestProduct;
  title: string;
  image: string | null;
  price: string;
  productUrl: string;
  stopUrl: string;
  want: PieceWant;
  askedAt: string;
}): { subject: string; html: string; text: string } {
  const es = input.language === 'es';
  const reminder = ARRIVAL_REMINDER[input.language];
  const heading = arrivalHeading(input.product, input.language);
  const asked = new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', {
    timeZone: 'America/New_York', month: es ? 'long' : 'short', day: 'numeric',
  }).format(new Date(input.askedAt));
  const phrase = wantPhrase(input.want, input.language);
  const why = es
    ? `El ${asked} nos pidió avisarle cuando llegara ${phrase}.`
    : `You asked us on ${asked} to tell you when ${phrase} comes in.`;
  const stop = es ? 'No recibir más estos correos' : 'Stop these emails';
  const see = es ? 'Ver esta pieza' : 'See this piece';
  const questions = es ? `¿Preguntas? Llame al ${BUSINESS_PHONE}` : `Questions? Call ${BUSINESS_PHONE}`;
  const e = escapeHtml;

  const html = `
    <div style="margin:0;padding:0;background:#f8f6ef;" lang="${input.language}">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8f6ef;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1d1a14;">
        <tr><td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #d5c697;">
            <tr><td align="center" style="padding:26px 24px 24px;text-align:center;">
              <p style="margin:0;font-size:15px;line-height:1.5;color:#735c00;font-weight:700;">${e(reminder)}</p>
              <h1 style="margin:6px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;color:#1d1a14;">${e(heading)}</h1>
              ${input.image ? `<a href="${e(input.productUrl)}"><img src="${e(input.image)}" alt="${e(input.title)}" width="300" style="display:block;width:300px;max-width:100%;height:auto;margin:18px auto;border:0;"></a>` : '<div style="height:18px;"></div>'}
              <p style="margin:0 auto;max-width:360px;font-size:16px;line-height:1.4;font-weight:700;">${e(input.title)}</p>
              <p style="margin:6px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#735c00;font-weight:700;">${e(input.price)}</p>
              <p style="margin:16px 0 0;"><a href="${e(input.productUrl)}" style="display:inline-block;background:#735c00;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;padding:12px 26px;border-radius:999px;">${e(see)}</a></p>
              <p style="margin:18px 0 0;font-size:14px;color:#1d1a14;">${pinPhoneToOneLine(e(questions))}</p>
              <div style="margin:20px 0 0;padding-top:14px;border-top:1px solid #eadfbd;font-size:12px;line-height:1.6;color:#746b5b;">
                <div>${e(why)}</div>
                <div><a href="${e(input.stopUrl)}" style="color:#735c00;text-decoration:underline;">${e(stop)}</a></div>
                <div style="margin-top:10px;"><a href="${e(getSiteUrl())}" style="color:#735c00;font-weight:600;text-decoration:underline;">${e(SITE_DOMAIN_LABEL)}</a></div>
                <div style="white-space:nowrap;">${e(addressOneLine())}</div>
              </div>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </div>`;
  const text = [
    reminder, heading, '', input.title, input.price, input.productUrl, '', questions, '',
    why, `${stop}: ${input.stopUrl}`, '', SITE_DOMAIN_LABEL, addressOneLine(),
  ].join('\n');
  return { subject: heading, html, text };
}
