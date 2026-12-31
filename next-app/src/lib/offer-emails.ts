import { escapeHtml } from '@/lib/marketing-email-html';
import { addressOneLine } from '@/lib/business-location';
import { BUSINESS_PHONE, SITE_DOMAIN_LABEL, getSiteUrl, pinPhoneToOneLine } from '@/lib/order-email-branding';
import { formatCheckoutCurrency } from '@/lib/checkout-pricing';
import { chrisSignatureHtml, chrisSignatureText } from '@/lib/email-signature';
import {
  formatOfferDeadline,
  percentOfListed,
  shippingMethodLabel,
  type OfferBuyerEmail,
} from '@/lib/offers';

/**
 * The "Make an Offer" emails (owner, 2026-10-15). Pure builders — the senders
 * live in lib/offers-server.ts.
 *
 * Buyer emails go from noreply, so they never invite a reply: they say "call or
 * text" (the rule every order email follows). An accepted offer sends NO email
 * from here — the normal PAID receipt from finalizePaidOrder() is the buyer's
 * "accepted" email.
 */

export type OfferEmailInput = {
  kind: OfferBuyerEmail;
  isEs: boolean;
  customerName: string;
  productTitle: string;
  productUrl: string;
  amount: number;
  total: number;
  expiresAt: string | null;
  counterAmount?: number | null;
  /** The owner's message (counter or decline), quoted; Chris's signature block then follows the button. */
  ownerNote?: string | null;
  counterUrl?: string | null;
  counterExpiresAt?: string | null;
  /** The counter page also takes a counter-back (2026-11-29) — say so under the button. */
  counterBackAllowed?: boolean;
};

export type BuiltEmail = { subject: string; html: string; text: string };

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name.trim();
}

export function frame(eyebrow: string, heading: string, bodyHtml: string, isEs: boolean): string {
  const footer = `${escapeHtml(isEs ? '¿Preguntas? Llame o envíe un mensaje de texto al' : 'Questions? Call or text')} ${pinPhoneToOneLine(escapeHtml(BUSINESS_PHONE))}.`;
  return `
    <div style="margin:0;padding:0;background:#f8f6ef;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8f6ef;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1d1a14;">
        <tr><td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #d5c697;">
            <tr><td style="padding:24px 28px 14px;border-bottom:1px solid #d5c697;">
              <div style="color:#735c00;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;">${escapeHtml(eyebrow)}</div>
              <h1 style="margin:8px 0 0;color:#1d1a14;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25;">${escapeHtml(heading)}</h1>
            </td></tr>
            <tr><td style="padding:20px 28px 24px;font-size:15px;line-height:1.55;color:#1d1a14;">
              ${bodyHtml}
              <p style="margin:20px 0 0;font-size:13px;color:#746b5b;">${footer}</p>
              <!-- Website, then the address on its OWN line, both centred (owner,
                   2026-10-15): side by side the address ran on after the link and
                   its end wrapped onto a new line on a phone. nowrap keeps it whole. -->
              <div style="margin:16px 0 0;padding-top:14px;border-top:1px solid #eadfbd;font-size:12px;line-height:1.6;color:#9a8f7a;text-align:center;">
                <div><a href="${escapeHtml(getSiteUrl())}" style="color:#735c00;font-weight:600;text-decoration:underline;">${escapeHtml(SITE_DOMAIN_LABEL)}</a></div>
                <div style="white-space:nowrap;">${escapeHtml(addressOneLine())}</div>
              </div>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </div>`;
}

function button(href: string, label: string): string {
  return `<p style="margin:18px 0 0;"><a href="${escapeHtml(href)}" style="display:inline-block;background:#735c00;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:999px;">${escapeHtml(label)}</a></p>`;
}

export function p(text: string): string {
  return `<p style="margin:0 0 12px;">${text}</p>`;
}

/** A centred paragraph (the "keep an eye on your email" line). */
function pCentered(text: string): string {
  return `<p style="margin:0 0 12px;text-align:center;">${text}</p>`;
}

/** The "received" email's watch line — plain text, no markup (also used verbatim in the text part). */
export const OFFER_EMAIL_WATCH_LINE_EN = 'We usually reply within an hour, and our answer comes to this email address — keep an eye on your inbox (and spam folder).';
export const OFFER_EMAIL_WATCH_LINE_ES = 'Normalmente respondemos en menos de una hora, y nuestra respuesta llega a este correo electrónico — esté atento a su bandeja de entrada (y a la carpeta de spam).';

export function buildOfferBuyerEmail(input: OfferEmailInput): BuiltEmail {
  const { isEs } = input;
  const name = escapeHtml(firstName(input.customerName));
  const item = escapeHtml(input.productTitle);
  const amount = formatCheckoutCurrency(input.amount);
  const total = formatCheckoutCurrency(input.total);
  const deadline = formatOfferDeadline(input.expiresAt, isEs);
  const textFooter = [isEs ? `¿Preguntas? Llame o envíe un texto al ${BUSINESS_PHONE}.` : `Questions? Call or text ${BUSINESS_PHONE}.`, SITE_DOMAIN_LABEL];

  switch (input.kind) {
    case 'received': {
      const subject = isEs ? `Recibimos su oferta de ${amount}` : `We received your offer of ${amount}`;
      const heading = isEs ? 'Recibimos su oferta' : 'We received your offer';
      const lines = isEs
        ? [
            `Hola ${name}, gracias por su oferta de <strong>${escapeHtml(amount)}</strong> por <strong>${item}</strong>.`,
            `PayPal está reteniendo <strong>${escapeHtml(total)}</strong> (oferta + envío + impuestos). <strong>Solo se le cobrará si aceptamos.</strong>`,
            `Le responderemos antes del <strong>${escapeHtml(deadline)}</strong>. Si no aceptamos, o si no respondemos a tiempo, la retención se libera y no se le cobra nada.`,
          ]
        : [
            `Hi ${name}, thank you for your offer of <strong>${escapeHtml(amount)}</strong> on <strong>${item}</strong>.`,
            `PayPal is holding <strong>${escapeHtml(total)}</strong> (offer + shipping + tax). <strong>You'll only be charged if we accept.</strong>`,
            `We'll answer by <strong>${escapeHtml(deadline)}</strong>. If we don't accept — or don't answer in time — the hold is released and you are not charged.`,
          ];
      // Owner, 2026-10-18 (mockup 2, centred): email is the only channel for
      // the answer (offer texts were shelved), so say so — and how fast.
      const watch = isEs ? OFFER_EMAIL_WATCH_LINE_ES : OFFER_EMAIL_WATCH_LINE_EN;
      const html = frame(
        isEs ? 'Oferta recibida' : 'Offer received',
        heading,
        lines.map(p).join('') + pCentered(watch) + button(input.productUrl, isEs ? 'Ver la pieza' : 'View the piece'),
        isEs,
      );
      const text = [heading, '', ...lines.map(stripTags), watch, '', input.productUrl, '', ...textFooter].join('\n');
      return { subject, html, text };
    }
    case 'declined':
    case 'expired':
    case 'item_sold': {
      const heading = input.kind === 'declined'
        ? (isEs ? 'Gracias por su oferta' : 'Thank you for your offer')
        : input.kind === 'expired'
          ? (isEs ? 'Lamentamos no haber respondido a tiempo' : 'We are sorry we missed your offer')
          : (isEs ? 'Esta pieza se vendió' : 'This piece has sold');
      const subject = input.kind === 'declined'
        ? (isEs ? `Su oferta por ${input.productTitle}` : `Your offer on ${input.productTitle}`)
        : input.kind === 'expired'
          ? (isEs ? `Lamentamos no haber respondido a tiempo a su oferta por ${input.productTitle}` : `We are sorry we missed your offer on ${input.productTitle}`)
          : `${heading} — ${input.productTitle}`;
      const why = input.kind === 'declined'
        ? (isEs
            ? `Gracias por su oferta de <strong>${escapeHtml(amount)}</strong> por <strong>${item}</strong>. No podemos aceptarla en esta ocasión, pero agradecemos mucho su interés.`
            : `Thank you for your offer of <strong>${escapeHtml(amount)}</strong> on <strong>${item}</strong>. We are not able to accept it this time, but we truly appreciate your interest.`)
        : input.kind === 'expired'
          ? (isEs
              ? `Lamentamos no haber podido responder a tiempo a su oferta de <strong>${escapeHtml(amount)}</strong> por <strong>${item}</strong>. Si todavía le interesa, llámenos o envíenos un mensaje de texto.`
              : `We are sorry that we were not able to answer your offer of <strong>${escapeHtml(amount)}</strong> on <strong>${item}</strong> in time. If you are still interested, please call or text us.`)
          : (isEs
              ? `Gracias por su oferta de <strong>${escapeHtml(amount)}</strong> por <strong>${item}</strong>. Lo sentimos, pero la pieza se vendió mientras su oferta estaba abierta.`
              : `Thank you for your offer of <strong>${escapeHtml(amount)}</strong> on <strong>${item}</strong>. We are sorry, but the piece sold while your offer was open.`);
      const released = isEs
        ? '<strong>La retención de PayPal se liberó — no se le cobró nada.</strong> Su banco puede tardar unos días en mostrarlo.'
        : "<strong>PayPal's hold has been released — you were not charged.</strong> Your bank may take a few days to show it.";
      // The owner's own words on a decline (owner, 2026-10-15: like eBay),
      // between the reason and the release line. Expired / sold have none.
      const note = input.kind === 'declined' && input.ownerNote ? [ownerNoteLine(input.ownerNote)] : [];
      const lines = [isEs ? `Hola ${name},` : `Hi ${name},`, why, ...note, released];
      const cta = input.kind === 'item_sold'
        ? button(`${getSiteUrl()}${isEs ? '/es' : ''}/shop`, isEs ? 'Ver la tienda' : 'Browse the shop')
        : button(input.productUrl, isEs ? 'Ver la pieza' : 'View the piece');
      const signed = note.length > 0;
      const html = frame(isEs ? 'Su oferta' : 'Your offer', heading, lines.map(p).join('') + cta + signatureHtml(signed, isEs), isEs);
      const text = [heading, '', ...lines.map(stripTags), '', input.productUrl, ...signatureText(signed, isEs), '', ...textFooter].join('\n');
      return { subject, html, text };
    }
    case 'countered': {
      const counter = formatCheckoutCurrency(input.counterAmount ?? 0);
      const until = formatOfferDeadline(input.counterExpiresAt ?? null, isEs);
      const subject = isEs ? `Una contraoferta por ${input.productTitle}` : `A counter-offer on ${input.productTitle}`;
      const heading = isEs ? `Podemos hacerlo por ${counter}` : `We can do ${counter}`;
      const lines = [
        isEs
          ? `Hola ${name}, gracias por su oferta de <strong>${escapeHtml(amount)}</strong>. Liberamos la retención de su pago. Esta es nuestra contraoferta:`
          : `Hi ${name}, thanks for your offer of <strong>${escapeHtml(amount)}</strong>. We've released the hold on your payment. Here is our counter-offer:`,
        ...(input.ownerNote ? [ownerNoteLine(input.ownerNote)] : []),
        isEs
          ? `Este precio es solo para usted hasta el <strong>${escapeHtml(until)}</strong>. Es una pieza única, así que es para quien pague primero.`
          : `This price is just for you until <strong>${escapeHtml(until)}</strong>. It's one of a kind, so it goes to whoever pays first.`,
      ];
      const label = isEs ? `Comprar ahora por ${counter}` : `Buy now at ${counter}`;
      const signed = Boolean(input.ownerNote);
      const back = input.counterBackAllowed
        ? (isEs
            ? `¿Prefiere hacernos una contraoferta? Puede hacerlo en la misma página, antes del ${until}.`
            : `Rather make us a counter-offer? You can from the same page, before ${until}.`)
        : null;
      const backHtml = back ? `<p style="margin:12px 0 0;font-size:14px;color:#4d4635;">${escapeHtml(back)}</p>` : '';
      const html = frame(isEs ? 'Contraoferta' : 'Counter-offer', heading, lines.map(p).join('') + button(input.counterUrl ?? input.productUrl, label) + backHtml + signatureHtml(signed, isEs), isEs);
      const text = [heading, '', ...lines.map(stripTags), '', `${label}: ${input.counterUrl ?? input.productUrl}`, ...(back ? [back] : []), ...signatureText(signed, isEs), '', ...textFooter].join('\n');
      return { subject, html, text };
    }
  }
}

export type OwnerOfferEmailInput = {
  offerId: string;
  productTitle: string;
  inventoryNumber: string | null;
  amount: number;
  listedPrice: number | null;
  total: number;
  shippingMethod: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  message: string | null;
  expiresAt: string | null;
  adminUrl: string;
  /** A buyer counter-back (2026-11-29): the counter it answers and the back-and-forth so far. */
  counterBack?: { yourCounter: number | null; steps: { who: 'buyer' | 'owner'; amount: number }[] | null; round: number } | null;
};

export function buildOwnerOfferEmail(input: OwnerOfferEmailInput): BuiltEmail {
  const amount = formatCheckoutCurrency(input.amount);
  const pct = percentOfListed(input.amount, input.listedPrice);
  const item = input.inventoryNumber ? `${input.productTitle} (#${input.inventoryNumber})` : input.productTitle;
  const listed = input.listedPrice
    ? `Listed at ${formatCheckoutCurrency(input.listedPrice)}${pct != null ? ` (${pct}%)` : ''}.`
    : '';
  const deadline = formatOfferDeadline(input.expiresAt);
  const back = input.counterBack ?? null;
  const first = firstName(input.customerName);
  const subject = back
    ? `${first} countered back: ${amount} on ${input.productTitle}`
    : `New offer: ${amount} on ${input.productTitle}`;
  const heading = back ? `${first} countered back — ${amount}` : `New offer — ${amount}`;
  const contact = `${input.customerName} · ${input.customerPhone} · ${input.customerEmail} · ${shippingMethodLabel(input.shippingMethod)}`;
  const steps = back?.steps?.length
    ? back.steps.map((step) => `${step.who === 'owner' ? 'You' : first} ${formatCheckoutCurrency(step.amount)}`).join(' → ')
    : null;
  // At or above your last counter (allowed since 2026-11-29 (2)): there is nothing left to counter — say so.
  const metYou = back?.yourCounter != null && input.amount >= back.yourCounter;
  const backLine = back
    ? `${steps ? `${steps}. ` : ''}${metYou
        ? `That is at or above your last counter of ${formatCheckoutCurrency(back.yourCounter ?? 0)} — Accept charges it.`
        : `Your next counter must be between ${amount} and ${formatCheckoutCurrency(back.yourCounter ?? 0)}.`}`
    : null;
  const lines = [
    `<strong>${escapeHtml(item)}</strong>`,
    ...(backLine ? [escapeHtml(backLine)] : []),
    `${escapeHtml(listed)} ${escapeHtml(contact)}`,
    ...(input.message ? [`&ldquo;${escapeHtml(input.message)}&rdquo;`] : []),
    `PayPal is holding <strong>${escapeHtml(formatCheckoutCurrency(input.total))}</strong>. Answer by <strong>${escapeHtml(deadline)}</strong> or it expires.`,
  ];
  const html = frame(back ? 'NaplesEstateJewelry.com — Counter-back' : 'NaplesEstateJewelry.com — New Offer', heading, lines.map(p).join('') + button(input.adminUrl, 'Open Offers'), false);
  const text = [
    heading,
    item,
    ...(backLine ? [backLine] : []),
    listed,
    contact,
    ...(input.message ? [`"${input.message}"`] : []),
    `PayPal is holding ${formatCheckoutCurrency(input.total)}. Answer by ${deadline} or it expires.`,
    '',
    `Open Offers: ${input.adminUrl}`,
  ].filter(Boolean).join('\n');
  return { subject, html, text };
}

// ---------------------------------------------------------------------------
// Check Availability (owner, 2026-11-05, mockup 1) — the same frame, no money
// held at any point. 'countered' here is the owner's "Available — send Buy
// link"; 'declined' is "Not available".
// ---------------------------------------------------------------------------

export type AvailabilityEmailInput = {
  kind: OfferBuyerEmail;
  isEs: boolean;
  customerName: string;
  productTitle: string;
  productUrl: string;
  /** The Buy link's price (counter_amount) — 'countered' only. */
  price?: number | null;
  ownerNote?: string | null;
  buyUrl?: string | null;
  buyUntil?: string | null;
};

export function buildAvailabilityBuyerEmail(input: AvailabilityEmailInput): BuiltEmail {
  const { isEs } = input;
  const name = escapeHtml(firstName(input.customerName));
  const item = escapeHtml(input.productTitle);
  const eyebrow = isEs ? 'Consulta de disponibilidad' : 'Availability check';
  const textFooter = [isEs ? `¿Preguntas? Llame o envíe un texto al ${BUSINESS_PHONE}.` : `Questions? Call or text ${BUSINESS_PHONE}.`, SITE_DOMAIN_LABEL];
  const note = input.ownerNote ? [ownerNoteLine(input.ownerNote)] : [];
  const shopUrl = `${getSiteUrl()}${isEs ? '/es' : ''}/shop`;

  if (input.kind === 'received') {
    const heading = isEs ? 'Lo estamos verificando' : 'We’re checking on it';
    const subject = isEs ? `Estamos verificando ${input.productTitle}` : `We’re checking on ${input.productTitle}`;
    const lines = isEs
      ? [`Hola ${name}, gracias por preguntar por <strong>${item}</strong>.`, 'Estamos confirmando que está lista para enviar. <strong>No se le ha cobrado nada.</strong>']
      : [`Hi ${name}, thanks for asking about <strong>${item}</strong>.`, 'We’re confirming it’s ready to ship. <strong>You haven’t been charged anything.</strong>'];
    const watch = isEs ? OFFER_EMAIL_WATCH_LINE_ES : OFFER_EMAIL_WATCH_LINE_EN;
    const html = frame(eyebrow, heading, lines.map(p).join('') + pCentered(watch) + button(input.productUrl, isEs ? 'Ver la pieza' : 'View the piece'), isEs);
    const text = [heading, '', ...lines.map(stripTags), watch, '', input.productUrl, '', ...textFooter].join('\n');
    return { subject, html, text };
  }

  if (input.kind === 'countered') {
    const price = formatCheckoutCurrency(input.price ?? 0);
    const heading = isEs ? 'Buenas noticias: está disponible' : 'Good news — it’s available';
    const subject = isEs ? `Buenas noticias: ${input.productTitle} está disponible` : `Good news — ${input.productTitle} is available`;
    const lines = [
      isEs ? `Hola ${name}, <strong>${item}</strong> está disponible y lista para enviar.` : `Hi ${name}, <strong>${item}</strong> is available and ready to ship.`,
      ...note,
      isEs
        ? `La reservamos solo para usted hasta el <strong>${escapeHtml(input.buyUntil ?? '')}</strong>. Pague con nuestro proceso de pago normal: envío o recogida local, tarjeta o PayPal.`
        : `It’s held just for you until <strong>${escapeHtml(input.buyUntil ?? '')}</strong>. Pay through our normal checkout — shipping or local pickup, card or PayPal.`,
    ];
    const label = isEs ? `Comprar ahora por ${price}` : `Buy now at ${price}`;
    const url = input.buyUrl ?? input.productUrl;
    const signed = note.length > 0;
    const html = frame(eyebrow, heading, lines.map(p).join('') + button(url, label) + signatureHtml(signed, isEs), isEs);
    const text = [heading, '', ...lines.map(stripTags), '', `${label}: ${url}`, ...signatureText(signed, isEs), '', ...textFooter].join('\n');
    return { subject, html, text };
  }

  // declined (Not available), expired (not answered in time), item_sold (sold another way).
  const unanswered = input.kind === 'expired';
  const heading = unanswered
    ? (isEs ? 'No pudimos confirmarla a tiempo' : 'We couldn’t confirm it in time')
    : (isEs ? 'Esta pieza se vendió' : 'This piece has sold');
  const subject = `${heading} — ${input.productTitle}`;
  const why = unanswered
    ? (isEs
        ? `Lo sentimos: no pudimos confirmar la disponibilidad de <strong>${item}</strong> a tiempo. Llámenos o envíenos un texto y lo verificamos de inmediato.`
        : `We’re sorry — we weren’t able to confirm <strong>${item}</strong> in time. Call or text us and we’ll check right away.`)
    : (isEs
        ? `Gracias por preguntar por <strong>${item}</strong>. Lo sentimos: ya no está disponible.`
        : `Thank you for asking about <strong>${item}</strong>. We’re sorry — it’s no longer available.`);
  const lines = [
    isEs ? `Hola ${name},` : `Hi ${name},`,
    why,
    ...(input.kind === 'declined' ? note : []),
    isEs ? '<strong>Nunca se le cobró nada.</strong>' : '<strong>You were never charged.</strong>',
  ];
  const cta = unanswered
    ? button(input.productUrl, isEs ? 'Ver la pieza' : 'View the piece')
    : button(shopUrl, isEs ? 'Ver la tienda' : 'Browse the shop');
  const signed = input.kind === 'declined' && note.length > 0;
  const html = frame(eyebrow, heading, lines.map(p).join('') + cta + signatureHtml(signed, isEs), isEs);
  const text = [heading, '', ...lines.map(stripTags), '', unanswered ? input.productUrl : shopUrl, ...signatureText(signed, isEs), '', ...textFooter].join('\n');
  return { subject, html, text };
}

export type OwnerAvailabilityEmailInput = {
  productTitle: string;
  inventoryNumber: string | null;
  listedPrice: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  message: string | null;
  adminUrl: string;
};

export function buildOwnerAvailabilityEmail(input: OwnerAvailabilityEmailInput): BuiltEmail {
  const item = input.inventoryNumber ? `${input.productTitle} (#${input.inventoryNumber})` : input.productTitle;
  const listed = input.listedPrice ? `Listed at ${formatCheckoutCurrency(input.listedPrice)}.` : '';
  const contactParts = [input.customerName, input.customerPhone, input.customerEmail].filter((part) => part && part.trim());
  const contactHtml = contactParts
    .map((part) => (part === input.customerPhone ? `<span style="white-space:nowrap;">${escapeHtml(part)}</span>` : escapeHtml(part)))
    .join(' · ');
  const subject = `Availability check: ${input.productTitle}`;
  const lines = [
    `<strong>${escapeHtml(item)}</strong>`,
    `${escapeHtml(listed)} ${contactHtml}`,
    ...(input.message ? [`&ldquo;${escapeHtml(input.message)}&rdquo;`] : []),
    'No payment has been taken. Answer on the Offers page to send a Buy link — or a “sorry, it sold”.',
  ];
  const html = frame('NaplesEstateJewelry.com — Availability check', 'Check with the dealer', lines.map(p).join('') + button(input.adminUrl, 'Open Offers'), false);
  const text = [
    'Check with the dealer',
    item,
    listed,
    contactParts.join(' · '),
    ...(input.message ? [`"${input.message}"`] : []),
    'No payment has been taken. Answer on the Offers page to send a Buy link — or a "sorry, it sold".',
    '',
    `Open Offers: ${input.adminUrl}`,
  ].filter(Boolean).join('\n');
  return { subject, html, text };
}

/**
 * The owner's note, quoted. No "— Chris" any more (owner, 2026-11-26): an
 * email with a note gets Chris's signature block after the button instead.
 */
function ownerNoteLine(note: string): string {
  return `<em>&ldquo;${escapeHtml(note)}&rdquo;</em>`;
}

/** Chris's signature block — only when the owner typed a note. */
function signatureHtml(signed: boolean, isEs: boolean): string {
  return signed ? chrisSignatureHtml(isEs ? 'es' : 'en', { marginTop: 24 }) : '';
}

function signatureText(signed: boolean, isEs: boolean): string[] {
  return signed ? ['', chrisSignatureText(isEs ? 'es' : 'en')] : [];
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&mdash;/g, '—')
    .replace(/&amp;/g, '&')
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

// ---------------------------------------------------------------------------
// The owner cancelled a Buy link (owner, 2026-11-29: "cancel buy link
// (basically cancels the counteroffer)… a checkbox … to email customer").
// Sent only when the owner ticks the box. No money was ever held on a counter
// or an availability link, so the email says nothing was charged.
// ---------------------------------------------------------------------------

export type LinkCancelledEmailInput = {
  isEs: boolean;
  customerName: string;
  productTitle: string;
  productUrl: string;
  /** The link's price (the counter, or today's price on an availability link). */
  price: number | null;
  /** 'availability' = a Check Availability Buy link; otherwise a counter-offer. */
  kind: 'offer' | 'availability';
};

export function buildLinkCancelledEmail(input: LinkCancelledEmailInput): BuiltEmail {
  const { isEs } = input;
  const name = escapeHtml(firstName(input.customerName));
  const item = escapeHtml(input.productTitle);
  const price = input.price != null ? escapeHtml(formatCheckoutCurrency(input.price)) : null;
  const counter = input.kind !== 'availability';
  const heading = counter
    ? (isEs ? 'Esta contraoferta ya no está disponible' : 'This counter-offer is no longer available')
    : (isEs ? 'Este enlace de compra ya no está disponible' : 'This Buy link is no longer available');
  const subject = `${heading} — ${input.productTitle}`;
  const what = counter
    ? (isEs
        ? `la contraoferta${price ? ` de <strong>${price}</strong>` : ''} que le enviamos por <strong>${item}</strong>`
        : `the counter-offer${price ? ` of <strong>${price}</strong>` : ''} we sent you on <strong>${item}</strong>`)
    : (isEs
        ? `el enlace de compra${price ? ` de <strong>${price}</strong>` : ''} que le enviamos por <strong>${item}</strong>`
        : `the Buy link${price ? ` at <strong>${price}</strong>` : ''} we sent you for <strong>${item}</strong>`);
  const lines = [
    isEs ? `Hola ${name},` : `Hi ${name},`,
    isEs
      ? `Lamentamos informarle que ${what} ya no está disponible.`
      : `We are sorry to let you know that ${what} is no longer available.`,
    isEs
      ? '<strong>No se le cobró nada.</strong> Si desea hablar de esta u otra pieza, llámenos o envíenos un texto.'
      : '<strong>You have not been charged.</strong> If you would like to talk about this or another piece, call or text us.',
  ];
  const textFooter = [isEs ? `¿Preguntas? Llame o envíe un texto al ${BUSINESS_PHONE}.` : `Questions? Call or text ${BUSINESS_PHONE}.`, SITE_DOMAIN_LABEL];
  const html = frame(counter ? (isEs ? 'Contraoferta' : 'Counter-offer') : (isEs ? 'Enlace de compra' : 'Buy link'), heading, lines.map(p).join('') + button(input.productUrl, isEs ? 'Ver la pieza' : 'View the piece'), isEs);
  const text = [heading, '', ...lines.map(stripTags), '', input.productUrl, '', ...textFooter].join('\n');
  return { subject, html, text };
}
