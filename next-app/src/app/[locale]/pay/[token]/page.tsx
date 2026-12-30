import type { Metadata } from 'next';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import OfferUnavailable from '@/components/offers/OfferUnavailable';
import PayInvoiceClient, { type PayInvoiceData } from '@/components/pay/PayInvoiceClient';
import { createServiceClient } from '@/lib/supabase/service';
import { findRemoteInvoiceByToken, invoiceHasPage, payOptionsOf, type RemoteInvoiceBundle } from '@/lib/remote-sale-server';
import { formatRemoteDue, remoteOtherWays, remoteWireBlock } from '@/lib/remote-sale';
import { CUSTOMER_LABEL_TEXT } from '@/lib/in-store-sale';
import { parseFullName } from '@/lib/person-name';
import { formatPublicPurity } from '@/types/sales';
import { isProductPurchasable } from '@/types/product';
import { loadOrderTaxExemption } from '@/lib/tax-exempt-server';
import { exemptShortTag } from '@/lib/tax-exempt';
import { loadBullionLineIds } from '@/lib/bullion-sale-server';
import { BULLION_LINE_LABEL } from '@/lib/in-store-sale';

interface Props {
  params: Promise<{ locale: string; token: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'es' ? 'Su factura' : 'Your invoice',
    robots: { index: false, follow: false },
    // The token is the whole permission — never let it travel in a Referer.
    referrer: 'no-referrer',
  };
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/**
 * /pay/[token] — the private Pay online link in a remote-sale invoice email
 * (owner, mockup v2, 2026-10-21). Shows the invoice and the PayPal buttons
 * while it is open; otherwise a calm "paid / expired / cancelled / sold" card.
 * Nothing is reserved: if a listed piece sold since the invoice went out, the
 * page says so and takes no money. Wire transfer (2026-12-11): the wire block
 * shows under the PayPal buttons, or in their place on a wire-only invoice.
 */
export default async function PayInvoicePage({ params }: Props) {
  const { locale, token } = await params;
  const isEs = locale === 'es';

  const service = createServiceClient();
  let found: RemoteInvoiceBundle | null = null;
  try {
    found = await findRemoteInvoiceByToken(service, decodeURIComponent(token));
  } catch (error) {
    console.error('Pay page lookup error:', error);
  }

  let soldPiece = false;
  if (found && found.state === 'open') {
    const listedIds = found.items.flatMap((item) => (item.product_id ? [item.product_id] : []));
    if (listedIds.length > 0) {
      const { data: products } = await service.from('products').select('id, status, quantity').in('id', listedIds);
      soldPiece = (products ?? []).length !== listedIds.length
        || (products ?? []).some((p) => !isProductPurchasable(p.status as string, p.quantity as number | null));
    }
  }

  let content;
  if (found && found.state === 'open' && invoiceHasPage(found.invoice) && !soldPiece) {
    const { invoice, order, items } = found;
    const pay = payOptionsOf(invoice);
    const name = parseFullName(order.customer_name);
    const address = order.shipping_address ?? {};
    const exemption = await loadOrderTaxExemption(service, order.id);
    // "Bullion — no sales tax" lines (2026-11-24): marked on the invoice and left out of the tax.
    const bullionIds = await loadBullionLineIds(service, order.id);
    const data: PayInvoiceData = {
      token: invoice.pay_token,
      orderNumber: order.order_number,
      due: formatRemoteDue(invoice.expires_at, isEs),
      items: items.map((item) => ({
        id: item.id,
        title: Number(item.quantity ?? 1) > 1 ? `${item.quantity} × ${item.title_snapshot}` : item.title_snapshot,
        detail: [
          item.inventory_number ? `#${item.inventory_number}` : null,
          item.purity_snapshot ? formatPublicPurity(item.purity_snapshot) : null,
          item.gram_weight_snapshot ? `${item.gram_weight_snapshot} g` : null,
          bullionIds.has(item.id) ? BULLION_LINE_LABEL[isEs ? 'es' : 'en'] : null,
        ].filter(Boolean).join(' · '),
        image: item.image_snapshot,
        price: Number(item.price_snapshot) * Math.max(1, Number(item.quantity ?? 1)),
      })),
      subtotal: Number(order.subtotal),
      // "Discount" (2026-12-11): shown as its own line and taken off before the tax.
      discount: Math.max(0, Number(order.discount ?? 0)),
      taxFree: Math.round(items.reduce((sum, item) => sum + (bullionIds.has(item.id) ? Number(item.price_snapshot) * Math.max(1, Number(item.quantity ?? 1)) : 0), 0) * 100) / 100,
      shippingFee: Number(order.shipping_fee),
      ships: order.shipping_method === 'shipping',
      shippingLabel: order.customer_sends_label === true
        ? CUSTOMER_LABEL_TEXT[isEs ? 'es' : 'en'].payPage
        : Number(order.shipping_fee) > 0 ? (isEs ? 'Envío' : 'Shipping') : (isEs ? 'Envío · sin cargo' : 'Shipping · no charge'),
      otherWays: remoteOtherWays({ ...pay, online: false }, order.order_number, isEs),
      payOnline: pay.online,
      wire: pay.wire ? remoteWireBlock(invoice.wire_instructions, Number(order.total), order.order_number, isEs) : null,
      message: invoice.message,
      // A tax-exempt invoice (owner, 2026-10-27): no Florida tax at any address.
      taxExempt: exemption
        ? { businessName: exemption.businessName, tag: exemptShortTag(exemption) }
        : null,
      prefill: {
        first_name: name.first,
        last_name: name.last,
        email: order.customer_email ?? '',
        phone: order.customer_phone ?? '',
        address_line1: text(address.line1),
        address_line2: text(address.line2),
        city: text(address.city),
        state: text(address.state),
        postal_code: text(address.postal_code),
      },
    };
    content = <PayInvoiceClient data={data} locale={locale} paypalClientId={process.env.PAYPAL_CLIENT_ID ?? null} />;
  } else {
    const state = !found ? 'missing' : soldPiece ? 'sold' : found.state === 'open' ? 'offline' : found.state;
    const title = state === 'paid'
      ? (isEs ? 'Esta factura ya está pagada' : 'This invoice has been paid')
      : state === 'held'
        ? (isEs ? 'Recibimos su pago — pendiente de revisión' : 'Payment received — pending review')
      : state === 'sold'
        ? (isEs ? 'Lo sentimos, una pieza se vendió' : 'Sorry, a piece on this invoice has sold')
        : state === 'expired'
          ? (isEs ? 'Este enlace de pago venció' : 'This payment link has expired')
          : state === 'offline'
            ? (isEs ? 'Esta factura se paga fuera de línea' : 'This invoice is paid offline')
            : (isEs ? 'Esta factura ya no está disponible' : 'This invoice is no longer available');
    const body = state === 'paid'
      ? (isEs ? 'Su recibo está en su correo electrónico. ¡Gracias!' : 'Your receipt is in your email. Thank you!')
      : state === 'held'
        ? (isEs ? 'Su pago está autorizado, aún no cobrado. Le enviaremos un correo cuando lo aprobemos.' : 'Your payment is authorized, not charged yet. We will email you when we approve it.')
      : state === 'expired'
        ? (isEs ? 'No se le ha cobrado nada. Llámenos y se lo enviamos de nuevo.' : 'You have not been charged. Call us and we will send it again.')
        : state === 'offline'
          ? (isEs ? 'Las formas de pagar están en el correo de la factura. Llámenos si tiene preguntas.' : 'The ways to pay are in the invoice email. Call us with any questions.')
          : (isEs ? 'No se le ha cobrado nada. Llámenos si desea hablar de esta u otra pieza.' : 'You have not been charged. Call us if you would like to talk about this or another piece.');
    content = <OfferUnavailable isEs={isEs} title={title} body={body} productHref={null} />;
  }

  return (
    <>
      <SiteHeader />
      <main data-keep-left="" className="site-header-offset">{content}</main>
      <SiteFooter locale={locale} />
    </>
  );
}
