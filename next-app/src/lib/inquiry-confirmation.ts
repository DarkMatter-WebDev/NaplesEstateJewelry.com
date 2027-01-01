/**
 * The customer's "we received your request" email from `/api/inquire`, in the
 * language of the page the form was sent from (2026-11-22 (3); wording owner
 * approved 2026-12-30 (5)).
 *
 * The free-evaluation, sell-by-mail and shop-inquiry forms send `locale`; a
 * form loaded before that change sends nothing and gets English, as before.
 * ⛔ A form's own name ("Free Evaluation Request") never goes into the shop
 * item sentence ("Thank you for your interest in ..."): each form has its words.
 * The wording is pinned in `spanish-subscribers.test.ts`.
 */
import { addressOneLine, hoursSentence, mapsUrl, type StoreHoursSchedule } from '@/lib/business-location';
import { firstNameOf } from '@/lib/follow-ups';

export type InquiryLanguage = 'en' | 'es';

/** Where a reply to the email goes: the monitored inbox, not noreply@. */
export const INQUIRY_REPLY_TO = 'info@naplesestatejewelry.com';

/** Only an exact 'es' is Spanish; anything else (missing, a File, junk) is English. */
export function inquiryLanguage(value: unknown): InquiryLanguage {
  return typeof value === 'string' && value.trim().toLowerCase() === 'es' ? 'es' : 'en';
}

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const TITLE_WORD = /^(mr|mrs|ms|miss|mx|dr|prof|rev|fr|sr|sra|srta|dra|don|doña)\.?$/i;
const COMPANY = /\b(llc|inc|corp|co|ltd|company)\.?$/i;
const TWO_PEOPLE = /&|\+|\/|\s(and|y)\s/i;

/** First name only. "Dr. Woods", "J. Woods", "Ann & Bob Woods" and "Woods Antiques LLC" stay whole. */
export function inquiryGreetingName(name: string): string {
  const full = name.trim().replace(/\s+/g, ' ');
  const word = full.split(' ')[0] ?? '';
  const initial = word.replace(/\./g, '').length < 2;
  if (TITLE_WORD.test(word) || initial || word.endsWith(',') || TWO_PEOPLE.test(full) || COMPANY.test(full)) return full;
  return firstNameOf(full) ?? full;
}

/** The lead forms' fixed titles (set in `/api/inquire`) and what each is called in a sentence. */
const LEAD_REQUESTS: Record<string, Record<InquiryLanguage, string>> = {
  'Free Evaluation Request': { en: 'your free evaluation request', es: 'su solicitud de evaluación gratuita' },
  'Sell by Mail Request': { en: 'your sell by mail request', es: 'su solicitud de venta por correo' },
  'Submit Your Item': { en: 'your item details', es: 'los datos de su artículo' },
};

const PHONE_LINK = '<a href="tel:2394048505" style="white-space:nowrap">(239) 404-8505</a>';

export function inquiryConfirmationEmail(
  itemTitle: string,
  name: string,
  language: InquiryLanguage,
  storeHours: StoreHoursSchedule,
  /** Closures & special hours coming up (`closureEmailLines`, 2026-12-31 (17)). */
  closureLines: string[] = [],
): { subject: string; html: string } {
  const isEs = language === 'es';
  const request = Object.hasOwn(LEAD_REQUESTS, itemTitle) ? LEAD_REQUESTS[itemTitle][language] : null;
  const byMail = itemTitle === 'Sell by Mail Request';
  const map = `<a href="${esc(mapsUrl())}">${esc(addressOneLine())}</a>`;
  const closed = closureLines.length ? `<br>${closureLines.map(esc).join('<br>')}` : '';
  const hello = esc(inquiryGreetingName(name));

  const paragraphs: string[] = [];
  if (isEs) {
    paragraphs.push(`Hola ${hello}:`);
    paragraphs.push(request
      ? `Gracias por comunicarse con nosotros. Hemos recibido ${request}. ${itemTitle === 'Submit Your Item' ? 'Los' : 'La'} revisaremos personalmente y nos comunicaremos con usted pronto${byMail ? ' para indicarle los próximos pasos' : ''}.`
      : `Gracias por su interés en <strong>${esc(itemTitle)}</strong>. Hemos recibido su mensaje y nos comunicaremos con usted pronto.`);
    if (request && !byMail) {
      paragraphs.push(`También puede traer su pieza a nuestro salón en ${map}. ${esc(hoursSentence(storeHours, true))}${closed}`);
    }
    paragraphs.push(`${request ? 'Si desea agregar detalles o fotos' : 'Si tiene otra pregunta'}, simplemente responda a este correo. También puede llamarnos o enviarnos un mensaje de texto al ${PHONE_LINK}.`);
    paragraphs.push('Atentamente,<br>Naples Estate Jewelry');
  } else {
    paragraphs.push(`Hi ${hello},`);
    paragraphs.push(request
      ? `Thank you for reaching out to us. We have received ${request}. We will look ${itemTitle === 'Submit Your Item' ? 'them' : 'it'} over personally and be in touch soon${byMail ? ' with the next steps' : ''}.`
      : `Thank you for your interest in <strong>${esc(itemTitle)}</strong>. We have received your message and will be in touch soon.`);
    if (request && !byMail) {
      paragraphs.push(`You are also welcome to bring your piece to our showroom at ${map}. ${esc(hoursSentence(storeHours, false))}${closed}`);
    }
    paragraphs.push(`${request ? 'If you would like to add details or photos' : 'If you have another question'}, simply reply to this email. You can also call or text us at ${PHONE_LINK}.`);
    paragraphs.push('Warm regards,<br>Naples Estate Jewelry');
  }

  const subject = request
    ? (isEs ? `Recibimos ${request}` : `We received ${request}`)
    : (isEs ? `Su consulta: ${itemTitle}` : `Your inquiry: ${itemTitle}`);
  return { subject, html: paragraphs.map((p) => `<p>${p}</p>`).join('\n') };
}
