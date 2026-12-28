'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AppIcon } from '@/components/AppIcon';
import PieceLink from '@/components/shop/PieceLink';
import { orderDay, type AccountOrder } from '@/lib/account-orders';
import { normalizeLegacyLocalImageUrl } from '@/lib/image-url';
import { orderStatusLabelEs } from '@/lib/order-language';
import { formatCurrency, formatOrderAddress, formatPublicPurity, orderStatusLabel } from '@/types/sales';

/**
 * My Account → Orders (owner, 2026-12-27, orders mockup 1): the list, and an
 * order opened. Statuses, steps and tracking come ready from the server
 * (`lib/account-orders.ts`). `orders` null = they could not be read.
 */
export default function AccountOrders({ orders, locale }: { orders: AccountOrder[] | null; locale: string }) {
  const isEs = locale === 'es';
  const [openOrder, setOpenOrder] = useState<AccountOrder | null>(null);

  return (
    <div className="account-card account-tab-card">
      <p className="account-tab-eyebrow">{isEs ? 'Pedidos' : 'Orders'}</p>
      <h2>{isEs ? 'Historial de pedidos' : 'Order History'}</h2>
      {orders === null ? (
        <div className="account-empty-state">
          <AppIcon name="inventory_2" aria-hidden="true" />
          <strong>{isEs ? 'No pudimos cargar sus pedidos' : 'We couldn’t load your orders'}</strong>
          <p>{isEs ? 'Actualice la página en un momento, o llámenos al (239) 404-8505.' : 'Refresh the page in a moment, or call us at (239) 404-8505.'}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="account-empty-state">
          <AppIcon name="inventory_2" aria-hidden="true" />
          <strong>{isEs ? 'Aún no hay pedidos' : 'No orders yet'}</strong>
          <p>{isEs ? 'Cuando haga una compra, aparecerá aquí.' : 'When you buy something, it will appear here.'}</p>
        </div>
      ) : (
        <>
          <p className="account-orders-intro">{isEs ? 'Abra un pedido para ver sus detalles, rastreo y recibo.' : 'Open an order to see its details, tracking and receipt.'}</p>
          <div className="account-order-list">
            {orders.map((order) => <OrderRow key={order.id} order={order} isEs={isEs} onOpen={() => setOpenOrder(order)} />)}
          </div>
        </>
      )}
      {openOrder && <OrderDialog order={openOrder} locale={locale} onClose={() => setOpenOrder(null)} />}
    </div>
  );
}

function OrderRow({ order, isEs, onOpen }: { order: AccountOrder; isEs: boolean; onOpen: () => void }) {
  const items = order.order_items ?? [];
  const image = normalizeLegacyLocalImageUrl(items.find((item) => item.image_snapshot)?.image_snapshot ?? null);
  const more = items.length - 1;
  const { progress } = order;
  return (
    // The whole card takes the click. ⛔ Not a button stretched with ::after: the
    // press-in effect shrinks it mid-click and the click is lost (2026-12-27).
    <div className="account-order-row" onClick={onOpen}>
      <div className="account-order-item-image account-order-row-photo">
        {image
          ? <Image src={image} alt="" fill sizes="96px" className="object-cover" unoptimized={image.startsWith('/assets/')} />
          : <AppIcon name="photo_camera" aria-hidden="true" />}
      </div>
      <div className="account-order-row-main">
        {/* For keyboards and screen readers; its click reaches the card. */}
        <button type="button" className="account-order-open">
          <span className="account-order-title">{items[0]?.title_snapshot ?? order.order_number}</span>
          {more > 0 && <span className="account-order-more">{isEs ? `y ${more} más` : `and ${more} more`}</span>}
        </button>
        <p className="account-order-row-meta">
          <span className="account-order-row-number">{order.order_number}</span>
          <span>{orderDay(order.created_at, isEs, true)}</span>
          <span className="account-order-row-total-small">{formatCurrency(order.total)}</span>
        </p>
        <p className="account-order-status" data-tone={progress.tone}>{progress.line}</p>
      </div>
      {progress.trackingUrl && <TrackLink order={order} isEs={isEs} quiet={progress.tone === 'done'} />}
      <strong className="account-order-row-total">{formatCurrency(order.total)}</strong>
      <AppIcon name="chevron_right" className="account-order-row-icon" aria-hidden="true" />
    </div>
  );
}

function TrackLink({ order, isEs, quiet = false }: { order: AccountOrder; isEs: boolean; quiet?: boolean }) {
  return (
    <a
      href={order.progress.trackingUrl ?? undefined}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => event.stopPropagation()}
      className={`account-order-track ${quiet ? 'outline-button' : 'gold-button'}`}
      aria-label={isEs ? `Rastrear el paquete del pedido ${order.order_number}` : `Track package for order ${order.order_number}`}
    >
      {isEs ? 'Rastrear paquete' : 'Track package'}
    </a>
  );
}

function OrderDialog({ order, locale, onClose }: { order: AccountOrder; locale: string; onClose: () => void }) {
  const isEs = locale === 'es';
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const accountOrdersHref = isEs ? '/es/account?tab=orders' : '/account?tab=orders';
  const itemCount = order.order_items?.length ?? 0;
  const { progress } = order;
  const shippingAddress = order.shipping_method === 'pickup' ? null : formatOrderAddress(order.shipping_address);
  const billingAddress = formatOrderAddress(order.billing_address);
  const paid = order.payment_status === 'paid' || order.payment_status === 'partially_refunded';
  const printButton = (place: string) => (
    <button type="button" className={`outline-button account-order-print-btn ${place}`} onClick={() => setShowPrintPreview(true)}>
      {isEs ? 'Imprimir recibo' : 'Print receipt'}
    </button>
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (showPrintPreview) setShowPrintPreview(false);
      else onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, showPrintPreview]);

  // Opened by a click, so `document` is always there.
  return createPortal(
    <>
    <div
      className="account-order-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-order-title"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="account-order-dialog">
        <div className="account-order-dialog-top">
          <div>
            <p className="account-tab-eyebrow">{isEs ? 'Pedido' : 'Order'}</p>
            <h2 id="account-order-title">{order.order_number}</h2>
            <p className="account-order-muted">{orderDay(order.created_at, isEs, true)}</p>
          </div>
          <div className="account-order-dialog-actions">
            {printButton('account-order-print-top')}
            <button type="button" autoFocus className="account-order-dialog-close" onClick={onClose} aria-label={isEs ? 'Cerrar' : 'Close'}>
              <AppIcon name="close" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="account-order-ship" data-tone={progress.tone}>
          <p className="account-tab-eyebrow">
            {progress.steps.length === 0 ? (isEs ? 'Estado' : 'Status')
              : order.shipping_method === 'pickup' ? (isEs ? 'Recogida en la tienda' : 'Store pickup')
              : order.shipping_method === 'local_delivery' ? (isEs ? 'Entrega local' : 'Local delivery')
              : (isEs ? 'Envío' : 'Shipping')}
          </p>
          <h3>{progress.label}</h3>
          {progress.place && <p className="account-order-muted">{isEs ? 'Último registro: ' : 'Latest scan: '}{progress.place}</p>}
          {progress.steps.length > 0 && (
            <ol className="account-order-steps" style={{ gridTemplateColumns: `repeat(${progress.steps.length}, minmax(0, 1fr))` }}>
              {progress.steps.map((step) => (
                <li key={step.label} data-done={step.done || undefined}>
                  <i aria-hidden="true">{step.done ? '✓' : ''}</i>
                  {step.label}
                  {step.done && <span className="sr-only">{isEs ? ' (hecho)' : ' (done)'}</span>}
                  {step.date && <span>{step.date}</span>}
                </li>
              ))}
            </ol>
          )}
          {(progress.trackingNumber || progress.trackingUrl) && (
            <div className="account-order-carrier">
              <div>
                <strong>{progress.carrier ?? (isEs ? 'Número de rastreo' : 'Tracking number')}</strong>
                <span>{progress.trackingNumber}</span>
              </div>
              {progress.trackingUrl && <TrackLink order={order} isEs={isEs} quiet={progress.tone === 'done'} />}
            </div>
          )}
        </div>

        <div className="account-order-dialog-section">
          <h3>{isEs ? 'Artículos' : 'Items'}</h3>
          {itemCount === 0 ? (
            <p className="account-order-muted">{isEs ? 'No hay artículos guardados para este pedido.' : 'No saved items are attached to this order.'}</p>
          ) : (
            <div className="account-order-item-list">
              {order.order_items?.map((item) => {
                const productHref = item.product_id
                  ? `${isEs ? '/es/shop' : '/shop'}/${item.product_id}?returnTo=${encodeURIComponent(accountOrdersHref)}`
                  : null;
                const inventoryLabel = formatPublicInventoryNumber(item.inventory_number);
                const purityLabel = formatPublicPurity(item.purity_snapshot);
                const imageSnapshot = normalizeLegacyLocalImageUrl(item.image_snapshot);
                const rowContent = (
                  <>
                  <div data-piece-photo="" className="account-order-item-image">
                    {imageSnapshot ? (
                      <Image
                        src={imageSnapshot}
                        alt={item.title_snapshot}
                        fill
                        sizes="96px"
                        className="object-contain"
                        unoptimized={imageSnapshot.startsWith('/assets/')}
                      />
                    ) : (
                      <AppIcon name="photo_camera"  aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <strong>{item.title_snapshot}</strong>
                    {inventoryLabel && <em className="account-order-item-inventory">{inventoryLabel}</em>}
                    <span>
                      {[
                        item.metal_snapshot,
                        purityLabel,
                        item.gram_weight_snapshot ? `${item.gram_weight_snapshot}g` : null,
                        accountItemQty(item) > 1 ? `${isEs ? 'Cant.' : 'Qty'} ${accountItemQty(item)} × ${formatCurrency(item.price_snapshot)}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                  <b>{formatCurrency(item.price_snapshot * accountItemQty(item))}</b>
                  </>
                );

                return productHref ? (
                  <PieceLink
                    key={item.id}
                    href={productHref}
                    data-piece=""
                    // No price: the order's is what was paid, not what the page says now.
                    piece={{ id: item.product_id!, title: item.title_snapshot, image: imageSnapshot }}
                    onOpen={onClose}
                    className="account-order-item account-order-item-link"
                  >
                    {rowContent}
                  </PieceLink>
                ) : (
                  <div key={item.id} className="account-order-item">
                    {rowContent}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="account-order-dialog-columns">
          <div className="account-order-dialog-section account-order-totals">
            <h3>Total</h3>
            <TotalLine label={itemCount === 1 ? (isEs ? 'Artículo' : 'Item') : (isEs ? 'Artículos' : 'Items')} value={formatCurrency(order.subtotal)} />
            {order.discount > 0 && <TotalLine label={isEs ? 'Descuento' : 'Discount'} value={`-${formatCurrency(order.discount)}`} />}
            {order.shipping_fee > 0 && <TotalLine label={isEs ? 'Envío' : 'Shipping'} value={formatCurrency(order.shipping_fee)} />}
            <TotalLine label={isEs ? 'Impuesto' : 'Tax'} value={formatCurrency(order.tax)} />
            <TotalLine label={paid ? (isEs ? 'Pagado' : 'Paid') : 'Total'} value={formatCurrency(order.total)} strong />
            {order.payment_status === 'partially_refunded' && Number(order.refund_amount) > 0 && (
              <TotalLine label={isEs ? 'Reembolsado' : 'Refunded'} value={formatCurrency(order.refund_amount)} />
            )}
          </div>
          <div className="account-order-dialog-section account-order-details">
            {shippingAddress && (
              <><h3>{order.shipping_method === 'local_delivery' ? (isEs ? 'Entregar a' : 'Delivering to') : (isEs ? 'Enviar a' : 'Shipping to')}</h3><p>{order.customer_name}<br />{shippingAddress}</p></>
            )}
            {!shippingAddress && order.customer_name && <><h3>{isEs ? 'Cliente' : 'Customer'}</h3><p>{order.customer_name}</p></>}
            {billingAddress && <><h3>{isEs ? 'Dirección de facturación' : 'Billing address'}</h3><p>{billingAddress}</p></>}
            {order.customer_notes && <><h3>{isEs ? 'Sus notas' : 'Your notes'}</h3><p>{order.customer_notes}</p></>}
          </div>
        </div>
        {printButton('account-order-print-bottom')}
      </div>
    </div>

    {/* Print preview overlay — sits above the dialog */}
    {showPrintPreview && (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 90,
          background: '#2b2519',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
        }}
      >
        {/* Toolbar — hidden on print */}
        <div
          className="order-print-toolbar"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1.25rem',
            background: '#1e1b15',
            borderBottom: '1px solid #3d3522',
            position: 'sticky',
            top: 0,
            zIndex: 1,
            fontFamily: 'Arial, Helvetica, sans-serif',
          }}
        >
          <button
            type="button"
            onClick={() => setShowPrintPreview(false)}
            style={{ fontSize: '0.82rem', color: '#e5d48a', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            {isEs ? '← Volver' : '← Back'}
          </button>
          <span style={{ color: '#55493a', fontSize: '0.82rem' }}>|</span>
          <span style={{ fontSize: '0.82rem', color: '#c8b264', fontWeight: 700 }}>
            {isEs ? 'Vista previa de impresión' : 'Print Preview'} — {order.order_number}
          </span>
          <button
            type="button"
            onClick={() => {
              const paper = document.querySelector<HTMLElement>('.order-print-paper');
              if (!paper) return;
              const win = window.open('', '_blank');
              if (!win) return;
              win.document.write(
                '<!DOCTYPE html><html><head><meta charset="utf-8">' +
                `<title>${order.order_number}</title>` +
                '<style>' +
                '*{box-sizing:border-box;margin:0;padding:0;}' +
                'body{font-family:Arial,Helvetica,sans-serif;color:#1d1a14;}' +
                '@page{size:letter;margin:0.75in;}' +
                'table{width:100%;border-collapse:collapse;}' +
                '</style>' +
                `</head><body>${paper.innerHTML}</body></html>`,
              );
              win.document.close();
              win.onafterprint = () => win.close();
              win.print();
            }}
            style={{
              marginLeft: 'auto',
              padding: '0.5rem 1.4rem',
              background: 'linear-gradient(135deg, #dcb336, #b5890c)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.82rem',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            {isEs ? 'Imprimir ahora' : 'Print Now'}
          </button>
        </div>

        {/* Paper — the only thing that prints */}
        <div
          className="order-print-paper"
          style={{
            width: 'min(816px, calc(100% - 2rem))',
            margin: '1.5rem auto 3rem',
            background: '#ffffff',
            padding: '3rem 2.5rem',
            boxShadow: '0 8px 40px rgba(0,0,0,0.45)',
            fontFamily: 'Arial, Helvetica, sans-serif',
            color: '#1d1a14',
          }}
        >
          {/* Receipt header */}
          <div style={{ textAlign: 'center', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '2px solid #d5c697' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.35em', textTransform: 'uppercase', color: '#735c00', marginBottom: '0.4rem' }}>
              Naples Estate Jewelry
            </p>
            <p style={{ fontSize: '0.78rem', color: '#746b5b' }}>Naples, Florida · (239) 404-8505</p>
          </div>

          {/* Order number + invoice + date */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
            <div>
              {order.invoice_number && (
                <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#735c00', marginBottom: '0.25rem' }}>
                  {isEs ? 'Factura #:' : 'Invoice #:'} {order.invoice_number}
                </p>
              )}
              <p style={{ fontSize: '1rem', fontWeight: 700 }}>{order.order_number}</p>
              <p style={{ fontSize: '0.78rem', color: '#746b5b', marginTop: '0.2rem' }}>{orderDay(order.created_at, isEs, true)}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#735c00' }}>
                {isEs ? 'Pago' : 'Payment'}
              </p>
              <p style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>{isEs ? orderStatusLabelEs(order.payment_status) : orderStatusLabel(order.payment_status)}</p>
            </div>
          </div>

          {/* Customer */}
          {(order.customer_name || order.customer_email || order.customer_phone) && (
            <div style={{ marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid #eadfbd' }}>
              <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#735c00', marginBottom: '0.5rem' }}>
                {isEs ? 'Cliente' : 'Customer'}
              </p>
              {order.customer_name && <p style={{ fontSize: '0.88rem', fontWeight: 600 }}>{order.customer_name}</p>}
              {order.customer_email && <p style={{ fontSize: '0.8rem', color: '#746b5b', marginTop: '0.15rem' }}>{order.customer_email}</p>}
              {order.customer_phone && <p style={{ fontSize: '0.8rem', color: '#746b5b', marginTop: '0.15rem' }}>{order.customer_phone}</p>}
            </div>
          )}

          {/* Delivery method */}
          {order.shipping_method && (
            <div style={{ marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid #eadfbd' }}>
              <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#735c00', marginBottom: '0.35rem' }}>
                {isEs ? 'Método de entrega' : 'Delivery Method'}
              </p>
              <p style={{ fontSize: '0.88rem' }}>{isEs ? orderStatusLabelEs(order.shipping_method) : orderStatusLabel(order.shipping_method)}</p>
            </div>
          )}

          {/* Items */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.25rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #d5c697' }}>
                <th style={{ textAlign: 'left', padding: '0.4rem 0', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#735c00' }}>
                  {isEs ? 'Artículo' : 'Item'}
                </th>
                <th style={{ textAlign: 'right', padding: '0.4rem 0', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#735c00' }}>
                  {isEs ? 'Precio' : 'Price'}
                </th>
              </tr>
            </thead>
            <tbody>
              {(order.order_items ?? []).map((item) => {
                const purityLabel = formatPublicPurity(item.purity_snapshot);
                const qty = accountItemQty(item);
                const details = [
                  item.metal_snapshot,
                  purityLabel,
                  item.gram_weight_snapshot ? `${item.gram_weight_snapshot}g` : null,
                  qty > 1 ? `${isEs ? 'Cant.' : 'Qty'} ${qty} × ${formatCurrency(item.price_snapshot)}` : null,
                ].filter(Boolean).join(' · ');
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid #eadfbd' }}>
                    <td style={{ padding: '0.85rem 0.5rem 0.85rem 0', verticalAlign: 'top' }}>
                      <p style={{ fontSize: '0.9rem', fontWeight: 700 }}>{item.title_snapshot}</p>
                      {item.inventory_number && (
                        <p style={{ fontSize: '0.72rem', color: '#735c00', marginTop: '0.2rem' }}>#{item.inventory_number}</p>
                      )}
                      {details && <p style={{ fontSize: '0.75rem', color: '#746b5b', marginTop: '0.15rem' }}>{details}</p>}
                    </td>
                    <td style={{ padding: '0.85rem 0', textAlign: 'right', fontWeight: 700, color: '#735c00', fontSize: '0.9rem', whiteSpace: 'nowrap', verticalAlign: 'top' }}>
                      {formatCurrency(item.price_snapshot * qty)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Totals */}
          <div style={{ marginLeft: 'auto', width: 'min(16rem, 100%)' }}>
            <PrintTotalLine label={isEs ? 'Subtotal' : 'Subtotal'} value={formatCurrency(order.subtotal)} />
            {order.discount > 0 && <PrintTotalLine label={isEs ? 'Descuento' : 'Discount'} value={`-${formatCurrency(order.discount)}`} />}
            <PrintTotalLine label={isEs ? 'Impuesto' : 'Tax'} value={formatCurrency(order.tax)} />
            {order.shipping_fee > 0 && <PrintTotalLine label={isEs ? 'Envío' : 'Shipping'} value={formatCurrency(order.shipping_fee)} />}
            <div style={{ borderTop: '1.5px solid #d5c697', marginTop: '0.4rem', paddingTop: '0.5rem' }}>
              <PrintTotalLine label={isEs ? 'Total' : 'Total'} value={formatCurrency(order.total)} strong />
            </div>
          </div>

          {/* Footer */}
          <div style={{ marginTop: '2.5rem', paddingTop: '1.25rem', borderTop: '1px solid #eadfbd', textAlign: 'center' }}>
            <p style={{ fontSize: '0.75rem', color: '#746b5b' }}>
              {isEs
                ? 'Gracias por su compra. Para cualquier pregunta, llame o envíe un mensaje al (239) 404-8505.'
                : 'Thank you for your purchase. For questions, call or text (239) 404-8505.'}
            </p>
          </div>
        </div>
      </div>
    )}
    </>, document.body);
}

function TotalLine({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <div className="account-order-total-line" data-strong={strong || undefined}><span>{label}</span><span>{value}</span></div>;
}

function PrintTotalLine({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '0.2rem 0' }}>
      <span style={{ fontSize: '0.82rem', color: strong ? '#1d1a14' : '#746b5b', fontWeight: strong ? 700 : 400, fontFamily: 'Arial, Helvetica, sans-serif' }}>{label}</span>
      <span style={{ fontSize: '0.82rem', color: strong ? '#735c00' : '#1d1a14', fontWeight: strong ? 700 : 400, fontFamily: 'Arial, Helvetica, sans-serif' }}>{value}</span>
    </div>
  );
}

function formatPublicInventoryNumber(value: string | number | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const normalized = String(value).trim().replace(/^#\s*/, '');
  return /^\d+$/.test(normalized) ? `Inv #${normalized}` : null;
}

function accountItemQty(item: { quantity?: number | null }): number {
  const qty = Math.floor(Number(item.quantity ?? 1));
  return Number.isFinite(qty) && qty > 0 ? qty : 1;
}
