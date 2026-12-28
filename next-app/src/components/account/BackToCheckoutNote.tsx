'use client';

import Link from 'next/link';
import { rememberGuestCheckout } from '@/components/checkout/CheckoutGate';

/** Under "Check your email" when the account was started from checkout (owner, 2026-12-27, orders mockup 1). */
export default function BackToCheckoutNote({ isEs, checkoutHref }: { isEs: boolean; checkoutHref: string }) {
  return (
    <>
      <p className="mb-6 rounded-xl px-4 py-3 text-sm" style={{ background: '#f7f4ea', color: 'var(--color-on-surface-variant)', textWrap: 'balance' }}>
        <strong className="block">{isEs ? 'Su carrito está guardado.' : 'Your cart is saved.'}</strong>
        {isEs ? 'Abra el enlace en este dispositivo para volver al pago.' : 'Open the link on this device to go back to checkout.'}
      </p>
      <Link href={checkoutHref} onClick={rememberGuestCheckout} className="outline-button justify-center" style={{ width: '100%' }}>
        {isEs ? 'Continuar como invitado' : 'Continue as guest instead'}
      </Link>
    </>
  );
}
