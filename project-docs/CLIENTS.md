# Clients — Surette Systems

> Client/hosting/maintenance reference for Surette Systems
> (`surettesystems.com`). The GitHub account address below still has the
> owner's old business name; it is a working address until the account is renamed.
> Never store passwords, tokens, secret keys, or service-role values here.

## Naples Estate Jewelry

| Field | Value |
|---|---|
| **Business** | Naples Estate Jewelry; legal entity Naples Antiques LLC |
| **Primary contact** | Chris — (239) 404-8505 |
| **Primary domain** | `naplesestatejewelry.com` — live Netlify primary since 2026-08-01 |
| **Related domains** | `naplesestatejewelry.co` — former primary and current business-email domain; website 301s to `.com`. `naplesantiquesllc.com` — since 2026-09-20 NOT ours on this project: primary domain of the separate sister site Naples Antiques and Estate Services (own Netlify project, owner's cell (239) 304-6229, no GBP); it 301s NEJ's old paths back to `.com` itself (`SEO_LEAD_AUDIT.md` 2026-09-21). `naplesjewelrybuyers.com` — separate live buy-side satellite (own project folder `…\Documents\NaplesJewelryBuyers\`, static HTML, `staging/` → GitHub-Desktop drag-and-push). ⚠️ A different company owns the exact-name "Naples Jewelry Buyers" GBP (Tamiami Trl E); since 2026-09-23 the satellite's brand cues lead with Naples Estate Jewelry (`DECISIONS.md`). `naplesgoldbuyers.com` — also ours, same shape, no such name conflict. |
| **Business email** | **The monitored mailbox is `info@naplesestatejewelry.com`** on Google Workspace — owner-confirmed receiving 2026-08-09, and the single point of failure for every inbound path the site has (inquiries, order notifications, marketing Reply-To, bounce handling). `info@` / `chris@naplesestatejewelry.co` still exist but the app no longer points anyone at them; **never alter `.co` MX records during site work**. **Senders:** as of 2026-08-05 all outbound From addresses are `@naplesestatejewelry.com` — Resend's verified sending domain. Do not "fix" a sender back to `.co`; it will not send |
| **Hosting** | Netlify site slug `naplesestatejewelry` (renamed from `naplesantiques` 2026-09-20; `naplesantiques.netlify.app` now 404s, nothing depends on it), team slug `rcman12589`; root `netlify.toml` builds `next-app/` and publishes `.next` |
| **DNS / registrar** | GoDaddy; primary apex points to Netlify (`75.2.60.5`) and Netlify owns the active certificate |
| **Supabase** | Project ref `evzluixourmsefwdsieu` |
| **Repository reference** | `https://github.com/DarkMatter-WebDev/NaplesEstateJewelry.com` (renamed from `NaplesAntiquesLLC.com` 2026-09-21; GitHub 301s the old name — ⛔ never create a new repo called `NaplesAntiquesLLC.com` in the org, it would kill that redirect) — manual-copy destination; this source-of-truth folder itself has no git workflow |
| **Maintenance plan** | TBD — define scope, cadence, and response time |
| **Billing status** | TBD |

## Deployment And Domain State

- `.com` DNS, Netlify primary/certificate, application environments, Supabase
  Auth URLs, PayPal/eBay/Etsy registrations, Search Console, sitemap, and Google
  Change of Address are complete.
- `.co` redirects path-preservingly to `.com`. (`naplesantiquesllc.com` left this
  project 2026-09-20 — see Related domains.)
  `.co/api/*` remains available for backward-compatible external callbacks.
- Site credit and current public branding name Surette Systems. The
  old business name remains only in the GitHub account address and one Google login.

## Third-Party Services

| Service | Use | Owner / credential location |
|---|---|---|
| **Supabase** | Auth, Postgres, Storage, products, orders, customer/admin/marketplace/social data | Public anon key in `NEXT_PUBLIC_SUPABASE_ANON_KEY`; service-role value only in gitignored local/Netlify environments |
| **Netlify** | Next.js hosting, environments, scheduled functions | Owner's `rcman12589` team; login/password reference still to document |
| **GoDaddy** | Domain registration and DNS | Owner account; login/password reference still to document |
| **gold-api.com** | Public XAU spot source | No key currently |
| **Resend** | Inquiry/order/fulfillment email | Account `rcman12589` (billing email on file). `RESEND_API_KEY` in local/Netlify environment only. **Free plan — 1 sending domain**; a second needs Pro at $20/mo. Sending domain is **`naplesestatejewelry.com`** (Verified 2026-08-05, us-east-1, GoDaddy DNS, id `bd08d8e7-ca8d-47a5-b28e-d8d608cd772c`); `.co` was deleted to free the single slot. Tracking metrics are OFF (would need a `links.` subdomain that rewrites every email link). Webhook is still registered on `.co/api/...` and still works via the `netlify.toml` 200 rewrite. |
| **EasyPost** | Package tracking for the out-for-delivery / delivered emails (2026-11-05) | Account to be created by the owner (`TASKS.md` 2026-11-05 (2)). `EASYPOST_API_KEY` (production key `EZAK…`) + `EASYPOST_WEBHOOK_SECRET` in Netlify only. Billing on EasyPost: $0.01–$0.03 per shipment (easypost.com/pricing). Webhook `https://naplesestatejewelry.com/api/webhooks/easypost`, registered from Admin → Settings → Delivery Tracking → Connect. |
| **USPS Developer Portal** | Tracking API v3 — the expected-delivery-date fallback when EasyPost relays no day for a USPS package (2026-12-13) | Owner's USPS.com **Business** account (a Personal one also exists and is useless for APIs) → Business Portal `cop.usps.com`: NAPLES ESTATE JEWELRY, CRID 64829659. App "NAPLES ESTATE JEWELRY" (My Apps → Developer Apps, product Default Access, incl. Tracking; never expires). `USPS_CLIENT_ID` / `USPS_CLIENT_SECRET` (Consumer Key / Secret) in Netlify only. Free. Code `next-app/src/lib/usps-tracking.ts`. MIDs 904311281 (master) / 904311283 (label). ⚠️ Tracking v3 answers only for the owner's own MIDs; another company's MID (PayPal labels) = paid access (monthly fee + IP agreement, Email Us inquiry). Enterprise Payment (EPS) account created 12-13 (credit card, $500 daily authorization tier; ACTIVE; number in the portal under Account → My Payment Accounts). Portal sessions expire in minutes; the Log In button re-enters while the USPS.com session lives. |
| **Google Cloud — Places API (New)** | Address suggestions while typing at checkout (2026-12-20) | Owner's Google account → Cloud project (to be created, `TASKS.md` 2026-12-20 (19)). `GOOGLE_PLACES_API_KEY` in Netlify only (server-side), key restricted to Places API (New). Billing account required; expected $0 inside Google's free monthly allowance; quotas + $5 budget alert recommended. Code `next-app/src/lib/address-autocomplete-server.ts`. |
| **PayPal** | Checkout and refunds | Client ID/secret and webhook configuration in Netlify environment/dashboard only |
| **Etsy** | Marketplace listing sync and daily price push | OAuth connection encrypted in Supabase; app/dashboard credentials outside repo |
| **eBay** | Marketplace listing sync, policies, webhooks, and daily price push | OAuth/app values in local/Netlify environment and encrypted provider rows |
| **Meta** | Instagram Business and Facebook Page preparation, scheduling, publishing, and reconciliation | `FACEBOOK_APP_SECRET` in gitignored local plus all Netlify contexts; tokens encrypted in Supabase |
| **Cloudflare Stream** | Optional product-video upload, processing, playback, MP4 | Four documented Netlify variables; feature remains deployment-gated |
| **OpenAI** | Optional AI listing/opener/speech features | `OPENAI_API_KEY` only in server environment when enabled |

## Credential References Still Needed

- Netlify site ID and password-manager login reference.
- Supabase dashboard owner/password-manager reference.
- GoDaddy account/password-manager reference.
- Resend, PayPal, Etsy, eBay, Meta, Cloudflare, and OpenAI dashboard owners or
  password-manager references where applicable.
- Confirm production Supabase Auth redirect URLs during the next deployment
  smoke pass, even though the `.com` migration was completed.
- Define maintenance scope/cadence and billing status.

## Rules

- `.env` and `.env.local` are gitignored and must never be copied into docs.
- Record credential location and owner only, never values.
- Surette Systems is the current service/site-credit identity.
- The owner handles version control manually in a separate folder; never run git
  in this source-of-truth project.

## New Client Template

```markdown
## <Client / business name>

| Field | Value |
|---|---|
| Business | |
| Primary contact | |
| Primary domain | |
| Related domains | |
| Hosting | |
| DNS / registrar | |
| Maintenance plan | |
| Billing status | |

### Third-party services

| Service | Use | Owner / credential location |
|---|---|---|
| | | |

### Outstanding requests

-
```
