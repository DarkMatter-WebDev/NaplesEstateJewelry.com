import { escapeHtml } from '@/lib/marketing-email-html';
import { BUSINESS_PHONE, getOrderLookupUrl, getSiteUrl } from '@/lib/order-email-branding';
import { formatCheckoutCurrency } from '@/lib/checkout-pricing';
import { firstName, frame, p, type BuiltEmail } from '@/lib/offer-emails';

/**
 * Payment review emails (owner, 2026-12-17, mockup 1 tab 4). Pure builders.
 *
 * Buyer emails go from noreply and say "call or text", never "reply" (the rule
 * every order email follows). ⛔ They never name a reason or a fraud check, and
 * never call a hold a payment: the words are "authorized", "held", "not
 * charged". The "confirmed" email is today's receipt, sent at Approve by
 * finalizePaidOrder — not built here.
 */

export type PaymentLabel = { cardBrand: string | null; cardLast4: string | null; source: string };

function paymentLabel(payment: PaymentLabel, isEs: boolean): string {
  if (payment.cardLast4) {
    const brand = payment.cardBrand ? payment.cardBrand.charAt(0) + payment.cardBrand.slice(1).toLowerCase() : (isEs ? 'Tarjeta' : 'Card');
    return isEs ? `${brand} terminada en ${payment.cardLast4}` : `${brand} ending ${payment.cardLast4}`;
  }
  if (payment.source === 'venmo') return 'Venmo';
  return 'PayPal';
}

function statusBox(rows: Array<[string, string]>): string {
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:6px 0 16px;border:1px solid #eadfbd;background:#fbf8ef;">${rows
    .map(([k, v]) => `<tr><td style="padding:8px 12px;font-size:14px;color:#746b5b;">${escapeHtml(k)}</td><td style="padding:8px 12px;font-size:14px;font-weight:700;text-align:right;">${escapeHtml(v)}</td></tr>`)
    .join('')}</table>`;
}

export function buildPendingReviewEmail(input: {
  isEs: boolean;
  customerName: string;
  orderNumber: string;
  amount: number;
  payment: PaymentLabel;
}): BuiltEmail {
  const { isEs } = input;
  const amount = formatCheckoutCurrency(input.amount);
  const name = escapeHtml(firstName(input.customerName));
  const method = paymentLabel(input.payment, isEs);
  const lookup = getOrderLookupUrl(input.orderNumber, isEs ? 'es' : 'en');
  const subject = isEs
    ? `Pedido ${input.orderNumber} recibido — pendiente de revisión`
    : `Order ${input.orderNumber} received — pending review`;
  const heading = isEs ? 'Recibimos su pedido' : 'We received your order';
  const steps = isEs
    ? [
        `Pago autorizado. Su banco puede mostrar ${amount} como un cargo pendiente o retención temporal.`,
        'Revisamos su pedido personalmente, normalmente en un día hábil.',
        'Una vez aprobado su pedido, se completa el pago y le enviamos su confirmación y luego su número de seguimiento. Si no podemos aprobarlo, la retención se libera y no se le cobra.',
      ]
    : [
        `Payment authorized. Your bank may show ${amount} as a pending or temporary hold.`,
        'We review your order personally, usually within one business day.',
        'Once your order is approved, the payment is completed and we email your confirmation, then your tracking number. If we are not able to approve it, the hold is released and you are not charged.',
      ];
  const html = frame(
    isEs ? 'Pedido recibido · pendiente de revisión' : 'Order received · pending review',
    heading,
    [
      p(isEs ? `Hola ${name}, gracias por su pedido.` : `Hi ${name}, thank you for your order.`),
      statusBox([
        [isEs ? 'Pedido' : 'Order', input.orderNumber],
        [isEs ? 'Pago' : 'Payment', isEs ? 'Autorizado — aún no cobrado' : 'Authorized — not charged yet'],
        [isEs ? 'Retenido' : 'Amount held', `${amount} · ${method}`],
        [isEs ? 'Su pieza' : 'Your piece', isEs ? 'Reservada para usted' : 'Reserved for you'],
      ]),
      `<ol style="margin:0 0 12px;padding-left:20px;">${steps.map((s) => `<li style="margin:0 0 8px;">${escapeHtml(s)}</li>`).join('')}</ol>`,
      p(`<a href="${escapeHtml(lookup)}" style="color:#735c00;font-weight:600;">${escapeHtml(isEs ? 'Ver su pedido' : 'View your order')}</a>`),
    ].join(''),
    isEs,
  );
  const text = [
    isEs ? `Hola ${firstName(input.customerName)}, gracias por su pedido.` : `Hi ${firstName(input.customerName)}, thank you for your order.`,
    '',
    `${isEs ? 'Pedido' : 'Order'}: ${input.orderNumber}`,
    `${isEs ? 'Pago' : 'Payment'}: ${isEs ? 'Autorizado — aún no cobrado' : 'Authorized — not charged yet'}`,
    `${isEs ? 'Retenido' : 'Amount held'}: ${amount} · ${method}`,
    `${isEs ? 'Su pieza' : 'Your piece'}: ${isEs ? 'Reservada para usted' : 'Reserved for you'}`,
    '',
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    `${isEs ? 'Ver su pedido' : 'View your order'}: ${lookup}`,
    `${isEs ? '¿Preguntas? Llame o envíe un mensaje de texto al' : 'Questions? Call or text'} ${BUSINESS_PHONE}.`,
  ].join('\n');
  return { subject, html, text };
}

export function buildHoldReleasedEmail(input: {
  isEs: boolean;
  customerName: string;
  orderNumber: string;
  amount: number;
  payment: PaymentLabel;
}): BuiltEmail {
  const { isEs } = input;
  const amount = formatCheckoutCurrency(input.amount);
  const name = escapeHtml(firstName(input.customerName));
  const method = paymentLabel(input.payment, isEs);
  const subject = isEs
    ? `Pedido ${input.orderNumber} cancelado — retención liberada`
    : `Order ${input.orderNumber} cancelled — hold released`;
  const line = isEs
    ? `Gracias por su pedido. Lo sentimos, pero no pudimos aprobarlo. La retención de ${amount} en su ${method} fue liberada y no se le cobró nada. Los bancos normalmente retiran la retención en unos días hábiles.`
    : `Thank you for your order. We are sorry, but we were not able to approve it. The ${amount} hold on your ${method} has been released, and you were not charged. Banks usually remove the hold within a few business days.`;
  const html = frame(
    isEs ? 'Cancelado · no cobrado' : 'Cancelled · not charged',
    isEs ? 'Su pedido fue cancelado' : 'Your order was cancelled',
    [
      p(isEs ? `Hola ${name},` : `Hi ${name},`),
      p(escapeHtml(line)),
      statusBox([
        [isEs ? 'Pedido' : 'Order', input.orderNumber],
        [isEs ? 'Cobro' : 'Charge', isEs ? 'Ninguno — retención liberada' : 'None — hold released'],
      ]),
      p(`<a href="${escapeHtml(getSiteUrl())}" style="color:#735c00;font-weight:600;">${escapeHtml(isEs ? 'Visitar la tienda' : 'Visit the shop')}</a>`),
    ].join(''),
    isEs,
  );
  const text = [
    isEs ? `Hola ${firstName(input.customerName)},` : `Hi ${firstName(input.customerName)},`,
    '',
    line,
    '',
    `${isEs ? 'Pedido' : 'Order'}: ${input.orderNumber}`,
    `${isEs ? '¿Preguntas? Llame o envíe un mensaje de texto al' : 'Questions? Call or text'} ${BUSINESS_PHONE}.`,
  ].join('\n');
  return { subject, html, text };
}

/** To the owner (info@). Internal: may name the risk level, never sent to a buyer. */
export function buildOwnerReviewEmail(input: {
  kind: 'new' | 'reminder';
  orderNumber: string;
  customerName: string;
  amount: number;
  riskLevel: string;
  reasons: string[];
  holdEndsLabel: string;
  adminUrl: string;
}): BuiltEmail {
  const amount = formatCheckoutCurrency(input.amount);
  const level = input.riskLevel.charAt(0).toUpperCase() + input.riskLevel.slice(1);
  const subject = input.kind === 'new'
    ? `Payment held for review — ${input.orderNumber} · ${amount} · ${level} risk`
    : `Reminder: ${input.orderNumber} still waiting for review — hold ends ${input.holdEndsLabel}`;
  const reasons = input.reasons.length ? input.reasons : ['No warning signs.'];
  const html = frame(
    input.kind === 'new' ? 'Payment review' : 'Payment review reminder',
    `${input.orderNumber} · ${amount}`,
    [
      p(`${escapeHtml(input.customerName)} — <strong>${escapeHtml(level)} risk</strong>. The money is held, not charged. Hold ends ${escapeHtml(input.holdEndsLabel)}; if nothing is decided by then it is released and the piece goes back on sale.`),
      `<ul style="margin:0 0 12px;padding-left:20px;">${reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>`,
      // ⛔ A link to the order page only — never a one-click approve (owner, 2026-12-17).
      p(`<a href="${escapeHtml(input.adminUrl)}" style="color:#735c00;font-weight:700;">Open the order to review it</a>`),
    ].join(''),
    false,
  );
  const text = [
    `${input.orderNumber} · ${amount} · ${input.customerName} — ${level} risk.`,
    `Held, not charged. Hold ends ${input.holdEndsLabel}.`,
    '',
    ...reasons.map((r) => `- ${r}`),
    '',
    `Review it: ${input.adminUrl}`,
  ].join('\n');
  return { subject, html, text };
}
