# Supabase Account Setup

The current site is the Next.js app in `next-app/`. Supabase supports:

- customer auth
- profiles
- product catalog/admin data
- product image/object storage through Storage bucket `product-images`
- inquiries
- wishlist/cart-related state used by the app
- subscribers, orders, invoices, admin notifications, and marketing tables when
  the additive SQL migrations are applied

## 1. Create or Open the Supabase Project

Project ref: `evzluixourmsefwdsieu`.

In the Supabase SQL Editor, run the relevant scripts in `supabase/`:

- `schema.sql` - account/profile/favorites/cart foundation
- `profile-contact-fields.sql` - upgrade existing projects with complete
  customer contact/address profile fields
- `products.sql` - product table and product policies
- `inquiries.sql` - inquiry table and policies
- `fix-permissions.sql` - idempotent permission/column repair
- additive migration scripts such as `sales-workflow.sql`,
  `admin-notifications-checkout.sql`, `order-item-line-discounts.sql`,
  `paypal-checkout.sql` (PayPal checkout: order/product reservation columns,
  `webhook_events`, reserve/capture/release RPCs, `service_role` grants),
  `homepage-subscribers.sql`, `email-marketing.sql`, `compliance-consent.sql`,
  and product taxonomy/image migrations as needed

## 2. Auth URL Configuration

In **Authentication -> URL configuration**:

- Site URL: `https://naplesestatejewelry.com`
- Redirect URLs:
  - `https://naplesestatejewelry.com/**`
  - `https://naplesestatejewelry.co/**` (legacy domain — keep during the
    .co→.com transition so any email links issued before the switch still work)
  - `http://localhost:3000/**`
  - `http://127.0.0.1:3000/**`

The Next app account routes are:

- `/account/sign-in`
- `/account/sign-up`
- `/account` - editable customer profile/contact/address details

## 3. Environment Variables

Local values live in `next-app/.env.local` and must not be committed.

Required public values:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=
# Cloudflare Turnstile SITE key (public by design) — bot gate on the auth
# forms. Unset = widget renders nothing, auth calls send no token. The SECRET
# key lives only in the Supabase dashboard (Auth -> Attack Protection), never
# in this repo or Netlify. Deploy the site key BEFORE enabling the Supabase
# CAPTCHA toggle, or sign-in breaks for everyone.
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
```

Server-only values, if enabled:

```bash
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
EMAIL_PROVIDER_API_KEY=
SITE_URL=
PROVIDER_WEBHOOK_SECRET=
# PayPal checkout — credentials MUST match PAYPAL_ENV (sandbox vs live).
# The client id is public (sent to the browser to load the PayPal JS SDK);
# the secret + webhook id stay server-side.
PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
PAYPAL_ENV=sandbox
PAYPAL_WEBHOOK_ID=
# Delivery tracking emails (EasyPost, 2026-11-05) — production key "EZAK…";
# the webhook secret is any long random string, then Admin -> Settings ->
# Delivery Tracking -> Connect. Unset = no automatic delivery emails.
EASYPOST_API_KEY=
EASYPOST_WEBHOOK_SECRET=
# USPS labels from the order page (2026-12-13, features/order-labels.md):
# optional — the EasyPost carrier account id (ca_...) of the linked "USPS Ship"
# account, to pin rates to it. Unset = every USPS account the key holds.
EASYPOST_USPS_CARRIER_ACCOUNT_ID=
# USPS Tracking API fallback for the expected-delivery-date email (2026-12-13):
# the Consumer Key / Secret of the app "NAPLES ESTATE JEWELRY" in the USPS
# Business Portal (My Apps). Unset = no fallback (EasyPost only).
USPS_CLIENT_ID=
USPS_CLIENT_SECRET=
# Address suggestions while typing at checkout (2026-12-20): a Google Cloud API
# key restricted to "Places API (New)". SERVER-ONLY (never NEXT_PUBLIC). Unset =
# the address boxes are plain boxes. Setup clicks: project-docs/TASKS.md (19).
GOOGLE_PLACES_API_KEY=
```

Only `NEXT_PUBLIC_*` values are exposed to browser code. Never use a Supabase
service-role key in client code.

## 4. Deploy

Root `netlify.toml` builds from `next-app/`:

```bash
npm run build
```

Set the same environment variables in Netlify. Keep secrets in Netlify's
environment settings, not in repository files.
