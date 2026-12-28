'use client';

import ClickOrTap from '@/components/ClickOrTap';
import Image from 'next/image';
import Link from 'next/link';
import PieceLink from '@/components/shop/PieceLink';
import { useState, useEffect } from 'react';
import type { FormEvent, ReactNode } from 'react';
import AccountOrders from '@/components/account/AccountOrders';
import type { AccountOrder } from '@/lib/account-orders';
import AccountProfileForm, { type CustomerProfile } from '@/components/account/AccountProfileForm';
import SignOutButton from '@/components/account/SignOutButton';
import PasswordInput from '@/components/account/PasswordInput';
import { createClient } from '@/lib/supabase/client';
import { useWishlist } from '@/context/WishlistContext';
import { useHideSoldItemPrices } from '@/hooks/useHideSoldItemPrices';
import { isProductSold, productImagePaddingBackground } from '@/types/product';
import { AppIcon } from '@/components/AppIcon';
import AccountTaxExemptCard, { type AccountTaxExempt } from '@/components/account/AccountTaxExemptCard';

type AccountTab = 'overview' | 'orders' | 'wishlist';
type AccountSection = AccountTab | 'security';

interface Props {
  profile: CustomerProfile;
  fallbackEmail: string | null;
  locale: string;
  isAdmin: boolean;
  memberSince: string;
  orders: AccountOrder[] | null;
  /** The saved tax-exempt certificate (owner, 2026-10-27). */
  taxExempt?: AccountTaxExempt;
}

export default function AccountDashboard({
  profile,
  fallbackEmail,
  locale,
  isAdmin,
  memberSince,
  orders,
  taxExempt = { certificate: null, expired: null, request: null, defaultPhone: null, startOpen: false },
}: Props) {
  const isEs = locale === 'es';
  const [activeTab, setActiveTab] = useState<AccountTab>('overview');

  useEffect(() => {
    // Apply the ?tab deep-link once, post-hydration. Deliberately NOT a lazy
    // useState initializer: SSR and the first client render must both show
    // 'overview' or React logs a hydration mismatch. Updating here after mount is
    // the intended pattern, so the set-state-in-effect flag is a false positive.
    const tab = new URLSearchParams(window.location.search).get('tab');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (tab === 'orders' || tab === 'wishlist') setActiveTab(tab);
  }, []);

  function selectTab(tab: AccountTab) {
    setActiveTab(tab);
    if (typeof window === 'undefined') return;
    const url = tab === 'overview' ? window.location.pathname : `${window.location.pathname}?tab=${tab}`;
    window.history.replaceState(null, '', url);
  }

  return (
    <div className="account-content ultrawide-page max-w-6xl mx-auto px-4 md:px-8">
      <AccountTabs activeSection={activeTab} locale={locale} onSelectTab={selectTab} />

      <section id="account-overview" className="account-dashboard-grid">
        {isAdmin && <AdminPanelCard locale={locale} placement="mobile" />}

        <div className="account-overview-panel">
          {activeTab === 'overview' && (
            <AccountTabShell
              eyebrow={isEs ? 'Resumen de cuenta' : 'Account Overview'}
              title={isEs ? 'Tu información principal' : 'Your main account information'}
              copy={isEs ? 'Una vista rápida de tu perfil, datos de contacto y preferencias.' : 'A quick view of your profile, contact details, and preferences.'}
              action={
                <SignOutButton
                  label={isEs ? 'Cerrar Sesión' : 'Sign Out'}
                  locale={locale}
                  className="account-heading-signout"
                />
              }
            >
              <AccountProfileForm profile={profile} fallbackEmail={fallbackEmail} locale={locale} />
            </AccountTabShell>
          )}

          {activeTab === 'orders' && <AccountOrders orders={orders} locale={locale} />}
          {activeTab === 'wishlist' && <WishlistTab locale={locale} />}
        </div>

        <AccountSideRail locale={locale} fallbackEmail={fallbackEmail} isAdmin={isAdmin} memberSince={memberSince} taxExempt={taxExempt} />
      </section>

      <AccountSupportStrip locale={locale} />
    </div>
  );
}

export function AccountTabs({
  activeSection,
  locale,
  onSelectTab,
}: {
  activeSection: AccountSection;
  locale: string;
  onSelectTab?: (tab: AccountTab) => void;
}) {
  const isEs = locale === 'es';
  const prefix = isEs ? '/es' : '';
  const tabs: { key: AccountSection; icon: string; label: string; href: string }[] = [
    { key: 'overview', icon: 'person', label: isEs ? 'Resumen' : 'Overview', href: `${prefix}/account` },
    { key: 'orders', icon: 'inventory_2', label: isEs ? 'Pedidos' : 'Orders', href: `${prefix}/account?tab=orders` },
    { key: 'wishlist', icon: 'favorite', label: isEs ? 'Favoritos' : 'Wishlist', href: `${prefix}/account?tab=wishlist` },
    { key: 'security', icon: 'admin_panel_settings', label: isEs ? 'Admin y seguridad' : 'Admin and Security', href: `${prefix}/account/security` },
  ];

  return (
    <nav className="account-tabs" aria-label={isEs ? 'Menú de cuenta' : 'Account menu'}>
      {tabs.map((tab) => {
        const isActive = activeSection === tab.key;
        const contents = (
          <>
            <AppIcon name={tab.icon}  aria-hidden="true" />
            {tab.label}
          </>
        );

        if (tab.key === 'overview' || tab.key === 'orders' || tab.key === 'wishlist') {
          const accountTab = tab.key as AccountTab;
          if (!onSelectTab) {
            return (
              <Link key={tab.key} href={tab.href} className={isActive ? 'active' : ''} aria-current={isActive ? 'page' : undefined}>
                {contents}
              </Link>
            );
          }

          return (
            <button
              key={tab.key}
              type="button"
              className={isActive ? 'active' : ''}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(accountTab)}
            >
              {contents}
            </button>
          );
        }

        return (
          <Link key={tab.key} href={tab.href} className={isActive ? 'active' : ''} aria-current={isActive ? 'page' : undefined}>
            {contents}
          </Link>
        );
      })}
    </nav>
  );
}

export function AccountSupportStrip({ locale }: { locale: string }) {
  const isEs = locale === 'es';
  const contactHref = isEs ? '/es/contact' : '/contact';

  return (
    <section className="account-support-strip">
      <div>
        <h2>{isEs ? '¿Necesitas ayuda?' : 'Need Help?'}</h2>
        <p>{isEs ? 'Nuestro equipo está aquí para ayudarte.' : 'Our support team is here to help.'}</p>
      </div>
      <div className="account-support-item">
        <AppIcon name="call"  aria-hidden="true" />
        <div>
          <strong>{isEs ? 'Llámanos' : 'Call Us'}</strong>
          <a href="tel:2394048505">(239) 404-8505</a>
        </div>
      </div>
      <div className="account-support-item">
        <AppIcon name="mail"  aria-hidden="true" />
        <div>
          <strong>{isEs ? 'Escríbenos' : 'Email Us'}</strong>
          <a href="mailto:info@naplesestatejewelry.com">info@naplesestatejewelry.com</a>
        </div>
      </div>
      <Link href={contactHref} className="gold-button text-sm account-arrow-button">
        {isEs ? 'Contactar soporte' : 'Contact Support'}
        <AppIcon name="chevron_right"  aria-hidden="true" />
      </Link>
    </section>
  );
}

export function AccountSideRail({
  locale,
  fallbackEmail,
  isAdmin,
  memberSince,
  taxExempt,
}: {
  locale: string;
  fallbackEmail: string | null;
  isAdmin: boolean;
  memberSince: string;
  /** Omitted where the account side rail is reused without it (profile / security pages). */
  taxExempt?: AccountTaxExempt;
}) {
  const isEs = locale === 'es';
  const shopHref = isEs ? '/es/shop' : '/shop';

  return (
    <aside className="account-side-rail" aria-label={isEs ? 'Acciones de cuenta' : 'Account actions'}>
      {isAdmin && <AdminPanelCard locale={locale} placement="rail" />}

      <div className="account-card account-side-card">
        <h2>{isEs ? 'Detalles de cuenta' : 'Account Details'}</h2>
        <p>{isEs ? 'Configuración y preferencias principales.' : 'Manage your account settings and preferences.'}</p>
        <div className="account-detail-grid">
          <div>
            <span>{isEs ? 'Correo' : 'Email'}</span>
            <strong>{fallbackEmail}</strong>
          </div>
          <div>
            <span>{isEs ? 'Tipo de cuenta' : 'Account type'}</span>
            <strong>{isAdmin ? (isEs ? 'Administrador' : 'Administrator') : (isEs ? 'Miembro' : 'Member')}</strong>
          </div>
          <div>
            <span>{isEs ? 'Miembro desde' : 'Member since'}</span>
            <strong>{memberSince}</strong>
          </div>
        </div>
        <SignOutButton
          label={isEs ? 'Cerrar Sesión' : 'Sign Out'}
          locale={locale}
        />
      </div>

      {taxExempt && <AccountTaxExemptCard locale={locale} initial={taxExempt} />}

      <div className="account-card account-side-card account-shop-card">
        <div>
          <h2>{isEs ? 'Comprar ahora' : 'Shop Now'}</h2>
          <p>{isEs ? 'Explora las últimas colecciones.' : 'Browse our latest collections.'}</p>
          <Link href={shopHref} className="outline-button text-sm account-arrow-button">
            {isEs ? 'Ver tienda' : 'Browse Shop'}
            <AppIcon name="chevron_right"  aria-hidden="true" />
          </Link>
        </div>
        <AppIcon name="redeem"  aria-hidden="true" />
      </div>
    </aside>
  );
}

function AdminPanelCard({ locale, placement }: { locale: string; placement: 'mobile' | 'rail' }) {
  const isEs = locale === 'es';

  return (
    <div className={`account-card account-side-card account-admin-card ${placement === 'mobile' ? 'account-mobile-admin-card' : 'account-rail-admin-card'}`}>
      <div className="account-card-icon" aria-hidden="true">
        <AppIcon name="admin_panel_settings" />
      </div>
      <div>
        <h2>{isEs ? 'Panel de Administración' : 'Admin Panel'}</h2>
        <p>{isEs ? 'Gestionar productos, imágenes y precios.' : 'Manage products, images, and pricing.'}</p>
        <Link href={isEs ? '/es/admin' : '/admin'} className="gold-button text-sm account-arrow-button">
          {isEs ? 'Abrir Admin' : 'Open Admin Panel'}
          <AppIcon name="chevron_right" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function AccountTabShell({
  eyebrow,
  title,
  copy,
  action,
  children,
}: {
  eyebrow: string;
  title: string;
  copy: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="account-tab-stack">
      <div className="account-tab-heading">
        <div>
          <p>{eyebrow}</p>
          <h2>{title}</h2>
          <span>{copy}</span>
        </div>
        {action && <div className="account-tab-heading-action">{action}</div>}
      </div>
      {children}
    </div>
  );
}

function WishlistTab({ locale }: { locale: string }) {
  const { items, remove } = useWishlist();
  const isEs = locale === 'es';
  const prefix = isEs ? '/es' : '';
  const hideSoldItemPrices = useHideSoldItemPrices();

  return (
    <div className="account-card account-tab-card">
      <p className="account-tab-eyebrow">{isEs ? 'Favoritos' : 'Wishlist'}</p>
      <h2>{isEs ? 'Piezas guardadas' : 'Saved Pieces'}</h2>
      <p>{isEs ? 'Tus piezas guardadas desde la tienda.' : 'Your saved items from the shop.'}</p>
      {items.length === 0 ? (
        <div className="account-empty-state">
          <AppIcon name="favorite"  aria-hidden="true" />
          <strong>{isEs ? 'Sin favoritos todavia' : 'No saved items yet'}</strong>
          <p><ClickOrTap click={isEs ? 'Haga clic en el corazón' : 'Click the heart'} tap={isEs ? 'Toca el corazón' : 'Tap the heart'} /> {isEs ? 'en una pieza para guardarla aquí.' : 'on a piece to save it here.'}</p>
        </div>
      ) : (
        <div className="account-wishlist-grid">
          {items.map((item) => {
            const title = isEs && item.title_es ? item.title_es : item.title;
            const imageFrameBackground = productImagePaddingBackground(item.image_padding);
            return (
              <article key={item.id} data-piece="" className="account-wishlist-card">
                <PieceLink href={`${prefix}/shop/${item.id}`} piece={{ id: item.id, title, image: item.image, imagePadding: item.image_padding }} data-piece-photo="" className="account-wishlist-image" style={{ background: imageFrameBackground }}>
                  {item.image ? (
                    <Image src={item.image} alt={title} fill sizes="180px" className="object-contain" unoptimized={item.image.startsWith('/assets/')} />
                  ) : (
                    <AppIcon name="photo_camera"  aria-hidden="true" />
                  )}
                </PieceLink>
                <div>
                  <PieceLink href={`${prefix}/shop/${item.id}`} piece={{ id: item.id, title, image: item.image, imagePadding: item.image_padding }}>{title}</PieceLink>
                  <span>
                    {hideSoldItemPrices && isProductSold(item.status)
                      ? (isEs ? 'Vendido' : 'Sold')
                      : item.price_mode === 'manual'
                        ? (item.manual_price_label ?? (isEs ? 'Consultar precio' : 'Ask for price'))
                        : (isEs ? 'Precio según mercado' : 'Live market price')}
                  </span>
                  <button type="button" className="account-wishlist-remove" onClick={() => remove(item.id)}>
                    {isEs ? 'Eliminar' : 'Remove'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PasswordChangeForm({ locale }: { locale: string }) {
  const isEs = locale === 'es';
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    if (password.length < 6) {
      setError(isEs ? 'Usa al menos 6 caracteres.' : 'Use at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError(isEs ? 'Las contraseñas no coinciden.' : 'Passwords do not match.');
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setPassword('');
    setConfirmPassword('');
    setOpen(false);
    setMessage(isEs ? 'Contraseña actualizada.' : 'Password updated.');
  }

  return (
    <div className="account-password-panel">
      <button type="button" className="outline-button text-sm account-arrow-button" onClick={() => setOpen((value) => !value)}>
        {isEs ? 'Cambiar contraseña' : 'Change Password'}
        <AppIcon name={open ? 'expand_less' : 'chevron_right'}  aria-hidden="true" />
      </button>
      {open && (
        <form onSubmit={handleSubmit}>
          <label>
            <span className="form-label">{isEs ? 'Nueva contraseña' : 'New Password'}</span>
            <PasswordInput
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              isEs={isEs}
            />
          </label>
          <label>
            <span className="form-label">{isEs ? 'Confirmar contraseña' : 'Confirm Password'}</span>
            <PasswordInput
              confirm
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              isEs={isEs}
            />
          </label>
          {error && <p className="account-form-error">{error}</p>}
          <button type="submit" disabled={saving} className="gold-button text-sm disabled:opacity-50">
            {saving ? (isEs ? 'Guardando...' : 'Saving...') : (isEs ? 'Guardar contraseña' : 'Save Password')}
          </button>
        </form>
      )}
      {message && <p className="account-form-success">{message}</p>}
    </div>
  );
}
