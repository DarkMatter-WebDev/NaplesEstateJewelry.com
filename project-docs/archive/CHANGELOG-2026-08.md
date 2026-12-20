# Changelog archive: 2026-08

> Moved word for word out of `../CHANGELOG.md` on 2026-12-20.

## 2026-08-31 — parked SEO decisions resolved; silver card aligned; proof strip built (joins the undeployed batch)

Owner worked through the four parked decisions from the 08-30 SEO session:

1. **/silver-services maker card — light align** (owner choice): the
   six-maker list ("Gorham Chantilly, Reed & Barton Francis I, Towle Old
   Master, Wallace Grand Baroque, Tiffany, Whiting") became the top-tier
   framing ("patterns such as Tiffany Chrysanthemum, Georg Jensen"), keeping
   the price-both-ways promise and the we-stock-Chantilly/Francis-I line.
2. **Gov-ID checklist line on /sell/naples — KEEP** (practical prep, distinct
   from the vetoed GBP-Q&A surface).
3. **Facebook — keep + grow lightly** (auto-posting already feeds it; now a
   GBP + SAME_AS citation; never retire silently).
4. **Proof strip — BUILT.** Owner suggested mock set specs + internet photos
   (doesn't stock full sets); DECLINED as fabricated social proof. Shipped the
   real version: "Recently Through Our Doors" band on /silver-services — three
   actual catalog pieces (Tiffany Acanthus punch ladle 53, Whiting grape
   shears 127, Ball Tompkins & Black coffee pot 55; own photos via next/image
   with accurate `sizes`; links to live product pages) + Linda Cusumano's
   quote rendered from `testimonials.ts` (single source, no duplication).

Also this session: **Merchant Center setup completed 5/5** (2026-08-30 late) —
price-based shipping table mirroring `checkout-shipping.ts` exactly, 2-day max
handling (owner-set), returns = defective-only with /returns-refunds URL.
⚠️ Re-pricing the site's shipping tiers now requires updating the MC table in
the same change — nothing syncs them.

**Also 2026-08-31 — Google Merchant product feed built** (owner-flagged: the
crawl source had ingested sold pages — correctly Out of stock, so no
mislisting — plus both locales of every product). New `/api/merchant-feed`:
Google Shopping RSS of AVAILABLE products only, one entry per product keyed
`nej-<inventory#>` (g:id is capped at 50 chars; slugs exceed it), priced by
the canonical `getProductPriceValue`, failing closed (503) on stale spot like
every marketplace write so Google retains its last good copy. `robots.ts` now
carves the exact feed path out of the `/api` disallow; the route sends
`X-Robots-Tag: noindex`. Dev-verified: 200 · 76 items · unique ids · 0 sold ·
0 unescaped entities. Post-deploy Merchant Center steps (add scheduled fetch,
disable "products found by Google", keep automatic item updates ON) are in
`TASKS.md`.

Gate after all of it: `tsc` clean · lint clean · **1186/1186 (113 files)** ·
build exit 0 · **66 prerendered = 30 EN + 30 ES + 6 non-locale** · zero
console errors on touched pages, both locales.

**2026-08-31 (later still) — the backfill was necessary but NOT sufficient:
reveal-gate fix (BUILT, awaits deploy).** The owner still reproduced the
blank second card post-backfill in three browsers. Second layer: both hero
reveal gates (inline `nej-hero-go` in `(home)/page.tsx` + React gate in
`HomeHero.tsx`) waited on ALL 8 ring images under the 1800 ms cap — on
cold/stale loads the slowest of eight always lost, so the hero unveiled with
blank cards; the stale-1h-header browser copies made even "warm" visits
revalidate all 8 (measured: 8×304s landing at 2.3 s vs a 1.8 s cap). Fix:
both gates now wait on the FIRST TWO card images only (the ones facing the
visitor at reveal, both preloaded high/auto) and await `img.decode()`. The
LCP-load-bearing cap is untouched; reveal can only get earlier. Gate: tsc ·
lint · 1186/1186 · build 66 = 30+30+6 · dev-verified. Owner cold-load test
after deploy is the acceptance test.
✅ **DEPLOYED 2026-08-31 and OWNER-CONFIRMED FIXED on a genuinely COLD
load** — the test the 08-30 warm-load confirmation never actually ran.
Production HTML verified: `.slice(0,2)` + `i.decode` served, cap unchanged.

**2026-08-31 (later) — hero cold-load "blank second card" root-caused +
Storage cache-metadata backfill (owner-approved).** Owner re-saw the blank
second hero card after the deploy; investigation showed the 08-30
`fetchPriority` fix live and correct (high/auto/low + preloads in HTML, ring
fetched 2nd, 10.6 KB) — the 08-30 "fixed" confirmation had been a warm load.
Real cause: **Netlify's image CDN takes the transformed response TTL from the
Supabase object's stored `cacheControl` metadata.** The 08-30 re-encode gave
its 659 objects `31536000` as a side effect, but the 197 already-valid WebPs
it skipped — including BOTH hero ring images — kept `max-age=3600`, so their
transforms went cold hourly and the cold derive outran the hero's 1800 ms
reveal fallback. Proven 6/6 by correlating Last-Modified with fresh-variant
TTLs. Fix: re-uploaded all 197 with identical bytes (sha256-verified, 0
failures) + `cacheControl: '31536000'`; inventory now 942/942 year-long;
fresh hero-ring variants serve `max-age=31536000`; 28 srcset variants
pre-warmed. ⚠️ Traps recorded: `images.minimumCacheTTL` is a **no-op on
Netlify** (the 08-23 change never took effect in production), and the public
Supabase endpoint reports `Cache-Control: no-cache` regardless of metadata —
tell the groups apart by fresh-variant TTL, never by origin headers.

**2026-08-31 — DEPLOYED + swap executed.** Staging synced (15 files, dry-run
0 to copy), owner pushed. Production verified via curl: 7 routes × 200 both
locales, buyer-noun H1 + showroom band live on `/sell/naples`, feed 200 with
76 items / 0 skipped / 0 sold and `X-Robots-Tag: noindex`, robots carve-out
live. Merchant Center swap done on the owner's tab: feed source "Website Feed
(naplesestatejewelry.com)" (US-only, English, label `US`, daily 12:00 AM;
first fetch = 76 updated, all attributes recognized, no file issues) and the
"Found by Google" crawl source stopped. Found in passing: `nej-108` (salt
cellar) disapproved by an automated **"Dangerous knives"** false positive —
dispute submitted same day at the owner's request ("meets the policy
requirements"; review takes a few days). Also surfaced: MC drops
`additional_image_link` images in WebP (JPEG/PNG/GIF only — info-level;
main image unaffected so far; fix options in TASKS). GSC: `/jewelry-appraisal` indexing
requested, then daily quota exhausted (duplicate re-submits — the focus
stays on REQUEST AGAIN and Enter re-fires it; trap recorded in TASKS);
remaining 5 URLs owed tomorrow; sitemap.xml resubmitted successfully.

## 2026-08-30 (SEO growth session) — audit, GBP build-out, 3 new pages, /sell/naples retarget, link pass — BUILT, NOT DEPLOYED

A full local-SEO growth audit (published as a Claude artifact for the owner)
followed by implementation of its top-10 list, worked one item at a time with
owner approval at each step. **All app changes are locally gated and verified;
nothing is deployed.** All GBP changes are LIVE (they publish independently of
the site).

### The audit's headline findings (evidence in the artifact)

- GSC .com property (Aug 1–28, its full history): **55 clicks / 1.3K
  impressions / avg pos 33.7**, homepage carrying 48 of 55 clicks. 192 queries
  and 66 pages exported in full.
- **The GBP already held the #1 local-pack slot for "estate jewelry buyers
  naples fl" AND "jewelry appraisal naples fl"** (observed from the owner's
  signed-in browser in Naples — directional) with only 23 reviews, while the
  profile ran near-empty: 2 services, 0 posts ever, 1 review reply, no booking
  link, logo cover, <50 discovery-search appearances (ONE recorded term).
- Momentum clusters: silver/flatware (pos 1.0 "best place to sell silver
  flatware near me"; pack justification literally cites the site's flatware
  copy), ~30 Spanish near-me queries at pos 2–12, buyer-noun head terms at
  7–11.
- Key defect: homepage ↔ /sell/naples title near-duplicate split the same
  queries (18.3 vs 49.6).
- Competitor facts: Covenant 172 reviews, Gold Center runs ads on the money
  query, Provident 488, Chernysh ranks via a where-to-sell guide,
  naplesjewelrybuyers.com (near-namesake competitor) sits on the brand SERP.

### GBP changes (all LIVE, some "pending review" per Google's normal flow)

1. **Services filled out across all 6 (now 7) categories** — 18 added (Gold
   jewelry buying, Diamond & engagement ring buying, Luxury watch buying,
   Sterling silver buying, Full estate purchases, Free jewelry evaluations,
   Home visits by appointment; Coin dealer ×2; Gold dealer ×3; Jewelry store
   ×4; Estate liquidator ×2; Jewelry appraiser ×2).
2. **All 23 reviews now have owner replies** — 19 drafted by Claude, each
   individually approved+submitted by the owner (some hand-edited); 3 had
   existing replies; Unreplied tab reads empty. Mayelin Pérez's reply is in
   Spanish.
3. **First Google Post published** (owner clicked Post): silver/flatware
   "what we're buying now" update with the sterling-spread photo (converted
   from `pages/silver.webp` to JPG — GBP rejects WebP) and a Learn-more
   button → /silver-services. Suggested weekly rotation: new arrival → what
   we're buying → review spotlight → showroom note.
4. **"Diamond buyer" category added** (7th).
5. **Booking link** → https://naplesestatejewelry.com/free-evaluation.
6. **Facebook added to social profiles** (was Instagram-only; FB page shows
   on the brand SERP with 1 follower — growth or retirement still an open
   owner decision).
7. **Opening date set: January 2010** (owner said 2010; month is a required
   field, January chosen as the neutral default).
8. ⛔ **GBP Q&A seeding is NOT POSSIBLE** — Google retired the public Q&A
   module on this listing (only the "Ask Maps" AI button remains, on both
   Search and Maps). The 5 owner-approved Q&As live on as FAQ schema on the
   new pages instead.
9. Google had previously REJECTED two accessibility attributes (wheelchair
   parking/restroom) — left untouched.
10. Merchant Center product feed NOT finished — the dashboard banner is
    transient and the manual per-product form needs photo picks; handed to
    the owner with the direct path (merchants.google.com).

### App changes (all gated: tsc · lint · 1186/1186 (113 files) · build exit 0 · 66 prerendered = 30 EN + 30 ES + 6 non-locale · 0 console errors on every page touched)

1. **/sell/naples retargeted to the buyer-noun family** (mockup approved
   first). Data-driven per-city overrides added to `service-areas.ts`
   (`metaTitle*/metaDesc*/h1*/hasShowroom`), set ONLY on Naples: title
   "Jewelry Buyers in Naples, FL", H1 "Jewelry, Gold & Silver Buyers in
   Naples, FL" (ES mirrored). New Naples-only showroom band (ShowroomAddress +
   ShowroomHours over the admin schedule — no hardcoded days; landmark KEPT,
   owner call), what-to-bring checklist, walk-in FAQ (+schema). Other 5 city
   pages byte-identical in behavior (verified against marco-island).
2. **NEW /jewelry-appraisal (+ES)** — free-verbal-offer vs written-insurance
   honesty framing; owner chose the REFERRAL stance (we don't sell paperwork).
   6-question FAQPage schema, breadcrumbs, footer "Free Appraisals" link,
   sitemap entry. Rationale: pack ranked #1 for "jewelry appraisal naples fl"
   while the site sat at pos 74 with no page.
3. **NEW /silver-services/flatware-value (+ES)** — sterling-vs-plate marks
   tables, weight × 92.5% × spot math with ILLUSTRATIVE $35 worked example
   (house style from /sell), the knife trap, monogram/polish FAQ. ⚠️ Premium
   framing per owner: only "a small top tier — patterns such as Tiffany
   Chrysanthemum, Georg Jensen" — no maker list, no discounting ordinary
   sets. /silver-services' flatware band closing line now links the guide
   (replacing its /sell math pointer).
4. **NEW /diamond-buyers (+ES)** — resale-vs-insurance-appraisal honesty
   framing, 4Cs/market/mounting cards, dignified "life's timeline" section,
   5-question FAQ schema. Lab-grown stance (owner decision): we BUY them,
   priced honestly against their much lower resale market. Footer "Sell
   Diamonds" link, sitemap entry, /jewelry-appraisal diamonds card retargeted
   here.
5. **Internal-link pass**: city-page "what we buy" card headings are now
   contextual links (gold→/gold-services, jewelry→/estate-jewelry,
   silver→/silver-services, diamonds→/diamond-buyers, coins→/bullion;
   watches deliberately unlinked until a watch page exists). Product pages
   gained a category-gated buy-side crossover band after RelatedProductsStrip
   (Silver→/silver-services, Gold→/gold-services, both +/jewelry-appraisal).
   ⚠️ The homepage→/silver-services body link was DEFERRED deliberately: the
   BUY card is a single stretched link (nested anchor breaks it) and homepage
   edits are mockup-gated + LCP-sensitive; the footer already links silver
   sitewide.
6. Sitemap gains 3 URLs ×2 locales (jewelry-appraisal, flatware-value,
   diamond-buyers).

### GSC

- **All 7 owed Request Indexing calls WENT THROUGH** (no quota block — the
  first success since 2026-08-28; the standing TASKS item is closed).
  Salt-cellar URL showed `Last crawl: Aug 29` — Google is reaching these on
  its own too.

### ⚠️ Traps and notes for future sessions

- **The footer link count changed**: the "Sell to us" column gained "Sell
  Diamonds" and "Free Appraisals". The footer-scoped production re-check from
  2026-08-30 that expects **22/23** will read **24/25** after this deploys —
  that is the fix landing, not a regression.
- GBP dialogs (in-search editor) render inside an iframe invisible to
  the a11y tree: `find`/`read_page` can't see them, mouse-wheel scroll doesn't
  work on their lists (drag the thin scrollbar), and dialogs can take 10s+ to
  render — typing before render lands nowhere, and two custom-service fields
  filled in one batch concatenate into the first field. Screenshot-verify
  every step.
- GBP post images: WebP is rejected; convert to JPG first (sharp one-liner).
- The GSC URL-inspection box still needs its click and its typing in separate
  round trips (documented trap held true).

Surfaced by running the `INTEGRITY.md` pre-publish checklist item that had been
skipped: `npm audit --omit=dev` exited 1 on **nanoid <3.3.18** (GHSA-2v37-7h3g-55p8,
high — custom generators can loop indefinitely at size zero).

Transitive and build-time only: `next@16.2.12 → postcss@8.5.23 (overridden) →
nanoid@3.3.16`, with **no direct use in `src/`**. Practical exposure here was
nil, but it is a checklist item and the fix is contained.

Closed with an `overrides` entry — `"nanoid": "^3.3.18"` — following the pattern
already established in `package.json` for `js-yaml`, `postcss` and `sharp`.
Resolves to **3.3.18**; `npm audit --omit=dev` now reports **0 vulnerabilities,
exit 0**.

Re-gated from a deleted `.next` after the dependency change: `tsc` clean · lint
clean · **1186/1186 across 113 files** · build exit 0 · **60 prerendered routes
= 27 EN + 27 ES**.

## 2026-08-30 — the upload path was silently saving PNG under `.webp` names

Owner report: on first load the **second** hero-carousel card (a thick gold
ring) stays blank until it has nearly rotated off-screen, while the rest appear
normally. Root-caused to a live upload bug, not to the carousel.

**The defect.** `canvas.toBlob(cb, 'image/webp', q)` does **not** fail when the
browser cannot encode WebP — per spec the user agent silently substitutes
`image/png`. `AdminShell.tsx` called it, never inspected `blob.type`, then
hardcoded **both** a `.webp` filename (`:2914`) and
`contentType: 'image/webp'` (`:2919`).

**Scope: 46 of 67 live product images are PNG wearing a `.webp` name.** The
healthy WebP files are the OLDEST, so this began partway through the catalog's
life — consistent with the owner switching to a browser without canvas WebP
encoding.

**Measured impact** (`sharp`, re-encoding the real source at the card's own
640px / q82):

| Image | Source | Served now | Properly encoded | Waste |
| --- | --- | --- | --- | --- |
| slot 4 | 2,293 KB **PNG** | 221 KB | **38 KB** | 183 KB |
| slot 5 | 2,297 KB **PNG** | 245 KB | **39 KB** | 206 KB |
| slot 0 (control) | 58 KB WebP | 54 KB | 17 KB | — |

⛔ **38 KB proves it is the PNG source, not photo complexity.** A lossless-PNG
source makes the optimizer emit a ~6× heavier WebP than a sane source does.

### 🔴 CORRECTION — the PNGs were NOT what blanked the ring

Recorded because the wrong conclusion was reached twice on the way here, both
times from a badly-scoped measurement.

**At the width browsers actually download, the PNGs were never the problem.**
The card's `sizes` resolves to ~504px, so the browser picks **`w=640`** from the
srcset — and at `w=640` the optimizer downscales the PNG anyway, delivering
**36–38 KB**. Verified after the re-encode: `cached == fresh`, i.e. the numbers
did not move. The earlier "221 KB vs 38 KB, ~6× waste" claim compared the
**`w=3840` `src` fallback** (which no browser fetches) against a `w=640`
re-encode. Not like-for-like, and it should not have been reported as impact.

**The actual cause is `fetchPriority`.** `storefront-image-loading.ts` set slot 0
`high` and **every other slot `low`** — priority was binary while urgency is
graduated. Slot 1 sits adjacent to the front card and is among the first seen,
yet it shared a bandwidth lane with slot 7, which is not seen for far longer.
HTTP/2 round-robins same-priority streams, so a ~10 KB image queued behind the
rest of the ring and the script/font/CSS graph genuinely arrives late.

✅ **DEPLOYED and OWNER-CONFIRMED FIXED.** Production emits `high` (slot 0) /
`auto` (slot 1) / `low` (2–7); the second card now appears with the rest.
🟢 This is the diagnosis that held — the payload theory did not.

**Fixed:** slot 1 → **`auto`**. Deliberately not `high` — that lane belongs to
the front card alone. This adds ONE image at default priority, which is not the
nine-images/157 KB-before-FCP regression the file's 2026-08-14 note guards
against; that note now says so explicitly. +2 regression tests, and the
"exactly one `high`" invariant is joined by "at most one `auto`, never parked".

⚠️ **Two measurement traps, both of which produced confident wrong answers:**

1. **A plain `curl` sends `Accept: */*`**, so an image CDN returns the
   unoptimized original — reporting 2.3 MB where a browser gets 221 KB.
2. **The `src` attribute is a FALLBACK.** Browsers use `srcset` + `sizes`. This
   site's `src` is `w=3840`; the real fetch is `w=640`. Measuring `src` measures
   bytes nobody downloads.

⛔ Before quoting image impact: send browser `Accept` headers **and** resolve
`sizes` to the width actually requested.

ℹ️ The re-encode remains worth having on its own merits — 1,116.9 MB → 99.4 MB
at origin, far cheaper cold transforms, and the bucket no longer lying about its
own contents — it simply was not the fix for this symptom.

### Fixed in code (prevents recurrence; does NOT repair existing files)

New `src/lib/image-encode.ts`: try WebP, verify `blob.type` actually matches,
fall back to **JPEG** (an order of magnitude smaller than PNG for a photo), and
in the worst case return the blob with its REAL type so the caller labels it
honestly. `uploadImageBlob` now derives filename extension and `contentType`
from the blob instead of hardcoding WebP, and the uploader flashes a warning
when it had to fall back. Both `toBlob` call sites (upload `:2994`, crop
`:3075`) use it.

Gate: `tsc` clean · lint clean · **1184/1184 across 113 files** (+8 new,
including a regression test asserting a PNG is never labelled `.webp`) ·
build clean at **60 prerendered routes = 27 EN + 27 ES**.

◻ **The 46 existing images still need re-encoding** — that is what actually
fixes the owner's symptom, and it is a production Storage mutation. Plan and
approval gate in `TASKS.md`.

## 2026-08-30 — the "static page count" invariant was never an invariant

`STRUCTURE.md` recorded 456, a `CURRENT_STATUS.md` entry recorded 458, and the
build emitted 457. **All three were correct when written**, so this was
reconciled by measuring rather than by picking a number.

**What the line actually is.** `✓ Generating static pages (457/457)` is a
progress counter for the generation phase, not a count of emitted pages. Two
measurements settle it:

| Probe | Result |
| --- | --- |
| `.next/prerender-manifest.json` routes | **60** |
| `.html` files under `.next/server/app` | 56 |
| Product pages in either | **0** |
| Build progress line | 457 |

**Why it drifts.** `shop/[id]/page.tsx:187` runs `generateStaticParams()` over
every product with status `available` **or** `sold`, two entries per product, so
the generation phase scales with the catalog. Those pages are then **not**
prerendered — `/[locale]/shop/[id]` builds as **ƒ dynamic** because it reads
visibility from the session. So the counter moves when the catalog changes while
nothing about the routes did.

ℹ️ This also explains the 2026-08-24 note that read as a puzzle at the time: the
sitemap fell 107 → 105 on two sales while "the build prerendered the same 456
pages". Correct and consistent — `sold` is inside that filter, so a sale removes
a product from the sitemap without removing it from generation.

**The stable numbers**, now in `STRUCTURE.md`: **60 prerendered routes = 27 EN +
27 ES + 6 non-locale** (`_global-error`, `_not-found`, `favicon.ico`,
`icon.png`, `robots.txt`, `sitemap.xml`).

⭐ **`en === es` is the assertion worth keeping** — it checks the EN/ES pairing
rule directly and, unlike the progress counter, inventory cannot move it. The
`<Suspense>`/`RouteProgressBar` prerender-collapse regression is still guarded;
`STRUCTURE.md` carries a one-line manifest command in place of the old
"check the page count" instruction.

⛔ Historical 443/454/456/458 figures in older entries are left as written —
they record what was true at the time.

## 2026-08-30 — five Spanish pages served an ENGLISH footer that ejected visitors out of `/es`

Found while researching an unrelated page proposal, then measured and fixed.

`SiteFooter` takes `locale?: string` and **defaults it to `'en'`**
(`SiteFooter.tsx:12`). That default feeds both the link labels and `p()`, the
helper that prefixes every footer href with `/es` (`:14`). Five pages rendered
`<SiteFooter />` with no prop, so their `/es` versions emitted English labels
**and stripped `/es` from every href** — a Spanish visitor touching any footer
link was silently dropped into the English site. 16 other call sites passed
`locale` correctly, so this was drift, not a design choice.

Measured from fetched HTML before the fix:

| Page | Footer links keeping Spanish | Chrome |
| --- | --- | --- |
| `/es/faq` (broken) | **0 / 23** | English |
| `/es/sell` (control) | 22 / 23 | Spanish |

Fixed by adding `locale={locale}` in five files — `silver-services:429`,
`gold-services:319`, `faq:202`, `estate-services:233`, `bullion:238`. `locale`
was already destructured from `params` in every one, so nothing else moved.

After: all five match the control exactly — **22/23 Spanish links, ES chrome**.
The 1 remaining unprefixed link is `/review`, which is deliberately outside
`companyLinks` because `p()` would break it (`SiteFooter.tsx:134-153`).
Negative control passes: `/faq` and `/bullion` still emit 23/23 unprefixed
links with English chrome, so the fix does not over-apply.

Gate: `tsc` clean · lint clean · **1176/1176 (112 files)** · build
**457/457**. A prop on an existing element cannot change the prerender count.

### Then the prop was made REQUIRED — and it cost nothing

Same session, second pass. `Props.locale` went `locale?: string` (defaulting to
`'en'`) → **`locale: string`, no default**, so a missing prop is now a compile
error rather than a silent English footer.

⚠️ **The earlier "build-wide refactor" assessment in this file was wrong.**
Enumerating every usage showed **all 21 call sites already passed
`locale={locale}`** — the five fixed above were the only holdouts, and
`LegalPolicyPage` already required `locale` itself (`:12`). The root
`not-found.tsx` only *mentions* SiteFooter in a comment explaining why it
deliberately does not render it. Zero call sites needed changing. Enumerate
before sizing a signature change.

**Mutation-tested, not assumed:** removing `locale` from `bullion/page.tsx`
produced `TS2741: Property 'locale' is missing in type '{}' but required in
type 'Props'` at line 238, then it was reverted. That is the proof the guard
bites.

Runtime re-verified across 11 paths: the five fixed pages, `/es/sell` and
`/es/shipping` (the `LegalPolicyPage` route) all at **22/23 Spanish links + ES
chrome**; `/faq`, `/bullion`, `/shipping` unchanged at 0/23 with EN chrome.
ℹ️ `/es/account` reports no footer because it 302s to `/es/account/sign-in`,
which has never rendered one — pre-existing, not a regression.

Final gate: `tsc` clean · lint clean · **1176/1176 (112 files)** · build clean
at **60 prerendered routes = 27 EN + 27 ES**.

### ✅ DEPLOYED and production-verified the same day

All five `/es` pages read **22/23 Spanish footer links with ES chrome**, exactly
matching the `/es/sell` control; they were **0/23 with an English footer**.
Negative control passes: `/faq`, `/bullion`, `/shipping` still read **0** `/es/`
footer links with English chrome.

🔴 **The first production check reported two false failures**, both caused by
the verification command rather than the deploy — worth recording, because the
naive command is the obvious one to reach for:

| Symptom | Cause |
| --- | --- |
| `/es/*` read **24**, expected 22 | Unscoped grep counted header-nav links (`/es/sell`, `/es/bullion`, `/es/services`) |
| English `/faq` read **1**, expected 0 | That hit is `href="/es/faq"` — the **language switcher**, which every English page correctly has |

⛔ **A footer assertion must be scoped to the `<footer>`.** "0 `/es/` links on
an English page" is only true of the footer, never of the page. Re-measured
footer-scoped, production matched the dev numbers exactly. The corrected
one-liner is in `TASKS.md`; had it not been re-run, a correct deploy would have
been read as broken.

ℹ️ Page-count drift noted, NOT introduced here: `STRUCTURE.md` records 456 and
a `CURRENT_STATUS.md` entry records 458; the tree actually builds **457**.
Worth reconciling in a future session.

## 2026-08-29 (end of session) — content batch DEPLOYED and production-verified

Owner deployed; every piece verified live by direct probes, both locales:

| Piece | Verified |
| --- | --- |
| `/sell` value guide | 200 · one `<h1>` · 6/6 numeric probes EN and ES (788/836 words) |
| City intros ×12 | all 6 cities probed in both locales; **0** guide leakage into city pages |
| `/silver-services` flatware band | 6/6 probes EN and ES · **624 → 900/963 words** |
| Sitemap | 198 `<loc>`; **exactly 40** entries carry `lastmod 2026-08-29` (14 static + 6 city × 2 locales — the `CONTENT_LAST_MODIFIED` set; product dates untouched) |
| Smoke | `/`, `/es`, `/shop`, `/contact`, `/gold-services` all 200 |

🟢 Clicks ticked 44 → **49** on the GSC performance card during the 3-day session.

### 🔴 Request Indexing remains quota-blocked — and the model of the quota changed again

The later-day retry ALSO returned property-wide **Quota Exceeded** (confirmed
with two different URLs, then stopped). So it is not a simple rolling 24 h from
the 08-28 burst: failed attempts may extend the window, or the real allowance
is smaller than the assumed ~10/day. ⛔ Standing rule recorded in `TASKS.md`:
**submit ONE url first; continue only if it succeeds** — probing with retries
may itself keep the window closed. 12 of 19 product URLs are requested; 7
remain (list in `TASKS.md`); 2 of the original 19 indexed organically with no
request at all.

## 2026-08-29 (evening) — /silver-services flatware band (step 2 of the content plan)

The striking-distance page (position **12.2**, 88 impressions, 0 clicks — the
closest page on the site to page 1) covered identification and testing but said
nothing about **flatware**, which is what its queries actually ask ("silver
sterling flatware naples"; "best place to sell silver flatware near me" already
produced the site's only #1-position click). Mockup approved before build;
owner confirmed the one business claim in it: **"we price both ways — melt vs.
pattern value — and pay whichever is higher."**

New gray band before "Our Scientific Testing Method", both locales: sterling
vs. silverplate marks (Sterling/925/lion passant vs. EPNS, quadruple plate,
hotel ware — the #1 seller confusion, with the free-sorting promise); collected
patterns that can beat melt (Gorham Chantilly, Reed & Barton Francis I, Towle
Old Master, Wallace Grand Baroque, Tiffany, Whiting — Chantilly and Francis I
genuinely in the shop's own inventory, and the copy says so); weighted pieces
(cement inside a thin shell, priced on the silver actually there); monograms &
"leave the tarnish alone"; closing link to the /sell value guide's math.

⚠️ This file is **CRLF** (the /sell page is LF) — inserted with converted line
endings; verified 432 CRLF / 0 bare LF after the edit.

Gate: `tsc` clean · lint clean · **1176/1176** · build **457/457**. Built HTML
probed 6/6 in each locale; page grew **624 → 900 words EN / 963 ES**.

ℹ️ Same session: Request Indexing attempt at ~8:30 AM hit **Quota Exceeded on
the first request of the day** — the quota is a **rolling ~24 h window**, not a
midnight reset (yesterday's 11-request burst ran ~9–10 AM). The 7 remaining
URLs need a mid-afternoon retry; list in `TASKS.md`.

## 2026-08-29 (later still) — city intros extended with real local grounding (data-only)

Step 3 of the content plan, owner-authorized ("research unique good city
sentences now and add it"). **Pure data edit** — 12 `introEn`/`introEs` strings
in `service-areas.ts` extended; the `[city]` template was not touched, which was
the whole point (it renders the ES winners: cape-coral 5.3, bonita-springs 9.0).

**The line held while writing:** additions use only durable, verifiable facts —
the Naples Art District location, walk-ins (advertised on the homepage), the
photos-first submit flow (advertised on /contact), hedged drive times ("about
40 minutes up Collier Boulevard"), and community character in the same genre
the existing copy already uses ("downsizing in Old Naples"). ⛔ No invented
customer history, no specific claims about what people in a city have sold us.

Per-city hooks: Naples = Art District + walk-ins; Marco = seasonal/condo moves,
whole-jewelry-box framing; Bonita = cottages-vs-Bonita Bay towers, straight
US-41 run; Estero = master-planned/inheritance framing, Coconut Point; Fort
Myers = oldest-city heritage, McGregor/River District, older estates; Cape =
canal-by-canal original owners + **send photos first** (real workflow).

Gate: `tsc` clean · lint clean · **1176/1176** · build **457/457**. Built HTML
probed per city in BOTH locales (12/12 present). New EN word counts 947–999
(from ~902–940), all growth in the unique-content region — this LOWERS the
shared-content ratio measured at 69%.

## 2026-08-29 (later) — /sell hub deepened with the value guide; city pages deliberately untouched

The revised content plan's step 1, built after a mockup was approved. Two new
bands on `/sell` between "What We Buy" and "Areas We Serve": **"What Your Gold
Is Actually Worth"** (purity-by-mark table incl. sterling 925, the
weight × purity × spot formula with the troy-ounce 31.1 g note, and a worked
example at an ILLUSTRATIVE $2,600 spot — framed as illustrative in the copy)
and **"Before You Sell"** (bring everything / never clean coins or polish
sterling / why offers differ — the spread is the only variable). Ends with the
"we do the math out loud" line. Both locales, genuinely written Spanish.

⚠️ **Fact-check that mattered:** the external suggestion doc said 14k = 58.5%.
Wrong — 14/24 = **58.3%**; "585" is the European fineness stamp. Shipped the
correct figure with "(585)" noted on the mark.

⛔ **Why the city pages were NOT given this content** (the double-checked plan,
recorded so nobody "finishes the job" later):
1. Sentence-level measurement showed the six `/sell/[city]` pages are already
   **69% verbatim-identical** to each other (city name normalised). Adding
   shared content raises that further.
2. The city template renders **12 pages at once — including the site's best
   performers** (`/es/sell/cape-coral` at position 5.3, `/es/sell/bonita-springs`
   at 9.0). Editing a file shared with the winners to chase `/sell/naples`
   (52.5) risks the wrong pages.
3. City-page uniqueness must come from real owner-supplied local detail into
   `service-areas.ts` data fields, not new template sections.
The guide therefore lives on `/sell` ONLY, and city pages link down via the
existing hub link. Contextual links added: sterling → `/silver-services`
(deliberate — the striking-distance page at position 12.2), coins → `/bullion`,
CTA → `/free-evaluation`.

ℹ️ Also corrected en route: the earlier claim that template duplication caused
the .co's 66 unindexed pages was unverified and is contradicted by all six .com
city pages being indexed and drawing impressions. Duplication is a dilution
concern, not an indexing blocker here.

`CONTENT_LAST_MODIFIED` in `sitemap.ts` bumped 2026-08-17 → **2026-08-29** per
its own documented procedure (fixed date, bumped on meaningful content change).

Gate: `tsc` clean · lint clean · **1176/1176** (2 eBay-webhook tests flaked at
~5.7 s under load on the first run, passed in isolation at 445 ms and on the
full-suite rerun — not related to this change) · build **457/457**. Built HTML
verified in BOTH locales: table figures, worked example, and all three
contextual links present; `/sell/naples` unchanged at 936 words with zero
guide leakage.

## 2026-08-29 — everything from 08-27/28 is DEPLOYED and verified live

Production-verified, not assumed. Nothing outstanding from those batches.

| Check | Result |
| --- | --- |
| `robots.txt` | no `/account` or `/checkout`; `/admin`, `/api`, `/shop-modern` kept |
| `sitemap.xml` | **198 `<loc>`** = 99 EN / 99 ES, paired, 198 `x-default`, 0 `noindex` leaks |
| `/review` | **302 → `g.page/r/CcAn8whCTJ_sEBM/review`** |
| `/review` links | **2 anchors** on `/` and on `/es` (testimonials CTA + footer) |
| Testimonials | **44 `<figure>`** = 22 reviews × 2 marquee halves; all 6 new reviewers live |
| `sameAs` | GBP CID + Instagram + Facebook; **0** competitor references |
| Hours | Mon–Fri 11:00–15:00 **+ Saturday 11:00–16:00** |

### ✅ Saturday hours fixed by the owner, and the split-week grouping is proven

The 08-28 mismatch (Google said Saturday 11–4, the site said 11–3) is resolved
in **Admin → Settings → Store Hours** — a DB value, no deploy. Production now
emits **two** `OpeningHoursSpecification` blocks where it previously emitted one:

```
['Monday','Tuesday','Wednesday','Thursday','Friday'] 11:00 - 15:00
['Saturday']                                         11:00 - 16:00
```

🟢 First production proof that `openingHoursSchema()` **splits** a week when one
day diverges instead of flattening it. Visible table agrees
(`Saturday 11:00 AM – 4:00 PM`). Site and Google Business Profile now match exactly.

### ✅ Google re-read the bilingual sitemap on its own — no resubmit needed

Search Console: `/sitemap.xml` · submitted **Aug 27** · **last read Aug 28** ·
Success · **198 discovered pages**. Google ingested the doubled sitemap without
a manual nudge, so all 99 Spanish URLs are now submitted and discovered — the
first time any `/es` URL has been.

ℹ️ **A resubmit was considered and deliberately skipped.** The sitemap URL and
structure did not change in the latest deploy, and Google had already re-read it
after the change. Resubmitting would have been a no-op.

### Request Indexing: 12 of 19 done, 7 owed

11 requested 2026-08-28 before the daily quota stopped it at the 12th attempt
(plus 1 on 08-27). 🟢 **Two of the batch turned out already indexed** —
`…teaspoon-73` and `…monogrammed-mad-104` both report "URL is on Google",
neither of which was indexed at the 8/20 report. Further evidence the sitemap
work is landing on its own. Remaining 7 listed in `TASKS.md`.

⚠️ **UI traps worth not re-learning:** the green "Indexing requested" toast
AUTO-DISMISSES after ~20s, so a late screenshot looks like failure — the durable
signal is the button row flipping to **"✓ Indexing requested · REQUEST AGAIN"**.
And the inspection search box needs the click in one round trip and the typing in
the NEXT; typing straight after the click silently goes nowhere.

## 2026-08-28 (later) — 6 new reviews, `/review` links, and a Saturday hours mismatch

### Testimonials 16 → 22, read verbatim from the live profile

The site was 6 reviews behind (profile shows **5.0 ★ / 22**). Added Joseph Roth,
Bill Boleyn, Otis Leknug, Danna Simmons, Stephen Nguyen, Krish Pr — each read
off the live listing, not paraphrased.

⚠️ **Bill Boleyn's review is clamped in Google's DOM** and the accessibility-tree
click would not expand it; it took a coordinate click on "More" to get the full
text. A truncated quote would have been indistinguishable from a fabricated one.
⚠️ **Joseph Roth's typos are preserved** (`knowledge.and`, `I have know`, `cme`)
— the verbatim rule at the top of `testimonials.ts` forbids tidying them.

### "Leave a Review" in two places, both pointing at `/review`

Mocked up in the owner's real tokens and approved before any code was written.

1. **Testimonials CTA** — added to `footnote` in `TestimonialsSection.tsx`,
   which BOTH variants render, so it appears on the homepage marquee and the
   product-page grid from one edit.
2. **Footer, Company column** — a sibling of the `companyLinks` map, not an
   entry in it.

⛔ **Neither can use `next/link`, and the footer one cannot use the shared map.**
`/review` is a route handler that 302s to Google — there is no page for a
client-side navigation to render — and `p('/review')` would locale-prefix it to
`/es/review`, which 404s. Both are plain `<a target="_blank">`.

⚠️ Each `aria-label` BEGINS with the visible label ("Leave a Review on Google
(opens in a new tab)") — axe flags `label-content-name-mismatch` otherwise, the
same rule the per-card "Read on Google" links already follow.

Labels: EN "Leave a Review"; ES **"Dejar una Reseña"** (button) /
**"Deje una Reseña"** (footer). Verified in the built HTML: **2 `/review`
anchors** on the homepage in each locale, correct label per slot, 44 testimonial
figures (22 × 2 marquee halves).

### 🔴 Google Business Profile says Saturday 11 AM–4 PM; the site says 11–3

Found while reading the profile. Mon–Fri and Sunday agree; **Saturday is an hour
apart**. Owner confirmed **11–4 is correct**, so the SITE is the stale side.

⛔ **This is not a code fix.** Live hours come from `shop_settings.store_hours`
via the admin panel — Admin → Settings → Store Hours. Owner action, no deploy.

⚠️ **`HOURS` cannot express it.** The fallback has ONE `opens`/`closes` for all
open days, so it is deliberately one hour short on Saturday. Accepted: it only
renders if the DB row is null or unreachable. Its docblock now says so rather
than claiming it matches GBP exactly. A per-day fallback would need an overrides
map AND would break the single-segment compression several formatter tests
assert — not done, and not obviously worth it given hours change on the fly.

ℹ️ Gate: `tsc` clean · lint clean · **1176/1176** · build **457/457**.

## 2026-08-28 — `sameAs` entity fix, and a one-click `/review` path

Two items from an external SEO review, both verified against the code first.
Four of that review's six suggestions were **already implemented** (single-
sourced hours, the Spanish locale, and the `aria-hidden` on the duplicated
testimonial marquee) — it described the site as it was two weeks earlier.

### 🔴 `sameAs` no longer claims a competitor's trading name

The `JewelryStore` JSON-LD asserted `sameAs: ['https://naplesjewelrybuyers.com']`
— in **TWO** places, not the one the review reported: `[locale]/layout.tsx`
(sitewide) and `[locale]/sell/[city]/page.tsx` (every city page, a second
independent literal).

`sameAs` is an IDENTITY claim. A different, real business trades as "Naples
Jewelry Buyers" in Naples with its own **verified** Google Business Profile and
roughly double the reviews, so the claim invited Google to merge the two
entities. The owner owns that domain, so it was not false — merely one-sided
risk, and `sameAs` carries no PageRank, so omitting it costs nothing.

Replaced with the business's own verified presences, and **single-sourced** as
`SAME_AS` in `business-location.ts` so the sitewide and per-city entities can
never drift again:

- `https://maps.google.com/?cid=17050430560749692864` (verified GBP)
- Instagram + Facebook (both confirmed **200** before wiring in — a `sameAs`
  pointing at a dead profile is worse than none)

Verified in the built HTML on both the sitewide and per-city entities.
**0 files** in the built output still contain `naplesjewelrybuyers`; the only
two source mentions are the ⛔ comments telling future readers not to re-add it.

### `/review` — a short, speakable review link

New route handler at `src/app/review/route.ts`, **302** to
`https://g.page/r/CcAn8whCTJ_sEBM/review`. Review count is the business's
weakest competitive signal at the same 5.0 rating, so the cost of leaving one
should be near zero.

✅ **The review link was verified to be THIS business, not a stray profile:** it
resolves to a Maps place URL whose embedded hex id `0xec9f4c4208f327c0` decodes
to **17050430560749692864** — the same CID as the profile. Re-run that check if
the link is ever replaced.

⛔ **Two repo-specific traps this had to avoid:**
1. **Not** a `next.config.ts` redirect. On Netlify the plugin rewrites
   locale-less paths to `/en/...` before config redirects run, so they never
   fire — 22 dead ones sat in production until 2026-08-02. A route handler is
   the only shape that works, same as `/p/<code>`.
2. It needed a **proxy matcher exclusion** (`review` added to the negative
   lookahead in `proxy.ts`), or next-intl rewrites it to a `/[locale]/review`
   page that does not exist.

⛔ `GOOGLE_REVIEW_URL` must **never** go in `sameAs` — a review FORM is not
"another official presence of the entity". It is a separate constant from
`GOOGLE_BUSINESS_PROFILE_URL` for exactly this reason; verified the `g.page`
URL does not appear in any page HTML.

⚠️ Not built, and deliberately: the post-purchase thank-you page (touches the
checkout flow) and the QR asset (needs a QR dependency or an externally
generated image — the string to encode is `https://naplesestatejewelry.com/review`).

ℹ️ Gate: `tsc` clean · lint clean · **1176/1176 across 112 files** · build
**457/457** (up one — the new route; `ƒ /review` present in the route table).
⚠️ `layout.tsx` and `proxy.ts` are **CRLF** while their neighbours are LF —
each file was edited according to its own line endings, not normalised.

## 2026-08-27 — Search Console audit; robots.txt/`noindex` conflict fixed; `/contact?item=` nofollowed

Audit session against Google Search Console (URL-prefix property
`https://naplesestatejewelry.com/`, owner `info@surettesystems.com`). Two code
changes came out of it. **Neither is deployed yet.** No SQL, no env vars.

### Search Console state, as measured

Page indexing (report stamped 8/20/26): **192 indexed / 213 not indexed**;
filtered to sitemap-submitted URLs, **89 indexed / 26 not**. Performance
8/1–8/25: **44 clicks · 1.09K impressions · 4% CTR · average position 36.7**.
No manual actions, no security issues. HTTPS 28/0, Product snippets 9/0,
Merchant listings 9/0, Breadcrumbs 15/0. Core Web Vitals still **No data** on
both mobile and desktop (not enough field traffic).

Not-indexed reasons: Alternate page w/ proper canonical **127** (all
`/contact?item=` variants), Page with redirect **44** (mostly `/en/*`),
Excluded by `noindex` **13** (6 legal pages x 2 locales + `/en/shipping`), Not
found 404 **3** (`/oz`, `/$`, `/&` — junk), Blocked by robots.txt **2**
(`/account`, `/es/account`), Discovered - currently not indexed **20**,
Crawled - not indexed **4** (favicon query variants + two `.woff2`).

✅ **The long-open sitemap resubmission is DONE** (`TASKS.md` item 4, open
since 2026-08-17): `/sitemap.xml` submitted and read **Aug 27, 2026**, status
Success, **99 discovered pages** — matching the 99 `<loc>` the live file serves.

### 🔎 The 20 "Discovered" URLs are NOT sold products — 19 are live inventory

Judged by the `schema.org` availability in each page's own JSON-LD: **19 of 20
are `InStock`** with live prices ($49–$2,993, **$9,633 combined**), all 19 in
the sitemap, all 200, all `Last crawled: N/A` — never fetched by Googlebot.
The one `SoldOut`
(`vintage-egyptian-silver-hand-engraved-round-tray-with-arabic-script-75`) is
correctly **absent from the sitemap**, i.e. working as designed.

⚠️ **Control that kills the "they're sold" theory:**
`14k-infinity-rope-chain-necklace-01` is `SoldOut` **and indexed** (crawled Aug
21). Sold products stay indexed; being sold does not cause "Discovered -
currently not indexed."

⚠️ **Method trap:** a first pass grepping page text for `sold` matched all 20
and would have confirmed the theory falsely — the word appears elsewhere in the
markup. Judge product state by JSON-LD `availability`, never a text grep.

### 🔴 FIXED — robots.txt was blocking the crawl that `noindex` depends on

`/account` and `/checkout` were listed in `robots.txt` **and** emitting
`robots: { index: false, follow: false }`. Those fight each other: the crawl
block stops Googlebot fetching the page, so it can never read the `noindex`.
The tag was unreachable and the URLs remained indexable-by-link.

Removed six entries from `src/app/robots.ts` — `/account`, `/checkout`, and
their `/en/` and `/es/` variants. Kept `/admin`, `/api`, `/shop-modern`,
`/en/admin`, `/es/admin`. A comment now explains why they must not return.

Verified live BEFORE removing: **all 12 account/checkout paths in both locales
emit `noindex`** (`/account`, `/account/sign-in`, `/account/sign-up`,
`/account/reset-password`, `/account/security`, the `/es/` mirror of each, plus
`/checkout` and `/es/checkout`) — sourced from `getAccountMetadata()` in
`src/lib/account-metadata.ts` and reaching the pages that lack their own
`generateMetadata` via each route's `layout.tsx`.

⛔ **`/admin` must stay blocked.** It only *appears* to carry `noindex` because
a logged-out request redirects to `/account/sign-in`; its own metadata is
`{ title: 'Admin - Products' }` with no robots directive.

### `/contact?item=` inquire links are now `rel="nofollow"`

Two links on the product page (`shop/[id]/page.tsx` lines 758 and 767) generate
one `/contact?item=<title>` URL per product per locale; Google had crawled
**127**. They canonicalise correctly to `/contact`, so this was crawl
tidiness — not a duplicate-content problem.

⛔ **Rejected: `Disallow: /contact?item=` in robots.txt** — the same mistake as
the `/account` bug above. Blocking the crawl would stop Google reading the
canonical that currently consolidates these into `/contact`, potentially
leaving them indexed URL-only and competing with the real page.

⛔ **Rejected: moving `item` to a URL fragment.** `/contact` reads the param
**server-side** (`contact/page.tsx:30`) and passes it to `InquiryForm` for
prefill; a fragment never reaches the server, so prefill would have to move
client-side — risking a working conversion path for a cosmetic gain.

`/contact` keeps **12 plain follow links**, including SiteHeader and SiteFooter
on every page, so nofollowing two product-page links costs it no internal link
equity. The form behaviour is unchanged — `rel` is a crawl hint, not navigation.

ℹ️ **Correction made during this session:** the 127 parameter URLs were first
called the likely cause of the 19 unindexed products. That was too strong —
they are ~1.2% of 10.4K crawl requests over 90 days on a ~400-URL site, and
crawl budget does not realistically bind below ~10k URLs. Treat the nofollow as
housekeeping, not a fix for the indexing gap.

### Request Indexing: 1 of 19, then daily quota exhausted

`bill-tompkins-...-coffee-pot-early-19th-century-55` ($2,993) was accepted —
"URL was added to a priority crawl queue." Every request after it returned
**Quota Exceeded**. ⚠️ The quota is **per site, shared across properties** —
the new Domain property returned the same error, so there is no workaround.
This corroborates that an earlier agent spent most of the day's quota.
**18 URLs still need requesting.**

### Search Console property added: `sc-domain:naplesestatejewelry.com`

A **Domain** property was created at the owner's request and **auto-verified**
via "Domain name provider" off the `google-site-verification` TXT already in
the `.com` zone — no DNS change was made or needed. It is a wider net (http +
https + www + all subdomains) than the URL-prefix property, which keeps all the
history. ⚠️ **Do not delete that TXT record** — it now verifies both properties,
in a zone that also carries live Workspace MX, root SPF and `p=quarantine`
DMARC.

⚠️ **GSC shows the identical "Oops, you don't have access to this property"
screen whether you lack permission OR the property was never created.** That
screen cost a wrong "access problem" diagnosis this session; the account was a
verified owner the whole time.

No conflicts among the three project properties. The `.co` change of address is
intact (`.co` → `.com`, started **August 2, 2026**, ~180-day window), `.co`
still shows 43 indexed pages all last crawled Aug 2–3 (pre-301, normal decay),
and the sitemap already surfaces in the new Domain property. Live 301s
re-verified path-preserving and one-hop.

### Built-in default hours corrected: Tue–Sat → **Mon–Sat** (owner opened Mondays)

Owner-confirmed 2026-08-27: **the showroom is open Mondays now.** The live site
was already correct (the admin-saved DB schedule renders Mon–Sat everywhere,
visible copy and `JewelryStore` JSON-LD alike). The repo was the stale part.

⚠️ **This was initially mis-reported as "your hours are wrong on the live site."**
The comparison was only ever against this repo's own records —
`PROJECT_OVERVIEW.md` and the `HOURS` constant — never against the Google
Business Profile, which is the only authority for that claim. The docs were
stale; the site was right.

`HOURS.days` in `business-location.ts` gains `'Monday'`. It is **only** the
fallback served when `shop_settings.store_hours` is null, malformed, or
unreachable — but a stale fallback would silently drop Monday from the site and
the JSON-LD on any DB defect, which is why it must track reality.

⛔ **Hours are admin-editable and the owner changes them on the fly.** The DB is
the source of truth. Do not read `HOURS` to answer "when is the store open", and
do not reintroduce day names into prose or metadata — the 2026-08-25 day-agnostic
prose sweep still holds (every remaining `Tue–Sat` in `src/` is a comment, zero
user-facing copy).

Eight test expectations updated to the new default. Seven were literal swaps
(`Tue–Sat`→`Mon–Sat`, `Martes a sábado`→`Lunes a sábado`, `Tuesday – Saturday`→
`Monday – Saturday`, the `openingHoursSchema` `dayOfWeek` array, the `hoursRows`
Monday row). ⚠️ **The eighth was structural:** `parseStoreHours`'s "tolerates
inverted times on a CLOSED day" case used **Monday as its closed-day example**.
With Monday open the premise was invalid, so it now uses **Sunday** — intent
preserved, not a literal patched over. Three `describe`/`it` names that said
"retired literals" / "historical default" were reworded, since they now pin the
CURRENT default rather than guarding a legacy guarantee.

ℹ️ Spanish day formatting was taken from the formatters' own output, not
guessed — `hoursLine` emits `Lunes a sábado, 11:00 a.m. – 3:00 p.m., o con cita`.

### Sitemap now submits BOTH locales (99 → 200 URLs)

Every public page exists in EN and ES, but until now **no `/es` URL was ever
submitted** — Spanish existed only as an `<xhtml:link rel="alternate">` inside
the English entry. Google supports that, but its documented pattern is one
`<url>` block per language version. The pages that were never submitted are the
ones ranking best (`/es/shop` **9.7** vs `/shop` 42.6; `/es/sell/cape-coral`
**5.3** vs 18.0; `/es/free-evaluation` **3.0**).

`sitemap.ts` now emits both locales via a `pushLocalized()` helper driven by
`LOCALE_PREFIXES = ['', '/es']`, and every entry carries the full bidirectional
alternate set including **`x-default`** — which the sitemap previously omitted
entirely (0 declarations) even though the HTML has always had it.

Generated output verified from the build, not assumed: **200 `<loc>` = 100 EN +
100 ES, perfectly paired** (0 EN without an ES twin, 0 ES without an EN twin),
**200 `x-default`**, **0 `noindex` legal leaks**, **0 `/en/` URLs**. EN
composition: 14 static + 6 city + 80 product. (Live was 99 when measured earlier
the same day; the extra product is ordinary inventory churn, not a defect.)

⚠️ **The `LEGAL_NOINDEX_PATHS` `continue` now skips BOTH locales**, which is
required — the six Spanish legal pages carry the same `noindex` as the English
ones (verified live). Missing that would have re-created the "Submitted URL
marked noindex" contradiction the 2026-08-16 batch cleaned up, doubled.

⛔ **No `/en` prefix is emitted.** `/en/*` is not a route — it 307-redirects to
the bare path, and those redirects are already 44 URLs of crawl noise.

ℹ️ Expect GSC's "not indexed" count to RISE after this deploys: ~100 newly
submitted URLs Google has not crawled yet. That is a reporting artifact of
submitting more, not a regression.

### Gate

Run after each of the two changes, independently: `tsc` clean · lint clean ·
**1176/1176 across 112 files** · build **456/456**. Built `robots.txt` body
verified byte-for-byte. `rel:"nofollow"` confirmed **exactly twice** in the
built SSR chunk `src_0coom2f._.js`. LF line endings preserved in both files.

## 2026-08-25 — Store hours + homepage banner DEPLOYED, and both exercised in production

Both features are **LIVE and validated by real owner use the same evening** —
this closes out the whole batch, including the one question the plan could not
answer locally.

**Deployed:** the 44-file batch (store hours, homepage banner, the day-agnostic
prose sweep, 5 memory docs). Gate before push, from a deleted `.next`: `tsc`
clean · lint clean · **1176/1176 across 112 files** · build **458/458**.
Staging synced with a read-and-verified 44-file dry run, 0 Extras/Mismatch/
FAILED, and a leak check clean against a 181-`.tsx` positive control.

**Post-deploy smoke check, production:** `/`, `/es`, `/shop`, `/contact`,
`/checkout`, `/shipping`, `/es/shipping`, `/about`, `/faq`, `/sitemap.xml` all
**200**; homepage exactly one `<h1>`; zero `Tue–Sat` left in any meta
description (the prose sweep landed).

### 🟢 The owner used BOTH panels, and production regenerated correctly

Read back from the live DB (`updated_at` 2026-08-26T03:43Z) and confirmed
against the rendered production HTML:

- **Store hours** — Wednesday closed, Tue/Thu/Fri/Sat 11:00–15:00. The Visit Us
  and footer lists both show `Wednesday — Closed`, and the JSON-LD emits
  `dayOfWeek: ["Tuesday","Thursday","Friday","Saturday"]` — i.e. the
  **non-contiguous grouping works in the wild**, exactly as unit-tested.
- **Homepage banner** — `enabled: true`, **`linkEnabled: false`**, blank
  eyebrow, message `"Closed on Wednesday, Aug. 26, Call w/ any questions!"` /
  `"Cerrado en 26 de Ag. ¡Llame si tiene alguna pregunta!"`. Production renders
  a `<div class="home-announcement">` with **0 anchors and 0 arrows** in both
  locales, and a single fragment (blank eyebrow ⇒ no `·` separator). The
  link-off path is now proven in production, not just locally.

### ✅ RESOLVED — `revalidatePath('/', 'layout')` works on Netlify's durable cache

This was the plan's one untestable-locally risk, with `export const revalidate
= 3600` documented as the fallback. **The fallback is not needed.** The owner's
saves propagated to the statically prerendered homepage in both locales without
any code change — hours, banner, and JSON-LD all regenerated. Do not add
per-page `revalidate` windows for this.

⚠️ **Note on the shipped copy:** at 51 (EN) and 52 (ES) characters both sit in
the 49–53 amber band — allowed, under the 53 hard block, but the band the panel
flags for a narrow-phone eyeball. They are more forgiving than the budget
assumes, because a single fragment carries no `·` separator and the link-off
state carries no `→`; the arithmetic leaves roughly 23–28px of slack at 320px.
Worth a real look on a phone if that copy stays up.


## 2026-08-25 — Admin-editable homepage banner (BUILT; ⚠️ needs SQL + deploy)

**The homepage announcement strip is now admin-editable** from Admin →
Settings → Homepage Banner (new panel, mockup approved before building).
Owner-confirmed scope: edit BOTH fragments (eyebrow + message), separate ES
fields that fall back to EN per field, a link on/off toggle **plus** an
editable destination, and a master show/hide switch.

**Storage**: new `home_banner jsonb` column on `shop_settings` (null = the
built-in promo copy). 🔴 **MANUAL SQL PENDING:
`supabase/home-banner-2026-08.sql`** (also folded into `shop-settings.sql`).

**The load-bearing constraint is length.** The strip is `white-space: nowrap`
at a fitted type clamp, so long copy OVERFLOWS instead of wrapping. The
2026-08-14 measurement recorded in `globals.css` (at 320px: ~304px usable, the
shipped ES copy 48 chars / 273.6px, EN 40 chars / 228.3px → ~5.66px per
character) is now **enforced rather than remembered**: `BANNER_SAFE_CHARS`
(48, measured-good) warns and `BANNER_MAX_CHARS` (53, the computed overflow
point) blocks — in the admin panel AND in `parseHomeBanner()`, so a
hand-edited row cannot break the header either. The budget applies per
locale.

**Architecture** mirrors the store-hours split: pure/client-safe
`src/lib/home-banner.ts` (shape, `DEFAULT_HOME_BANNER`, curated
`HOME_BANNER_LINK_OPTIONS`, `resolveHomeBanner()`, `parseHomeBanner()`, the
budget) + server-only `src/lib/home-banner-server.ts` (`getHomeBanner()`,
`unstable_cache`, tag `home-banner`, degrades to the default on any error).
New API `/api/admin/home-banner` (GET/PUT, requireAdmin, service client);
PUT validates per-field then `revalidateTag('home-banner', {expire: 0})` +
`revalidatePath('/', 'layout')`.

**Homepage render**: the strip is an `<a>` when it links and a plain `<div>`
when it does not — and the trailing `→` renders ONLY when it links, since the
arrow is the affordance that says "tappable". The hover/focus CSS in
`globals.css` was rescoped from `.home-announcement` to
`a.home-announcement` for the same reason: a static strip must not lift on
hover or take a focus ring. `banner={null}` when switched off —
`HomeHeroStack`'s `banner` prop is already optional, so the hero simply
starts at the carousel.

**Destination allow-list**: `linkPath` is validated against a curated list of
9 marketing routes (no admin/checkout/account/legal), stored locale-less with
`/es` prefixed at render. Tested against an off-site URL and `/admin` — both
rejected, so the column cannot smuggle in an open redirect.

**Gate**: `tsc` clean · lint clean · **1176/1176 across 112 files** (new
`home-banner.test.ts`: default byte-identity, visibility/link/ES-fallback
resolution, destination allow-list, the combined-length budget) · build
**458/458**. Dev-server check: the strip renders byte-identically to before
in EN and ES (link, both fragments, `·` separator, sr-only period, arrow);
`/api/admin/home-banner` unauthenticated → 401.

◻ NOT yet exercised in a browser: the link-off and banner-off render paths
(unit-tested, and TypeScript checks the JSX branch, but no visual pass) — the
home_banner column does not exist yet, so no admin save was possible. Check
those first after running the SQL.

**Also this session:** ✅ the owner ran `store-hours-2026-08.sql`
successfully. Verified against the now-migrated column: a null value degrades
to the Tue–Sat default byte-identically, and the JSON-LD still emits the
historical single spec.


## 2026-08-25 — Admin-editable store hours (BUILT + verified locally; ⚠️ needs SQL + deploy)

**The weekly showroom hours are now admin-editable** from Admin → Settings →
Store Hours (new panel, mockup approved before building). Per-day rows: each
of the 7 days has its own open/closed toggle and open/close times. Scope
decisions (owner-confirmed): per-day granularity; structural surfaces dynamic
+ prose reworded day-agnostic once; weekly schedule only (no holiday
overrides v1).

**Storage**: new `store_hours jsonb` column on the single-row
`public.shop_settings` (null = built-in default). 🔴 **MANUAL SQL PENDING:
`supabase/store-hours-2026-08.sql`** (also folded into the canonical
`shop-settings.sql`). Until it runs, every surface serves the historical
Tue–Sat 11:00–15:00 — verified byte-identical locally.

**Architecture**: `business-location.ts` hours formatters became pure
functions taking a `StoreHoursSchedule` param (`hoursLine`, `hoursSummary` —
replacing `hoursDaysLabel`/`hoursTimesLabel` — `hoursSegmentsFull`,
`hoursRows`, `openingHoursSchema`); hand-rolled time formatting keeps the
site's exact byte conventions (EN `11am`/`11:00 AM`, ES `11:00 a.m.` — NOT
Intl, which emits `a. m.`). `hoursRowsGrouped` deleted (zero call sites).
New server-only `src/lib/store-hours.ts`: `getStoreHours()` via
`unstable_cache` (tag `store-hours`, 300s, falls back to
`DEFAULT_STORE_HOURS` on any error). New API
`/api/admin/store-hours` (GET/PUT, requireAdmin, service client); PUT
validates per-field, then `revalidateTag('store-hours', {expire: 0})` +
`revalidatePath('/', 'layout')` — hours print in the footer on EVERY page, so
the sitewide bust is the honest one.

**Consumers made dynamic**: `ShowroomHours` (now async; footer, homepage +
contact Visit Us, About), the `[locale]/layout.tsx` JewelryStore JSON-LD
(module constant → `buildJsonLd(schedule)` per render; omits
`openingHoursSpecification` when all-closed), checkout pickup description
(server page passes `pickupHoursLine` prop to the client `CheckoutClient`),
product trust surfaces (same prop pattern), shipping policy EN + ES
(`spanishShippingSections()` factory extracted so the ES module constant no
longer freezes the hours line), and the order-invoice email (new
`formatPickupHours()`; the mailer + both admin previews pass live hours at
send/render time; the no-opts fallback stays byte-identical — asserted in
tests).

**Prose sweep**: ~14 hardcoded "Tue–Sat"/"martes a sábado" strings (meta
descriptions on 8 pages, homepage + FAQ answers feeding FAQPage JSON-LD,
About stat tile, root JSON-LD description) reworded once to day-agnostic
copy ("during showroom hours or by appointment") so they can never go stale.

**Gate (final tree)**: `tsc` clean · lint clean · **1159/1159 across 111
files** (new `store-hours-format.test.ts`: byte-identity on the default
schedule, segment compression, schema grouping, `parseStoreHours` matrix) ·
build **457/457**. Dev-server checks: default hours byte-identical on
`/`, `/es`, `/checkout`, `/shipping`, `/es/shipping`; JSON-LD emits the
historical single spec; `/api/admin/store-hours` unauthenticated → 401;
zero references to the deleted helpers remain.

◻ NOT yet exercised: an actual admin save (needs the SQL), and the
post-deploy `revalidatePath('/', 'layout')` behavior on Netlify's durable
cache (fallback documented in DECISIONS: add `revalidate = 3600` to
hours-consuming pages only if a static page proves sticky).


## 2026-08-25 — Hero-freeze batch deployed; Netlify "errors" identified as webhook 499s

**The weak-GPU hero-freeze batch went live.** Staging was re-synced first (dry
run queued exactly the expected 12 files; 12 copied / 0 Extras / 0 Mismatch /
0 FAILED; follow-up dry run 0; leak check clean against a 179-`.tsx` positive
control — full evidence in `TASKS.md`). The owner copied to the repo folder,
pushed, and Netlify published ~9:42 AM. Owner confirmed the live site looks
normal on a normal machine. ◻ The weak-GPU desktop check — the point of the
batch — is still pending (owner will check later).

**Post-deploy scare investigated and closed the same morning.** The owner saw
~24% "Errors" in Netlify Observability and asked whether it was normal.
Checked in the Netlify dashboard (real Chrome session), filtered by status
code rather than trusting the rollup:

- **Every "error" in the last hour was `499 Client Disconnected` on
  `POST /api/webhooks/ebay-account-deletion`** (38 of 38) — eBay's
  compliance-notice sender hangs up when our response takes >~1s (slow
  responses 0.9–2.9s; fast ones 200). Zero server errors in the window.
- Over 24h: **794 client errors in a perfectly even drumbeat**, identical
  before and after the deploy — pre-existing, and the deploy (client-side
  carousel code) could not touch the webhook path anyway.
- The only 5xx in 24h were 6 requests, all pre-deploy: 4 bot `POST /contact`
  500s (~1/day background spam at the page route — the real form posts to
  `/api/contact-message`), one scanner probe of `/sitemap.ols.xml`, one
  `/_next/image` 502 blip.
- Why the % swings: the 499 cadence is constant while real traffic varies, so
  QUIET hours show a HIGHER error percentage (23.87% of 155 vs 10.67% of
  375). "Non-browser 89.7%" is the same story — webhooks, scanners and RSC
  prefetches dominate raw request counts.

No code change needed or made. The finding is filed as an ℹ️ note under the
existing 🟡 eBay `account_deletion` item in `TASKS.md` (same webhook, same
latent-priority bucket; an ack-first handler would clear the 499s cosmetically).

## 2026-08-24 — Weak-GPU hero freeze: FPS watchdog + compositor housekeeping

Owner report: the homepage carousel was very choppy on an older desktop, and it
stayed choppy after load settled — confirmed weak GPU. Audited first (no code),
then built with the owner's explicit choices: **freeze the ring on machines
that can't keep up** + the housekeeping batch.

**Why freezing is the only honest fix:** the spinning ring re-composites 8–10
large clipped 3D layers every frame (desktop cards are
`--cardW: clamp(26em, 29vw, 36em)` scaled ×1.42, each with
`border-radius` + `overflow: hidden` forcing a clip mask per layer; live admin
settings run `visibleCountDesktop: 12` with 8/10/10-item lineups, so every
lineup item is on its ring). Spin SPEED is irrelevant — the transform changes
every frame at any speed, so "slow it down" keeps the identical per-frame GPU
cost. Measured groundwork from 2026-08-06 already ruled out the JS (per-frame
writes are write-on-change; 1 rAF loop at rest).

**1. FPS watchdog → freeze** (`src/lib/hero-frame-guard.ts`, wired into
`carousel/components/Carousel.tsx`):

- Runs inside the existing rAF `sample()` loop — no new loop. Warm-up ignores
  the first 4s of deltas (AVIF decode + reveal blur jank on EVERY machine);
  deltas > 250ms are discarded as gaps (hidden tab, paused pane), not slow
  frames.
- Trips on a **median > 40ms (~25fps) across a 60-frame tumbling window** —
  median so GC hiccups can't trip it; 40ms so an honest 30Hz display (33ms)
  and healthy mid-scroll crossings (~16.7ms median) never do.
- On trip: `freezeHero()` latches (module flag + `sessionStorage
  nej-hero-frozen`) and the carousel takes the existing `paused` path — CSS
  animation paused, loop stopped, cards still spread (mount-time `sample()`
  stamps facings/z-index, verified 13 front-facing cards on a frozen ring).
  Scroll handover between panes still works: pane translates are cheap
  single-layer moves; only the rings inside stop spinning.
- Siblings converge by reading `isHeroFrozen()` per frame — but only a genuine
  trip WRITES the latch, so `?heroFreeze=1` (force-preview) can never latch
  itself permanent. `?heroFreeze=0` disables the guard AND ignores the latch,
  for A/B on the affected machine itself.
- One-way latch per session: later page views freeze immediately instead of
  re-janking through a measurement window.

**2. prefers-reduced-motion now fully stops the ring** (was slowed to 128s —
which still re-composited every frame). CSS `animation-play-state: paused`
covers pre-hydration; `Carousel.tsx` folds the same media query into the
freeze path because the visibility observer's inline
`animationPlayState = 'running'` would otherwise stomp the CSS rule after
hydration. Trade accepted: if a lineup ever exceeds `visibleCount` again, a
frozen ring never cycles the extra items for reduced-motion users (the marquee
made the same trade when it removed repeats).

**3. CustomerReveal releases `will-change` after the reveal**: new `done`
state stamped ~800ms after `visible` (timeout, not `transitionend` — the
transition can be skipped entirely under hidden-document or reduced-motion).
`done` has NO CSS rules on purpose; natural styles equal the transition's end
state. ⚠️ `done` had to join `revealElement`'s early-return guard or the
MutationObserver re-sweep would restamp settled elements `pending` (opacity 0)
and blank the page. Verified: 8 elements settle to `done`, computed
`will-change: auto`, and the testimonial stretched-link overlay still covers
its card (hit-test at card center returns `a.testimonial-google-link` — the
containing-block risk was pre-cleared: `.testimonial-card` has its own
`position: relative`).

**4. Testimonial marquee pauses offscreen**: new `TestimonialMarqueeBand`
client island (IO toggling `data-marquee-paused`, no state, no re-render; CSS
rule does the pausing). Attribute + rule rather than inline style because an
inline `'running'` would override the hover/focus pause rules. The "marquee
movement is pure CSS" decision stands — the island adds only an off switch
with zero per-frame cost. Verified: paused at load (band below fold), resumes
scrolled into view, re-pauses back out.

Files: `src/lib/hero-frame-guard.ts` (new),
`src/lib/__tests__/hero-frame-guard.test.ts` (new, 11 tests),
`carousel/components/Carousel.tsx`, `carousel/components/Carousel.module.css`,
`src/components/layout/CustomerReveal.tsx`,
`src/components/home/TestimonialMarqueeBand.tsx` (new),
`src/components/home/TestimonialsSection.tsx`, `src/app/globals.css`.

Gate on the final tree from a deleted `.next`: `tsc` clean · `lint` clean ·
**1136/1136 across 110 files** · build **456/456 static pages**. Browser
verification (dev): default = pane A running / B+C paused / no latch;
`?heroFreeze=1` = all 3 rings paused, latch NOT written; reveal settles to
`done`; marquee pause/resume both directions. ⚠️ NOT verified on the actual
weak-GPU desktop — that is the deploy-time check.

## 2026-08-24 — Supabase auth email moved off the built-in mailer onto Resend SMTP

Found while closing out the bot-gate session: **Supabase auth emails
(confirmation, password reset) had always used Supabase's built-in email
service** — generic sender, a-few-per-hour rate cap, and the dashboard's own
"not meant for production apps" warning. Real customers' confirmation emails
were the exposure, not bots (the bots' emails never touched Resend — a silver
lining of the old setup).

⚠️ **The ordering mattered:** this was deliberately done AFTER the Turnstile
gate went live. Custom SMTP before the gate would have let every bot signup
fire a Resend send to a stranger from the `.com` domain.

Configured (Supabase → Authentication → Emails → SMTP Settings): host
`smtp.resend.com`, port 465, username `resend`, sender
`"Naples Estate Jewelry" <noreply@naplesestatejewelry.com>`, min interval
60s. Password is a NEW Resend API key `supabase-auth-smtp` — **sending-only,
scoped to naplesestatejewelry.com** — created for this and pasted by the
owner (write-only once saved; rotate, don't copy). Enabling custom SMTP also
raised Supabase's email cap to 30/hour (adjustable).

**Verified end-to-end:** a recovery email was triggered through the
service-role admin path (`POST /auth/v1/recover` with the service key —
bypasses the captcha gate, which correctly blocks the anon path) and Resend's
log shows it **Delivered** to the owner's mailbox with the branded From
address. Resend email id `2015dee4-ce30-42fb-b03e-45dd9c285207`.

## 2026-08-24 — Turnstile gate ACTIVATED and verified (and the Browser-pane crash)

Continuation of the entry below. The full activation ran end-to-end:

- **Cloudflare**: widget "Naples Estate Jewelry auth" created via the owner's
  Chrome (hostnames `naplesestatejewelry.com` + `localhost`, Managed mode,
  no pre-clearance). Site key `0x4AAAAAAEa0eMDYdUm0JTws`.
- **Netlify**: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` added (all scopes/contexts).
- ⚠️ **The first "deployed" push was stale** — the owner pushed the staging
  folder from before this batch, so `main@83ea9f3` had zero Turnstile code
  (proved by grepping every live `_next` chunk and the CSP header). The
  staging robocopy dry-run showed exactly the session's 10 files; they were
  copied (file-by-file after the `/MIR` write was permission-blocked), the
  re-run dry run read 0 remaining, and the owner pushed `main@94fe20c`
  ("turnstile update").
- **Live-bundle verification, fully static**: chunk `1tjkow_9u70wi.js`
  contains the Turnstile code AND the exact site key; the production CSP
  header carries `challenges.cloudflare.com`. curl only — no JS executed.
- **Owner** pasted the secret in Supabase (Attack Protection → CAPTCHA →
  Turnstile) and saved.
- **Negative controls (all pass)**: tokenless POSTs to `/auth/v1/signup`,
  `/auth/v1/token?grant_type=password`, and `/auth/v1/recover` each return
  **400 `captcha_failed`** — the bots' exact call path, plus the
  reset-email-cannon path, both dead.

🔴 **The Browser-pane crash, twice, forcing an app reinstall:** loading the
live sign-up page in the in-app Browser pane crashed the Claude desktop app
both times it was tried — the first real-key page loads ever attempted there.
Cloudflare's own analytics confirm it: 2 challenges issued to source browser
"**Electron**", 0 solved. The always-pass TEST key used in local dev never
crashed anything, so dev testing does not predict this. ⛔ Durable rule (also
in auto-memory): never load real-Turnstile pages in the Browser pane or any
automated browser; verify with curl (bundle grep + CSP header) and the
owner's own eyes.

Remaining: one human sign-in on the live site; then the Phase 2 hardening
items in `TASKS.md` (confirmed-email filter for the marketing audience, auth
rate limits, unconfirmed badge, SMTP check).

## 2026-08-24 — Bot-signup audit: five bot accounts deleted, Turnstile gate built (NOT YET ACTIVE)

Five bot accounts (random-consonant names, dot-permutation Gmail addresses,
one every ~3 hours: `poo.re.don@`, `d.oc.to.r.r.it.a.st.arri.tt@`, `cj_slip@`,
`damont.u.r.l.ey.676@`, `enclaved@swva.net`) were deleted from the admin Users
page, each verified by name in its confirmation dialog before deleting. Post
state: 3 accounts / 3 reachable / 1 admin.

**Root cause of the exposure:** sign-up calls `supabase.auth.signUp()` from
the browser with the public anon key, so bots POST JSON straight to Supabase's
`/auth/v1/signup` — no route of ours, no edge function, and none of the
2026-08-22 `spam-heuristics.ts` layer is in that path. The profile trigger
then creates a `profiles` row (confirmed or not) with `marketing_opt_out =
false`, so every bot lands in the marketing audience as "Reachable"
(`buildMarketingAudience()` never checks email confirmation — still true, the
Phase 2 filter is open in `TASKS.md`).

**The fix built this session — Cloudflare Turnstile on Supabase Auth,
deployed inert:**

- New `components/account/TurnstileWidget.tsx` — singleton script loader,
  explicit render, single-use-token reset handling, ES/EN. Renders NOTHING
  and sends no token while `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is unset, so this
  deploy changes zero user-facing behavior.
- Wired into all four client auth calls: sign-up (`signUp` + its
  existing-account reset offer), sign-in (`signInWithPassword`, plus a
  friendly captcha error string), reset-password request form
  (`resetPasswordForEmail`). Submit buttons gate on a token only when the
  site key is configured. Every auth failure path calls `reset()` because
  Turnstile tokens are single-use.
- The reset-password UPDATE form (authenticated recovery session) is
  deliberately not gated.
- CSP: `https://challenges.cloudflare.com` added to `script-src` and
  `frame-src` in BOTH `next-app/next.config.ts` and root `netlify.toml`.
- `ACCOUNT_SETUP.md` documents the new env var and the activation order.

**Enabled-state verified locally, not just the inert state:** with
Cloudflare's universal always-pass test key in `.env.local` (removed after),
the script loaded through the new CSP, the widget rendered on sign-up and
sign-in (EN and ES), minted a token, and the submit gating released. The
signed-out reset request form was verified by pattern only (an admin session
forces update mode locally).

**Gates:** `tsc` clean · `lint` clean · **1125/1125 across 109 files** ·
build **456/456 static pages**.

⛔ **Activation order is load-bearing** (see `TASKS.md`): deploy + Netlify
site key FIRST, Supabase CAPTCHA toggle LAST. The toggle makes GoTrue demand
a token on every auth call, so flipping it before the code ships breaks
sign-in for everyone.

## 2026-08-24 — Session close: everything deployed, verification record

Two deploys today. The five-batch release (cookie/language fix, order-email
fixes, pickup block, homepage Visit Us rebuild, contact-page match + landmark
removal + dev warning filter), then the invoice heading fix.

**Gates run on the final tree, from a deleted `.next`:**

```
npx tsc --noEmit      clean
npm run lint          clean
npx vitest run        1125/1125 passed (109 files)
npm run build         456/456 static pages
```

**Production verified after both deploys** — full evidence table in
`CURRENT_STATUS.md`. Headline items: the reported cookie/language bug exercised
as a user in both directions with the negative control passing; 7–9 routes 200;
one `<h1>` per page; every JSON-LD block parsing; CSP `frame-src` intact so the
maps render; zero console errors on production.

**Staging:** synced after every batch via the documented robocopy procedure
(dry run → count sanity-check → copy → 0-remaining re-verify → leak check
against a 177-`.tsx` positive control). Ends the session at **0 to copy**.

**A real pickup invoice was sent** to `info@naplesestatejewelry.com` from
production admin, which is what surfaced the manual-order trap recorded below.

◻ **Still unexercised, all first-real-use:** no order email has been sent by a
real customer transaction; the pickup block has not been seen in Outlook
desktop; the new layouts have not been seen on real phone hardware; PSI has not
been re-run (⛔ and single runs must not be reacted to).

## 2026-08-24 — Invoice email heading 28px → 20px (DEPLOYED)

Owner, after seeing the real invoice land: the main title was much too big. It
prints the SUBJECT — "Invoice INV-20260824-ZCW89 from Naples Estate Jewelry" —
which is a generated sentence, not a short label, so at 28px it wrapped to
**four lines** and filled a phone screen before any content. Now **20px** with
line-height 1.3, which renders it in two.

Extracted as `SUBJECT_HEADING_PX` in `order-invoice-email.ts` so the value has
one place and carries its own reasoning.

ℹ️ **The fulfillment email deliberately stays at 24px** — its heading is the two
words "Order Update" and cannot wrap, so it has none of this problem.

⚠️ **A mistake worth recording:** the first attempt added a `{/* … */}` JSX
comment beside the `<h1>`. That block is a **template literal building an HTML
string**, not JSX, so the comment would have been printed verbatim into every
invoice email. Caught before running anything. When editing these builders,
remember they are strings — explanation goes in a JS comment outside the
literal, which is why the constant exists.

Gate: `tsc` clean · `lint` clean · **1125/1125** · build **456/456**.

✅ **Deployed 2026-08-24** in a second release after the day's main deploy.

## 2026-08-24 — Pickup block sent for real, and a manual-order trap found

Owner asked for a test receipt to check the pickup block in a real mail client,
and signed in so it could be driven through his own Chrome.

**Sent.** A temporary manual order was created with **Delivery Method = Pickup**
(customer "Pickup Block Test", `info@naplesestatejewelry.com`, one $1,040 item,
$0 shipping, total $1,102.40), its email previewed, sent, and the order then
deleted. The admin preview and the delivered email both show the block as
designed:

```
PICKUP LOCATION
6240 Shirley St, Ste 104
Naples, FL 34109
inside Sharon Lynch Collections
──────────────────
HOURS
Tuesday - Saturday, 11:00 AM - 3:00 PM
or by appointment
```

ℹ️ It sent as an **Invoice**, not a Receipt, because the order was left UNPAID
deliberately — see the trap below. The pickup block, footer, phone and
shipping-method label render identically either way; only the heading and the
"paid in full" line differ.

### 🔴 TRAP — creating a manual order takes the product OFF the public shop

**`CREATE MANUAL ORDER` immediately flips the chosen product to `PENDING
PAYMENT`**, which removes it from the public gallery and its product page. This
is not obvious from the form, and the order does not have to be paid for it to
happen. During this test, live product **#3 (10K Gold 5mm Hollow Cuban Link
Chain Necklace, $1,040)** was pulled from the shop the moment the order was
created.

⚠️ **The first check for this gave a FALSE ALARM in the other direction too:**
`/shop` did not contain the title, but `/shop` is paginated, so its absence
proved nothing. And the admin product list defaults to a **`Status = Available`
filter**, so the product simply vanished from search rather than showing a
changed status. Clear the filter to see the truth.

✅ **The recovery path is built in, and it is the order detail page's
`RESTORE ITEM TO INVENTORY` button** — "restored to available inventory. The
order status and payment record were left unchanged." Use it BEFORE deleting the
order; deleting alone was not relied on to release the item.

**Verified restored:** product back to `AVAILABLE`, marketplace columns still
`ACTIVE` / `LIVE` (eBay and Etsy were never delisted), and the public product
page `/shop/10k-hollow-cuban-link-chain-necklace-01` serves with **Add to Cart**
and no SOLD badge.

⛔ **The order was deliberately NOT marked paid.** Marking a manual order paid is
what fires the sold/delist hooks, which would have withdrawn a real listing from
eBay and Etsy for a throwaway test. If a genuine "Receipt" heading is ever
needed, understand that cost first.

ℹ️ Residue, all intended: the temp order sits in the recycle bin (now 19), and
its email history row records the send.

## 2026-08-24 — All five batches DEPLOYED, and verified on production

Owner deployed the synced staging copy. Post-deploy verification below; nothing
broke. No SQL was outstanding in any batch.

**The bug that started the session was re-exercised as a user on the live site:**
accept the cookie banner, switch EN→ES — it stays gone; switch ES→EN — still
gone. ⚠️ **Negative control also run on production**: with consent cleared, a
language switch still shows the banner in Spanish and does not stamp the gate
attribute, so the fix does not over-hide.

**Everything else checked:** 8 routes all 200; exactly one `<h1>` on each of 9
pages; every JSON-LD block parses on those 9 plus 3 product pages (`JewelryStore`
+ `Product` + `BreadcrumbList` intact); CSP `frame-src` still carries
`www.google.com` and `maps.google.com` so the maps render; **zero console errors
on production**, including across two locale switches; homepage Visit Us at
504/504 two columns with 7 hour rows, 4 chips, both buttons and a still-lazy map;
contact panel likewise with its `<address>` retained and 0px overflow; the
**Today** badge on Monday reporting `America/New_York` on both pages and in
Spanish (`Lunes`/`Hoy`); `/api/metal-prices` returning live spot; `/shop`
rendering 48 cards and 91 prices.

⚠️ **The sitemap reads 105 where the 2026-08-17 note says 107 — not a
regression, and worth recording so nobody "fixes" it.** Composition is **85
product + 20 static**; the static count is unchanged, so the delta is two fewer
PRODUCT urls — two items sold in the intervening week. No route or sitemap code
changed this session and the build prerendered the same 456 pages.

◻ **Still unexercised, all first-real-use:** no order email has actually been
SENT through the new templates; the pickup block has not been seen in a real mail
client (Outlook especially — the panel is a `<table>` for its sake); the new
layouts have not been seen on real phone hardware; PSI has not been re-run
(⛔ and single runs must not be reacted to).

## 2026-08-24 — "Encountered a script tag while rendering React component" silenced sitewide

Owner report: this console error keeps appearing in dev. Fixed by mounting the
guard that **already existed for it** at the layout level. One line of real
change; the value is in what the investigation ruled out. No SQL.

**What it is.** React 19 logs a dev-only error for any `<script>` it renders on
the client, and it re-creates those fibers on client renders, so the message
fires during ordinary navigation. The scripts are correct — the HTML parser
executes them on a real page load, which is exactly what the pre-paint
`--app-vh` token and the cookie gate need.

✅ **It never reaches visitors.** Verified against a real production build
(`next start`): **zero console output of any kind**, including across a locale
switch. Production React does not emit this warning.

**The fix.** `components/shop/ScriptTagWarningGuard.tsx` was added in an earlier
session for the shop list page's anti-flash script, with the research already
done (facebook/react#34008, shadcn-ui/ui#10104 — the same filter their docs
recommend for next-themes). It is now mounted in `[locale]/layout.tsx`, so it
covers the layout's own `<head>` scripts and the JSON-LD on eight routes. The
shop-page mount is left in place and is a harmless no-op — the patch is
idempotent behind `__nejScriptTagWarningPatched`.

⚠️ **Verified the filter is narrow**, since a console patch that swallows real
errors would be far worse than the warning: after the change a plain
`console.error` and an `Error` object both still appear, and only the one exact
message is dropped. It is `NODE_ENV === 'development'` only.

### Two fixes tried, measured, and rejected — do not repeat them

1. ⛔ **`next/script` with `strategy="beforeInteractive"`.** The obvious
   "official" answer, and it is **wrong here**. Reading the built HTML shows it
   does not emit an inline script at all — it emits a `self.__next_s` queue push
   that Next's runtime runs AFTER first paint. That reintroduces both the
   `--app-vh` layout jump and the cookie-banner flash. Caught only because the
   built output was inspected rather than the docs trusted.
2. ⛔ **Emitting the scripts as raw HTML** so React never creates a script
   fiber. It genuinely works, but no element valid inside `<head>` can carry raw
   innerHTML (`<template>` is inert, `<noscript>` is not parsed when scripting
   is on), so it forces the pre-paint scripts AND the JSON-LD out of `<head>`,
   and it only silences the warning if all eight routes' JSON-LD is converted
   too. Built and tested end-to-end, then reverted in favour of the existing
   guard.

A third change — making the language switch a full document navigation — was
also built and reverted: it is a real document load (proven with a
non-surviving `window` marker), but it did **not** stop the warning, so it was
not worth changing navigation behaviour for.

### Traps worth keeping

⚠️ **The MCP console reader's buffer is cumulative across navigations**, and
stale tabs from a previous dev server keep reporting into it. Several readings
during this investigation were contaminated that way — one "fix" looked like it
had worked and had not. Every conclusion here was re-taken in a **freshly
created tab** against a **freshly started server**.

⚠️ **Browser errors forwarded to the dev server log can arrive AFTER the next
request line**, so log ordering is not proof of which document logged them.

**Gate, from a deleted `.next`:** `tsc` clean · `lint` clean · **1125/1125
across 109 files** · build **456/456 static pages**. Built HTML re-checked: both
pre-paint scripts are raw inline `<script>` in `<head>`, no `__next_s` queue,
JSON-LD still in `<head>`.

## 2026-08-24 — Landmark dropped from the Visit Us blocks; contact page matched to the homepage

Two owner requests, one change. No SQL.

**(1) "inside Sharon Lynch Collections" removed from the homepage Visit Us
block** — from both places it appeared there: the supporting line under the
address (now just `Naples, FL 34109`) and the orienting sentence in the right
column, which now reads "…with parking right at the door" instead.

**(2) The contact page's `VisitUsPanel` rebuilt in the same two-column format**
as the homepage: eyebrow → `<h2>` → address → seven days of hours with the Today
badge → the four feature labels → Get Directions + phone buttons, with the
orienting sentence, map and home-visits note in the right column. It was a
centred single column with a two-line grouped hours list.

The two blocks are now the same shape on purpose — a visitor moving between them
should not have to re-learn where to look. Both components say so; keep them in
step.

⚠️ **The landmark is now retired from three surfaces** (order-email footer,
homepage, contact). `VisitUsPanel` had carried an explicit comment calling it
load-bearing — *"Do not trim it to just the street address"* — because the sign
out front is the other business's. That is an override, not an oversight, and
both the comment and `DECISIONS.md` now record it as such. **`DECISIONS.md`
carries the full list of the eight places it still appears**, so a future sweep
does not have to rediscover them.

⚠️ `wayfindingSentence()` is no longer used by the contact page but is **still
live on About** — it was not deleted.

**Gate, from a deleted `.next`:** `tsc` clean · `lint` clean · **1125/1125
across 109 files** · build **456/456 static pages**.

### Two things the guards caught, worth recording

🔴 **`ultrawide-layout.test.ts` failed the first attempt.** The rebuilt panel
used a hand-rolled wide `div`, and every large canvas must opt into an
ultra-wide tier. The fix was the right one anyway: use `PageContainer
max="content"`, the shared component that carries the opt-in — and the same one
the homepage block uses.

⚠️ **Then it failed a SECOND time on the comment explaining the first fix.**
That guard scans raw source and does **not** strip comments, so naming the raw
Tailwind width class in prose trips it. Same family as the recorded trap that
"Tailwind's scanner reads comments". The comment is now worded around it and
says why.

### The Today badge proved itself in the wild

The date rolled from Sunday to Monday mid-session. The pages were **prerendered
the previous day**, and the badge moved to Monday on reload — which is precisely
the failure a server-rendered "today" would have shipped. Combined with the
UTC-said-Monday-while-Naples-said-Sunday observation from when it was built,
both halves of the design are now confirmed against reality rather than only
against tests.

**Verified:** contact page desktop two columns at 512px each, seven rows, badge
on the correct day, four chips, both buttons, map still `loading="lazy"`, and a
real `<address>` element retained. **Spanish at 320px: 0px horizontal overflow**,
single column, times pinned to the container edge, every chip on one line, map
286px inside a 288px column. Landmark confirmed absent from both panels; the
only visible occurrence left on `/contact` is the sitewide footer.

## 2026-08-23 — Homepage "Visit Us" rebuilt as a two-column block

Owner supplied a reference layout (a Naples restaurant's location section) and
asked for the homepage CTA reformatted to match. **Mocked up and approved
before implementation**, with four decisions answered explicitly. No SQL.

**Was:** one narrow centred stack — eyebrow, phone number as the headline, a
sentence, address, two grouped hours rows, square map.
**Now:** two columns. Left carries eyebrow → `<h2>` → address → all seven days
of hours → four feature labels → Get Directions + phone buttons → email. Right
carries an orienting sentence and the map.

**The four calls, all owner-approved:**

1. ⛔ **The address leads; the phone is a button.** This REVERSES the recorded
   rule that the details "must not out-weigh the phone number this section
   exists to show". Right when there was no storefront; wrong now that there is.
   Recorded in `DECISIONS.md` so it is not "fixed" back later.
2. ✅ **A "Today" badge**, built properly — see below.
3. ✅ **Four feature labels**, each traceable to existing site copy. ❌ "Free
   parking" left out: true, but the owner's call is that it is assumed in that
   area.
4. ✅ **All seven days** instead of the grouped pair. The grouped form only
   existed because one narrow column could not spend seven rows without pushing
   the map off the fold; the second column pays for it. The code comment there
   had already anticipated this exact switch.

**The "Today" badge is the part with real depth.** `ShowroomHours` had
deliberately shipped without one, and both of its reasons still hold, so the
badge is opt-in (`highlightToday`, homepage only — the footer's copy stays a
pure server component) and:

- Renders a `false` **server snapshot** through hydration via
  `useSyncExternalStore`, then swaps to the client value. Prerendered pages mean
  a server-rendered "today" would be the BUILD date.
- Reads **`America/New_York`**, never the visitor's clock.

⚠️ **Not theoretical — caught live while building it: UTC said Monday while
Naples said Sunday**, and the badge correctly marked Sunday. A naive
implementation is wrong for several hours of every day. Test-pinned with that
exact fixture, plus both sides of DST.

⚠️ **`useSyncExternalStore`, not `useState` in an effect.** The first draft used
the effect form; `npm run lint` rejected it (`react-hooks/set-state-in-effect`).
The rule was right — the store API is the correct one for a value the server
cannot know, and it cannot mismatch during hydration.

⚠️ **`dayKey` is separate from `day` on `HoursRow` for a reason:** `Intl`
returns English weekday names, so a Spanish row labelled "Domingo" could never
match one. Without the split the badge would silently never appear on `/es`.

**Other structural notes:**

- The section is now `max="content"` where it was `narrow` — the width IS the
  feature.
- It finally contributes a real `<h2>`; it previously opened on a styled `<p>`
  and a phone-number `<a>`, contributing nothing to the page outline.
- New `.dark-button` in `globals.css` (ink counterpart to `.gold-button`, same
  geometry so a row of the two aligns). Two equal-weight outline pills would
  have made the section ask which to press.
- ShowroomMap is **unchanged**: still square, still lazy, both recorded
  decisions. It only grew to fill the column (`maxWidth="34rem"`).
- The layout borrows the reference's STRUCTURE, not its typography — Caslon and
  Hanken throughout, or the section would stop looking like the site.

**Gate, from a deleted `.next`:** `tsc` clean · `lint` clean · **1125/1125
across 109 files** · build **456/456 static pages**.

**Browser-verified:** desktop two columns at 504px each, real `<h2>`, seven
rows, badge on Sunday reporting `America/New_York`, four chips, both buttons
with correct `href`s, map still `loading="lazy"`. Mobile 375px collapses to one
column with **0px horizontal overflow**. **Spanish at 320px** — the worst case
this repo always checks — also 0px overflow, badge localized to "Hoy" on
Domingo, landmark holding one line inside its container.

⚠️ **One console red herring, confirmed not ours:** `useState is not defined` in
`ShowroomTodayBadge` appeared in the buffer — it was the intermediate state
during the rewrite, still in a cumulative buffer alongside `webpack-hmr`
failures from while the server was stopped for the build. A clean tab shows
**zero console messages** and the badge working.

◻ **Undeployed**, with the batches below.

## 2026-08-23 — Pickup details become a laid-out block, not a run-on sentence

Owner request, following the order-email batch below. The pickup receipt read as
one paragraph: *"Your payment has been received in full — thank you. Pick up at
6240 Shirley St, Ste 104, Naples, FL 34109 · inside Sharon Lynch Collections.
Tue–Sat 11am–3pm, or by appointment. Call or text us at…"* — the address a buyer
actually needs was the least findable thing in it. **Design was mocked up and
owner-approved before implementation.** No SQL.

**Now three beats:** the payment sentence, a bordered *Pickup Location* panel,
then the contact line.

```
PICKUP LOCATION            11px letterspaced caps
6240 Shirley St, Ste 104   14px
Naples, FL 34109
inside Sharon Lynch Collections   13px muted
──────────────────────────
HOURS
Tuesday – Saturday, 11:00 AM – 3:00 PM
or by appointment          muted
```

❌ **The business name is deliberately NOT a line in the block** (owner call). On
an envelope it would lead; in an email *from* that business it only pushed the
street address down. Test-pinned so it does not creep back.

**Design choices worth keeping:**

- The panel reuses this email's existing tokens — `#fbfaf5` fill, `#eadfbd`
  hairline, the same 11px letterspaced caps as the Ship-to block — so it reads
  as that block's sibling rather than a new component.
- The landmark renders **quieter** than the street lines: it is a finding aid,
  not a postal line. It stays, because the sign on the door is another
  business's name.
- "or by appointment" sits under the hours in muted text — it qualifies them
  rather than being a second set.
- ⚠️ The panel is a **`<table>`**, unlike the `<div>` Ship-to block it mirrors:
  Outlook's Word engine drops padding and background on a block-level div, which
  would collapse it to unstyled text in the client most likely to be open on a
  desk. The inner hairline stays a div, a construct already proven here.

**Shape change:** the pickup details moved out of the flat `note` string into a
new `InvoicePickupBlock` on `InvoiceEmailContent`, plus a `contactNote`. Kept as
DATA, not a pre-formatted string, because the HTML and plain-text bodies lay it
out differently and a joined string forces one to unpick the other's formatting.
`note` is now the opening prose only, and is **empty on an unpaid invoice** —
the block must not ride on it, which is test-pinned.

⚠️ **The admin email preview was updated too** (`OrderDetailPanel.tsx` rendered
`content.note` directly). Without that it would have silently stopped showing
the address the buyer is given — a preview that lies is worse than no preview.

Every string still comes from `business-location.ts` (`streetLine`, `cityLine`,
`landmarkPhrase`, `hoursDaysLabel`, `hoursTimesLabel`, `byAppointmentLabel`).
⛔ Do not reintroduce `addressWithLandmark()` here — it joins the landmark onto
the address, which is exactly what this block splits apart.

**Gate, from a deleted `.next`:** `tsc` clean · `lint` clean · **1117/1117
across 108 files** · build **456/456 static pages**.

Verified by rendering the real email and measuring it in a browser at a 340px
phone column: all seven lines stack on their own rows (tops 17/44/65/88 →
132/154/175), fill `#fbfaf5` and hairline `#eadfbd` resolve, the landmark
renders at 13px `#746b5b` against the address's 14px `#1d1a14`, and nothing
wraps. Plain-text output read directly and matches the approved mockup.

◻ **Undeployed**, with the two batches below.

## 2026-08-23 — Order-email fixes: footer landmark, wrapping phone, "Shipping method: Shipping"

Three owner reports from a real receipt, all in the customer-facing order emails
(invoice/receipt **and** fulfillment updates, which share the footer). No SQL.

**(1) The footer named the shared suite.** `buildOrderEmailFooterHtml` used
`addressWithLandmark()`, printing `… Naples, FL 34109 · inside Sharon Lynch
Collections · (239) 404-8505`. Now `addressOneLine()`.

⚠️ **Deliberate asymmetry, do not "finish the job" later:** the PICKUP sentence
in `order-invoice-email.ts` STILL carries the landmark, because that one is
directions — the sign on the door reads Sharon Lynch Collections, and a buyer
being sent to collect an order needs it (the reason it was added 2026-08-17).
The footer is a contact block, where it was only length. Test-pinned in both
directions.

**(2) The phone broke across lines** — "(239)" on one line, "404-8505" on the
next, which is unreadable and un-dialable. New `pinPhoneToOneLine()` wraps every
occurrence in `white-space:nowrap`, applied to the footer and to the body
sentence in both emails. New `BUSINESS_PHONE` constant replaces the literals in
those files.

**Measured, with a positive control** — the phone text run's client-rect count
across widths 200–620px, Arial 12px: **31 widths where it broke into 2 lines
without the fix, 0 with it.** ⚠️ The same sweep proves removing the landmark
alone would NOT have fixed it — the unpinned-but-landmark-free line still broke
at those widths. Two separate defects that looked like one.

**(3) "Shipping method: Shipping".** The invoice printed
`orderStatusLabel(order.shipping_method)`, and that column is the NARROWED
database value — `shippingMethodForDb` collapses both paid tiers to the single
word `shipping`. New `describeOrderShippingService()` in `checkout-shipping.ts`
names the real service: **Insured Shipping**, **Express Overnight Insured**, or
**Local Pickup**, using the same catalog labels the buyer saw at checkout.

The tier is not stored, but it is **recoverable**: `orders.subtotal` is the
pre-discount merchandise subtotal the fee was keyed to (`checkout-pricing.ts`
resolves the discount *after* the shipping fee, deliberately), and
`shipping_fee` is what the lookup returned. No two methods share a fee at the
same subtotal — Standard 19/25/29/35/59/99/165 against Express 55/79/119 — so a
match is unambiguous.

⛔ **Deliberately NOT a migration.** Storing the tier means altering `orders`
AND rewriting the `create_paypal_order` RPC, which enumerates its columns by
name — a change to the live payment path for a cosmetic label, which would also
leave every existing order blank where this reads them all correctly.

⚠️ **The safety property that makes inference acceptable: it only names a tier
on an EXACT, UNIQUE fee match.** Re-price the table and old orders stop matching
and fall back to the generic "Insured Shipping" — they are never relabelled as a
service the buyer did not choose. Keep that shape. Test-pinned with an
unmatched-fee case.

**Gate, from a deleted `.next`:** `tsc` clean · `lint` clean · **1108/1108
across 108 files** · build **456/456 static pages**.

Verified by rendering the actual email (both a shipped and a pickup order) and
reading the output, not only by unit test: footer carries the address with no
landmark, `Shipping method: Insured Shipping` / `Local Pickup`, pickup note
keeps its wayfinding.

◻ **Undeployed**, alongside the cookie-banner fix below.

## 2026-08-23 — Cookie banner reappeared on every language switch (FIXED, undeployed)

**Owner report:** switching EN↔ES asks you to accept cookies again.

**It is real, and it is a regression from the same-day PageSpeed batch.** Not a
consent bug: `localStorage.nej_cookie_notice_v1` read `accepted` at every step.
The banner is hidden purely by `data-nej-cookies-ok` on `<html>`, and the
language switch was wiping that attribute.

**Root cause.** The language chip (`SiteHeader.tsx:537`, and the mobile menu's
link at `:759`) is a `next/link`, so switching is a CLIENT-side navigation.
`/` and `/es` are different `[locale]` segments, so it remounts the root layout;
React re-acquires `<html>` and re-applies only the attributes it renders
(`lang`, `class`, `style`), dropping the imperatively-stamped one. The inline
`<head>` script that normally stamps it does not re-run on a soft navigation.

Measured in the browser, four states — the middle two are the bug and the last
is what isolated it:

| Action | localStorage | attribute | banner |
| --- | --- | --- | --- |
| Fresh load of `/`, accepted | `accepted` | present | hidden |
| Click **ES** → `/es` | `accepted` | **gone** | **visible** |
| Click **EN** → `/shop` | `accepted` | **gone** | **visible** |
| Same-locale nav `/es` → `/es/shop` | `accepted` | present | hidden |

⚠️ **`--app-vh` is written by the same inline script and did NOT break**, which
is what pointed at the mechanism: `ViewportHeightToken` re-applies it on mount.
The cookie gate was the only pre-paint stamp with no React re-applier.

**Fix.** New `lib/cookie-consent.ts` owns the key, the attribute and the reads;
`CookieNotice` re-applies the gate through a layout effect keyed on `locale`
(`useEffect` on the server / `useLayoutEffect` on the client, aliased once at
module scope so SSR does not warn and hook order stays constant). A layout
effect, not `useEffect`: after paint would still fix the consent but flash a
frame of banner on every switch. `CookiePreferencesClient` now imports the same
constants instead of its own copies.

⛔ **Additive only** — the re-stamp never REMOVES the attribute, so it cannot
hide the banner from someone who has not consented. localStorage stays the
source of truth; the attribute is its cache.

**The LCP design is untouched**: the banner still server-renders visible with no
hydration gate, which is the whole point of the 2026-08-23 sweep.

**Guard:** new `lib/__tests__/cookie-consent-gate.test.ts` (15 tests) — unit
tests for the helpers plus a source scan pinning the two literals in the inline
script and the `globals.css` selector, neither of which can import the
constants. **Mutation-tested both ways**: downgrading to `useEffect` fails it,
and `[locale]` → `[]` fails it.

⚠️ **The first version of the layout-effect assertion was a false pass** — it
matched a bare `useLayoutEffect`, which also appears on the import line, so it
stayed green after the gate was downgraded. It now asserts the alias assignment.
Caught by mutation testing; a guard that cannot fail is not a guard.

**Gate, from a deleted `.next`:** `tsc` clean · `lint` clean · **1101/1101
across 108 files** (was 1086/107) · build **456/456 static pages** — unchanged,
no new routes.

**Browser-verified on the final code** (not the intermediate draft), both
directions, plus the negative control that a never-consented visitor STILL gets
the banner after switching, plus `/cookie-preferences` accept/reset still
driving the banner live.

⚠️ **Two console red herrings, both confirmed not ours.** A hooks-order error
and a "dependency array changed size" error appeared during verification — they
were the mutation-test edits hot-reloading, and a clean tab shows zero. The
repo's own warning that the console buffer is cumulative applies exactly here.
Separately, `SyntaxError: Unexpected end of JSON input` on `/es` fired once on
the first compile after `.next` was deleted; every `/es` request since is 200.

◻ **Undeployed.** No SQL.

## 2026-08-23 — Session close (PageSpeed session): verification record

Final deployed state: **a11y/BP sweep + hero-reveal batch** (front-card pin
built, deployed once, measured 72, reverted — owner call). Gates on the final
tree, all from `next-app/`:

```
npx vitest run        1086/1086 passed (107 files)
npm run lint          clean
npx tsc --noEmit      clean
npm run build         456/456 static pages (checked after EVERY batch —
                      [locale]/layout.tsx was touched this session)
```

Production verification: curl greps confirmed each deploy landed (banner SSR +
gate script; nej-hero-go present, absent, present, absent across the four
deploys, matching intent each time). ~12 PSI runs across the day; final state
measured mobile 98 (LCP 1.7s) and 80, desktop 86 (TBT-noise draw; 96–98
earlier). A11y/BP/SEO = 100/100/100 in every run.

Staging: re-synced after every batch via the documented robocopy procedure
(dry run → count sanity-check → copy → 0-remaining re-verify → content grep).
Ends the day matching source except memory docs, per the owner's standing
docs-only-drift preference.

Memory: `DECISIONS.md` gained two durable rules (cookie banner stays SSR with
a pre-paint gate; the PSI mobile number is a distribution — do not chase it
with reveal/priority changes). `TASKS.md` item 0 records the final state;
items 1+ (junk-row delete decision, hard-bounce watch, marketplace timeouts,
ebay_sync_log noise) are unchanged from the earlier session and still open.


## 2026-08-23 — Front-card LCP pin REVERTED (owner call): back to the hero-reveal state

The front-card pin deployed and its first PSI run came back **72 with LCP
9.2s** — the image-mode tail survived even with the front card visible from
first paint and preloaded. (Mechanism unresolved; candidate explanation: a
photo swap or another card's later paint re-emitting a large LCP entry. Not
investigated further — the owner called the revert first.) The owner chose to
return to the hero-reveal state ("the second optimization update"), which is
where the site subjectively loads fastest: content at first paint, splash
dismissed as soon as pane A's images settle.

Reverted `Carousel.tsx` (priority prop, data-carousel-card/-slot attrs) and
`HomeHero.tsx` (card-level gate back to container-level, exemption and
pane-A spinner-hide removed). `grep isLcpFront|data-carousel-` = 0; the
nej-hero-go batch is untouched and verified present. Gate: 1086/1086 ·
lint/tsc clean · build 456/456. Staging synced.

⚠️ For whoever next chases the PSI number: THREE configurations have now been
measured extensively and ALL show the same bimodal lab distribution (~79–81
banner mode, ~71–73 image mode): no-batch, hero-reveal batch, and front-card
pin. The tail is not gated by hydration, reveal timing, or image priority.
Remaining untested levers: font-display optional (banner font-swap
re-emission), experimental.inlineCss, JS-graph reduction — or accepting that
the lab number is noisy and letting CrUX field data (currently No Data) tell
the real story.


## 2026-08-23 — Front-card LCP pin: pane A's slot-0 card paints at first paint

Owner-requested follow-up to kill PSI mobile's bimodal 71–73 tail (the hero
card image registering a late LCP whenever its reveal-fade paint landed in the
trace; lantern balloons any post-FCP image LCP to ~9s sim).

**Change (2 files):**

- `carousel/components/Carousel.tsx` — the live pane's slot-0 card `<Image>`
  gets `priority` (SSR `<link rel="preload">` on top of the eager/high hints
  it already had), and every card now carries `data-carousel-card` +
  `data-carousel-slot` as CSS hooks. Both card variants (`<a>`/`<div>`).
- `src/components/home/HomeHero.tsx` — the reveal gate moved from the
  `.home-carousel-theme` CONTAINER to the individual cards, exempting pane A's
  slot-0 card (`opacity: 1 !important; animation: none !important` — the
  !importants must beat both reveal triggers). Pane A's spinner is
  `display: none` (it would sit on top of the now-visible front card); panes
  B/C keep spinner + full fade. Reduced-motion block updated to the card
  selector. Occlusion by the boot splash is irrelevant to LCP (the banner
  proved overlapped paints count); only the element's own opacity gates it.

**Design change, deliberate:** the front card appears instantly; the other
ring cards still blur-fade in on the same nej-hero-go / .is-ready triggers.

**Verified (local prod build):** LCP element is now deterministically the
front card image — observed LCP 497ms ≈ first paint, load delay 0 (preload
working). SSR HTML carries the preload link, 8 pane-A cards have the attrs,
front card computes opacity 1/animation none, spinner gone, no console
errors. Gate: 1086/1086 · lint/tsc clean · build 456/456 · local sim score
0.79 (locals never discriminated the modes; the PSI tail is the real test).


## 2026-08-23 — Hero-reveal batch RESTORED (owner call, after 3x PSI data)

Post-revert PSI mobile measured **71 / 80 / 80**: the reverted site is bimodal
— usually 80, but ~71 whenever the hydration-gated hero paint lands inside the
trace as a 9.2s LCP. The batch had eliminated that mode (79–81 stable) and
moves real paint to first-paint, so the owner chose to restore it. All three
files re-applied verbatim from the hero-reveal entry below, each now carrying
a "reverted then RESTORED" note with the 71/80/80 measurement so a future
session does not un-do it casually.

Gate: 1086/1086 · lint/tsc clean · build 456/456. Staging re-synced.


## 2026-08-23 — Hero-reveal batch REVERTED (owner call)

The hero-reveal batch (pre-hydration `nej-hero-go` stamp + splash dismissal —
see the entry below) shipped and PSI came back **79**/100/100/100 mobile vs 81
before it. The 2-point drop is within PSI's run-to-run variance and the batch
measurably moved real paint to first-paint (observed FCP == LCP), but the
owner chose the certain baseline over the flat lab number: all three files
reverted to their pre-batch state — `HomeHero.tsx` (both `html.nej-hero-go`
selectors removed), `[locale]/(home)/page.tsx` (inline script removed),
`globals.css` (splash dismissal rule removed). `grep nej-hero-go` across
`src/` + `carousel/`: 0 hits.

ℹ️ For the record, the sim-score analysis stands for any future attempt: the
lab LCP is bounded by the cookie-banner text's font-swap re-emission (~2.5s
observed on slow-4G) and lantern's JS-graph pessimism — not by hydration
gating, which the reverted batch had already eliminated. The levers list
(font-display optional, experimental.inlineCss, unused/legacy JS) is in
`TASKS.md`.

Gate: tests, lint, `tsc` clean · build 456/456 static pages.


## 2026-08-23 — Hero reveal decoupled from hydration (LCP paint at first paint)

Follow-on to the PageSpeed sweep, owner-requested. The mobile LCP element had
moved to the hero front-card image, but its paint still waited on React: pane
A's carousel sat at opacity 0 until hydration flipped `.is-ready` — ~2.5s of
pure render delay on throttled mobile — and the boot splash then turned out to
be a SECOND gate (see below).

### Part 1 — pre-hydration hero reveal

New inline `<script>` in `(home)/page.tsx`, placed AFTER the hero stack so pane
A's `<img>`s exist at parse time. It replicates the React gate's exact
semantics — wait for pane A's rendered card images (preloader excluded via its
aria-hidden wrapper), capped at the same 1800ms — then stamps `nej-hero-go` on
`<html>`. HomeHero's CSS maps that class to the SAME `home-carousel-fade-in`
animation value as `.is-ready`, so when React's gate lands later the running
animation is NOT restarted (CSS animation identity). React never manages
`<html>` classes, so hydration cannot strip the stamp.

- Scoped to pane A (`.home-hero-stack-pane--a`): panes B/C mount post-hydration
  and keep their own `.is-ready` gates — a global trigger would fade them in at
  mount before their images exist.
- Fonts deliberately NOT awaited (unlike the React gate): they only affect card
  price captions, and waiting ~87KB of fonts would hand back the LCP win.
- Soft navigations: React-inserted scripts execute; the stamp is idempotent,
  and if the script ever doesn't run, `.is-ready` still reveals exactly as
  before. No new failure mode.
- ⚠️ Backticks inside the `<style>` template literal broke the build on the
  first attempt (a CSS comment quoted `html.nej-hero-go`) — template literals
  end at any backtick, comments included.

### Part 2 — splash dismissal on the same signal

With Part 1 alone the sim LCP did not move: `HomeBootSplash` covers the page
until hydration, the finished hero painted OCCLUDED beneath it, and the
splash's own title became the LCP element at its font-swap repaint (~4.3s sim).
New rule in `globals.css`: `html.nej-hero-go .home-boot-splash` gets the exact
`.is-hidden` treatment (opacity 0 + pointer-events none, existing 380ms
transition). Once the hero can paint there is nothing left for the splash to
cover. React's hydration path still unmounts the node; the 6s CSS failsafe
stays as the last resort.

### Measured (local prod build, mobile sim, like-for-like)

```
                      before        after
perf score            0.78          0.80
speed index           2.8s          2.5s
observed FCP / LCP    462 / 529ms   414 / 414ms   <- LCP IS first paint now
LCP element           splash title  cookie banner p (paints at first paint)
```

The remaining sim LCP (~4.6s) is Lighthouse's lantern model pessimism about
the page's JS dependency graph, not a real paint delay — observed FCP == LCP.
Moving the sim number further means shrinking the script graph (unused JS
~72KB, legacy JS 13KB, render-blocking CSS via `experimental.inlineCss`) —
recorded as the next lever, not attempted here.

### Verification

```
npx vitest run     1086/1086
npm run lint       clean
npx tsc --noEmit   clean
npm run build      456/456 static pages (twice — script add, then splash rule)
prod build runtime: nej-hero-go stamped pre-hydration (checked with .is-ready
  still false), fade animation running off the stamp alone, splash dismissed,
  no console errors, no hydration mismatch. SSR HTML: script present after
  pane A markup.
```

Files: `src/components/home/HomeHero.tsx`, `src/app/[locale]/(home)/page.tsx`,
`src/app/globals.css`.


## 2026-08-23 — PageSpeed sweep: cookie banner was the mobile LCP; a11y/BP to 100

PSI on production (`naplesestatejewelry.com`, mobile): **Perf 80 / A11y 93 /
BP 96 / SEO 100** — desktop 97/96/100/100, so every problem was mobile-lab.
Mobile LCP 4.4s (red) with TBT 40ms and CLS 0: a loading-sequence problem, not
a JS problem. CrUX has no field data for the site yet, so lab IS the record.

### Root cause: the cookie notice was the LCP element

Both PSI and a local Lighthouse run named the same node:
`body > div.fixed > div.min-w-0 > p` — the cookie banner paragraph. TTFB 50ms,
load delay 0, load time 0, **render delay 2,360ms** (6.2s on the slower local
run). `CookieNotice.tsx` rendered `null` until hydration + a `useEffect`
localStorage read, so on throttled mobile it popped in seconds late, and its
paragraph out-measured every earlier paint candidate.

**Fix — SSR the banner, gate visibility before paint:**

- `CookieNotice.tsx`: always renders (server HTML included); no `useState`/
  `useEffect`; Accept stamps `data-nej-cookies-ok` on `<html>` + localStorage.
- `[locale]/layout.tsx`: inline `<head>` script (same pattern as `--app-vh`)
  reads `nej_cookie_notice_v1` and stamps the attribute BEFORE first paint.
- `globals.css`: `html[data-nej-cookies-ok] [data-cookie-notice]{display:none}`.
- `CookiePreferencesClient.tsx`: accept/reset now sync the attribute too, so
  reset brings the banner back without a reload.

Verified in dev (all four states): fresh visitor sees banner (SSR HTML confirmed
to contain it, gate script confirmed before `<body>`); Accept hides instantly
and persists; reload as accepted → attribute set pre-paint, banner
display:none; Reset on /cookie-preferences → banner returns live.

### Carousel: preloader was 215 KiB of "wasted" bytes + the BP failure

Lighthouse audits offscreen `<img>`s by their own boxes. The warm-up preloader
rendered 48×48 spans fetching the exact card variants (w=640) — flagged ~98%
wasted per image ("Improve image delivery", ~215 KiB) AND as distorted aspect
ratio (the BP 96). Preloader spans now size to `var(--cardW)`/`var(--ar)` with
`objectFit: contain`, matching the card they warm. `image-aspect-ratio` now
passes; preloader waste roughly halved (the remainder is Lighthouse's DPR
rounding against the w=640 ladder step, same as the unflagged live cards).

### Carousel a11y: back/edge cards out of the tab order

Back-facing cards were pointer-events:none but still real tab stops; edge-on
cards projected as ~14px slivers that axe flagged under target-size. The facing
sampler now also writes `tabindex="-1"` + `aria-hidden="true"` when a card
faces away, and `isFrontFacing` is `depth > 0.1` (≈84°) rather than `> 0`, so
the degenerate sliver band gets the same exclusion. Verified live in dev: 15
back cards all carried both attributes, 13 front cards none.

### Contrast (7 axe nodes): ShowroomHours muted opacities

Closed-day rows used opacity 0.55 → measured 2.72:1 on the footer's #f3f3f3
and 3.8:1 on the CTA's #f9f9f7 (needs 4.5:1). The by-appointment footnote at
0.7 → 3.85:1. All three raised to **0.8** (worst-surface ≈4.9:1); the
fontWeight step still carries the muting.

### Target size (13 axe nodes): footer link padding

Company/Legal/Areas-We-Serve links measured 13.6–17.6px tall on mobile.
`py-1.5` on mobile (md:py-0 keeps desktop rhythm) → ≥24px. The 8 nav.col-span-2
+ 4 service-area nodes clear; the 2 carousel nodes are the sliver fix above.

### Label-content-name-mismatch (3 axe nodes)

- Home announcement strip: aria-label dropped (its colon broke the required
  visible-text containment); the screen-reader sentence pause now comes from an
  `sr-only` ". " emitted beside the visual "·". Verified: sr-only is
  position:absolute/1px (nowrap strip width unaffected), aria-label gone.
- Testimonial links: label now BEGINS with the visible text —
  `Read on Google: {name}'s full review (opens in a new tab)` (+ES form).

### Image cache: `minimumCacheTTL: 2678400` (31 days)

`/_next/image` responses served 1h cache (~66 KiB re-downloaded per repeat
view). Safe: upload filenames are timestamped, so replaced photos are new URLs.
`uses-long-cache-ttl` now passes.

### Verification

```
npx vitest run     1086/1086 passed (107 files)
npm run lint       clean
npx tsc --noEmit   clean
npm run build      Compiled successfully; 456/456 static pages  <- invariant
                   re-checked because [locale]/layout.tsx was touched
Lighthouse (local prod build, localhost:3003, mobile sim):
  accessibility 1.0  best-practices 1.0   (were 0.93 / 0.96)
  color-contrast, target-size, label-content-name-mismatch,
  image-aspect-ratio, uses-long-cache-ttl, aria-hidden-focus: all pass, 0 nodes
  LCP element: no longer the banner; observed (unthrottled) FCP 393ms /
  LCP 476ms, front card image priority High done at 53ms
```

Like-for-like local sim: perf 0.70 → 0.78 (LCP 6.9s → 4.7s). The remaining
sim LCP is hydration-bound (the hero paints at reveal), which is architecture,
not a banner bug. Production PSI numbers require the deploy — see TASKS.md.

### Deliberately NOT done

- `experimental.inlineCss` for the ~350–600ms render-blocking CSS chunk:
  experimental flag, held unless the owner wants to chase 95+.
- Unused/legacy JS (~72 KiB + 13 KiB): modest, TBT already green.
- Marketplace client timeouts, `ebay_sync_log` noise: unrelated, still open.


## 2026-08-23 — Session close: verification record

Every gate run this session, with its result. All from `next-app/`.

```
npx tsc --noEmit      clean
npm run lint          clean (eslint, no output)
npx vitest run        1086/1086 passed, 106 files
npm run build         Compiled successfully; 456/456 static pages
```

Test count moved **1061 → 1086**: +7 `phone.test.ts`, +7 `person-name.test.ts`,
+9 `email-bounce.test.ts`, +2 added to `phone.test.ts` for the shared message and
the values the old per-form rule let through.

Static page count stayed **456** — every addition was a lib, not a route.

⚠️ The final gate was re-run AFTER the `ContactForm.tsx` deletion landed from a
separate agent session, so the numbers above reflect the deployed tree, not the
tree before it.

### Production verification (not local)

```
POST /api/paypal/create-order  name "Sara"          -> 400 first and last name
POST /api/paypal/create-order  phone "Catlett"      -> 400 valid phone number
POST /api/inquire (JSON)       phone "0000000000"   -> 400
POST /api/inquire (multipart)  phone "1111111111"   -> 400
POST /api/contact-message      phone "Catlett"      -> 400
POST /api/webhooks/resend      unsigned             -> 401 (both hosts)
Resend replay of a real Transient bounce            -> 200 {"success":true}
```

⚠️ The replay's response body is the load-bearing detail: it was
`{"success":true,"ignored":true}` before the deploy. That difference is what
proves the new code is live.

### Staging

`C:\Users\rcman\NEJ-repo-staging` — 868 files / 19.84 MB, follow-up dry run
**0 to copy / 0 extras**, leak check clean against a positive control of
**176 `.tsx`** (down from 177 exactly because `ContactForm.tsx` was deleted).

🟡 **Left 3 files behind deliberately** (owner's call): `CHANGELOG.md`,
`CURRENT_STATUS.md`, `TASKS.md`. **Docs only, zero runtime files** — production
is correct as-is. Re-sync when there is real code to ship.

## 2026-08-23 — Bounce handler CONFIRMED LIVE; Resend endpoint moved `.co` → `.com`

Deployed and verified against the real Resend dashboard.

### ✅ Proven live by a replay, with zero side effects

The 2026-08-22 `email.bounced` event (`msg_3IFveICf7FtStpHOVAKSxswgpG3`) was
replayed at the production endpoint. **ATTEMPTS went 1 → 2 and the response body
changed from `{"success":true,"ignored":true}` to `{"success":true}`** — exactly
the old-code/new-code difference, since the old path bailed on any event without
a `campaign_id`. That is proof the deploy is live, not an inference.

⚠️ **The replay was chosen BECAUSE it is a no-op.** That event is
`Transient` / `MailboxFull` → classified `soft` → no suppression, no
notification. Confirmed afterwards in production: **0** `email_bounce`
notifications, and `susan1@hvc.rr.com` still `marketing_opt_out: false`.

ℹ️ That is the soft-bounce rule earning its keep on a real customer: her mailbox
was full, and a naive "suppress on any bounce" would have unsubscribed her
permanently.

### ✅ The real payload matches the classifier

The live bounce carries exactly the shape `classifyBounceEvent()` was written
against — no guesswork left in it:

```json
"bounce": {
  "diagnosticCode": [null],
  "message": "...the recipient's inbox was full...",
  "subType": "MailboxFull",
  "type": "Transient"
}
```

### ✅ Subscriptions and status

Enabled, signing secret set, and listening for **5** events: `email.delivered`,
`email.opened`, `email.clicked`, **`email.bounced`**, **`email.complained`** —
both events the handler needs.

### ✅ Endpoint RE-POINTED from `.co` to `.com` (owner-requested)

Was `https://naplesestatejewelry.co/api/webhooks/resend`, now
`https://naplesestatejewelry.com/api/webhooks/resend`.

The `.co` form worked — the `netlify.toml` `/api/*` carve-out is a **200
rewrite**, so the body and `svix-*` headers survived — but it made that rewrite
silently load-bearing: converting the legacy host rules to a plain 301 would have
killed bounce handling, because a redirect does not replay a POST body. The
webhook no longer depends on it.

⛔ **Changed with "Edit endpoint", NEVER "Duplicate" or "Delete + recreate".**
Those mint a NEW signing secret, which would break every event until Netlify's
`PROVIDER_WEBHOOK_SECRET` was updated to match. Do it the same way next time.

Verified the edit was in-place, not a re-creation: **same webhook id**
(`16c348b8-4075-4d71-a61b-540ec88d456b`), **CREATED still "2mo ago"**, status
still Enabled, still **5 events**, signing secret still present.

Pre-flight before changing anything: both hosts already returned **401** to an
unsigned POST, proving the `.com` route existed and its signature check ran.

✅ **Then proven end-to-end**: replaying the same bounce at the new URL returned
**200 `{"success":true}`** with ATTEMPTS climbing to 4. **A rotated secret would
have returned 401** — so that 200 is positive proof the secret still matches
production. Side effects re-checked after: still 0 `email_bounce` notifications,
`susan1@hvc.rr.com` still `marketing_opt_out: false`.

## 2026-08-22 (7) — Deleted `ContactForm.tsx`, which was dead code

Flagged as a deletion candidate by 2026-08-22 (5) and left in place pending the
owner's call. Confirmed and removed.

### Why it was safe

- `grep` for the symbol `ContactForm` across the whole project — `next-app/src/`,
  `netlify/`, `messages/` and the repo root — returned **only its own definition**
  plus mentions in `project-docs/`.
- No barrel files: `find next-app/src/components -maxdepth 2 -name 'index.ts*'`
  returns nothing, so nothing could re-export it.
- No dynamic import could reach it. The only variable-path `import()` in the tree
  is `src/i18n/request.ts:13` (`messages/${locale}.json`); the other is a plain
  `await import('resend')`. Neither touches `components/`.
- `/contact` renders `InquiryForm` when `?item=` is present and `MessageUsForm`
  otherwise (`src/app/[locale]/contact/page.tsx:6-8`) — `ContactForm` was never
  one of them.

ℹ️ **`/api/inquire` stays live.** It was the route `ContactForm` posted to, but
`InquiryForm.tsx:42` and `EvalForm.tsx:44` post to it as well. Nothing on the
server side became orphaned by this deletion.

ℹ️ The file had been updated hours earlier, in (5), to use the shared
`lib/phone.ts` validation. Being newly consistent was not a reason to keep it —
it was consistent *and* unreachable.

### Verification

`npm run build` from `next-app/`: compiled successfully, TypeScript clean,
**456/456 static pages** — the invariant is unchanged, as expected for a file no
route ever pulled in. `npm run lint` clean.

### Docs touched

`TASKS.md` (the open ◻ item closed; the copy-rewrite table row struck through),
`CURRENT_STATUS.md`, `features/lead-capture.md` (the stale "current form
components" list also gained `MessageUsForm`, which it had been missing).
`STRUCTURE.md` never named the file, so it needed no change.

⚠️ Historical entries below still mention `ContactForm` — (5) above, plus the
2026-08-22 honeypot table, the viewport-height table and the 2026-07 "Submit Your
Item" removal. Those are records of what was true then; they are not stale
pointers to a file you should expect to find.

## 2026-08-22 (6) — Transactional email bounces were being thrown away

Prompted by an order showing `scatlett@ymail.com`, which looked like a typo and
is not: **`ymail.com` is a genuine Yahoo domain**, resolving to Yahoo's own mail
servers (`mta5.am0.yahoodns.net`, the same `am0.yahoodns.net` infrastructure as
`yahoo.com`). Yahoo introduced it in 2008 when `yahoo.com` addresses ran short.

⚠️ **That is also why the obvious fix is a trap.** `ymail.com` is ONE character
from `gmail.com`, so the standard edit-distance "did you mean?" check would have
flagged a real customer's correct address. Same false-positive shape as the
`VanDerBeek` spam threshold and the phone rules.

### The real hole: `/api/webhooks/resend` discarded every transactional event

The route already handled `bounced` and `complained` — but it returned early on
any event without a `campaign_id`:

```ts
if (!eventType || !email || !campaignId || campaignId === 'test') {
  return NextResponse.json({ success: true, ignored: true });
}
```

Order receipts and inquiry confirmations carry no campaign tag. So a buyer could
mistype their email at checkout, the receipt would hard-bounce, Resend would
report it — and we would throw the report away. **Nobody ever found out.** (That
is also what happened to the accidental `a@b.com` confirmation in entry (5).)

### Fix

New `lib/email-bounce.ts`. The campaign-id gate now applies only to campaign
ANALYTICS; a failure is processed either way.

- `classifyBounceEvent()` reads Resend's SES-style `data.bounce`
  (`Permanent` / `Transient` / `Undetermined`, plus `subType`) and returns
  `hard` / `soft` / `unknown`.
- `findBounceContext()` matches the address against the most recent order and
  inquiry, so the notification names **who** to chase and gives their phone
  number instead of just quoting an address.
- `recordTransactionalBounce()` writes an `email_bounce` admin notification,
  rendered with a red "Bounced" chip in the message center.

⛔ **Only a CONFIRMED transient bounce is spared from suppression.** `unknown`
still suppresses. The route previously suppressed on *any* bounce, and weakening
that would leave dead addresses on the list — costing sending reputation on the
ONE verified domain that also carries order receipts. Losing a subscriber to an
unparsed bounce is the cheaper mistake. Only `Transient` / `MailboxFull` — a
temporary condition that says nothing about validity — is now ignored, which is
a **behaviour change**: a mailbox-full bounce used to unsubscribe someone
permanently.

⛔ **Notifications are for TRANSACTIONAL failures only.** A campaign bounce is
handled by suppression; one notification per bounce would bury the message
center on any sizeable send.

### Verification

`tsc` clean · `eslint` clean · **1086/1086** (9 new) · build **456/456**.

Against the running dev server, with a correctly signed Svix payload:

```
unsigned request                        -> 401 Invalid signature
email.bounced Transient/MailboxFull     -> 200, and provably wrote NOTHING
email.delivered, no campaign id         -> 200 ignored (unchanged)
```

The soft-bounce negative result was confirmed by querying afterwards: 0
`email_bounce` rows, 0 rows for the probe addresses, `homepage_subscribers`
untouched.

⚠️ **The hard-bounce path is covered by unit tests but was deliberately NOT
fired against production**, because it writes an admin notification — the same
side effect that entry (5) hit by accident. Its first real exercise will be a
genuine bounce.

🔴 **Not deployed** as of this entry. Deploying it needs no SQL, but it is only
useful if `PROVIDER_WEBHOOK_SECRET`/`RESEND_WEBHOOK_SECRET` is set in Netlify AND
Resend is configured to send `email.bounced` / `email.complained` to
`/api/webhooks/resend` — verify both, since the route fails CLOSED without a
secret.

## 2026-08-22 (5) — Phone validation extended to all four contact/lead forms

Follows 2026-08-22 (4), which fixed checkout. The same hole existed on every
other form that collects a phone, where a bad number costs a **lead** rather than
stranding a paid order.

### What was there before

| surface | client rule | server rule |
| --- | --- | --- |
| `MessageUsForm` | own copy: 10–15 digits | `/api/contact-message`: own copy, 10–15 digits |
| `InquiryForm` | none | `/api/inquire` (JSON): none |
| `EvalForm` | none | `/api/inquire` (multipart): none |
| `ContactForm` | none | as above |

⚠️ **The two "10–15 digits" rules were separate copies of the same idea** — the
per-surface duplication that let the photo-swipe fix miss the product gallery.
They also accepted numbers that cannot ring: `0000000000`, `1111111111`,
`1234567890` all passed.

### Now

One rule and **one message** for all five surfaces, from `lib/phone.ts`:
`normalizePhoneNumber` / `isValidPhoneNumber` plus new `phoneErrorMessage(isEs)`.

- All four forms validate before sending and show the message **inline under the
  field**, with `aria-invalid`, `inputMode="tel"` and a placeholder. This was
  `MessageUsForm`'s existing pattern, generalized rather than reinvented.
- `/api/contact-message` and **both** `/api/inquire` paths (JSON and multipart)
  reject with a 400 and store the **normalized** number, so the owner reads one
  shape everywhere — including the admin notification and the owner email.

⛔ **The phone rejection is a VISIBLE 400, deliberately not folded into the silent
spam drop** that sits directly above it in `/api/inquire`. A bot should vanish; a
real person who mistyped their number must be told so they can fix it.

⚠️ **Behaviour change worth knowing:** an international number typed WITHOUT a
`+` used to pass `/api/contact-message`'s digit count and now fails. `+` is
required for international, for the reason given in (4).

### Discovered: `ContactForm.tsx` is dead code

`grep` for the symbol across `src/`, `netlify/` and `messages/` returns only its
own definition — nothing imports it and no route renders it. `/contact` renders
`MessageUsForm`, or `InquiryForm` when `?item=` is present. It was updated along
with the rest rather than left inconsistent, but it should probably be deleted.
Left in place pending the owner's call. → **Deleted later the same day; see
2026-08-22 (7).**

### Verification

`tsc` clean · `eslint` clean · **1077/1077** (2 new) · build **456/456**.

All three server paths, against the running dev server — including the two values
the old rule let through:

```
/api/inquire (JSON)       "Catlett" -> 400   "0000000000" -> 400   valid -> 200
/api/inquire (multipart)  "Catlett" -> 400   "1111111111" -> 400
/api/contact-message      "Catlett" -> 400   "0000000000" -> 400
```

All three live forms driven in the browser (`MessageUsForm` on `/contact`,
`EvalForm` on `/free-evaluation`, `InquiryForm` on `/contact?item=`): submitting
`Catlett` sets `aria-invalid="true"`, renders the shared message inline, makes no
network request, and leaves the form intact; typing a valid number clears both.

🔴 **Not deployed** as of this entry.

⚠️ **One test submission reached production data.** Probing the JSON path with a
VALID number ran the whole success path: inquiry row
`a317891f-4509-4c95-ac09-e5074c1fd1c0` ("Test Chain" / "Sara Catlett" /
`a@b.com`), admin notification `5e46cc7d-7bc3-400f-856e-7763bd485a9f`, an owner
email, and a confirmation email to the non-existent `a@b.com`. See `TASKS.md`;
the rejection cases are side-effect-free, the success case is not.

## 2026-08-22 (4) — Checkout accepted a surname as a phone number, and only a first name

A real paid order came in with **`customer_name` = "Sara", `customer_phone` =
"Catlett"** — the buyer typed her first name, tabbed, and typed her surname into
the next box. The order was otherwise complete and paid; it just left the owner
with **no way to reach the buyer by phone**.

### Root cause: presence was the only check

Both layers checked that `phone` was non-empty and nothing more:

- `CheckoutClient.tsx` — `customer.phone.trim() !== ''` in `contactReady`
- `api/paypal/create-order/route.ts` — `if (!customer.name || !customer.email ||
  !customer.phone)`

`type="tel"` does **not** validate; it only hints at a keypad. Any non-empty
string passed.

⚠️ The field layout is complicit: `Full Name` and `Phone` sit side by side in
`responsive-form-grid`, so tabbing out of a name field lands in a box where a
surname is a natural thing to type. See the open name-field question in
`TASKS.md` — the validation below stops the bad data, not the confusion.

### Fix — new `lib/phone.ts`, applied at both layers

`normalizePhoneNumber()` returns a canonical dialable string or `null`:

- U.S./Canada → `(239) 404-8505`; a leading country-code `1` is accepted and
  dropped. Any punctuation is accepted.
- Explicit `+` international → kept as E.164 (`+442071234567`). The `+` is
  **required** for international, because without it a foreign number and a typo
  are indistinguishable — and the shop ships only to U.S. addresses anyway.
- A trailing extension is **preserved**, not rejected (`x12`, `ext. 12`, `#12`).

⚠️ **The reject rules are structural NANP/E.164 facts, not guesses about what
"looks real"** — a false positive here costs a sale. Area code and central
office code must be `[2-9]XX` and may not be N11 (reserved service codes), which
is what rejects `000-000-0000` and `111-111-1111` without touching any assignable
number.

Wired in:

- `CheckoutClient.tsx` — feeds `contactReady`, so the PayPal button stays
  blocked; the missing-field reminder now reads **"Valid Phone Number"** /
  **"Teléfono válido"** (matching the existing "Valid U.S. ZIP Code" pattern);
  `inputMode="tel"`, a placeholder, and `aria-invalid` once the buyer has typed
  something. The canonical value is what gets sent.
- `create-order/route.ts` — rejects with 400 **before any order row, PayPal
  order, or money**, and writes the normalized value to `customer_phone` on
  **both** write paths (new order and the reuse/retry branch).

⛔ The server check is the one that holds — the route is reachable directly, and
the client check is convenience only.

ℹ️ `OrdersPanel.tsx` (admin manually creating/editing an order) is deliberately
left alone: that is the owner typing, not a public form.

### Verification

`tsc` clean · `eslint` clean · **1068/1068** (1061 + 7 new in
`__tests__/phone.test.ts`, covering the accept direction, the reject direction,
extensions, and international).

Against the running dev server, the exact failing payload:

```
POST /api/paypal/create-order  {"name":"Sara","email":"scatlett@ymail.com","phone":"Catlett"}
  -> 400 {"error":"Enter a valid phone number so we can reach you about your order."}
POST same, phone "239-404-8505"
  -> falls through to the next check ("Cart is empty") — i.e. accepted
```

In the live checkout form, `aria-invalid` on `#checkout-phone` measured across
inputs: `Catlett` → true, `239` → true, `2394048505` → false,
`(239) 404-8505` → false, `+44 20 7123 4567` → false.

### Follow-up in the same session: the name field was SPLIT, and Phone moved

The validation stops the bad data but not its cause. `Full Name` and `Phone` sat
**adjacent** — side by side on desktop, and (because `responsive-form-grid` is
`auto-fit / minmax(16rem, 1fr)`) stacked directly on top of each other on mobile.
Either way, the box after a first name was Phone, and a surname is a natural
thing to type there.

⚠️ **Field ORDER is load-bearing here, not cosmetic.** Contact fields now run
**First Name → Last Name → Email → Phone**, in two grid rows
(`first|last`, `email|phone`). Tabbing out of First Name lands in Last Name.
Keep Phone away from the name fields.

- `CustomerInfo.name` → `first_name` + `last_name`, with `autocomplete`
  `given-name` / `family-name`.
- New `lib/person-name.ts`: `composeFullName` (validated join, used for
  readiness), `formatFullName` (display join that never fails, for the on-screen
  receipt), `normalizePersonName` (server-side re-check), `parseFullName`
  (prefill fallback only).
- The two fields are joined into the single `customer_name` the `orders` table
  has always stored, so **no migration**.
- Profile prefill now prefers `profiles.first_name` / `last_name`, which already
  existed, and only falls back to splitting a stored `full_name`.
- `create-order` rejects a one-part name with 400 before any side effect, and the
  PayPal **shipping label** now uses the validated name rather than the raw body
  field.

⛔ **`normalizePersonName` is deliberately the most lenient rule that works: two
tokens.** No length floor, no character classes, no shape heuristics. Do not
"strengthen" it — that is how you silently discard customers with unusual names,
and this project already has that scar (`VanDerBeek`).

ℹ️ An alternative considered and rejected: keep one Full Name field and require a
space in it. It reaches the same outcome with one fewer field (Amazon's pattern),
but it rejects mononyms and only states the requirement once the buyer has
already tripped on it.

### Verification (final)

`tsc` clean · `eslint` clean · **1075/1075** (1061 + 7 phone + 7 name) · build
**456/456**, unchanged (both additions are libs, not routes).

Server matrix against the running dev server:

```
name "Sara"            phone "Catlett"      -> 400 first and last name
name "Sara"            phone "239-404-8505" -> 400 first and last name
name "Sara Catlett"    phone "Catlett"      -> 400 valid phone number
name "Sara Catlett"    phone "239-404-8505" -> passes (next check: cart empty)
name "Juan de la Cruz" phone "(239) 404-8505" -> passes
```

In the live form, EN and ES: fields render in order
`first-name, last-name, email, phone` with labels
`First Name/Last Name/Email/Phone` and `Nombre/Apellido/Correo electrónico/Teléfono`,
and the focusable element after First Name is **Last Name** — the original
mistake is no longer reachable.

🔴 **Not deployed** as of this entry.

## 2026-08-22 (3) — Inquiry-form bot: the form was being used as an EMAIL RELAY

🔴 **Not junk mail — a sending-reputation problem.** From `2026-08-22T00:25Z` a
bot submitted the product-inquiry form roughly hourly: **10 submissions in 18
hours**, against 3 pre-existing rows (2 June test rows and 1 real inquiry).

`/api/inquire` sends a confirmation to whatever address is typed in
(`sendEmails`, `to: email`), so each submission made Resend deliver mail **to a
stranger** from `noreply@naplesestatejewelry.com`. One victim address
(`catherinemthomas@icloud.com`) was hit **twice**. Others were harvested-looking
real addresses; some were Gmail dot-abuse (`apr.ild.w.o.l.f.2.0.1.3@gmail.com`)
or SMS gateways (`8126045102@txt.att.net`).

⛔ `.com` is the ONLY verified Resend sending domain, so complaints against it
also threaten order receipts and marketing. That is what made this urgent.

### Root cause: the honeypot existed but one form never rendered it

`route.ts` has checked a `bot-field` honeypot on both the JSON and multipart
paths since it was written. But:

| form | rendered `bot-field`? | spammed? |
| --- | --- | --- |
| `ContactForm.tsx` | yes | no |
| `EvalForm.tsx` | yes | no |
| **`InquiryForm.tsx`** | **NO** | **yes — all 10** |

A perfect correlation. The server was checking for a field the product-inquiry
form never put on the page, so there was nothing for a bot to fall into.

### Fix — three layers, because a honeypot alone is not enough

1. **`InquiryForm.tsx` now renders the honeypot**, matching `ContactForm`'s
   `sr-only` pattern, and sends `bot-field` in its JSON payload.
2. **New `lib/spam-heuristics.ts`** — a content check that still works when a bot
   POSTs JSON straight at the route and never sees the form at all. That case is
   real and a honeypot cannot touch it.
3. **Dropped submissions are LOGGED** (`[inquiry-spam]`, greppable). The honeypot
   had been dropping silently on two forms for months; with no record there was
   no way to tell a working filter from one that had stopped matching. Same
   lesson as the `.catch(() => {})` that hid the auto-delist failures.

Both paths keep the silent-success contract: a bot that gets an error learns the
filter's shape and adapts; one that gets "thanks" keeps posting into a void.

### The threshold was MEASURED, and the first attempt was wrong

The heuristic counts case flips between adjacent letters — real names have very
few, generated identifiers have many. Measured against the 10 real spam names
and the most transition-heavy real surnames:

```text
humans  1, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5      <- max 5  (DeLaCruz, VanDerBeek)
spam    7, 8, 8, 10, 10, 11, 12, 12, 13, 13  <- min 7  (xujmxSZGvFfhHrqUCPXJ)
```

⚠️ **4 was chosen first and it was WRONG.** `VanDerBeek` scores 5 at ten
characters, so the length gate does not save it — a real customer typing only
their surname would have been silently discarded. The band with clearance on
both sides is 6–7; **6** is used, spending the margin on the human side.

⛔ A false positive here is a lost customer, not a lost bot. That asymmetry is
why the constant is pinned by tests from BOTH directions.

### Verification

`tsc` clean · `lint` clean · **1061/1061** (+11) · build **456/456**.

**Mutation-tested in both directions** — the earlier version of this test did
NOT catch a bad threshold, because `McDonald` (8 chars) and `MacArthur` (9) sit
under the length gate and never reach the transition check. Real surnames of 10+
characters were added specifically to close that:

| Mutation | Failure |
| --- | --- |
| threshold 6 → 5 | *VanDerBeek: expected true to be false* (real name flagged) |
| threshold 6 → 8 | *xujmxSZGvFfhHrqUCPXJ: expected false to be true* (spam missed) |

**Replayed the real spam payloads against a running server**: all four dropped
with `{"success":true}`, `inquiries` **13 rows before and 13 after** — nothing
inserted and no email sent — and the log shows the reason for each:

```text
[inquiry-spam] dropped product-inquiry submission (random-name) name="eaGqGQKfZrTtwwmRJTEobY" ...
[inquiry-spam] dropped product-inquiry submission (honeypot) name="Jane Smith" ...
```

### ◻ Two decisions left for the owner

1. **The 10 spam rows are still in `inquiries`.** Deleting them is destructive
   and was not done unprompted.
2. **The confirmation email to the submitter is the thing being abused.** The
   filters stop the current bot; they do not change the fact that a public form
   will send mail to any address supplied. Worth deciding whether that email is
   worth keeping as-is.

## 2026-08-22 (2) — Everything from the 2026-08-21 session is now PROVEN in production

The first unattended morning after the deploy. All three outstanding
verifications came back positive, and there are **0 failed workflow runs since
#143**.

### ✅ The price-push timeout fix worked — this was the bug that started it all

| | before (2026-08-21) | after (2026-08-22) |
| --- | --- | --- |
| eBay run | **#142 FAILED, 38s, 504** | **success, 2s** |
| eBay result | `50 pushed, 1 blocked, 5 deferred` (warning) | **`0 pushed, 85 unchanged, 0 blocked, 0 failed, 0 deferred`** (ok) |
| Etsy run | 20.9s of loop, silently deferring | **success, 14s** |
| Etsy result | `41 pushed, 15 deferred` (warning) | **`32 pushed, 55 unchanged, 0 blocked, 0 failed, 0 deferred`** (ok) |
| Etsy item writes | 41 items in **20.9s** | **32 items in 2.14s** |

**Per item: 522ms → 67ms, a 7.8× speedup.** That is the batched bookkeeping
doing exactly what it was built for — the marketplace APIs were never the cost.

✅ **`0 deferred` on both channels** is the number that matters. Etsy had been
quietly leaving 15–18 listings at stale prices every day since 2026-08-20; that
backlog is gone.

✅ **`0 blocked` on eBay, down from 1** — independent confirmation through the
scheduled cron that the Inventory #82 reattachment holds. The write-block list
being empty is now load-bearing and proven, not just asserted.

ℹ️ eBay pushed 0 because nothing crossed the 1% threshold (85 unchanged), not
because anything was skipped. Its selected set is 85 rather than the old 87
because the two reconciled sold listings moved to `hidden_oos`.

### ✅ The reconcile sweep is firing unattended

**18 runs per channel** overnight, every one `ok` with `0 drifted`
(124 eBay / 128 Etsy scanned each time). Gaps between runs: **18–56 minutes,
mean ~33**.

⚠️ **That spread is GitHub, not a bug.** `*/30` is best-effort; the workflow's
own header already records that scheduled runs are "commonly 5–15 minutes late
and can be dropped entirely under load". A backstop does not care — a dropped
run costs nothing and the next one catches the same drift.

### What this closes

- The 2026-08-21 (1) price-push timeout fix — **verified in production**.
- The 2026-08-21 (2) Inventory #82 reattachment — **verified through the cron**.
- The 2026-08-21 (5) reconcile sweep — **verified firing unattended**.

The only item from that session still without a production observation is the
auto-delist hook on a **real website sale**; the PayPal capture path has not run
since the fix. The reconcile sweep bounds that exposure to ~30 minutes
regardless.

## 2026-08-22 — Reconcile sweep CONFIRMED live on production

✅ **Deployed and exercised end-to-end.** Run **#153** (`workflow_dispatch`,
job `reconcile-status`) completed **success**, both jobs in **6s**:

```text
ebay-reconcile-status   success  6s
etsy-reconcile-status   success  6s
etsy-price-push         skipped
ebay-price-push         skipped
instagram-drip          skipped
facebook-drip           skipped
instagram-token-refresh skipped
```

⛔ **The five skips are the important half.** The dispatch form defaults to
`all`, which would have fired both price pushes and both drips off-schedule.
Selecting `reconcile-status` and confirming the others skipped is the check that
the `if:` conditions actually scope the new cron.

**Audit rows landed 8s after dispatch:**

```text
03:34:56.315  ok  eBay status reconcile: 124 scanned, 0 drifted, 0 repaired, 0 deferred.
03:34:56.497  ok  Etsy status reconcile: 128 scanned, 0 drifted, 0 repaired, 0 deferred.
```

**Nothing was touched that should not have been:** `ebay_listings` sits at
`published 85 / hidden_oos 39`, `etsy_listings` at `active 86 / delisted 41 /
out_of_date 1`, and **0** non-reconcile log rows were written — with zero drift
the sweep makes no marketplace calls at all, exactly as designed.

Routes verified deployed and guarded first: both return **401** unauthenticated
on production (a 404 would have meant the deploy had not carried them).

### 🟡 One observation still outstanding

**The `*/30 * * * *` schedule has not fired on its own yet.** The workflow file
is confirmed on GitHub with the new cron (`sha b89f4bde`), both jobs, and the
dispatch option — but the newest *scheduled* run is #152 at `02:57Z`, which is
the hourly drip. GitHub is explicit that `schedule` is best-effort and a newly
added cron commonly lags before it starts firing.

The manual dispatch proves the whole path — Actions → secret-guarded route →
sweep → audit row. What is still unobserved is only the trigger itself. Confirm
with one query rather than watching the UI:

```bash
# expect rows roughly every 30 minutes once GitHub picks the schedule up
select created_at, message from ebay_sync_log
where action = 'reconcile_status' order by created_at desc limit 5;
```

## 2026-08-21 (5) — Status-drift reconcile sweep: the safety net under the delist hook

Built because `after()` cannot be made reliable on Netlify. Rather than chase a
better scheduling primitive, the sweep asks a question no primitive can answer:
**"is anything sold still live right now?"** — and fixes it.

That catches a missed delist regardless of cause: a frozen container, a
marketplace API error, or a status-write path nobody hooked.

### Shape

- `detectEbayStatusDrift()` / `detectEtsyStatusDrift()` — **pure, exported**
  mirrors of each channel's `handleProductStatusChange` branches. Pure so the
  rules are testable with no database and no marketplace account.
- `reconcileEbayStatusDrift()` / `reconcileEtsyStatusDrift()` — scan, detect,
  and **delegate the repair to `handleProductStatusChange`**. The sweep owns
  detection only; duplicating withdraw/hide/restore is how two implementations
  drift apart.
- Two routes, `/api/admin/{ebay,etsy}/reconcile-status`, each guarded by that
  channel's EXISTING cron secret. No new repository secret — a new secret is a
  new way for a cron to 401 silently, and that has bitten this project before.
- Two GitHub Actions jobs on `*/30 * * * *` (**every 30 minutes**), plus a
  `reconcile-status` manual-dispatch option.

⚠️ **Two channels, two routes, two secrets — deliberately.** DECISIONS says
"Etsy and eBay remain independent channels"; one combined sweep would have
needed a new shared secret and coupled the two.

### Design decisions worth keeping

- **Write-blocked listings are exempt.** A quarantined listing is a deliberate
  decision; a sweep that "repairs" it would write to a listing the owner
  suspended on purpose. Covered by a test.
- **Only settled states are scanned** — `published`/`out_of_date`/`hidden_oos`/
  `ended` on eBay, live states + `delisted` on Etsy. `pending`/`review`/`error`
  are mid-flow and not the sweep's business.
- **A clean run still logs.** "The sweep ran and found nothing" is the evidence
  the net is alive; a silent no-op is indistinguishable from a cron that stopped
  firing.
- **Absolute `deadlineAt` stamped on entry**, 20s, same lesson as the price push.
  Checked per product, so the overshoot is one marketplace call.
- ⚠️ **Etsy keys on STATUS ONLY; eBay also considers quantity.** That asymmetry
  is inherited from the hooks being mirrored — there is a test pinning it so a
  future "consistency" edit has to face the decision rather than silently change
  behaviour.

### Why every 30 minutes, and NOT awaiting the hook in checkout

The obvious way to get exposure to ~0 is to `await` the hook in the PayPal
capture route. **Rejected**, and the reason is the line's position: the payment
is **already captured** by the time the hook runs, so anything that hangs there
converts a successful payment into an error page for the buyer.

🔴 **Neither marketplace client has a request timeout** — verified, zero
`AbortSignal` in `lib/ebay/client.ts` and `lib/etsy/client.ts` — and both retry
3× with 1s/2s/4s backoff (**7s of pure sleep** plus four round-trips). So the
tail is unbounded, and Netlify's gateway cuts at ~26–30s. Awaiting would put an
unbounded dependency in the payment path to save a window a cron already bounds.

Every 30 minutes cuts exposure **12×** from the original 6h for a one-line
change with no buyer-facing risk. Actions minutes are free (the repo is
**public**, verified via the API), and a clean run is ~2s.

⚠️ **Verified the new cron cannot fire anything else.** Each schedule string was
simulated against all seven job conditions: `*/30 * * * *` matches only the two
reconcile jobs; the price pushes, drips and token refresh still map 1:1 to their
own crons. A cron typo there would have run the price push every 30 minutes.

ℹ️ **Cost accepted knowingly:** ~96 extra `reconcile_status` rows/day, against
the ~3,000/day the eBay account-deletion webhook already writes. Logging a clean
run is deliberate — a sweep that logs nothing is indistinguishable from a cron
that stopped firing — but it does add to the sync-log volume tracked in TASKS.

ℹ️ **Left alone on purpose:** adding request timeouts to the marketplace
clients. It is a real latent hazard, but it changes every eBay/Etsy call site
(including long ones like Etsy image uploads), so it is its own change with its
own risk — not something to slip in alongside a cron edit.

### Verification

`tsc` clean · `lint` clean · **1050/1050** (+13) · build **456/456**.

⚠️ **The static page count moved 454 → 456** and that is CORRECT — the two new
API routes each add an entry. STRUCTURE.md calls the count a structural
invariant, so the new baseline is **456**; do not read it as a regression.

**Mutation-tested, each guard in isolation:**

| Mutation | Failure |
| --- | --- |
| drop the write-block exemption | *expected 'delist' to be null* |
| eBay stops noticing `out_of_date` | *expected null to be 'delist'* |
| Etsy narrows off `LIVE_LISTING_STATES` | *expected null to be 'delist'* |

**Dry-run against production, read-only:** eBay **124 scanned → 0 drifted**,
Etsy **128 scanned → 0 drifted**. That negative result matters as much as the
positive tests — a detector that false-positives would delist live inventory.

**Then run for real against production:** eBay `124 scanned, 0 drifted` in
**1131ms**; Etsy `128 scanned, 0 drifted` in **781ms**. No marketplace calls (no
drift to repair), and both wrote their `reconcile_status` audit row. Routes
verified secret-guarded locally — 401 with no secret and with a wrong one.

A regression test encodes the two August failures verbatim — the exact rows as
they sat for twelve days — and asserts the sweep flags both.

## 2026-08-21 (4) — Auto-delist fix CONFIRMED on production; both stale rows reconciled

✅ **Deployed as `main@e81f9f9` ("hook wrap"), published 19:55 EDT**, and
exercised end-to-end against the two products that had been stale since August.
Both are now fully delisted on both channels.

### The test

Deliberately NOT the "mark sold" quick action. `adminUpdateProductsStatus`
recomputes `sold_price` from CURRENT spot and overwrites it
(`admin-products.ts`, the `suppliedSoldPrice ?? getProductPriceValue(...)`
line), which would have rewritten a real sale record — 1146.63 → today's number.
Used a **no-change save in the edit modal** instead, which fires the same hooks
through `adminRevalidateProduct` and touches nothing else.

⚠️ Both sale prices verified unchanged afterwards: **1146.63** and **1116.66**.

### Result

| | before | after |
| --- | --- | --- |
| Monaco — eBay | `out_of_date`, qty 1 | **`hidden_oos`, qty 0** |
| Monaco — Etsy | `active` / `active` | **`delisted` / `inactive`** |
| Rope chain — eBay | `out_of_date`, qty 1 | **`hidden_oos`, qty 0** |
| Rope chain — Etsy | `active` / `active` | **`delisted` / `inactive`** |

Log rows written: `etsy delist ok` at `00:02:09` (Monaco) and `00:06:07` (rope
chain); `ebay hide_oos ok` at `00:05:11` (Monaco).

✅ **`after()` demonstrably runs on Netlify.** The Netlify function log shows
request `a1986ec3` emitting `[deepfield] synced 1 product(s)` with
`Duration: 995.47 ms` — that line comes from inside the `after()` callback, so
the runtime is draining it rather than freezing it. Before this change that work
was killed.

✅ **No `[product-status-hooks]` error lines appeared**, so nothing rejected —
the new logging had nothing to report.

### 🔴 The "missing" log row was NOT missing — it was FROZEN, and that is the real story

**Correction to the first read of this run.** The rope chain's `hide_oos` row
DID land, at `00:08:15.296` — **127.6 seconds** after its own `upsertListing`
stamped `00:06:07.664`. Checked too early and reported missing. All 39
`hidden_oos` listings now have a matching `hide_oos` row; none are absent.

⛔ **Two sequential `await`s cannot be 128s apart unless the process stops in
between.** That is the Lambda freeze, and it is the same mechanism as the
original August bug — just caught in the act this time.

**Clock skew is ruled out.** `ebay_listings.updated_at` is stamped by the NODE
process and `ebay_sync_log.created_at` by POSTGRES, so a constant offset would
mean skew. The Monaco's pair — same two statements, same code — is **0.469s
apart**. The clocks agree; the 127.6s is real elapsed time.

**Both late completions coincide with the next request to the site**: the
Monaco's whole eBay branch landed at `00:05:11` (an admin page load) and the rope
chain's trailing insert at `00:08:15` (an admin reload). Freeze on response →
thaw on container reuse → the suspended work finishes.

### What this means for `after()`

⚠️ **`after()` is an improvement, not a guarantee, on this platform.** The Next
docs are explicit: the feature matrix in `deploying-to-platforms.md` lists
`after()` as **"Requires graceful shutdown support"**, and `self-hosting.md#after`
describes that as a SIGTERM drain with a 10–30s window. Netlify's Lambda model
**freezes** the container when the response flushes; it does not drain.

Observed on the save request (`a1986ec3`, `Duration: 995.47 ms`): inside that
~1s the callback finished **Etsy and Deep Field**, and eBay — which does an extra
`ensureFreshAccessToken` round-trip before its bulk call — was still in flight
when the function returned, and froze.

✅ **So the fix is real but partial.** Work that completes inside the response
window now lands reliably where it used to be dropped. Slower work still freezes
— and completes only if the container is reused before it is reclaimed.

⛔ **This also sharpens the original August diagnosis.** It was never "the work
is killed" — it is "the work is FROZEN, and is lost only if the container is
never reused before being reclaimed." That is exactly why it was 39/41 rather
than 0/41: on a busy site containers are usually reused within minutes; the two
misses landed on containers that went cold and were reclaimed with the work still
suspended.

⚠️ **Practical rule:** do not read a missing log row as a failed delist, and do
not read a present one as proof it was timely. `ebay_listings.sync_state` and
`last_pushed_qty` are the operative state; the log row may arrive minutes later.

⚠️ **The Monaco run is contaminated and should not be used as evidence.** Its
eBay `hide_oos` landed at `00:05:11`, ~3 minutes after the save, and a manual
diagnostic had already set that offer's quantity to 0 directly at `00:04:27`
while investigating. The **rope chain** run is the clean one — log stream open,
no interference — and there both channels acted inside the same callback
(`00:06:07`).

### Also learned

- The admin edit modal has a **"Save this listing?" confirmation dialog**. The
  first save attempt did nothing because only the SAVE button had been clicked,
  not the dialog's confirm. Worth knowing before concluding a save did not fire.
- The admin list's ETSY/EBAY status chips load **asynchronously**; on first paint
  every row reads `NOT LISTED`. That is not real state — wait for the chips.

## 2026-08-21 (3) — The auto-delist hook was a floating promise; ~1 sale in 20 was dropped

🔴 **Root cause found and fixed.** Two sold products stayed live on eBay and
Etsy because the auto-delist hook was launched as a bare floating promise and
the serverless container froze before it finished.

### The hook did not FAIL — it was killed

`handleProductStatusChange` writes a `status_change_hook` error row for **any**
throw, and that path demonstrably works: it fired twice for
`10k-gold-monaco-cuban-link-necklace` on 2026-07-29 (HTTP 400). For the August
misses there is **no error row, no success row, and no partial write.**

`hideListingQuantityZero` does four things in order — token, eBay call,
`upsertListing` (`sync_state: 'hidden_oos'`, `last_pushed_qty: 0`), then the
`hide_oos` log. Both listings were still `out_of_date` with `last_pushed_qty: 1`,
so **step 3 never ran and nothing threw.** Execution simply stopped.

⛔ **That distinction is the whole diagnosis.** An exception leaves a trace here.
Silence means termination, not failure — and the only thing that terminates
mid-await is the platform.

### Why

The hook was invoked **only** as an un-awaited promise, at six call sites:

```js
void handleEtsyProductStatusChange(ids).catch(() => {});
void handleEbayProductStatusChange(ids).catch(() => {});
```

Netlify freezes the Lambda once the response flushes, killing any in-flight
eBay/Etsy request. Next registers `after()` callbacks as pending work and drains
them before exit (`docs/01-app/02-guides/self-hosting.md`); a bare `void promise`
is not registered at all. **`after()` was used nowhere in this codebase.**

The `.catch(() => {})` is what made it invisible for twelve days.

### It is a RACE, not a broken path

**39 of 41** sold products delisted correctly on each channel. The 2026-07-24
batch shows 28 in one minute, all fine, and the hook worked again on
**2026-08-12 — after both failures.** Nothing about those two products is
special; they lost the race.

⚠️ **Both misses happened to be items that sold ON eBay**, so eBay zeroed its own
quantity and Etsy showed them unavailable — the marketplaces covered for us. A
**website or in-store sale has no such safety net**: the item stays live and
buyable on both channels until a human notices. The PayPal capture route was
therefore the most dangerous of the six sites, not the admin one.

### The fix

New `lib/product-status-hooks.ts` — `scheduleProductStatusHooks(ids, opts)` is
now the single entry point, and all six call sites go through it:

1. **`after()`** instead of a floating promise, so the runtime waits.
2. **`Promise.allSettled`**, so one marketplace being down cannot cancel the
   other or skip the Deep Field push.
3. **Failures logged**, not swallowed. Best-effort is not a reason to be silent
   about a sold item that did not come down.
4. `scanOutOfDate` is opt-in: admin writes can change listing CONTENT, a sale
   only changes status.

**A second, independent hole closed:** in the admin edit modal the product row
(status included) was written at `AdminShell.tsx:3581`, but
`adminRevalidateProduct` was not called until line 3630 — **after** the
video-commit early return. A video error therefore stranded a status change with
no cache purge and no delist. The call now happens immediately after the row is
written; saving a product and announcing the save are separate concerns.

**Removed `queueDeepFieldSync`.** It was a `void … .catch()` wrapper with no
callers left — the exact shape that caused this. Leaving it would have been an
invitation to reintroduce the bug.

### Verification

`tsc` clean · `lint` clean · **1037/1037** (+4 new, −1 orphaned) · build
**454/454** from a deleted `.next`.

**The four new tests were mutation-tested**, each property in isolation:

| Mutation | Failure |
| --- | --- |
| `after()` → `void` floating promise | *expected [] to have a length of 1* |
| `allSettled` → `all` | *promise rejected "eBay is down" instead of resolving* |
| logging → swallowed | *expected "error" to be called 1 times, but got 0* |

**Runtime-checked** after a clean dev restart: `/`, `/es`, `/shop`, `/checkout`
all 200; `POST /api/paypal/capture-order` → `400 Missing paypalOrderId` and
`POST /api/paypal/webhook` → `401 Invalid webhook signature`, i.e. both changed
routes reach their own validation, so the new `after()` import and helper resolve
in the real module graph. Zero console errors **in a fresh tab** — the first read
showed stale HMR errors from the killed server, which is exactly the cumulative
-buffer trap already recorded in this file.

⚠️ Deleting `.next` under a running dev server 500s every route with
`ENOENT … build-manifest.json`. That is the deleted build dir, not the code —
restart the server rather than debugging it.

## 2026-08-21 (2) — Inventory #82 reattached: end-and-republish, write-block lifted

✅ **DONE ON PRODUCTION, owner-approved.** The mug is back under normal
management and the daily price push now owns it like every other listing.
**`EBAY_WRITE_BLOCKED_PRODUCT_IDS` is now EMPTY.**

### What was actually wrong

The daily push reported "1 blocked" every run and nobody had priced the item in
17 days. Measured 2026-08-21:

| | |
| --- | --- |
| Live on eBay (`800354878200`) | **$928.69**, Active, 16 views, **1 in cart** |
| Last price the app pushed | **$861.29**, on 2026-08-04 |
| Correct price that day | **$1,068.35** |
| Gap | **underpriced by $139.66 — 15.0%** |

🔴 **The root cause was NOT a config or guard problem.** eBay held exactly ONE
Inventory-API offer for the SKU — `204558136011`, **UNPUBLISHED**, bound to the
**ENDED** listing `800320565937`. The live listing was an external Seller Hub
relist carrying the same custom label but attached to **no** Inventory offer.
The price push writes through `bulk_update_price_quantity`, so it could not
reach that listing by any route.

⛔ **Lifting the write-block alone would have made this WORSE.** The push would
then have written to the unpublished offer, succeeded, and advanced
`last_pushed_price` — while the live listing stayed frozen. The dashboard would
have read "0 blocked" and the drift would have kept growing, unseen. Anyone
tempted to "just remove the pin" in a similar case should read this twice.

### What was done

1. **Ended** the detached relist `800354878200` (Trading `EndFixedPriceItem`,
   reason `NotAvailable`). Verified `Active` → `Completed`.
2. **Reset local state** to `sync_state: 'ended'`, `ebay_listing_id: null`,
   `last_error: null`, `error_count: 0` — which is what makes the app's own
   publish path treat it as a fresh publish and refresh the offer first.
3. **Removed the pin** from `EBAY_WRITE_BLOCKED_PRODUCT_IDS` (now empty).
4. **Published through `runSyncStep(id, 'publish')`**, deliberately NOT raw API
   calls, so the content hash, price, quantity and sync state all landed the
   same way they do for every other listing.

**Result — new listing [`800547117368`](https://www.ebay.com/itm/800547117368),
live at $1,068.35.** eBay itself links the chain: the old item now reports
`relistedItemId: 800547117368`.

### Verified, not assumed

- Offer `204558136011`: **PUBLISHED**, listing **ACTIVE**, eBay price
  `1068.35` == `last_pushed_price`.
- Old listing: `Completed`, not Active.
- `isEbayWriteBlocked` → **false**; pinned set `[]`.
- Planner over all 87 live listings: **blocked 0** (was 1).
- Seen on the live page: *"Your item is for sale"*, $1,068.35, 10 photos.

⚠️ **Shipping changed $15.00 → $59.00, and that is CORRECT.** At $1,068.35 the
item falls in the `$1,000–2,500 → $59` band (`checkout-shipping.ts`
`STANDARD_SHIPPING_TIERS`). The old $15 was a pre-tier leftover that never got
updated because the listing was unmanaged — so the repair fixed a second, quieter
inconsistency. The listing had been under-charging shipping by $44.

ℹ️ eBay returned a publish warning — *"Condition is not applicable for this
category. The condition value submitted has been dropped."* — and the old
listing showed the same "Condition: -- not specified". Pre-existing behaviour of
category 37993, not a regression from this work.

### Test changes

Two tests in `ebay/__tests__/sync.test.ts` destructured the pinned set and broke
when it emptied. Re-pointed rather than deleted:

- `has no pinned write-blocks` asserts the set is empty — a stray re-pin is a
  listing the push silently stops updating, so it is worth failing on.
- `a pinned id would block regardless of last_error` keeps the pinning mechanism
  covered against a synthetic id.
- `keeps a write-blocked listing out of the price-push plan` now drives the
  **detached-relist** path, which is the live block now.

### Full reconciliation sweep (all 87 live listings vs eBay)

Run before the repair, one `getOffer` per listing:

- **84 healthy** — published offer, ACTIVE listing, eBay price matching
  `last_pushed_price` **exactly**. Zero price drift, zero listing-id drift, zero
  API errors.
- **2 sold** (`10k-gold-monaco-cuban-link-necklace`,
  `10k-gold-rope-chain-necklace`) — offers PUBLISHED but listings
  `OUT_OF_STOCK`. Both sold on eBay itself; confirmed not purchasable. Their
  Etsy rows still read `active` while Etsy serves *"this item is unavailable"* —
  stale local state, no live risk. See TASKS.
- **1 detached** — the mug, now repaired.

**Gate:** `tsc` clean · `lint` clean · **1034/1034** · build **454/454**.

## 2026-08-21 — Marketplace price push: the bookkeeping was the bottleneck

🔴 **`ebay-price-push` failed (GitHub run #142, HTTP 504 `Inactivity Timeout`
after 32s) — and the price push had actually SUCCEEDED.** 50 prices went up on
eBay and the summary row was written at `11:59:58.727Z`. The gateway hung up a
fraction of a second before the handler returned, so GitHub marked the job
failed. The 504 was a REPORTING failure, not a work failure.

⛔ **Do not read "the job went red" as "the prices did not update."** Check
`ebay_sync_log` for the `scheduled_price_push` summary row before assuming
anything was lost.

### What was measured (not inferred)

From the 50 individual `price_push` rows for that run:

| Measurement | Value |
| --- | --- |
| First → last push write | **22.22 s** (exactly the 22s budget) |
| Mean per item | 454 ms |
| Gap at the chunk-1/chunk-2 boundary | 6,524 ms (one bulk eBay call) |
| Everything before the first write | **≥ 9.7 s**, by arithmetic |
| Total | **32 s** → gateway 504 |

Subtract the 6.5s eBay gap from 22.22s: **15.7s ÷ 100 round-trips = 157ms
each** — a textbook Netlify→Supabase latency. eBay was never the bottleneck.
50 prices go up in **two** bulk calls; recording them cost **100 serialized
round-trips**, because `recordEbayPricePushSuccess` awaited an `upsertListing`
AND an `insertSyncLog` per listing.

### Two causes, both fixed

1. **The budget could not bound the request.** `startedAt` was stamped inside
   `pushEbayPriceCandidates`, so setup (spot fetch, connection read, listing +
   product queries) fell outside the ceiling it claimed to enforce. 22s of
   budget + ~10s of setup = 32s. Now an **absolute `deadlineAt`** stamped on
   entry to `runScheduledPricePush`, and the constant is **20s** (was 22s),
   leaving headroom under Netlify's 26s synchronous ceiling.
2. **Bookkeeping was per-listing.** New `bulkPatchListings` and
   `insertSyncLogs` in both stores collapse a chunk's writes into two
   round-trips.

⚠️ **eBay checks its deadline only BETWEEN 25-offer chunks**, so a naive check
still overshoots by a whole chunk — and one bulk call was measured at 6.5s. The
loop now requires headroom equal to **the worst chunk seen so far in this run**:
free on a fast day, self-tightening on a slow one, and never blocking the first
chunk. Etsy checks per item, so its overshoot is one listing and it needs no
headroom term.

### Etsy had the same bug and was losing work silently

Etsy never went red, so nobody looked. It had been **deferring 15–18 listings
every day since 2026-08-20** — 41 of 56 candidates inside 20.9s of its 22s
budget. Those listings sat at stale prices for a day each. Same two fixes
applied. Etsy has no bulk price endpoint, so its per-item API call stays; only
the two Supabase writes per listing were batched away (~314ms of the measured
522ms/item).

### Theories killed rather than carried forward

- **Cold start** (inherited unproven from the 2026-08-20 `facebook-drip`
  investigation): the unauthenticated 401 path on production returns in
  **0.23–0.67s** across 5 attempts. The route boots fast. **Dead — do not
  re-raise it for these routes.**
- **`pruneOldSyncLogs` scanning a bloated table**: assumed to be an amplifier,
  and it is not. The cutoff is **90 days** and the oldest row is 42 days old,
  so it deletes nothing.

🔴 **STILL NOT ESTABLISHED: what the remaining ~5–7s of setup is.** Cold start,
spot fetch (capped at 1.5s by `SPOT_FETCH_TIMEOUT_MS`) and the three Supabase
reads account for only ~3s of the ≥9.7s. Recorded as open rather than guessed
at; the fix does not depend on the answer.

### Also corrected

- **"Triggered via pull request" was a GitHub *mobile app* mislabel.** Every run
  on the web UI, #142 included, is `Scheduled`. The workflow has no
  `pull_request` trigger and has NOT diverged from the source folder.
- **This is a boundary condition, not a new break.** Only 3 failures in 142 runs
  (#2, #124, #142). Run **#141 the day before had the identical 50-pushed /
  5-deferred workload, took 31s, and passed.** 38s failed. The margin was
  seconds.

### Verification

`tsc` clean · `lint` clean · **1033/1033 across 101 files** (was 1029/100) ·
build **454/454 static pages** from a deleted `.next`.

**The four new tests were mutation-tested, not just run green.** Re-introducing
each bug makes them fail: per-item writes → *"expected spy to be called 2 times,
but got 30 times"* on both eBay and Etsy; deadline measured inside the loop →
*"expected 30 to be 25"*. A guard that cannot fail is not a guard.

**The new eBay `upsert(onConflict: 'product_id')` path was verified against the
real table**, because eBay's old helper was update-then-insert and this shape
was unproven there (Etsy's was already in production use). Two live rows were
backed up, upserted with their own current values, confirmed at 126 rows
unchanged, and restored byte-for-byte.

### Found while investigating — not fixed

`ebay_sync_log` is **77,617 rows, 75,459 of them (97%) eBay `account_deletion`
webhook receipts**, arriving at ~126/hour. Nothing prunes them for 90 days, so
the table grows ~3,000 rows/day for no operational benefit. Not the cause of
this failure. Tracked in `TASKS.md`.

## 2026-08-20 — The drip diagnosis was WRONG; cause still unestablished

✅ **DEPLOYED, and run #125 proves the new code is live.** Its `facebook-drip`
log:

```text
HTTP 200
{"published":0,"skipped":0,"deferred":0,"message":"Scheduled queue check complete: 0 published, 0 skipped."}
```

`deferred` exists **only** in the new code, so this run exercised it. **HTTP 200,
step time 1s** — against #124's 25s. It also independently confirms the empty
queue that broke the original diagnosis: `published 0, skipped 0`.

⚠️ **Read what that does and does not show.** With zero rows the budget loop
never iterates, so 25s → 1s is **not** the budget working — it is the same
trivial handler on a healthy platform. That is evidence FOR the transient-stall
reading, not against it. The lazy `./images` import shipped in a later deploy
and has not yet had a scheduled run.

The owner supplied one fact that broke the 2026-08-19 (4) diagnosis: **there
were no scheduled posts**. With an empty queue `runScheduledDrip` does three
Supabase calls and returns — it cannot take 25 seconds. The theory that
`facebook-drip` had published more than fit in 26s was therefore impossible.

### What is actually established

| Fact | Evidence |
| --- | --- |
| Handler work with 0 due rows is trivial | 3 Supabase calls; read from source |
| Warm, the endpoint answers in **0.2s** | measured against production |
| That 0.2s is the ROUTE, not middleware | `proxy.ts:21` — `/api/*` is outside the matcher |
| Run #124 took 25s; Netlify cut it at 26s | GitHub Actions |
| 123 of 124 prior runs passed; durations 6s–30s | Actions run list |

⇒ The 25s was **startup or platform, not handler work**. That much is certain.

### What is NOT established — and was claimed too confidently

The follow-up theory was that the route's static import graph
(`facebook/sync.ts` → `./images` → `instagram/images.ts` → `sharp` (19MB of
native binaries) and `instagram/card.ts` → `next/og` (3.2MB WASM)) made cold
starts expensive. The import chain is real and was confirmed by reading source.
**That it caused the 25s was never proven.**

Three attempts failed to establish it, each recorded so nobody repeats them:

- **Grepping the built route chunk** — useless. `route.js` is a 1.0K stub and
  the real code lives in shared chunks; the positive control read 0 too, which
  is the only reason the method was caught as meaningless.
- **Timing a cold `next start` locally** — 10ms. A local machine with warm page
  cache does not model a cold serverless container.
- **Instrumenting `Module._load` to log heavy loads** — the probe works
  (verified against a plain `require('sharp')`) but fired **zero** times even for
  `card-preview`, which statically imports the card renderer and returned a
  route-level 401. Under the webpack-bundled server the probe does not observe
  what it does in plain Node, so the result neither confirms nor refutes.

With 1 failure in 124 runs, **a transient Netlify or Supabase stall remains a
live alternative** and is not excluded.

### What was kept, and why

Both changes stay as defence in depth, with their comments corrected to stop
claiming they fixed anything:

- **The 20s wall-clock budget.** Correct on its own terms — an unbounded loop
  over a third party inside a 26s ceiling will fail once a queue exists. It is
  insurance, not a diagnosis.
- **The lazy `./images` import.** Costs nothing and guarantees the scheduled
  drip, which usually has nothing to publish, cannot pay for an image stack it
  never uses.

**Next step if it recurs:** leave the site idle ~15 minutes, then time a single
unauthenticated POST to the drip route. `/api/*` bypasses middleware, so that
request exercises the real route. Seconds ⇒ startup; fast ⇒ the 25s was
transient.

Gate: `tsc` clean, `lint` clean, **1029/1029 across 100 files**, build exit 0,
**454/454 static pages**.

## 2026-08-19 (4) — Social drips were unbounded in TIME; Netlify cut them at 26s

Owner forwarded a GitHub Actions failure email: `facebook-drip` red,
`curl (56) Failure when receiving data from the peer`, exit 56, POST step 25s,
job dead at 26s.

**Not a network fault and not an application error.** `curl (56)` is the server
closing the connection mid-response. Netlify's ceiling for a SYNCHRONOUS
function is **26 seconds**, and the run walked straight into it.

**What guaranteed it.** `runScheduledDrip` selected up to
`SOCIAL_SCHEDULED_DRIP_BATCH_SIZE` (**25**) due rows and published them
sequentially with **no time budget** — each one uploading photos to Meta,
creating the feed post, then reading it back to verify. The batch was bounded by
COUNT and never by TIME, and time is the only thing the platform enforces. The
Instagram drip carried the byte-identical loop; it passed at 11s that day
because it had little to do, not because it was safe.

⚠️ **`export const maxDuration = 60` on both routes was doing nothing.**
`maxDuration` is a Vercel contract; Netlify ignores it. It now reads `26` with a
comment saying so, because the next person to hit a timeout will otherwise try
raising it.

### The fix: refuse to START a row that cannot finish

`createDripBudget()` in `social-queue-schedule.ts`, shared by both channels so
they cannot drift apart. `SOCIAL_DRIP_TIME_BUDGET_MS` is **20s**, leaving ~6s for
the connection lookup, the closing sync log and serialisation.

The check is *"would another row fit"*, not *"have we run out"*. It measures
rows as they run and refuses to begin one that cannot complete — a plain
`elapsed > budget` test happily starts an 8-second publish at 19.9s and lands at
~28s, which is the same red job with extra steps. **The first row always runs**,
or a single slow publish would stall the queue permanently.

Anything not attempted is returned as `deferred` and named in the sync-log
message; the next hourly run picks it up. A red job becomes an honest 200.

✅ **No duplicate-post risk, then or now.** `runPublishStep` early-returns
`Already published.` on `sync_state === 'published' && fb_post_id` and carries
explicit recovery for "Meta completed an earlier feed request but the server
stopped before" recording it. The rows published before the 2026-08-19 timeout
were safe; the rest simply waited.

Five tests pin the budget, **negative-controlled**: swapping in the naive
`elapsed > budget` fails exactly the two assertions that matter. `npm test`
**1024 → 1029**.

⚠️ This cannot rescue a run where ONE publish exceeds the whole 26s ceiling. If
that starts happening the answer is a background function, not a bigger number.

### A `pull_request` trigger was suspected and disproved — recorded so it stays disproved

The GitHub **mobile app** labelled run #124 "Triggered via pull request by
chrissurette". That produced a plausible and alarming theory: that the repo's
workflow carried a `pull_request` trigger this folder does not, and therefore
that opening a PR could publish to the live Facebook Page and Instagram account.

**All of it was wrong.** Checked on github.com:

- The run page reads **"Triggered via schedule"**, `on: schedule`, and all 124
  runs are listed as `Scheduled`.
- The repo's `.github/workflows/scheduled-jobs.yml` is **byte-identical** to
  this folder's — 198 lines, `on:` declaring only `schedule` and
  `workflow_dispatch`.
- The run fired **2026-08-19 23:00:28 −4:00 = 03:00 UTC**; UTC hour 3 is in
  `0 0-5,16-23 * * *`. 28 seconds late, which is normal.

Two compounding errors, both worth naming. The phone screenshot's `11:03` was
**PM**, read as AM — which put the run outside the cron window and appeared to
corroborate the app's label. And the correct deduction was already in hand and
was overridden: under these `if:` conditions, **only** `github.event.schedule`
matching the drip cron can produce "two jobs ran, three skipped". A
`pull_request` event leaves both `github.event.schedule` and `inputs.job` empty,
which skips all five.

**Trust the `if:` deduction over the mobile app's event label.** The app is not
a reliable source for what triggered a run.

Gate from a deleted `.next`: `tsc` clean, `lint` clean, **1029/1029 across 100
files**, build exit 0, **454/454 static pages**.

## 2026-08-19 (5) — Reviews reconciled against the live profile: `TESTIMONIALS` 13 → 16

✅ **DEPLOYED 2026-08-19 and confirmed on production.**

**Verified by fetching production, not assumed:**

| Surface | `Nolan Olivier` | `Onur` | New reviews | Yisel's OLD text |
| --- | --- | --- | --- | --- |
| `/` | **0** | **0** | all five present | **0** |
| `/es` | **0** | — | Mayelin's Spanish original present | **0** |
| product page | **0** | **0** | present | — |
| legacy `.co` | **0** | — | present | — |

Yisel's new text (`casually on facebook`) serves on all of them; the ES surface
carries `casualmente en facebook` and `una de las argollas`.

⚠️ **The owner reported the deploy "didn't land" — it had. It was browser
cache.** A hard refresh cleared it. Worth the ten seconds before ever
re-deploying or re-syncing staging on that symptom, because both are wasted
work and neither fixes a client-side cache:

```bash
curl -s "https://naplesestatejewelry.com/" | grep -c "Nolan Olivier"
```

Two facts made the diagnosis quick rather than speculative: the origin sends
`Cache-Control: public, max-age=0, must-revalidate` and Netlify's edge returned a
**hit whose cached copy already held the new content**, and the codebase has
**no service worker**, so nothing on the site deliberately keeps an offline copy.

Owner asked to bring in all the Google reviews. The standing note said "four
missing (13 of 16)". **It was five**, and the note's arithmetic never worked —
16 − 13 = 3, and neither number was right.

Added, all verbatim from the live profile: **Ruthe Lloyd, Ariel Babastro,
Ryan Smith, Edna Cavazos, Mayelin Pérez**.

### The two traps that had caused the undercount

1. **The Maps review pane paginates on its OWN scroll container.** Scrolling the
   window loads nothing; the earlier read stopped at ten cards and never saw the
   tail. The container is `div.m6QErb.DxyBCb.kA9KIf.dS8AEf` — scroll it until
   the card count stops growing (16), then click every *"More"*.
2. **Google appends a trailing `" …"` to `textContent`** on cards whose text
   ends in an emoji, even when nothing is truncated — Cristian's and Douglas's.
   Already documented inline for Douglas; confirmed again by length arithmetic
   (118 chars of real text + `" …"` = the 120 Google reports).

### Mayelin Pérez inverts the verbatim pairing

She wrote in **Spanish**, and Google's card shows a **machine translation** by
default with the original hidden behind *"See original (Spanish)"*. Publishing
what is visible would have shipped Google Translate's words as a named
customer's. Her entry therefore stores `quoteEs` as the **verbatim original**
and `quote` as our translation — the inverse of every other row. The file header
now states the rule as *"the reviewer's own language is the verbatim side"*,
rather than assuming English is.

⚠️ Her original lower-cases the brand — "Chris con Naples estate jewelry" —
and that is left exactly as posted.

### Verbatim quirks preserved, deliberately

Ryan's **"kinda weary"** (for "wary") and Edna's missing space in
**"pressured.I really appreciated"** ship as written. The Spanish translations
render the intended meaning, which is what a translation is for.

### The list is now RECONCILED against the profile — 16, matching exactly

Three entries did not reconcile, and the owner supplied the reason: **he
accidentally deleted his original Google Business Profile and rebuilt it from
scratch.** Those reviews were real and were his; they did not survive the
rebuild. (An earlier guess in this session — that they came from the separate
*Naples Jewelry Buyers* profile — was **wrong**; the owner confirms that
business is not his, the name is coincidence. Do not repeat that inference.)

| Entry | Was | Action |
| --- | --- | --- |
| **Nolan Olivier** | gone with the old profile | **removed** |
| **Onur** | gone with the old profile | **removed** |
| **Yisel Perez** | re-reviewed on the NEW profile, different text | **quote replaced** with her current words |

Yisel was updated rather than dropped: she is still a live reviewer, only her
text is new. Leaving the old words under her name was the worst of the three
options — a reader who clicked "Read on Google" would find her saying something
else, which from the outside is indistinguishable from a fabricated quote.

⛔ **New standing rule, now in the file header: every entry must still exist on
the live profile.** Each card renders a "Read on Google" link, so a quote that
is no longer there sends the reader to look for something they will not find.
Genuine-but-unverifiable is, on a page that invites verification, the same
problem as invented. The list is therefore **reconciled** against the profile —
drop what has vanished, refresh what has changed — not merely appended to.

**Net: `TESTIMONIALS` 13 → 16**, a 1:1 match with the live profile.

⚠️ **Correction to an earlier line in this entry:** the marquee math was
misreported as "36 cards per half (`repeatsPerHalf` 2 × 18)". Wrong.
`MIN_CARDS_PER_HALF` is **8**, so `repeatsPerHalf` is **1** at any list length
above 8, and a **single** track holds both halves (`repeatsPerHalf * 2` passes).
At 18 that was 18 per half / 36 in the track / 126s; at 16 it is **16 per half,
32 in the track, 112s**.

### Verified

Rendered in both locales on the dev server: all five new names present on `/`;
`kinda weary buying gold` and `pressured.I really appreciated` intact; on `/es`
Mayelin's original Spanish renders (`también había perdido una de las argollas`,
`Chris con Naples estate jewelry`) with **no** English leaking into the Spanish
surface. After the reconciliation: `Nolan Olivier` and `Onur` absent from both
locales, Yisel's new text present and her old text gone in EN **and** ES.

Marquee re-measured at the final count of 16 — **32 figures in the track, 16 per
half, halves byte-identical at 5408px each, duration 112s**, `margin-inline-end`
intact, wrapper still carrying `data-customer-reveal-skip`. Measured scroll speed
**48px/s**, matching the ~49px/s recorded when the marquee shipped, so changing
the list length did not change how fast the band moves. That holds by
construction — duration is `cardsPerHalf × SECONDS_PER_CARD`, so speed reduces to
`cardWidth / 7` regardless of how many reviews exist.

ℹ️ A second, zero-width `.testimonial-marquee` exists in the DOM inside a
`display: none` container directly under `<body>` — a dev-mode artifact, present
before this change and inert. Do not chase it as a duplicate-render bug.

**Gate, from a deleted `.next`:** `tsc` clean · `lint` clean · **1024/1024
across 100 files** · build **454/454 static pages**.

## 2026-08-19 (4) — The double sign-in/guest prompt is gone, and the survivor is no longer off-screen on a phone

✅ **DEPLOYED 2026-08-19 and owner-confirmed good on production.**

**Confirmed by fetching production, not assumed.** All 15 JS chunks behind
`https://naplesestatejewelry.com/checkout` were downloaded and scanned:

| Check | Result |
| --- | --- |
| `checkout-auth-overlay` (deleted screen 2) | **0** |
| `checkout-auth-card` (deleted) | **0** |
| `How would you like to check out` (old 2-option heading) | **0** |
| `checkout-page` — *control for the styled-jsx scan* | **1** |
| `How would you like to continue` (the surviving gate) | **1** |
| `Continue as Guest` / `Create Account` / `Cancelar` / `Crear cuenta` | **1 each** |
| `--app-vh` still shipping — *control* | **3 chunks** |
| `/` · `/es` · `/checkout` · `/es/checkout` | all **200** |

⚠️ **Two false readings were hit and corrected while running this** — both are
the "broken scan" failure mode this project has been bitten by before, and both
initially looked like clean passes:

1. The downloaded chunks were saved with a **double** leading underscore
   (`__next_...`, because the URL path starts with `/`), so a
   `_next_static_chunks_*` glob matched **nothing** and every grep returned 0 —
   including the positive control.
2. Grepping the static `.css` files for `.checkout-auth-overlay` returned 0, but
   so did the `checkout-page` control: **styled-jsx rules compile into the JS
   bundle, not into a static stylesheet.** The CSS files can never prove this
   either way.

A zero is only evidence when a positive control in the same scan is non-zero.

**Reported by the owner from a phone:** proceeding to checkout while signed out
asked "log in or continue as guest" **twice** — first a four-option screen, then
a thinner two-option one. He also reported the second one sat **too far down,
out of the viewport**, so he had to scroll to reach it.

Both reports are correct, and they are two separate defects.

### (a) Why it asked twice

Two components, both firing:

| | Where | Options |
| --- | --- | --- |
| Screen 1 | `CartDrawer.tsx`, local `CheckoutGate` | Log In / Create Account / Continue as Guest / Cancel |
| Screen 2 | `CheckoutClient.tsx`, `.checkout-auth-overlay` | Sign in / Continue as guest |

Screen 2 suppressed itself with a sessionStorage key,
`nej-checkout-auth-choice` — written in exactly one place, `dismissAuthPrompt()`
inside `CheckoutClient`. The drawer's `onGuest` routed to `/checkout` **without
ever writing it**, so checkout had no idea the buyer had already answered.

⚠️ **It was never mobile-only.** Reproduced at **899px** — a desktop width.
There is no media query on either prompt, and `CartDrawer` is the only in-app
link to `/checkout` (no `/cart` route exists), so there is one code path and it
double-prompted on every device. Desktop *looked* clean because sessionStorage
survives for the life of a tab: after one dismissal the flow measured
`sawFirstPrompt: true, sawSecondPrompt: false` forever after. A long-lived
desktop tab hides the bug; a phone opening fresh tabs does not.

### (b) Why the second one was off-screen

`.checkout-auth-overlay` was `position: fixed; inset: 0`, but rendered **inside**
`<div className="checkout-page">` — which carries `data-customer-reveal="visible"`,
whose `transform` / `filter` / `will-change` (globals.css:226) make it a
containing block for fixed descendants. `inset: 0` therefore resolved to the
page box, not the viewport, and `align-items: center` centred the card at the
page's midpoint.

Measured at 375×812 with a one-item cart:

| | |
| --- | --- |
| Viewport | 375 × **812** |
| Overlay box (= `.checkout-page`) | **2409px** tall |
| Card top | **1114px** — 302px below the fold |
| Visible in viewport | **false** |
| Scroll to reach it | **854px** |

The drawer's screen 1, measured identically, had **zero** containing-block
ancestors: box 812px, card 236–576, fully visible. Same CSS technique, opposite
outcome, purely because of where it was mounted.

### What shipped

**Owner picked screen 1. Screen 2 is deleted.**

- **New `src/components/checkout/CheckoutGate.tsx`** — the four-option screen,
  moved verbatim out of `CartDrawer`, plus the choice helpers
  `rememberGuestCheckout()` / `hasChosenGuestCheckout()` and the key
  `CHECKOUT_AUTH_CHOICE_KEY`. One component, one design, both callers.
- **`CartDrawer`** now calls `rememberGuestCheckout()` before routing to
  checkout. ⚠️ That call is the whole fix for the double prompt.
- **`CheckoutClient`** lost `.checkout-auth-overlay`, `.checkout-auth-card`,
  its local `AUTH_CHOICE_KEY` and the two-option markup. It renders the shared
  gate instead, **outside `.checkout-page`** (return wrapped in a fragment), with
  `showCancel={false}` — the buyer is already on checkout, so "Continue as
  Guest" is the way out and a Cancel beside it would duplicate it.
- Direct arrivals — bookmark, restored tab, Back out of PayPal — still get a
  gate. It is now the good one.
- Incidental fix: the old screen 2 built its sign-in link with an **unencoded**
  `next=${prefix}/checkout`. The shared gate uses `encodeURIComponent`.

### Verified in the browser, not assumed

| Check | Result |
| --- | --- |
| Drawer gate options | `Log In / Create Account / Continue as Guest / Cancel` — unchanged |
| After "Continue as Guest" → `/checkout` | **no second prompt**, `sessionChoice: 'guest'` |
| Direct arrival, no prior choice | gate shown, `Log In / Create Account / Continue as Guest` (no Cancel) |
| Direct-arrival gate box | **812px** (was 2409px), card **254–558**, `cardFullyVisible: true` |
| Containing-block ancestors | **[]** — parent is `site-header-offset`, not `checkout-page` |
| Guest dismissal survives reload | gate not re-shown, choice `guest` |
| Spanish `/es/checkout` | `¿Cómo desea continuar?` · `Iniciar sesión / Crear cuenta / Continuar como invitado`, fully visible |
| "Log In" from the gate | `/es/account/sign-in?next=%2Fes%2Fcheckout` — correctly encoded |

**Gate, run from a deleted `.next`:** `npx tsc --noEmit` clean · `npm run lint`
clean · `npm test` **1024/1024 across 100 files** · `npm run build`
**454/454 static pages** (prerender-count invariant holds).

⚠️ The build was mandatory here, not optional: this edit removed rules from a
`<style jsx>` template literal, and `tsc`/`lint` both pass on a broken one.

Decision and the reusable trap: `DECISIONS.md`, *"There is exactly ONE
sign-in/guest gate, and it lives outside `.checkout-page`"*.

### (c) The `<html>` hydration warning, fixed in the same batch

Owner asked for it after the investigation above surfaced it. It had fired on
**every page** in dev since the 2026-08-18 `--app-vh` work.

`<html style={{ backgroundColor: '#f9f9f7' }}>` in `[locale]/layout.tsx` carried
no `suppressHydrationWarning`, while the inline script a few lines below writes
`--app-vh` onto `document.documentElement.style` before React hydrates — by
design, since the token has to land before first paint. React compared its own
prop against the real attribute and found the extra property:

```text
+ backgroundColor: "#f9f9f7"
- background-color: "rgb(249, 249, 247)"
- --app-vh: "812px"
```

⚠️ The `--app-vh: 0px` seen in the dev overlay initially was a **hidden Browser
pane** reporting `innerHeight` 0, not the real value. The mismatch fires with
real values too — confirming it needed the pane displayed to read honestly.

**Fix:** `suppressHydrationWarning` on that element. Correct rather than a
silencer — React already said it "won't be patched up", so it left the DOM alone
and the token always survived; the log was a false alarm about a deliberate
pre-hydration write. It applies to that element only, so genuine mismatches
inside the app are still reported.

**Verified in a CLEAN tab** — the console buffer is cumulative across
navigations and will happily replay pre-fix errors at you:

| Check | Result |
| --- | --- |
| `/` fresh load | console: React DevTools notice + `[HMR] connected`, **no errors** |
| `/es/shop` | **zero** errors |
| Token still lands | `background-color: rgb(249, 249, 247); --app-vh: 1278px` |
| Body still bound to it | `class="min-h-[var(--app-vh)] flex flex-col"` |

**Re-gated after the change**, because this is the root layout and the
prerender count is a structural invariant (`STRUCTURE.md`): `tsc` clean ·
`lint` clean · **1024/1024** · build **454/454 pages**.

## 2026-08-19 (3) — The last six `svh` surfaces converted; the guard now enforces it

✅ **DEPLOYED and owner-verified.** Together with 2026-08-19 (2), the hero-text
drift is confirmed gone by the owner in the Instagram browser.

Verified on production afterwards, not assumed:

| Check | Result |
| --- | --- |
| `.responsive-hero` | `min-height:clamp(24rem, calc(var(--app-vh) * .58), 42rem)` |
| `.site-loading-screen` | `min-height:100vh;min-height:var(--app-vh)` |
| `.checkout-page` | `min-height:100vh;min-height:var(--app-vh)` |
| homepage hero (styled-jsx) | 16 `--app-vh` occurrences, **zero** bare `Nsvh` in its clamps |
| deployed checkout JS | **0** occurrences of `min-height:100svh` |

Owner asked for the five surfaces listed after the hero fix. All five converted,
plus a sixth found while making the guard airtight.

Movement is against the 124px of in-app-browser chrome travel measured on the
owner's phone:

| Surface | Was | Moved |
| --- | --- | --- |
| `.checkout-page` `min-height` | `100svh` | **124.0px** — a page min-height on a live buying path |
| `[locale]/error.tsx` | `minHeight: 70svh` | 86.8px |
| `[locale]/not-found.tsx` | `min-h-[60svh]` | 74.4px |
| `account/page.tsx` fixed wash | `min(42rem, 82svh)` | 74.2px |
| `account/security/page.tsx` fixed wash | `min(42rem, 82svh)` | 74.2px |
| **`.site-loading-screen`** (the sixth) | `100svh` | 124.0px |

The two account rules are `position: fixed` decorative gradients, so they add no
document height — and still resized by 74.2px, dragging the gradient edge across
the page as the chrome moved. **Being invisible to a document-height test is not
the same as being invisible to the reader**, which is the whole point of the
widened rule.

`.site-loading-screen` was not on the owner's list. It is block-level, so while
it is showing it IS the document height. Converting it was one line and it let
the new guard be written with no special-case exemption for it.

### The guard now enforces the rule, not one corner of it

New assertion: **no `svh` sizing or positioning on any customer surface**, across
all of `src/app` + `src/components`. Two deliberate exemptions, both encoded:
`max-height` on a transient overlay (modal, drawer, sticky summary, sticky
filter sidebar — those SHOULD fit what is visible now), and the `--app-vh`
declaration itself, whose value must stay `100svh` as the no-JS fallback. Admin
is out of scope. Negative-controlled with a probe. `npm test` **1023 → 1024**.

### ⚠️ Verification note worth keeping

`tsc` and `lint` both pass on a broken styled-jsx template literal — proven
earlier the same day. So the compile check for anything touching a `<style jsx>`
block is **a real build**, not the type-checker. Every touched route was
exercised (`/`, `/checkout`, `/account`, `/account/security`, a 404) and then
confirmed by a clean production build of all 454 pages.

ℹ️ While doing that, the dev server threw the documented Turbopack
`Unexpected end of JSON input` cache error — caused by running `npm run build`
and then `npm run dev`, which share `.next`. Known, harmless, fixed by wiping
`.next`. Do not chase it as a code fault.

Gate from a deleted `.next`: `tsc` clean, `lint` clean, **1024/1024 across 100
files**, build exit 0, **454/454 static pages**.

## 2026-08-19 (2) — The hero TEXT was still on `svh`; the first fix was incomplete

✅ **DEPLOYED and owner-verified 2026-08-19** — the hero text no longer drifts.

Owner: after the viewport jump was fixed, the homepage hero text alone still
moved a little when scrolling in the Instagram browser — "independent of the
rest of the page".

Correct, and it was the same root cause with the previous fix stopping short.
2026-08-19 (1) converted the hero's RUNWAY and FRAME to `var(--app-vh)` but left
everything positioned INSIDE that frame on `svh`. With the frame now rock
stable, an `svh` offset moves the text against a background that does not —
which reads as more obviously broken than the whole page shifting did.

Measured against the 124px of chrome travel recorded on the owner's phone
(`innerHeight` 729 ↔ 853):

| Rule | Was | Moves |
| --- | --- | --- |
| `.home-hero-top` `top` (phone) | `clamp(3rem, 11svh, 6rem)` | **13.6px** — the reported symptom |
| `.home-hero-bottom` `bottom` (phone) | `clamp(1rem, 3svh, 2rem)` | 3.7px |
| `.home-hero-bottom` `bottom` (≥641px) | `clamp(5rem, 15svh, 10rem)` | 18.6px |
| carousel ring `translateY` | `-12svh` | 14.9px |
| **`.responsive-hero` `min-height`** | `clamp(24rem, 58svh, 42rem)` | **71.9px** |

`.responsive-hero` was not part of the report and is the worst instance in the
codebase: it is a **min-height**, so on every interior page using
`ResponsiveLayout` it moved the document itself, not just its own contents.
Converted with the rest.

**Verified by measurement** at 390px wide across the exact 729 ↔ 853 swing: the
`<h1>` moved **0px**, both hero offsets held at `93.83px` / `25.59px`, and
document height held at 7868. Under `svh` the headline would have moved 13.6px.

### The guard was too narrow, and that is why this shipped

The 2026-08-19 (1) assertion covered **only `HomeHeroStack.tsx`** — one file of a
five-file feature — so it reported success while `HomeHeroOverlay` and
`HomeHero` were still broken. It now scans **all of `src/components/home/`**,
plus a dedicated assertion pinning `.responsive-hero`. Negative-controlled with
a probe file. `npm test` **1021 → 1023**.

### ⚠️ Walked into a documented trap while writing the fix

The first attempt put backticks in an explanatory comment **inside a styled-jsx
template literal**, which ended the string and produced a bogus
`Expected '</', got 'var'` JSX parse error and a 500 on every route.
`CURRENT_STATUS` already warned about exactly this for `HEADER_STYLES`. The
comment now says so inline. **`tsc` and `lint` both passed with the file
broken** — only running the dev server caught it, which is worth remembering:
a template-literal break is a *runtime* compile error here, not a type error.

Gate from a deleted `.next`: `tsc` clean, `lint` clean, **1023/1023 across 100
files**, build exit 0, **454/454 static pages**.

## 2026-08-19 — Google Business Profile corrected; Linda's review published

Two long-open owner-side items closed, both done in Chrome against the live
profile. **Both Google edits went through review and are APPLIED** — re-opened
in the owner's own profile editor afterwards and confirmed live, not pending.

ℹ️ Google's surfaces disagreed with each other briefly while it propagated: the
search summary line already read "Opens 11 AM" while the expanded hours panel
still listed the old `10AM–5PM`. The profile editor is the authoritative view;
do not chase that gap.

### Hours — the NAP mismatch is fixed

The profile read **Mon–Sat 10:00 AM–5:00 PM**, matching neither the site nor the
schema. Now **Sun + Mon closed, Tue–Sat 11:00 AM–3:00 PM**, byte-identical to
`HOURS` in `business-location.ts`. Google's own pending diff confirms it per day.

### Description — no longer claims to be mobile-only

Owner asked for it while preparing for address verification. It still read
*"We're private, mobile, and appointment-only, coming to you in Naples…"* — the
pre-showroom copy the site itself was rewritten away from on 2026-08-17, and the
last place that contradicted the store-first story. Replaced with copy that
leads on the showroom (address, the Sharon Lynch Collections landmark, and
Tue–Sat 11am–3pm) and frames home visits as on request. 661/750 characters.

### Linda Cusumano's review is now on the site — trimmed, by owner decision

Her review was held out because it ends with a stray "Hi baby" inside the review
body. Re-verified 2026-08-19 in the owner's Reviews panel: **she had not edited
it.** The owner was shown the exact text and the three options, and chose to
publish without that line.

🔴 That is a deliberate override of *"A review is published verbatim or not at
all"*, made explicitly and with the trade-off stated — it attributes edited words
to a named real person. Recorded in DECISIONS and inline in `testimonials.ts`,
including a ⛔ marker that it is one exception and not a new policy. Nothing
else in the quote is altered, including the clipped "cannot say enough Chris
Surette". `TESTIMONIALS` **12 → 13**.

Gate from a deleted `.next`: `tsc` clean, `lint` clean, **1021/1021 across 100
files**, build exit 0, **454/454 static pages**. Prerendered homepage carries
"Linda Cusumano" and **zero** occurrences of "Hi baby".

ℹ️ Checked while there and NOT a problem: Google's search snippet for
`/estate-jewelry` still shows `info@naplesestatejewelry.co`. The live page serves
`.com` only — that snippet is a stale pre-migration cache and will clear on
recrawl.

## 2026-08-18 (13) — Jump confirmed gone; diagnostic removed and redeployed

Owner deployed and confirmed from inside Instagram: **the jump is gone.** The
removal then shipped in its own deploy and the owner confirmed the DEBUG button
is gone from the live site.

✅ Verified on production after that deploy: the fix is intact
(`<body class="min-h-[var(--app-vh)]">` plus the pre-paint script) and the
diagnostic is fully absent — **0** occurrences of `vpdebug`, `nej-vpdebug`,
`TURN OFF`, `toolbar travel` and `vh-svh gap` across all **15** shipped JS
bundles, against a **positive control of 8 `--app-vh` hits** so the zeros are a
real absence rather than a broken scan.

Verified on production before removing anything:
`<body class="min-h-[var(--app-vh)] flex flex-col">`, the pre-paint
`setProperty('--app-vh', window.innerHeight+'px')` script, and the
`--app-vh:100svh` no-JS fallback are all serving.

**Removed:** `ViewportDebugOverlay`, its import and mount in
`[locale]/layout.tsx`, the visible DEBUG button, the `?vpdebug=1` handling, the
`nej-vpdebug` storage key, and the component's entry in the `dvh` allowlist —
leaving `AdminShell` as the only exemption. Confirmed **0** occurrences of
`vpdebug` in the built JS.

**Kept:** `--app-vh` and `ViewportHeightToken` (the fix), and
`lib/__tests__/viewport-units.test.ts` (the guard — `*-screen` aliases banned,
`dvh` confined, the hero held free of viewport units, and the `<body>` shell
pinned to the token).

Gate from a deleted `.next`: `tsc` clean, `lint` clean, **1021/1021 across 100
files**, build exit 0, **454/454 static pages**.

## 2026-08-18 (12) — ROOT CAUSE: `svh` is not stable in an in-app browser

The `*-screen` fix shipped and the owner reported the jump unchanged. The
overlay he screenshotted from inside Instagram settles it.

| reading | value |
| --- | --- |
| `vh` / `svh` / `dvh` probes | **all three identical**, and all three moved |
| `innerHeight` | **729 ↔ 853** — 124px of chrome |
| homepage `docH` | **7415–7838**, a **423px** swing |
| `offsetTop` | 0 on the homepage |
| homepage `auto-scroll` | 816×, **max 134px** |

**Instagram resizes the WKWebView natively** rather than retracting browser
chrome, so WebKit sees a plain window resize: no small-vs-large viewport to
distinguish, the three unit families collapse to one number, and that number
tracks the toolbar. The 2026-08-11 batch adopted `svh` precisely because it is
"stable across exactly this event" — true per spec, false here.

**The homepage hero is the amplifier, and the arithmetic closes.** Its runway is
`(100svh - header) + 240svh` = **3.4 × the unit**, so 124px of chrome becomes
3.4 × 124 = **421.6px** against **423px** measured. A page whose height changes
under a scroll is the jump.

### Fix: freeze the height in JS

`--app-vh`, written before first paint by an inline script and refreshed **only**
through `onLayoutAffectingResize` (160px tolerance, comfortably above the 124px
measured). `globals.css` keeps `--app-vh: 100svh` as the no-JS fallback. The hero
runway/frame, `HomeHero`, and the `<body>` shell all read the token.

Verified both directions, by measurement: a **124px** height change leaves
`--app-vh` (853px), the document height (7820px) and the hero runway (2844px)
**completely unmoved** — where the `svh` rule would have taken the runway to
2423px; a **rotation** updates the token and the runway follows (1091px =
3.1 × 375 − 72, the desktop runway).

Modal and panel max-heights stay on `svh` deliberately: they do not contribute
to document height, so they cannot cause this.

### What this says about the previous two fixes

- The `*-screen` → `min-h-svh` change (entry 11) was a **real defect** and was
  **not the cause**. On the failing device `vh` and `svh` are the same moving
  number, so it could not have helped. Kept: it is correct everywhere `svh`
  behaves per spec.
- **The hero touch snap is not implicated.** Homepage `auto-scroll` maxed at
  134px ≈ the 124px toolbar travel, i.e. the browser clamping scroll as the
  document resized — not the 1-second animated snap, which would show large
  sustained movement.

### Two flaws found in the instrument itself

- ⚠️ **Its ranges persist across client-side navigation.** `settle()` is armed
  on `load`, which an App Router navigation does not fire, so the `/account/sign-in`
  screenshots carry the homepage's `docH` (7852) and `offsetTop`/`auto-scroll`
  extremes. Read the MINIMUM (729 — exactly one viewport, the short-page case)
  on those, not the range.
- ⚠️ **`vh-svh gap: 0px  (no retractable chrome)` was the wrong label.** The gap
  is 0 because `vh` and `svh` are the same DYNAMIC value, not because nothing
  moves — `toolbar travel: 124px` on the same readout proves chrome is moving.
  The number was right and the words were wrong.

### And one in the guard test

`codeLines()` did not normalise newlines. This repo mixes CRLF and LF; splitting
CRLF on `
` leaves a trailing `
`, and in JavaScript `
` is a line
terminator, so `.` will not cross it and `$` (no `m` flag) never matches — every
`//` comment in a CRLF file survived the strip. Earlier assertions passed by
luck. Caught when the new hero assertion flagged three comment lines quoting old
runway figures. Negative-controlled again after the fix.

Gate from a deleted `.next`: `tsc` clean, `lint` clean, **1021/1021 across 100
files**, build exit 0, **454/454 static pages**. The inline token script and
`<body class="min-h-[var(--app-vh)] flex flex-col">` both confirmed in the
prerendered HTML.

## 2026-08-18 (11) — In-app-browser viewport jump: the `*-screen` blind spot

Owner reports, after the deploy, that opening the site from an Instagram link
and scrolling makes the bottom toolbar show/hide and the whole page jump — the
symptom the 2026-08-11 `svh` batch was written to close — and that the fix had
worked before and drifted.

**Nothing on the 2026-08-11 list reverted.** Every item in that batch's own
table is still in place: `.shop-filter-sidebar`, `.checkout-page`, the account
panels, `error.tsx`, `[locale]/not-found.tsx`, `ContactForm`, the nine admin
modals, the two deliberate `h-dvh` shells, `lib/viewport-resize.ts`, and all
three listeners routed through `onLayoutAffectingResize`. Zero bare `resize`
listeners in `src/`; the production stylesheet has no `dvh` rule at all.

⚠️ **That is narrower than it first reads, and the first pass overstated it.**
Checking a batch's own table clears that batch's own table and nothing else. It
says nothing about code added after it — which is where a drift would live.

### The blind spot: Tailwind's `*-screen` aliases

That sweep matched CSS unit literals. `min-h-screen` compiles to
`min-height: 100vh` and contains no literal, so no grep in that session could
have found it. Eight usages survived, all customer-facing, including **`<body>`
in `[locale]/layout.tsx`, which is every page on the site**.

The tell that it was an oversight rather than a choice: the same batch converted
`[locale]/not-found.tsx` from `60vh` to `60svh` while leaving `app/not-found.tsx`
on `min-h-screen`. Two 404 pages, one fixed, one not, differing only in whether
the unit happened to be spelled out.

**Mechanism.** On mobile `100vh` is the LARGE viewport, so a page shorter than
the screen gains about one toolbar-height of phantom scroll — enough travel to
trigger hide-on-scroll, which grows the viewport, which removes the need to
scroll, which brings the toolbar back.

All eight are now `min-h-svh`, and a source-guard test
(`lib/__tests__/viewport-units.test.ts`) rejects the aliases and confines `dvh`
to the two `AdminShell` shells that were argued for, pinned by count. A
convention enforceable only by grepping for a string the offender does not
contain is not enforceable.

⚠️ `.min-h-screen{min-height:100vh}` is still emitted into the compiled CSS
and that is NOT a failure of the guard: Tailwind's scanner is a plain string
scan that does not parse, so the class named in the comments explaining this
rule is enough to generate it. Nothing applies it. Check the served
`<body class>`, not the stylesheet — same shape as the documented "a broken
absence check looks exactly like a clean result" trap.

### Two post-fix drift candidates, neither proven

Both touch-only, both invisible on a desktop, both landed after the `svh` fix:

1. **The shared photo swipe** (2026-08-17) attaches a **non-passive `touchmove`
   calling `preventDefault()`** to the product gallery and shop cards — most of
   the scrollable surface on a phone. That takes the compositor off the fast
   scroll path, since it must wait on JS to learn whether the scroll is
   cancelled.
2. **The hero touch snap** (2026-08-09) reasserts `window.scrollTo` every frame
   for up to 1.6s to beat momentum, and re-reads `pinStart`/`travel` from live
   layout at touch-start and again at touch-end. A toolbar transition mid-gesture
   is exactly when those disagree. The scroll handler meanwhile uses a *cached*
   `travel` that `onLayoutAffectingResize`'s 160px tolerance deliberately does
   not refresh on toolbar movement — so the two can disagree by construction.

### An instrument, because inference already failed once here

`ViewportDebugOverlay` reports the live `vh`/`svh`/`dvh`
probe heights, the `innerHeight` / `visualViewport` / `scrollHeight` ranges, and
scrolling that happened with no finger on the glass — that last one being the
discriminator for the hero snap. Two details it needed:

- It discounts the first 600ms after `load`. Without that it reported the page's
  own load growth as `doc height moves: YES 6238px` — answering its own headline
  question wrongly on every page load.
- It is switched on by a **visible DEBUG button**, bottom-left. `?vpdebug=1`
  alone could not reach the environment under test: the Instagram in-app browser
  has **no address bar**, so the param can be neither typed nor pasted. A hidden
  tap gesture was built first and rejected by the owner in favour of a visible
  control, explicitly and knowing it sits on a live storefront. It is temporary.
- It polls at 250ms as well as listening. Measured while building it: a
  non-compositing webview suppresses `scroll` events AND `requestAnimationFrame`
  entirely while still moving `scrollY` (a 1200px programmatic scroll produced 0
  scroll events and 0 frames; only `setTimeout` ran). Without the poll it could
  not have been verified before shipping.

⚠️ **Still not a measurement of the failure.** On a desktop
`100vh == innerHeight`, so the loop is structurally absent locally — exactly why
the 2026-08-11 fix shipped unverified. The `*-screen` defect is real; that it is
the whole cause is not established.

Gate from a deleted `.next`: `tsc` clean, `lint` clean, **1020/1020 across 100
files** (was 1016/99), build exit 0, **454/454 static pages** — the prerender
invariant holding despite the root layout being touched. The guard was
negative-controlled with a probe file, not merely observed passing.

## 2026-08-18 (10) — The 2026-08-18 batch deployed

Items (1)–(9) shipped. Gate before the deploy, from a deleted `.next`: `tsc`
clean, `lint` clean, **1016/1016 tests across 99 files**, **454/454 static
pages**. No SQL outstanding.

**The CSP hazard cleared.** `frame-src`'s new
`https://www.google.com https://maps.google.com` lived in **two** files —
`next-app/next.config.ts` and root `netlify.toml`, the latter being what serves
production — and a copy missing the root file would have blanked every map with
nothing but a console error. It travelled. The live header carries both origins.

**Confirmed serving**, fetched from production rather than assumed:

| Check | Result |
| --- | --- |
| Homepage | 200, title `Naples Estate Jewelry - Sell Jewelry, Gold & Silver in Naples, FL` |
| CSP `frame-src` | carries `https://www.google.com https://maps.google.com` |
| Homepage map | lazy iframe, `maps.google.com/maps?q=26.222053,-81.781429&z=17&output=embed` |
| `/contact` map | same frame, same pin |
| Batch copy | `Call or Visit Us Today`, `#visit-us` anchor, `6240 Shirley` / `Sharon Lynch`, copy-address control, review marquee |

👀 Still **not looked at by a human**: the Visit Us smooth scroll, the
clipboard copy, and the marquee loop — each unexercised for a measured reason
recorded when it shipped (a hidden Browser pane freezes `requestAnimationFrame`
and leaves `document.hasFocus()` false). All three are now exercisable live.

⚠️ Staging lags again as of this entry. Rebuild before the next batch.

## 2026-08-18 (9) — The map is square, and the footer address copies too

Both owner requests.

### The map frame is 1:1

`ShowroomMap` replaced its `height` prop with **`maxWidth`** and now sets
`aspect-ratio: 1 / 1`. It was a wide short band that showed a corridor of
Shirley St with almost no context north or south of the door; a square roughly
doubles the north-south extent at the same zoom, which is what makes the plaza
recognisable on arrival.

| Surface | Before | Now |
| --- | --- | --- |
| Homepage CTA | 576 x ~260 letterbox | **448 x 448** (`maxWidth` default `28rem`) |
| Contact `VisitUsPanel` | full-width x ~380 | **512 x 512** (`maxWidth="32rem"`) |

⚠️ **The cap is on WIDTH but binds the height too**, because the frame is
square. Widening a surface's `maxWidth` also makes it taller — check both before
changing it. The frame is `mx-auto`, so it centres inside whatever column it is
given.

ℹ️ A width check will report the iframe 2px smaller than the frame. That is the
1px border on each side: 448 border-box against a 446 content box. Not a bug.

### Copy button in the footer

The same `CopyAddressButton` now sits beside the footer address, so all four
address surfaces have it.

⚠️ It is a **sibling of the maps link** here as everywhere — a `<button>` in an
`<a>` is invalid HTML. It IS inside the `<address>` element, unlike the contact
page, and that is deliberate rather than sloppy: the footer's `<address>` wraps
the whole band including the hours, so there is no "outside" without splitting
the element, and `<address>` accepts flow content, so a button inside it is
valid.

**Verification:** `tsc` clean · `lint` clean · **1016/1016** · build
**454/454 pages**.

- Desktop 1206px: homepage map **448x448**, contact **512x512**, both exactly
  square and centred, zoom buttons inside the frame, contact map still above
  *Get directions*.
- **320px**: the square shrinks to **288x288** and stays square, no horizontal
  scroll, zoom buttons still inside.
- Footer: copy button present, 24x24, on the address's first line, outside the
  anchor, row centred.

🔴 The clipboard still could not be exercised — same hidden-pane focus block
recorded in (8). Unchanged by this entry.

## 2026-08-18 (8) — A copy-address button on the three address surfaces

Owner request. New `src/components/CopyAddressButton.tsx` — a 24px icon button
next to the address on the **homepage** "Call or Visit Us Today" block, the
**contact** page's Visit Us panel, and the **About** page's showroom section.
Not added to the footer, which was not asked for.

**It copies `addressOneLine()` — street and city ONLY.** No landmark, no
business name. What gets pasted almost always goes into a maps app or a GPS, and
"· inside Sharon Lynch Collections" is wayfinding for a human reading the page,
not something to hand a geocoder. The landmark stays visible beside the button;
it just does not travel.

**Reuses the existing `lib/clipboard.ts` helper** rather than calling
`navigator.clipboard` directly — it already falls back to a hidden textarea plus
`execCommand` when the Clipboard API is unavailable, and admin surfaces have
used it for a while.

⚠️ **The button is a SIBLING of the maps link, never inside it.** A `<button>`
nested in an `<a>` is invalid HTML and browsers resolve it by breaking one of
the two — usually leaving a control that navigates instead of copying. On the
contact page it also sits outside the `<address>` element, since that element is
the address itself and a control is not part of one. Verified in the DOM:
`insideAnchor: false` on all three, `insideAddressEl: false` on contact.

Accessibility: the accessible name changes with state ("Copy address" ->
"Address copied" / "Could not copy the address") so a re-read after activation
hears the result, and the same string is announced through a polite live region
because the icon swap is otherwise purely visual. The box is a fixed 24px square
with same-size icons, so the confirmation cannot reflow the address beside it.

**Verification:** `tsc` clean · `lint` clean · **1016/1016** · build
**454/454 pages**. All three surfaces render a 24×24 button beside the address,
outside any anchor; Spanish shows `Copiar dirección`; at **320px** the button
stays on the address's first line, the row is 288px inside a 320px viewport with
no overflow, and "Sharon Lynch Collections" is still unbroken.

🔴 **The copy itself is UNVERIFIED in this environment, and the reason is
measured, not assumed.** With the Browser pane hidden `document.hasFocus()` is
**false**, and the browser blocks both paths on an unfocused document: the
Clipboard API threw `NotAllowedError` and the `execCommand` fallback returned
`false`. `isSecureContext` is true and `navigator.clipboard.writeText` exists,
so both paths are available to a real, focused page. What this DID prove is that
**the failure path is graceful** — the button reported "Could not copy the
address" through both its label and the live region rather than silently
pretending to succeed. Press it once on a real screen.

## 2026-08-18 (7) — Hero "Visit Us" jump, and the footer address stacks

### Footer: address ABOVE hours

Reverted the side-by-side pairing from (6) — owner call. Side by side, the two
halves read as two unrelated columns and the footer's centre line falls in the
empty gap between them; stacked, they read as one address block with its opening
times under it. Column heights stay **222/222/222/222**, so the balance the move
bought is unaffected.

### Hero: Trade -> Visit Us, jumping to the CTA block

The third hero button was **Trade** (-> `/trade-in`). It is now **Visit Us** /
**Visítenos**, jumping to the "Call or Visit Us Today" block at the foot of the
homepage — the block that carries the phone number, the invitation, the address,
the hours and the map together.

⚠️ **`/trade-in` is no longer linked from the hero.** It remains in the footer
under *Sell to Us*, but it has lost its only prominent entry point. If the
trade-in program needs one again it needs a new home, not this slot back.

**New `src/lib/home-anchors.ts` — `VISIT_ANCHOR_ID`.** The id and the
`href="#..."` that targets it live in different files (the hero overlay links to
a block the page renders), and a mismatch fails **silently**: the browser simply
does nothing for an unknown hash, leaving a dead button and no error anywhere.
One constant, imported by both.

⚠️ **`scroll-margin-top: var(--site-header-height)` on the target is not
optional.** The header is fixed, so without it the anchor lands with the eyebrow
and part of the phone number underneath it. It reads the TOKEN, never a
hardcoded 56/72px — the token changes at the md breakpoint (3.5rem -> 4.5rem),
and both were verified.

⚠️ **A plain `<a>`, never `<Link>`.** This is not a route change; routing it
would arm the route progress bar for a navigation that never commits, leaving
the bar to time out.

⚠️ **Smooth scrolling is JS on the click, NOT `scroll-behavior: smooth` on
`html`.** That property applies to the scrolling container, so setting it
globally would also animate the scroll-to-top on every route change — a sitewide
feel change to buy one button an animation. The handler honours
`prefers-reduced-motion` and falls back to an instant jump; the underlying
`<a href="#visit-us">` still works with JS off or on a middle-click.
`history.replaceState`, not `pushState`, so the jump does not wedge an entry
between the visitor and wherever they came from.

**Verification:** `tsc` clean · `lint` clean · **1016/1016** · build
**454/454 pages**.

- Desktop: the jump lands with the block's top at **72px**, exactly the header's
  bottom edge; hash becomes `#visit-us`. All three buttons 160px, unchanged.
- **320px, Spanish** — the structural risk case, since "Visítenos" is longer
  than "Intercambiar" was short: buttons all **141px with no overflow**, and the
  **"two up, one down" layout holds** (Comprar + Vender / Visítenos). That
  arrangement is documented as STRUCTURAL, so it was the thing most likely to
  break and did not.
- Footer at 1206px and 320px: address above hours, both centred, no horizontal
  scroll.

🔴 **The smooth animation itself is UNVERIFIED, and could not be verified here.**
The Browser pane was hidden all session, which freezes `requestAnimationFrame` —
measured directly: a rAF callback did not fire within 1500ms, and a `smooth`
scroll stayed at scrollY 0 for six seconds. The same call with `behavior: 'auto'`
scrolled correctly to **5871** and landed the block top at exactly the header's
56px edge, which proves the anchor, the id and the offset are right and isolates
the gap to the animation. Watch it once on a real screen.

## 2026-08-18 (6) — The footer address and hours move out of the brand column

Owner-reported, with a screenshot. Since 2026-08-17 the address sat in the
footer's brand column, and once 2026-08-18 (3) turned the hours into a seven-row
list that column ran to roughly twice the height of the other three. The footer
read as one long column with three stubs beside it, and the whole right side of
the block was dead space.

**The `<address>` moved out of the column and became a centred band under the
whole four-column row**, between the link columns and *Areas We Serve*. Inside
it, **Visit Us** and **Hours** sit side by side from `sm` up and stack, still
centred, below that. Both carry a small uppercase label in the footer's existing
group-header style, so the band reads as part of the footer's system rather than
as loose text.

**Measured effect — this is the whole point of the change:** the four column
heights went from wildly uneven to **222 / 222 / 222 / 222, a spread of zero**.

The band's rule and spacing (`mt-4 border-t pt-4 md:mt-10 md:pt-6`) are copied
exactly from the *Areas We Serve* band below it, so the footer keeps one rhythm
instead of gaining a section that looks bolted on.

⚠️ **Do not move it back into a column without shortening the hours first** —
the column imbalance is a direct function of the seven-row list.

ℹ️ **The phone number deliberately stayed in the brand column.** It is a bordered
tap target on mobile and the highest-intent thing in the footer; moving it to
sit beside the address would have made NAP contiguous but cost it that
prominence. Say if the SEO argument should win instead — it is a small move.

ℹ️ Still one `<address>` element wrapping the real address, so the sitewide NAP
signal is unchanged in kind, only in position.

**Verification:** `tsc` clean · `lint` clean · **1016/1016** · build
**454/454 pages**. At **1206px**: centred, below the Legal column, above *Areas
We Serve*, the two halves side by side. At **375px**: stacked, still centred, no
overflow, no horizontal scroll, hours still sharing one right edge and
"Sharon Lynch Collections" still unbroken. Spanish renders `VISÍTENOS` /
`HORARIO` and the contact page's own hours panel is untouched.

⚠️ Measurement, not eyes — the Browser pane stayed hidden.

## 2026-08-18 (5) — Reviews: 4 -> 12, and the homepage band now scrolls

Owner request: pull more reviews from the Google Business Profile and replace
the 2x2 block with a continuous scrolling banner.

### The reviews

**`TESTIMONIALS` went 4 -> 12**, read from the live profile (**16 reviews, 5.0
average**) with the "More" expander opened on every card, so these are full text
rather than Google's collapsed preview. Eight added: Mine Cervantes, Max
Kolegue, Scott Tallent, Gerald Nestico, Nathan Pablik, Judith Lam, Vasanth
Gunasekaran, Douglas Mitchell.

⚠️ **Quoted verbatim INCLUDING the spelling and grammar as posted** — Max's
"Jewelery", Vasanth's "he have lots of collection", the double space in Scott's
"pricing.  After". Those are not typos awaiting a fix; the rule at the top of
`testimonials.ts` is verbatim, and a corrected quote is an invented one.

ℹ️ **Two things were deliberately NOT added, and both need an owner decision:**

- 🔴 **Linda Cusumano's review is excluded.** Its text on Google genuinely ends
  `… Local. Honest. Professional.
Hi baby` — the stray line is inside the review
  body element itself, not an extraction artifact from a neighbouring node
  (verified by reading each text node separately). Publishing it verbatim looks
  broken; trimming it edits a customer's words, which this file forbids. It is a
  strong review otherwise and worth having if the owner can ask her to edit it.
- **A Spanish review** ("Tenía estas piezas de oro que prácticamente ya no las
  usaba…") appears under *Updates by visitors* with no attributable reviewer
  name in the DOM. Skipped rather than attributed wrongly.

ℹ️ **10 of the 16 reviews loaded**; the feed stopped paginating after that.
Three of the missing six are Nolan Olivier, Onur and Yisel Perez, which were
already in the file — so 12 of 16 are now on the site.

🔴 **NAP mismatch spotted while reading the profile: Google shows
`Closed · Opens 10 AM`,** which matches neither the site nor the schema
(Tue–Sat 11:00–15:00). `business-location.ts` warns that these must stay
byte-identical to the profile. Owner action, in the profile — see `TASKS.md`.

### The marquee

**`TestimonialsSection` gained `variant="grid" | "marquee"`.** The homepage
passes `marquee`; **product pages keep the grid** — a page about one item should
not have a moving element competing with the photography.

**It is CSS-only.** No measurement, no rAF, no client component: the homepage has
an open first-paint budget and a marquee that costs JS to move would be paying
for decoration. The track is a flex row of two identical halves translated
`-50%` forever.

⚠️ **Four things that are load-bearing rather than stylistic:**

1. **Card spacing is `margin-inline-end`, NOT flex `gap`.** With `gap` the track
   is `2n*card + (2n-1)*gap` — one gap short of two identical halves — so `-50%`
   misses the seam and the loop jerks once per cycle. Verified in the browser:
   track 8115px, one half's slots 4057px, **seam exact**.
2. **`data-customer-reveal-skip` on the wrapper.** CustomerReveal matches
   `main [class*="card"]` and stamps matches `data-customer-reveal="pending"`
   (opacity 0) until an observer reveals them; inside a moving track the
   off-screen cards may never be observed, so the band would scroll a procession
   of invisible cards. `closest()` is what CustomerReveal tests, so one attribute
   on the wrapper covers every card. Verified: zero `pending` cards in the track.
3. **Repeats are `aria-hidden` and `tabIndex={-1}`.** A screen reader reading the
   same twelve reviews twice is worse than no band. Verified: 12 real cards
   tabbable, 12 repeats hidden and untabbable.
4. **Reduced motion removes the repeats and makes it a scroller.** Not merely
   "stop the animation" — a stopped marquee is a row with most of its content
   unreachable. Verified in the served stylesheet: `animation-name: none`,
   `.testimonial-marquee-repeat { display: none }`, `overflow-x: auto`.

Duration is derived (`cardsPerHalf * 7s`), so adding reviews makes the band
longer instead of faster: 12 cards -> **84s**, measured at **~49px/s**. Pauses on
hover (pointer devices only, matching the existing card-hover rule) and on
`:focus-within`. Edges are masked so cards fade in and out rather than being
guillotined. Full-bleed, deliberately outside `PageContainer`.

**Verification:** `tsc` clean · `lint` clean · **1016/1016** · build
**454/454 pages**. Restored-file check: the four pre-existing reviews are
**byte-identical** to the last staged copy (diff shows additions only).

⚠️ Measurement, not eyes — the Browser pane stayed hidden, so nobody has watched
the band actually scroll.

## 2026-08-18 (4) — The homepage CTA gets a typographic ladder

Owner request: "give this section more of a hierarchy. I vote for boldness."
Everything below the phone number was one flat grey mass — deck, address,
landmark, hours and footnote all at the same weight and the same muted colour,
so the eye had nothing to step down.

**The ladder now, measured on the rendered page:**

| | Element | Size | Weight | Treatment |
| --- | --- | --- | --- | --- |
| 1 | Eyebrow | 10.4px | 700 | gold, wide tracking |
| 2 | Phone | 29.75px | 700 | headline face |
| 3 | **Deck** ("Visit us today …") | 15.2px | 400 | **promoted to full-strength text colour** |
| 4 | Street line | 14px | **600** | |
| 5 | Landmark | 14px | 400 | 0.80 opacity |
| 6 | Day | 14px | **600** | |
| 7 | Time | 14px | **700** | **tabular figures** |
| 8–9 | Closed day / time | 14px | 600 / 500 | 0.55 opacity |
| 10 | "or by appointment" | 12.6px | 400 | 0.70 opacity |

**Three changes, two of them in shared components:**

1. **`ShowroomAddress`** — street line to 600, landmark explicitly reset to
   **400**. The reset is deliberate: it keeps the landmark a qualifier even when
   a surface sets the whole block bold.
2. **`ShowroomHours`** — day 600, time 700, closed rows dimmed to 0.55 with the
   word "Closed" dropped to 500. Times gained
   **`font-variant-numeric: tabular-nums`**; without it the digits and colons
   drift and the right edge only looks aligned by luck. Verified: every time
   cell in the 7-row footer list shares one right edge.
   ⚠️ **Emphasis is weight and opacity, never colour.** These render on four
   surfaces with four inherited colours; a hardcoded colour here would fight the
   footer's muted palette.
3. **Homepage CTA** — the deck takes `--color-on-surface`. Address and hours
   moved into one block under **a single hairline rule on top** (`border-t`,
   `inline-block` so it shrinks to content and centres). They are the same KIND
   of fact — the practical detail you act on after the invitation — and grouping
   them is what stops the section flattening back into a list.

   ⚠️ **Both of those landed bolder first and were pulled back the same day,
   on owner review — do not re-apply either:**

   - **The deck was `fontWeight: 600` and read as shouting.** Two lines of bold
     directly under a 30px phone number is two headlines arguing. The colour
     lift alone does the separating; the weight is gone.
   - **The block was bracketed top AND bottom and read as a stray box.** One
     short rule reads as "detail follows"; closing the bottom makes a container
     that competes with the map right beneath it. The map already supplies the
     lower edge. `border-b` and `pb` are gone; `border-t` and `pt-5` stay.

   Measured after the pullback: 32px deck-to-rule, 20px rule-to-address, 34px
   footnote-to-map, and the 270px rule sits well inside the 532px map so it
   reads as a short centred divider, not a container edge.

ℹ️ **The shared-component half improves the footer, contact and About too** —
those were carrying the same flat treatment. Only the bracketed panel is
homepage-specific.

**Verification** (re-run after the pullback): `tsc` clean · `lint` clean ·
**1016/1016** · build **454/454 pages**. At **320px**: the CTA block is 270px
inside a 320px column, **centred**, one top rule and no bottom rule, no row
wraps, no overflow, no horizontal scroll. Spanish `/es/about` and the footer both
render 7 rows with a shared right edge and no wrapping.

⚠️ Measurement, not eyes — the Browser pane stayed hidden, so no screenshot of
the finished ladder.

## 2026-08-18 (3) — Hours as a day-by-day list, the way Google Maps shows them

Owner request, with a screenshot of the footer. Hours read
`Tue–Sat 11am–3pm, or by appointment` — one line packing three separate facts
(which days, which hours, that appointments exist), so answering "can I come
Thursday?" meant parsing a sentence. Now it is a two-column list you scan.

**New `src/components/ShowroomHours.tsx`**, plus `hoursRows()`,
`hoursRowsGrouped()`, `closedLabel()` and a `HoursRow` type in
`business-location.ts`.

```
Monday       Closed
Tuesday      11:00 AM – 3:00 PM
Wednesday    11:00 AM – 3:00 PM
Thursday     11:00 AM – 3:00 PM
Friday       11:00 AM – 3:00 PM
Saturday     11:00 AM – 3:00 PM
Sunday       Closed
or by appointment
```

**Decisions worth not re-litigating:**

- **Monday-first**, so the two closed days bookend the open week. A Sunday-first
  US calendar order opens the list with two "Closed" rows.
- **Closed days are shown, dimmed, not hidden.** "Sunday — Closed" answers a
  question someone is actually asking; a missing row does not.
- **Closed days are DERIVED from `HOURS.days`**, never a second list, so
  changing the open days changes the display and the schema together.
- **"or by appointment" goes UNDER the list, not beside a row.** It qualifies
  every row, so parking it in the time column next to one day would say
  something false about that day. A third column would break the two-column
  alignment the list exists for. (The owner offered either placement; this is
  the reason for the choice.)
- **It is a `<dl>`** — these really are term/definition pairs, and the markup
  should say so rather than faking a table with divs.
- **`inline-grid` inside a centering wrapper**, so the block centres as a unit
  while the columns stay aligned. A plain centred grid centres each row and
  loses the column edge that makes it scannable. Verified: every time cell
  right-aligns to one edge.
- ℹ️ **Today is deliberately NOT bolded** the way Google Maps does it. Today is
  a client-side fact — these pages are statically prerendered, so a
  server-rendered "today" is wrong for real visitors, and a client-rendered one
  costs a hydration pass on the footer of every page.

**Where each variant went:**

| Surface | Variant | Why |
| --- | --- | --- |
| Footer | full, 7 rows | where the owner pointed; a footer is a reference block |
| Contact `VisitUsPanel` | full, 7 rows | replaces the old 4-line stack |
| About | full, 7 rows | replaces the old 4-line stack |
| **Homepage CTA** | **grouped, 2 rows** | the one exception — a CTA holding a phone number, a sentence and a map in one narrow column; 7 rows would out-weigh the phone number and push the map off the fold |

⚠️ `hoursRowsGrouped()` hardcodes "Sunday – Monday" as the closed pair, because
that is what the current `HOURS.days` leaves over. **If the open days ever
change so the closed days are no longer a contiguous Sunday/Monday pair, the
grouped form silently lies** — the warning is on the function, and the fix is to
use `hoursRows()`, which cannot.

⚠️ `hoursLine()`, `hoursDaysLabel()`, `hoursTimesLabel()` and
`byAppointmentLabel()` all survive and are still correct for prose and email —
shipping, checkout, product trust, the invoice email and the Spanish legal copy
were deliberately not converted. `ShowroomHours` composes from the same
`hoursTimesLabel()`, so the list and the sentences cannot drift.

**Verification:** `tsc` clean · `lint` clean · **1016/1016** · build
**454/454 pages**. In-browser at **320px in Spanish** — the worst case: no row
wraps, nothing overflows, no horizontal scroll. Footer list 187px inside a 225px
column; homepage grouped list 259px inside 288px. Contact panel renders all
seven Spanish rows plus `o con cita`.

⚠️ Measurement, not eyes — the Browser pane stayed hidden, so no screenshot.

## 2026-08-18 (2) — Map zoom buttons, and an address that stops splitting a name

Two owner requests on top of 2026-08-18 (1).

### Zoom buttons on the map, and a closer default

**Default zoom 16 -> 17** (`mapsEmbedUrl()` default and `ShowroomMap`'s
`DEFAULT_ZOOM`). Street level — the plaza and the roads you would turn off.

**`ShowroomMap` now renders its own `+` / `–` controls**, top-right, clamped to
**z12–z20** and disabled at each bound.

⚠️ **They work by reloading the frame, and that is not a shortcut.** The map is
a cross-origin iframe: nothing on our page can call into it, so no button can
ask Google's map to zoom. Zoom is a query parameter, so each press re-requests
the frame at a new `z`. The cost is a network round trip and a brief redraw per
step; the alternative is the Maps JavaScript API, which zooms smoothly and needs
a billable key — rejected for a decorative widget. Two guards make it behave:

- **A 300ms debounce.** `zoom` follows the button instantly so the control feels
  live; `appliedZoom` lags and is what the frame loads. A burst of clicks is one
  load, not one per click. Measured: two rapid `+` presses took z17 -> z19 in a
  single frame load.
- **The frame is REMOUNTED via `key`, not re-`src`ed.** Changing a live iframe's
  `src` pushes a session-history entry, so Back would walk backwards through
  zoom levels instead of leaving the page. A freshly inserted iframe's first
  load does not. Measured: `history.length` grew by **0** across a zoom.

This also answers Google's "use ctrl + scroll to zoom" overlay — its own gesture
guard, not removable on a keyless embed. With buttons, nobody has to find it.

ℹ️ **`ShowroomMap` became a client component** for the buttons. It still
server-renders its markup, so the map is in the initial HTML and the added cost
is hydrating two buttons. **Build still 454/454 pages** — the prerender count
did not collapse.

Controls are **36px**, above WCAG 2.2 AA's 24px minimum, without the pair eating
half the homepage map's 190px minimum height.

### The footer stopped breaking "Sharon Lynch Collections" in half

Owner-reported, with a screenshot. The footer rendered:

```
6240 Shirley St, Ste 104, Naples, FL 34109 · inside Sharon
Lynch Collections
```

`addressWithLandmark()` joins address and landmark with a middot, and **a middot
is not a break opportunity** — so the line broke wherever it ran out of column.
A business name split across two lines reads as two things, and this name is
pure wayfinding: it is the sign out front the visitor is scanning for, so it is
the one phrase that must survive intact.

**New `src/components/ShowroomAddress.tsx`** for display surfaces — footer,
homepage CTA, About. It renders:

```
6240 Shirley St, Ste 104, Naples, FL 34109
inside Sharon Lynch Collections
```

- The landmark is its own line and **drops the middot** — a line break already
  separates the two facts, and a leading "·" on a wrapped line is worse than
  none. It is a step down in weight (85% opacity), marking it a qualifier on the
  address rather than a second address.
- Street and city are separate `nowrap` runs, so a forced break lands after
  "Ste 104," rather than inside "Naples, FL 34109".
- ⚠️ **Only the NAME is `nowrap`, not the whole clause.** An unbreakable clause
  would guarantee the line but hand it a cliff: at 320px the Spanish
  "dentro de Sharon Lynch Collections" measures **190px inside a 269px column**,
  and a font bump or a longer suite name would push an unbreakable run into
  horizontal scroll. Letting the preposition wrap protects the name at any
  width.

**New `landmarkParts()` in `business-location.ts`** returns `{ lead, name }` —
the seam the layout needs. `landmarkPhrase()` joins them back, and
`addressWithLandmark()` composes from that, so the three cannot drift.

⚠️ **`addressWithLandmark()` is still correct for prose and email** — sentences
like "Local pickup is free at …" need the string, and an email cannot take a
React element. Its 9 remaining call sites (checkout, shipping, product trust,
invoice/order email, Spanish legal copy) were deliberately **not** converted.

**Verification:** `tsc` clean · `lint` clean · **1016/1016** · build
**454/454 pages**. In-browser at **320px** (narrowest realistic phone) in
**Spanish** — the worst case for both changes: name on one line in the footer
AND the homepage CTA, **no horizontal scroll**; zoom clamps at z20/z12 with the
bound button disabled; controls sit inside the frame.

⚠️ Still measurement, not eyes — the Browser pane stayed hidden, so no
screenshot of a rendered tile or a pressed button.

## 2026-08-18 (1) — "Visit us today", and a map on the pages that need one

The showroom rollout (2026-08-17) put the address on the site but never invited
anyone through the door. The homepage CTA read **"Call Us Today"** over a phone
number and nothing else; the About page mentioned the store only inside a
paragraph explaining low overhead ("one small shared showroom"), which reads as
pricing rationale rather than an invitation; and the contact page's Visit Us
panel offered a directions link but no picture of where it sends you.

**New shared component: `src/components/ShowroomMap.tsx`.** A server component
wrapping one `<iframe>`. The pin comes from `lib/business-location.ts`, so it
cannot drift from the address printed beside it.

**New: `mapsEmbedUrl()` in `lib/business-location.ts`**, beside the existing
`mapsUrl()`. Keyless classic embed (`maps.google.com/maps?...&output=embed`) —
the Maps Embed API needs a billable key, and this widget is decoration around an
address already printed as text. It pins the **owner-supplied GEO pair** rather
than geocoding the address: the coordinates are the verified door, and a
geocoder is free to disagree with a suite number. Falls back to the address only
if `GEO` is ever returned to `null`.

**🔴 CSP had to change, in TWO files.** `frame-src` gained
`https://www.google.com https://maps.google.com` in **both** `next.config.ts`
and root `netlify.toml`. Both origins are required, not one: the request starts
at `maps.google.com` and **301s to `www.google.com/maps/embed`**. The final
document is frameable — the redirect hop carries `X-Frame-Options: SAMEORIGIN`,
but that header on a *redirect* response is not enforced for framing; the 200
that lands has no `X-Frame-Options` and a CSP with no `frame-ancestors`.
Confirmed in-browser: the frame holds a **cross-origin** document
(`contentDocument === null`), which is exactly what a CSP-blocked frame does not
do.

**Where the map went, and where it deliberately did not:**

| Surface | Map | Why |
| --- | --- | --- |
| Homepage CTA | ✅ small — `clamp(190px, 42vw, 260px)`, `max-w-xl` | orientation, not navigation; it must not out-weigh the phone number the section exists to show |
| Contact — `VisitUsPanel` | ✅ taller — `clamp(240px, 52vw, 380px)` | this is the page opened to answer "where are you"; it sits directly above **Get directions** so picture and action read as one unit |
| About | ❌ text + directions link only | the page's job is to say the store exists; a third frame is weight for no new information |

**`loading="lazy"` is load-bearing, not a nicety.** First paint is an open
performance item (baseline: 533KB across 30 requests before FCP) and Google's
embed is a substantial third-party payload. Lazy keeps all of it below the fold
and off the critical path. Do not remove it to make the map appear sooner.

**Homepage CTA copy.** Eyebrow `Call Us Today` -> **`Call or Visit Us Today`**,
plus a new sentence above the address: *"Visit us today — walk into our Naples
showroom during opening hours, or call ahead and we'll set a private
appointment."* ⚠️ It says **"during opening hours"**, NOT "no appointment
needed": both are true on a Tuesday and false on a Sunday, and "today" is read
on whatever day the visitor lands. The hours line two elements below is what
makes the sentence honest — do not separate them.

**About page: a new Visit Us section** between *Meet Chris* and the CTA. H2
**"We Now Have a Naples Showroom"**; the page's H2s went from `Meet Chris` /
`Ready to Start a Conversation?` to those plus this one. It carries the
wayfinding sentence, an hours block, the address as a maps link, and two buttons
(**Get directions**, **See the map and contact us** -> `/contact`). It also
restates the home-visit promise, so the store reads as an addition rather than a
replacement. Every string comes from `business-location.ts`.

**Privacy policy gained a Service Providers bullet for Google Maps** — the embed
means Google receives the visitor's IP and may set its own cookies. The bullet
also records that the frame loads only on scroll, and that address, hours and
directions are shown as plain text without it. The existing "no Google
Analytics / Tag Manager / pixel was found" statement is untouched and still
true; a map is not analytics.

Both locales throughout. ES: `Llámenos o Visítenos Hoy`, `Visítenos hoy: pase
por nuestro salón…`, `Ahora Tenemos Salón en Naples`.

**Verification:** `npx tsc --noEmit` clean · `npm run lint` clean ·
**1016/1016** tests across 99 files · `npm run build` **454/454 static pages**
(the invariant holds). In-browser on the dev server: the frame loads
cross-origin on `/`, `/es` and `/contact` with **zero CSP violations in the
console**; exactly one iframe per page (the second grep hit is the RSC flight
payload, not a second frame); at **375px** the homepage map is 341x190 with **no
horizontal scroll and no viewport overflow**; `/about` correctly has none.

⚠️ **Not yet seen on real hardware.** The Browser pane was hidden for this
session, so screenshots were unavailable and every check above is a DOM/network
measurement, not a look at rendered map tiles.

## 2026-08-17 (10) — Pre-deploy sign-off: email verified, palette approved

**Email path verified end to end, against the real templates.** A test send went
to `info@naplesestatejewelry.com` from the production Resend key and the real
`EMAIL_FROM` (`noreply@naplesestatejewelry.com`), carrying all three surfaces the
showroom rollout changed — the receipt's pickup note, the order-email footer in
BOTH HTML and plain text, and the marketing footer's CAN-SPAM address.

The bodies were rendered by running the actual `buildInvoiceEmailContent`,
`buildOrderEmailFooterHtml` and `withMarketingFooter` through vitest (which
resolves the `@/` aliases and stubs `server-only`) against a pickup-order
fixture — not retyped. So what was reviewed is byte-for-byte what a customer
receives.

**It arrived in the inbox, not Spam** — the outcome that matters, because DMARC
is `p=quarantine` and a DKIM or alignment fault would have failed silently with
Resend still reporting success. Owner confirmed the address, hours and landmark
all read correctly.

⚠️ The test was sent from LOCAL. It proves Resend + DNS + DKIM/DMARC + inbox
placement. It does **not** prove Netlify's environment, which has silently
differed from local before (`EBAY_CRON_SECRET`, `EMAIL_FROM`). Watch the first
real production receipt.

ℹ️ The owner noted odd wrapping in the test email. That was the one-off harness's
own box layout, not a production template — no app code renders it.

**Product attribute palette approved**, amethyst included (CHANGELOG (7)). The
colour scheme is settled; it should not be re-opened.

## 2026-08-17 (9) — Meta descriptions trimmed so the showroom survives truncation

Pre-deploy audit of the descriptions rewritten in (8). Google truncates around
160 characters, and **7 of 14 pages had the new showroom message sitting in the
cut-off tail** — including `/sell` and every `/sell/[city]` page, which are
precisely the pages meant to carry it.

Measured honestly before acting: **10 of the 13 descriptions were already over
160 before this rollout**, so the length problem was inherited, not created.
(`/silver-services`, `/trade-in` and `/free-evaluation` were over and were never
touched by this work.) The rollout did push 2 newly over and added +3 to +36
characters across the rest.

Rewritten to front-load the showroom and fit the budget. All **24** URLs — both
locales, all six cities — now measure ≤160 with the showroom message inside the
visible window.

⚠️ The `/sell/[city]` description is a TEMPLATE: its length must hold for the
longest city name, **"Bonita Springs" (14 chars)**. It measured 163 at that
city while Naples measured 155 — check the longest, not the first.

ℹ️ `/shipping` has an `og:description` that does not match its `description`.
Left alone deliberately: it is a `LEGAL_NOINDEX_PATHS` page with
`robots: { index: false }`, so search never sees either.

## 2026-08-17 (8) — Showroom address, hours, and the end of the mobile-only site

The showroom at **6240 Shirley St, Ste 104, Naples, FL 34109** (inside **Sharon
Lynch Collections**, Tue–Sat 11:00–15:00 or by appointment) is open, and the
site had been built on the opposite premise in 61 strings across 15 files.
Decision recorded in DECISIONS: **store-first, home visits by request** — the
six `/sell/[city]` pages are reframed rather than gutted, because they rank on
travel intent.

**New single source of truth** — `src/lib/business-location.ts`. Address,
hours, the wayfinding sentence, and the schema.org `PostalAddress` /
`OpeningHoursSpecification` builders. Created because the phone number was
never centralised and is now hardcoded in 105 places across 37 files; the
address must not repeat that.

**Two strings were false, not merely stale:**

- `[locale]/layout.tsx` — `openingHoursSpecification` claimed Mon–Sat
  10:00–17:00. Now Tue–Sat 11:00–15:00 from the shared constant.
- `(home)/page.tsx` — the visible strip read "Naples, Florida · Mon–Sat · By
  appointment". Now the real address (linked to Maps) plus the real hours.

**`geo` was REMOVED rather than corrected.** It carried 26.142/-81.795, the
Naples-downtown approximation, 5.6 miles from Shirley St — a pin that
contradicted the street address in the same schema block. `GEO` is `null` in
`business-location.ts` and the key is omitted until real coordinates exist. An
estimated pin is worse than none.

**Address added to 8 surfaces**, transactional first:

- `order-invoice-email.ts` — 🔴 the pickup receipt previously told a buyer who
  had just paid several thousand dollars to *call and ask where to go*. It now
  names the place and the hours.
- `CheckoutClient.tsx` — Local Pickup said only "in the Naples area"; a buyer
  chose it without being shown where they would drive.
- `SiteFooter.tsx` — an `<address>` block with the landmark and hours, sitewide.
- `contact/page.tsx` — new `VisitUsPanel` server component: address, hours,
  directions button, and the note that home visits continue on request.
- `shipping/page.tsx` + `spanish-legal-copy.ts`, `order-email-branding.ts`
  (HTML and text footers), `[locale]/layout.tsx` schema + `hasMap`.

⚠️ **"Inside Sharon Lynch Collections" is wayfinding, not courtesy.** The sign
out front is theirs, so a customer hunting for our name drives past. "Inside"
beat "we share a space with" because it reads as a destination and doubles as
the instruction that finds the door. Do not trim the landmark out.

**Verified** against the running app, not assumed: address + landmark + hours
present on `/`, `/es`, `/contact`, `/es/contact`, `/shipping`, `/es/shipping`,
`/checkout`, `/faq`, `/sell/naples`, `/shop`; JSON-LD carries the new
`PostalAddress`, the Tue–Sat hours, `hasMap`, and no `geo`; zero stale
mobile-only claims across 8 pages sampled in both locales. `tsc` clean, lint
clean, **1016/1016 tests**, **454/454 pages** from a deleted `.next`.

Still owner-side: real `geo` coordinates, the CAN-SPAM marketing mailing
address in Admin → Marketing Settings, the Google Business Profile, and
marketplace NAP (eBay `merchant_location_key`, Etsy shop location).

## 2026-08-17 (7) — Product attribute row: one color per fact

Owner request. The product page's summary row printed the status badge, metal,
karat and length in a single gold, so four separate facts read as one blob.
Each fact now owns a hue, named for the stone it borrows from — emerald, gold,
sapphire, amethyst — at 149° / 48° / 214° / 285°, deliberately ~70° apart so
no two converge.

- Tokens `--color-spec-*` in `globals.css` `@theme`, dark-page counterparts in
  `.product-page-dark`. Light values clear **4.5:1** — not 3:1, because 11px
  bold is NORMAL text under WCAG — against all four light backgrounds a product
  page can generate; dark values clear 4.5:1 against black and a mid-dark custom.
- `productMetalAccentVar()` in `types/product.ts` makes the metal word its own
  swatch: yellow/tricolor/bicolor/vermeil → gold, rose → rose, white
  gold/silver/platinum → a TRUE NEUTRAL.
- ⚠️ The neutral is deliberate. A blue-grey (hue 210) would land 4° from
  sapphire karat (214), so a white-gold item would print "WHITE GOLD" and "14K"
  in two near-identical blues. A neutral has no hue to collide with.
- ⚠️ Metal and karat were ONE span with the separator baked into the string as
  ` · `. Split, because one text node cannot carry two colors. Dots are now
  their own `aria-hidden` spans.
- Teal was tried for karat first and rejected: too close to the emerald badge
  under deuteranopia simulation.
- Measured old vs new markup side by side with a positive control: the new row
  is **5px narrower** in every case. The Tricolor item's badge wrap at 375px is
  pre-existing, not caused by this.

Verified on the running app: all six tokens resolve correctly on a light page
and on a black one, all four metal variants map right in both locales, fits at
320px with 35px spare, no page horizontal scroll.

## 2026-08-17 (6) - Photo swipe: one shared gesture, and it triggers on a slight sideways move

Owner: the swipe on product pages and shop cards is "very hard to get to
register, and it tries to scroll down instead of swiping over".

**This was two problems, and the more serious one is that the fix already
existed.** The shop cards were repaired on 2026-08-09 after the owner reported
the same thing in almost the same words. **The product gallery was never
updated** and still ran the original, structurally broken implementation for
another eight days:

| | Shop card (fixed 08-09) | Product gallery (until now) |
| --- | --- | --- |
| Mechanism | native non-passive `touchmove` | React `pointermove` |
| Can cancel a scroll | yes | **no — by spec** |
| Axis decision | 5px, bias 1.25 (~51°) | **10px, strict `\|dx\|>\|dy\|` (45°)** |
| Advance threshold | 24px / 10% | **40px / 12%** |

`preventDefault` on a pointer event does nothing to scrolling, so on the gallery
the browser's own direction detection always won, fired `pointercancel`, and the
swipe died before its 10px threshold was ever reached. No amount of tuning
would have fixed that surface; it needed the mechanism.

**Both now share `src/lib/photo-swipe.ts`**, so a future tune lands on both. The
duplication is exactly how the gallery fell eight days behind.

### The tuning: asymmetric arbitration

The old rule picked an axis at one shared slop with a mild horizontal lean. That
still lost the common case — **a thumb swiping across a phone arcs**, so the
first pixels are often more DOWN than across, which locked 'v' and killed the
swipe before the finger had gone anywhere sideways. The two axes now need
different amounts of evidence:

| | Value | Was |
| --- | --- | --- |
| Horizontal trigger | **4px** sideways | 5px total (cards) / 10px (gallery) |
| Horizontal cone | **1.6 (~58°)** | 1.25 (~51°) / 1.0 (45°) |
| Vertical trigger | **12px** — 3x harder | same slop as horizontal |
| Advance threshold | **20px / 8%** | 24px / 10% / 40px / 12% |

**The key change is that there is now an UNDECIDED state.** Below the vertical
trigger the gesture commits to neither axis and we never `preventDefault`, so
the page scrolls exactly as before — but the swipe is not yet thrown away
either, and can still resolve horizontal once the finger commits sideways.
2px across and 5px down used to be a dead swipe; it is now merely "not yet
known".

⚠️ A gesture the browser has already claimed (`event.cancelable === false` while
undecided) concedes to vertical immediately, so a late horizontal lock can never
advance a photo mid-scroll.

### Verified with synthetic touch sequences, both surfaces

| Gesture | Product gallery | Shop card |
| --- | --- | --- |
| Arcing thumb (`-2,+5` → `-8,+7` → `-40,+12` → `-70,+14`) | photo **changed**, 3 of 4 moves `preventDefault`ed (the first correctly left undecided) | dot **0 → 1**, 3 `preventDefault`s |
| Straight vertical scroll (`0,+6` → `+1,+18` → `+2,+45` → `+3,+90`) | photo unchanged, **0** `preventDefault`s | dot unchanged, **0** `preventDefault`s |

Page scrolling that starts on a photo is untouched — the thing most at risk from
widening the cone, and the reason the cone stops at 1.6 rather than going
further.

12 new tests pin the arbitration, including the arcing-thumb case, the
undecided-then-resolves case, and an assertion that the vertical trigger stays
greater than the horizontal one (equalising them reinstates the original bug).
Tests 1004 → **1016**.

Gate: `tsc` clean, `lint` clean, **1016/1016 across 99 files**, `npm run build`
compiled successfully at **454/454 pages** from a deleted `.next`.

Files: new `src/lib/photo-swipe.ts` + `src/lib/__tests__/photo-swipe.test.ts`;
`components/shop/ProductCard.tsx`, `components/shop/ProductImageGallery.tsx`.

## 2026-08-17 (5) - Route progress bar fires on every navigation, everywhere

Owner request: the bar seemed to appear "only on some pages and some viewport
sizes"; make it immediate everywhere.

**It was never gated by page or viewport.** It mounts globally in
`[locale]/layout.tsx` and its CSS has no media queries at all. Three pieces of
logic produced the appearance of a lottery:

1. `SHOW_DELAY_MS = 120` — nothing rendered for 120ms, so any navigation that
   committed faster showed **nothing at all**. Most internal links are prefetched
   by Next and commit well inside that window.
2. Query-only navigations never armed — every shop filter, sort, view toggle and
   pagination click.
3. Only `<a>` clicks armed — a `<button>` calling `router.push` was invisible.

The **viewport** pattern was a second-order effect of (1): Next prefetches links
as they scroll into view, so a desktop has most links warm (no bar) while a phone
has fewer prefetched and product cards set `prefetch={false}`. Identical taps
therefore produced a bar or no bar depending on screen size. Consistency was the
missing feature, not coverage.

**Owner decisions taken before implementing** (rule 1 reversed, rule 2 upheld):

- **Rule 1 REVERSED.** Was "appears only when genuinely needed"; now appears
  immediately on every navigation. `SHOW_DELAY_MS` is deleted and `setVisible` is
  called synchronously in the click handler.
- **Rule 2 UPHELD, explicitly.** Still no minimum display, no animate-to-100%,
  no fade tail — it vanishes the instant the route commits. A minimum duration
  was offered and **declined**, so a fast navigation shows a brief flash by
  design. ⚠️ Do not "fix" that flash without asking.

**What changed**

| | |
| --- | --- |
| Immediate | `SHOW_DELAY_MS` removed; visible set synchronously on the click |
| Query-only navigations | now arm — shop filter/sort/view/pagination are real server round-trips, not in-place updates as the old test claimed |
| Completion keyed on path **+ query** | a filter never changes the path, so the old path-only check would have reported "not arrived" forever and stranded the bar until the 8s safety timeout |
| Programmatic navigations | new `startRouteProgress(href)` export, wired into the shop controls, cart drawer checkout, both sign-outs, sign-in, and the admin order rows/back |

**`useSearchParams` arrived with a hard requirement.** Completion needs the
query, and that hook client-renders the tree up to the nearest Suspense
boundary. ⚠️ `RouteProgressBar` is therefore wrapped in `<Suspense fallback={null}>`
in `[locale]/layout.tsx` and **must stay wrapped** — without it the boundary is
the whole app and every prerendered page deopts. Verified after the change:
**454/454 static pages**, and the page routes still carry their prerender marker
(`/[locale]`, `/about`, `/accessibility`, `/sign-in` all `●`; the `ƒ` routes are
the auth-gated `/account` and `/admin/*`, which were always dynamic).

**The shop's centred spinner was removed as a duplicate.** `/shop` had its own
`ShopLoadingOverlay`, and once the bar armed on query changes both fired for one
click — measured, both true in the same mutation batch. Two indicators for one
action is worse than either, and the bar sits at the base of the FIXED header so
it stays on screen however far down the catalog the visitor has scrolled. What
survives is the part the bar cannot do: the `role="status"` live region, now
screen-reader-only. The bar is deliberately `aria-hidden` and Next's route
announcer does not announce a query-only change, so deleting that region
outright would have left screen-reader users with no signal. Restoring the
spinner is a markup revert in one component.

**Measured live** (dev, MutationObserver on the bar element):

| Action | Result |
| --- | --- |
| Prefetched nav link, desktop | ADDED immediately at `top: 72px`, z-60, REMOVED on commit |
| Shop sort (query-only) | ADDED, REMOVED when `/shop?sort=price-asc` committed — the new path+query completion working |
| Same click, before the spinner removal | bar **and** spinner both true in one batch — the duplicate, confirmed not assumed |
| Nav link from the open mobile menu, 390px | ADDED at `top: 56px` (the 3.5rem token), z-60, REMOVED on commit |
| Back/forward | `popstate` fires and the guard evaluates `wouldArm: true`; no bar appears because a cached traversal commits in the same React batch, and **no case stranded the bar** |

ℹ️ On back/forward with a warm router cache there is genuinely no wait, so
showing nothing is rule 2 behaving correctly rather than a gap.

Tests 998 → **1004**: query-only now asserted to arm (the old test asserting the
opposite is replaced), plus `locationKey` normalisation (`URL.search` gives
`'?a=1'`, `URLSearchParams.toString()` gives `'a=1'` — they must agree or a
navigation never looks complete) and a query-only completion case.

Gate: `tsc` clean, `lint` clean, **1004/1004 across 98 files**, `npm run build`
compiled successfully at **454/454 pages** from a deleted `.next`.

Files: `components/layout/RouteProgressBar.tsx`, `app/[locale]/layout.tsx`,
`components/shop/ShopNavigationProgress.tsx`, `components/cart/CartDrawer.tsx`,
`components/account/SignOutButton.tsx`, `app/[locale]/account/sign-in/page.tsx`,
`components/admin/{AdminShell,OrdersPanel,OrderDetailPanel}.tsx`,
`lib/__tests__/route-progress-bar.test.ts`.

## 2026-08-17 (4) - ES/EN chip leaves the header below md; wordmark restored

Owner request: collapse the language toggle into the dropdown nav on mobile to
buy back header space.

**No new markup was needed — the mobile menu has carried its own language item
all along** (the `Español`/`English` link at the foot of the panel). The header
chip was a duplicate control on exactly the widths that could least afford one.
It is now `hidden md:inline-block`, so below 768px the menu item is the single
language control and above it nothing changed.

**Checked before removing it, because Google indexes mobile-first:** the mobile
menu only exists in the DOM while open, so hiding the chip means a closed mobile
page has no body link to the other locale at all. That is safe here — hreflang
is declared in the HEAD by `pageMetadata()`/`alternatesFor()` on every page
(verified in the served markup: `en`, `es` and `x-default` all present) and every
locale URL is in the sitemap. Alternate-language discovery never depended on the
body link.

**Freed 17.2px, and it was spent putting the wordmark back.** The mark's
fits-pass earlier the same day had to shrink the mobile wordmark to
`clamp(8.75px, 2.35vw, 11px)` to make room. With the chip gone that compromise
is unnecessary, so the clamp is now **`2.9vw`**, which is **>= the pre-mark size
at every width** — 9.28px vs 8.8px at 320px, 10.15px vs 9.63px at 350px, and the
11px cap reached at ~379px where the old rules only reached it at 400px. Net
effect across both changes: the mark was added and **nothing else got smaller**.

Row slack, Spanish with the menu open (the widest state), before this change →
after, all with 0px clipped and 0 page overflow:

| Width | Slack before | Slack after | Wordmark |
| --- | --- | --- | --- |
| 320px | 8.1px | **18.0px** | 9.28px |
| 350px | 8.0px | **11.7px** | 10.15px |
| 400px | 13.3px | **25.9px** | 11px (the original size) |

Boundary confirmed: 767px chip hidden / header 56px; 768px chip **shown**, `EN`
→ `/`, 12px, 29.6px wide, header 72px. The in-menu link was clicked at 390px and
navigated `/es` → `/`, closing the menu.

Dead CSS removed with it: the `.site-header-language` sizing rules in the
`max-width: 399px` and `max-width: 349px` blocks now had no visible target. The
`.menu-toggle` comment that described the chip as "adjacent" was corrected — it
is only adjacent at md and up.

⚠️ **A backtick in a comment inside `HEADER_STYLES` breaks the build.** Those
styles are a template literal; a stray backtick ends the string mid-CSS and
Turbopack reports it as `Expected a semicolon` on the comment line. Hit and
fixed during this change; a warning note now sits in the block.

Gate: `tsc` clean, `lint` clean, **998/998 across 98 files**, `npm run build`
compiled successfully at **454/454 pages** from a deleted `.next`.

Files: `src/components/layout/SiteHeader.tsx`.

## 2026-08-17 (3) - Octopus mark now shows at EVERY viewport width

Owner request: the header mark was `hidden md:block`, so every phone and every
sub-768px tablet carried the wordmark with no mark beside it. It now renders at
all widths.

**The mark alone was a one-word change; making room for it was the work.** The
brand link is `shrink` + `overflow-hidden`, so a mark that does not fit does not
overflow the page — it silently clips the tail off "Naples Estate Jewelry". That
is exactly what a naive `hidden md:block` → `block` produced. Measured in the
worst state (Spanish, menu OPEN, since `Cerrar` is the longest toggle label and
the action cluster is `flex-shrink-0`):

| Width | Wordmark clipped, mark shown, before the fits-pass |
| --- | --- |
| 350px | 11.6px cut |
| 390px | 0.3px cut |
| **400px** | **16.6px cut** — the worst width in the band |
| 430px | 0.0px — but zero headroom, a knife's edge |

400px was worst because the old CSS *stepped* the wordmark 10px → 11px at
exactly 400px while the row padding and gaps also grew. Three coordinated
changes fixed it, all confined to below `md`:

1. **Wordmark is one fluid rule, not a step** — `clamp(8.75px, 2.35vw, 11px)`
   replaces the `11px` + `@media (max-width: 399px) clamp(8.75px, 2.75vw, 10px)`
   pair. Reaches the 11px cap at ~468px; floors at 8.75px, the floor this header
   already used at 320px.
2. **Mark shrinks with the same band** — `clamp(1.75rem, 7vw, 2rem)` inside
   `@media (max-width: 767px)`, bottoming out at the 1.75rem the action buttons
   already use below 350px and reaching the 2rem mobile content budget by
   ~457px. Bounded at 767px so it never fights the `md:h-10` utility.
3. **Brand gap 8px → 5px below md** (`gap-[0.3125rem] md:gap-2`).

The heights are the header's own content budget, not arbitrary: 32px is exactly
the mobile budget (56px token = 32 content + 12 above/below) and 40px the
desktop one (72px = 40 + 16), so **`--site-header-height` is unmoved** — measured
56px below md and 72px at and above it, same as before.

**Verified after the fix**, same worst-case state, wordmark clipping **0px at
every width measured** with real slack in the row:

| Width | Mark rendered | Wordmark | Row slack | Clipped |
| --- | --- | --- | --- | --- |
| 320px | 36.6×28.0 | 8.75px | 8.1px | 0 |
| 350px | 36.6×28.0 | 8.75px | 8.0px | 0 |
| 400px | 36.6×28.0 | 9.40px | 13.3px | 0 |
| 430px | 39.3×30.1 | 10.11px | 30.8px | 0 |
| 639px | 41.8×32.0 | 11px | 223.5px | 0 |
| 640px | 41.8×32.0 | 13.12px | 195.4px | 0 |
| 767px | 41.8×32.0 | 13.12px | 317.3px | 0 |
| 768px | 52.2×40.0 | 13.12px | 262.1px | 0 |

Zero horizontal page overflow at every width, including 320px. English is the
comfortable case throughout (22.5–26.6px slack at 400px vs Spanish's 13.3px) —
**measure Spanish, not English, if these numbers are ever revisited.**
`1280px` re-checked as untouched: mark 52.2×40.0, gap 8px, wordmark 19.84px,
header 72px — all identical to before.

⚠️ **The three numbers are coupled.** The row is genuinely full on a narrow
phone; changing one of the mark height, the wordmark clamp, or the brand gap
without re-measuring the 350–430px band in Spanish with the menu open will
reintroduce silent clipping rather than a visible break.

`sizes="52px"` and the `width`/`height` aspect metadata are unchanged — 52px is
still the largest rendered width, so the attribute stays accurate.

Gate: `tsc` clean, `lint` clean, **998/998 tests across 98 files**, `npm run
build` compiled successfully at **454/454 static pages** (from a deleted `.next`
with the dev server stopped). All four match the batch baseline exactly.

Files: `src/components/layout/SiteHeader.tsx`.

## 2026-08-17 (2) - DEPLOYED - the 2026-08-09 → 2026-08-17 batch is live

Owner deployed successfully. **Nothing is now waiting to ship.** This closes a
queue that had been building since 2026-08-09: the hero slideshow work, the
refund-ledger rework, the checkout price-drift guard, whole-dollar pricing, the
button-font fix, touch tap feedback, the route progress bar, the full SEO/social
metadata pass, the nav dismissal fix, and the new octopus mark.

**Verified by fetching production, not inferred from a green build.** A deploy
that reports success can still leave the previous release serving, which is how
an earlier one failed — so the check is what the live origin returns:

| Check | Result |
| --- | --- |
| Homepage | 200; title `Naples Estate Jewelry - Sell Jewelry, Gold & Silver in Naples, FL`; h1 `Naples Premier Gold, Sterling & Jewelry Buyers`; eyebrow present; **exactly one `<h1>`**; `og:title` == `<title>` |
| `/es`, `/sell`, `/sell/naples`, `/services`, `/silver-services`, `/es/estate-jewelry` | all 200, all exactly one `<h1>`, **all carrying `og:image`**, `og:locale` correct per locale (`es_ES` / `en_US`), `og:title` == `<title>` on every one |
| `/sitemap.xml` | **107 URLs**; **20 on `2026-08-17`**; **0** left on `2026-07-11`; **0** `noindex` legal URLs leaked |
| Brand assets | `favicon.ico` 11,486 B and `nav-logo.webp` 16,174 B — byte-identical to source; `icon.png` 200 |

Two things this confirms that only production could: the streaming-skeleton
`<h1>` duplicate really is gone (it was a client-DOM artifact, so a local check
was not proof), and the Spanish pages serve Spanish metadata to a real crawler.

**Still unexercised in production** — carried forward in `TASKS.md`, none of it
blocking: first-paint re-measurement (baseline 533KB across 30 requests before
FCP, and localhost cannot measure it), the first real refund recording itself,
and the price-change banner rendering the first time metal moves mid-checkout.

## 2026-08-17 - Pre-deploy audit of the batch, sitemap `lastmod` bumped, staging rebuilt

One line of code changed (below); the rest of this entry records the gate the
batch passed through, so a future session does not have to re-run it to trust
the deploy. (The session ran past midnight; every other code change it produced
is filed under 2026-08-16.)

### Sitemap `lastmod` bumped — `2026-07-11` → `2026-08-17`

`CONTENT_LAST_MODIFIED` in `src/app/sitemap.ts:12` had not been bumped, so the
sitemap would have told Google these pages were unchanged since July 11 —
immediately after the homepage hero, four titles, and every page's social card
were rewritten. Its own comment says to bump it when content meaningfully
changes; this batch qualifies. Left deliberately stale would have meant waiting
on Google's own recrawl cadence instead of signalling the change.

Verified against the running server, not assumed: `/sitemap.xml` 200, **107
URLs**, **19 now carry `2026-08-17`** (13 static + all 6 `/sell/[city]`), **zero
still carry `2026-07-11`**. `/shop` correctly keeps `now`, and the 87 product
URLs correctly keep their own `updated_at` — the constant must never reach
those. `npx tsc --noEmit` and `npm run lint` clean afterward; no test pins the
date.

⚠️ **This deploy cannot hurt search.** No URL, route, or robots directive
changed — the batch is metadata and copy. The 6 legal URLs that left the sitemap
were already `noindex`, so removing them resolves a contradiction rather than
deindexing anything. Expect titles to swap in over days-to-weeks and the favicon
to lag longer; that is recrawl latency, not breakage.

**Clean-gate verification, from a deleted `.next`:**

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean, no warnings |
| `npm test` | **998 passed / 998**, 98 files |
| `npm run build` | **454/454 static pages**, no warnings; `BUILD_ID` and `prerender-manifest.json` present, 58 prerendered HTML files |

**Runtime sweep — 30 indexable pages, both locales, zero problems.** Each was
checked for: 200 status, exactly one `<h1>`, a canonical, `og:image` +
`og:site_name`, `og:title` == `twitter:title` == `<title>`, `og:url` ==
canonical, and the right `og:locale`. The 9 excluded pages were confirmed
genuinely `noindex` rather than merely missing. Sitemap: **107 URLs, zero
`noindex` leaks**. Assets all 200 — `icon.png` 23KB, `favicon.ico` 11KB,
`nav-logo.webp` 16KB.

**The money invariant was proven through the real API, not inferred**: a shop
card reading `$5,558` produced a quote with `unitPrice` 5558 and a subtotal of
5558, tax 333.48, total 5891.48 — reconciling exactly. 24 shop prices carried
**0 cents**; the only cents anywhere on a product page is the `$4,398.20/oz`
gold ticker, which is a spot quote and correctly keeps them.

⚠️ **Two false positives came from the audit script itself, not the site**, and
are worth not repeating: `'/estate-jewelry'.startsWith('/es')` is `true`, so
English pages were briefly audited against Spanish expectations; and a guessed
`/api/checkout/quote` payload (`lines`/`productId` instead of `items`/`id`)
returned a 400 that looked like a broken endpoint. Both were script bugs.

**Staging rebuilt** — see `TASKS.md` for the current figures and the leak-check
evidence.

## 2026-08-16 (6) - Octopus mark replaced with the floating artwork

Owner supplied a new octopus illustration — the creature alone, no circular
frame and no baked-in "NAPLES ESTATE JEWELRY" text (which had duplicated the
wordmark sitting beside it in the header). **Undeployed.**

Replaced in **both** places it appears, regenerated together from one source:

| File | Before | After |
| --- | --- | --- |
| `branding/nav-logo.webp` | 160×160 navy emblem, 5.4KB | **157×120 transparent cut-out, 16KB** |
| `src/app/icon.png` | 96×96 cropped from the emblem | **96×96 from the new artwork** |
| `src/app/favicon.ico` | 16/32/48 multi-size | **16/32/48, regenerated** |

`SiteHeader`'s `width`/`height` went `40/40` → **`52/40`**: the new artwork is
landscape 1.31:1, and those props are aspect-ratio metadata for `next/image`.
Rendered size still comes from `h-8`/`md:h-10` with `w-auto` — verified at
52×40 with the aspect matching the natural 51×39.

⚠️ **Size was a real constraint, not an afterthought.** The supplied PNG was
1536×1024 at **2.9MB**, and a first pass at 240px tall produced a **46KB** WebP
against the old 5.4KB — on an asset that ships on every page, on a site with
first-paint history. Capped at 120px tall / **16KB**, which is 3× the 40px
render.

**The icons now keep transparency** rather than the old navy field. Checked
against both a white and a `#202124` tab bar before committing to it.

⚠️ **The favicon shipped letterboxed first and had to be re-cut.** The owner
reported the tab icon looked tiny, and it was: the artwork is 1.3:1 landscape,
so fitting the whole creature into a square left it filling **100% × 77%** with
empty bands top and bottom — wasted space in a 16px slot. Re-cut as a centred
`1011×1011` crop, measured at **100% × 100%** fill on the shipped file. The
outer tentacle tips and part of the pendant are lost, which is the right trade
at 16px. Judged from a render of all three (old emblem / letterboxed / filled)
at 16, 24 and 32px rather than at full size — a mistake worth not repeating,
since the letterboxed version looked perfectly good at 96px.

**The header logo still carries the FULL artwork** — it has the width for it.
Only the square icons are cropped.

Verified: both `<link rel="icon">` tags serve 200 at `48x48` / `96x96`, all
three ICO entries decode as valid transparent PNGs at their declared sizes, and
the header logo renders correctly on the cream `#f9f9f7` background.

Originals backed up outside the project at `…/scratchpad/logo-backup/`.

⚠️ Browsers and Google both cache favicons hard — hard-refresh for the tab, and
expect weeks before search results update.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **998 passed / 998**, 98 files |
| `npm run build` | compiled in 10.9s, **454/454** static pages, no warnings |

## 2026-08-16 (5) - Nav closes on outside tap / Escape

Owner: the mobile menu could only be dismissed by pressing the toggle a second
time. **Undeployed.**

`SiteHeader.tsx` now closes the menu on any `pointerdown` outside the
`<header>`, and on Escape. It also blurs a focused element inside the header,
which is what closes the *desktop* dropdown — that one is pure CSS
(`group-hover` / `group-focus-within`) with no state to reset, and a tap or Tab
leaves the trigger focused where a mouse would simply move away.

⚠️ **Anchored to the whole `<header>`, not the panel.** The toggle button is in
the header, so a narrower test would let one tap both close the menu and
re-open it. Verified explicitly.

Verified by driving the real menu at a 375px touch viewport:

| Behaviour | Result |
| --- | --- |
| Opens on toggle | ✅ |
| Pointer **inside** the panel keeps it open | ✅ |
| Tap outside closes it | ✅ |
| Escape closes it | ✅ |
| Tapping the toggle while open still closes once (no re-open) | ✅ |
| Sell/About accordions reset — no stale open state on reopen | ✅ |

✅ **A "bug" reported mid-session was withdrawn — the desktop dropdown is
healthy.** While testing, the dropdown appeared to become an invisible
click-catcher: hovered and focused, `opacity` read `0` across repeated waits to
600ms while `pointer-events` read `auto`, and `elementFromPoint` returned
`a.nav-dropdown-link`.

All of it was an artifact of the **hidden Browser pane freezing the 150ms CSS
transition**, so `getComputedStyle` kept returning the transition's start value
while `pointer-events` — not animated — applied instantly. Settled by testing an
isolated clone away from the cursor with `transition: none`: resting `0`,
focused `1`, after blur `0`. Cascade confirmed correct — both rules sit in
`@layer utilities`, with `group-focus-within:opacity-100` later in source order
*and* higher specificity than `.opacity-0`.

Two durable lessons in DECISIONS, *"A hidden Browser pane freezes CSS
transitions"*: the existing "trust `getComputedStyle`" guidance holds for layout
but **not** for transitioned properties, and a physical cursor left parked by an
earlier `computer` hover keeps `:hover` alive and poisons later readings.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **998 passed / 998**, 98 files |
| `npm run build` | compiled in 11.1s, **454/454** static pages, no warnings |

## 2026-08-16 (4) - SEO audit, and all four findings fixed

A full audit first — 22 EN pages, 16 ES pages, product pages (available + sold),
pagination, filters, sitemap and robots, all measured against the running app —
then the four findings fixed. **Undeployed.**

### 1. 🔴 Half the Spanish site served English metadata (8 pages)

`/es/about`, `/es/services`, `/es/estate-jewelry`, `/es/gold-services`,
`/es/silver-services`, `/es/bullion`, `/es/faq`, `/es/estate-services` all had
English `<title>` + description — and therefore English social cards — over
fully Spanish bodies. Their metadata was a hardcoded English string with no
`isEs` branch, while the other half of the site localized correctly.

This was the biggest weakness found: it told Google those Spanish URLs were
about English content, undercutting the hreflang setup on exactly the pages
meant to win Spanish queries. All 8 now localized, vocabulary matched to the
pages that were already correct (`Joyería de Patrimonio`, `Vender…`,
`Suroeste de Florida`). ⚠️ These are our translations — the standing
native-speaker review item in TASKS now covers them too.

### 2. Six `noindex` pages were listed in the sitemap

The legal set emitted `noindex, follow` while `sitemap.ts` submitted them with
priorities — contradictory signals Google logs as Search Console errors.
`sitemap.ts` now subtracts `LEGAL_NOINDEX_PATHS`, exported from the same object
that sets the robots tag, so the two cannot drift. Sitemap **113 → 107 URLs**.
Pinned by 7 new assertions in `legal-metadata.test.ts`.

### 3. The homepage `<h1>` was the streaming skeleton's domain name

`SiteLoadingScreen` (the `loading.tsx` fallback for `/` and `/shop`) carried
`<h1>NaplesEstateJewelry.com</h1>`. Because a Suspense fallback ships FIRST in
the streamed HTML, that was the opening heading of the site's two most important
pages, and both served two `<h1>`s. Now a `<div class="site-loading-title">`
with the CSS selectors re-pointed, so styling is unchanged. **h1 count on `/`,
`/es` and `/shop`: 2 → 1.**

### 3b. The homepage `<h1>` now states the service (owner approved a voice change)

Follow-on to the audit: the hero heading was *"Rare. Authentic. Timeless."* —
three adjectives, no service, product or location, in the one slot Google reads
as the page's topic. The keywords were in the **eyebrow**, a `<span>` with no
heading weight. (Every interior page already does the opposite; the homepage was
the sole inversion, on the page where it cost most.)

Final wording, after several owner review rounds:

Settled after several review rounds:

```
ONE PIECE OR AN ENTIRE ESTATE                   ← eyebrow
Naples Premier Gold, Sterling & Jewelry Buyers  ← h1
```

ES: *"Una Pieza o Todo un Patrimonio"* / *"Compradores de Oro, Plata y Joyería
en Naples"*. The old tagline is retired.

**Keywords sit in the `<h1>` by owner priority** — the strongest signal should be
that we BUY in Naples, and only the heading carries weight. The eyebrow does the
human work, naming the customer's situation (executors, downsizing families)
rather than reciting inventory.

✏️ **Two copy corrections applied, both evidenced.** "Premiere" → **"Premier"**
(the former means a debut performance; `/silver-services` already used the
correct form and "Premiere" appeared nowhere in the codebase — this was about to
ship as the largest text on the site). And the comma before "&" was dropped to
match house style (*"Sell Gold, Jewelry & Sterling Silver"*).

**The hero headline block was widened to fit it.** `.home-hero-top` went from
`min(92vw, 52rem)` to `min(92vw, 72rem)`, which drops the 46-character headline
from three lines to **two on desktop**. Measured thresholds: 832px, 1024px and
1100px all render three lines; **1152px is where it breaks to two**.

⚠️ **Phones and tablets are deliberately unchanged** — below ~1250px the `92vw`
term binds before the cap, so they keep three lines at 30.4px. Verified at 390px:
block width 359px = 92vw exactly. `.home-hero-bottom` was left at `52rem` on
purpose; widening the subscriber form and CTA row to 1152px would make them
worse.

ℹ️ **Shrinking the mobile type was proposed and rejected on measurement.** At
320px this headline stays three lines from 30.4px all the way down to 22px, and
only reaches two at **20px** — body-text size, not a hero. It buys a ~20%
shorter block and zero fewer lines. Recorded so it is not re-proposed: to fix
the phone rendering, cut characters, not points.

🔴 **A real typographic bug surfaced by the two-line desktop rendering and
fixed: `line-height` 0.95 → 1.15.** Owner spotted the "p" of "Naples" sitting on
the "i" of "Sterling". The cause is that 0.95 advances the baseline **less than
the font's own ink occupies**: at the 92px cap the two lines need **100px** of
ink (77px ascender + 23px descender) against an **87.4px** advance — a **12.6px
overlap**. 1.0 and 1.05 still collide; 1.1 clears by just 1.2px; **1.15 clears
by 5.8px** and is what shipped. Confirmed by screenshot, not just numbers.

⚠️ The ratio applies at every size, so this was wrong on phones too — just too
small to notice. At 390px the worst-case wrap now clears by 1px. Blocks grew
modestly (desktop 175 → 212px, mobile 87 → 105px) with clearance to the sign-up
block still 244px / 194px.

🔎 **A false alarm worth noting:** a bounding-box check reported the widened
headline overlapping carousel pieces. A screenshot showed no collision — the
test was intersecting full-height container images rather than the visible
jewelry, and the old 832px block already "overlapped" five of them. The hero is
designed for text to sit above the pieces (hence the text-shadow and top fade).
Rect maths cannot answer that question; a screenshot can.

A brand-voice headline (*"Pieces Worth Discovering"*, with a
*"We Buy & Sell Estate Jewelry and Watches"* eyebrow) held the slot briefly and
was reverted — it left the homepage with no on-page topic signal at all.

**Also landed: the homepage H2s now carry the location.** *"We Buy Gold"* →
**"We Buy Gold in Naples"**, *"We Sell Jewelry"* → **"We Sell Estate Jewelry in
Naples"** (plus Spanish). The homepage body mentions Naples **73 times** but not
one heading did. Headings with "Naples" went **0 → 3** per locale. Card titles
re-measured at 320px in Spanish (the longest): max 2 lines, no overflow.

Drafts rejected along the way, each for a reason worth keeping:

- *"Sell Gold & Jewelry in Naples"* — ambiguous beside a carousel of pieces
  **we** are selling.
- *"Naples Gold & Jewelry Buyers"* — keyword-correct but reads as a
  business-directory entry; wrong register for the brand.
- ⚠️ *"Know What Yours Is Worth"* — **owner caught that it implies the visitor
  should already know what they have**, which is backwards when most arrive
  holding something inherited and unidentified. Copy has to put the knowing on
  us. That is now a stated test in DECISIONS.

An intermediate arrangement put the promise in the h1 and the keywords in the
eyebrow; the owner swapped them so the keyword line takes the heading slot.

🔎 **Length was chosen by measurement, not taste** — candidates were rendered
through a probe using the hero's real font and clamp before picking one:

| Length | Lines |
| --- | --- |
| 26–29 chars | **2 at every width** (unchanged from the old headline) |
| 38 chars | 3 at 320px *and* 1280px+ |
| 48 chars | 4 |

So the full page title cannot go here. Confirmed live in **both locales at
320px**: headline 2 lines, eyebrow 2 lines, no overflow, no horizontal scroll.

🔎 **Investigated and NOT a defect:** a live-DOM `querySelectorAll('h1')` on the
homepage returns **2**, and there are two complete `<main>` trees — reproduced in
a **production build**, so not a dev artifact. The second lives in
`<div hidden id="S:0">`, React's own streaming-Suspense holder, computed
`display: none`. **Server HTML has exactly one `<h1>`**, which is what Googlebot
parses. Lesson recorded in DECISIONS: **count headings against the server HTML,
not the live DOM** — the homepage will always show a phantom duplicate otherwise.

🔵 **New context: a physical location is opening soon** (owner, same day). It
changed this edit — an eyebrow draft of *"Private · Mobile · By Appointment"*
was discarded, because every word of it expires when the doors open. The rule
recorded in DECISIONS is that hero copy states **what we buy**, never **how we
operate**, until the model is settled.

Checked while there, and **the schema needs no emergency fix**: the
`JewelryStore` block declares locality/region/country with **no `streetAddress`
and no `postalCode`** — the honest shape for a service-area business, so no
invented address has to be unwound. What the opening *will* need is scoped in
DECISIONS and TASKS: a verified Google Business Profile (the biggest lever by
far), `streetAddress`/`postalCode`/`geo`, real opening hours, and a **10-file**
copy pass in both locales to retire "we come to you" / "no storefront" /
"appointment-only".

### 4. Two weak titles

- `/sell` was **81 characters** — longest on the site, truncating mid-brand.
  Dropped "Sterling" (carried by `/silver-services`, the page that should rank
  for it) → **72**.
- `/services` was the bare **"Our Services"**, the only title with neither
  keyword nor location → `Jewelry & Estate Services in Naples, FL` (**63**).

### Verification

Re-ran the audit sweep: **zero problems** across 15 Spanish pages (title AND
description), h1 counts on 5 key pages, sitemap-vs-noindex, and title lengths.
Spanish `og:title` confirmed matching each page's `<title>`.

⚠️ **A scare worth recording:** mid-verification `/shop` and `/es/shop` returned
**404** with no error in the log. It was the documented Turbopack cache
corruption — the startup log carried the `Unexpected end of JSON input`
signature — and `rm -rf .next` + restart restored 200s with 25 product cards.
**Nothing in this batch touched the shop route.** Do not debug a sudden 404 on a
route you did not change before wiping `.next` first.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **998 passed / 998**, 98 files (991 → 998) |
| `npm run build` | compiled in 12.3s, **454/454** static pages, no warnings |

### Audited and healthy — do not re-audit

Canonicals self-referencing on all 38 pages; hreflang `en`/`es`/`x-default`
complete; `?page=` and filter URLs canonicalize to `/shop`; `Product` schema with
correct `InStock`/`SoldOut`; `FAQPage` on `/faq` and every city page;
`BreadcrumbList` on sell pages; **zero images missing an `alt` attribute**
sitewide (the empty ones are correct decorative marking); descriptions all
140–260 chars on indexed pages; robots.txt consistent with page-level noindex.

Two items noted and deliberately NOT changed: the city pages carry two
`JewelryStore` entities (distinct `@id`s, defensible — watch Search Console),
and sold products stay indexable but out of the sitemap (link-discovery only).

## 2026-08-16 (3) - Every public page gets its own social card (`pageMetadata`)

Owner: fix the interior-page `og:title`s too. **Undeployed.**

Interior pages set a `title` but no `openGraph`, and **Next does not propagate
`title` into `og:title`** — so every one of them shared as the HOMEPAGE. Auditing
that turned up two further defects, both live in production:

| Page | Defect found |
| --- | --- |
| `/about`, `/faq`, `/bullion`, … | shared as the homepage title |
| **`/sell`** | hand-rolled `openGraph` with **no `images`** → **BLANK share card** |
| **`/sell/[city]`** (every city) | same → **BLANK share cards** |
| `/shop/[id]` | lost `og:site_name`; `images: []` when a product had no photo |

`/sell` and the city pages are lead-generation pages people actually share, and
they were posting blank cards.

**New `pageMetadata()` in `lib/seo.ts`** now returns title, canonical + hreflang
and a complete social card from `title`/`description`/`path`/`locale`. Applied
to **16 public pages** (12 by codemod, 4 by hand) plus the shared shop renderer.

🔎 **Two facts established by an empirical probe, not assumption** — a temporary
`openGraph.title: 'ZZPROBE'` on `/shop`:

1. It emitted exactly `ZZPROBE` — **`title.template` never reaches `og:title`**,
   so the helper appends `TITLE_SUFFIX` itself (`brandedTitle: true` for the
   homepage, whose title already leads with the brand).
2. The same probe **wiped `og:image` and `og:site_name`**, demonstrating the
   replace-not-merge rule live rather than theoretically.

⚠️ **`noindex` pages deliberately excluded** — legal pages (`getLegalMetadata`),
`/checkout`, `/shop-modern`, `/unsubscribe`, `/admin/**`, `/account/**`. A page
excluded from search is not shared, and a social card there is the wrong signal.

**Verified by sweeping 19 public URLs across both locales: zero problems.**
`og:title` == `twitter:title` == that page's own `<title>` on every one;
`og:image` and `og:site_name` present everywhere (including the formerly blank
`/sell` pages); `og:url` matching each locale's canonical; `og:locale`
`en_US`/`es_ES` correct. Product pages confirmed still using the **product
photo**, and `/sell` correctly using the site card.

`page-metadata.test.ts` (7 tests) pins each defect: brand suffixing, no
double-suffix when branded, images never empty, the null-image fallback,
og:url == canonical per locale, and the locale pair.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **991 passed / 991**, 98 files (984 → 991) |
| `npm run build` | compiled in 13.3s, **454/454** static pages, no warnings |

## 2026-08-16 (2) - Spanish homepage social card localized

Owner: fix the Spanish `og:title` and `twitter:title`. **Undeployed.**

Inspecting `/es` showed **every** social tag was the English one, not just the
two named — the homepage declared no `openGraph` at all, so it inherited the root
layout's English block wholesale. Two of those were worse than cosmetic:

| Tag | Was on `/es` | Now |
| --- | --- | --- |
| `og:title` / `twitter:title` | English | Spanish |
| `og:description` / `twitter:description` | English | Spanish |
| `og:url` | `…com` (the **English** homepage) | `…com/es` |
| `og:locale` | **absent** (Facebook assumes `en_US`) | `es_ES`, alternate `en_US` |

`og:url` is the significant one: every Spanish share was attributed to the
English URL. It now comes from `alternatesFor('/', locale).canonical` — the same
helper that emits the canonical link — so the two cannot drift. Verified equal
in both locales.

🔴 **The trap this ran into:** a page-level `openGraph` **REPLACES** the
layout's rather than merging (Next merges metadata shallowly). Declaring one on
the homepage without restating `images` would have produced a **blank share
card**, silently — the page renders fine and nothing errors. `type`, `siteName`
and `images` are therefore restated, and `SITE_NAME` / `OG_IMAGE` were hoisted
into `lib/seo.ts` so the image path is not duplicated across two files. Verified
`og:image` still present in **both** locales, and that interior pages
(`/shop`, `/es/shop`, `/free-evaluation`) still inherit `og:image`,
`twitter:card` and `og:site_name` unchanged.

⚠️ **Known and left open:** interior pages set `title` but no `openGraph`, and
Next does not propagate `title` into `og:title` — so sharing `/shop` still shows
the homepage title. A proper fix is a shared metadata helper across ~19 pages;
recorded in DECISIONS rather than half-done here.

📝 Also repaired a documentation defect introduced earlier the same day: the
favicon entry had replaced the `### UI icons are inline SVG` heading instead of
preserving it, orphaning that entry's body. Heading restored.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **984 passed / 984**, 97 files |
| `npm run build` | compiled in 9.9s, **454/454** static pages, no warnings |

## 2026-08-16 - Favicon switched from the palm tree to the octopus brand mark

Owner: the Google result showed a **gold palm tree**, not the brand. **Undeployed.**

**No artwork was generated — the octopus already existed** as
`public/assets/images/branding/nav-logo.webp` (160×160), the mark the site header
already uses. Both icons are cropped from it, so the search result, the browser
tab and the header now agree.

- `src/app/icon.png` → **96×96** (was 64×64 palm tree)
- `src/app/favicon.ico` → real multi-size **ICO container, 16/32/48**, PNG
  payloads (was a 32×32 palm tree). Written by hand since `sharp` cannot emit
  ICO; the container was parsed back out and each entry verified to decode as a
  valid PNG at its declared size.

⚠️ **Both files had to change.** Next emits a `<link rel="icon">` for each, so
replacing only one leaves the old mark reachable. Advertised sizes went from
`32x32` / `64x64` to **`48x48` / `96x96`** — Google asks for multiples of 48 and
neither old file qualified.

Three constraints drove the crop, each verified visually rather than assumed:

1. **Crop stops above the wordmark** (`left 35, top 14, 88×88`). The emblem
   carries "NAPLES / ESTATE JEWELRY" beneath the octopus; a first candidate
   included its top edge and rendered as illegible letter fragments.
2. **~83% scale on a navy field** (`rgb(4,26,50)`, sampled from the source).
   Google masks result favicons into a circle; the full-bleed candidate put
   tentacles in the corners, which is precisely what gets clipped.
3. **96px is the ceiling without upscaling** from a 160px source.

Verified on the running app: the emitted links advertise 48/96, `/icon.png` and
`/favicon.ico` both return 200, and decoding `icon.png` in-page gives 96×96 with
a navy corner `rgb(4,26,50)` and a gold body `rgb(219,189,136)` — proving the
octopus, not the palm tree. Judged at 24px too, the size a search result uses.

Originals backed up outside the project folder at
`…/scratchpad/favicon-backup/` as `icon.png.palm-tree.bak` and
`favicon.ico.palm-tree.bak`.

⚠️ **Re-crawl-gated, and Google caches favicons aggressively — weeks, not days.**

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **984 passed / 984**, 97 files |
| `npm run build` | compiled in 9.5s, **454/454** static pages, no warnings |

## 2026-08-15 (3) - Homepage title leads with the brand, plus a WebSite entity

Owner reported a live Google result reading *"Sell Gold, Jewelry & Sterling
Silver in Naples, FL"* with the brand nowhere in sight. **Undeployed.**

The brand was not missing — the title already ended `| Naples Estate Jewelry`.
**Google strips a trailing brand routinely**, since it prints a site name on its
own line above the result. Front is the one position it will not strip.

- `SITE_TITLE` (`app/layout.tsx`) → `Naples Estate Jewelry - Sell Jewelry, Gold
  & Silver in Naples, FL` (**65 chars**). That one constant also feeds the
  openGraph and twitter titles, so all three stay consistent.
- The homepage's EN and ES `title.absolute` follow the same shape (ES 68 chars —
  Spanish runs longer and the brand still leads).
- **Jewelry leads the descriptor, ahead of gold** (owner, 2026-08-16). Mirrored
  in Spanish as `Compramos Joyería, Oro y Plata` so both locales lead with the
  same category. Pure reorder — identical character count, so the fit is
  unchanged.
- ⚠️ **The `template` was deliberately NOT changed.** Interior pages keep
  `'%s | Naples Estate Jewelry'`: the prefix costs 24 characters against
  Google's ~60-character display, so it would push the distinguishing part of a
  product or city title out of view. A product title already runs 73 characters.

**Title length, and where the "Sterling" keyword really belongs.** The first cut
of the brand-first title ran 74 characters against Google's ~60-character
display, so the truncated tail was `in Naples, FL` — the local qualifier. Rather
than move the brand back, the descriptor was trimmed by one word:

- Homepage 74 → **65** chars by dropping `Sterling`. Nothing is lost for
  ranking — truncation is display-only, Google reads the full title — and the
  term stays in the homepage's description, its visible copy (11×) and its
  JSON-LD (3×), and in `/sell`'s title.
- 🔎 **That check exposed a real gap:** `/silver-services`, the page that should
  own "sell sterling silver naples", **did not have the phrase in its title** —
  it spent the space on `Silver Buyer`, restating `Sell Silver`. Now
  `Sell Sterling Silver in Naples, FL` = **58 chars** with the template. Net
  effect on the keyword is positive: it moved to the page that can actually win
  the query.

**Separately, the site-name line.** That line comes from a `WebSite` structured
-data entity, not from `<title>`; with none present Google falls back to the bare
domain, which is exactly what the screenshot showed. The homepage now emits a
`WebSite` entity (`name`, `url`) following the existing `jsonLdHtml` pattern.
Homepage-only per Google's spec — the sitewide `JewelryStore` entity in
`[locale]/layout.tsx` is untouched.

⚠️ **The brand is "Naples Estate Jewelry" — no "Co"** (owner decision). An
`alternateName: 'Naples Estate Jewelry Co'` was set earlier the same day and
removed: Google cross-checks the WebSite name against the JewelryStore schema,
the wordmark and the Business Profile, and a name nobody uses works against the
entity's purpose. A word-boundary sweep of shipped source found the "Co" form in
exactly **one** place (that line) — the rest of the app was already consistent —
and confirmed the 4 legacy `naplesestatejewelry.co` domain references were
untouched, which a loose "co" search would have collided with.

Verified in the served HTML: EN home **65 chars**, ES home 68, `/silver-services`
**58** and now carrying the phrase, `/shop` and a product page still on the
suffix form, the homepage emitting exactly two JSON-LD entities (`JewelryStore`
and `WebSite`) with no `alternateName`, and zero occurrences of the "Co" brand
form anywhere in the homepage HTML.

ℹ️ **Investigated and NOT a bug:** the snippet's run-together
`(239) 404-8505info@naplesestatejewelry.com` is Google concatenating contact
fields from structured data. The meta description ends at `Call (239) 404-8505.`
and contains no email address — confirmed in the served HTML.

⚠️ **Both changes are re-crawl-gated** — days to weeks before Google reflects
them, and Google may still rewrite a title. An unchanged result the next day is
not a fault.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **984 passed / 984**, 97 files |
| `npm run build` | compiled in 10.6s, **454/454** static pages, no warnings |

## 2026-08-15 (2) - Immediate tap feedback on touch, and a route progress bar

Owner request: on a tablet, tapping a buy/product control gave no sign it had
registered until the next page painted. Two halves, deliberately separate —
the tap, and the wait that follows it. Both **undeployed**.

### The tap — CSS only, `@media (hover: none)`

**CSS-only is a requirement, not a preference.** The shop cards and hero run
their own touch handlers with measured slop and direction cones; JS press
listeners here risked breaking gestures that were expensive to get right.

The real defect was the **axis**: existing press states were gated behind
`@media (min-width: 641px)`, whose own comment admits it skipped "mobile-only
controls". That gives tablets hover styles they can never trigger and leaves
**every phone with no feedback at all** — confirmed at 375px, where
`min-width: 641px` does not match but the new `(hover: none)` rule does.

- `.shop-card-wishlist-button` / `.shop-list-cart-button` get their press state
  on phones, not just ≥641px.
- Anchors styled as buttons get one. The generic `button:…:active` rule matches
  only real `<button>` elements, so the 132 `.gold-button` usages that are
  anchors previously had nothing.
- `-webkit-tap-highlight-color` tinted to brand gold `rgba(181,137,12,0.16)`
  (was the browser default grey) — verified computed on both a button and a link.
- **Product cards deliberately excluded.** They are swipeable; a scale on
  `:active` would fire mid-swipe. The route bar covers a card tap instead.

### The wait — `components/layout/RouteProgressBar.tsx`

A 2px gold bar at the **base of the fixed header** (owner, same day — it first
shipped at the top of the viewport), built to two owner rules:

1. **Only when needed.** Nothing renders for 120ms, so prefetched/cached routes
   show no bar at all. Same-path (hash, query-only filter change), off-site,
   `mailto:`/`tel:`, `target="_blank"`, `download` and modified clicks never
   arm it.
2. **Not a millisecond longer.** No minimum display, no run-to-100%, no fade
   tail. The fill stops at 92%; completion is the element being removed.

Measured on the running app rather than assumed:

| Scenario | Result |
| --- | --- |
| Product card tap (`prefetch={false}`) | shown **+130ms** after click, removed **the moment the route committed** |
| Back to an already-visited route | **no bar at all** |
| Same-path / external / mailto / new tab / download / modified click | **never armed** |
| Cancelled cross-path navigation | cleared by the 8s backstop |

**Positioning it at the header's base needed two guards.** The offset comes from
the `--site-header-height` TOKEN, not a literal, because the header changes
height at md — measured flush at both breakpoints (bar top 56 vs header bottom
56; 72 vs 72). And because the header is rendered PER PAGE while the bar renders
from the root layout — admin renders no site header — the offset is conditional
on `body:has([data-site-header])`, falling back to `top: 0`. Both branches
verified: 72px with the header present, 0px without. Without that fallback the
bar would hang in empty space partway down every admin page.

**Why not `useLinkStatus`:** it reports one Link's pending state and must render
inside that Link — a global bar would mean wrapping every link in the app.
**Why `usePathname` not `useSearchParams`:** the latter would opt all 454 static
pages into dynamic rendering from the root layout. Static count confirmed
unchanged at **454/454** after the change.

🔴 **One bug shipped and was caught by measuring, not reasoning.** `popstate`
fires AFTER the URL has moved, so `location.pathname` in that handler is the
DESTINATION. Recording it as the navigation's origin made the completion check
compare a path against itself — it could never become true, and a real back
navigation left the bar on screen for the full 8s timeout. Fixed by tracking the
last COMMITTED path in a ref. The guards were then extracted into two pure
functions (`shouldArmProgressBar`, `isNavigationComplete`) so they are testable —
this project has no jsdom, so a pure predicate is the only testable form — and
`route-progress-bar.test.ts` asserts the failing comparison directly as a
regression.

### Verification

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **984 passed / 984**, 97 files (971 → 984) |
| `npm run build` | compiled in 10.4s, **454/454** static pages, no warnings |

📱 **Still owner-side:** confirm on a real phone and tablet that the press states
feel right and that the bar is not appearing on fast navigations in production,
where most routes are prefetched and it should be rare.

## 2026-08-15 - Whole-dollar item prices, and Tailwind font utilities fixed on form controls

Two owner-requested changes. Both are **undeployed** and join the staged batch.

### 1. Item prices round to the nearest whole dollar

**The reported symptom was cosmetic; the underlying fault was not.** Two shop
cards rendered cents ($2,360.88, $2,394.56) while the other 22 showed whole
dollars — but measuring the charge path showed display and charge had *already*
diverged for every spot-priced item: `formatUsdPrice` carried
`maximumFractionDigits: 0`, so a card advertised **$5,533** while checkout
collected **$5,533.47**.

Rounding only the formatter would have widened that gap and undercut the
2026-08-13 price-drift work, so **the rounding was put on the value**, in
`getProductPriceValue()` — the single funnel feeding checkout, PayPal, eBay,
Etsy, Instagram/Facebook cards, Deep Field, and sold-price capture.

- `formatManualPriceAmount` (2-decimal) **deleted**; `formatUsdPrice` is now the
  one formatter. Two formatters with different decimal policies was the defect.
- `getDisplayPrice` now formats exactly what `getProductPriceValue` resolved, so
  the card and the charge cannot drift apart by construction.
- `getSnapshotPrice`'s `asking_price` fallback rounds too — it was the one
  charged path bypassing the funnel.
- **Not rounded:** a captured `sold_price` (historical fact), melt/scrap and the
  spot ticker (market quotes), and tax/order totals (6% of a whole dollar is not
  a whole dollar).

**Verified on the running app, not assumed.** `/shop`: 24 rendered prices, **0
with cents**, down from 2. Product pages: the only remaining cents figure is the
gold spot ticker `$4,377.60/oz`, by design. End to end on a real cart, the piece
shown at **$5,533** produced a checkout line item of **$5,533.00**, Local Pickup
total $5,533 + $331.98 tax = **$5,864.98**, and the Standard alternative
$5,533 + $99.00 = **$5,632.00** — every figure reconciling.

⚠️ **A price under $0.50 now rounds to $0 and is refused** by CODE-D01 and by
both marketplaces' `base <= 0` guard. Fail-closed and intended. Consequence:
Etsy's $0.20 floor is unreachable from a product price now and only reachable
via a negative markup; its test was re-fixtured to exercise it that way rather
than deleted.

Five existing expectations were stale arithmetic and were updated (Deep Field
5489.17 → 5489; eBay/Etsy markup base 1166.67 → 1167; the two sub-dollar
fixtures). New `whole-dollar-pricing.test.ts` pins the invariant that matters:
`getDisplayPrice === formatUsdPrice(getSnapshotPrice(...))`.

### 2. Tailwind font utilities work on buttons again

The ~205-button hazard recorded in DECISIONS since 2026-08-12, closed — and the
fix turned out to be **a deletion, not the re-layering that entry predicted**.

Tailwind's preflight already sets `font: inherit` on
`button, input, select, optgroup, textarea` inside `@layer base`. `globals.css`
carried an identical declaration **outside any layer**, and an un-layered rule
beats every layered rule regardless of specificity — so the duplicate, not the
preflight, was the winning declaration, and it silently discarded every `text-*`
and `font-*` utility on every form control. Deleting the one declaration leaves
the preflight in charge. `max-width: 100%` stays un-layered; it is an overflow
guard, not typography.

**Blast radius measured before and after with `getComputedStyle`, which is what
the "standalone project with its own before/after pass" note asked for.** It was
far smaller than feared, because the app's own un-layered component CSS is still
un-layered and still wins:

| Control | Before | After |
| --- | --- | --- |
| Shop-card photo arrows `›` (×24) | 16px / 400 | **14px / 700** |
| Drawer close `✕` | 16px / 400 | **14px / 700** |
| Header Menu | 12px / 400 | 12px / **700** |
| Shop-card Add to Cart (×24) | 9.28px / 700 | unchanged |
| Filters, cookie Accept | 10.88px / 700 | unchanged |

Only controls whose font came *solely* from the generic inherit moved, and each
moved to what its className always declared. Container-query type scales were
untouched.

⚠️ **Diagnosis note worth keeping:** the first attempt wrapped the reset in
`@layer base` and appeared to change nothing. The cause was the documented
Turbopack **per-rule CSS staleness** bug — the new layered rule shipped while the
old un-layered rule was still being served from the same stylesheet. Dumping
`document.styleSheets` and grouping the matching rules by layer showed both
present at once, which is also what revealed the preflight duplicate and turned
the fix from a re-layering into a deletion. **A stale stylesheet looks exactly
like a fix that did not work**; `rm -rf .next` with dev stopped resolved it.

📱 **Wants a real-screen look after deploy:** the shop-card photo arrows are the
one visible change on a customer-facing surface — bolder and slightly smaller.

### Verification

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **971 passed / 971**, 96 files (963 → 971) |
| `npm run build` | compiled in 11.0s, **454/454** static pages, no warnings |

Build run from a deleted `.next` with the dev server stopped.

## 2026-08-14 (cleanup) - Stray nested git repo removed from next-app/

`next-app/.git`, open as a 🔴 item since 2026-08-11, deleted on owner instruction.

**Inspected off disk first rather than trusting the note** — and the note was
wrong on both figures. Actual contents: **47 files / 101 KB**, created
**2026-06-12** (not 176K / 2026-08-08), HEAD on its own `main`, **no remote**, no
packed-refs, no stash, and exactly **one commit: "Initial commit from Create Next
App"**. It was the leftover `git init` from scaffolding the app in June.

Confirmed safe to remove before acting: no `.gitmodules` at root (so it was an
orphan, not a submodule), the root `.git/config` carries the correct
`DarkMatter-WebDev/NaplesAntiquesLLC.com.git` remote, and nothing in any config
or doc referenced the nested path.

**Backed up first** to `C:\Users\rcman\NEJ-next-app-git-backup-2026-08-14.zip`
(92.8 KB, all 47 files including `refs/heads/main` and both reflogs) — outside the
project folder, which must stay repo-ready.

Verified after: exactly one `.git` remains (the root), root repo unchanged at
**535 files** with its remote intact, `next-app/` app files untouched, and
`npx tsc --noEmit` clean / `npm test` **963/963** / `npm run build` exit 0.

Two process notes worth keeping:

- **Zip entry paths use backslashes here.** A completeness check for
  `refs/heads/main` returned False and looked like a truncated backup; the entry
  was present as `refs\heads\main`. Verify an archive by listing entries, not by
  probing one guessed path.
- **The sandbox blocks a `Remove-Item` command that merely mentions a protected
  path.** The first attempt failed because the verification filter in the same
  command contained a `node_modules` literal. Split destructive actions from
  scans that name protected paths.

## 2026-08-14 (hero audit) - Desktop hero sped up, and the scroll handler stops working off-screen

Owner: audit the homepage hero carousel for smoothness, and speed the scroll up
a little on desktop.

### Desktop runway 240svh -> 210svh, touch untouched

The runway is the scroll BUDGET: a crossing spans 0.61 of it, so it sets how much
scroll buys a full pane travel. It is now split by pointer type.

| Pointer | Runway | Scroll per 100svh of travel |
| --- | --- | --- |
| touch (`pointer: coarse`) | 240svh | ~146svh |
| everything else | **210svh** | **~128svh** |

Verified live: at 1500x950 desktop, travel went **2280px -> 1995px** (exactly
210svh, ~12.5% less scrolling); switching the pane to a mobile preset flipped
`(pointer: coarse)` true and travel back to exactly **240svh**.

Touch is deliberately excluded. On a finger the handover is usually driven by the
SNAP, whose speed is `SNAP_STEP_MS` and is independent of the runway — shortening
it there speeds up half the experience only. The 110svh runway rejected as "way
too fast" on 2026-08-09 was judged on a phone, which is the same reason.

**Two consequences that were not obvious:**

- The CSS query is `not all and (pointer: coarse)`, the exact complement of the
  signal the JS branches on — not `(pointer: fine)`, which would disagree on a
  `pointer: none` device.
- 🔴 **Pointer type is now GEOMETRY, not just the easing curve.** The
  `coarsePointer` change listener called `schedule` (repaint only) on an explicit
  comment saying "only the curve changes here, not the geometry". True until this
  change, false after it — it now calls `remeasure` so the cached `travel` is
  dropped. Without that, a hybrid laptop or a plugged-in mouse would run the
  whole choreography off a stale measurement. The matching `removeEventListener`
  was updated too, which would otherwise have leaked the listener.

### The audit's real find: the handler ran for the whole page

`apply()` writes are all pure functions of scroll progress `p`, but the listener
is on `window` and `p` CLAMPS to 1 once the frame unpins. So every scroll frame
spent anywhere below the hero still rewrote three transforms, two opacities,
three mask gradients and three ring pulls — to the values already on the
elements. Same at rest (p = 0) and on any zero-delta scroll event.

Added a `p`-unchanged bail, plus the same latch on the reduced-motion branch
(which is idempotent and was re-clearing cleared styles every frame).

**Measured, with the control that matters:**

| | Pane style writes |
| --- | --- |
| 30 scroll steps BELOW the hero | **0** |
| 31 scroll steps THROUGH the hero | **154**, across 31 distinct pane-B transforms |

One unique transform per step through the hero proves the animation is still
fully driven — the guard drops only redundant work.

### Audited and found already correct — do not re-derive

The `Carousel` matches every optimisation its DECISIONS entry claims: `paused`
wins outright (stops the loop and does not even observe), the ring `Animation`
is cached rather than re-querying `getAnimations()` per frame, and
`dataset.carouselFacing` / `zIndex` are write-on-change. The stack already
rAF-throttles with a `queued` guard, caches `travel` behind
`onLayoutAffectingResize`, uses `translate3d`, and registers scroll as passive.

### Stale comments corrected

Two comments still described the runway as "110svh", superseded on 2026-08-09.
One claimed the runway "is only ~1 screen", which had stopped being true and made
the touch-snap rationale read as if it depended on a number it does not.

⚠️ **I broke the build once doing this**: a backtick inside a CSS comment in the
`<style>` template literal, the exact hazard DECISIONS documents for this file
class. Caught by `tsc` (34 errors), fixed, and the block now carries an explicit
no-backticks note.

Verification, from `next-app/` with dev stopped and `.next` deleted:
`npx tsc --noEmit` clean, `npm run lint` clean, `npm test` **963/963 across 95
files**, `npm run build` exit 0 at **454/454** pages.

## 2026-08-14 (last) - Ultrawide product band rearranged: accordions right, trust strip under the photo

Owner request, following the gallery cap below: at ultrawide move the policy
accordions to the right under Specifications, and compact the three-part trust
banner and put it under the image.

**New 2000px+ arrangement** (below 2000px is unchanged):

| | column 1 | column 2 |
| --- | --- | --- |
| row 1 | gallery | purchase panel / description / specs |
| row 2 | trust strip (compacted) | notes + policy accordions |

**This also fixes the whitespace tail flagged in the entry below.** Ultrawide is
the width at which the info column runs out of content, so the md+ arrangement
put the accordions on the side that was already long. Measured at 2000px the
band is 1140.5px against a 966.3px gallery column — the slack moved to the short
side, and because the trust strip is no longer a full-width band beneath the
layout, **the whole section is ~185px shorter**.

**The trust strip moved INSIDE `.product-detail-layout`** (it was a following
sibling) so it can be placed by the grid. Below 2000px it spans both columns from
a new third row, which is visually identical to the old rendering — verified at
768 / 1280 / 1999px with its original `mt-12 pt-8 mb-10` and 36px icon discs
intact, and on a 375px phone as the last item of the flat stack with the badges
still stacked 3-up vertically.

**Compaction at 2000px+ only:** margins to 0, padding-top zeroed, column gap
1rem -> 0.75rem, badge internal gap -> 0.375rem, icon disc 36px -> 32px. The
generous spacing exists to separate a full-width band from two columns ending
above it; under a photo in a 736px column it is not doing that job. The three
badges still sit across one row at 237px each, confirmed in **both locales** —
Spanish has the longer titles and its badges measured identical heights (92.6px)
with no overflow. These overrides are un-layered CSS beating Tailwind's
`@layer utilities`, so no `!important` was needed.

**The badges are vertically centred in their row** (owner follow-up, same day):
the row is as tall as the accordions opposite, so left at `align-items: start`
they had a ~121px empty tail beneath them. Fixed with `align-self: stretch` plus
`align-content: center` — the first makes the BOX fill the row, which keeps its
top rule level with the NOTES rule in column 2 (centring the whole box would have
dropped that rule out of alignment); the second centres the badges inside it.

⚠️ **`padding-top` had to go to 0 for this**, because `align-content` centres
within the CONTENT box: with the compact 1.25rem still applied the result was
81.6px above vs 60.6px below, and only zeroing it gave a true 71.6 / 70.6.
Confirmed the centring adapts rather than being a fixed offset — on a
shorter-aside product the box is 147.3px and the badges still centre (27.5 /
26.5).

A `product-trust-badge-icon` class was added purely as a styling hook for the
disc; the `h-9 w-9` utilities remain the default everywhere else.

**Three balance fixes followed (owner, same day, "make this a little more
graceful"):**

1. **Removed the double line at the top of the accordions.** The group's wrapper
   draws a `border-t` and `.product-trust-accordion:first-of-type` drew another
   16px below it — two parallel rules, **present at every width**, not just
   ultrawide. Dropped the `:first-of-type` rule; the wrapper's is the section
   separator and matches the Notes block above it. This is the one change here
   that also improves desktop and mobile.
2. **`padding-bottom: 2.5rem` on the band at ultrawide.** The old full-width
   strip supplied that space via its own `mb-10`, which this arrangement zeroes,
   so the last accordion's rule was sitting ~2px off the next section's divider.
   Put on the LAYOUT rather than either column so both get it and the columns
   still end level. Gap to the next section: 2px -> 40px.
3. **A matching `border-bottom` on the trust strip at ultrawide**, so both
   columns are bounded blocks terminating on the same rule instead of one bounded
   block beside one floating cluster. Because the strip stretches to the row, the
   two rules land level to the pixel (both at y=899.5). On a dark product page
   both correctly resolve to the overridden token, `rgba(255,255,255,0.2)`.

Verified at 390 / 768 / 1650 / 1999 / 2000 / 2100px, in both locales, and on a
dark-variant product (`10k-gold-rope-chain-necklace`) where the strip correctly
takes the dark palette — it sits on the dark page rather than painting its own
light surface. Below 2000px confirmed to carry NONE of the ultrawide overrides
(no stretch, no border-bottom, no layout padding, strip keeps its 40px margin).
No document overflow at any width.

⚠️ **Method note for the compiled-output check.** The accordion CSS ships inside
a `<style>` template literal, so unlike `globals.css` it is NOT minified in the
build. A pattern written against minified CSS (`.product-trust-accordion{border-`)
matches nothing, and the first pass reported 0 for the removed rule AND 0 for its
own positive control — a broken check that looked like a clean result. Confirmed
properly by reading the block out of
`.next/server/chunks/ssr/src_0coom2f._.js`, where the `border-bottom` rule is
followed directly by the replacement comment and no `:first-of-type` rule.

Verification, from `next-app/` with dev stopped and `.next` deleted:
`npx tsc --noEmit` clean, `npm run lint` clean, `npm test` **963/963 across 95
files**, `npm run build` exit 0 at **454/454** pages. Compiled CSS confirms
`grid-area:3/1/auto/-1` for the md+ span and `grid-area:2/1` (strip) plus
`grid-area:2/2` (aside) at 2000px+.

## 2026-08-14 (later still) - Product gallery capped at ultrawide: wide tier -> medium tier

Owner report, with a screenshot at ~2000px: the main product image is too big at
ultrawide viewports.

**The mechanism.** The gallery is a SQUARE sitting in a 50/50 grid, so the
column's width is also the photo's height. Below 2000px the band is capped by
`max-w-7xl` and the column is 576px. At 2000px the `ultrawide-page-wide` tier
(2200px) took over and the column jumped to 888px, growing to **1036px wide and
1120px tall** by 2560px. That step — 576 -> 888 -> 1036 — is what was reported.

**The fix: both `ultrawide-page-wide` wrappers on `/shop/[id]` became
`ultrawide-page-medium` (1600px).** Measured result, identical at 2000px and
2560px because the medium tier resolves to a flat 1600px from 2000px up:

| | Before | After |
| --- | --- | --- |
| Gallery | 1036 x 1120 | **736 x 820** |
| Band width | 2136px | 1536px |
| Band height | 1120px | **1087.5px** |

So the photo lost 300px of width and the page did not get taller.

**Capping the canvas was chosen over an asymmetric grid** — narrowing only
column 1 would also cap the photo, but the equal columns are what the layout's
balance calculation is fitted to, and the surplus would have gone either into a
hole between the columns or into a ~1310px prose column.

**The 2000px+ role inversion in `globals.css` had to go with it, and this is the
part worth remembering.** That block existed because the *uncapped* gallery was
the TALLER column at ultrawide, so the aside was mirrored into column 2 to keep
it off the tall side. Capping the gallery reversed the premise: measured after
the tier change, the gallery is 820px against an 873px info column, so it is the
SHORT column again. Leaving the mirror in place would have inverted the original
bug — stacking the aside onto the now-tallest column and making the band 53px
taller (1140.5 vs 1087.5). Verified by measuring both arrangements. The tier and
the mirror are one decision; DECISIONS now says so, with the ~900px column
threshold at which the mirror would earn its place again.

**Accepted cost, recorded so it is not re-litigated:** the info column runs out
of content at ultrawide, leaving a 214.6px (EN) / 165.8px (ES) tail of whitespace
above the trust strip, against ~14px at 1999px. Not fixable by moving blocks —
the gallery grows with column width while the info column shrinks as its text
stops wrapping, so balancing at ultrawide would require a column NARROWER than
the desktop 576px. The whitespace moved rather than being added, since the band
is shorter than before.

⚠️ **A Turbopack per-rule CSS staleness hit during this work** — the `globals.css`
edit applied while the removed `@media (min-width: 2000px)` block kept serving,
so the aside stayed in column 2 through repeated reloads and the change looked
like it had failed. Stopping dev, deleting `.next` and restarting fixed it, as
`TASKS.md` documents. Worth knowing because the symptom is a change that appears
not to work rather than an error.

Verified across `/shop/[id]` in both locales and on a dark-variant product
(`10k-gold-rope-chain-necklace`, `product-page-dark`), at 1999 / 2000 / 2560px,
with no document overflow at any of them. The back-link bar's tier was changed
in step so its left edge stays aligned with the gallery.

Verification, from `next-app/` with dev stopped and `.next` deleted:
`npx tsc --noEmit` clean, `npm run lint` clean, `npm test` **963/963 across 95
files** (including the ultrawide source guard, which accepts the medium tier),
`npm run build` exit 0, compiled successfully in 12.3s at **454/454** pages.
Compiled-CSS check: both tier definitions still present, and exactly two
`product-detail-column-aside` rules remain — the base `display:contents` and the
md+ `grid-area:2/1` — proving the 2000px+ override is gone and the md+
arrangement intact. (It minifies to `grid-area`, not `grid-column`/`grid-row`; a
pattern matching the longhand reports a false absence.)

## 2026-08-14 (later) - Homepage announcement bar reworded to "Summer special · Schedule a free evaluation"

Owner request, in two steps within one session: first "Free evaluations" ->
"Schedule a free evaluation" (a call to action rather than a statement of fact),
then a wholesale replacement of both fragments with **"Summer special - schedule
a free evaluation"**. Only the final wording was ever built or measured as a
shipping state. The link to `/free-evaluation`, the trailing arrow, and the
strip's styling are unchanged.

Changed in `src/app/[locale]/(home)/page.tsx` only — the copy is inline there,
not in `messages/*.json`, and no test pins it:

- EN fragments: `['Free evaluations', 'This month only']` ->
  `['Summer special', 'Schedule a free evaluation']`
- ES fragments: `['Evaluaciones gratuitas', 'Solo este mes']` ->
  `['Oferta de verano', 'Programe una evaluación gratuita']` (formal *usted*,
  matching the existing register)
- `aria-label` both locales, which exists so the separated fragments read as one
  sentence: now `Summer special: schedule a free evaluation.` /
  `Oferta de verano: programe una evaluación gratuita.`

**The owner's "-" was rendered as the strip's existing "·" separator**, not as a
literal hyphen: the two halves are exactly the two fragments the markup already
maps over, and `.home-announcement-separator` draws the dot between them in its
own muted gold. A typed dash would have rendered in the fragment's colour and
sat inconsistently against the established design.

⚠️ **This wording names a SEASON and therefore has a real expiry** — it reads
wrong from roughly 22 September. Flagged to the owner and accepted. The homepage
is statically generated, so nothing can expire it automatically; DECISIONS now
carries this as an explicit weakening of the standing "do not name the month"
rule rather than an exception someone might later "correct".

**The one real risk here is the no-wrap rule, so it was measured, not assumed**
(DECISIONS: *"The homepage announcement bar never wraps"* requires re-measuring
both locales at 320px whenever the copy changes).

| At 320px | Content | Available | Slack | Lines |
| --- | --- | --- | --- | --- |
| English | 228.3px | 304px | 75.7px | 1 |
| Spanish | 273.6px | 304px | **30.4px** | 1 |

Bar height 29.6px at 320px and 31.2px at 375px — both identical to the
pre-change values, which is the real proof it stayed on one line. Spanish also
checked at 375px (38.4px slack) and 502px (54.4px), with no document overflow at
any width.

⚠️ **Spanish is down to ~10% headroom, the tightest this strip has ever run**
(the original copy left 100.1px). "Oferta de verano" was chosen over the more
literal "Especial de verano" specifically for this: two extra characters cost
~11px here and would have left under 20px. Any further Spanish lengthening needs
the type clamp refitted, not just re-measured.

**The measurement rig was validated with a positive control before it was
trusted:** measuring the OLD copy at 320px returned 182.4px content / 121.6px
slack against the 183.4px / 120.6px recorded in DECISIONS — a 1px agreement.
Without that step a broken measurement would have looked exactly like a
comfortable pass.

Two durable facts added to DECISIONS: the new slack figures, and the proof that
**320px is the tightest supported width** — the type clamp caps at its 0.62rem
maximum at exactly 502px (computed 9.9167px, verified), so below that point type
and container scale together while above it slack only grows. That means one
measurement at 320px is sufficient and the previous ad-hoc width sweeps are not
needed.

Also corrected a stale comment beside the arrow, which justified its placement
outside the mapped list by "the third item is hidden below 780px" — that third
item was removed on 2026-08-11. The placement rule stands; only its reasoning
was out of date.

Verification, run from `next-app/` with the dev server stopped and `.next`
deleted first: `npx tsc --noEmit` clean, `npm run lint` clean, `npm test`
**963/963 across 95 files**, `npm run build` exit 0, compiled successfully in
11.5s at **454/454 static pages** — tests and pages both matching the batch's
existing baseline exactly.

Compiled-output spot check across 2,301 files. Every new string present in 5
files and every replaced string at **0**, against a positive control of
`naplesestatejewelry` matching 406:

| String | Files |
| --- | --- |
| `Summer special` / `Oferta de verano` | 5 / 5 |
| `Schedule a free evaluation` / `Programe una evaluación gratuita` | 5 / 5 |
| both new `aria-label` sentences | 5 / 5 |
| `Free evaluations`, `This month only`, `Solo este mes` | **0** |
| `Evaluaciones gratuitas, solo este mes` (old aria-label) | **0** |

Note the bare string `Evaluaciones gratuitas` still matches 130 files and that is
CORRECT — it is an unrelated sentence in the site footer
(`SiteFooter.tsx:55`), not the banner. Matching the full old aria-label is what
distinguishes them.

⚠️ Note for the deploy: `C:\Users\rcman\NEJ-repo-staging` predates this edit and
must be rebuilt before copying (command in `TASKS.md`).

## 2026-08-14 - First-paint investigation: 533KB was queue-jumping a 21KB stylesheet

Owner report: a long white screen on first visit, then the spinner for a
fraction of a second — "to some users the site appears to not exist."

**Ruled out by measurement first:** the server (TTFB a consistent ~0.19s, the
homepage properly static at ISR 5m), the redirect chain (one clean 301), and
fonts (`display: swap`, so no FOIT). The 2.54s figure in the first probe was a
cold TLS handshake, not the origin.

**The actual cause: 533KB across 30 requests before first contentful paint** —
258KB of scripts, 157KB of carousel images and 87KB of fonts, all ahead of the
**21KB stylesheet that is the only render-blocking resource on the page.** The
stylesheet did not begin until 336ms; four preloaded fonts had started at 292ms
and nine carousel images at 335ms. On desktop that is 488ms and invisible. The
same payload on a first-time mobile visitor is ~2.7s (slow 4G) to ~10s (slow
3G).

**Four fixes, all about protecting the stylesheet's lane:**

1. `carouselImageLoading` — every card except the LCP candidate is now
   `fetchPriority: 'low'`. Still `eager`, so the documented hero pop-in problem
   stays solved; they simply yield the network. Verified in the built output:
   1 high, 27 low.
2. `fonts.ts` — only the headline face is preloaded (the homepage LCP element is
   the `<h1>`). Body face is `preload: false` with `display: swap`. Font
   preloads 4 -> 3. Caslon's italic was checked and IS used on several pages, so
   it was left intact rather than silently changing their appearance.
3. `prefetch={false}` on low-intent links — the footer's four mapped groups
   (including one per service-area city) and the cookie banner. The banner was
   the single worst offender: it renders for first-time visitors specifically
   and `/cookie-preferences` was the most-prefetched route on the site (6x).
   Header nav still prefetches. **58 -> 44 prefetches, 111 -> 96 requests.**
4. Inline `background-color` on `<html>`, plus the splash's critical CSS inlined
   in `<head>`. Until the stylesheet lands the browser paints its own default —
   pure white; an inline style attribute is applied by the parser from the first
   bytes.

⚠️ **The boot splash was found NOT to be doing its job, and cannot.** It is
server-rendered, so the earliest it can appear is FCP — the very thing being
waited on. It shows up *after* the white screen, then hydration removes it
almost immediately: precisely the reported symptom. Its critical CSS is now
inlined so it renders correctly if the stylesheet is slow or fails, but it must
never be mistaken for a fix for slow first paint. See DECISIONS.

**One test updated, deliberately.** `storefront-image-loading.test.ts` pinned
`fetchPriority: 'auto'`. Its two real invariants — exactly one image may claim
`high`, never a parked pane — are unchanged and now asserted explicitly; only
the incidental literal moved. A runtime check that `auto` never returns was
dropped as dead code: the return type is `'high' | 'low'`, so tsc rejects
reintroducing it, which is stronger than a test.

`tsc` clean, `lint` clean, `npm test` **963/963**, clean build 454/454 pages.

⚠️ **Verify on production after deploy** — localhost reports
`transferSize: 0` and cannot measure this. The recipe is in DECISIONS.

## 2026-08-13 (later 4) - Cart drawer quotes too; production verified

**Production verification of the price-drift batch.** All three rejection
directions confirmed live against `naplesestatejewelry.com` — stale
($6,904.34), overcharging ($6,723.59), and one-cent ($6,783.85) all returned
**409 `price_changed`** with no `orderId` and no `paypalOrderId`. Database
confirmed **0 rows** for the probe email and the order count unchanged at 20.
The matching-quote path was deliberately NOT run in production, since it
legitimately creates an order. The quote endpoint returned live figures
($6,399.85 unit / $6,783.84 total) and wrote nothing.

**Then a gap found by that verification: the cart drawer still read the stored
label.** Searching the checkout DOM for the stale figure returned a hit; it
traced to the always-mounted `CartDrawer`, parked off-screen at
`translateX(448px)` — invisible on checkout, but one click away via *Edit cart*
/ *Back to cart*.

Worth stating plainly: **the first pass made this worse, not neutral.** Before
it, checkout and the drawer both showed the same stale label — wrong but
consistent. After it, checkout was correct and the drawer contradicted it.

The drawer now quotes from the same endpoint, gated on `drawerOpen` (it is
always mounted, so an unconditional fetch would quote on every page load for
every visitor) and sending `local-pickup` — which, unlike Express above $5,000,
can never be refused for a quote whose shipping figure is discarded anyway. Its
quote is cart-tagged on the same principle as the checkout one.

Verified against a cart holding a stale `$6,462.72`: drawer and checkout both
render **$6,396.62**, and the stale figure is absent from the entire DOM
(`staleAppearsAnywhere: false`).

`tsc` clean, `lint` clean, `npm test` **962/962**, clean from-scratch
`npm run build` **454/454** pages with no warnings.

## 2026-08-13 (later 3) - Checkout price drift: the buyer is never charged an unshown total

Reported as a defect fixed on a sibling site adapted from this codebase.
**It applied here**, and was confirmed by measurement rather than inference.

**Step 1 — does it apply?** Yes. **56 of 87 available products (64%)** are
`spot-multiplier`, priced `melt x multiplier` from the live metal feed at order
time. Static-priced (`manual`) items cannot drift; the fix is global anyway.

**Step 2 — proof, not inference.** The same bracelet computed **$6,462.72** in
the morning and **$6,393.39** hours later in this same session — $69.33 apart,
same code, same product. The cart stores the label captured at add-to-cart
(unbounded staleness), behind an ISR page (300s) and a spot fetch (300s).

**Step 3a — `POST /api/checkout/quote`.** Read-only; calls the same
`buildOrderDraft()` and persists nothing — no order, no PayPal order, no
inventory hold, no discount redemption. The checkout re-quotes on any change to
cart, shipping method, taxing state, or discount code and renders those figures.
Verified live: a cart holding a stale `$6,462.72` label rendered **$6,393.39**
for both the line item and the subtotal.

**Step 3b — the `price_changed` guard.** The client sends `quotedTotal` (derived
from the same `computeOrderTotals()` the summary renders, so the two cannot
disagree); the route compares in whole cents and returns **409 `price_changed`**
with the new figures before creating anything. The client updates the summary,
shows old -> new, and **clears the confirmation checkbox** so the buyer must
actively re-agree.

**The invariant:** the server always charges its own price; `quotedTotal` only
decides whether to stop and ask. A forged quote earns a pointless prompt and can
never lower the price. See DECISIONS for why creeping toward charging the
client's figure would require signed quotes.

**Verification bar — against a running server, with database checks:**

| Check | Result |
| --- | --- |
| stale quote | 409 `price_changed`, **orders 20 -> 20** |
| overcharging quote (other direction) | 409, orders unchanged |
| one-cent difference | 409, orders unchanged |
| **matching quote** | **200, order created** — the guard is not a brick wall |
| absent `quotedTotal` | 200 — older clients still complete |
| quote endpoint | wrote nothing |

10 unit tests on the comparison helper, **verified by mutation**: disabling the
guard fails 6 of 10 (the 4 that survive are exactly those expecting `false`).
Plus 3 tests pinning the "you have not been charged" copy in both locales.

⚠️ **A residual race is documented and accepted.** The first verification run
genuinely failed check 4: the spot fetch is stale-while-revalidate, so the quote
landed as the 300s window expired and served $6,850.64 while the order served
$6,776.99. The guard caught it — the correct outcome — and the second run passed
all 14. Closing it entirely means pinning a spot snapshot across both requests,
i.e. signed quotes.

Also fixed while here: the quote is now **tagged with the cart state it was
computed for** and ignored once that tag goes stale, so a quote can never render
against a cart the buyer has already changed. (Found via a lint rule on
`setState` in an effect, which pointed at the real bug behind it.)

`tsc` clean, `lint` clean, `npm test` **962/962** (was 949).

## 2026-08-13 (later 2) - Refund ledger reworked: one meaning for `amount`

`supabase/paypal-refund-ledger-2026-08-13.sql` — **applied**. Code change is
undeployed.

`paypal_refunds.amount` carried two meanings depending on the caller
(CAPTURE.REFUNDED wrote the *increment*; the admin route and REFUND.PENDING
wrote the refund's *own amount*). They agree on a capture's first refund and
diverge on every partial after, which is how a real $0.50 refund got logged as
$0.56 with the ledger summing $1.12 against a correct $1.06 order.

**Three decisions:**

1. `amount` = **this refund's own amount**, read from `resource.amount.value`
   rather than derived. The old `cumulative - alreadyRefunded` only equals the
   own amount when every earlier refund was already recorded — and PayPal does
   not guarantee webhook order. The correct figure was in the payload all along.
2. `orders.refund_amount` is **SET from `total_refunded_amount`**, clamped
   monotonically, instead of accumulating increments. Cumulative is
   authoritative and self-correcting.
3. An applied ledger row's `amount` is **immutable** — the upsert used to
   rewrite it before the `applied_at` guard ran.

**The incidental find that made it clean:** `resource.id` on a refund event IS
the PayPal refund id, the same id the admin route stores. Keying the ledger by
it makes redelivery idempotent by construction and completes an admin `PENDING`
row in place — removing the synthetic `event:<id>` key and the ±$0.01
amount-matching that was the actual mis-attachment mechanism. That workaround
existed only because the code did not know it had the refund id, which is the
same misreading behind the original refund bug.

`p_cumulative_refunded` is a new trailing parameter **with a DEFAULT**, so the
admin refund route and the PENDING/FAILED handler resolve unchanged on eight
arguments and keep accumulating — correct for them, as they act synchronously
against an accurate total.

Verified against the real Postgres function, 20 checks: in-order partials,
**out-of-order delivery** (a later event setting the full cumulative, then an
earlier one arriving late without walking the total backwards), hostile
redelivery with different figures, the 8-argument admin path, and the
over-refund clamp. The ledger now sums to $1.06.

`tsc` clean, `lint` clean, `npm test` **949/949** (was 946) — three new cases
pinning that `total_refunded_amount` is cumulative and that the derived
own-amount is wrong under out-of-order delivery.

## 2026-08-13 (deployed) - Production verification, and a grant bug it caught

Batch deployed; build Published. Verified in production through the owner's
authenticated Chrome session — the first time the admin surface has ever been
exercised signed in.

### 🔴 Bug caught in production: admin could read but not write

`Admin -> Discount Codes` loaded, listed, and drew its empty state perfectly,
while every create/edit/delete failed with **`permission denied for table
discount_codes`**.

`discount-codes-2026-08.sql` granted only `SELECT` to `authenticated`. Postgres
checks table-level GRANTS *before* RLS, and the admin API routes run on
`requireAdmin()`'s **request-scoped** client — the `authenticated` role, not the
service role. So reads passed and writes were refused before the admin-only RLS
policy was ever reached.

`buyers-2026-07.sql:35` documents this exact trap and was not followed.

Fixed by `supabase/discount-codes-grant-fix-2026-08-13.sql` (one grant, no
redeploy needed); the canonical migration is corrected too. Access is NOT
widened — the admin-only policy still governs, and `anon` remains fully locked
out (verified live: `SELECT` and `INSERT` both `42501`).

### Verified working in production, post-fix

| Surface | Result |
| --- | --- |
| Admin nav | **Discount Codes** present, correctly active |
| Type toggle | switching to *Dollar amount off* relabels to `AMOUNT IN DOLLARS` + `$` prefix |
| Required validation | empty percentage correctly blocks submit |
| Create (form) | green *"Created ZZFORMTEST."*, row persisted |
| Deactivate | green *"ZZVERIFY7K is now inactive."*, status + button flip |
| Delete | 200, rows removed |
| Table render | code, note, discount, minimum, used `0/1`, expires, status, actions |
| Button typography | correct size/weight — the 2026-08-12 font fix confirmed live |
| Checkout validation API | `20% off` -> `$1,103.62` on a $5,518.10 piece |
| Checkout UI | chip + `REMOVE`, discount line, correct total `$4,513.48` |

**The pre-discount shipping-tier rule is confirmed in production:** a $5,518.10
order discounted to $4,414.48 still drew the **$99.00 Registered Mail tier** and
still had Overnight blocked as over $5,000 — both keyed to the pre-discount
subtotal, which is the insurance rule this was designed around.

All test codes deleted (0 remain) and the owner's pre-existing cart was backed up
and restored.

⚠️ **Method note, the third of its kind this session.** Two intermediate
"failures" were the verification tooling, not the app: a form submit that
appeared to do nothing (synthetic input not registering in React state) was
nearly reported as a broken form, when the form works correctly. Combined with
the swallowed `permission denied` and the foreign-capture refund, the pattern is
consistent — **when a check fails, rule out the checker before reporting the
subject.**

## 2026-08-13 (later) - Pre-deploy PayPal audit: the four "refunded" orders explained

Read-only audit before deploying, prompted by four orders sitting at
`payment_status = 'refunded'` with `refund_amount = null` and zero
`paypal_refunds` rows. Every one is a pre-go-live test artifact; **no customer
money is involved and nothing was owed.**

| Order | Amount | Environment | PayPal says |
| --- | --- | --- | --- |
| `NEJ-20260703-XBFR0` | $5,646.90 | **SANDBOX** | capture + order both 404 on live |
| `NEJ-20260709-6EZ4X` | $37.10 | **SANDBOX** | capture + order both 404 on live |
| `NEJ-20260705-SPWIC` | $1.06 | LIVE | `COMPLETED`, never refunded |
| `NEJ-20260709-DLNY0` | $1.06 | LIVE | `COMPLETED`, never refunded |

The two sandbox rows are fictional money in the live orders table — they skew
any revenue view. The two live rows are the reverse and more interesting: the
database claims a refund that PayPal never performed. $2.12 total, both on the
owner's own test addresses. **Owner is deleting all four manually.**

The dates explain it: PayPal went live 2026-07-09 after the credential-mismatch
blocker, so early-July orders straddle both environments.

**Also confirmed in the same pass — no real refund was ever lost.** The refund
bug fixed on 2026-08-12 had been live for the whole life of the webhook handler,
but no refund-type webhook has EVER been received on a real order, so there is
nothing to repair by hand.

**One errored webhook investigated and cleared:** `NEJ-20260812-P3YI5` ($114,
a real customer) has an errored `PAYMENT.CAPTURE.COMPLETED`. Harmless — the
receipt sent at 00:09:44 and it shipped at 02:58; the webhook fired at 00:09:47,
three seconds after the browser path had already finalized the order. The
webhook is a backstop that arrived late and found nothing to do.

⚠️ **A method note that cost a false alarm:** an earlier version of the audit
reported "no invoice" on all 13 paid orders. The `invoices` table returns
`permission denied` (42501) for that key and the script swallowed the error as
an empty result. **An absence check that cannot read its source reports the same
thing as a clean result** — the same lesson as the 2026-08-09 `Select-String`
incident. Run a positive control.

## 2026-08-13 - Staging folder rebuilt for deploy

`C:\Users\rcman\NEJ-repo-staging` rebuilt from the source of truth: **835 files
/ 19.0 MB**, 27 files updated (9 new, 18 modified) since the 2026-08-11 build.

Verified as an **exact mirror** — a two-way inventory diff between source and
staging (applying the same exclusions) returned 0 missing and 0 extra. Per-area
counts match: 504 `next-app/src`, 175 `next-app/public`, 27 `project-docs`, 73
`supabase`, 1 `.github`. Leak check clean across nine categories. Hidden paths
survived the copy (`.github/workflows/`, `.gitignore`, `.claude/`), which is the
failure mode that has bitten this project before.

The `/MIR` dry run reported **0 Extras**, so nothing in the destination was
deleted — worth checking on every rebuild, since `/MIR` is the one flag here
that can remove files.

⚠️ **Verifying a path containing `[locale]` needs `Test-Path -LiteralPath`.**
PowerShell treats `[...]` as a wildcard character class, so a plain `Test-Path`
reported `app/[locale]/admin/discount-codes/page.tsx` as MISSING while the file
was present and byte-correct. A false alarm that is easy to act on by mistake.

## 2026-08-12 - Discount codes verified against a real purchase; button font bug found

**The live end-to-end test passed.** A real $42.39 PayPal purchase (order
`NEJ-20260812-RXV9C`, capture `5DH54631BL586554F`) on a temporary $49.99 test
listing with a 20% code. 18 of 18 checks passed:

| | |
| --- | --- |
| subtotal | $49.99 (pre-discount) |
| discount | $10.00 (49.99 x 20% = 9.998, rounded) |
| tax | **$2.40 — 6% of the DISCOUNTED $39.99**, not of $49.99 |
| total | $42.39 |

Also confirmed: PayPal accepted the `discount` breakdown key (no 422), all three
`orders` snapshot columns stored, `times_used` incremented to exactly 1 inside
`capture_paypal_order`, one redemption row written with a lowercased email, the
product flipped to `sold` with quantity 0, and the spent code then refused with
`reason: "exhausted"`. **This closes the one thing that could not be tested
without a real capture — the atomic redemption.**

The PayPal breakdown was proven first by creating an order WITHOUT capturing it
(creating charges nothing), so the 422 risk was retired before any money moved.
A test-order row from that dry run was inspected and deleted.

### 🔴 Every PayPal refund silently failed to record — FIXED

The test refund exposed a production bug in a path that had never run live.
PayPal completed the $42.39 refund (fee $0.00, full amount returned), and the
database recorded **nothing**: order still `paid`, `refund_amount` null,
`paypal_refunds` empty, webhook row `status = 'error'`.

`relatedPayPalCaptureId` returned `resource.id` for all `PAYMENT.CAPTURE.*`
events. Correct for COMPLETED/DENIED/DECLINED/PENDING; **wrong for REFUNDED and
REVERSED**, whose resource is a Refund object — so the refund id
`9BE63976RW9553018` was passed as `p_capture_id` instead of the capture
`5DH54631BL586554F`, and `apply_paypal_refund` correctly refused the write. The
guard behaved properly; it was fed bad input.

The right capture id was in the payload the whole time under `links[rel="up"]`,
and `captureIdFromLinks` already parsed it — the early return just never let
execution reach it.

Fixed with `REFUND_SHAPED_CAPTURE_EVENTS`. Replaying the stored event through
the corrected logic moved the order `paid / null` → **`refunded / $42.39`**,
wrote the ledger row with the real capture id, and cleared the errored webhook.

⚠️ **The unit test had asserted the bug**, pinning a REFUNDED resource id to be
the capture id — which is why a green suite proved nothing here. Replaced with
two regression tests built from the REAL payload, plus coverage that
supplementary related ids outrank links. See DECISIONS, *"A PayPal
`PAYMENT.CAPTURE.REFUNDED` resource is a REFUND, not a capture"*.

### Partial refunds verified LIVE (2026-08-13)

Two real partial refunds on a $1.06 test purchase (order `NEJ-20260813-JIF1F`,
capture `90E8507987058531C`), run entirely from development — the refund objects
were read straight from PayPal's API with the local credentials, so production's
undeployed webhook fix was never needed.

| Stage | PayPal capture | Order |
| --- | --- | --- |
| after $0.50 refund | `PARTIALLY_REFUNDED` | `partially_refunded`, $0.50 of $1.06, order_status still `completed` |
| after $0.56 refund | `REFUNDED` | `refunded`, $1.06 of $1.06, order_status `refunded` |

**The cumulative assumption is now PROVEN, not inferred.** Re-fetching the FIRST
refund object after the second refund showed `amount = $0.50` but
`total_refunded_amount = $1.06`. Had it been per-refund, every partial after the
first would have under-applied. Also confirmed live: refund `status` is
`COMPLETED` (not `REFUNDED`), `resource.id` is the refund id, and
`links[rel="up"]` carries the capture — the three facts the fix reads.

Net cost $0.00 — both refunds returned in full with $0.00 PayPal fee.

**Two artifacts of the verification script, both worth recording:**

1. Its first run pulled candidate refund ids from `webhook_events`, which spans
   every order ever refunded, and dragged in the previous day's $42.39 refund
   from a different capture. `apply_paypal_refund` **correctly rejected it**
   ("capture 5DH54631BL586554F does not match order") — the guard working, not
   failing. Fixed by filtering candidates on their own `links[rel="up"]`.
2. Replaying from a fresh API fetch rather than the stored webhook payload left
   the $0.50 ledger row recorded as $0.56, because `apply_paypal_refund`
   rewrites `amount` in its upsert **before** the `applied_at` guard runs. The
   order stayed correct at $1.06; only the ledger row drifted. Unreachable via
   the real webhook path and deliberately not fixed — see DECISIONS.

### Partial refunds verified against the real Postgres function

The full refund above could not exercise the partial path — it takes the
`incrementalAmount = cumulative - alreadyRefunded` branch and attaches to a
`PENDING` row in `paypal_refunds`, neither of which a single full refund
touches. Tested separately against a synthetic $100 order, driving the **real
`apply_paypal_refund`** with payloads shaped from the genuine refund event.
18 checks, all passing:

| Step | Cumulative | Increment | Result |
| --- | --- | --- | --- |
| partial #1 | $30 | $30 | `partially_refunded`, order_status untouched |
| partial #2 | $75 | $45 | attached to the **PENDING ledger row**, not `event:…` |
| replay of #2 | $75 | $0 | skipped, no double-apply |
| final | $100 | $25 | flips to `refunded`, order_status too |
| over-refund | $150 | $50 | **clamps at $100**, stays `refunded` |

No PayPal call and no money — the only modelled element is the payload shape,
and PayPal's docs confirm the assumption the whole branch rests on:
`seller_payable_breakdown.total_refunded_amount` is **cumulative across all
partial refunds** for a capture, not per-refund.

Noted and deliberately not fixed: the over-refund case writes a ledger row for
the full increment while the order clamps, so the ledger would sum higher than
`orders.refund_amount`. PayPal cannot refund beyond the captured amount, so
that path is unreachable outside a synthetic test.

### 🔴 Codebase-wide finding: Tailwind font utilities are dead on `<button>`

The discount field's REMOVE link shipped at **16px/400** while its class read
`text-[0.68rem] font-bold`. Cause: `globals.css:144` sets
`button, input, select, textarea { font: inherit }` **outside any cascade
layer**, and un-layered rules beat `@layer utilities` regardless of specificity.

What makes it costly: `letter-spacing` and `text-decoration` are not in the
`font` shorthand, so `tracking-*` and `underline` DO apply. The button renders
half-styled and reads as intentional. Worse, the surviving `tracking-[0.14em]`
computed against the inherited 16px, so the link was wider and larger than its
own class specified.

Fixed in both discount components by moving font properties into `style`
(inline beats layers), matching `.checkout-recap-edit` exactly — measured
before **16px / 400 / 2.24px / neutral**, after **11.52px / 700 / 0.9216px /
#735c00**, byte-identical to the "Edit cart" link directly above it. Seven
buttons corrected across `DiscountCodeField.tsx` and `DiscountCodesManager.tsx`.

⚠️ **This is pre-existing and wide: ~205 button classNames across the codebase
carry font utilities that do nothing.** The textbook fix (wrap the reset in
`@layer base`) would restyle every one of them sitewide in a single change, so
it was deliberately NOT done here. See DECISIONS, *"Tailwind font-size and
font-weight utilities DO NOTHING on a `<button>`"*.

`tsc` clean, `lint` clean, `npm test` **944/944**.

## 2026-08-11 (later 9) - Discount codes: admin-managed percent or fixed-dollar codes

New feature, owner-requested. An admin creates a code on a new **Discount Codes**
tab; a shopper enters it at checkout and the discount comes off the merchandise
subtotal.

🔴 **REQUIRES A MANUAL SQL MIGRATION** — `supabase/discount-codes-2026-08.sql`
must run in Supabase **before** this code deploys. Until it runs, every code
lookup returns "not valid" (verified: the checkout field degrades gracefully and
nothing throws), and the admin page shows a plain "run the migration" message
instead of a raw Postgres error.

**Data model.** One table with `(discount_type, discount_value)` rather than
separate nullable percent/amount columns, so "both set" and "neither set" are
unrepresentable rather than something the UI has to prevent. A CHECK constraint
enforces 1-100 for `percent` and `> 0` for `fixed`. Optional per code:
`min_order_subtotal`, `expires_at`, `max_redemptions`. `orders` gains
`discount_code` / `discount_type` / `discount_value` snapshot columns beside the
existing `orders.discount`, which already held the dollar amount and was
hardcoded to `0` at `create-order/route.ts:249`.

**Reuse policy (owner decision, after researching how Shopify/Stripe do it).**
The hard control is `max_redemptions`, a global cap enforced by the database.
"Once per email" is also implemented but is documented in code as a SPEED BUMP,
not a guarantee: checkout allows guests, so the only identity available is the
email typed at checkout, and a second email defeats it. Requiring an account was
rejected — it only raises that to a second account, and costs conversions on a
guest checkout with $700-$10,000 order values.

**The redemption is atomic, and that is the whole design.** The naive
read-check-then-increment is a TOCTOU race that lets concurrent captures both
pass; documented cases have overshot an issued limit by 4x. Redemption is a
single conditional statement — `update … set times_used = times_used + 1 where
… and times_used < max_redemptions` — inside `capture_paypal_order`, in the
transaction that already row-locks products for the two-buyer race. Zero rows
affected IS the limit signal.

An exhausted code does **not** fail the capture. The money is already taken by
that point, so refusing would strand a paid order; the discount is honored and
the order gets an `internal_notes` line so the overage is visible.

**Order of operations, locked by tests:** shipping tier and the $5,000 Express
cutoff key off the **pre-discount** subtotal (they price insurance on the goods
in the box, which a discount does not change); the discount comes off
merchandise only; Florida tax is charged on the **discounted** merchandise plus
shipping. A fixed discount is clamped to the subtotal, so merchandise can reach
$0 but never goes negative — shipping and its tax keep the order chargeable and
the existing `total <= 0` rejection intact.

**Enforcement.** `buildOrderDraft` recomputes the discount from the code string
at order time via a `DiscountResolver`; the only thing crossing the wire is the
code. `/api/checkout/discount-code` exists solely so the shopper can see the
figure before paying and is rate-limited (20/hour/IP) because it is otherwise a
code-enumeration oracle. A test asserts the resolver's only input is the
server-computed subtotal.

**PayPal.** `buildPayPalOrderRequest` gained a `discount` breakdown key and now
derives `value` as `item_total + tax_total + shipping - discount`. The key is
**omitted** rather than sent as `"0.00"` when there is no discount, because it
feeds `payPalCreateRequestId` and an always-present key would invalidate the
idempotency key of every existing undiscounted order.

**Module structure.** `calculateDiscountAmount` lives in `checkout-pricing.ts`
beside `round2`; `discount-codes.ts` re-exports it. `checkout-pricing.ts` imports
the discount TYPES with `import type` only. That one-directional arrangement is
deliberate — a runtime import back would be a module cycle. Database access is
split into `discount-codes-server.ts` so the pure module stays importable by
`OrderSummary` without pulling anything extra into the browser bundle.

Files: `supabase/discount-codes-2026-08.sql`, `lib/discount-codes.ts`,
`lib/discount-codes-server.ts`, `api/admin/discount-codes/route.ts`,
`api/checkout/discount-code/route.ts`, `admin/discount-codes/page.tsx`,
`components/admin/DiscountCodesManager.tsx`,
`components/checkout/DiscountCodeField.tsx`, plus edits to
`checkout-pricing.ts`, `paypal.ts`, `create-order/route.ts`, `OrderSummary.tsx`,
`CheckoutClient.tsx`, `AdminHeader.tsx`, `checkout-error-messages.ts`.

`tsc` clean, `lint` clean, `npm test` **944/944** across 94 files (was 903/903),
clean from-scratch `npm run build` **453/453** static pages with no warnings.
Verified in the running app: the checkout field round-trips to the API and
renders the bilingual rejection; the admin page 307s to sign-in and the admin API
401s when unauthenticated.

## 2026-08-11 (later 8) - The two Rolexes are excluded from eBay, per item

Owner: the watches are not going on eBay — "just those two items… other watches
maybe in the future."

`EBAY_EXCLUDED_PRODUCT_IDS` (`ebay/guards.ts`) holds the two product ids.
`buildPreflightChecks` fails `eligibility` with **"This item is not listed on
eBay per owner decision"**, and `enqueueProducts` drops them alongside
write-blocked ids so no bulk run stages a write nobody wants.

**Per item, not per category — and that distinction is the whole point.**
Coin/Bullion are excluded by TYPE via `isEbayIneligibleProductType`, and folding
watches in beside them would have been the tidier-looking change. It would also
have silently blocked any watch added later, which is the opposite of what was
asked. A test asserts an unrelated watch stays eligible, so the refactor cannot
happen by accident.

The per-item message takes precedence over the category message, since it is the
more specific explanation of why this particular product will not sync.

**Production data cleaned:** both rows sat in `sync_state = 'error'` with
`error_count = 2` from the campaign's publish attempts. Left alone they would
have shown a red chip forever and — because `orderEnqueueCandidates` ranks
`error` ahead of `published` — eaten 2 of every 25 bulk slots. Reset to
`pending` ("Not listed"), `error_count` 0, `last_error` null, after a dry run
confirmed both had `ebay_listing_id: null` and nothing live on eBay to affect.
**Zero listings remain in `error`.**

⚠️ Until this deploys, `pending` sorts first in the enqueue order, so a bulk eBay
run before deployment would re-attempt and re-fail them. The campaign is
complete, so simply do not run one until this ships.

Note this also answers the standing `TODO(ebay-verify)` on `mapping.ts`'s `Watch`
entry ("add Department handling before syncing a watch") — **do not implement
it**; see DECISIONS, "Watches are not listed on eBay".

`tsc` clean, `lint` clean, `npm test` **903/903** (was 897).

## 2026-08-11 (later 7) - Shipping-tier campaign COMPLETE; crons fired on their own

### The campaign is done

**85 of 86 available eBay listings now carry the correct tier shipping.** The one
that does not is **#82**, which is write-blocked by design and can only be fixed
on eBay directly.

The `orderEnqueueCandidates` fix worked exactly as intended — each run cleared a
fresh batch instead of redoing the last one:

| Run | stale before → after | cleared |
| --- | --- | --- |
| 3 (first post-fix) | 61 → 36 | **25** |
| 4 | 36 → 13 | **23** |
| 5 | 13 → 1 | **12** |

Final: `published` **85**, `out_of_date` 1 (#82), `hidden_oos` 36 (sold, correct).

**Two tiers verified on the live public listings, not just in our data:**

| Item | eBay price | Band | eBay shipping |
| --- | --- | --- | --- |
| Bumble bee ring | $714.80 | $600–1,000 | **$35.00** |
| Motorcycle pendant | $663.58 | $600–1,000 | **$35.00** |
| 10K Miami Cuban chain | $10,098.83 | $5,000–15,000 | **$99.00 "Signed"** |

The "Signed" wording on the $99 one is the Registered Mail treatment that band
requires — `MARKETPLACE_SHIPPING_TIERS`' `travelsRegistered` branch showing up
in the real listing.

### Correction: the 25604 failures were TRANSIENT, not item-specific

Earlier notes said eBay errorId 25604 ("Availability not found") pointed at two
specific inventory items. That was wrong. The failing pair **rotated every run** —
26/31, then 29/23 — and each previously-failed item succeeded on its next
attempt. It is an intermittent eBay-side condition at roughly 2 per 25, and a
retry clears it. By the end of the campaign none remained.

### The two Rolexes are a different, known problem

`#83` and `#84` both fail deterministically with:

> "A user error has occurred. The item specific **Department** is missing."

Both have `ebay_listing_id: null` — they were **never published**, so they were
never part of the shipping campaign at all. `mapping.ts` already predicted this
at the `Watch` entry: *"31387 also REQUIRES a 'Department' aspect
(Men's/Women's/Unisex) we don't currently map … Add Department handling before
syncing a watch. TODO(ebay-verify)."* That comment's claim that "no Watch-type
item exists in the catalog yet" is now stale — two do.

### 🟢 The GitHub crons fired automatically for the first time

The last unproven link in the automation arc closed on its own:

| | Scheduled | Actual | Result |
| --- | --- | --- | --- |
| Etsy | 11:15 UTC | **11:54** | 11 pushed, 79 unchanged, **0 failed** |
| eBay | 11:45 UTC | **12:27** | 1 pushed, 86 unchanged, 1 blocked, **0 failed** |

39 and 42 minutes late, which is ordinary GitHub Actions best-effort scheduling
(documented in the workflow header). Both `[ok]`/`[warning]` with zero failures —
the eBay `warning` is only #82's deliberate block. **Scheduled marketplace price
automation now works end to end without anyone touching it.**

## 2026-08-11 (later 6) - Shipping-tier campaign started; bulk enqueue now advances

### The campaign ran, and the tier mechanism is proven

Followed the documented sequence: one controlled item first, verified on eBay,
then batches. **21 listings now carry the correct tier shipping.** Two
independent confirmations on the live public listings:

| Item | eBay price | eBay shipping |
| --- | --- | --- |
| Inv #29, bumble bee ring | $714.80 | **$35.00** |
| Motorcycle pendant charm | $663.58 | **$35.00** |

Both land in the $600–1,000 band, whose tier is $35 — matching
`STANDARD_SHIPPING_TIERS` and policy `252701347026`. **This closes the "one
controlled listing update remains open" item that had been open since
2026-08-01**, for the single-item path AND the bulk path.

The write-block held: the run reported "1 write-blocked item skipped" (#82).

### The documented plan could not have finished — fixed

`TASKS.md` said to "run Sync all to eBay once per batch". That cannot work.
`enqueueProducts` took the first 25 of whatever it was passed, with no notion of
which listings still needed the write:

```js
const allowed = notBlocked.filter((id) => available.has(id));
const batch = allowed.slice(0, EBAY_BULK_ENQUEUE_LIMIT);
```

Running it twice with the same "select all" therefore re-queued the same items —
measured: batch 2 re-pushed **21 of the same 23** and advanced nothing.
`enqueueAllEligible` shared the flaw (it filters by preflight, then calls the
same slice).

Fixed by ORDERING rather than filtering: `orderEnqueueCandidates` sorts
stale-first (0), then `error` (1), then `published` (2), and `enqueueProducts`
slices the cap off that. Ordering matters — filtering out current rows would
break the other use of this path, where an admin selects a few live items and
deliberately force-re-pushes them; sorting keeps that working because nothing
stale outranks them. `Array.prototype.sort` is stable, so caller order survives
within each group. `error` sits mid-priority so two permanently-failing items
cannot camp at the head of every run and burn two of the 25 slots forever.

10 tests, including the exact regression (a backlog that must advance across
repeated runs) and the force-re-push case. `tsc` clean, `lint` clean,
**897/897**.

### Two failures, eBay-side

`vintage-tiffany-and-co-...-26` and `vintage-14k-yellow-gold-patriotic-eagle-pendant-31`
both returned eBay **errorId 25604**, "Input error. Seller Inventory Service can
not publish the data. Availability not found." Their rows are indistinguishable
from the successes in our data — `available`, quantity 1, valid offer id,
`last_pushed_qty: 1` — so this is a condition on those two inventory items on
eBay's side, not our payload. Both are flagged `error` with 2 of 3 retries used;
their listings are untouched and still live.

### State at hand-off

61 listings still `out_of_date` + available (60 writable, #82 blocked), 2 in
`error`, 23 `published`. After this deploy the remaining 60 finish in three runs
of the bulk sync, which will now actually advance.

## 2026-08-11 (later 5) - In-app-browser stutter fixed sitewide

Owner: Instagram's in-app browser hides/shows its toolbar on scroll, the viewport
height changes, anything keyed to it relayouts, and the site stutters.

Surveyed every viewport-height dependency in the app — CSS units and JS resize
listeners — and fixed both halves. Either alone would have left the stutter:
stable units do not stop JavaScript churning, and a guarded listener does not
stop CSS resizing.

**CSS — `dvh`/`vh` → `svh`** (`svh` is measured against fully-expanded chrome and
does not move when the toolbar does):

| Surface | Was |
| --- | --- |
| `.shop-filter-sidebar` (`/shop`) | `calc(100dvh - 7.5rem)` — **the worst one**: a sticky, scrollable panel resizing on every toolbar transition |
| `.checkout-page` | `100vh` with no `svh` fallback |
| account panel + modal, account security panel | `82vh`, `min(96vh, calc(100vh - 1rem))` |
| `error.tsx`, `not-found.tsx`, `ContactForm` | `70vh`, `60vh`, `min(88vh, 48rem)` |

`.site-loading-screen` already had the correct `vh`-then-`svh` fallback and was
left alone. Nine admin modals on `max-h-[calc(100dvh-2rem)]` were moved to `svh`
too — the distinction that matters is scrolling, not admin-vs-customer.

**Two `h-dvh` usages deliberately kept:** `AdminShell`'s root shell and its
fullscreen overlay. Both are `overflow-hidden` with internal scrolling, so the
page never scrolls, the toolbar never auto-hides, and `dvh` fills the visible
area exactly where `svh` would leave dead space at the bottom.

Worth noting the codebase had already reached this conclusion once: the
product-editor modal uses `h-svh` with a comment explaining that "dvh grows as
soon as the toolbar auto-hides", which is the same reasoning arrived at
independently here. This change generalises it rather than introducing it.

**JS — new `lib/viewport-resize.ts`** (10 tests). `onLayoutAffectingResize` fires
only on a width change or a height change beyond `VIEWPORT_CHROME_TOLERANCE_PX`
(160px). Replaced all three bare `resize` listeners:

- `HomeHeroStack` — dropped its cached travel and forced a synchronous
  `offsetHeight` reflow on every toolbar transition, i.e. per scroll frame in an
  in-app browser. Its geometry is entirely `svh`/`rem`-derived, so toolbar
  movement could never legitimately change it.
- `ShopProductGrid` — column count is a pure function of `innerWidth`.
- `AdminShell` action menu — scroll already closes it; the resize was a second,
  redundant close on every scroll.

**One design detail worth keeping:** the guard anchors to the last size it ACTED
on, not the last size it saw. Comparing against the last event absorbs toolbar
oscillation but makes a slow drag-resize invisible — a hundred 10px steps are
each under tolerance, so the baseline creeps and the 300px total never fires.
Caught while writing it; both behaviours are pinned by tests.

Verified in the browser: `.shop-filter-sidebar` now computes to exactly
`innerHeight - 7.5rem` (1158px at 1278px tall) from the shipped rule
`calc(-7.5rem + 100svh)`; zero `dvh` rules apply on customer pages; hero frame
still exactly `innerHeight - header` (744 = 800 − 56) with travel 1920.

`tsc` clean, `lint` clean, `npm test` **887/887** (was 877), clean build 449/449.

## 2026-08-11 (later 4) - Marketplace flags split: content freshness vs price health

Owner asked for the out-of-date flag to be driven by price-push failures. Raised
that the two are structurally unrelated — `computeContentHash` covers title,
description, aspects, condition, category, quantity, images and the three
policies, while the price push sends only `sku`, quantity and `offers[].price`
and never writes `content_hash`. A successful push cannot clear `out_of_date`.

Concretely: 84 available eBay listings were flagged because the tier shipping
policies entered the hash, and that same night's push succeeded on 56 of them
with **zero** failures. The proposed rule would have shown all 84 as healthy
while they still charged the old shipping on live listings. Owner chose the split
instead.

**What shipped:**

- New `lib/marketplace-price-chip.ts` (client-safe, pure, 13 tests):
  `resolvePriceChipState` → `none | failing | stalled`, and `resolvePriceChip`
  returning label/tooltip/tones or **null**. It renders nothing on the happy
  path — a permanent green chip across 131 rows costs attention without paying
  it back, so the chip's presence is itself the signal. The tooltip names the
  attempt budget and includes `last_error`.
- `MAX_PRICE_PUSH_ATTEMPTS` moved there and is re-exported by `ebay/sync.ts` and
  `etsy/sync.ts`, which are `server-only`. Both previously declared their own
  `= 3`; the chip's "stalled" boundary must equal the boundary the planners skip
  on, and a test pins that.
- `AdminShell` renders `<MarketplacePriceChip>` in both marketplace cells. The
  local listing-map type widened from `{ sync_state }` to include the price
  counters — no API change, the routes already `select('*')`.
- **"Out of date" → "Content stale"** in the table and both product-drawer
  panels; the Check-Status dialog's Etsy entry aligned to eBay's existing "Live,
  updates needed". The Instagram/Facebook `out_of_date` labels are untouched —
  different concept.

⚠️ **The new chip is invisible right now, correctly:** zero listings have
`error_count > 0` on either marketplace, because every push this week succeeded.
It will appear the first time one genuinely fails, which is the point.

`tsc` clean, `lint` clean, `npm test` **877/877** (was 864), clean build
**449/449**. Output spot check: "Price failed"/"Price stalled" in 23 files,
"Content stale" in 9.

## 2026-08-11 (later 3) - eBay sold-hidden repair executed

The 38 sold listings stuck in `out_of_date` since the 2026-08-04 fix are
repaired. It was never blocked by a deploy — `resolveFreshnessScanAction` had
been live for a week; the scan simply had not run, because it only fires when
`/api/admin/ebay/eligibility-summary` is loaded and nobody had loaded it.

| | Before | After |
| --- | --- | --- |
| `hidden_oos` + sold | 0 | **36** |
| `out_of_date` + sold | 38 | **2** |
| `out_of_date` + available | 84 | 84 |
| `published` + available | 2 | 2 |

**How it was triggered, and why that route:** Admin → Products → Actions →
*Publish all ready to eBay*, then Cancel. `EbayBulkPublishModal` fetches the
eligibility summary from a mount `useEffect`, so opening it runs the scan
server-side while publishing stays behind an explicit start button — which
reported "0 listings in the Ready to publish state" and was disabled anyway. The
bulk-SYNC modal would have reached the same endpoint but stages writes, so the
publish modal is the safer handle for a pure freshness scan.

**Confirmed no side effects:** zero `ebay_sync_log` entries in the 15 minutes
after, and zero listings with `error_count > 0`. The repair is a local
`sync_state` correction and touched nothing on eBay.

The 2 rows left as `out_of_date` + sold are correct — they lack
`last_pushed_qty === 0`, the marker `hideListingQuantityZero()` writes and the
scan never touches, which is what distinguishes a mis-flagged row from a
just-sold row whose auto-hide has not run yet.

Also confirmed while checking deploy state: Netlify's published deploy is
`main@a80e0f8`, and a newer `main@78af2ed` ("stage") shows **Canceled** — so
`main` can sit ahead of production. Check for Published, do not assume.

## 2026-08-11 (later 2) - Announcement bar becomes the free-evaluation promo

Owner: advertise the free-evaluation promotion, this month only, and link it to
the free-evaluation page.

The strip is now an `<a>` to `/free-evaluation` (`/es/free-evaluation` in
Spanish) reading **"Free evaluations · This month only →"** /
**"Evaluaciones gratuitas · Solo este mes →"**. Two owner revisions during the
change: a third fragment ("We come to you") was drafted and removed, then
"Free jewelry evaluation" was shortened to "Free evaluations" — the service
covers coins, silver, watches and full estates, not only jewelry, so the shorter
wording is also the more accurate one.

Two deliberate choices:

- **The month is not named.** "This month only" cannot go stale; "August" is
  wrong on 1 September. Computing it was worse still — the homepage is
  statically generated, so a rendered month name would freeze at the last
  deploy.
- **The trailing arrow sits outside the mapped list.** The old strip hid its
  third item below 780px; an arrow attached to a hidden item would have removed
  the only tappability cue on phones, which is where the bar is most likely to
  be tapped.

The 780px third-item reveal is gone with the copy — two fragments fit at every
width, so there is nothing left to hide. The now-dead
`.home-announcement-item-third` rules were removed rather than left behind, with
a comment recording how to reinstate them.

Measured per the standing rule (re-measure both locales at 320px on any copy
change), on the final wording: English **183.4px of 304px available — 120.6px of
slack**; Spanish **203.9px — 100.1px of slack**. One line, no overflow, arrow
visible, bar still pinned in the hero frame at 56px. Link targets verified:
`/free-evaluation` and `/es/free-evaluation` both HTTP 200.
`text-decoration: none`, plus hover/`focus-visible` states and a reduced-motion
opt-out for the arrow nudge. `tsc` clean, `lint` clean, `npm test` 864/864.

One false alarm worth recording: a React "unique key prop" warning naming
`HomeHeroStack` appeared in the console. It was **stale** — the Browser pane's
console buffer is cumulative and survives both `console.clear()` and a reload, so
it kept replaying a warning from an intermediate edit. A brand-new tab with an
empty buffer loading `/es` produced only the DevTools notice and
`[HMR] connected`. If that warning is ever seen again, check it in a fresh tab
before chasing it.

## 2026-08-11 (later) - Announcement bar pins with the hero text

Owner: *"make it so this banner doesn't scroll away until the hero txt does."*

The strip used to sit above `HomeHeroStack` in page flow, so it scrolled off
within the first ~35px while the hero stayed pinned for a 240svh runway. It is
now passed to `HomeHeroStack` as a `banner` prop and rendered as the first child
of `.home-hero-stack-frame` — the sticky element that pins the hero. The panes
and the overlay moved into a new `.home-hero-stack-viewport` box that takes the
remaining height.

**Why inside the frame instead of a second sticky element:** the frame is the
pinned thing, so the bar and the hero text now share ONE release point by
construction. A separately-stuck bar would need its own release offset kept in
sync with the hero's forever.

**What was deliberately not changed:** the frame's height stays
`100svh - header`. Both the scroll progress and the touch snap step are computed
as `runway.offsetHeight - frame.offsetHeight`, so leaving the frame's height
alone leaves the crossing choreography and the one-slideshow-per-flick snap
untouched. The panes absorb the bar's height instead, which is safe because they
are `inset: 0` against the new viewport box and their transforms are percentages
of pane height — a shorter pane scales proportionally.

Measured (desktop 1286px and mobile 375px, both locales): bar top pins at exactly
the header height (72 / 56) through 0, 25, 50 and 90% of the runway, then bar,
frame and overlay release together — **`barTop === frameTop` at every sample**.
Frame height matched `innerHeight - header` exactly at both widths (1206, 756),
confirming the runway maths is undisturbed. Bar + viewport summed to the frame
minus its 1px border. No horizontal overflow; the third item still appears only
from 780px.

⚠️ **Not verified here, needs a real browser:** the slideshow crossing itself.
The dev Browser pane reports `document.hidden: true`, so `requestAnimationFrame`
and scroll events never fire and the pane transforms stay at their resting
values. That is the environment, not a regression — the sticky geometry above is
pure CSS layout and measures correctly, and the 864-test suite (including the
hero easing and snap suites) passes. Scroll the real homepage once and confirm
the three slideshows still hand over.

A JSX gotcha worth remembering: the CSS lives in a `<style>{\`...\`}</style>`
template literal, so **backticks inside CSS comments terminate it**. Writing
`` `travel` `` in a comment produced 28 parse errors. The file's existing
comments avoid backticks for exactly this reason.

## 2026-08-11 - Scheduled jobs cut over to GitHub Actions and RAN

Deployed, secrets added, workflow dispatched manually twice. **The automation
executed for the first time in this project's history.**

Run #1 (`instagram-drip` alone, chosen because it was a provable no-op — the
due-row query was verified as returning `[]` first, so a wrong secret would fail
harmlessly instead of writing to a live marketplace): HTTP 200, and the
first-ever `scheduled_drip` row appeared at 02:28:33 UTC.

Run #2 (`all`): four of five jobs green.

| Log | Row written |
| --- | --- |
| `etsy_sync_log` / `scheduled_price_push` | **FIRST EVER** — "42 pushed, 32 unchanged, 0 blocked, 0 failed, 16 deferred" |
| `instagram_sync_log` / `scheduled_drip` | ok |
| `facebook_sync_log` / `scheduled_drip` | ok |
| `instagram_sync_log` / `token_refresh` | ok — "no action needed (not_due)" |
| `ebay_sync_log` / `scheduled_price_push` | none — job failed 401 |

42 real Etsy price updates with **zero failures**; `warning` reflects only the
16 listings deferred by the 22-second budget. The `token_refresh` row exists
solely because of the skip-logging added on 2026-08-10 — under the old code this
successful run would have left no trace, which is precisely the ambiguity that
hid the dead schedules for weeks.

Run #3 (`ebay-price-push`, after the secret was rotated): **green, 33s.**
`ebay_sync_log` recorded its **first-ever** `scheduled_price_push`:
*"50 pushed, 67 unchanged, 1 blocked, 0 failed, 6 deferred."*

That row is the most meaningful result of the whole arc. Before the 2026-08-08
eligibility/backoff/detail fixes, an eBay price push produced **139 errors in a
single run**. This one: 50 real price updates, **0 failures**, and zero listings
left with `error_count > 0`. The single "blocked" is inventory #82, held back by
`EBAY_WRITE_BLOCKED_PRODUCT_IDS` exactly as designed. The 2026-08-08 fixes are
now proven in production by a scheduled run rather than inferred.

**The eBay failure, and why it could not be fixed by copying:**
`ebay-price-push` returned `HTTP 401
{"error":{"code":"unauthorized","message":"Invalid cron secret."}}`. The
distinction matters — "Invalid" means the GitHub secret exists but its value
differs from Netlify's, whereas a missing secret would have failed earlier with
the workflow's own named error.

Diagnosis without exposing any value: Netlify's masked display showed production
ending `4e67`, while `.env.local` ended `3bb6`. Different — and that is exactly
why eBay failed while Etsy, Instagram and Facebook, whose local values *did*
match, all succeeded.

It could not be repaired by copying. Netlify marks `EBAY_CRON_SECRET` **secret in
four of its five deploy contexts**, which is write-only: those rows carry lock
icons instead of the reveal/copy pair, and Options offers only Edit and Delete.
The production value is unreadable by anyone. The fix was rotation — a new value
set in Netlify, a redeploy (env changes do not reach the running site until one),
the same value into the GitHub secret, then rerun.

**Consequence worth recording:** `.env.local` was stale for exactly one of four
cron secrets. The standing DECISIONS rule (Netlify is authoritative; check, do
not assume) is now backed by evidence rather than caution. A future rotation must
touch **three** places: Netlify + redeploy, the GitHub secret, and `.env.local`.

The staged repo copy that shipped this was verified byte-for-byte first: 818
files, SHA-256 identical across the board, no `.git`, no `.env`, and the hidden
`.github/` directory confirmed present in the repo working tree.

## 2026-08-10 - Netlify scheduled functions have NEVER run; price-push health surfaced

### The finding

**Not one of the five Netlify scheduled functions has ever executed.** This is a
platform-level fault, not an Etsy/eBay bug — it is why the daily price pushes
have never produced a `scheduled_price_push` row despite being correctly coded,
correctly scheduled, and enabled on both providers.

Evidence, from a read-only production query plus the Netlify dashboard:

| Check | Result |
| --- | --- |
| `scheduled_price_push` rows, Etsy | **0** (of 1,538 log rows) |
| `scheduled_price_push` rows, eBay | **0** (of 56,480 log rows) |
| `scheduled_drip` rows, Instagram / Facebook | **0 each**, both connected |
| Netlify function log, `ebay-price-push`, last 24h | "No results found" |
| Netlify function log, `instagram-drip`, last 24h | "No results found" (expects ~14) |

`runScheduledPricePush` writes a log row on **every** path including "not
connected" and "disabled", and `runScheduledDrip` writes one whenever the
channel is connected — so silence across three independent code paths and two
providers cannot be a logging gap. An erroring function would still appear in
Netlify's own log; the log is empty, so they are never invoked.

Ruled out at the dashboard: all six functions are deployed ("6 functions
deployed" on the published `main@7576826`), all five carry the **Scheduled**
badge with a plausible *Next execution*, all four `*_CRON_SECRET` variables
exist and are scoped to Functions, and the team has 614 credits remaining.
Instagram drip's previous fire time (7 PM EDT) had passed 24 minutes before the
check with nothing logged.

**Run now was tried, twice, and also produced nothing.**

1. `instagram-token-refresh` — inconclusive, and instructively so. The stored
   token expires 2026-09-30 with `INSTAGRAM_REFRESH_WINDOW_MS` at 7 days, so
   `decideTokenRefresh` correctly returned `not_due`. That branch returned
   without logging, so "ran and correctly skipped" and "never ran" were
   indistinguishable. Bad probe; fixed below.
2. `instagram-drip` — **decisive.** `runScheduledDrip` writes a `scheduled_drip`
   row unconditionally whenever the channel is connected, and Instagram is
   connected. The due-row query was replicated server-side first and returned
   `[]` (the one `review` row has null `queued_at` *and* null `scheduled_for`,
   so it is excluded twice) — meaning the publish loop could not execute and the
   run was a guaranteed no-op that still had to log. It logged nothing. Netlify's
   own function log stayed empty too.

So manual invocation fails the same way the schedule does. The Next.js Server
Handler is also a function on this site and works fine (the site serves), so the
fault is specific to **scheduled** functions. Owner action: this is now a Netlify
support ticket with the evidence above; nothing in this repo can fix it.

A third click, with the browser network panel open, showed the click is not the
problem: `POST app.netlify.com/.../functions/instagram-drip/invoke` returns
**HTTP 202 Accepted** with the success toast, and 45 seconds later there is
still no row and no log line. Netlify accepts the invocation and never runs it.

### Research: supported, not deprecated, and a known platform bug

- **Not a plan gate.** Netlify's docs: scheduled functions are "available on all
  pricing plans."
- **Not deprecated.** Async Workloads is an additional product, not a
  replacement.
- **Known recurring fault.** The exact signature — Scheduled badge, correct
  next-execution countdown, never fires, no errors, no logs — is reported on
  Netlify's forums from April 2023 through July 2026, including a platform-wide
  incident on **2026-04-12** that their support fixed within ~24–48h without
  publishing a cause. In every one of those threads manual Run now still worked,
  which makes this site's failure a strictly worse case.

### Fix: the trigger moved to GitHub Actions

`.github/workflows/scheduled-jobs.yml` (new) runs all five jobs — Etsy price
push, eBay price push, Instagram drip, Facebook drip, Instagram token refresh —
on the same cron expressions, POSTing the same routes with the same
`x-cron-secret` header. **No application code changed**, because the routes were
built trigger-agnostic; `etsy/price-push/route.ts` names "any external cron
hitting this route with the secret header" as a supported trigger.

Verified first that the approach is possible at all: `curl.exe -i -X POST
https://naplesestatejewelry.com/api/admin/etsy/price-push` returns **401
`{"error":"Unauthorized."}`** — the exact body from that route — so the routes
are reachable from outside Netlify and only the secret is missing. (The first
attempt failed because PowerShell aliases `curl` to `Invoke-WebRequest`; the
real binary is `curl.exe`.)

Checked in the GitHub UI: Actions is enabled ("Allow all actions and reusable
workflows"), the default branch is `main` — the only branch GitHub runs
schedules on, and the same branch Netlify publishes — and the repo has **no
secrets at all** yet. The four `*_CRON_SECRET` values must be added by the owner
before anything runs; each job fails with a named error until then, by design.
The workflow also exposes a `workflow_dispatch` job picker, restoring the manual
per-job trigger that Netlify's Run now no longer provides.

The Netlify `.mts` functions are deliberately left in place so the change is
reversible; if Netlify fixes the fault, delete one side or the other. Overlap is
harmless but untidy — see the header comment in the workflow.

Incidental confirmations while in the dashboard: `ORDER_NOTIFY_EMAIL` is **not**
set on Netlify (the TASKS item asking the owner to delete it is already
satisfied), and `FACEBOOK_APP_ID` / `GOLD_API_KEY` exist locally but not there.

### The two code defects it exposed

**1. The last-run card could not see a scheduled run even when one existed.**
Both status routes fetched 25 log rows and `.find()`-ed the scheduled push
inside that page. One manual "Push prices now" writes ~130 `price_push` rows on
Etsy and ~300 on eBay, so a scheduled run fell out of the window within minutes
and the card reverted to "no run recorded" — identical to a dead cron. Replaced
with `getLastScheduledPricePush()` in both stores: an indexed
`action=scheduled_price_push`, newest-first, `limit(1).maybeSingle()` query.
Verified against production with the app's own client (supabase-js 2.108.1):
zero rows returns `{data: null, error: null}`, a populated action returns the row.

**2. "Never ran" rendered as a green check.** With the secret configured and the
toggle on, the card showed `check_circle` and *"Ready for Daily at 11:45 UTC. No
completed run has been recorded yet."* — reassuring copy for precisely the state
the shop had been in for weeks. New `src/lib/marketplace-price-push-health.ts`
resolves `not_configured | disabled | never_run | overdue | ok` from the
schedule's UTC fire time and the last run, with a 60-minute grace so a merely
late push is not flagged. `never_run` and `overdue` now render red and point at
the Netlify function log. One shared presenter (`describePricePushHealth`)
drives both panels, which were byte-identical ternaries in two files.

A test caught a real cosmetic bug in the presenter: the stored message already
ends with a period, so the card would have read `0 deferred..`.

**3. Three silent-skip paths now log.** The same "absence is invisible" flaw
that made the token-refresh probe useless existed in three places, all of which
returned without writing a row:

- `runScheduledDrip` (Instagram and Facebook) when the channel is not connected
  — a disconnected channel and a worker that never runs looked identical.
- the `refresh-token` route's `skip` branch — a weekly job that legitimately
  does nothing for ~53 of every 60 days left no trace at all.

Each now writes one row (`scheduled_drip` warning / `token_refresh` ok). Volume
is negligible: at most one per invocation, and the refresh runs weekly.

16 new tests. `tsc` clean, `lint` clean, `npm test` **864/864** (was 848), clean
from-scratch `npm run build` **449/449** with no warnings.

### Also observed, not changed

The eBay sold-hidden freshness repair has **not** self-healed in production: 38
`out_of_date` rows belong to `sold` products (36 with `last_pushed_qty = 0`) and
there are **zero** `hidden_oos` rows. `repair-hidden` only runs when the
eligibility-summary endpoint loads, i.e. when someone opens the eBay bulk-sync
modal — which nobody has since the fix deployed. Available listings are 84
`out_of_date` + 2 `published` = 86, matching the campaign figure in TASKS.
*(Resolved later the same day — see 2026-08-11 (later 3).)*

The 2026-08-08 eBay price-push fix **is** live and working: all 139 failures
date from one pre-fix run (08-08 17:09–17:14 UTC, all `detail: null`, all
`"eBay API error (HTTP 400)."`), and the 08-10 run produced zero errors.

## 2026-08-09 (post-deploy 7) - Free Evaluation added to the Sell nav

`/free-evaluation` was **not linked from the site header at all** — only from
the footer. Added as the last entry of `SELL_ITEMS` in
`components/layout/SiteHeader.tsx`, after Trade-In Program.

One entry covers three surfaces, because `SELL_ITEMS` drives all of them: the
desktop Sell dropdown, the mobile menu's Sell accordion, and the `isAnyActive`
check that highlights the parent "Sell" tab. That last one is a deliberate
side effect — the header now marks Sell as active on `/free-evaluation`, which
is right for a sell-funnel page.

No message changes were needed: `nav.freeEvaluation` already existed in both
locales ("Free Evaluation" / "Evaluación Gratuita") from an earlier use.

Verified in the running app: desktop dropdown and mobile accordion both list it
last after Trade-In Program, Spanish resolves the `/es`-prefixed href, and the
Sell parent reports `data-active="true"` on the page. `tsc` clean, `lint` clean,
`npm test` **848/848**, clean `npm run build` **449/449**.

## 2026-08-09 (post-deploy 6) - /free-evaluation hero given real hierarchy

Owner: the hero *"reads as a solid block of text"*, and the metal labels needed
*"a more contrasting color"*. It was five same-sized paragraphs plus a bulleted
list, every one of them `#d8d1c2` at the same weight — nothing for the eye to
anchor on. Now three levels, bookended bright with the structured middle
between:

- **Lede** — the "I'm Chris…" paragraph steps up to 1.125/1.3125rem in `#efe9dc`.
- **Kicker** — a new `<h2>` ("Every piece, identified" / "Cada pieza,
  identificada") in brand gold with a hairline running out to the column edge.
  A real heading, so the hierarchy is in the document outline, not just the
  pixels.
- **Metal list moved out of the prose into its own panel** and converted from
  `<ul>` to a `<dl>` — these are terms and their definitions, and saying so is
  what lets the term column align. Stacked below `sm`, two columns from `sm`
  (term column `8.5rem`), hairline separators between rows, gold left border.
- **Trailing paragraphs differentiated**: the "something not on that list"
  caveat is now quieter (`0.9rem`, `#b3ac9e`) because it is a footnote to the
  panel, while the piece-by-piece pricing line closes bright to match the lede.
  This also breaks up two paragraphs that both open "And if…".

### The "100% Free — No Obligation" eyebrow was failing AA outright

Separate from the terms above, and a real accessibility fix rather than a taste
call. The pill painted itself with `var(--color-primary)` (#735c00) — the
**light-surface** gold — on the #0e0f0f hero, measuring **2.96:1**. That is
below AA for text at any size, and it read as dimmed rather than as an accent.
Now #f2ca50 at **12.19:1** (measured live off computed styles), with the border
brightened to match and a `rgba(242,202,80,0.08)` fill so the pill still reads
as a pill.

Audited the rest of the page while there: the other **13** `--color-primary`
text nodes all sit on light backgrounds and pass at **5.26–6.44:1**, so this
eyebrow was the only one stranded on dark. The rule to carry forward is that
`--color-primary` is the light-surface gold and **#f2ca50 is its on-dark
counterpart** — the same pairing the kicker, metal terms and trust chips use.

### The metal terms are gold now, and the reason is contrast with the BODY text

They were `#ecdcb0`, which measures **14:1** against the `#0e0f0f` hero — better
on paper than the `#f2ca50` that replaced it (**12:1**). The problem was never
background contrast: `#ecdcb0` sat a shade off the `#d8d1c2` body text, so the
terms did not read as terms. The brand gold is unmistakably a different colour
from the prose, which is the contrast that was actually missing. Do not "fix"
this back toward cream on a WCAG reading alone.

New classes in `globals.css`: `.fe-hero-lede`, `.fe-hero-kicker`,
`.fe-hero-note`, `.fe-hero-closer`, `.fe-metal-panel`, `.fe-metal-row`,
`.fe-metal-term`, `.fe-metal-detail`.

Measured at 375 / 768 / 1280 in both locales: terms stack below `sm`, and from
`sm` all three sit on one line beside their detail with the column aligned at
156px — "EVERYTHING ELSE" is the longest term and clears `8.5rem` without
wrapping. Verified `npx tsc --noEmit` clean, `npm run lint` clean, `npm test`
**848/848**.

## 2026-08-09 (post-deploy 5) - wrap groups centred on tablet / mobile

Owner: *"format pills and other things like this more symmetrically on tablet
and mobile viewport sizes. Center them."*

- **`/free-evaluation` trust chips and hero CTA row are now centred below
  `lg`** (`justify-center lg:justify-start`). The chips wrap 2 / 1 / 1 at
  375-390px and 3 / 1 at 768px; left-aligned, that ragged tail read as broken
  rather than deliberate. Measured after the change: every row is symmetric
  (5/5, 65/65, 84/84 at 375px; 80/80 and 264/264 at 768px). From `lg` the hero
  becomes two columns with everything left-aligned, so the rows follow it back.
- **Audited every other customer-facing wrap group; nothing else needed
  changing.** Recorded here so the next session does not redo the sweep:
  - Homepage hero Buy / Sell / Trade is **not** a flex-wrap row — `.home-hero-actions`
    overrides it to `display: grid` at `144px 144px`, and both rows already
    measure 0/0 and 78/78. A flex-only scan misses it entirely.
  - `/sell/[city]` "Other Areas We Serve" pills were already `justify-center`.
  - Service-page hero CTAs (`/sell`, `/estate-jewelry`, `/gold-services`,
    `/silver-services`, `/sell/[city]`) are two buttons that fit on **one** row
    at 375px, under left-aligned prose. Nothing ragged to fix, and centring
    them would have detached them from the copy above.
  - Shop card, product-detail and related-product chips sit inside left-aligned
    prose columns and cards — centring those would break the card grid.
  - Footer Company / Legal groups are link **lists** in a CSS grid; a short last
    column is correct list behaviour, not a ragged pill row.

Verified: `npx tsc --noEmit` clean, `npm run lint` clean, `npm test` **848/848**,
`npm run build` **compiled successfully, 449/449 static pages**, no warnings.

## 2026-08-09 (post-deploy 4) - /free-evaluation rebuilt as a sendable landing page

Owner framing: the page is something to TEXT to someone who does not know what
they own, and it "felt like the form was shoved down their throat" on arrival.
Restructured around explaining the service first.

- **The form moved out of the hero into its own second block**, under a plain
  lead-in: *"Send a request below — tell us briefly what you have and, if you
  like, attach photos. Photos are optional."* The hero now ends in two CTAs
  (`#request` anchor and the phone number) instead of a form.
- **The hero is now a two-column descriptive block** — headline, three
  paragraphs in Chris's own voice, and a photograph of him mid-evaluation. The
  old hero was a full-bleed background image behind a heavy gradient; the new
  one shows the photo at ~833px because the photo is the point.
- **The metal list is grouped and ordered, and deliberately open-ended.** It
  ran `10k, 14k, 18k, 9k, sterling .925, 800 silver, gold-filled or plated` as
  one flat run with 9k stranded after 18k. Now three labelled lines — **Gold**
  9k → 22k and up, **Silver** sterling .925 / European 800 and 900 / coin
  silver, **Everything else** platinum, palladium, gold-filled, plated, costume
  — followed by a line saying anything not on the list gets identified too. The
  point of the sentence is to show the DETAIL a seller gets back, so it must not
  read as an exhaustive list of what is accepted. The purity list inside the
  sorting section was reordered to match; keep the two in step.
- **New section: "How I Actually Sort Through Your Pieces"** — the detail the
  owner asked for, in order: separating genuine precious metal from plated /
  gold-filled / vermeil / costume (magnet, touchstone, acid); then by purity
  into subcategories (10k, 14k, 18k, 22k, 9k; sterling .925, European 800/900,
  coin silver), each weighed separately because mixing purities quietly costs
  the seller money; then weighed on a calibrated scale against that day's live
  spot with the arithmetic shown; and finally **piece-by-piece pricing for
  people unsure what to keep versus sell**. Closes on the no-obligation point.
- Both locales written in full, as required.

### The hero photograph is a PLACEHOLDER, awaiting a real photo of Chris

First attempt generated Chris himself, using his real headshot (`chris.webp`)
as an identity reference to `kling_omni_image`. Owner rejected the result and
asked for a generic placeholder until a real photograph exists. Both Chris
renders were deleted; `evaluation-desk-placeholder.webp` (1600x1067, 109.8KB)
replaces them.

⚠️ **The placeholder is framed with the face out of shot, and that is
load-bearing.** The copy beside it is first person — *"I'm Chris. I've spent
15+ years…"* — so a recognisable stranger there would read as a claim about who
Chris is. That is a misrepresentation to the customer even as a temporary
stand-in. The alt text describes the WORK ("gold and silver pieces sorted into
groups…") and never a person, for the same reason. **When the real photo
arrives, swap the file and the alt text together** — the alt text is currently
written to describe a desk, not a man.

### Hero buttons moved onto the site's button classes

The primary CTA looked disabled, and the cause was the colour token: it painted
itself `background: var(--color-primary)` — which is **#735c00, the deep gold** —
with `#1a1c1c` text on top. Dark-on-dark reads as a greyed-out control, not a
call to action. Both hero buttons were one-off inline styles with no interaction
states at all.

They now use the existing site classes: `.gold-button` for the primary (the
brighter `#dcb336 → #b5890c` gradient every other primary CTA uses) and a new
`.outline-button.outline-button-on-dark` modifier for the secondary. The base
`.outline-button` could not be used directly — it is built for light sections,
filling near-white with `--color-primary` text, which is close to unreadable on
this dark band. The modifier keeps its shape, sizing and motion and inverts only
the palette, following the existing `.social-danger-button` modifier pattern.

Added while there: **`:focus-visible` rings for `.gold-button` and
`.outline-button`, which previously had none** — keyboard users got only the
browser default, which is nearly invisible against a gold gradient. Also a
`prefers-reduced-motion` block that drops the lift/scale on both while keeping
the colour changes, since colour is the actual state signal.

Verified with real keyboard navigation, because `:focus-visible` does not fire
on programmatic `.focus()` — a Tab and Shift+Tab confirmed
`matches(':focus-visible')` true on both, with the gold ring on the outline
button and the dark ring plus halo on the gold one.

⚠️ Note for later: `.gold-button` uses white text on that gradient sitewide,
which is roughly 2-3:1 — below WCAG AA for normal text. Left alone deliberately;
it is the established treatment on every CTA and changing it is a sitewide
decision, not a fix to smuggle into this page.

### Form centring and a removed link

- **The request form is now horizontally centred.** It is capped at 540px and
  had no auto margins — invisible while it lived in the left-aligned hero, plainly
  off-centre once it moved into a centred section. Added `mx-auto w-full`.
- **"Meet the team" removed** from the "You'll Deal Directly With Chris" block,
  leaving the call CTA alone.

### One regression caught by the guard

`ultrawide-layout.test.ts` failed: the new hero used `max-w-6xl` without opting
into an ultra-wide tier. The rule is that any `max-w-6xl`/`7xl` canvas must
carry an `ultrawide-` class, and the guard exists precisely because these get
added by hand. Fixed by adding `ultrawide-page`, matching the What We Evaluate
section directly below it.

Verified: `npx tsc --noEmit` exit 0, `npm run lint` exit 0, `npm test`
**848/848**, hero image loading, `#request` anchor present, no document
overflow, and the Spanish page carrying the same structure (`Traiga lo que
tenga…`, `Envíe una solicitud abajo`, all four sorting steps).

## 2026-08-09 (post-deploy 3) - Clay marks rolled out sitewide: homepage + six service pages

Extends the `/free-evaluation` work below to the rest of the marketing surface,
so the site stops looking like two different designs. **20 clay marks total**
(9 existing + 11 new: goldbar, phone, scale, shield, microscope, flask, magnet,
house, camera, recycle, cash), all built through the same
generate-in-coral → cutout → single recolour → 216px WebP pipeline.

### One component, not seven copies

New `components/ClayMark.tsx` owns the markup, the `ClayMarkName` union, and the
`onDark` opt-out. Pages pass a `mark` name and a size; nothing else. The union
means a typo is a build error rather than a silently missing image — which is
exactly how the old `icon: 'string'` fields failed.

Converted: the homepage services strip and `/sell`, `/sell/[city]`,
`/trade-in`, `/bullion`, `/gold-services`, `/silver-services`.

- **`ServiceIconCanvas` is deleted.** The homepage's three service icons were
  hand-drawn on a `<canvas>` in a client component; the clay marks replace it
  outright, so the component and its draw routines are gone rather than left
  orphaned. The three vestigial `icon: '💛' | '🏆' | '📞'` fields went with it —
  they had already stopped being read.
- **Gold discs removed wherever a mark replaced an icon inside one.** A gold
  clay mark centred on a `#d4af37` or `#735c00` circle is gold on gold; the
  mark's own float shadow does the lifting the disc used to.
- **`onDark` used on three surfaces** — the `/sell/[city]` and `/gold-services`
  `#2f3131` CTA bands and `/silver-services`' dark testing cards — where a black
  drop-shadow is invisible and only costs paint work.
- **Small inline icons deliberately left as Lucide**: the `star`/`arrow_outward`
  link decorations on `/bullion` and `/faq`, `trending_flat`, and the `verified`
  and `info` glyphs that sit inline beside text. Those are functional UI, per the
  boundary in DECISIONS — this pass only replaced decorative marks.
- **Dead icon entries pruned.** `link` and `crown` were added to `AppIcon`
  earlier the same day for the semantic-fit pass, then superseded hours later by
  clay marks; both map entries and their Lucide imports are removed. Verified
  zero remaining references before deleting.

### Two mechanical notes

- `generate_image_batch` **failed all 7 jobs** when submitted together and
  succeeded in groups of 3 — a concurrency limit, not credits (1,170 available)
  or prompt content. Same failure mode as the earlier batch of 7.
- The `mark` fields infer as `string` inside a plain array literal, so every
  `ClayMark name={...}` failed to typecheck against the union. Fixed by adding
  `as const` to the five data arrays rather than casting at each call site,
  which keeps the union check meaningful instead of silencing it.

Two marks were regenerated after review: the coins first read as a stacking toy
of donuts, and the first ring read as a washer at small size. An open-palm
"no cost" variant was discarded for malformed fingers.

### The ring was optically undersized everywhere — fixed in the asset

Reported as "make the ring icon on the homepage bigger". Measuring the alpha
bounding box of all 20 marks showed it was not a homepage problem: fill ratios
ranged from **51% (ring) to 89% (pricing)** of the canvas, so at an identical
88px box the ring rendered about **1.6x smaller** than its neighbours goldbar
(86%) and phone (78%) — and looked undersized on all six pages carrying it.

Corrected in the asset rather than with a per-page size bump: trimmed to the
content bounds, rescaled so the longest edge is 80% of the canvas, re-padded
centred and transparent. 51% → 80% fill, 5.3KB → 10.3KB, and every page picks it
up without touching a single `size` prop. The durable rule and the measurement
method are in DECISIONS.

**That was not enough — the shortfall is ink, not extents.** Owner still read it
as small and asked for 2-3x. A ring is mostly hole, so it carries far less
visual weight than a solid goldbar or phone at an identical box. Walked
**2.2 → 1.6 → 1.25 → 1.12** across four rounds of review; the six-mark grid
tracks it at 1.05.

Worth separating, because the two corrections compound and are easy to confuse:
the ASSET re-pad (51% → 80% fill) is itself a 1.57x optical increase, so a 1.12
scale on top is a modest final nudge, not the bulk of the change. Scale 1.0
today is already much larger than the original "looks small" state.

Three constraints, each found by breaking it:

- **The scale is a `transform`, not width/height.** Growing the layout box
  pushed the mark's own heading down: at 2.2x, "We Sell Jewelry" sat well below
  the other two homepage card titles. With a transform the box stays
  sibling-sized and every heading stays on its line.
- **`transform-origin: bottom center`**, so it grows upward into whitespace and
  its baseline never moves.
- **The hover tilt and the reduced-motion reset each had to carry
  `--clay-scale` forward**, since `transform` is a single property and both were
  restating it — either would have snapped the ring back to 1x.

**A matched set cannot take what a lone mark can.** At 2.2x inside the six-mark
category grid the ring was double its neighbours and dominated the row, so that
surface keeps its own lower value. The scale therefore lives in CSS keyed on
`[data-mark]`, never inline on the component — inline beats every class, and a
surface has to be able to dial it back. Each retune was then a one-line change
with no per-page edits, which is the whole point of keeping it in one place.

Verified at the final 1.12x: homepage headings aligned on a single baseline with
the ring at 97px against 87px siblings; category grid at 1.05. No document
overflow. At the earlier 2.2x the `/sell` ring reached 227px and crossed into
the section heading; it now stays well inside its card.

⚠️ **The Turbopack per-rule CSS staleness struck again**, and cost a wrong
diagnosis: `.clay-mark` and `.fe-icon-mark` both updated while the
`@media (min-width: 640px)` block kept serving the previous
`.fe-icon-mark.fe-icon-mark { width: 8.5rem }`, which outranked the new rule and
pinned the ring to 136px. It looked exactly like a specificity bug. Dumping the
served rule text and comparing it to source is what identified it; deleting
`.next` is what fixed it.

Verified: `npx tsc --noEmit` exit 0, `npm run lint` exit 0, `npm test`
**848/848**, and a crawl of 10 routes confirming every page serves its marks —
`/` 3, `/sell` 4, `/sell/naples` 10 (1 onDark), `/trade-in` 4, `/bullion` 3,
`/gold-services` 4 (1 onDark), `/silver-services` 3 (3 onDark),
`/free-evaluation` 9 — with `/es` and `/es/sell` matching their English twins.

⚠️ **Still inconsistent, deliberately:** the large empty placeholder blocks from
the original audit are untouched — `/estate-jewelry` "Professional Integrity"
(726x726 card, 63px icon) and the two `/gold-services` cards. Those want
photography, not marks, and remain open in TASKS.

## 2026-08-09 (post-deploy 2) - Icons were rendering as solid blobs; the Material Symbols fill bridge is gone

Owner reported "primitive" icons across the site — a solid gold disc for
Gold & Chains, a featureless gem, a blank badge for Professional Integrity — and
asked whether they should be regenerated or replaced with images.

**They did not need regenerating. They were correct Lucide icons being flooded
with colour.** `AppIcon` carried a bridge from the retired Material Symbols era:
a `fontVariationSettings: "'FILL' 1"` style was translated into
`fill="currentColor"`. On a variable ICON FONT that axis swaps to a
solid-with-knockout glyph and looks right. On a Lucide OUTLINE icon it floods the
shape, and because every interior mark is a same-coloured STROKE, all detail
disappears — a filled `circle-check` is a plain disc, a filled `gem`, `watch` or
`badge-check` is an unreadable blob. Measured on `/free-evaluation`: **14 of 24
icons were rendering filled.**

- **The bridge is deleted.** `AppIcon` now renders `fill={fill ?? 'none'}` and
  still strips `fontVariationSettings` so the dead property never reaches the
  DOM. Icons that should genuinely be solid say so at the call site with
  `fill="currentColor"` — explicit, and impossible to trigger by copying a stale
  style object.
- **All 27 usages cleaned.** The saved-heart states (WishlistButton ×2,
  SiteHeader) became `fill={saved ? 'currentColor' : 'none'}`; the two rating
  stars (`/faq`, `/bullion`) became `fill="currentColor"`. The `CartButton`
  in-cart fill was dropped entirely — the button already inverts its background
  and colour for that state, so filling the cart was a redundant signal that only
  cost readability. The remaining `'FILL' 0, 'wght' 200` leftovers were dead
  weight and went too.
- **Verified across 10 pages: 137 icons, 2 filled** — both the intentional
  rating stars. Every icon name in the codebase resolves; a sweep of all 70
  referenced names against the 87 map keys found **zero unmapped names**, so
  nothing was silently rendering blank.

### Matte-clay illustrated marks on /free-evaluation (9 assets)

Owner rejected the flat Lucide look outright — "so many websites that are vibe
coded have these icons these days" — and chose a matte-clay direction from a
six-way style exploration (duotone geometric, solid negative-space, Bauhaus,
oxblood woodcut, matte clay, glass gradient; the glass one rendered blank). The
three trust pillars and all six category tiles are now clay marks.

**The method mattered more than the prompts.** Prompting directly for "gold and
charcoal clay" lost the character of the approved sample — it produced a tidy
gold-body/grey-shackle split instead of the diagonal two-tone and thumb-pressed
dents. What worked: generate every mark from ONE shared coral-clay prompt
template, then recolour the whole set with a single saturation-gated hue
rotation. Because it transforms the rendered pixels, the form is byte-identical
to the sample and only the hue moves; the low-saturation charcoal is below the
threshold so it survives untouched. Tuning "D" (`hue 40, sat x0.78, light x0.78`)
was picked from a four-way ladder — the first attempt read as mustard yellow.

- **9 assets**, 1024px cutouts → 216px WebP with alpha, **5.3-10.1KB each**.
  Rendered through `next/image` at 72px (pillars, with a CSS `drop-shadow` for
  the float) and 56px (tiles, no shadow — a black shadow is invisible on
  `#262928`).
- **Two marks were rejected and redone.** The original "No Cost" tag rendered as
  an ambiguous blob with no zero; a tag-with-diagonal-slash reads correctly. The
  first ring read as a washer at 56px; a solitaire in three-quarter view fixed
  it. An open-palm variant was discarded outright for malformed fingers.
- **The tile grid had to be done wholly.** A single clay chain among five flat
  line icons read as broken, not better — that observation is what turned the
  scope from "worst offenders" into all six.
- **Then the marks were enlarged and the cards deleted** (owner, same session:
  "comically oversized ... they look horrible small", then "remove the dark
  rectangular backgrounds"). The category marks went 56px → **136px** and the
  dark `#202323` tiles, their borders and the near-white label colour all came
  out; the marks now float on the section background with the drop-shadow doing
  the separating, labels in the surface token, and a much larger row gap than
  column gap because whitespace is the only thing left grouping a mark with its
  own label.
- ⚠️ **One layout trap found on the way.** While the cards still existed the
  marks were meant to break out of the top edge by a negative margin. It worked
  at desktop and did **nothing at 390px** — measured -6px, i.e. fully inside.
  Cause: `justify-content: center` on a grid cell that stretches to the tallest
  sibling, so a one-line label leaves slack and the centring absorbs the
  negative margin. It also meant marks sat at different heights depending on
  whether a label wrapped. Fixed by top-anchoring the cell
  (`justify-content: flex-start`), which made the offset exact and equal across
  all six; the rule is kept now that the cards are gone because the alignment
  half still matters.
- `<img>` was swapped for `next/image` because the former added two
  `@next/next/no-img-element` warnings and this project's lint baseline is
  warning-free.

Verified: `npx tsc --noEmit` exit 0, `npm run lint` exit 0 (no warnings),
`npm test` 848/848, all 9 marks loading in both locales, zero broken images,
no document overflow, and all six category marks aligned on one baseline per row
at both 390px (2-up, 104px marks) and desktop (3-up, 136px). The temporary
`/_icon-preview` review page and its `public/en/` twin were removed.

⚠️ **The Turbopack CSS wedge bit again mid-session** and cost a round of
confusion: `.fe-icon-tile`'s edit applied while `.fe-icon-mark` kept serving the
PREVIOUS compiled rule — same file, one rule stale and one fresh, so the page
looked half-updated and the new `filter` simply never appeared. A reload does
not clear it. Stopping the dev server and deleting `.next` does. Worth
remembering that a partial, per-rule staleness is possible, not just an
all-or-nothing miss.

⚠️ Two environment notes worth keeping. `generate_image_batch` failed all 7 jobs
at once but succeeded in groups of 3 — batch size, not credits (1,170 available)
or prompt content. And a standalone `.html` file in `public/` 404s on this
setup: `proxy.ts`'s matcher excludes `.svg/.png/.css/.js` but **not `.html`**,
so it gets locale-rewritten to `/en/...`; the review page had to be duplicated
under `public/en/` to be reachable.

### Semantic fixes, not new artwork

With the fill bug gone the icons are clean, modern and consistent, so **no icons
were generated and no images were substituted** — that would have broken the
documented "all icons are inline Lucide SVG through AppIcon" rule and traded a
crisp vector system for raster art. What remained were genuine mismatches:

| Where | Was | Now | Why |
|---|---|---|---|
| Gold & Chains | `payments` (money) | `link` (chain links) | the tile is about chains |
| Antiques & Heirlooms | `inventory_2` (shipping box) | `crown` | a box says nothing about heirlooms |
| Sell Sterling Silver (`/sell`, `/sell/[city]`) | `star` | `dining` | matches how silver is drawn everywhere else |
| Tea Services (`/silver-services`) | `dining` | `emoji_food_beverage` | both gallery cards drew the same flatware icon |

Three Lucide imports added (`Link`, `Crown`, `Coffee`). The silver gallery's
placeholder icon is now **per item** rather than one shared fallback, which is
what made two different product families share one graphic.

### Regression guard

Two tests added to `app-icon-integrity.test.ts` (**846 → 848 passing**): one
fails the build if `fontVariationSettings` reappears in any source file outside
`AppIcon.tsx` and the test itself, and one asserts that icons render
`fill="none"` by default, fill only when explicitly asked, and that a stale
`'FILL' 1` style no longer produces a fill. `npx tsc --noEmit` and
`npm run lint` both exit 0.

**Not yet deployed** — ships with the shop-card date fix below.

## 2026-08-09 (post-deploy) - Production verification; shop-card date collision found and fixed

The 2026-08-09 batch deployed as `main@27c12e2` ("big up"), published 4:01 PM,
built in 1m 16s. Post-deploy verification found one real regression from that
same batch. **The fix below is NOT yet deployed — production still carries the
collision.**

### Netlify build log (deploy 27c12e2)

Clean and consistent with the local gate: Next.js 16.2.12, **449/449 static
pages** (identical to local), compiled in 12.2s, no errors. 48 redirect rules
and 4 header rules processed with none failing, 6 functions and 3 edge functions
deployed, 30 assets changed.

⚠️ **Correction to a long-standing note.** Docs have said "Netlify pins
NODE_VERSION 20" and treated local Node v24 as the only version gap. The build
log shows the situation is two-sided: `NODE_VERSION` is **20.20.2** and
`npm run build` does run on it, but `@netlify/plugin-nextjs` **cannot** execute
on 20.20.2, so Netlify silently runs the plugin on **22.23.1** instead and warns
about it every build. So three Node versions are in play (local 24, app build
20.20.2, Next runtime plugin 22.23.1). Nothing is broken, but the pin is below
what the runtime plugin supports and raising `NODE_VERSION` to 22 would remove
the warning and align build and plugin.

### Production smoke — all passing

- **Redirects/webhooks:** `.co/shop` → 301 `.com/shop`, `.co/` → 301 `.com/`,
  `naplesantiquesllc.com` → 301, `www.` → 301, all single-hop and
  path-preserving. `POST .co/api/webhooks/resend` → **401, not 301** — the
  carve-out that keeps live webhooks working is intact.
- **Routes:** `/`, `/shop`, `/trade-in`, `/es/trade-in` all 200.
- **robots/sitemap:** 200, **0** bare `.co` URLs in either, 115 sitemap URLs,
  `/trade-in` present.
- **Hero (390px):** CTAs render two-up-one-down (Buy/Sell on row 1, Trade
  centred on row 2), Trade → `/trade-in`, no document overflow.
- **Reviews (390px):** 2 columns, quotes clamped, all four cards link to
  `share.google/KAE0mjQwhKx9EqEZ1` with `target=_blank rel="noopener
  noreferrer"`, whole card clickable. Owner separately confirmed the link lands
  on the right Google profile.

### 🔴 Regression found: the shop-card date collided with the price

**Cause: an incomplete verification on my part, not a bad change.** When the
`Ca. YYYY` label was un-hidden on mobile earlier the same day, it was measured
at 320px (grid 1-up, 275px price row) and at 641px, and passed with 47px of
clearance. The band between was never checked — and that is exactly where the
card is NARROWEST. The shop grid goes 2-up by 390px, which drops the price row
to **161px**. Measured on production at 390px: **2 cards overlapping by -9px**
(`Ca. 2010` printing into `$2,360.88`) and most of the rest at 2px clearance.

This is the same non-monotonic trap DECISIONS documents for the purchase panel
and the related-strip: **row width is not monotonic in viewport width**
(320px → 273px row, 390px → 161px, 472px → 201px, 1280px → 177px), so checking
the extremes proves nothing about the middle.

The row holds three things — date (absolute left), price (centred, in flow),
width chip (absolute right) — needing ~187px together. Fix: the row becomes a
`container-type: inline-size` query container, and below **185px of content
width** the date **drops its "Ca." prefix** and shows the bare year, which fits
the left slot with room to spare (owner rule, 2026-08-09: when the date field
gets crowded, remove the "Ca." rather than reformatting or relocating it).

The "Ca." lives in its own `.modern-card-date-prefix` span precisely so CSS can
drop it without touching the year. Measured: the label goes 55px → **30px**,
and the separating text node collapses to nothing, so the year still sits flush
at the slot's left edge with no leading-space artifact.

**An earlier attempt moved the date onto its own centred line above the price.**
It worked and collided nowhere, but it made every card ~14px taller — including
at desktop, where the grid is 4×200px cards and the row is an equally narrow
177px. Dropping the prefix keeps the row at its original 22px at every width and
leaves the date exactly where the owner pointed at it. That approach and its
chip-realignment rule were removed rather than left commented out.

Three implementation details that each cost a cycle:

1. **The container must be the ROW, not the viewport** — for the
   non-monotonicity above. Safe to make the row a container because it was
   already `position: relative`, so it was already the containing block for its
   two absolute children.
2. **An element cannot match a container query against itself.** `flex-wrap`
   was initially set inside the `@container` block on the row — the container —
   so it never applied. It is now unconditional, which is harmless because the
   price is the only in-flow child until the date rejoins the flow.
3. **`!important` is required, and `transform` must be reset with `position`.**
   The date carries its positioning in a JSX inline `style` attribute, which
   outranks any stylesheet rule; and `translateY(-50%)` from that same inline
   style survives the switch to `static`, lifting the date half its height into
   the row above if left alone.

Also: I put backticks around a CSS property name inside a comment in the
component's `<style>{...}</style>` template literal, which terminated the string
and 500'd the route — the precise failure that file's own comment at the
shop-card styles warns about. Both occurrences removed; no backticks remain
between the block's delimiters.

**Verified after the fix**, both locales, all 24 rendered cards per width, with
the row height unchanged at 22px throughout:

| Viewport | Row | Label | Min gap to price |
|---|---|---|---|
| 320px | 273px | `Ca. 1960` | 47px |
| 390px | 161px | `1960` | 16px |
| 472px | 201px | `Ca. 1960` | 12px |
| 1280px | 177px | `1960` | 25px |

Zero negative gaps at every width, no document overflow. `npx tsc --noEmit`
exit 0, `npm run lint` exit 0.

Note the presentation alternates with row width rather than viewport width
(273 → 161 → 201 → 177), so the prefix comes and goes as the window is resized.
Each state is correct for its width and every real device sits in one of them.

**The 12px worst case is grounded, not assumed.** Sorting the whole available
catalog by price descending (89 products, one page) gives a widest price element
of **67px** (`$2,394.56`) — `$34,999` is only 55px because it has no decimals.
A price would have to reach ~90px to reopen the collision at the tightest inline
row, so there is real headroom.

Worth recording: the desktop row is 177px, so wide-price cards were **already
colliding at desktop before today** — the date was only ever hidden below 640px,
never at desktop. Dropping the prefix there fixes that pre-existing overlap too,
at no cost in height.

## 2026-08-09 (later session) - Email verification closed; reviews grid is 2-up minimum

Several items: the email verification, the reviews band, the hero Trade link,
the hero CTA layout, and the shop-card date.

**Full gate run at session end, dev server stopped and `.next` deleted first**
(so from-scratch, not incremental): `npm test` **846/846 across 87 files**,
`npx tsc --noEmit` clean, `npm run lint` clean, `npm run build` **exit 0**,
compiled in 10.9s, **449/449 static pages**, all build artifacts present.
Compiled-output spot check over 1022 js/css/html files confirmed both removed
markers at 0 and every new marker shipped, and the email invariant still holds
(bare `.co` = 0, `aol.com` = 0, against a 138-file positive control).

⚠️ **One method note from that check, worth more than the result.** The first
scan reported 0 matches for *everything*, including strings certainly in the
build — PowerShell 5.1's `Select-String` does not populate `.Matches` when
`-SimpleMatch` and `-AllMatches` are combined, so the absence check was broken
rather than clean. It would have read as a perfect pass. **Any "this string is
gone" assertion needs a positive control through the identical scan**, or it
proves nothing.

### Email surface: the last open verification is closed

- **Owner confirmed `info@naplesestatejewelry.com` receives mail.** This was the
  one item no code could verify — the `.com` root MX points at Google Workspace,
  but whether the `info@` mailbox/alias exists there is Workspace config. It
  does. Closed in `TASKS.md`, and the conditional wording in `DECISIONS.md`
  ("only correct while that mailbox receives mail") now records the confirmation
  while keeping the dependency visible.
- **`PROJECT_OVERVIEW.md` was carrying the superseded split.** Its deployment
  section still read "Mailboxes stay on `.co`" and told the reader not to unify
  the two domains — the pre-2026-08-08 rule, reversed the day the `info@` address
  moved. It contradicted `DECISIONS.md`, `CURRENT_STATUS.md`, and the shipped
  code, all three of which were already correct. Rewritten to the current rule
  (fully `.com`, senders and mailboxes), with the `.co` MX prohibition kept.
  Worth noting as a class: the startup file most likely to be read FIRST was the
  one still describing a superseded decision.

### Homepage/product reviews band: two columns is now the floor

Owner request: the client review blocks must be a minimum of 2-up. The ladder
was 1 / 2 / 4 columns (`.testimonial-grid`); the single-column band below 600px
is removed, so it is now **2 / 4**. Three is still skipped for the original
reason — auto-fit chose it in the ~850-1150px band and stranded the fourth
review alone on a second row.

- **The narrow phone became the tight case, so the card compacts.** At 320px a
  2-up card is 137px wide; the shipped 24px padding and 14px quote left 89px of
  text, roughly six characters per line. A new `.testimonial-card` class ramps
  padding 10px -> 24px, the quote 12px -> 14px, the caption 11px -> 12px, and the
  card's internal gap 10.4px -> 16px, all reaching their desktop maxima by
  ~590px. The Tailwind `p-6` / `gap-4` / `text-sm` / `text-xs` utilities were
  removed from the figure so there is one owner of these values rather than a
  specificity race between a utility and a class.
- **A viewport clamp is correct here even though card width is not monotonic in
  viewport width.** The 1160px jump to four columns halves the card (508px ->
  243px), which is normally the exact trap the container-query rules in
  DECISIONS exist to prevent. It is safe in this one case because the tight case
  sits at the BOTTOM of the range and the ramps top out ~570px below the jump —
  measured at 1159px and 1160px, padding is 24px and the quote 14px on both
  sides of it, identical to what shipped. Refit the ramps if the column ladder
  changes.
- **Measured, both locales:** 320px -> 2 columns, 137px cards, zero document
  overflow, no card overflowing its own box, and the five-star row on one line
  (115px content, 115px scroll width — it fits exactly, so re-check it if the
  star glyphs or letter-spacing change). Spanish at 320px likewise 2-up with no
  overflow. 1160px -> 4 columns on a single row.
- **This band also renders on product pages** (shared `TestimonialsSection`,
  single source), so the change lands there too — intentional, and consistent.
  Checked on a dark-variant product page: `product-light-surface` still restores
  the light tokens, giving `rgb(26,28,28)` quote text on white, and the caption
  lands at exactly 11px, at the product-page floor rather than below it.

### Reviews are truncated to 8 lines, and each card links to Google

Owner requests, same session, after seeing the 2-up layout on a phone: the long
reviews made the cards tall, and the blocks should link to the Google Business
Profile (`https://share.google/KAE0mjQwhKx9EqEZ1`, new `GOOGLE_REVIEWS_URL` in
`lib/testimonials.ts` so both surfaces share one destination).

- **Truncation is CSS `-webkit-line-clamp: 8`, never a JS substring.** The full
  verbatim quote stays in the DOM for screen readers and crawlers, which keeps
  the "never edit a customer's words" rule in `testimonials.ts` structurally
  true rather than merely observed. A LINE clamp also self-adjusts where a
  character count could not: at 1159px the cards are 508px wide and nothing
  truncates at all, while a 137px phone column trims exactly as much as it
  needs. Card heights measured before → after: **375px 308/308/592/592 → 303
  uniform; 1280px 498 → 342 uniform; Spanish 320px 624 → 282.**
- **The whole card is the click target**, via a stretched `::after` on a small
  "Read on Google" / "Leer en Google" link rather than an `<a>` wrapping the
  figure. That keeps figure/figcaption semantics and gives the link a short
  accessible name — wrapping would have made a 480-character quote the link
  text. `target="_blank"` + `rel="noopener noreferrer"`, with a localized
  `aria-label` naming the reviewer and warning of the new tab. Hover lift is
  `@media (hover: hover)` so it cannot latch on after a tap, and the focus ring
  is drawn on the CARD via `:has()`, not on the small link box.
- **⚠️ The link's class name is load-bearing, and this cost a debugging round.**
  It was first written `testimonial-card-link`; the card stayed unclickable
  while looking perfectly correct. Cause: `CustomerReveal`'s `REVEAL_SELECTOR`
  contains `main [class*="card"]`, so the substring "card" in the class made the
  reveal system stamp the ANCHOR with `data-customer-reveal="visible"`, which
  applies `will-change: opacity, transform, filter` — and `will-change:
  transform` makes an element a **containing block**. The overlay then resolved
  `inset: 0` against the link's own 130x17 text box instead of the card
  (measured: `::after` was 130x17, not 155x301). Renamed to
  `testimonial-google-link`; hit-tested at three points per card afterwards, all
  four cards on the homepage and the product-page band. The general trap —
  a substring selector reaching an element you did not intend, and
  `will-change` silently redefining a containing block — is worth remembering
  for any future stretched-link overlay inside `main`.
- **Not verified: that the `share.google` short link resolves to the right
  profile.** It is an opaque Google redirect and google.com is unreachable from
  this environment. Owner should click one card on the deployed site.

### Homepage hero "Trade" button points at the trade-in program

The hero's third CTA (`HomeHeroOverlay`) linked to `/contact` — it predated the
`/trade-in` page, which was added 2026-08-04 and is already linked from the Sell
menu, the footer, and every product page's trade-in line. The hero was the last
"Trade" affordance still bypassing the explanation and dropping visitors on a
contact form. Now `/trade-in` and `/es/trade-in`.

Verified on the dev server: the hero's three CTAs read Buy `/shop`, Sell
`/estate-jewelry`, Trade `/trade-in` in English and `/es/shop`,
`/es/estate-jewelry`, `/es/trade-in` in Spanish, and both destinations resolve
(`Gold &amp; Silver Trade-In Program` / `Programa de Intercambio de Oro y Plata`)
rather than 404.

### Shop cards show the "Ca. YYYY" date on mobile again

Reported as "the cards no longer show the year". Nothing was broken: the data
was present and the element was in the DOM the whole time (48 of them, reading
`Ca. 1960` / `Ca. 2005` / `Ca. 1995`), and it rendered normally from 641px up.
A `@media (max-width: 640px)` rule in `ProductCard`'s style block set
`.modern-card-date { display: none }` — a deliberate mobile-density decision
from an earlier compaction pass, not a regression. Owner asked for it back.

The rule is deleted. It fits with room to spare: on a 320px card the price row
is 275px, the date occupies 0-56px, the price 114-161px and the width chip
234-275px, leaving a 58px gap. The label is absolutely positioned at `left: 0`,
so it takes no part in the row's flex layout and cannot push the price or the
chip. Swept all 24 cards at 320px — every date visible, **zero overlaps**, no
document overflow; the widest price on the page (`$2,360.88`, 68px) still
clears it.

**"Your price" stays hidden, and needed no change** — `.modern-price-label` is
hidden by a rule OUTSIDE any media query
([ProductCard.tsx:899](next-app/src/components/shop/ProductCard.tsx:899)), so it
is suppressed at every width on modern cards. The mobile rule that also hid it
was redundant. Worth knowing before anyone "restores" it at one breakpoint and
wonders why nothing changes.

### Hero CTAs are two-up-one-down on mobile, structurally

Owner request: the three hero buttons must never stack one-per-row on a phone —
two on the first row, one on the second.

The bug was conditional, which is why it looked intermittent: as a wrapping flex
row the arrangement was two-plus-one only while two `9rem` buttons plus the
`1rem` gap fitted the line. At a 390px viewport they did (measured 359px of row
against the 304px needed) and the layout was already correct; at 320px they did
not (294px of row) and all three silently became separate rows. Nothing was
declaring the count — it was falling out of arithmetic.

Below 640px `.home-hero-actions` is now a **two-column grid**, so the count is
decided up front and the narrowest phone gets the same arrangement as a wide
one. The last button spans both tracks and centres at `calc(50% - 0.375rem)` —
one track's width — so it sits under the pair at matching width instead of
stretching double. The row is capped at `18.75rem`, which lands the columns on
the same 144px the buttons already used rather than letting them inflate on a
640px viewport, and `min-width: 0` on the buttons hands width control to the
track (the `9rem` minimum would otherwise overflow its column at 320px).

Above 640px nothing changed — still one flex row of three.

Measured, both locales: **320px** → 141px buttons, Buy/Sell on row 1 and Trade
centred on row 2 (centre 159.5 against the row's 160), zero document overflow;
**640px** → 144px buttons, row capped at 300px and centred; **641px** → back to
flex, all three on one row. Spanish is the long-label case (`Intercambiar`) and
fits on one line at 320px with no overflow.

## 2026-08-09 - Shop-card touch UX, hero touch snap, hero perf batch, and one solid background per slideshow

One session, four areas, all verified locally: **846/846 tests across 87 files**
(814 -> 846: +8 dot windowing, +7 photo focus, +13 hero snap, +3 slideshow bg,
+1 image loading, -4 net consolidations), `npx tsc --noEmit` clean, full lint
clean. Browser-verified on the dev server at 375/700/1280px with synthetic
touch; owner-verified on a real phone over LAN (see the firewall note in
TASKS). **The one manual SQL (`add-slideshow-bg-colors.sql`) was run and
verified by the owner the same day** — nothing database-side is pending.

### Shop gallery cards (mobile-first UX pass)

- **Bottom Add to Cart restored on mobile.** A scoped rule
  (`display:none !important` on the card body's action row under 640px) had
  removed it in favor of a corner cart icon; both now render. The corner icon
  and bottom button share cart state through `CartContext`.
- **Cart icon is a cart sitewide.** New `shopping_cart` AppIcon name
  (Lucide `ShoppingCart`); swapped at the header button, both cart-drawer
  spots, the checkout empty state, and the shop-tile corner icon. The three
  admin `shopping_bag` uses stay — they are ETSY marketplace icons (paired
  with `store` for eBay), not the customer cart.
- **Dot indicators replaced the image progress bar.** `src/lib/shop-card-dots.ts`:
  one dot per photo, WINDOWED at 7 (cards carry 3-12 photos, uploads allow 20,
  against a ~166px card) — the window centres on the active photo and the
  outermost dot on a truncated side tapers full -> medium -> small; the taper is
  the only "more photos this way" signal. Dots are indicators only
  (`pointer-events: none`). On pointer devices they sit on the translucent
  scrim pill and appear on hover; on touch they are PERMANENT and FLOATING
  (owner request) — no pill, each dot carries its own contrast: fill + hairline
  ring + halo, because on the lightest frame (`rgb(254,248,241)`) the fill
  alone measures 1.04:1. Dots sit on the photo's bottom edge; the brand/link
  flag lifted above them, and the prev/next arrows moved onto the flag's
  BASELINE (bottom-aligned, not centre-aligned — the two flag variants are 18px
  and 24.9px tall and share only their bottom edge).
- **Swipe changes the card photo on touch; arrows are hidden there.** The
  gesture runs on NATIVE non-passive `touchmove` listeners, not React pointer
  events — by spec `preventDefault` on pointermove cannot stop scrolling, so the
  browser's own direction detection claimed the gesture first and fired
  `pointercancel` (the reported "it tries to scroll me instead"). Decision at a
  5px slop with a horizontal cone widened to ~51° (`atan(1.25)`), measured
  boundary 51/52°. Vertical drags stay the browser's. A swipe suppresses the
  trailing click one-shot; the suppression is cleared on the next touchstart —
  a preventDefault'd swipe produces NO trailing click, and the stale flag was
  silently swallowing the visitor's next genuine tap.
- **A swiped card keeps its photo until another card is swiped.**
  `src/lib/shop-card-photo-focus.ts` (plain subscribe/notify module, not
  context): the last-swiped card holds focus; everyone else snaps back to
  photo 1 — at most one card in the grid is ever off its cover. Chosen over a
  revert timer (built first, replaced same-session on owner direction). A swipe
  that cannot advance does not claim focus. Hover-cycling and the 1s
  mouse-leave reset are now MOUSE-ONLY, and the touch/mouse mode follows the
  most recent input rather than latching (a hybrid-device swipe used to disable
  that card's mouse reset for the session).

### Home hero: touch snap + slower handover

- **One gesture advances exactly one slideshow** (`src/lib/home-hero-snap.ts` +
  a touch handler in `HomeHeroStack`). Snap points: A at p=0, C at p=1, and B
  SOLVED by bisection for where its transform crosses zero (p≈0.503 under the
  touch curve) — B never rests, because the crossings deliberately overlap, so
  its flush point is derived from the same constants/curve the scroll handler
  uses and moves with any retune. The step is measured from where the gesture
  BEGAN, which is what caps a hard fling at one slideshow. No snap at either
  end (scrolling out stays free), touch-only (`pointer: coarse`), reduced
  motion never snaps, wheel/keydown cancels an in-flight snap. The snap
  animates `scrollTo` per frame to beat platform momentum.
- **Slowed "way too fast" handover — two dials, not one.** `SNAP_STEP_MS`
  400 -> 1000 (the old value fell out of a pixel formula and drifted with
  viewport height; now progress-based and device-independent) and runway
  110svh -> 240svh (manual-drag speed, ~0.7x vs 1:1). The snap, not the
  runway, is what a phone user actually watches — raising the runway alone
  would not have changed it.

### Hero performance batch (audit findings 1/3/6/8)

- Ready-gate waits on the RENDERED `<img>`s instead of warming raw
  `item.imageUrl` files — that warmed full-res originals the page never
  displays (measured: 32 of 33 image requests had a duplicate raw fetch;
  now 0). Preloader images excluded from the gate.
- Spinner unmounts after its fade (`.is-ready` only set opacity 0, leaving
  three 800ms infinite animations running for the life of the page).
- Carousel card quality 90 -> 82 (`CARD_IMAGE_QUALITY`, shared by cards and
  preloader; `qualities: [75, 82, 90]` in next.config — Next 16 errors on
  unlisted values). Measured with an AVIF Accept header: 22% smaller. Cards
  only ever request w=640, so 90 bought detail at a size that cannot show it.
- Offscreen (paused) panes no longer claim `fetchPriority: high` — the LCP
  lane belongs to the visible hero. Eager loading kept deliberately: lazy
  viewport tests are meaningless inside the pinned 3D frame and late decode
  reads as pop-in.
- Write-on-change guards on the per-frame background writes (largely
  superseded hours later by the sweep removal below, kept where still live).

### One solid background per slideshow (the sweep is gone)

Owner decision, replacing the per-photo swept background entirely: a lineup
mixing white- and black-backdrop pieces flipped the whole hero between black
and white as the ring turned (and a regression that morning had it rendering
gray). Now each of the three slideshows has ONE admin-chosen solid color.

- Removed: `computeSweepBackground`, the `onFrontItemChange` /
  `onBackgroundChange` per-frame callbacks, `groupByBackground` (the white/black
  arc ordering existed only so the sweep had two seams; lineups now render in
  curated order everywhere), and HomeHero's per-photo theme reporting. This
  also deletes most of the hero's remaining per-frame allocation/style-write
  work — the carousel's rAF loop now does only windowing + facing/z.
- Added: `CarouselSettings.bgColorAlt/bgColorThird`; `normalizeSlideshowBg`
  in `carouselConfig.ts` (pure module — carouselData instantiates the Supabase
  client at import time and cannot be imported by tests); tiered reads/writes
  fall back when the columns are missing, and a missing column INHERITS
  Slideshow 1's color, so pre-migration behavior was byte-identical.
  Cache key bumped v4 -> v5 (settings shape changed). Admin panel: a
  "{Slideshow N} background" control (White/Black swatches + custom color
  input) above the live preview, following the active tab; the save warns and
  names the SQL file if the columns are missing. Overlay text theme now
  derives from each pane's color via relative luminance (any hex, not just
  black); the pinned frame paints the DOMINANT pane's solid color at
  crossings (same midpoint switch as before). Per-photo White/Black groups
  REMAIN — they paint each card's own padding.
- `carousel/sql/add-slideshow-bg-colors.sql` — run and verified by the owner
  2026-08-09. A crossing between two slideshows with different colors shows
  the change at the handover midpoint; that is inherent and curatorial.

### Also

- `.claude/launch.json`: the dev config now passes `-p 3007` explicitly (the
  npm script had no port flag, so the config's claimed port and the real bind
  disagreed).
- LAN preview for phone testing: server already binds all interfaces; a
  Private-profile firewall rule for TCP 3007 is required and should be removed
  after testing (commands in the session notes). ⚠️ Local dev runs LIVE
  PayPal and production Supabase — browse on the phone, never complete a
  PayPal flow.
- Session-caught regressions worth remembering: a backtick inside a CSS
  comment terminates the `<style>{\`...\`}` template literal and 500s the page;
  the shop grid's `content-visibility: auto` makes offscreen cards report
  zero-size rects (filter before asserting geometry); the windowed dot row
  means dot position ≠ photo index past photo 4 (read `data-current-image`).

### Docs maintenance pass (2026-08-09)

`TASKS.md` **52 KB → 36 KB (-31%)** by moving closed work to this file, per the
README rule that TASKS is an open-work queue and not an archive: the 08-06
pre-deploy sign-off, the 08-05 `EMAIL_FROM` Netlify blocker, the five closed
findings from the 08-05 audit, the closed `?returnTo=` item, the Deep Field
import/env/hook confirmations, the four carousel SQL migrations (all run), the
price-push diagnosis, and a 60-line 08-01→08-04 "Recently Completed" archive.
Each left a dated pointer. Live warnings were deliberately KEPT and promoted:
LIVE PayPal on localhost, dev sharing production Supabase + Deep Field, the
Node 24-vs-20 caveat, and a "Verified Healthy — Do Not Re-Audit" list.

**Six factual errors found and fixed while compressing** — the reason this pass
was worth doing beyond size:

- **`PANE_A_TRAVEL` was documented as three different wrong values.** DECISIONS
  rule 5 said 100, rule 5b said 95, and a TASKS smoke item said 100; the code
  is **85**. All three corrected.
- **The hero entry was titled "two-slideshow"** and its intro still described
  panes DESCENDING and locking with a hold — contradicting its own rule 5
  (everything rises) and 5e (no holds anywhere). Rewritten.
- **Rule 11 contradicted 5c** on when slideshow C arms (`p > 0.12` vs one idle
  beat after B; 5c is correct and 11 now continues it rather than restating).
- **Rule 5a described holds** that 5e says do not exist.
- **Two dangling `5d` cross-references** — that content had been split into its
  own entry; both now name it.
- **TASKS still said contact addresses "stay on `.co`"** in the Resend section
  while the rest of the file documented the 08-08 move to `.com`. That one
  could have caused a `.co` address to be restored, which does not send at all.
  Also corrected there: "email is DOWN until deploy" (shipped 08-08) and an
  eBay header saying 123 flagged listings where its own body says 86.

`DECISIONS.md` was NOT bulk-trimmed and stayed ~136 KB. Its length is mostly
load-bearing rationale, and the earlier estimate that this pass would "roughly
halve" the startup read was wrong — that was true of TASKS, not of DECISIONS.
Instead the 310-line hero entry (2.5× the next largest) gained a **rule index**,
since its labels run `1,2,3,4a,4,5,5c,5f,5e,5a,5b,…` and could not be navigated.
`README.md` now says DECISIONS is consulted by section rather than read whole.

Net startup read: **220 KB → 204 KB**.

### Session-end verification (2026-08-09)

Dev server stopped and `.next` DELETED first, so the build is clean from
scratch rather than incremental:

- `npm test` → **846/846 across 87 files**
- `npx tsc --noEmit` → clean
- `npm run lint` → clean
- `npm run build` → **exit 0**, compiled successfully, **449/449 static
  pages**; `BUILD_ID` / `server/` / `static/` / `prerender-manifest.json`
  present, 58 prerendered `.html`
- **Compiled-output check across 961 js chunks** — proving the change is in
  what actually ships, not just in source: `shop-card-image-progress`
  (the removed bar) = **0**; `shop-card-image-dot` and
  `shop-card-image-dots-track` present; `shopping_cart` × 23;
  `pan-y pinch-zoom` × 4; image `quality:82` × 3.
- Folder scanned clean: no `.bak/.tmp/.log/.orig/.rej/.swp` and no
  scratch/temp/debug files anywhere outside `node_modules`/`.next`. Ignore
  rules still cover `node_modules`, `.next`, `.env`, `*.log`, `.DS_Store`,
  `tsbuildinfo`.
- Node here is **v24**; Netlify pins **NODE_VERSION 20** with no `engines` in
  `package.json`, so the local green build is strong evidence but not proof of
  theirs — watch the Netlify log.

## 2026-08-08 - A constant duplicated into a user-facing string, and the tests that could not catch it

Found by applying a sweep method the Deep Field team contributed: check every
exported numeric constant against every test file that imports the constant's
own module. Re-run and verified 2026-08-09: **27 constants x 83 test files ->
10 candidates, 0 genuine test defects.** The candidates broke down as value
collisions (`0.06` as a dollar
amount in `'$0.06'`, `12` inside a `'12:00'` time-slot string, `5` inside the
comment `// 5 PM -> 6 PM EDT`), explicit function arguments (the batching tests
pass their budgets in deliberately), and two tests already correct —
`expect(EXPRESS_SHIPPING_MAX_SUBTOTAL).toBe(5000)` pins the USPS insurance cap
as external policy, and product-video's contract test is literal on purpose.

The signal-to-noise is the finding: **without the "only tests importing that
module" filter the sweep is unusable**, and even with it, 10-of-10 candidates
were benign. The method earns its keep by being cheap to re-run, not by hit
rate. Script deliberately kept out of the repo (scratch only), since it is a
one-off audit tool rather than part of the suite — rebuild it from this
description if it is ever wanted again:

1. Collect `export const NAME = <number>` from every non-test `.ts`/`.tsx`.
2. Record which modules each test file imports from.
3. For each constant, scan only the tests importing its declaring module, and
   flag lines containing the constant's *value* as a bare token but not its
   *name*. Skip comment lines.

Step 3's "but not its name" exclusion is what keeps derived assertions like
`` `at least ${MIN}` `` out of the results.

**The real instance was in the SOURCE, not the test:**

```ts
else if (input.durationSeconds < PRODUCT_VIDEO_MIN_DURATION_SECONDS)
  errors.push('Video must be at least 5 seconds long.');   // <- literal
```

The comparison followed the constant; the message the customer reads did not.
Retune the limit and the app states a number it no longer enforces. Nothing
objected, because the test asserted the same stale literal — source and test
were self-consistently wrong, which is why it survived. The same shape existed
for the 150 MB size cap and the 15-second maximum. All three now interpolate.

### The tests, and a vacuous one written while fixing it

Rewritten with a mechanism/policy split (Deep Field's framing):

- **Mechanism** tests derive boundaries from the constants (`MIN - 0.1`,
  `MAX + 0.1`), so a retune re-baselines them automatically.
- **Policy** test uses deliberate bare literals — `5`, `15`, `150 MB` — because
  that is the product contract, not our tuning. When a limit changes, exactly
  one test should object.

The message test written first was **vacuous**, and the mutation that appeared
to prove it worked was the reason it hid. See DECISIONS, *"A duplicated-constant
defect can only be caught by reading the source"*, for the durable rule and the
two rules for writing that kind of guard. Short version: asserting the
returned string equals `` `...at least ${MIN}...` `` passes on the buggy code,
because at MIN=5 the interpolated and hardcoded strings are byte-identical.
Verified by reverting the source to a literal with MIN untouched — **all 8 tests
stayed green.**

Now checked three ways, and the outer two matter as much as the middle:

| Mutation | Expected |
|---|---|
| message reverted to a literal, constant unchanged | source test **fails** |
| constant retuned 5 -> 3, message left derived | only the **policy** test fails |
| constant wrapped in arithmetic (`Math.round(...)`) | **stays quiet** |

That third row is not ceremony: the first version of the check required the
identifier immediately after `${`, which fails on correct code the moment a
limit is divided to MB. A guard that false-alarms gets deleted by whoever hits
it next, so false-alarm-proofing is a durability property, not politeness.

### Also hardened: batching assertions that pinned nothing

Nine assertions in the Deep Field batching tests were upper bounds only —
`expect(imagesIn(b)).toBeLessThanOrEqual(18)` and similar. Every one is
satisfied perfectly by a chunker emitting one product per batch: the caps were
pinned, the packing was not. Added `expectSaturated()`: for every batch but the
last, pulling in the next batch's first item must have overflowed the image
budget or the product cap.

Mutation-tested against a deliberately degenerate chunker — baseline 8 passed,
mutant **3 failed** with *"had room for the next item — split was gratuitous"*.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **814/814 tests**, clean
`npm run build`.

## 2026-08-08 - SECURITY: a query parameter could disclose any hidden product

**Anyone could read a soft-deleted product by appending `?returnTo=/admin` to
its URL.** No session, no cookie, nothing. Reproduced against production on all
three archived products before the fix:

```
/shop/test-item-111-131                 -> 404
/shop/test-item-111-131?returnTo=/admin -> 200, full page, "Archived" badge
```

`?returnTo=/account` did the same. Any `draft` or `pending_payment` product was
equally exposed.

**The gate was `!visible && !returnHref`**, where `returnHref` came from
`safeReturnHref()` — which only checks that the string starts with `/admin` or
`/account`. It is a BACK-LINK VALIDATOR being used as an AUTHORIZATION CHECK.
Passing the check required knowing that `/admin` is a real path.

**Found by the Deep Field team**, in a port of this same code, and reported to
us. Their audit of their own 104 routes found this was the only instance of the
pattern there; the equivalent sweep is now recorded in DECISIONS as a rule.

**Fixed:** visibility requires a real signed-in session; `returnTo` now only
selects the back-link label and destination.

Two implementation details that matter:

1. **The check must exist in BOTH `generateMetadata` and the page body.** The
   metadata gate returns the correct 404 for a bare URL, but once a query string
   makes the route stream, the 200 shell commits before metadata resolves — only
   the body check actually stops content reaching the wire. Deep Field hit this
   first and passed it on; it would have been easy to fix only the obvious half
   and believe it was closed.
2. **Gated on ANY signed-in session, not admin.** A `returnTo=/account` link is
   a CUSTOMER returning from order history to a product they bought, which may
   since have been archived. Admin-only would have broken order history. Both
   sides settled on the same rule independently.

`generateMetadata` no longer destructures `searchParams` at all — a query
parameter must not influence disclosure, so it does not read one.

Verified anonymously against every archived product: bare URL, `?returnTo=/admin`
and `?returnTo=/account` all return **404**. Visible products are unaffected on
all three, and the "Back to Admin" link still renders.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **810/810 tests**.

## 2026-08-08 - Reconciliation feed gains image_count

`/api/integrations/deepfield/product-ids` now returns `image_count` per row.

It closes a real blind spot: a **partial image copy** is invisible to both of
the other signals. Presence matches (the id is on both sides) and `updated_at`
matches (a failed image copy does not move the watermark), so a product with
half its photos missing reconciles as healthy. The count is the only thing that
catches it without a full re-push.

Always an integer, never omitted — including when `images` is null or malformed.
The partner treats an absent field as "not comparable", so emitting it
conditionally would silently disable their drift check on exactly the rows most
likely to be broken. The `images` array itself is never emitted, only its length.

Verified against the real catalog: 128 rows, `image_count` summing to **974** —
exactly the image references delivered in the bulk import. Deep Field
independently pre-verified their side at 974 across the same 128 ids, so the
first run after deploy should report zero mismatches; a non-empty result will be
a real regression rather than a cold start.

**`updated_at` is emitted RAW from Postgres** — microsecond precision with a
`+00:00` offset, not millisecond ISO. That is now pinned with a comment at the
line itself, because the consumer persists a millisecond copy and the comparison
depends on `Date.parse` TRUNCATING the surplus digits rather than rounding.
Truncation is universal in practice but ECMAScript specifies only three
fractional digits; a rounding runtime would make roughly half the catalog
compare as permanently stale and drown real drift in false positives. Do not
"tidy" that line to `toISOString()` in either direction.

## 2026-08-08 - Daily marketplace price pushes: why they never ran, and four fixes

Owner: "eBay and Etsy price updates are not pushing." Investigation found the
scheduling was fine and three separate defects underneath it.

**The schedule was never the problem.** Both Netlify scheduled functions
(`netlify/functions/{etsy,ebay}-price-push.mts`) are deployed and correctly
registered — Etsy `15 11 * * *` (7:15 a.m. EDT), eBay `45 11 * * *` (7:45 a.m.),
both POSTing to the cron-secret-guarded route, both secrets present in Netlify.

**They had simply never run.** Zero `scheduled_price_push` rows in either
sync log, ever — and that log records a row even when the job SKIPS ("not
connected", "pushes disabled"), so zero rows means the route was never reached.
Netlify's own function log was empty against a 24-hour retention window while
that day's slot had passed six hours earlier. Most likely cause: production ran
the Aug 2 build until the 10:16 a.m. deploy, and the 7:15 slot passed three
hours before it. First genuine run is the following morning.

**eBay was also switched off.** `ebay_connection.price_push_enabled` was
`false` (the column default); Etsy's was `true`. Owner-fixed via the admin
toggle — no code change.

### Fix 1 — sold products were being price-pushed forever (eBay)

`pushPricesBatch` selects `sync_state IN ('published','out_of_date')` and
`planEbayPricePush` never checked **product status**. A sold product's listing
stays `out_of_date` permanently — it genuinely is out of date, it is just also
dead — so it was re-selected on every run. Its eBay offer is already withdrawn
(quantity pushed to 0 by auto-delist), and eBay rejects a price update on an
ended/zero-quantity offer with HTTP 400.

Measured: of 33 products that always failed, **32 were `sold` with
`last_pushed_qty = 0`**. Candidate pool now drops **124 → 88**, and all 36
removed are sold.

Keyed on **current product status**, deliberately, not by marking the listing
dead: relisting flips the product back to `available` and it becomes a candidate
again with no manual repair. Counted as `skipped`, not `blocked` — `blocked`
marks the whole run a warning, and a sold item is a normal non-candidate.

### Fix 2 — "139 failed" was 33 products retried, and nothing could back off

The manual button runs one bounded batch while the client polls to completion. A
failed listing keeps its old `last_pushed_price`, stays a candidate, and is
retried every poll; the UI sums failures across polls. 33 real failures became
**139 error rows in one run** (61 pushes actually succeeded).

`error_count` existed for exactly this but never moved, because the failure path
called `upsertListing(service, id, {})` — a literal **no-op patch**. It now
increments on failure and resets to 0 on success, and the planner skips listings
at `MAX_PRICE_PUSH_ATTEMPTS` (3). Self-healing: one good push clears it.

### Fix 3 — the cause was captured and then thrown away (both providers)

All 140 failure rows read `eBay API error (HTTP 400).` with no detail. That
string is `mapErrorResponse`'s fallback for a 400 whose envelope carries no
top-level message — and the failure recorder logged only `operatorMessage`,
discarding `err.detail`, the field both `EbayApiError` and `EtsyApiError`
document as *"redacted response detail — safe to store in a sync-log row"* and
which `mapErrorResponse` calls *"often the only place the SPECIFIC reason shows
up"*. Failures now persist status, code, errorId, category, the eBay/Etsy
response, plus offer id, SKU and attempted price.

### Fix 4 — Etsy parity

Etsy has the same three defects, inlined in `pushEtsyPriceCandidates` rather
than in a named function (which is why a search for `recordEtsyPricePushFailure`
found nothing — an earlier note that Etsy "may not log failures at all" was
wrong).

**Etsy is clean today for an accidental reason:** its auto-delist moves a sold
product's listing to `delisted`, which sits outside the price-push selection.
Verified live — 0 of its 90 candidates are non-available, versus 36 of eBay's
124. So Etsy is protected by a side effect of a different code path, not by
anything in its own planner. If that delist step ever fails, Etsy inherits the
identical failure mode silently. All three fixes applied there too.

### Verified after the fixes (owner re-ran both from the dev preview)

- **Etsy: 72 pushed, 0 errors**, plus 21 `shipping_tier` follow-ups (only the
  listings whose new price crossed a tier boundary).
- **eBay: 0 pushed, 1 blocked — and that is correct.** Recomputing every
  eligible listing's target price against `last_pushed_price`: **87 of 88 already
  match** (the earlier run pushed them before hitting the sold-item wall), so
  there was nothing to do. The 36 sold listings produced **zero** errors this
  time, against 139 an hour earlier.
- The 1 blocked is `antique-georgian-…-82`, held back by `isEbayWriteBlocked`:
  relisted manually on eBay and no longer attached to the app-managed offer. It
  is also the one genuinely stale price — **$861.29 stored vs $984.82 target** —
  and cannot be fixed from here; it needs reattaching on eBay.

13 new tests. Gate: `npx tsc --noEmit` clean, `npm run lint` clean,
**805/805 tests**, clean `npm run build`.

## 2026-08-08 - Hero carousels snap harder on touch devices

Owner: on phones and tablets, where the hero is scrolled with a finger, each
slideshow should settle into place more decisively.

Touch now drives the crossings with **smootherstep** (`t³(6t²−15t+10)`) instead
of the smoothstep used everywhere else. Both curves share exact endpoints, so
every position the rest of the component depends on — resting, flush, locked,
the inert/live thresholds, the CSS resting transforms — is identical either way.
Only the path between them differs: smootherstep has zero *acceleration* as well
as zero velocity at each end, so a pane holds nearer its locked position through
a longer stretch of scroll and then crosses faster in the middle (peak slope
1.875 vs 1.5). That difference is the "snap".

**Gated on `(pointer: coarse)`, not a width breakpoint.** The request was
specifically about finger scrolling, and that is what the media query asks. A
large tablet and a small phone both qualify; a narrow desktop window does not,
because it is still driven by a wheel — and a wheel arrives in fixed notches
where the same curve reads as sticky rather than snappy. The query is evaluated
live per frame with a `change` listener, so attaching a mouse or switching input
takes effect without a reload.

Verified by measurement, not by eye: on the mobile preset (touch emulated,
`pointer: coarse` true, 5 touch points) pane A's transform matches smootherstep
at all five sampled scroll positions to within 0.002; on desktop (`pointer:
coarse` false, 0 touch points) it matches smoothstep at all four. 13 new tests
pin the invariants both curves must satisfy — exact endpoints, monotonicity,
range, midpoint symmetry, zero end velocity — plus the properties that make the
touch curve different.

**Not verifiable here:** this browser's tablet preset (768x1024) does not
emulate touch — it reports `pointer: fine`, 0 touch points and a desktop UA — so
it takes the desktop curve in the emulator. Real tablets report `pointer:
coarse` and hit the same branch proven working on the mobile preset. Confirm on
a physical tablet; a resized desktop window will not show it.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **771/771 tests** (up from
758), clean `npm run build`.

## 2026-08-08 - Public contact mailbox moved to .com

`info@naplesestatejewelry.co` → `info@naplesestatejewelry.com` sitewide, so the
address customers see matches the domain they are on. Six occurrences in five
files:

- `components/layout/SiteFooter.tsx` — visible footer text + `mailto:`
- `components/account/AccountDashboard.tsx` — visible link + `mailto:`
- `app/[locale]/layout.tsx` — LocalBusiness JSON-LD `email`
- `app/[locale]/sell/[city]/page.tsx` — per-city LocalBusiness JSON-LD `email`
- `lib/order-owner-notification.ts` — `DEFAULT_ORDER_NOTIFICATION_EMAIL`

This reverses the mailbox half of the 2026-08-01 split (domain moved to `.com`,
email stayed on `.co`). Senders were already `.com`; now the inbound address is
too. Stale comments asserting "business mailboxes stay on the .co domain" were
corrected rather than left to mislead.

Verified in a clean production build: **zero `.co` info addresses** in compiled
output, 284 files carry `.com`, and the JSON-LD `"email"` is
`info@naplesestatejewelry.com` across all **264** prerendered pages.

**Two things this surfaced, both recorded in TASKS and neither resolved here:**

1. **Deliverability is unverified and cannot be verified from the code side.**
   The `.com` root MX points at Google Workspace (5 records confirmed live), but
   whether the `info@` mailbox/alias exists on `.com` is Workspace config. If it
   does not, every customer inquiry bounces — and so do new-order notifications,
   which use the same address.

2. **A pre-existing bug — since FIXED, see below.** The order-notification
   override never worked: the code read `ORDER_NOTIFICATION_EMAIL` (set nowhere)
   while every environment configured `ORDER_NOTIFY_EMAIL` (read by nothing).

**Follow-up the same day: the marketing Reply-To moved too.**
`chris@naplesestatejewelry.co` → `info@naplesestatejewelry.com`, so campaign
replies land with every other customer inquiry instead of a personal inbox.
Three occurrences: `lib/marketing.ts:181` (the live value),
`MarketingComposer.tsx:201`, and `MarketingSettingsPanel.tsx:110` (admin display
fallbacks, updated so the panel does not show a stale address).

Confirmed this default is genuinely live before changing it: `MARKETING_CHRIS_REPLY_TO`
is unset, and a read of the `marketing_settings` row shows it holds only
`mailing_address` — there are no sender-profile columns, so nothing overrides the
hardcoded value.

**Then the FROM address moved too** (owner, same day): campaigns now send from
`Chris at Naples Estate Jewelry <info@naplesestatejewelry.com>` instead of
`chris@naplesestatejewelry.com`. Safe because `naplesestatejewelry.com` is
Resend's verified sending domain — any local part on it sends, and this stayed
on that domain. Three occurrences: `marketing.ts:183` (live),
`MarketingComposer.tsx:198`, `MarketingSettingsPanel.tsx:107`.

The **display name stays personal** ("Chris at Naples Estate Jewelry"). That is
the whole distinction between this sender profile and `no_reply`; only the
address is shared now.

From and Reply-To are consequently the same address, making the Reply-To a
no-op by default (a reply goes to From when Reply-To is absent). Kept explicit
rather than deleted, with a comment saying why: the two are independent knobs,
and Reply-To is the one that can point at an outside or unverified mailbox,
since it is not constrained by the sending domain.

**No `chris@` and no `@naplesestatejewelry.co` address remains anywhere in
shipped code** — both verified zero in a clean production build.

**Order-notification env mismatch fixed.** `ownerNotificationRecipient()` now
accepts **both** `ORDER_NOTIFICATION_EMAIL` and `ORDER_NOTIFY_EMAIL`, so a
name mismatch cannot silently swallow the configured address again, and warns
when both are set and disagree. The function is exported so the behavior is
testable — 8 regression tests cover the previously-ignored name, precedence,
the warning, whitespace-only values, and the invariant that a recipient is
never empty.

Accepting both names had a consequence worth stating: `ORDER_NOTIFY_EMAIL` was
dead config, so making it live would have silently redirected order alerts to a
personal `@aol.com` inbox — the opposite of the `info@` consolidation happening
in the same session. It was therefore removed from `.env.local` (surgically:
39 → 38 keys, no other key touched, CRLF preserved, backup taken and deleted
after verification). **Netlify must be cleaned up by the owner** — not reachable
from here.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **750/750 tests**, clean
`npm run build`.

## 2026-08-08 - Pre-deploy customer-facing audit: form labels fixed, sync safety locked

Full customer-facing pass before deploy, driven from the browser rather than by
reading code.

**Fixed — 18 form controls had no accessible name.** A screen reader announced
the shop filters as bare "combo box" with no indication of what they filter.
`/shop` had **16** (search + 7 selects, rendered twice for the desktop rail and
mobile sheet); the homepage signup had **2** (name + email, placeholder-only —
a placeholder is not an accessible name: it is not exposed as one by every AT
and it vanishes on input). WCAG 4.1.2 / 3.3.2.

Fixed with `aria-label`, deliberately NOT `htmlFor`/`id`: the filter bar renders
twice per page, so ids would collide and produce a worse defect than the one
being fixed. The visible `<label>` elements were left alone — they are correct
visually, they simply were not associated. Homepage inputs also gained
`autoComplete="name"` / `"email"`. Verified live: **0 unnamed controls** on both
pages, and control geometry is byte-identical (255x44 / 319x44), so nothing moved.

**Locked — the Deep Field sync is provably inert until configured.** 14 new
tests covering the property this deploy depends on: with `DEEPFIELD_SYNC_URL` /
`DEEPFIELD_SYNC_TOKEN` unset, no fetch AND no database read happens (the config
check precedes `createServiceClient()`); one var alone is still inert; archived
products are never pushed; batching is 25; internal fields never appear in the
serialized body; and network, database, and non-2xx failures all resolve rather
than throw into an order capture.

**Verified clean, recorded so it is not re-audited:**

- Hero at rest: pane A full-bleed and unmasked, B and C parked offscreen and
  `inert`. At the locked end: C full-bleed and interactive, A and B inert at
  opacity 0. Reduced motion clears all three masks.
- Zero horizontal overflow at 375px across six scroll positions.
- 18 routes probed: all 200 or a correct redirect; `/nonexistent` returns a real
  404.
- Zero console errors; every network request 200/304.
- No heading-level skips on `/`, `/es`, `/shop`, `/checkout`, `/contact`, `/sell`.
- Every image has an `alt` attribute.
- **No secret VALUE from `.env.local` appears in the client bundle** — scanned
  all 71 client chunks against all 36 server-side keys by value, not by name.
  (`FACEBOOK_APP_SECRET` matches by NAME only, inside an admin error-message
  string. `SITE_URL` and `EMAIL_FROM` are public by definition.)
- Email end-state: **zero `.co` senders** in compiled output, 35 files carry the
  `.com` sender.
- The Deep Field token exists only in `next-app/.env.local`, which is gitignored
  (`next-app/.gitignore:37`); no `.env` file is tracked by git.

**Fixed — the owner's personal `@aol.com` address no longer ships in the public
client bundle.** `ADMIN_EMAIL` in `carousel/lib/carouselConfig.ts` was imported
by `carouselData.ts`'s `isCurrentUserAdmin()`, a client-side module, so the
literal address compiled into the browser bundle — readable by anyone viewing
source, harvestable by spam bots.

I initially recommended deferring this as too risky for deploy day, then checked
instead of assuming and reversed: that client check is the THIRD gate and the
weakest. `admin/settings/page.tsx` already redirects non-admins server-side on
`profiles.is_admin`, and `is_carousel_admin()` in the database enforces every
write. `AdminCarouselSettingsPanel` renders in exactly one place, behind that
server gate — so the email comparison was re-proving something already proven,
at the cost of publishing a personal address.

`isCurrentUserAdmin()` now reads `profiles.is_admin`, the signal the rest of the
app already uses. Correct in both directions under the live policy in
`supabase/admin-profile-read-policy.sql` (SELECT via `is_admin_user(auth.uid())`):
an admin reads their own row → true; a non-admin reads zero rows → false. The
constant is deleted, with a comment in its place saying why not to reintroduce
one — anything in `carousel/lib/` reaches the browser.

Verified: **zero occurrences of the address anywhere in `.next`**, and the
value-based scan now reports `ORDER_NOTIFY_EMAIL` clean. `carousel/sql/setup.sql`
is untouched and keeps the email database-side, where it never reaches a bundle.
Server gate re-confirmed: anonymous `/admin`, `/admin/settings`, and
`/es/admin/settings` all redirect to sign-in.

**Not verifiable without credentials:** that the panel still renders for a
signed-in admin. Flagged in TASKS as an owner check.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **750/750 tests** (up from
736), clean `npm run build` from scratch.

## 2026-08-08 - Black→white slideshow handover: gray wash and hard line both gone

Owner still saw a flat gray band with a hard bottom edge as the all-black
slideshow left and the all-white one arrived. Two distinct defects, both
measured before touching anything.

**1. The gray was the fade itself.** `opacity` applies to the WHOLE pane. Pane
A's backdrop is pure black and the frame behind it is white, so a
partly-transparent pane A does not read as leaving — it reads as a flat gray
rectangle. Measured at p=0.35: pane A occupied 27% of the frame at opacity 0.36,
compositing to a uniform `rgb(163,163,163)` with the photos washed out inside
it. No value of `FADE_TAIL` fixes this; black fading over white passes through
every gray on the way. The fade was being applied to an AREA when it needed to
be applied to an EDGE.

So the dissolve became spatial — `A_EXIT_DISSOLVE_PCT = 40`, a bottom-anchored
mask sized to reach past the arriving pane's top edge and on into the visible
band above it — and `FADE_TAIL` dropped 0.75 → 0.45, where it only takes out the
last of the pane at the very end. Pane A now sits at 1.00 opacity through
p=0.26 and 0.86 at p=0.30 (was 0.52), so it reads as a photograph rather than a
smear.

**2. The hard line was the ARRIVING pane's top edge, not the departing pane's
bottom.** Its feather was `(1 - e) * EDGE_FEATHER_PCT` — widest when the
arriving pane is barely on screen and narrowest mid-crossing, which is exactly
backwards, since mid-crossing is when the seam is most exposed. At p=0.35 it had
collapsed to ~2% of pane height (~25px) against a 326px band of high-contrast
gray. Now `4e(1-e) * 14`, peaking mid-crossing and still zero at both ends so
resting and locked panes stay full-bleed.

**A real bug surfaced while fixing this.** The mask code carried
`if (t2 > 0) … else …`, justified by a comment asserting "the phases cannot
overlap — PHASE_1_END is before PHASE_2_START". That is false and has been since
the crossings were deliberately overlapped so motion never stops:
`PHASE_2_START` is **0.39**, `PHASE_1_END` is **0.61**. For p in [0.39, 0.61]
pane B is arriving and departing at once, but got only one mask — so its top
feather snapped to zero the instant phase 2 opened. Measured as an instant
12.56% → 0 jump mid-crossing. The old 2% feather made it subtle; the new 14% one
made it obvious. Replaced `setEdgeFeather` with `setPaneMask(pane, topPct,
bottomPct)` emitting one gradient carrying both edges. Largest single-step change
in B's top feather across the whole crossing is now **1.46%** per 0.02 of scroll,
and `bTop`/`bBot` correctly coexist through the overlap.

Removed as dead: `EDGE_FEATHER_PCT`, `FEATHER_OVERLAP_SHARE`, `featherFor()`.
Their "the feather must stay inside the overlap" invariant belonged to the era
when arriving panes descended and could expose uncovered frame; with panes
rising, the departing pane covers everything above the arriving pane's top edge
for the whole crossing, so a wide feather always lands on a photograph. That
clamp was what capped the join at a 2–5% ramp — narrow enough to read as a line,
which is what the owner kept seeing.

Verified by measurement across p=0.20→0.70 in 0.02 steps (all three mask widths
monotonic, no discontinuity) and by screenshot at p=0.28 and p=0.35.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **736/736 tests**, clean
`npm run build`.

## 2026-08-08 - One-way product sync to Deep Field Gallery

Products now push from NEJ to **Deep Field Gallery**, a separate site with its
own database. One direction only, server-side only, and the sole credential
crossing the boundary is a shared bearer token — no Supabase key moves either
way, and NEJ never touches the Deep Field database.

**Initial bulk import, done first and verified before any code shipped.** 128
products (130 rows minus the two archived `test-item-*`) in 6 batches of ≤25,
974 images. All six returned HTTP 200, `failed: 0`, and the id reconciliation
was exact: 128 sent, 128 acknowledged, 0 missing, 0 unexpected, 0 remapped.
One transient `502` on a single image in batch 4 was cleared by re-sending that
product.

**Live hooks** (`src/lib/deepfield/{payload,sync}.ts`), wired into every path
that can change product state:

- `adminRevalidateProduct` / `adminRevalidateProducts` — the existing chokepoint
  Etsy and eBay already use, covering create/edit/archive/delete/bulk status.
- `paypal/capture-order` and `paypal/webhook` — the checkout sold-flip. These
  are **not** redundant: the flip happens inside the `capture_paypal_order`
  Postgres function, so no application code observes it and
  `adminRevalidateProduct(s)` is never called there. Hooking only the admin
  path would leave Deep Field advertising sold items as available.

Confirmed against the schema that no other path needs a hook — under the
no-reservation checkout, only `capture_paypal_order` writes product
`status`/`quantity`; denials, cancels, and refunds leave `products` untouched.

Three things worth recording as decisions rather than details:

1. **The field list is an allow-list, guarded twice.** A column added to
   `products` later is excluded by default rather than silently shipped to
   another company. A second assert against `DEEPFIELD_FORBIDDEN_FIELDS` throws
   rather than leaks, and the caller treats a throw as "skip this product".
2. **`price_label` is deliberately not sent.** It is a dead column — nothing
   renders it, every save writes null — but stale values survive on ~19 rows
   including `"$0.00"` on a product that sells for $450. Found while verifying
   pricing; sending it would have invited a wrong price on day one.
3. **Fail-closed on spot pricing.** ~60 of 128 products are spot-multiplier with
   no stored price at all — the price is a render-time computation. When live
   metal pricing is unavailable those ship a **null** price with a reason, never
   a fallback-rate guess, matching the rule `getMarketplaceSpotPriceError`
   already enforces for marketplace writes. Manual and sold-locked prices are
   unaffected, so a spot outage degrades instead of blocking.

`src/lib/pricing.ts` is imported rather than reimplemented, so the two price
paths cannot drift. Verified two ways: unit tests reproduce the live storefront
to the cent (`$5,489.17` / melt `$4,391.34` against a rendered `$5,489` /
`$4,391`), and a throwaway parity test confirmed the app module emits payloads
**byte-identical** to the one-off import script across all 128 products, so what
ships live is exactly what Deep Field already accepted.

Inert until `DEEPFIELD_SYNC_URL` and `DEEPFIELD_SYNC_TOKEN` are set on **NEJ's**
Netlify site (server-only, no `NEXT_PUBLIC_`). Nothing has been sent to
production Deep Field.

**`DEEPFIELD_SYNC_DRY_RUN=true`** added so a non-production environment can
behave exactly like production without side effects — it runs the whole path
(read, payload build, field-policy assert, batching, auth, HTTP round trip) and
tells the receiver to validate and discard. This matters because local dev
shares production's Supabase database: an admin save in dev is a real product
change, so testing the hooks against the live receiver would otherwise write
real rows and copy real images into the live gallery. Verified against the live
receiver — dry run returns `imageCopyMode: "dry_run"`, `copiedImageCount: 0`,
`wouldCopyImageCount: 9`; live returns the inverse. Only the exact string
`true` enables it, so a typo fails toward normal behavior rather than silently
disabling a production sync.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **736/736 tests** (up from
720; 16 new), clean `npm run build`.

See `project-docs/features/deepfield-sync.md`.

## 2026-08-07 - Departing slideshow fades out; black bar on the black→white handover gone

Owner: a solid black bar was left at the top of the frame as the all-black
slideshow scrolled out and the all-white one arrived.

**Diagnosed, not guessed.** Measured through the crossing: at p=0.50 pane A's
bottom edge sat at 25.6% while pane B's top was still at 8%, leaving an 8%-tall
band of pane A at the top of the frame at **full opacity**. The reason that band
reads as a bar rather than as a photograph leaving is that it is EMPTY: the
departing pane only travels `PANE_A_TRAVEL` (85%), and its ring left the top of
the frame long before, so the strip still in view is bare backdrop.

Two changes, both needed:

1. **The departing pane now fades over the tail of its exit** (`FADE_TAIL = 0.4`,
   so the last 40% of its travel). The band dissolves instead of sliding out. It
   starts late deliberately: for most of the crossing the arriving pane's
   feathered top still blends over a SOLID photograph, and only the empty
   remainder fades.
2. **The frame now paints the DOMINANT pane's backdrop, not always hero A's.**
   Fading the departing pane is useless on its own — whatever it vacates reveals
   the frame, and the frame was still mirroring the OUTGOING black directly above
   the INCOMING white slideshow. Following the dominant pane means the vacated
   strip already matches what is arriving.

Measured at the exact reported point (p=0.50): the strip's pane-A opacity went
**1.0 → 0.31** over a **white** frame instead of black, so it reads as a soft
wash rather than a hard bar. Across the fade: 0.83 → 0.50 → 0.31 → 0.20 → 0.01
as the strip shrinks 33% → 18% → 8% → 0.

**Checked the risk the second change introduces:** switching the backdrop on
dominance rather than blending could show a black→white jump if the frame were
ever visible at that instant. It is not — opaque pane coverage measured **100% at
every dominance flip** (p=0.295/0.305/0.315 and 0.685/0.695/0.705), so the switch
happens entirely behind the panes.

`FADE_TAIL` then went **0.4 -> 0.65 -> 0.75** on request, to start the fade
sooner so the leaving slideshow is nearly invisible by the time only its empty
tail is left. A LONGER tail means an EARLIER start, so opacity is lower once the
strip appears. Measured across the crossing:

| scroll p | exposed strip | opacity @ 0.4 | opacity @ 0.65 | opacity @ 0.75 |
|---|---|---|---|---|
| 0.30 | 57.2% | — | — | 0.764 |
| 0.35 | 45.0% | — | — | 0.601 |
| 0.40 | 33.1% | 0.83 | 0.51 | **0.441** |
| 0.46 | 18.5% | 0.50 | 0.31 | **0.265** |
| 0.50 | 8% | 0.31 | 0.19 | **0.167** |
| 0.53 | 0% | 0.20 | 0.12 | **0.105** |

Against the original 1.00 at p=0.50, the bar is now a faint tint — confirmed
visually at that scroll position, where the band is barely separable from the
white behind it. The trade, stated in the constant's comment: the departing
slideshow is already part-transparent mid-crossing while a third of it is still
on screen (~0.44 at p=0.40), so the handover reads as a CROSSFADE rather than one
layer sliding over another.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-07 - Home nav returns to the top when already on the homepage

Next's `<Link>` no-ops when its href matches the current route, so clicking Home
from the homepage did nothing and read as a broken button. It now scrolls back to
the top. That matters more here than on a typical site: the pinned hero means the
top is a real destination, not just a scroll position.

Applied to both the desktop nav link and the mobile menu link in `SiteHeader`.
The mobile one closes the menu first, then scrolls.

Details worth keeping:
- **Locale-agnostic.** The check uses the existing `normalizedPathname`, which
  already has the `/en|/es` prefix stripped, so it covers `/` and `/es` without a
  second code path. Verified on both — the ES click keeps the URL at `/es`.
- **Modified clicks are not hijacked.** Ctrl/Cmd/Shift/Alt clicks and non-primary
  buttons fall through to normal link behaviour, so "open in new tab" still works.
- **Honours `prefers-reduced-motion`** — jumps instead of easing.
- `MobileLink`'s `onClick` prop was widened from `() => void` to receive the
  event, since the handler needs `preventDefault`.

Verified in the browser: homepage 2600 -> 0 with the URL unchanged; `/es`
2400 -> 0 with `/es` preserved; mobile 2200 -> 0 with the menu closing; and the
regression case — clicking Home from `/shop` still NAVIGATES to `/` rather than
scrolling that page to the top.

The brand logo, which is also a home link, uses the same handler (added straight
after, on request) so all three home affordances behave identically. Verified:
logo on the homepage 2500 -> 0 with the URL unchanged, and from `/contact` it
still navigates to `/`.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-07 - Black swatch set on the three untagged carousel rows

Data fix to accompany the code fallback below, done through the admin panel so it
went through the normal save path rather than a direct write.

Set the Black background swatch on `carousel_selection` rows 11-13 in the UI
(DB positions 10-12): Vintage 14K Gold Oval Rolo Link, 10K Gold Semi-Solid Cuban
Link, 10K Gold Miami Cuban Link. `carousel_selection` now has **0 rows with a
NULL `bg_color`**, down from 3.

Rows were identified by matching the UI's row labels against DB positions rather
than trusting swatch order — an earlier attempt to identify them by climbing the
DOM was unreliable and collapsed four separate rows onto one product. Clicks were
confirmed registered before saving by comparing computed swatch styling against a
known-black row (`border: 2px solid rgb(115, 92, 0)`) versus an untouched one.

Verified after saving that nothing else moved: positions 0-9 kept their original
values (`#ffffff`, `#fbf8f2`, `#fbf7f2`, `#000000`), all three `selection_mode*`
stayed `manual`, visible counts and `show_price` unchanged, and both other
lineups untouched.

**Checked before saving, because the panel saves everything at once:** TASKS.md
warned that the DB held `random_gold_jewelry` / `random_silver_jewelry` and that
the first Save All Slideshows would flip both to `manual` and switch the
storefront off random draws. That flip had already happened — all three modes
already read `manual` — so the save was safe. That stale warning has been
removed from TASKS.md.

`carousel_selection_alt` still has all 10 rows NULL. Left as-is deliberately:
those are white-backdrop silver pieces, and the code fallback below now resolves
them from the product's own padding, so it is no longer a latent bug.

## 2026-08-07 - Curated carousel cards fall back to the product's own backdrop

Owner reported white padding around some black-backdrop photos in the hero, with
two neighbouring cards rendering correctly for comparison.

**Cause: three curated rows had no `bg_color`.** In `carousel_selection`,
positions 10-12 (`14k-oval-link-chain-necklace-01`,
`10k-semi-solid-cuban-link-6mm-chain-necklace-01`, `10k-cuban-link-chain-01`)
stored NULL. `Carousel.tsx` only sets `--card-bg` when `bgColor` is truthy and
the CSS falls back to the global white `--bg`, so a black-backdrop photograph got
white letterbox bars. The two correct cards (positions 8-9) had `#000000` set.

**Why nothing caught it.** A fallback that reads the product's own stored padding
already existed — `paddingBgForProductRow()` — and its comment describes this
exact symptom. But it was wired only into the RANDOM draw path, on an assumption
stated in `PRODUCT_PADDING_COLUMNS`: *"The curated query does not need them — a
curated entry stores its White/Black group on the selection row."* That holds
only as long as whoever adds a row sets the swatch. These three did not, and the
curated path had no safety net at all.

The data to resolve it was already present: all five products carry
`image_padding = "black"`, the same field the product pages use.

**Fix:** the curated query now requests `PRODUCT_PADDING_COLUMNS` and falls back
to `paddingBgForProductRow()` when the selection row has no opinion. Applied in
BOTH `src/lib/home-carousel-server.ts` (what the live hero reads) and
`carousel/lib/carouselData.ts` (the admin preview) so the preview cannot disagree
with the storefront. The resolver is per-image aware, which matters here —
`10k-cuban-link-chain-01` has an `image_padding_by_image` entry marking one
specific image white.

Verified against live data: the previously-NULL cards now render
`--card-bg: #000000` / `rgb(0, 0, 0)`, identical to the two that were already
correct. A curated row that sets the swatch still wins; only NULL falls through.

**Latent case also covered:** all 10 rows of `carousel_selection_alt` are NULL.
Invisible today because those are white-backdrop silver pieces, but the first
dark-backdrop item added there would have hit the same bug. It now resolves from
the product instead.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-07 - Final hold removed; the hero has no stationary stretch left

Owner: no pause at the third carousel before scrolling on to the page. That was
the final hold — `PHASE_2_END -> 1` was 0.08 of the runway with nothing moving.

`PHASE_2_END` is now exactly **1**, so C reaches flush on the same frame the
runway ends and the sticky frame unpins. C's ease-out and the page beginning to
scroll away now coincide, so on-screen motion is continuous: as C's own travel
decelerates, the whole frame starts moving instead.

The other two phase values were **solved rather than guessed**, because pinning
the end point while keeping both existing invariants (equal crossing lengths L,
overlap ratio 0.36) fully determines them:

```
PHASE_1_END = L,  PHASE_2_START = 1 - L,  overlap = 2L - 1
(2L - 1)/L = 0.36  ->  L = 1/1.64 = 0.61
```

So `PHASE_1_END 0.56 -> 0.61`, `PHASE_2_START 0.36 -> 0.39`, `PHASE_2_END
0.92 -> 1`. Both crossings remain exactly 0.61 long, overlap 0.22, ratio 0.361,
handover slope still 1.38/1.50 = 92%.

Measured tail of the runway, speed as a percentage of peak:

```
0.85:84%  0.867:85%  0.883:79%  0.9:75%  0.917:72%
0.933:63%  0.95:57%  0.967:47%  0.983:38%  1:26%
```

**Zero dead steps** (previously it flatlined to 0% from ~0.95 onward). It is
still moving at 26% of peak as the frame releases.

Confirmed C does still land flush and full-bleed: `translate3d(0px, 0%, 0px)`,
offset 0px, mask `none`, reached within ~40px of scroll past the nominal runway
end — the last few pixels of its travel now happen as the frame is releasing
rather than before it.

Note during this change `npx tsc --noEmit` reported an error in
`.next/dev/types/validator.ts`, a generated dev-cache file rather than source.
Clearing `.next` resolved it — the documented Turbopack stale-cache gotcha, worth
recognising before chasing a phantom type error.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-06 - Hero crossings made symmetric; handover dip largely removed

Owner reported the handovers still pausing slightly and the spacing between the
first, second and third slideshows looking inconsistent. Both were real and both
were measurable in the phase constants.

**The inconsistency was unequal crossing lengths.** Crossing 1 ran 0 -> 0.47
(0.47) and crossing 2 ran 0.36 -> 0.90 (0.54) — 15% longer, so the two handovers
moved at different speeds and the gap between slideshows changed from one to the
next. Now both are exactly 0.56.

**The pause was the overlap RATIO, not the overlap itself.** Smoothstep's
derivative is zero at both ends, so what matters is how far into its curve the
incoming crossing is when the outgoing one finishes. At the old ratio of 0.20 it
was still on the flat part — slope 0.97 out of a possible 1.50, ~65% — and the
dip was perceptible. At 0.36 it is 1.38/1.50, ~92%.

`PHASE_1_END 0.47 -> 0.56`, `PHASE_2_START` unchanged at 0.36,
`PHASE_2_END 0.90 -> 0.92`.

Measured over 60 samples of the full runway, speed as a percentage of peak:

```
0.017:3%   0.067:32%  0.117:64%  0.167:85%  0.217:98%  0.267:91%
0.317:80%  0.367:87%  0.417:90%  0.467:78%  0.517:84%  0.567:99%
0.617:94%  0.667:85%  0.717:80%  0.767:80%  0.817:74%  0.867:58%
0.917:26%  0.967:0%
```

After p=0.17 it never drops below 74%, including straight through the handover
band (87 / 90 / 78 / 84%). The only slow zones left are the ease-in from rest at
the start and C decelerating into the final hold at the end — both intentional.

Ring separation between the two crossings also converged: **68.4% vs 66.8%**, a
1.6-point difference (previously 62.4 vs 66.7, 4.3 points), so the spacing now
reads the same at each handover.

**Still present by design, flagged for the owner:** each arriving carousel's ring
leads and then returns to centre as it locks (the `4e(1-e)` ring pull), which
reads as a slight settle. That counter-motion IS the mechanism that tightens the
carousels vertically — softening it means giving back some of that tightening.
Likewise the final hold (0.08 of the runway) is what lets C sit composed before
the frame unpins.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-06 - Hero carousels pulled together vertically during a crossing

Owner: tighten the three carousels closer vertically, overlay them if possible.

This is a different axis from the pane-seam work below, and pane overlap could
never have achieved it. Each pane is full-frame with its ring centred, so
consecutive RINGS sit ~one frame apart no matter how far the panes overlap — the
photographs themselves never came near each other, which is what "tighten the
carousels" was about.

Measured first: a ring box spans **14.9%-85.1%** of the frame, so it is ~70% tall
with ~15% headroom either side. Two rings must therefore be closer than 70% apart
to overlay at all.

**A constant lift cannot reach that**, and the headroom is why: lift an arriving
pane's ring more than ~15% and it pokes into frame while its pane is still parked
below at rest. That ceiling bottoms out around 75% separation — just short of
touching.

So the pull peaks MID-CROSSING and is zero at both ends: `4e(1 - e)` is 0 at e=0,
1 at e=0.5, 0 at e=1. At rest and when locked the composition is exactly as
designed and nothing peeks; only while a crossing is running do the rings lean
toward each other. The departing pane's ring trails (pulled down), the arriving
pane's leads (pulled up), and B carries one term from each crossing.

Measured across the runway at `RING_PULL_PCT = 15`:

| | before | after |
|---|---|---|
| ring separation, crossing 1 | ~92% (min) | **62.4%** |
| ring separation, crossing 2 | ~92% | **66.7%** |
| overlap threshold (ring height) | 70.2% | 70.2% |
| arriving rings at rest | below frame | **116%** — still below, 16% margin |

Both crossings now dip under the ring height, so the photo bands genuinely
overlay rather than merely approaching.

Note the ring bounding box breathes by a few percent as the ring rotates (cards
are 3D-transformed, so the projected box changes), which is why these figures
carry a little noise. The per-card boxes are unusable for this — they project to
±3600% — so measure the ring box, never the cards.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-06 - Hero seam overlap widened, feather clamped to it

Owner could still see the transitions. Two changes, plus a real bug the first one
exposed.

`PANE_A_TRAVEL` **95 -> 85**: the arriving pane now overlaps the departing one by
~15% of a frame (~180px at 1200px) instead of ~5% (~60px).

`EDGE_FEATHER` **2rem -> 5.3% of pane height**, and re-expressed in percent
rather than rem so it lives in the same units as the overlap and cannot drift
with root font size. A wider, softer ramp is what actually stops the boundary
reading as a line; the extra overlap is what gives it room.

**The bug: the feather could exceed the overlap, and it always did so early in a
crossing.** The feather is widest as a pane STARTS arriving (`(1 - e) * WIDTH`)
while the overlap is smallest then (`e * (100 - PANE_A_TRAVEL)`) — they run in
opposite directions. Working it through, the feather exceeded the overlap for all
`e < 0.26`, spilling the fade past the departing pane onto backdrop near the frame
edge. An earlier check had missed this by comparing the feather against the
*maximum* overlap rather than the live one.

`featherFor(natural, e)` now clamps every edge to 70% of the overlap actually
available at that instant. Verified across 41 sample points spanning the whole
runway: **0 violations**. The clamp does real work — at p=0.13 it holds the
feather to 15px inside a 21px overlap where the uncapped value would have been
~49px.

Frame coverage re-measured after widening the overlap (the departing pane now
stops 15% short of clearing): **100% at every position, zero holes.**

**Honest limit, for the record:** the remaining visible transition is largely
content, not geometry. Slideshow A is a black-backdrop lineup and B is a
white-backdrop one, so the join is a genuine change of subject matter. Overlap and
feathering soften it; they cannot make two different backdrop colours read as
continuous. The levers left are curatorial (group lineups by backdrop so
neighbours match) rather than mechanical.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-06 - Hero crossings overlap; the mid-hero pause is gone

With the mount hitch fixed the remaining stutter was perceptual — the frame
genuinely stopped between crossings. Owner: overlap them so it never stops.

`PHASE_2_START` is now BEFORE `PHASE_1_END` (0.36 vs 0.47), so the second
crossing is already under way while the first finishes. There is no hold between
them; B sweeps THROUGH flush instead of resting there.

**The overlap has to be generous, for a non-obvious reason.** Smoothstep's
derivative is zero at BOTH ends, so merely butting the crossings
(`PHASE_2_START == PHASE_1_END`) hands over from a term decelerating to zero to a
term accelerating from zero — the velocity still touches nothing and it still
reads as a pause. The overlap is sized so t2 is already ~0.2 in when t1 reaches
1, where its derivative is substantial. Ratio to preserve if these are re-tuned:
`(PHASE_1_END - PHASE_2_START) / (PHASE_2_END - PHASE_2_START)` ≈ 0.2.

Measured pane motion per equal scroll step across the handover band (p 0.36-0.50):

```
4.48  3.96  3.79  4.02  3.83  3.88  3.52  3.38  2.91
```

Never below **54% of peak** — no stall. The only near-zero readings in the whole
runway are at p=0.017/0.033, which is the intended ease-in from rest at the very
start, not a mid-hero stop.

Re-verified the guarantees that the new geometry could have broken: frame
coverage is **100% at every scroll position with zero holes** (three panes now
move simultaneously in the overlap band), and nothing is ever frozen while
visible.

**Accepted tradeoff, stated plainly:** during the overlap band (~11% of the
runway) **3 rAF loops run** where 2 ran before, because all three crossing clocks
are active so the phase-based liveness test marks all three panes live — even
though only 1-2 are on screen. At rest it is still 1 loop, which is what the
offscreen-pause work was really for. Tightening this would need a
coverage-aware liveness test rather than a phase-based one; not worth the
complexity for an 11% band unless it shows up in profiling.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-06 - Hero stutter traced to slideshow C mounting mid-scroll

Owner still read a stutter between carousels after the runway was compressed.
Profiled instead of guessed: a scripted 240-frame scroll through the whole hero,
recording frame time against scroll progress.

**Result was unambiguous — one long frame in the entire scroll, and it was the
frame slideshow C mounted.** 41.4ms against a 16.7ms median (~2.5 dropped
frames), at p=0.146, with `cMountedAtProgress` reporting the identical 0.146.
Nothing else in the scroll exceeded the threshold, so this was not general jank
or the hold: it was one carousel's React render, ring construction and image
decode landing inside a crossing.

C armed from **inside the scroll handler** at `p > 0.12`, while B armed off the
critical path on idle/scroll-intent. That split made sense when the runway was
290svh and C's crossing was two screens away; at 110svh anyone who scrolls at all
reaches C almost immediately, so deferring it bought nothing and cost a hitch.

C now arms one idle callback after B — off the scroll path, and staggered so the
two mounts never share a frame.

Re-profiled on a cold load under identical conditions:

| | before | after |
|---|---|---|
| long frames in the scroll | **1** | **0** |
| worst frame | 41.4ms | 27.1ms (below the flag threshold) |
| median frame | 16.7ms | 16.7ms |
| C mounted during scroll | yes, at p=0.146 | no — before scroll starts |

Confirmed the earlier offscreen-pause work survives the earlier mount: all three
rings are now in the DOM from the start, but only **1 runs at rest**, 2 only
during a crossing, 0 frozen-while-visible. C mounts already paused, so mounting
it sooner costs nothing at runtime.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean (two warnings this
introduced — a stray `eslint-disable` and a missing `armedC` dep — were fixed
rather than suppressed), **720/720 tests**, clean `npm run build`.

## 2026-08-06 - Hero runway compressed to ~1 screen of scroll

Owner asked to compact all three slideshows into the hero. Clarified first, since
the readings differed materially — merging the three lineups into one ring,
layering three rings at once, or keeping the sequential handover but compressing
it. Owner chose to keep the handover and compress it hard.

Runway `290svh -> 110svh`. That is the only change: the runway is purely the
scroll BUDGET, and each pane still travels exactly one frame height, so shrinking
it speeds the choreography up rather than shortening it. The `PHASE_*` fractions
divide whatever budget is set, so they needed no re-tuning.

Measured on a 1206px frame: the whole handover now takes **1.17 screens of
scroll** (was ~2.9), and panes move at **2.14x scroll speed** (was roughly 1:1).
That ratio is the thing to feel out — the constant is a single number in the
`.home-hero-stack` height, documented in place with which direction does what.

Re-verified after compressing, because a smaller budget could have broken either
guarantee: frame coverage is **100% at every scroll position** (no holes — the
overlap still covers the departing pane's 5% remainder), and the offscreen-pause
work still holds at **1-2 loops matching the on-screen count, zero
frozen-while-visible**.

Also corrected three stale comments this run of changes had left behind, all of
which contradicted the code: the file header still said arriving panes "descend
from ABOVE" and instructed "keep them descending"; the `EDGE_FEATHER_REM` note
still claimed the panes "butt exactly" and treated `PANE_A_TRAVEL != 100` as
hypothetical when it is now 95; and the travel-cache comment still cited 290svh.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-06 - Hero handovers eased, holds shortened, seams overlapped

Owner: the handover "pauses", and the area between slideshows should be tighter,
overlapping slightly if needed. Three changes.

**The pause had two causes, and the less obvious one mattered more.** The holds
were long — 0.19 of the runway each against 0.31 crossings, so ~38% of the scroll
had nothing moving. But `t` was also used raw, so a pane travelled at constant
speed and then hit its clamp dead. That velocity discontinuity reads as a jolt
into the hold however short the hold is, so shortening alone would not have fixed
it. Added a smoothstep `ease(t) = t²(3−2t)` driving everything visual.

Measured velocity of pane B through crossing 1, per equal scroll step:

```
0.45 → 2.42 → 4.32 → 5.91 → 7.11 → 8.18 → 8.88 → 9.19 → 9.39 (peak)
     → 9.21 → 8.64 → 7.96 → 6.83 → 5.54 → 3.88 → 1.92 → 0.17 → 0
```

A clean bell: it accelerates away from rest and decelerates into the lock instead
of running flat and stopping dead. Phases retuned to `0.40 / 0.48 / 0.88`, cutting
dead scroll from **0.38 to 0.20** of the runway.

The eased values drive transforms and feathers only. The raw `t` still drives the
inert/live thresholds and the dominant-pane handover — those test which phase we
are in, and easing would only blur the boundary.

**`PANE_A_TRAVEL` 100 → 95** closes the join. The seam is
`t × (PANE_A_TRAVEL − 100)`, so 95 makes the arriving pane overlap the departing
one by ~5% of a frame (measured: 0 → −8 → −28 → −49 → **−60px** on a 1206px
frame, on both crossings). That overlap is the point: the arriving pane's
feathered top edge now blends over the outgoing PHOTOGRAPH rather than fading out
to backdrop, which is what made the join read as empty space.

At 95 the departing pane never fully clears the frame — it stops 5% short. That is
safe only because the arriving pane is flush and higher in the stack by then, so
the remainder is covered. **Verified rather than assumed:** frame coverage
measured at **100% across all 11 scroll positions**, no holes (a 1px sliver at
p=1 is sub-pixel rounding).

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-06 - Hero slideshows 2 and 3 now rise from below

Owner request: instead of the second and third slideshows descending from above,
they scroll up from the bottom "like normal". The hero now reads as one
continuous upward scroll — a pane exits up and the next rises to take its place.

Transforms: B is `(1 - t1) * 100 - t2 * PANE_A_TRAVEL`, C is `(1 - t2) * 100`
(previously `(t1 - 1) * 100 …` and `(t2 - 1) * 100`). The CSS resting transforms
for panes B and C moved from `translate3d(0,-100%,0)` to `+100%` to match what
the handler computes at t=0 — a mismatch there makes a pane jump on the first
frame after hydration.

**The feather had to change with it, and that was the substantive part.** The two
sides of a crossing are now different edges: the departing pane's BOTTOM leads it
out, the arriving pane's TOP climbs in. B takes `top` while rising and `bottom`
once it is leaving; the phases cannot overlap, so one mask at a time suffices.

`EDGE_FEATHER_REM` also had to drop from **9rem to 2rem**. At `PANE_A_TRAVEL = 100`
the panes now butt exactly — the departing bottom edge and arriving top edge
travel together, measured at a gap of **0 through both crossings** (1205 → 852 →
640 → 269 → 36 → 0 for A→B, and likewise for B→C). The old 9rem existed to make a
real uncovered gap read as backdrop; carried onto a 0-gap seam, the two feathers
combined washed ~290px of a ~1200px frame out to the backdrop — visible in a
screenshot as a pale band across the hero, the exact artifact the feather exists
to prevent. 2rem keeps a soft join without reading as a hole.

Verified by measuring the seam at 10 scroll positions (gap 0 throughout both
crossings), that masks switch correctly (B `top` → none while locked → `bottom`),
that C rests at 100% below the frame, and visually mid-crossing.

Noted for the record: DECISIONS previously recorded a rise-from-below variant
trialled and reverted on 2026-08-04. Flagged to the owner before implementing;
the direction has now been chosen deliberately, and the entry has been rewritten
so a future session does not "restore" the descending version from the old note.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-06 - Hero per-frame work trimmed (no behaviour change)

Follow-up to the pause fix below. Three pure-waste removals in the per-frame
path; none alters what is drawn, only how often the browser is asked to redo
work it has already done.

1. **Per-card `dataset` + `zIndex` written on change only.** `sample()` set
   `card.dataset.carouselFacing` and `card.style.zIndex` for every card on every
   frame — a style invalidation per card per frame for values that change a few
   times a second (the z-index is already quantised by its `Math.round`). Now
   compared against the last written value first. ~6 cards × 2 writes × 60fps per
   carousel becomes a handful of writes per second.
2. **The ring's `Animation` and its duration are cached.** `ring.getAnimations()`
   allocated an array every frame and `getComputedTiming()` ran twice. The
   Animation object is stable for its lifetime, so it is re-queried only when the
   cache is empty or the cached one has gone `idle` — which is exactly what a
   restarted or replaced animation looks like.
3. **`HomeHeroStack` caches the scroll `travel`.** It read `runway.offsetHeight`
   and `frame.offsetHeight` — two forced layouts — on every scroll frame, for a
   value derived purely from viewport units (`calc(100svh…) + 290svh`). Now
   measured once and invalidated by a `remeasure` handler on resize and on
   `prefers-reduced-motion` change.

All three caches are cleared with the window key, because the cards are
re-created for a new key and a stale cache would make the loop skip a write a
fresh card still needs.

Verified unchanged after the edits: the background sweep still moves (gradient
stops measured shifting 8.5% → 0%, 34.5% → 20.9% over 2s), card facings and
z-indexes still update over time with correct depth ordering
(`-1,-1,-1,122,168,196,198,173,130,-1,-1,-1`), pause behaviour holds at **1.51
average loops with zero frozen-while-visible**, and a dispatched `resize`
re-measures `travel` correctly with panes still returning to
`translate3d(0px, 0%, 0px)` at rest — proving the cache cannot wedge.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-06 - Hero slideshows: offscreen panes no longer animate

Owner reported a stutter on the second and third slideshows. Measured rather than
guessed, and the cause was that **all three carousels ran permanently** — at every
scroll position, whether on screen or not.

**The pause guard was dead, for two independent reasons.** `Carousel.tsx` paused
offscreen rings via an `IntersectionObserver`, but inside the pinned hero stack:

1. **`entry.isIntersecting` is `true` for a ZERO-AREA intersection.** Every pane's
   scene box grazes the viewport inside the sticky `overflow:hidden` frame, so it
   returned `true` for all three panes at every scroll position — measured, it
   never once returned `false`.
2. **With `threshold: 0` the observer only fires when `isIntersecting` flips.**
   Since it never flipped, the callback ran **exactly once per mount**. Probed
   directly: a `threshold: 0` observer fired 1 time across a full scroll, while a
   21-rung ladder on the same element fired 5 times with real ratios.

Either alone keeps every slideshow spinning forever, so both needed fixing.

**Fix, in two layers.** The observer now uses a threshold ladder (dense near zero,
where panes actually enter and leave) and gates on real `intersectionRect` area
instead of the boolean. That alone got 3.0 → 2.0 average loops, but not to 1: a
pane sliding from ratio 0.004 to 0 crosses no rung, so geometry cannot be made
airtight here. `HomeHeroStack` already knows exactly which panes are offscreen —
it applies the transforms — so it now drives a `paused` prop through `HomeHero`
into `Carousel`, derived from the same conditions that already set `inert`. State
is written **only on a transition**, so a full scroll costs a handful of
re-renders, not one per frame.

Measured across 11 scroll positions, clip-aware (intersecting each ring against
the frame's clip band, not just the viewport — the naive test reproduces the exact
`isIntersecting` false-positive that caused the bug):

| | before | after |
|---|---|---|
| average concurrent rAF loops | **3.0** | **1.55** |
| at rest (nothing crossing) | 3 | **1** |
| peak | 3 | 2 (only mid-crossing, where both panes really are visible) |
| frozen while visible | — | **0** |

One pane still spins briefly offscreen at p≈0.55: slideshow C arms at the very
start of its crossing, on the same threshold that already governs `inert`, so it
is spun up before sliding in rather than popping in frozen. That is intended.

Verified: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`, and the hero renders correctly (ring spinning, swept background,
overlay intact).

## 2026-08-06 - Pre-deploy sign-off for the email-migration batch

Batch boundary. Everything below dated 2026-08-05 ships together, and the deploy
is what restores outbound email — production still sends from `.co`, which is no
longer a verified Resend domain.

**What is in the batch:** the Resend `.co` → `.com` sending-domain migration (DNS,
code, and the Netlify `EMAIL_FROM` override), checkout form labels and
autocomplete, single-hop legacy-host redirects, homepage heading order, Spanish
chip units, an 11px floor on product-page label type, and a viewport cap on the
wishlist drawer.

**Verification run against a clean-from-scratch build** (`.next` deleted first,
not incremental):

| Check | Result |
|---|---|
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npx vitest run` | **720/720** |
| `npm run build` | exit 0 · **449/449 static pages** |
| Artifact | `BUILD_ID`, `server/`, `static/`, `prerender-manifest.json`, 58 prerendered `.html` |
| `next start` smoke | 38 route/locale combos all 200 (only `/es/` → 308, correct) |
| Legacy host | `.co/shop` → 301 `.com/shop`, single hop, no `/en` |
| Webhook carve-out | `POST .co/api/webhooks/resend` → **401**, not redirected |
| Compiled senders | zero `.co`; 19 files carry `.com` |
| DKIM / SPF / MX | all resolve on the authoritative nameserver |
| Workspace mail | root still **5 Google MX**, exactly **1 `v=spf1`** |
| Resend | `naplesestatejewelry.com` **Verified** |
| Repo hygiene | no stray artifacts; `.env` / `.next` / `node_modules` gitignored |

**Two caveats stated rather than glossed:** local builds ran on Node v24 while
Netlify pins Node 20 (no `engines` declared), so the green build is strong
evidence but not identical conditions; and a test send must be confirmed **in the
inbox**, because `p=quarantine` spam-folders DKIM faults silently rather than
erroring.

## 2026-08-05 - Wishlist drawer capped to the viewport

Found while diagnosing the small-text work, pre-existing. `CartDrawer` caps itself
with `max-w-[min(28rem,100vw)]`; `WishlistDrawer` used `w-full max-w-sm` (384px)
with **no viewport cap**, so on any screen under ~384px the panel was wider than
the screen.

That matters because the panel is *always mounted* and parked at
`translateX(100%)` rather than unmounted — a panel wider than the screen therefore
sits that much past the right edge and drags the document into horizontal scroll.
And because it is also `w-full`, it then measures against the document it just
widened, so the overflow feeds itself: at a 320px viewport it settled at 343px.

Changed to `max-w-[min(24rem,100vw)]`, mirroring the cart's idiom while keeping
the wishlist's own 24rem design width rather than adopting the cart's 28rem.

Verified across the boundary, in Spanish (the longer headings):

| Viewport | Wishlist | Cart | Page overflow |
|---|---|---|---|
| 320 | 320 (capped) | 320 (capped) | none |
| 375 | 375 (capped) | 375 (capped) | none |
| 420 | **384** (design width) | 420 (capped) | none |
| 1271 | 384 | 448 | none |

The cap engages below the design width and correctly disengages above it. Also
opened the drawer at 320px both empty and holding an item: full-width, nothing
clipped (`scrollWidth === clientWidth`), header count, thumbnail, 2-line title
clamp, price, and both footer CTAs all render.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-05 - Product-page small text lifted to an 11px floor

The last open audit finding. Product pages rendered **46 distinct text elements
below 11px at a 1271px desktop viewport**, and not only decorative chrome:
"Scrap gold value" and "Based on spot" at 9.3px, "This is your price" at 9.6px,
"Item #", the metal/length line, "Specifications", "Shipping & Returns" and the
trust ticks at 9.9px. For a buyer audience that skews older, price-context text at
9.3px is a real readability problem on the page that has to close the sale.

Floor set to **11px (0.6875rem)** — large enough to read comfortably, small enough
that these uppercase letterspaced labels still read as labels. Now **15 elements
under 11px, none of them product-page content**: what remains is footer headings
and button labels at 10.4–10.88px (`text-xs`), which are standard sizes.

Changed: 10 size tokens on `shop/[id]/page.tsx` (7 class tokens + 3 inline
`fontSize`), `.product-value-tile-label` and the inline twin feeding
`SpotRefreshPill` (the file's own comment says "keep the two in step" — only
raising the class would have split them), `ProductTrustSections`, and the
`related-product-chips` clamp.

**Three things went wrong on the way, all caught by measuring rather than looking:**

*Raising the chip cap did nothing.* At the ~244px container these cards get, the
preferred value already resolved to 9.9px — below the old cap, not clamped by it.
The slope is the lever that moves the common case, so `2.69cqi -> 3.13cqi`. The
lower bound was deliberately left alone: it is what lets the pills shrink instead
of wrapping, and never wrapping is a hard requirement. Confirmed the change is an
improvement at both ends — 11px vs 9.9px on desktop, 7.37px vs 6.81px in the
tightest 4-up case — with one chip row at every width in both locales.

*A Spanish-only tile overflow.* The spot pill's label was `whiteSpace: nowrap`
inside `minmax(0, 1fr)` grid tracks, so "BASADO EN SPOT" punched straight out of
its track once enlarged. `nowrap` removed from the label; the price below keeps it,
because a number must not break. English never showed this — "Based on spot"
happens to fit.

*A real regression I introduced.* Raising the `price-update-ticker` floor from
0.5rem to 0.625rem pushed the whole document into horizontal scroll at 320px in
Spanish: that line is `whiteSpace: nowrap` so the countdown does not reflow every
second, and "ÚLTIMA ACTUALIZACIÓN … ACTUALIZA EN …" only fits at 8px there. The
floor is back to 0.5rem and the ceiling keeps the raise, so wider viewports still
gain. Found by binary-searching the DOM for the element whose removal cleared the
overflow — the first two suspects (value tiles, then the off-canvas drawers) were
both symptoms of a wide document rather than its cause.

Verified at 320 / 375 / 768 / desktop in **both locales**: no page overflow, value
tiles still side by side and unclipped, chips still one row.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build`.

## 2026-08-05 - Netlify EMAIL_FROM moved to .com (deploy blocker cleared)

`lib/marketing.ts:173-176` resolves the no-reply sender as
`MARKETING_NOREPLY_FROM || EMAIL_FROM || RESEND_FROM || <code default>`, so an env
override wins over the corrected default. Netlify held
`EMAIL_FROM=noreply@naplesestatejewelry.co` in **all five deploy contexts**
(Production, Deploy Previews, Branch deploys, Preview Server & Agent Runners,
Local development). Marketing campaigns would therefore have kept sending from the
now-unverified `.co` domain and failed — silently, and only for marketing, since
every transactional path uses a hardcoded literal that is already `.com`.

Set to `Naples Estate Jewelry <noreply@naplesestatejewelry.com>`, matching the code
default exactly so behavior is identical whether the variable stays or is removed
later. The display-name form was chosen deliberately after confirming
`marketing.ts:246` passes the value straight to Resend's `from`, the same shape the
transactional literals already use.

Verified byte-exact in the field before saving (55 chars, no `.co` substring, key
unchanged) and confirmed across all five contexts afterward.

The rest of the precedence chain was checked rather than assumed: filtering the
Netlify env list showed **no** `MARKETING_NOREPLY_FROM`, `RESEND_FROM`, or
`MARKETING_CHRIS_FROM`, so nothing else can override. The only other marketing
variable is `MARKETING_TRANSPORT=direct`. `MARKETING_CHRIS_REPLY_TO` is unset too,
so the intentional `.co` Reply-To default stands.

`.env.local` was updated to match in the same session so local previews behave like
production. Because it holds secrets, it was edited surgically rather than read
into context: a backup was taken outside the project, a single regex replaced only
the `EMAIL_FROM` line, and the result was verified by diffing against the backup —
**exactly 1 of 83 lines changed**, all 36 keys intact, no BOM introduced, CRLF
preserved. The backup was then deleted rather than left sitting around with
credentials in it.

The parse was verified through `@next/env`, the loader Next itself uses, because
the value is unquoted yet contains spaces and angle brackets: it resolves to the
exact 55-character string with no stray quotes. That check also confirmed locally
what the Netlify list showed — `MARKETING_NOREPLY_FROM`, `RESEND_FROM`, and
`MARKETING_CHRIS_FROM` are all unset, so nothing shadows it.

One caveat worth remembering: the Netlify change applies to the **next deploy**,
not the currently-running build, which still carries `.co` hardcoded in its
transactional senders.

## 2026-08-05 - Spanish spec chips now use localized length units

Found in the production-build pass. On a Spanish product page the spec table read
`Largo 7.75 pulg` while the related-strip chip directly beneath it read `7.3in`,
and ring sizes read `Sz 7` rather than `Talla 7`. `formatLengthChip`
(`lib/product-spec-chips.ts`) hardcoded `in`/`Sz` and took no locale argument.

It now takes `isEs` and mirrors the mapping the product page's spec table already
performs (`shop/[id]/page.tsx:366`: `in` → ` pulg`, `Size:` → `Talla: `). All
three callers pass it — `ProductCard`, `ProductListRow`, `RelatedProductsStrip` —
each of which already had `isEs` in scope.

**`formatWeight` was deliberately left alone.** The tempting change is to switch
its `en-US` to `es-ES`, but that would print `53,91g` on a chip sitting beside a
spec table that renders `53.91 gramos en total`. The site's Spanish copy uses
period decimals throughout, so localizing the separator would have created a new
inconsistency rather than removing one. The `g` unit is identical in both
languages, as are `mm` and `K`, so length and ring size were the only gaps.

**The layout risk was the real work here.** `pulg` is four characters against
`in`'s two, and `Talla 10.5` is far longer than `Sz 10.5` — against a standing
requirement that these chips never wrap to a second line. Verified by measuring
chip row counts rather than eyeballing:

- Spanish product page at **320px**: all four cards one chip row, no clipping, no
  page overflow, chips shrunk to 9.92px by the container query.
- Spanish at **768px** (4-up, 152px cards — the narrowest per-card case): all one
  row, unclipped.
- Spanish shop grid at 320px with the worst case `Talla 10.5`: one row, unclipped.
- English at desktop measured before and after: identical (`7.3in`, one row), so
  the change is Spanish-only.

Confirmed the original defect is gone: spec table `Largo 7.75 pulg` now matches
chips `7.3 pulg / 6.8 pulg / 6 pulg / 24 pulg`, with zero English units left.

Gate: `npx tsc --noEmit` clean (which is also what proved no caller was missed),
`npm run lint` clean, **720/720 tests**, clean `npm run build`.

## 2026-08-05 - Legacy-host redirects collapsed to one hop; homepage heading order fixed

**The redirect bug was not where the audit first said it was.** The finding was
attributed to `netlify.toml:84`, but that rule targets `/:splat` and contains no
`/en` — and a search confirmed one `netlify.toml`, no `_redirects`, and no `/en`
in any redirect target. A discriminating probe against production settled it:

| Path | In proxy matcher? | Production redirect target |
|---|---|---|
| `/robots.txt` | excluded | `.com/robots.txt` ✓ |
| `/sitemap.xml` | excluded | `.com/sitemap.xml` ✓ |
| `/shop` | **included** | `.com/`**`en`**`/shop` ✗ |
| `/about` | **included** | `.com/`**`en`**`/about` ✗ |

Only proxy-matched paths gained the `/en`. **`proxy.ts` runs before the Netlify
redirect**, rewrites `/shop` → `/en/shop`, and the netlify rule then splats the
already-localized path; next-intl 307s the `/en` straight back off. Two hops for
every legacy link, defeating the "hop once, never twice" intent documented at
`netlify.toml:36` and `:65`. This was live in the current code, not a stale-deploy
artifact.

Fixed at the source: `proxy.ts` now 301s the four legacy hosts
(`naplesestatejewelry.co`, `www.` variant, `naplesantiquesllc.com`, `www.`
variant) to the canonical `.com` origin **before** the locale rewrite. Ordered
ahead of `legacyRedirect()` so retired-path and locale rules are then evaluated
once, on `.com` only.

Netlify's host rules were deliberately left in place. Paths outside the proxy
matcher never reach the new code and keep using them — which is required, because
the `.co/api/*` carve-out must stay a **200 rewrite**: webhook POSTs from Resend,
PayPal, and eBay do not follow 301s.

Verified against the running app by sending legacy `Host` headers. Every legacy
host now emits a single 301 straight to `.com/<path>` with no `/en`; query
strings survive (`/shop?sort=price`); `/es/shop` is preserved. The canonical host
and `localhost` are unaffected (200). Critically, **no `/api` path redirects** —
`POST .co/api/webhooks/resend` still returns 401 (signature rejection intact),
eBay 400, metal-prices 200, so the webhooks are safe.

**Homepage heading order.** The outline was `H1,H3,H3,H3,H2,…` — the three intro
cards ("We Buy Gold", "We Sell Jewelry", "Direct Contact") were `h3` with no
parent `h2`, so heading-based screen-reader navigation implied a section that did
not exist. They are top-level page sections, so they are now `h2`. Size is
carried by `text-xl`, so this is semantic only — verified computed font-size is
still 20px and the order is now `H1,H2,H2,…` with **zero level skips**.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, clean
`npm run build` (dev server stopped first, per DECISIONS.md).

## 2026-08-05 - Checkout form fields given real labels and autocomplete

Found during a pre-deploy customer-facing audit. On `/checkout`, **9 of 12 form
controls had no programmatic label**: the markup was
`<div><label class="form-label">Phone *</label><input type="tel"></div>` — a
sibling `<label>` with no `htmlFor`, not wrapping the input. `input.labels.length`
was 0 for name, phone, email, street, apt, city, state, ZIP, and country, so a
screen reader announced "edit, blank" on the payment page, and clicking a visible
label did not focus its field.

Fixed by adding `id`/`htmlFor` pairs (`checkout-name`, `checkout-phone`,
`checkout-email`, `checkout-address1`, `checkout-address2`, `checkout-city`,
`checkout-state`, `checkout-zip`, `checkout-country`) — matching the naming
already used by `checkout-confirm-info` and `checkout-delivery-method`.

Also added the two missing `autoComplete` values: **`name`** and **`tel`**. Every
address field already had one, so browser autofill worked for email and the whole
address block but stopped dead at the two fields most likely to be typed on a
phone. That is WCAG 1.3.5 and, more practically, friction at the point of sale.

The ZIP field's existing `aria-invalid` / `aria-describedby` / `role="alert"`
error wiring was left intact.

**Scope was checked, not assumed.** `CheckoutClient.tsx` had 9 `form-label`
occurrences against 1 `htmlFor`. The contact, free-evaluation, and sign-in forms
were each measured in the browser and were already fully labeled with correct
autocomplete — so this was isolated to the single highest-stakes page, not a
repo-wide pattern.

Verified in the browser on the running app, both locales: 12/12 controls labeled,
0 missing autocomplete, **no duplicate ids**, and `label.click()` now moves focus
to the matching input. The Local Pickup path (which conditionally unmounts the
address block) was re-checked and yields 6 controls, 0 unlabeled, no duplicate
ids. No console errors. Rendering is visually unchanged — this is a semantics
fix only.

Gate: `npx tsc --noEmit` clean, `npm run lint` clean, **720/720 tests**, and a
clean `npm run build` (dev server stopped first this time, per DECISIONS.md).

## 2026-08-05 - Resend sending domain moved from .co to .com

Resend's account is on the **Free plan, which allows exactly one sending
domain**, so this was a swap, not a coexistence: `naplesestatejewelry.co` had to
be deleted before `naplesestatejewelry.com` could be added. Owner performed the
delete (the type-to-confirm dialog is an irreversible action and was declined by
the permission layer for the agent). New domain id
`bd08d8e7-ca8d-47a5-b28e-d8d608cd772c`, us-east-1, **Verified** — "ready to send
emails" — about 15 minutes after the records went in.

**Three DNS records added at GoDaddy** (16 → 19 records), all verified against
the authoritative nameserver `ns29.domaincontrol.com`, not just GoDaddy's UI:

| Type | Name | Value | Priority |
|---|---|---|---|
| TXT | `resend._domainkey` | `p=MIGfMA0GCSqGSIb3…wIDAQAB` (216-char RSA key) | — |
| MX | `send` | `feedback-smtp.us-east-1.amazonses.com` | 10 |
| TXT | `send` | `v=spf1 include:amazonses.com ~all` | — |

**Two hazards were live here, and both were avoided deliberately.**

*The root SPF.* `.com` already carries a root `v=spf1` pointing through
GoDaddy's merge indirection (`dc-aa8e722993._spfm`) to `_spf.google.com`. A
second root `v=spf1` is a permanent `permerror` that would have broken the live
Google Workspace mail. Resend's default Custom Return-Path of `send` puts its
SPF on `send.naplesestatejewelry.com` instead, so the root was never touched —
confirmed after the fact: root still resolves to exactly one `v=spf1`.

*The receiving MX.* Resend also displays `MX @ inbound-smtp.us-east-1.amazonaws.com`
priority 0 under "Enable Receiving" (toggled off). **It was deliberately not
added.** At the root with priority 0 it would outrank all five Google Workspace
MX records and hijack every inbound message for the domain, killing `info@`.
Post-change verification confirms the root still has exactly the five Google MX.

**Manual setup was used over Resend's "Auto configure"** precisely because
auto-configure takes an OAuth grant to write DNS and such tools can rewrite the
root SPF — the one thing that had to stay untouched here.

**DMARC alignment checked, because it matters at `p=quarantine`.** A wrong DKIM
record fails *silently* (delivered to spam, no error). DKIM signs as
`naplesestatejewelry.com`, and the return-path `send.naplesestatejewelry.com`
shares the organizational domain, satisfying `aspf=r`. Both should pass. The
DKIM value was taken from the `aria-label` on Resend's copy button — the visible
table text is middle-truncated with `[…]` and would have been guesswork.

**Code: From addresses moved to `.com`; Reply-To deliberately did not.** A From
address must sit on the verified sending domain or the send fails. Reply-To has
no such constraint, so it stays on `chris@naplesestatejewelry.co`, a mailbox
known to be live. Changed: `api/inquire`, `api/contact-message`, `lib/marketing.ts`
(both sender profiles), `lib/order-owner-notification.ts`, `lib/order-invoice-mailer.ts`,
`api/admin/orders/[id]/email-update`, and the admin display fallbacks in
`OrderDetailPanel`, `MarketingSettingsPanel`, `MarketingComposer`.

Customer-facing receipts and fulfillment updates gained
`replyTo: 'info@naplesestatejewelry.com'` (owner confirmed that mailbox is live).
They previously had no Reply-To at all, so customer replies went to an
unattended no-reply address.

**Contact/display addresses were left on `.co`** — the footer mailto, account
dashboard, and schema.org `email` fields. Those are live mailboxes and are not
senders; the standing rule against rewriting them still holds.

⚠️ **`lib/marketing.ts` reads `MARKETING_NOREPLY_FROM` / `EMAIL_FROM` /
`RESEND_FROM` before falling back to the code default.** If any of those is set
to a `.co` address in Netlify, marketing sending still breaks after deploy. Not
checkable from here — Netlify is authoritative and `.env.local` is stale.

The Resend webhook survived the domain deletion (it is account-level) and is
still Enabled, but still points at `https://naplesestatejewelry.co/api/...`.
That keeps working: `netlify.toml:78-81` serves `.co/api/*` as a **200 rewrite,
not a redirect**, which is exactly why that carve-out exists. Re-registering it
on `.com` stays optional cleanup.

Tracking metrics were **not** re-enabled. On `.co` click/open tracking was on,
but Resend now implements it as a `links.` tracking subdomain that redirects
every link in every email — including receipt links — through it, and it needs
another DNS record. That is a behavior change beyond a domain swap, so it was
left for the owner to decide.

Verified: `npx tsc --noEmit` clean, `npm run lint` clean, `npm run build` clean,
plus authoritative-DNS checks of all three new records and of the untouched root
MX / root SPF / DMARC.

**Email is down until this is deployed** — the code still shipping in production
sends from `.co`, which is no longer a verified domain. Checkout is unaffected:
`order-finalize.ts` catches send failures and `order-owner-notification.ts`
never throws. Missed receipts re-send from Admin → Orders.

## 2026-08-05 - Fourth Google review added (Cristian Reatiga)

Owner supplied a new 5-star Google review; added verbatim to
`src/lib/testimonials.ts`, so the homepage section and the product-page band
both pick it up from the one list.

The trailing emoji are kept. The file's rule is verbatim, and stripping them
would be editing a customer's words — flagged to the owner rather than decided
silently. Not a Local Guide (profile reads "1 review · 1 photo"), so the meta is
"Google review". The Spanish string is our translation, as with the other three.

**The review could not be retrieved automatically.** Browser navigation to
Google was denied by the pane, `WebFetch` on the Maps listing returned no review
text (Maps renders reviews client-side), and a web search surfaced only
paraphrases of two reviews already on file. The Business Profile dashboard needs
an authenticated session. Rather than paste a search snippet — a paraphrase
attributed to a named customer — the text was requested from the owner. Worth
remembering next time: **Google review text is not machine-readable from here;
ask for it.**

**Layout consequence, fixed.** The section was a hardcoded 3-up, so a fourth
card became an orphan on its own row. Column counts are now pinned to 1 / 2 / 4
(`.testimonial-grid`) — dropping the shared auto-fit's 3, which it chose in the
~850-1150px band. Measured: 375px → 1+1+1+1, 952px → 2+2, 1160px and 1440px →
4. No orphan and no overflow at any of them. The ladder assumes an EVEN count;
a fifth review brings the orphan back.

Verified in both locales and on a dark product page, where the new card still
gets the `product-light-surface` reset (quote at 17.12:1 on white).
`npx tsc --noEmit`, `npm run lint`, 720/720 tests, 449-page build.

## 2026-08-05 - Thumbnail-rail chevrons lose their square frame

Owner request: remove the square border around the two chevrons either side of
the product-page thumbnail lineup. They are now bare glyphs.

The white fill went with the border, not just for looks — on a dark product page
it printed a white square either side of the rail. The 40px box is kept as the
TAP TARGET, so nothing about what you can hit changed; only the frame is gone.

Feedback moved from a border/background swap to a scale (1.15 on hover, 0.92 on
press, disabled under reduced motion). That reads the same whether
`--color-primary` is the deep gold of a light page or the light gold of a dark
one — a colour-shift hover would have had to be written twice.

Verified: computed border `0px`, background transparent, tap target still
40×40, both buttons still navigate, and the chevron sits at 12.37:1 on a dark
page. `npx tsc --noEmit`, `npm run lint`, 720/720 tests, 449-page build.

## 2026-08-05 - Swipe the product photo; edge bars are tablet-and-up only

Owner request: drop the side bars on mobile and let the visitor swipe the main
image instead; keep the bars on tablet, and give tablet the swipe too.

- **Bars hide below 768px.** A phone frame is only ~344px wide, so two 44px bars
  claim a quarter of it permanently; a swipe costs no space at all. From 768px
  the bars return and run alongside the swipe.
- **Swipe changes photo**, left for next and right for previous, with a
  threshold of `max(40px, 12% of the frame)` so the gesture feels the same on a
  344px phone frame and a 576px tablet one.
- **Touch pointers only.** A mouse drag stays a plain click, so the lightbox,
  text selection and the existing cursor-proximity bar reveal are untouched.
- `touch-action: pan-y pinch-zoom` on the frame: horizontal gestures reach the
  handler while vertical scrolling AND pinch-zoom stay with the browser. `none`
  would take all three; `auto` would let the browser eat the horizontal drag.

Two details that decide whether this feels right:

- A swipe must not also open the lightbox. The browser still fires a click after
  the gesture, and to that handler a swipe is indistinguishable from a tap, so a
  drag sets a one-shot suppression flag.
- That suppression covers ANY drag over ~10px, not just a committed horizontal
  one. Browsers usually swallow the click themselves once a touch turns into a
  scroll, but relying on that left a vertical drag opening the lightbox in
  testing — worth not depending on.

Direction commitment needs the drag to be both >10px sideways and more sideways
than vertical, so a page scroll that starts on the photo still scrolls.

Verified by dispatching real pointer sequences. Mobile (388px): swipe left →
next, swipe right → previous, 20px drag → nothing, vertical drag → nothing and
no lightbox, plain tap → lightbox. Tablet (820px): bars visible at 44px, bar
click still navigates, and both swipe directions work. Boundary exact — bars
hidden at 767px, present at 768px. Desktop (1440px): a mouse drag does not
navigate and the proximity reveal still tracks. `npx tsc --noEmit`,
`npm run lint`, 720/720 tests, 449-page build.

## 2026-08-05 - Gallery bars read on any photo, not just the first one

Owner report: from the second photo on, the photo appeared to be painted over
the two side panels.

**The bars were never underneath.** Hit-testing at the bar's centre returned the
chevron, and the bars carry a z-index while the images carry none. What actually
happened is that the bar's tint was chosen from the frame's PADDING colour,
while the bar sits mostly over the PHOTO — and from the second image on those
two routinely disagree. Measured on the rope chain: frame padding `rgb(0,0,0)`
(so the bar picked a white scrim) with a photo whose backdrop is
`rgb(239,237,232)`. The white scrim vanished over the cream photo and survived
only in the black padding bands above and below it, which reads exactly like the
photo covering the panel.

**Fix: one scrim that needs no knowledge of what is behind it.** It moves the
backdrop in both directions at once — `backdrop-filter: blur(2px)
brightness(0.82)` darkens light content while `rgba(255,255,255,0.16)` lifts
dark content. Composites measured near 205 over a cream photo and near 41 over
black, so the strip is a clear translucent band either way. The chevron is white
with a dark halo for the same reason: one treatment that survives both. The
`data-tone` attribute and its light/dark scrim pair are gone, along with the
gallery's `isDarkProductBackground` import — there is nothing left to guess.

The blur is doing real work beyond visibility: content behind the panel is
softened, which reads as "this is an overlay" rather than part of the photo.

z-index raised 10 → 30 as explicit headroom over every layer in the frame
(both gallery images, the cross-fade layer, the video iframe).

Verified across the cases that previously disagreed: photo 1 of a black-padded
product (black padding + black photo), photo 2 of the same product (black
padding + cream photo — the reported case), a light-padded product's photo 1
(cream + cream), and its lifestyle photo (cream padding + mid-dark photo). The
bar is a continuous full-height translucent strip in all four, and hit-testing
confirms it stays on top. `npx tsc --noEmit`, `npm run lint`, 720/720 tests,
449-page build.

## 2026-08-04 - Homepage announcement bar holds one line

Owner request: on a phone the bar broke onto two lines and the strip doubled in
height. It must never wrap; the text shrinks to fit instead.

It was `flex-wrap` at a fixed 0.62rem. It is now `nowrap` with a fluid size,
`clamp(0.4rem, 1.934vw + 0.013rem, 0.62rem)`. Letter-spacing stays in `em`, so
the generous 0.22em tracking — about a third of the strip's width at full size —
shrinks with the type instead of being what forces the break. Bar height on a
375px phone: **55px → 31px**.

Two things only measurement would have caught:

- **Spanish is the binding case**, not English ("Recogida local gratis en
  Naples"). A ramp fitted to English overflowed Spanish by 14px at 320px. The
  clamp is fitted to Spanish; English simply carries more slack (35px vs 9px at
  320).
- **The third item's reveal point had to move from `sm` (640px) to 780px.** At
  700px the Spanish trio needs ~727px of text and overflowed by 49. Revealing it
  earlier would force the other two to shrink to accommodate it, which is a worse
  trade than showing it slightly later.

Measured, both locales, one line and no overflow at every width: 320, 375, 430,
700, 780, 1440. Slack at the tightest points — ES 320: 9px, ES 375: 13px,
ES 430: 16px, ES 780 (three items): 14px. `npx tsc --noEmit`, `npm run lint`,
720/720 tests, 449-page build.

## 2026-08-04 - Dark product pages: unreadable text on the light cards below the fold

Owner report, with a screenshot of the Spanish reviews band on a dark-theme
product page: the review text was barely visible.

**Cause.** A product whose first photo is shot on black flips four colour tokens
to a dark palette on `<main>`. That is correct for content sitting on the black
page — but two components below the fold paint their OWN light background and
still inherited the dark palette's near-white text:

- the related-product cards (`--color-surface-container-lowest`, i.e. white)
- the review cards (`bg-white`)

So `#f2f2f0` text landed on `#ffffff`. Measured contrast **1.12:1** on every
card title and every review quote — effectively invisible. (The screenshot
looked grey-on-black rather than white-on-white because it caught the cards
mid-reveal, while the whole card was still fading up from transparent.)

**Fix.** `:root` now captures the light palette once via `var()`
(`--color-on-surface-light` and friends) — resolved against `:root`, so they
keep the light values no matter what a descendant overrides, and `@theme` stays
the single source of the hexes. A new `.product-page-dark .product-light-surface`
rule restores those four tokens, and the two components opt in with a
`product-light-surface` class. Nothing was hardcoded in the components, and the
light-theme page — where both components were already correct — is untouched.

**Audited rather than eyeballed.** A contrast pass over every text node in
`<main>` (effective background resolved through the ancestor stack, alpha
composited, WCAG AA thresholds with the large-text exception):

| Page | Before | After |
|---|---|---|
| Dark product page (EN) | **21 failures** | **0** |
| Dark product page (ES) | — | **0** |
| Light product page | 0 | 0 |
| Homepage review cards | pass | pass, values unchanged (17.12 / 9.36) |

Two things the auditor had to get right, both of which produced false positives
first time round: `color(srgb …)` computed values are 0-1 floats, not 0-255, and
text over a CSS gradient (the scrap-value tile) cannot be evaluated from
`backgroundColor` alone and must be skipped rather than reported.

**Known and unchanged:** the decorative ★★★★★ row is `#e9c349` on white, 1.7:1.
It is `aria-hidden` so it is not a WCAG text failure, and it renders identically
in both themes and on the homepage — changing it is a brand-colour decision, not
a theme bug, so it was left alone.

## 2026-08-04 - Trust badges and policy accordions centre when they stack

Owner request: wherever the three trust badges stack into a column, they and the
policy accordions above them should be centred rather than left-anchored.

The badges were already centred at `sm` and up but flipped to `items-start`
below it — i.e. left-anchored in exactly the stacked layout where a centred
column reads best. They are now centred unconditionally, which changes nothing
at `sm`+ and fixes the stacked case.

The Shipping & Returns / Condition & Wear / Payment Options accordions now
centre their title and body below 640px. The title and chevron centre together
as a pair rather than the title centring while the chevron stays pinned to the
right, which would read as an accident rather than a centred layout.

640px is deliberately the same breakpoint the badge grid uses, so the two bands
always agree — verified at the boundary: at 640px the badges are 3-up and the
accordions are left-aligned with the chevron right (`space-between`, body
`start`); at 639px the badges are one column and the accordions are centred
(`center`, body `center`). Both flip together.

Checked at 320, 376, 639, 640 and 768 in both locales, including all three
Spanish accordions. `npx tsc --noEmit`, `npm run lint`, 720/720 tests, 449-page
build.

## 2026-08-04 - Gallery bars fade in with cursor proximity

Owner request: rather than appearing only on hover, each bar should fade up as
the cursor approaches its side and be fully solid once the pointer is over it —
with the clickable area unchanged.

`ProductImageGallery` now tracks the pointer across the frame and writes two
custom properties on it (`--edge-prev-reveal` / `--edge-next-reveal`); each bar
reads its own. The ramp reaches 28% of the frame width inward from the bar's
inner edge and uses a smoothstep curve, so the bar is barely there at the far
end and firms up quickly near the edge.

**The clickable area is deliberately unchanged** — only the reveal ramps. That
separation is the whole point: the bar can advertise itself from a distance
without widening the region that steals a click meant for the lightbox.

Measured on a 576px frame (bar 63px, ramp 160px), cursor distance from the left
edge → reveal: 40% → 0, 35% → 0.06, 30% → 0.24, 25% → 0.50, 20% → 0.76,
15% → 0.95, 11% and inward → 1.00. The right side mirrors it exactly, and the
opposite bar stays at 0 throughout.

Two implementation details worth keeping:

- Moves are coalesced to one paint per animation frame, but the pointer x lives
  in a ref rather than being captured in the scheduled callback — otherwise the
  frame paints where the cursor *was* when the frame was requested, not where it
  is now.
- `pointerleave` cancels any queued frame before resetting. `requestAnimationFrame`
  does not run while a tab is hidden, so a stale frame could otherwise land later
  and re-light a bar the pointer had already left.

Mouse only: a touch device keeps the CSS `(hover: none)` treatment, and writing
an inline value would override it permanently after a single tap. Verified — a
touch drag across the photo writes no inline vars and the bars stay at 0.85. The
`:hover` rule is retained as the pre-hydration/no-JS fallback.

Clicking is unaffected: from a proximity-lit state, a bar click still advances
without opening the lightbox, and a centre click still opens the lightbox.
`npx tsc --noEmit`, `npm run lint`, 720/720 tests, 449-page build.

## 2026-08-04 - Gallery bars: flat, thinner, edge-hugging, revealed per side

Owner feedback on the bars introduced earlier the same day — the fade made it
unclear where each bar actually was, they were wide enough that a click aimed at
the piece (expecting the lightbox) could land on one, and both lit up together.

- **Flat instead of faded.** The gradient dissolved toward the centre, so the
  strip had no visible end. The scrim is now a uniform tint with a 1px hairline
  down its inner edge, giving the bar a definite beginning and end.
- **Thinner and hard against the edge.** From 28% (144px on a 576px frame) to
  `clamp(2.75rem, 11%, 4.25rem)` — 63px on desktop, 44px at phone size. 44px is
  the floor because that is a usable tap target.
- **The lightbox keeps the middle.** Probing a click across the frame width, the
  centre 15%–85% now opens the lightbox at both 376px and 1440px; it was
  28%–72% before, which is what made mis-clicks easy.
- **Per-bar reveal.** The frame-wide hover rule is gone; each bar reveals on its
  own hover, so the highlight follows the side the pointer is near.

Chevrons dropped 34px → 28px to sit correctly in the narrower bar.

Verified in the running app: clicking a bar advances the photo and does not open
the lightbox; clicking the centre opens the lightbox and does not advance;
Escape still closes. Dark-backdrop products keep their light scrim and hairline.
`npx tsc --noEmit`, `npm run lint`, 720/720 tests, 449-page build.

## 2026-08-04 - Gallery edge navigation is a full-height bar, not a floating circle

Owner request: make it obvious that the whole side of the photo advances it.

The hit area already WAS the full height of the frame and 28% of its width — the
only thing drawn was a 44px circle, so the control looked far smaller than it
was and nothing suggested the rest of the strip did anything. The bar now IS the
hit area: full height, flush to the frame edge, chevron centred vertically.
Measured at 1440 it is 144×576 inside a 576×576 frame; at 376 it is 96×341.

Two details that took a second pass:

- **The scrim is a tint, not the frame's colour.** The first attempt faded white
  to transparent, which is invisible over the near-white sweep most of the
  catalog is shot on — leaving a floating chevron again, i.e. the original
  problem. It is now a warm `rgba(110,92,40,…)` wash on light frames and a white
  wash on dark ones, fading toward the centre so the strip reads without
  covering the product.
- **Tone follows the FRAME, not the page theme.** A black-padded image can sit
  on an otherwise light product page, where a white scrim reads as a veil. The
  frame carries `data-tone`, and the chevron colour is pinned per tone rather
  than using `--color-primary` — on a dark-padded image on a light page that
  token is still the deep gold, which disappears against a dark scrim.

Touch devices now show the bars permanently at 0.85 opacity: a hover-only
affordance is invisible on exactly the devices that most need it.

`isDarkColor` moved out of the product page into `types/product.ts` as
`isDarkProductBackground` so the page theme and the gallery tone cannot disagree
about what counts as dark.

Verified in the running app: six clicks spread down both bars (5%, 50%, 95% of
their height) all advance the photo and none open the lightbox — including one
that landed on the chevron SVG, the case fixed earlier today. Tone switches
correctly on a black-backdrop product. The lightbox's own arrows are separate
markup and untouched. `npx tsc --noEmit`, `npm run lint`, 720/720 tests,
449-page build. The desktop hover reveal is verified by rule inspection, not a
synthetic hover — CSS `:hover` cannot be triggered by `dispatchEvent`.

## 2026-08-04 - Purchase panel: value tiles pair up, buy actions become a flush grid

Owner report, with a screenshot of the Spanish page: the scrap-value and
based-on-spot tiles were stacked on two lines with obvious room to sit side by
side, and the action buttons were "spread out" rather than neatly arranged.

**Root cause of the stacking:** the tiles used `sm:grid-cols-2`, a **640px
VIEWPORT** query, while the thing that decides whether two tiles fit is the INFO
COLUMN — 576px on a 1440 desktop, 325px at 768, and full-width on a phone. So a
343px-wide phone column (plenty of room) stacked them, while a 325px tablet
column (less room) crammed them side by side. Exactly inverted.

The purchase panel is now its own `container-type: inline-size` query container
and everything inside sizes against it:

- **Value tiles** are always two across. Their type and padding are `cqi`-based
  clamps, so they compact their frames instead of wrapping — the value reads
  15.2px on a 576px panel and 13.0px on a 288px one, with nothing clipped at any
  width. On a 375px phone the pair now occupies 54px instead of ~123px stacked.
- **Buy actions** moved from a wrapping flex row to a grid that is flush
  edge-to-edge in both of its modes. Previously the row left a ragged right edge
  everywhere: ~100px of trailing slack on desktop, and a staggered two-line
  arrangement on a phone (Add to Cart + Save, then Inquire + Call against dead
  space). Now: a panel of 470px or more gets one row of four with Add to Cart
  weighted `1.5fr`; anything narrower gets Add to Cart full-width above three
  equal columns. Horizontal padding is a `cqi` clamp so labels compact rather
  than break, and 470px is measured, not guessed — a 1180px iPad Pro yields a
  519px panel, so the threshold has to sit below that.
- The sold-item panel has two actions, one of which is a sentence ("Inquire
  about a similar piece"). Pairing those at 320px clipped the label, so that
  variant stacks to one full-width column until the panel reaches 500px.

Swept at 320, 375, 430, 640, 768, 900, 1024, 1180, 1440 in both locales and on a
sold item: value tiles on one row at every width, no clipped label, no button
wrapping to a second line, both grids flush to the panel's right edge, and no
horizontal page overflow. Spanish is the stress case (`Agregar al carrito`,
`Consultar`) and passes at 320px with 91px cells.

`npx tsc --noEmit`, `npm run lint`, 720/720 tests, 449-page build. Desktop was
verified by measurement rather than screenshot: the Browser pane's native width
is 376px in this environment, so emulated desktop widths capture scaled down.

## 2026-08-04 - Gallery magnifier removed; gallery arrows no longer open the lightbox

**Magnifier removed** at every viewport (owner request). Gone from
`ProductImageGallery`: the `ZOOM`/`PANEL`/`MOBILE_PANEL`/`EDGE_DEAD_ZONE`
constants, the `ZoomState` type and state, `updateZoom`, the pointer
move/down/leave/up/cancel handlers on both the main image and the lightbox, the
two lens squares, the portaled magnifier panel, four now-unused refs, and the
`hoverToMagnify` label in both locales. Full-size viewing is the lightbox, which
the main image's click already opens.

Two side effects worth keeping:

- The main frame's `touch-action` goes back to `auto`. It was `none` so the
  magnifier could claim touch drags, which meant a vertical swipe starting on
  the photo did not scroll the page.
- Its cursor is now `zoom-in` rather than `crosshair`, which describes what the
  click actually does, and the lightbox frame is back to the default cursor.

**Arrow-opens-lightbox bug fixed.** Clicking a prev/next arrow on the main photo
also opened the lightbox. `openLightbox` did guard against it —
`e.target instanceof HTMLElement && e.target.closest('.product-gallery-edge-button')`
— but the visible chevron is an inline SVG, and **an SVGElement is not an
`HTMLElement`**, so the guard silently skipped and the click fell through to the
frame underneath. Confirmed in the browser: the clicked target reports
`instanceof Element === true`, `instanceof HTMLElement === false`.

Fixed on both sides: the guard now tests `instanceof Element` (SVG included),
and each edge button stops propagation itself via `handleEdgeNavigation` — the
old `onPointerDown` stopPropagation never helped, because `click` is a separate
event that still bubbled.

Verified in the running app at 1440px and 375px: five consecutive arrow clicks
on the SVG chevron advance the photo every time and never open the lightbox;
clicking the photo still opens it; Escape still closes it; the lightbox's own
arrows still navigate. Zero photo-backed fixed panels appear on mouse hover or
on a touch press-and-drag, in the page or in the lightbox. `npx tsc --noEmit`,
`npm run lint`, 720/720 tests, 449-page build.

## 2026-08-04 - Related strip: uniform wrap, smaller mobile title, 1-up on thin phones

Three owner refinements to the "You might also like" cards.

**1. Wrapping below the price is now all-or-nothing.** A row where some cards
kept the pills beside the price and others dropped them looked accidental. Cards
in a strip are always the same width, so one card-width threshold decides it for
every card at once: `@container (max-width: 180px) { .related-product-chips
{ flex-basis: 100% } }`. Above it every card shares the price line, below it
every card stacks. 180px sits just under the narrowest card at which the worst
case — widest pill row plus a long price — still fits, so the guarantee holds
without being needlessly conservative. The previously mixed widths (880px was
3/4, 430px 3/4, 375px 1/4) are now 0/4 uniformly.

**2. The mobile title shrinks with the card.** It was a flat `text-sm` (14px)
regardless of card width, which dominated a narrow 2-up card. It is now
`clamp(0.6rem, 0.39rem + 3.16cqi, 0.875rem)` on the same container as the pills:
unchanged at 13.95px on a 244px desktop card, down to 10.33px on the 130px card
of a 2-up 375px phone.

**3. One card per row at 360px and below.** A 2-up card there is ~122px of
content — the owner's "very thin and not good looking". The grid moved off
Tailwind utilities into `.related-product-grid` so the three column counts read
in one place: 1 column, 2 from 361px, 4 from 768px. The thin-phone case is now
the *best*-looking rather than the worst — a 360px phone gets a 286px card with
the full 14px title and full-size pills back on the price line.

Measured across 320-1440px. **Zero multi-line pill rows, zero overflows, and
zero mixed-wrap rows at every width**; the page never scrolls horizontally:

| viewport | cols | card content | title | pills | on price line |
|---|---|---|---|---|---|
| 1440 / 1280 | 4 | 244px | 13.95px | 9.92px | 4/4 |
| 1024 | 4 | 192px | 12.32px | 8.53px | 4/4 |
| 960 | 4 | 176px | 11.81px | 8.10px | 0/4 |
| 880 | 4 | 156px | 11.18px | 7.56px | 0/4 |
| 768 | 4 | 128px | 10.29px | 6.81px | 0/4 |
| 640 | 2 | 262px | 14px | 9.92px | 4/4 |
| 430 | 2 | 157px | 11.20px | 7.58px | 0/4 |
| 375 | 2 | 130px | 10.33px | 6.84px | 0/4 |
| 360 / 320 | 1 | 286 / 246px | 14px | 9.92px | 4/4 |

**Noted, not changed:** at 768-900px the strip is 4-up on cards of 128-156px —
narrower than the 2-up cards at 360px that prompted the single-column request.
Moving the 4-up breakpoint from `md` to `lg` would fix it, but that is a tablet
layout change the owner has not asked for.

## 2026-08-04 - Related-strip pills hold one line and prefer the price's

Owner rules for the pills added earlier the same day: they must NEVER wrap onto
a second line, they should share the price's line whenever they fit, and they
should shrink dynamically to keep sharing it as far down as possible.

Three mechanisms, in order:

1. **One line, always.** `flex-wrap: nowrap` on the pill row, `flex: 0 0 auto`
   on each pill.
2. **Beside the price when it fits.** Price and pills sit in one
   `flex-wrap: wrap` row. The pill group is a SINGLE flex item, so it either fits
   beside the price or moves below it whole — it can never split.
3. **Shrink to keep sharing.** The card is a `container-type: inline-size` query
   container and the pill type is `clamp(0.38rem, 0.21rem + 2.69cqi, 0.62rem)`,
   with every internal length in `em` so one clamp scales padding and gaps too.
   The price/pills gap is fluid on the same principle.

The card, not the viewport, is the container on purpose: the strip is 4-up on
desktop and 2-up on phones, so a 640px viewport actually gives WIDER cards
(262px) than a 900px one (156px) — a viewport media query would size pills for
the wrong box, and indeed the measured pill size is non-monotonic in viewport
width while being perfectly monotonic in card width.

The clamp slope was fitted to measured widths, twice: the first attempt sized
against the card's border box and came out ~6% small at desktop, because `cqi`
resolves against the CONTENT box. Refitted, desktop pills are byte-identical to
their original 0.62rem.

Measured across 320-1440px — **zero multi-line pill rows and zero overflows at
every width**, page never scrolls horizontally:

| viewport | card content | pill size | on the price line |
|---|---|---|---|
| 1440 / 1280 | 244px | 9.92px | 4/4 |
| 960 | 176px | 8.10px | 4/4 |
| 880 | 156px | 7.56px | 3/4 |
| 820 | 141px | 7.16px | 1/4 |
| 640 (2-up) | 262px | 9.92px | 4/4 |
| 430 | 157px | 7.58px | 3/4 |
| 375 | 130px | 6.84px | 1/4 |
| 320 | 102px | 6.10px | 0/4 (98px row in 102px) |

Where a card drops its pills below the price, that is the "only when needed"
case: at 820px keeping the widest row beside the price would need ~6.1px type,
and the floor is deliberately ~6.1px so 320px still fits `10K 119.4g 24in 9mm`
on one line. Cards in the same strip can differ — a 3-pill card keeps the price
line where a 4-pill neighbour drops — which is inherent to a per-card fit rule.

## 2026-08-04 - Related-strip cards carry the at-a-glance specs

Owner request: show width on the "You Might Also Like" cards, plus the other
critical specs. Those cards previously showed only image, title, and price.

They now carry the same four chips the shop cards use — **purity, weight,
length, width** — in the same visual language, so a piece reads identically
wherever it appears. Purity and weight always show (weight prints an em dash
when unset); length and width appear only when the piece has them, with width
still restricted to necklaces and bracelets by `productWidthDisplay`. Every chip
carries an `aria-label` naming its spec, since "5mm" alone means nothing to a
screen reader. Localized: Pureza / Peso / Largo (Talla for rings) / Ancho.

**The chip formatters were extracted rather than copied.** `formatPurity`,
`getPurityChipStyle`, `formatWeight`, and `formatLengthChip` already existed as
byte-identical private copies in BOTH `ProductCard` and `ProductListRow`
(verified with a diff — only a trailing newline differed). The strip would have
been the third copy, at which point a fix to one would silently miss the others.
They now live once in `src/lib/product-spec-chips.ts`, a plain directive-free
module so the two client components and this server component can all import it,
along with the two shared chip treatments. Width deliberately has no formatter
there: `productWidthDisplay` in `types/product.ts` owns its formatting AND its
Necklace/Bracelet rule together.

The strip's query gained `length` and `width_mm`. Because the strip fails soft —
any query error removes the whole section rather than one chip — `width_mm` gets
an explicit retry without it on an un-migrated database.

Verified on the running site: cards show e.g. `14K / 4.68g / 7.3in / 5mm`, a
bracelet with no stored width correctly shows three chips, and the Spanish strip
reads `Pureza / Peso / Largo / Ancho`. At 375px the chips wrap to two lines
inside the card with no overflow. Shop grid and list views re-checked after the
extraction — purity gradients, weights, lengths, and width chips all unchanged.
`npx tsc --noEmit`, `npm run lint`, 720/720 tests, 449-page build.

## 2026-08-04 - Chain width joins the product-page specifications

Owner request: the shop gallery cards already show a chain/band width in
millimetres; the product page's Specifications list did not. It now carries a
**Width** row (**Ancho** in Spanish), between Link Type and Length so the
cross-section reads before the wearable length.

It calls the existing `productWidthDisplay` — the same function the shop cards
and list rows use — rather than reimplementing the rule, so the "Necklace and
Bracelet only" contract lives in exactly one place and the two surfaces cannot
disagree about which pieces have a width or how it is formatted.

`width_mm` also had to join the product detail query, which did not select it.
It went into the OPTIONAL column set with the other later-migration columns, so
an un-migrated database still renders the page (retry without them, backfill
null) instead of 500ing.

Verified against the running site: bracelet 12.2 mm and necklace 7.5 mm both
show; a ring and a pendant show no Width row; the Spanish page reads
`Ancho = 12.2 mm`. Cross-checked 20 products' gallery card against their page
specs — **0 disagreements**, including the nulls. `npx tsc --noEmit`,
`npm run lint`, 720/720 tests, 449-page build.

## 2026-08-04 - Random carousel cards paint their own backdrop

Owner report, from the hero: two black-backdrop photos, one with rounded corners
and one with square ones.

**What was actually happening.** The rounding is on the CARD, not the photo.
`.card` and `.img` both carry `border-radius: 1.5em` (24px), but `.img` is
`object-fit: contain` — the radius rounds the *element box* while the photo is
letterboxed inside it. So the corner treatment depends entirely on the bar
width: under 24px the photo's corners fall inside the rounded region and get
clipped; at 24px or more its own square corners sit clear of it. The card is a
fixed square and the source photos are every ratio (448×336, 448×484, 448×541,
448×716), so it varied per photo. Measured live: black photos at 36px and 78px
bars read sharp, black photos at 15px and 5px read rounded.

**Why it was visible at all** — the real defect. Every card was painting white
padding, including behind pure-black photos. `--card-bg` is meant to come from
the photo's own White/Black group, but the live slideshows run from a random
draw, and both random paths mapped rows through a `normalize()` that hardcoded
`bgColor: null`. Curated entries store `bg_color` on the selection row; a draw
has no such row, so every drawn card fell back to the global white.

**Fix.** A drawn card now takes its background from the product's own
`image_padding` / `image_padding_by_image` — the same stored field that paints
its product page — via `paddingBgForProductRow` in `carouselConfig.ts`. No
sampling, no schema change, no admin step. Applied to both draw paths: the
storefront (`fetchRandomLineupItems`) and the admin's Random fill
(`fetchRandomSampleItems`), whose panel also stopped forcing `#ffffff` on every
drawn piece. An unset padding still returns null and inherits the global colour.

With the padding matching the photo, the letterbox bars are invisible and a card
reads as one rounded tile whatever its aspect ratio — so the contain-fit seam
stops mattering rather than being worked around. Verified on the live hero: 21
of 21 cards now match their photo's backdrop (0 mismatches, versus 4 black
photos on white cards before), including one product's custom `#fbf8f2` cream.

Side effect worth knowing: the hero's swept background now genuinely sweeps
dark as black-backdrop pieces come round, because that sweep is driven by the
same per-photo colour. That is the designed behaviour — curated lineups have
always done it — but it was invisible while every random card claimed white.

## 2026-08-04 - Product columns swapped: specs right, notes + policies left

Owner request, refining the layout restructure below: put Specifications in the
RIGHT column under the description, and move Notes plus the three
Shipping/Condition/Payment accordions to the LEFT column under the photo, with
clear blank space before the three-icon trust strip.

Column contents are now:

- **column 1** — gallery, then notes + policy accordions
- **column 2** — purchase panel, description, specifications

This turned out to simplify the implementation rather than complicate it. DOM
order is now literally the reading order (gallery → purchase panel →
description → specifications → sold note → notes → policies), so the inline
`order: 1..7` values from the first pass were **deleted** — flattening the
wrappers on a phone reproduces that sequence by itself. The aside is one wrapper
rather than two grid items so a product with no Notes does not leave an empty
track whose gutter still prints under the gallery (verified on a no-notes item:
32px gap, not 64px).

Balance is essentially unchanged: both columns land within 46px of each other at
1440 (947 vs 901) and within 19px at 1280.

The trust strip gained `mt-12` + `pt-8`, giving 48px of blank space between the
columns' end and its divider, then 33px before the icons — measured identical at
every width from 375 to 2560.

Verified: `npx tsc --noEmit`, `npm run lint`, 720/720 tests, a 449-page build,
and browser measurement at 375, 768, 912, 1024, 1180, 1440, 1999, 2000, 2560
(no horizontal overflow anywhere), plus a no-notes product and the Spanish page.

## 2026-08-04 - Product detail fills the space under the photo

Owner report, with a screenshot: on every two-column viewport the info column
ran far past the bottom of the gallery, leaving the whole lower half of the
photo column empty. Measured at 1440px: the gallery's content ended at 660px
while the row was 1337px tall — **677px of dead whitespace**.

**The fix.** The Specifications table now renders under the gallery, and the
three trust badges became a full-width band beneath both columns instead of a
cramped 3-up inside a half-width column. Nothing was removed and no wording
changed; only placement.

The split is not arbitrary — it is the balanced one. With the gallery (660) and
purchase panel (538) fixed at the top of their columns, the movable blocks are
description (91), notes (89), policies (146) and specs (232). Sending specs
left and the rest right lands both columns on 924px exactly at 1440/1280/1920.

**DOM order is unchanged and still semantic**: gallery → purchase panel →
description → notes → policies → specs. The h1 and price are never pushed
behind a spec table for screen readers or crawlers. Two CSS modes reconcile
that with the two visual layouts (`.product-detail-layout` in `globals.css`):

- Below md the info wrapper is `display: contents`, so every block becomes a
  sibling in one flat stack and inline `order` values 1-7 reproduce the exact
  original phone order (specs still between description and notes). Verified at
  375px: gallery → panel → description → specs → notes → policies, 40px under
  the gallery and 20px between blocks, same as before.
- From md up the wrapper is a real column in grid column 2 spanning both rows,
  the gallery is in row 1 and the specs in row 2.

`grid-template-rows: auto 1fr` is load-bearing: an item spanning tracks only
grows the *flexible* ones, so the info column's surplus lands in row 2 and row 1
stays exactly as tall as the gallery. Two auto rows split the surplus and reopen
a gap under the photo — that was tried first.

**Ultra-wide inverts the roles, so the rule is mirrored.** At 2000px+ the
`ultrawide-page-wide` tier doubles the columns: the square gallery becomes the
taller column (~1120px) while the info column shrinks as its text stops
wrapping (~790px). Specs under the gallery there stacked onto the *already
tallest* column and made the band ~260px taller than before this work — a real
regression, caught by measuring rather than by looking at 1440 only. At 2000px+
the spec table therefore moves into the short column under the info stack and
the gallery spans both rows, so the band is exactly as tall as the gallery.

Measured band height, this product, before → after: 768px 1402→1150,
1024px 1293→1041, 1280/1440/1920px 1337→924, 2400px 1352→1120.

**Known residual:** at 768-1023px the purchase panel alone (632-696px, from CTA
buttons and the scrap/spot boxes wrapping in a ~325-440px column) is taller than
gallery + specs, so 296-477px remains under the left column. Moving notes or the
accordions left as well would close it there but unbalance 1200px+, where the
columns are currently exact. No content-independent split fixes both; the band
still shrank ~250px at those widths.

`ProductTrustSections.tsx` now exports `ProductPolicyAccordions` and
`ProductTrustBadges` separately, because the two halves are placed differently.

Verified: `npx tsc --noEmit`, `npm run lint`, 720/720 tests, a 449-page
production build, and browser measurement at 375, 768, 912, 1024, 1180, 1280,
1440, 1999, 2000, 2400 and 2560 (no horizontal overflow at any width), plus a
sold item, a Spanish product page, and a product with no Notes block.

## 2026-08-04 - Opaque site header, and one token for its height

Owner report: the header was slightly translucent with page elements showing
through, and the homepage announcement bar looked short on top padding — "or
maybe it's slightly hidden behind the header." It was hidden, and measuring it
turned up a site-wide off-by-9px.

**Opacity.** The header was `rgba(249,249,247,0.95)` over `backdrop-blur-sm`;
it is now a flat `#f9f9f7`. The blur went with it — with nothing translucent
left to soften it only cost a compositing layer on every scroll frame. The
mobile menu panel had the same problem (`rgba(252,251,247,0.98)`, product
photos faintly bleeding through) and is now `#fcfbf7`.

**Height.** `main` reserved `pt-16` (64px) against a header that measured 73px
at md and up, so the first 9px of page content sat behind it on every page. Only
the announcement bar exposed it: with 8px of padding it had nothing to spare,
while every other page opens with a section carrying `pt-12`+ that absorbed the
overlap unnoticed.

The first pass padded the bar, which fixed the symptom locally. This entry is
the root fix: `--site-header-height` (3.5rem phones / 4.5rem md+) is now the
single source of truth, and — the part that makes it stick — **the header takes
its height from the token** rather than growing to fit its padding. The token
cannot drift from the rendered header because the header is defined by it.

Converted to derive from the token: 15 `<main className="pt-16">` page offsets
(now `.site-header-offset`), `HomeHeroStack`'s sticky `top`, frame height,
scroll runway and reduced-motion height, `HomeHero`'s three full-height rules,
and the mobile menu panel's `max-height` (which had drifted furthest, at
`3.5rem` on a 73px header). Pages using `pt-20`/`pt-24`/`pt-28` were left alone
— those mean "header plus breathing room", not "exactly the header".

The announcement bar's asymmetric `pt-5` workaround is reverted to a symmetric
`py-2.5`; with the reservation correct, its top edge is genuinely visible.

Guarded by `site-header-height.test.ts`, which fails if a hardcoded `pt-16`
main, `top: 4rem`, or `calc(100svh - 4rem)` reappears — the drift happened one
hardcoded offset at a time, so the guard is what prevents a repeat.

Browser-verified at 920px, 375px and 330px: header height, `main` padding, and
the announcement bar's top all read identical values (72/72/72 and 56/56/56),
zero overlap; hero sticky top and frame height track the token; header row
content (32px phones, 40px logo) fits inside the fixed height at every width
including the <350px tier, whose now-redundant `padding-block` was removed.

Verification: `npx tsc --noEmit`, lint, 720/720 tests (3 new), and `npm run
build` passed. No console errors.

## 2026-08-04 - The eBay out-of-date count was inflated by a sold-item scan bug

Owner challenge to the entry below: "we should only have about 90 items, not
123 — some may be already sold." Correct, and it exposed a real bug rather than
a miscount.

`scanAndMarkOutOfDate` selected `['published', 'hidden_oos']` and flagged any
hash mismatch as `out_of_date` — including `hidden_oos` rows, which are sold
pieces deliberately quantity-zeroed on eBay. When the tier shipping policy
entered the content hash, all 36 sold-and-hidden listings mismatched and were
flipped, destroying the state that records "hidden on eBay because it sold" and
inflating the campaign by a third. Live cross-tab confirmed it: 87 `out_of_date`
× available, 36 `out_of_date` × sold, 1 `published`. All 36 have a successful
`hide_oos` log entry, so they were genuinely hidden before the scan clobbered
them.

The flag is meaningless for these rows either way: `out_of_date` means "needs a
content push", and pushing a sold piece is exactly what must never happen — so
hashing one can only produce a false positive.

Fixed by a pure, unit-tested `resolveFreshnessScanAction(listing,
productStatus)` returning `hash` / `skip` / `repair-hidden`:

- Any non-`available` product is skipped — never hashed, never flagged.
- A row already `out_of_date` and available is skipped (re-hashing would only
  rewrite the same value).
- `repair-hidden` restores a mis-flagged row to `hidden_oos`, gated on
  `last_pushed_qty === 0`. That column is written by `hideListingQuantityZero()`
  and never touched by the scan, so it is durable proof the hide really
  happened — which separates a mis-flagged hidden row from a just-sold row whose
  auto-hide has not run yet. The latter must stay visible as work to do, not be
  relabelled as already hidden.

The repair needs no manual SQL: the scan runs on every eligibility-summary load,
so opening the bulk-sync modal after deploy fixes the rows. Dry run against live
data confirmed all 36 qualify and none are ambiguous, leaving **87
`out_of_date`, all available** — matching the ~90 the owner expected (90
available products, 88 with eBay rows).

Also noted for follow-up: two available products have no `ebay_listings` row at
all.

Verification: `npx tsc --noEmit`, lint, 717/717 tests (3 new), and `npm run
build` passed.

## 2026-08-04 - eBay bulk-write guards, ahead of the shipping-policy re-sync

**Diagnosis first (read-only, no code changed).** The owner asked why every
eBay listing had gone out of date. The flag is correct, not a bug:
`resolveFulfillmentPolicyId`'s result is deliberately part of
`computeContentHash()`, and the seven tier policies provisioned 2026-08-02
03:34 UTC (`252701344026`–`252701350026`) replaced the legacy
`252363241026`/`252363247026`. The first freshness scan afterward — 2026-08-04
21:09 UTC, triggered by `/api/admin/ebay/eligibility-summary` — hashed every
listing against the new policy ids and correctly flagged the 123 that predate
them. The single still-`published` listing was created 21:05 the same day, after
provisioning. No eBay sync code had changed since July 30, and the live eBay
listings themselves are untouched — they genuinely still carry the old shipping
policy.

The diagnosis also established that **the daily price push can never clear the
flag**: it sends price/quantity only (`bulkUpdatePriceQuantity`), while
`fulfillmentPolicyId` travels on the full offer body. Only a `runSyncStep`
update applies a new tier policy, which means deliberate batched syncs — exactly
the operation the standing cautions warn about. So the guards were built first.

Three filters now run before any bulk enqueue stages a write:

- **Pinned write-block.** Inventory #82's product id is pinned in
  `EBAY_WRITE_BLOCKED_PRODUCT_IDS`. The previous guard inferred the block from
  `last_error` still equalling `RELISTED_LISTING_WARNING` — true today, but gone
  the moment a different error, a manual clear, or a partial sync overwrites
  that column, at which point a batch run would have written to a listing that
  is live through an unattached external relist. `isEbayWriteBlocked()` asks
  both questions and replaced the old check at all five write paths
  (`runSyncStep`, `publishLiveStep`, `priceOnlyStep`, `runDelist`,
  `planEbayPricePush`).
- **Availability.** Non-`available` products are dropped before queueing. They
  fail pre-flight anyway, but only after flipping to `error` and writing a log
  line each; 36 of the 123 flagged listings are sold, and they would have buried
  the genuine failures.
- **Batch cap.** `EBAY_BULK_ENQUEUE_LIMIT = 25` makes "never blanket re-sync"
  mechanical rather than a rule someone has to remember at the moment of
  clicking. It lives in a new client-safe `lib/ebay/guards.ts` so the modal can
  state the same number the server enforces.

`enqueueProducts`/`enqueueAllEligible` now return `{ queued, blocked,
notAvailable, withheld }`, and the bulk-sync modal states the cap up front and
the withheld/skipped counts afterward — a capped batch can no longer read as a
finished job.

Live read-only counts (2026-08-04): 123 `out_of_date` + 1 `published`; of the
123, 1 is the pinned block, 86 are available and writable, 36 are sold. **The 36
sold ones turned out to be a scan bug, not a real flag** — see the entry above;
the campaign is 86 items ≈ 4 capped runs either way.

**No live eBay write was performed.** Applying the policies is owner-run from
the deployed admin (`TASKS.md`), starting with one item from its product drawer
verified against eBay before any batch.

Verification: `npx tsc --noEmit`, lint, 714/714 tests (4 new guard tests), and
the `npm run build` page render all passed.

## 2026-08-04 - Admin filters panel collapses to Status plus a More toggle

Owner request: expanding Filters exposed eleven dropdowns at once (two full
rows). The panel now shows only **Status** — the everyday filter — with the
remaining ten behind a **More / Fewer** toggle, turning the panel into a
single compact row by default.

The control list is unchanged; it is filtered to `label === 'Status'` while
collapsed, so expanded order and every filter's behavior stay exactly as they
were. Because a hidden filter could otherwise silently narrow the table, the
toggle carries a count of active hidden filters (e.g. **More (1)**), and the
existing Clear-filters button still appears whenever anything is set.

Verification: `npx tsc --noEmit`, lint, 710/710 tests, and the 447-page
`npm run build` passed. Browser-verified on the live admin table: opening
Filters renders one select labelled Status plus "More"; expanding restores all
ten labels in original order with the button reading "Fewer" and
`aria-expanded` tracking state; setting Metal = gold then collapsing showed
"More (1)" with Clear still offered. Filter state was restored via Clear
afterward.

## 2026-08-04 - Admin drag-reorder auto-scrolls at the table edges

Owner report: dragging a product row above the top of the inventory table did
nothing, so a row could not be moved to a position outside the current scroll
window without dropping it, scrolling, and dragging again.

While a row is being dragged, the table now pans whenever the pointer enters a
72px zone at the top or bottom edge, ramping from a gentle creep at the inner
boundary to a full 18px/frame once the pointer passes the edge entirely — so
holding the row off the top of the table runs it up to the beginning.

The `dragover` listener is bound to the DOCUMENT rather than the scroll
container on purpose: HTML5 drag events fire on whatever element sits under
the pointer, so once the pointer leaves the table (exactly the reported case)
a container-scoped listener would never fire again. The rAF loop is created
and torn down by the `draggedProductId` effect, so it cannot outlive a drag.

Verification: `npx tsc --noEmit` (after clearing the dev server's stale
`.next/dev` types), lint, 710/710 tests, and the 447-page `npm run build`
passed. Browser-verified against the live admin table with synthetic drag
events: holding above the top edge scrolled 3000 → 1812 in 1.2s (full speed);
holding below the bottom edge scrolled 0 → 1278; the pointer parked mid-table
moved it 0px; 12px inside the top edge crept -140px in 600ms (vs ~-660px at
full speed), confirming the ramp; and scrolling stopped immediately on
dragend and stayed stopped under continued dragover events. No `drop` event
was dispatched, so no reorder was written.

## 2026-08-04 - Related-items strip; admin reorder upsert bug fixed; FAQ tweak

Fifth and final item from the mels-treasures.com backlog, plus a live bug the
owner hit mid-session.

**"You Might Also Like"** (`src/components/shop/RelatedProductsStrip.tsx`):
every product page now shows up to four same-category available pieces
between the trust sections and the reviews band. One lean query (only the
card/pricing columns, limit 24 candidates), ranked same-inferred-jewelry-type
first so a bracelet suggests bracelets, prices computed with the page's
already-fetched spot data via `getStorefrontDisplayPrice`, lazy images with
accurate `sizes`, deterministic order, and a query failure renders nothing
rather than breaking the page. The strip runs inside the page's existing
300-second revalidation. The ultra-wide source guard correctly failed the
first version for using `max-w-6xl` without a tier — fixed by opting into the
standard `ultrawide-page` tier.

**Admin reorder bug (found live by the owner):** drag-reorder failed with
"null value in column title violates not-null constraint". Root cause: the
reorder upserted `{id, sort_order}` rows — if any listed id had gone stale
(deleted in another tab/session since page load), the upsert's INSERT path
tried to create a half-empty product row, and only the NOT NULL constraint
blocked it. The write is now UPDATE-only in chunks of 15 (a stale id becomes
a harmless no-op), and the completion notice reports how many listed items no
longer exist so the owner knows to reload. Not exercised against the live
table (a reorder writes real sort_order values); the owner's next drag after
reloading the admin page is the natural verification.

**Homepage FAQ correction (owner):** "How are your prices set?" now says MOST
pieces are priced against the live metals market and some carry a set price —
both locales.

Verification: `npx tsc --noEmit`, lint, 710/710 tests (after the ultra-wide
guard fix), and the 447-page `npm run build` passed. Browser-verified: EN
product page shows 4 ranked cards (3 bracelets + 1 chain for a bracelet,
prices $717-$8,168) positioned between trust sections and reviews; ES shows
the paired heading with `/es/`-prefixed hrefs; mobile is 2 columns, no
overflow, all images `loading="lazy"`; the FAQ answer change verified in both
locales.

## 2026-08-04 - Homepage story block, education section, FAQs, announcement bar

Fourth item from the mels-treasures.com backlog. The homepage gained four
pieces, all bilingual and inline in `(home)/page.tsx`:

- **Announcement bar** — thin dark strip with gold small-caps ("Fully insured
  U.S. shipping · Free local pickup in Naples · Live spot-linked pricing").
  Deliberately at the top of the page content, NOT inside the fixed header:
  the 4rem header height is load-bearing (hero runway math, sticky offsets),
  so the bar scrolls away naturally and nothing else moves. Static text, no
  marquee, `data-customer-reveal-skip`. The third item hides below `sm` so
  the bar stays ≤2 short lines on phones (measured 50px at 375px ES, 31px
  desktop).
- **Meet the Owner** — photo (`pages/chris.webp`) beside the founder story:
  Naples-born, 15+ years, appointment-only mobile model, deal directly with
  the person who answers the phone. Links to /about and tel:.
- **Why Buy Estate Gold?** — education block: character/patina, one-of-one
  rescue-from-melt framing, and the live spot-linked transparent-pricing
  angle. Links to /shop.
- **Top FAQs** — four native `<details>` accordions (buying service, insured
  shipping, local pickup viewing, spot-linked pricing — each answer restates
  live policy only) with a "View all FAQs" link to /faq.

Section order: hero → services → Meet the Owner → Why Estate → FAQs →
testimonials → call CTA.

Verification: `npx tsc --noEmit`, lint, 710/710 tests, and the 447-page
`npm run build` passed. Browser-verified in both locales (announcement bar,
owner block with photo, education block, 4 working accordions, locale-correct
/about, /faq, tel links; measured section order) and at 375px (no horizontal
overflow; bar trimmed to two items). One verification note: `innerText`
reflects CSS `text-transform: uppercase`, so text assertions on small-caps
content must be case-insensitive — an initial false failure was exactly that.

## 2026-08-04 - Named trade-in program page; trust-strip breathing room

Third item from the mels-treasures.com backlog (their "Gold Exchange
Program"): the store's existing trade-in service now has a NAME and a page —
**Gold & Silver Trade-In Program** at `/trade-in` (localized, SSG, in the
sitemap at 0.8; the build grew 445 → 447 pages). The page presents only live
behavior: text photos or book an appointment, tested/weighed in front of you
against live spot, value applied as credit toward any piece or a cash offer
instead — no invented terms or percentages. Sections: hero (gold.webp,
"Trade It, Don't Melt It"), three steps, a callout tying the program to the
"Own gold or silver?" line on every product page, a sustainability blurb, and
a CTA row (Free Evaluation / call / shop).

Wiring: the Sell menu gained a Trade-In Program entry (`nav.tradeIn` in both
message files), the footer's Sell to Us column links it, and every product
page's trade-in line now ends with a "How it works" link to the page.

Also, per owner feedback on task 1: the product-page trust strip gained
`mb-10` so the three badges have breathing room before the following section
divider (measured 40px).

Verification: `npx tsc --noEmit`, lint, 710/710 tests, and the 447-page
`npm run build` passed (rerun cleanly after a piped `Select-Object -First`
polluted the first run's exit code; the route list shows /en/trade-in and
/es/trade-in). Browser-verified: EN and ES pages render the paired h1,
sections, and CTAs with locale-correct links; header and footer carry the new
entry in ES; the product-page line shows the "How it works" link; badge-to-
divider gap measured at 40px.

## 2026-08-04 - Testimonials centralized and surfaced on product pages

Second item from the mels-treasures.com backlog — with a correction: that
review claimed we displayed no customer reviews, but the homepage already
carried three verbatim Google reviews (Nolan Olivier, Onur, Yisel Perez),
bilingual, hardcoded inline. The reviewer (this assistant) had only ever
inspected the pinned hero, never the homepage's lower sections.

So the task became consolidation + reach: the three real reviews moved to
`src/lib/testimonials.ts` — now the single curated list, with an explicit
never-invent-a-quote rule in its header — rendered by a shared
`TestimonialsSection` (`src/components/home/TestimonialsSection.tsx`, server
component, renders nothing if the list is ever emptied). The homepage uses it
with identical content and styling to the old inline block, and product detail
pages now show the same reviews as a `compact` band (smaller heading, tighter
rhythm) between the trust sections and the footer. Adding a future review is
one entry in one file, and every surface updates together.

Verification: `npx tsc --noEmit`, lint, 710/710 tests, and the 445-page
`npm run build` passed. Browser-verified: homepage EN shows the same three
cards/heading/footnote as before extraction; product page EN shows the compact
band below the trust sections; ES on both surfaces shows the paired
translations ("De Confianza en el Suroeste de Florida", "Reseña de Google");
mobile stacks to one column with no horizontal overflow.

## 2026-08-04 - Product pages gained policy accordions and a trust strip

First item from the mels-treasures.com UX backlog. Every product page now ends
with `ProductTrustSections` (`src/components/shop/ProductTrustSections.tsx`):
three native `<details>` accordions — **Shipping & Returns** (short summary
linking to the full `/shipping` and `/returns-refunds` pages, so policy text
lives in one place and cannot drift), **Condition & Wear** (honest estate-wear
expectations), and **Payment Options** (PayPal card/balance, Pay Later on
qualifying purchases, free local pickup with a tappable tel: anchor per the
iOS format-detection rule) — followed by a three-badge trust strip:
Sustainably Sourced / Fully Insured Shipping / Local Pickup in Naples. The
component is server-rendered with zero client JS (native details/summary),
fully bilingual, and renders on sold pages too. One AppIcon mapping was added
(`recycling` → Recycle) for the sustainability badge.

Verification: `npx tsc --noEmit`, lint, 710/710 tests (icon-integrity guard
passes with the new mapping), and the 445-page `npm run build` passed.
Browser-verified: EN page shows the three accordions with working
`/shipping` + `/returns-refunds` links and the badge trio; ES page shows the
paired titles with `/es/`-prefixed links and the tel anchor; first accordion
opens and closes; mobile (375px) stacks badges to one column with no
horizontal overflow.

## 2026-08-04 - Competitive UX review of mels-treasures.com (no code changes)

At the owner's request, browsed mels-treasures.com end to end — homepage,
menus, a product page with its accordions, the consolidated Policy & Shipping
page, cart, and the Shopify checkout — and compiled improvement
recommendations for our storefront. No project code was touched. The
actionable list was recorded in `TASKS.md` under "UX Backlog From The
mels-treasures.com Review"; headline items are on-product Shipping & Returns
accordions, a sustainably-sourced trust strip, a named trade-in program page,
testimonials, related-items strips, and homepage story/FAQ blocks. The
temporary cart item added on their site during the checkout walkthrough was
removed (cart cleared to 0) before leaving.

## 2026-08-04 - Moved the random-fill section below the two curation lists

The "Fill … with random items" panel moved from above the lineup tabs to below
the product picker and the slideshow order list, so it reads as an action on
the two lists rather than a setting that precedes them. Its copy was updated
for the new position: the buttons are followed by "drawn from the **{list}**
list above" (tracking the All/Available/Sold checkbox live), and the body now
says it replaces the order **above** rather than the lineup below. Layout only
— no behavior change.

Verification: `npx tsc --noEmit`, lint, 710/710 tests, and the 445-page
`npm run build` passed. Signed-in browser QA by measured page offsets: the
fill section now renders below both the picker and the order heading and above
Live preview; its list-name label followed every checkbox change
(Available → Sold → All → Available); its legend tracked the active lineup
tab; and a Gold-jewelry draw from the new position still filled Slideshow 3
with 10 rows. Nothing was saved.

## 2026-08-04 - Carousel curation can work from All / Available / Sold lists

The Store Carousel Hero picker gained a status choice — three mutually
exclusive checkboxes: **All items**, **Available items** (default), **Sold
items**. The chosen list drives both the search picker and the three random
fill buttons, so the admin picks a list, optionally draws a random lineup from
it, then tweaks and reorders as usual. "All" spans exactly the two public
statuses; draft/pending-payment/archived never appear anywhere in the panel.

To make sold pieces actually render on the homepage, the storefront curated
fetch (both the server payload copy and the client fallback copy) now admits
`available` OR `sold` instead of available-only. A sold card behaves like any
other — it links to its product page, where the shopper sees it is sold — and
its `priceLabel` is nulled at fetch so a sold price can never appear in the
hero, matching the sold-price masking policy. The legacy server-side random
modes remain available-only. Sold pieces wear a red SOLD chip in the picker
and the order list, the panel's initial catalog load fetches all public
statuses so a saved sold piece resolves its thumbnail regardless of the active
list, and a hint under the checkboxes explains the click-through behavior when
a sold list is active.

Also fixed in passing: the client-side missing-table tolerance in
`fetchSelectedItems` / `fetchSelectionEntries` still said `lineup === "alt"`,
so the unmigrated THIRD table threw a "Third slideshow lineup failed to load"
notice on panel open instead of reading as empty (the notice self-clears in
4.2s, which is why earlier QA missed it). Both now use `lineup !== "primary"`,
matching the server copy.

Verification: `npx tsc --noEmit`, lint, 710/710 tests, and the 445-page
`npm run build` passed. Signed-in browser QA, all unsaved: default state
Available/78 unchanged; Sold list settled at 36 items, every row chipped;
All list at 114 with 38 chips; exactly one box checked at every step; adding a
sold piece put a SOLD-chipped row 14 in the order list and removing it
restored 13; a Silver-jewelry random fill with the Sold list active drew
exactly the 2 sold silver jewelry pieces, both chipped. No database write
occurred; storefront rendering of a SAVED sold piece is an owner smoke item.

## 2026-08-04 - Picker hides pieces already in the active lineup

Owner request after a verification pass: anything already in the slideshow's
lineup now leaves the available-products list instead of staying visible with a
✓. The list is derived (`products` minus the current `selectedIds`), so a piece
returns the moment it is removed from the order list, and switching lineup tabs
recomputes it per lineup with no second list to keep in sync. The now-dead
selected checkmark and highlight styling were removed, each remaining row shows
a `+` affordance, and the counter reads "N available · N in lineup". The
all-taken empty state names the lineup and says how to bring a piece back.

Context: duplicates were already structurally impossible — the picker was a
toggle guarded by an `includes` check, so clicking a selected piece removed it
rather than adding a second copy. This change is about clarity, not a defect.

Verification: `npx tsc --noEmit`, lint, 710/710 tests, and the 445-page
`npm run build` passed. Signed-in browser QA: on Slideshow 1 the counter read
78 available / 13 in lineup with no ✓ anywhere; adding a piece moved it to
77/14 and it vanished from the picker; removing it restored 78/13 and it
reappeared; a random Non-jewelry fill of Slideshow 3 went 89/0 → 79/10 with
**zero** drawn pieces left showing in the picker; and switching back to
Slideshow 1 correctly showed its own 78/13 rather than Slideshow 3's numbers.
Nothing was saved.

## 2026-08-04 - Random draws now fill the editable lineup instead of rotating

Owner asked that choosing a random scope immediately populate the list so the
drawn pieces and their order can be adjusted. That is incompatible with the
previous behaviour by construction: a live random mode re-drew server-side on
every cache rebuild, so any arrangement the admin made would have been thrown
away. Random therefore became a **fill action** — a curated starting point
rather than a rotating source.

The three mode radios were replaced by three buttons — **Gold jewelry**,
**Silver jewelry**, **Non-jewelry items** — that each replace the active
slideshow's lineup with a fresh draw of up to 10 available pieces. The drawn
set lands in the ordinary editable list (reorder, recolor, remove, add) and is
merged into the picker catalog first so thumbnails and titles render even for
pieces outside the loaded page. Drawing again gives a different set. The manual
editors no longer dim, the preview no longer shows a separate "random sample",
and every save writes `selection_mode*` as `manual`.

The server-side random resolution and the mode columns were left in place and
still honour a stored random value, so nothing breaks half-migrated; nothing in
the UI sets one, so a legacy stored mode converts to `manual` on the next save.
If a live rotating source is ever wanted again, it must not also be editable.

Verification: `npx tsc --noEmit`, lint, 710/710 tests, and the 445-page
`npm run build` passed. Signed-in browser QA on the (empty) Slideshow 3:
**Non-jewelry items** drew 10 rows into the editable list with the notice
"Slideshow 3 filled with 10 random non-jewelry items", the tab count went
0 → 10, the drawn pieces were correctly non-jewelry (silver tazza, teaspoons,
decanter label, carving knife), Move down reordered row 1 with row 2, Remove
took the list to 9, and the live preview followed at 9 images. Nothing was
saved — the draw was left unsaved so no database write occurred.

## 2026-08-04 - Added a third hero slideshow

The hero now hands over between THREE slideshows instead of two: A exits while
B descends, B holds, B exits while C descends, C holds, then the frame
releases. Every pane exits upward and every arriving pane descends from above,
so both crossings look identical. C spins right-to-left like A (only B is
reversed), giving an A→B→C alternation of ring direction.

The runway grew from 170svh to 290svh to carry two crossings and two holds,
and the single `CROSSING_END` constant was replaced by three phase boundaries
(`PHASE_1_END` 0.31, `PHASE_2_START` 0.5, `PHASE_2_END` 0.81) driving two
independent crossing clocks. B is the only pane that both arrives and departs,
so its transform carries both terms and its feather takes whichever crossing
is currently moving it (`max(1 - t1, t2)`); a pane is inert whenever it is
offscreen, which for B means before it arrives and again after it leaves.

C follows the second slideshow's pattern end to end: its own curated lineup in
a new twin table `carousel_selection_third`, its own item-source mode in
`carousel_settings.selection_mode_third`, its own Slideshow 3 tab in Admin
Settings, and the same mirror-Slideshow-1 fallback when its lineup is empty or
its table unmigrated. Both live in one new migration,
`next-app/carousel/sql/add-third-lineup.sql` — **must be run manually in
Supabase**. `saveSettings` now reports `thirdModePersisted` separately so a
half-migrated database names the right SQL file, and the per-lineup save
warnings were folded into one list. The cached payload key moved to v4 and
carries `thirdItems`; the admin panel's labels are derived from the lineup list
rather than hardcoded pairs, and its button now reads **Save All Slideshows**.

C mounts later than B — B still arms on first scroll intent or idle, while C
waits until scroll progress passes 12% — so a visitor who never scrolls past
the first hold never pays for it, and server HTML still carries exactly one
carousel.

Verification: `npx tsc --noEmit`, lint, 710/710 tests, and the 445-page
`npm run build` passed. Browser-walked the whole runway: at rest A fills with B
and C parked above and inert and C unmounted; mid A→B both live and C mounted;
B locked with A inert; hold B unchanged; mid B→C with B and C both live and A
inert; C locked with A and B inert; hold C unchanged. Computed
`animation-direction` confirmed A normal, B reverse, C normal.

## 2026-08-04 - Matched pane speeds; random lineups split three ways

Reverted the hero's speed differential: `PANE_A_TRAVEL` is back to 100, so both
panes travel exactly one frame height and move at matching speeds. The constant
stays as the single depth control (above 100 A outruns B) with its rationale in
place, since it has now been trialled in both directions.

The carousel's random-population choices changed from two metal-only options to
three: **Random gold jewelry**, **Random silver jewelry**, and **Random
non-jewelry items**. Non-jewelry spans both metals deliberately — it is the
catalog's "everything else" (coins, bullion, silverware, other), which is not a
metal-first choice. Stored values are now `random_gold_jewelry`,
`random_silver_jewelry`, `random_non_jewelry`; the superseded `random_gold` /
`random_silver` map forward to their `_jewelry` equivalents so a setting saved
earlier keeps drawing randomly instead of silently reverting to its curated
lineup.

The jewelry/non-jewelry split reuses the shop's existing Jewelry & Watches
rule rather than inventing a second one. Because that split is inferred in
application code from type/tags (not a column), the draw pushes only the metal
constraint to the database and applies the jewelry test in code; the random
query requests the extra inference columns while the curated query keeps its
lean projection. `isProductJewelryItem` and `PRODUCT_WEARABLE_JEWELRY_TYPES`
now live beside `inferProductJewelryType` in `types/product.ts` as the
canonical set, `SHOP_JEWELRY_ITEM_TYPE_KEYS` was exported, and a new test
asserts the two lists stay in step so shop and carousel cannot drift apart.

Verification: `npx tsc --noEmit`, lint, **710/710** tests (7 new covering mode
normalization, legacy forward-mapping, scope resolution, the shop/carousel
drift guard, and jewelry classification), and the 445-page `npm run build`
passed.

Two things were NOT verified in the browser this round and are listed in
`TASKS.md`: the hero's matched-speed motion (the Browser pane was hidden, so
`document.hidden` suspended `requestAnimationFrame` and the rAF-throttled
scroll handler could not run), and the admin panel's three radio options (the
signed-in admin session had expired and signing in is the owner's to do).

## 2026-08-04 - Reverted slideshow B to descending; kept the parallax depth

The rise-from-below trial was reverted at the owner's request: B again waits
above the pinned frame and descends into place, opposite A's upward exit. The
speed differential added during the trial was deliberately KEPT — A still
travels 135% of a frame height to B's fixed 100%, so the departing layer
reads as nearer the viewer.

Because both panes move upward relative to their own boxes, each one's BOTTOM
edge is the boundary sweeping through open frame in this configuration, so
B's feather moved from its top edge back to its bottom and A's stayed on its
bottom. Both still reach zero where the edge is offscreen or flush, keeping
the resting and locked heroes full-bleed.

Verification: `npx tsc --noEmit`, lint, 703/703 tests, and the 445-page
`npm run build` passed. Browser-measured: B parks at -99.9% (above the frame)
and descends to 0 by the end of the crossing while A runs to -134.9%, holding
the 1.35 ratio; at rest A is unmasked and covers the frame with B above and
inert; at hold B is unmasked and covers it with A gone and inert; scrolling
back restores the resting state exactly.

## 2026-08-04 - Hero slideshow B now rises from below, slower than A

Owner trial, then kept: slideshow B enters from BELOW the pinned frame and
rises into place instead of descending from above. Reversing it alone made the
two panes tile edge to edge and travel at the same rate, which read as one
rigid filmstrip rather than parallax — so at the owner's direction A now
travels further over the same scroll (`PANE_A_TRAVEL`, 135% of a frame height
vs B's fixed 100%). B's travel cannot change: it must be fully offscreen at
rest and exactly flush when locked. The faster departing layer reads as nearer
the viewer.

That differential opens a band between A's trailing edge and B's leading edge,
so both boundaries are now feathered by a shared `setEdgeFeather` helper, each
reaching zero where its edge is offscreen or flush — A unmasked at rest (a
feather there would fade the resting hero's bottom edge), B unmasked once
locked. The frame continues to paint A's live swept background, so the band
reads as backdrop the pieces have flown off rather than a hole.

Verification: `npx tsc --noEmit`, lint, 703/703 tests, and the 445-page
`npm run build` passed. Browser-measured across the runway: A/B travel ratio
held at exactly 1.35 (at p=0.3, A moved 67.5% of a frame height to B's 50%),
the visible band peaked near 25% mid-crossing and closed to zero at lock, and
both endpoints were confirmed full-bleed — at rest A unmasked and covering the
frame with B parked below and inert, at hold B unmasked and covering with A
gone and inert, and scrolling back restored the resting state exactly.

Note on an earlier verification gap: while the Browser pane was hidden,
`document.hidden` was true and the browser suspended `requestAnimationFrame`,
so the rAF-throttled scroll handler could not run and DOM probes read frozen
transforms. That was a measurement artifact, not a defect; all motion figures
above were taken with the pane compositing.

## 2026-08-04 - Dropped the Payment card; items moved atop the order summary

The *Payment* card was removed: PayPal is the only method, so a card whose
only job was to announce that was noise — the buyer chooses PayPal-vs-card
inside PayPal's own buttons. Its privacy notice moved to the foot of the
Shipping card (the form it actually describes), and with one card left in the
column the Step 1 / Step 2 eyebrows were dropped too.

Items moved from a separate card at the bottom of the rail into the top of
the **Order summary** card, above the totals — the near-universal checkout
order (Shopify, Stripe Checkout): confirm what you're buying, then what it
costs, then pay. **Edit cart** moved up beside the summary heading.
`OrderSummary` gained `heading={null}` to render item rows with no heading of
their own inside a card that already has a title.

Fixed a latent sticky bug found while measuring the merged rail: the summary
was 1004px against a 900px viewport, and a sticky box taller than the viewport
pins its top and leaves its bottom — the pay button — permanently unreachable.
The rail also never actually stuck, because `align-items: start` made it
content-sized and gave sticky zero travel. Now the grid stretches, the sticky
element is the card inside the rail rather than the rail itself, and the card
is capped at `calc(100svh - 7rem)` with internal scroll.

Verification: `npx tsc --noEmit`, lint, 703/703 tests, and the 445-page
`npm run build` passed. Browser-verified in both locales at 1440x900 and
375px: one left card (Shipping / Envío), no Step or Paso eyebrows, privacy
notice retained, summary children in the order head → items → totals → terms →
confirm → pay, sticky computed at top 88px with 205px of travel and no
overflow-clipping ancestor, card fits the viewport and scrolls internally with
the pay area reachable, and on mobile the card falls back to static with no
height cap and no horizontal overflow.

## 2026-08-04 - Delivery method moved above the address; Notes box removed

Two owner refinements to the new checkout. The **Notes (optional)** textarea
was removed from the Payment card; `customer.notes` stays in state and in the
PayPal payload as an empty string, so the server contract and order records
are unchanged and only the input is gone.

The **Delivery method** radio group moved to the very top of the Shipping
card, above contact details and the address, because it decides whether a
shipping address is required at all — a Local Pickup buyer was previously
filling in an address before reaching the control that made it unnecessary.
Local Pickup's description now says "No shipping address needed," the address
hint's pointer flipped from "below" to "above," and a **Contact details**
subhead was added so the card reads Delivery → Contact → Address.

Verification: `npx tsc --noEmit`, lint, 703/703 tests, and the 445-page
`npm run build` passed. Browser-verified in both locales: subheads render in
the order Delivery method → Contact details, the delivery block sits above the
address block by measured offset, selecting Local Pickup collapses the address
into the optional accordion and drops shipping to $0.00 while Full Name /
Phone / Email remain the only required fields, and no textarea remains on the
page.

## 2026-08-04 - Checkout rebuilt as a single-page two-column layout

Owner supplied a mainstream retail checkout as the model. The four-step
wizard (Summary → Delivery → Contact → Review & Pay, plus its step-chip
indicator) was replaced by one page with everything visible: a left column
holding **Shipping** (contact fields, address, delivery radio cards with live
tier fees) and **Payment** (PayPal method card, notes, privacy notice), and a
right rail — sticky from 1024px — holding **Order summary** (totals, policy
links, confirmation checkbox, PayPal buttons under the total) and **Items**
with an **Edit cart** control. Columns stack below 1024px with the summary
last. The header link changed from *Back to shop* to **Back to cart** and
reopens the cart drawer over the page instead of navigating away and
discarding entered details; *Edit cart* opens the same drawer.

`OrderSummary.tsx` gained an exported `computeOrderTotals` plus an
`OrderTotals` card so the totals rail and the item list derive money from one
place; `OrderSummary` itself now takes `showTotals` / `heading` /
`headingAction` / `bare` so it can render as the items panel inside another
card. Row order in the new card reads Subtotal → Shipping → Shipping Cost →
FL Sales Tax → **Total due**. Nothing beneath the presentation layer changed:
payReady gating, the confirmation checkbox as a hard gate, missing-field
messaging, effective-shipping-method derivation, order-id reuse, capture
recovery, and the printable confirmation screen are all as before.

Verification: `npx tsc --noEmit`, lint, 703/703 tests, and the 445-page
`npm run build` passed. The icon-integrity guard correctly rejected a
`local_shipping` AppIcon name that is not mapped (switched to the mapped
`inventory_2`) — the guard did its job. Browser-verified in both locales: the
two-column layout renders, Back to cart and Edit cart open the drawer without
losing form state, the pay gate showed "Complete the required details" until
address + checkbox were satisfied and then enabled the PayPal buttons, FL tax
computed on merchandise + shipping ($502.74 on $8,379 = 6%), total due
reconciled to $8,881.74, and at 375px the columns stack with no horizontal
overflow. No payment was submitted.

## 2026-08-04 - Cart drawer totals show an explicit Shipping row

The cart drawer's totals block now lists **Shipping — Calculated at checkout**
between Subtotal and FL Sales Tax (`Envío — Calculado al finalizar la compra`
in Spanish), and the small disclaimer that sat under Est. Total ("Spot prices
may vary. Tax is an estimate; shipping is calculated at checkout.") was
removed — the new row states the shipping half directly. The conditional
`*` price-confirmation note was deliberately kept, since deleting it would
orphan the asterisk that `hasUnknown` still renders on the subtotal.

Verification: `npx tsc --noEmit`, lint, 703/703 tests, and the 445-page
`npm run build` passed. Browser-verified in both locales with a 4-item cart:
row order reads Subtotal → Shipping → FL Sales Tax → Est. Total, the old note
is absent, and at a 320px viewport the longer Spanish value stays on one line
with no horizontal overflow.

## 2026-08-04 - Random gold/silver lineup modes for both hero slideshows

Each slideshow's admin control gained a three-way item source: **Manual
lineup / Random gold items / Random silver items**, persisted as
`carousel_settings.selection_mode` / `selection_mode_alt`
(`next-app/carousel/sql/add-random-lineup-modes.sql` — **must be run manually
in Supabase**; unknown/missing values fail closed to manual). In a random
mode the cached home payload (key bumped to v3) draws up to 10 random
available products of that `products.category` ('Gold' | 'Silver') from a
bounded 200-candidate pool per rebuild — so the lineup refreshes itself every
~5 minutes and on every admin save, sold items dropping out automatically.
Curated selection tables are untouched by random modes; switching back to
Manual restores the saved lineup exactly. Random items carry no per-photo
color curation and inherit the white arc.

Panel behavior: the radio sits under the lineup tabs; in a random mode the
product picker and order list dim and become inert (visible-count inputs stay
active), and the live preview shows a locally shuffled sample labeled
"(random sample)". `saveSettings` now reports whether the mode columns
persisted so a pre-migration save warns "Random mode was NOT saved: run
carousel/sql/add-random-lineup-modes.sql" instead of silently dropping the
toggle.

Also confirmed in passing: the owner ran add-second-lineup.sql —
`carousel_selection_alt` holds a live 10-item Slideshow 2 lineup, and the
homepage scroll reveal renders it distinctly from Slideshow 1.

Verification: `npx tsc --noEmit`, lint (after satisfying the React Compiler
rules: `showNotice` hoisted into a `useCallback` above its first effect
reference), 703/703 tests (payload fixtures extended with modes), and the
445-page `npm run build` passed. Browser-verified signed-in: radios load from
settings (Manual pre-migration), Random silver on Slideshow 2 and Random gold
on Slideshow 1 each rendered a 10-item sample preview with the manual editors
dimmed at 0.45/pointer-events none while count inputs stayed active, and
switching back restored the curated state without saving. No database writes
were made during QA.

## 2026-08-04 - Second slideshow's ring now spins the opposite way

Owner asked for the second slideshow's photos to flow left-to-right across the
front (the default ring flows right-to-left). `Carousel` gained a `reverse`
prop: it sets `animation-direction: reverse` on the ring, mirrors the angle
the per-frame sample derives from the animation clock (the clock still counts
forward while the applied rotation is negated), and flips the hidden-back
crossing test (angles shrink on a reversed ring), so the front-card theme,
backface hit-testing, background sweep, and infinite-window photo cycling all
stay correct. `HomeHero` passes it through as `reverseSpin`, set only on the
stack's pane B. An earlier misread that briefly reversed pane B's VERTICAL
travel (rise-from-below) was fully reverted; B still descends from above.

Verification: `npx tsc --noEmit`, lint, 703/703 tests, and the 445-page
`npm run build` passed. Browser-verified: computed ring rotation deltas show
pane A advancing + and pane B advancing − simultaneously; both rings cycled 3
photo swaps in 12s (windowing intact in both directions); sweep/theme correct
at the hold; pane B's descend-from-above travel and feather restored.

## 2026-08-03 - Second hero slideshow got its own lineup + admin control

The scroll-revealed second slideshow can now show a different set of pieces.
New twin table `public.carousel_selection_alt`
(`next-app/carousel/sql/add-second-lineup.sql` — **must be run manually in
Supabase**) mirrors `carousel_selection` exactly; a twin table rather than a
slot column so the live table's `product_id` primary key is untouched and one
product may appear in both lineups. `carouselData.ts` reads/writes take a
`lineup` ('primary' | 'alt') parameter; alt reads return [] while the table is
unmigrated. The cached home payload (key bumped to v2, same `home-carousel`
tag) fetches both lineups; an empty alt lineup makes slideshow B mirror
slideshow A, which is also the fallback and pre-migration behavior.

Admin Settings' Store Carousel Hero panel gained Slideshow 1 / Slideshow 2
tabs over the shared product picker; each lineup keeps independent selection,
order, and White/Black grouping, and one **Save Both Slideshows** action
writes both plus settings. If the alt table is missing, the save reports
"Slideshow 1 and settings saved" plus exactly which SQL file to run.

Perf: slideshow B is no longer mounted with the page. It arms on first scroll
intent (scroll/wheel/touch) or `requestIdleCallback` (2.5s timeout),
whichever comes first — server HTML carries exactly one carousel, and initial
load fetches only lineup A's images. Reduced motion never arms it. Combined
with the ring's existing IntersectionObserver pause, at most one carousel
animates except during the visible crossing itself.

Verification: `npx tsc --noEmit`, `npm run lint` (clean), 703/703 tests
(payload test extended for `altItems`), and the 445-page `npm run build`
passed. Browser-verified: SSR HTML contains one carousel and an empty pane B;
B arms and crosses with its own ring; signed-in Admin Settings shows working
tabs with lineup isolation (edits to Slideshow 2 left Slideshow 1's 13 rows
untouched; test edits reverted unsaved, no database write).

## 2026-08-03 - Softened the descending slideshow's leading edge

The second slideshow's bottom boundary cut a hard line (plus the section's
own `border-b`) across the pinned frame during the crossing. Two changes: the
hero's bottom separator moved off the slideshow sections onto
`.home-hero-stack-frame`, so no border line ever sweeps through mid-frame, and
pane B now gets a scroll-driven `mask-image` feather on its leading edge —
`(1 − t) × 9rem` tall, so the blend is widest at entry and shrinks to nothing
as B locks in, restoring the full-bleed hero for the hold and release. The
mask is removed under reduced motion and at rest. Pane A needs no feather: the
frame background mirrors A's swept background each scroll frame, so A's edge
meets an identical color.

Verification: `npx tsc --noEmit`, `npm run lint`, 702/702 tests, and the
445-page `npm run build` passed after clearing a corrupt generated
`.next/dev/types/validator.ts` (dev-server cache artifact, disposable).
Browser-verified: soft blend at t≈0.45 where the owner's annotation showed the
hard edge, and mask cleared (full bleed) at the hold.

## 2026-08-03 - Hero text/form now stay pinned; only the slideshows parallax

Refined the hero stack per owner direction: the headline, "Get first look"
sign-up, CTA buttons, and legibility halo no longer ride pane A out of the
frame. `HomeHero` was reduced to the slideshow pane only (carousel + swept
background + spinner, reporting its centered photo's light/dark arc through a
new `onThemeChange` callback; the `decorative` prop is gone), and the overlay
content moved to a new `HomeHeroOverlay`
(`next-app/src/components/home/HomeHeroOverlay.tsx`). `HomeHeroStack` now
composes two slideshow panes plus one pinned overlay layer (z-index 3,
pointer-events pass-through) that stays exactly in place while the slideshows
cross beneath it, and scrolls away with the frame at release. The overlay's
text theme follows the dominant slideshow (pane A before the crossing
midpoint, pane B after). Reduced motion now collapses the runway to the frame
height (no travel, pane B hidden) instead of unsticking the frame.

Verification: `npx tsc --noEmit`, `npm run lint`, 702/702 tests, and the
445-page `npm run build` passed. Browser-verified on desktop and 375px mobile:
headline stayed at viewport y=64 through mid-crossing (panes at ±50%) and hold
(A −100% inert / B locked), text+slideshow released together (frame and
headline both at −363px past the runway), and scroll-back restored the initial
state.

## 2026-08-03 - Homepage hero became a scroll-pinned two-slideshow parallax stack

The homepage hero now renders through `HomeHeroStack`
(`next-app/src/components/home/HomeHeroStack.tsx`): a scroll runway
(hero height + 170svh) whose sticky, overflow-hidden frame pins the hero below
the header. Scroll progress drives a two-layer parallax — pane A (the existing
live hero with headline, sign-up, and CTAs) slides up and away while pane B, an
identical decorative copy of the slideshow (new `decorative` prop on `HomeHero`
renders carousel/sweep/halo only), descends from above in the opposite
direction. B locks into the frame at 60% of the runway, holds through the
remainder, then the sticky frame releases and the slideshow scrolls away
normally with the page. Transforms are written imperatively per rAF-throttled
scroll event; a pane is `inert` only while fully offscreen, so the page keeps
one interactive hero, one h1, and one subscribe form. The frame paints hero A's
current swept background so the uncovered wedge below the crossing panes reads
as canvas. `prefers-reduced-motion` collapses the stack to the original single
static hero via CSS only.

Verification: `npx tsc --noEmit`, `npm run lint`, 702/702 tests, and the
445-page `npm run build` passed. Browser-verified on desktop and 375px mobile:
initial state, mid-crossing (A −50%/B −50%), hold (A −100%/B 0%, A inert),
sticky release into the services strip, and scroll-back restoration.

## 2026-08-03 - Made Latest Posts channel sections collapsible

The Instagram and Facebook headers inside the **Latest Posts** modal are now
independent, full-width disclosure controls. Both channels open expanded by
default; clicking either header collapses its complete post grid or empty state
down to one compact row with the current item count and a directional chevron.
The controls expose `aria-expanded` and `aria-controls`, and their state remains
intact while the owner temporarily enters a comment or removal confirmation.

Verification: the focused Social Queues test passed 8/8; the full suite passed
702/702; `npx tsc --noEmit`, `npm run lint`, and the 445-page `npm run build`
passed. The production preview was restarted on port 3002. No provider mutation
or database change was involved.

## 2026-08-03 - Added Latest Posts management to Social Queues

Added a **Latest Posts** button and wide admin modal backed by the 12 newest
rows still marked published in each channel. The bounded server query reuses
the queue page's minimal product-summary lookup. Each post offers its live link,
local manager, and conservative remote status refresh.

Added admin-only, 1,000-character-bounded owner comment routes for Instagram
and Facebook. They reuse the same authenticated comment clients already used
for SOLD markers, record only audit outcomes, and never persist comment text.
Facebook posts can be permanently removed through the existing delete path
after an explicit destructive confirmation. Instagram instead exposes **Open
to remove**, truthfully requiring removal in Instagram followed by Refresh
status. No database migration or new environment value is required.

Verification: focused Social Queues/background tests passed 13/13; the full
suite passed 702/702; `npx tsc --noEmit`, `npm run lint`, and the 445-page
`npm run build` passed. The production preview was restarted on port 3002.
Signed-in visual interaction remains a manual smoke item because browser
automation's localhost URL policy blocked the final reload; no comment, delete,
refresh, or external post action was submitted during QA.

## 2026-08-03 - Added selected-row bulk publishing to Social Queues

Added independent row selection to the Instagram and Facebook queue sections.
Only connected, fully prepared rows are selectable; each section offers
**Select all ready** and one **Post selected now** confirmation that lists the
chosen products and repeats the channel's publishing warning.

The route-persistent background provider now accepts a same-channel batch and
posts it sequentially in visible queue order through the existing receipt-safe
single-post API. Only one individual post or batch runs per tab. Progress shows
the current and completed counts; the first failure stops the sequence, and
retry resumes at the failed item rather than intentionally reposting completed
entries. No new database schema, environment value, or production SQL step is
required.

Verification: focused queue/background-publish tests passed 11/11; the full
suite passed 700/700; `npx tsc --noEmit`, `npm run lint`, and the 443-page
`npm run build` passed. Signed-in browser QA loaded both current empty-channel
states with no runtime console errors. Because neither queue contained a row,
QA did not create a reservation or public post merely to exercise selection.

## 2026-08-03 - Removed the social queue daily limit

Removed the owner-configured daily post limit from the Instagram and Facebook
queue pipeline. Connection reads, settings/status APIs, admin settings, queue
dashboard, database bootstrap schemas, and scheduled workers no longer expose
or enforce `daily_post_limit`. Existing production columns may remain safely as
unused data; no production SQL migration is required.

Each scheduled worker invocation is still bounded to 25 due rows to protect a
single runtime, and later invocations continue any remainder. This is not a
daily quota. Instagram continues to honor Meta's provider-enforced rolling
publishing limit when the provider reports it; Facebook has no corresponding
local or queryable daily cap.

Verification: targeted social queue/background-publish tests (10/10), full test
suite (697/697), `npx tsc --noEmit`, `npm run lint`, and a 443-page
`npm run build` all passed. Signed-in browser QA confirmed that Social Queues
and Admin Settings no longer display the removed daily-limit controls.

## 2026-08-03 - Retired stale planning and handoff documentation

Completed the owner-approved deletion pass after a read-only documentation
audit. Removed 41 superseded Markdown files: both 19-file Etsy/eBay planning
folders, the obsolete carousel implementation handoff, the completed legacy
removal report, and the kickoff meeting snapshot. The three empty plan/meeting
directories were removed afterward. Historical references remain in older
changelog entries as chronology, not live links or instructions.

Before deletion, current provider configuration, recovery sequencing,
compliance boundaries, state behavior, and remaining verification limits were
consolidated into `features/etsy-sync.md` and `features/ebay-sync.md`. The
Instagram 699-line plan/build log was replaced by a concise current posting
contract and renamed `features/instagram-posting.md`. The 195-line shipping
research plan was replaced by the current tier tables, marketplace IDs,
operating rules, and deferred high-value option, then renamed
`features/shipping-tiers.md`.
`AGENTS.md`, the project index, overview, structure map, architecture, decisions,
status, tasks, compliance audit, and Next app README were reconciled to the new
documentation set. No application code, SQL, provider state, or secrets changed.

## 2026-08-03 - Project memory reconciled for session close

Completed a full `project-docs/` consistency audit after the social scheduling
and responsive-queue work. `CURRENT_STATUS.md` was reduced from 1,012 lines of
mixed session history to a 142-line deployment/system snapshot. `TASKS.md` was
reduced from 1,000 lines to a 168-line actionable backlog plus a short recent-
completion summary. Historical implementation detail remains in this changelog;
operational provider IDs remain in their feature runbooks.

Corrected stale current-state claims across overview, integrity, structure,
architecture, clients, compliance, localization, online-shop, Instagram,
Facebook, Etsy, eBay, and shipping-tier documents. The reconciled memory now
records: `.com` migration and external registrations complete; the newer local
batch still awaiting deploy/smoke; 696-test/443-page build baseline; Surette
Systems as current service identity; applied social/card and marketplace
shipping schema; all 14 marketplace tier objects provisioned; seven Eastern
social slots; and the remaining owner/provider work in one current task list.

No application or database state changed during this documentation pass. The
same session's application verification remained green: 696/696 tests,
TypeScript, lint, and the 443-page production build.

## 2026-08-03 - Social queue buttons stay contained and scheduling gains noon, 2 PM, and 4 PM

Reworked each Social Queues action cell into a two-column grid with a 160px
minimum and fluid type, tracking, padding, gap, and edit-icon sizing. The grid
can still grow to the established desktop width, but no longer collapses to a
width smaller than its labels. Signed-in measurements at both 900px and 600px
viewports confirmed **Edit post**, **Post now**, **Change time**, and **Remove**
all keep their scroll widths within their own button boundaries.

Expanded the one shared Eastern posting allowlist from four to seven choices:
**noon, 2 PM, 4 PM, 6 PM, 8 PM, 10 PM, and midnight**. The default-next-slot
calculation, fixed picker, owner copy, server validation, dashboard worker
summary, and regression tests now consume that same ordered list. Both Netlify
drip schedules expanded from `0 0-5,22-23 * * *` to `0 0-5,16-23 * * *`, the
UTC-hour union covering all seven slots in EDT and EST. Workers still require
`scheduled_for <= now()`, so extra daylight-saving coverage cannot publish a
reservation early.

Signed-in QA opened item 39's Instagram **Change time** modal and confirmed all
seven choices with its existing 6 PM value selected, then cancelled without a
write. No schedule, queue state, or public post changed. Verification: 696/696
tests, `npx tsc --noEmit`, full lint, and the 443-page production build pass.

## 2026-08-03 - Social setup clarifies that the generated card is slide 1

Replaced the mirrored Instagram/Facebook setup note “You will review that actual
card next,” which could imply that the generated card follows the product
photos. Both panels now say Save & prepare uses the CARD-marked photo to create
the final card **as slide 1**, and that the owner reviews that finished first
slide before publishing.

Signed-in Instagram verification on item 39 showed the corrected setup note;
the existing prepared-review label independently read “first is the card.” The
edit view was opened read-only and nothing was saved or re-prepared. `npx tsc
--noEmit` and full lint pass.

## 2026-08-02 - Social Post now becomes a navigable background task

Added a gold **Post now** button directly beside **Edit post** on every ready,
connected Instagram and Facebook queue row. The four row controls use a stable
two-column layout so the two primary actions remain together while **Change
time** and **Remove** form the second row. Unprepared or disconnected rows keep
Post now visible but disabled with an explanatory tooltip.

Post now opens a channel-specific Admin modal before any write. It names the
product and channel, says the scheduled reservation will be bypassed and the
post becomes public immediately, and repeats Instagram's no-edit/no-API-delete
limitation where applicable. Confirmation now closes that dialog immediately
and hands the existing admin sync contract to a single route-persistent provider
mounted in the locale layout. The owner can navigate normally while the fetch
and any bounded Instagram processing continuation remain active.

A lower-right widget animates in from the confirmation with a warm gold orbital
spinner. Its compact state names the channel and says it is working in the
background; clicking expands product name, live provider message, and a
Minimize action. Success swaps the spinner for a green check, expands as a small
notification, refreshes the current route, and closes after five seconds. An
error turns red and remains available with Dismiss and receipt-safe Try again.
Only one publish runs at a time in a tab. Daily limits and other non-processing
states stop immediately instead of being retried; only the explicit
`publishing` state may continue, up to four bounded requests.

The two midnight item 10 reservations had already left the queue by the later
signed-in browser pass, so QA did not manufacture another queue entry or risk a
duplicate post. Instead, the exact production widget markup/styles were rendered
through a temporary local preview, visually verified at desktop size, and then
the preview file and empty directory were removed. Dedicated tests cover
processing→published continuation, no-retry daily-limit behavior, error
surfacing, and route-persistent provider placement. Verification: 696/696 tests,
`npx tsc --noEmit`, full lint, and the 443-page production build all pass.

## 2026-08-02 - Social queues gain fixed evening scheduling and row controls

Replaced the advisory twice-daily FIFO projection with an explicit scheduling
pipeline. Instagram and Facebook can now be scheduled only for **6 PM, 8 PM,
10 PM, or midnight Eastern**. A shared date-and-slot modal appears from each
channel manager, the combined review's new **Schedule both posts** action, and
the queue dashboard's **Change time** action. It defaults to the next valid
slot, treats midnight as the end of the selected date, and never exposes a
free-form minute picker.

The queue endpoints independently validate that the requested instant is one of
those four `America/New_York` slots, is still in the future, and is not more
than twelve months away. New `scheduled_for` columns hold the intended posting
time while `queued_at` remains the original approval audit time. Rescheduling
preserves `queued_at`; removing a queue entry clears both timestamps but keeps
the prepared caption and renditions. The Social Queues page now orders by the
scheduled reservation, shows both timestamps and timing state, and gives every
row **Edit post**, **Change time**, and confirmed **Remove** controls.

Both Netlify drip functions now run on the hour across the UTC-hour union that
covers all four Eastern slots in EDT and EST. Their store queries claim only
rows with `scheduled_for <= now()`, ordered by scheduled time and then approval
time. Extra daylight-saving coverage cannot publish early, and the existing
rolling daily cap can delay but never advance a reservation.

Added `supabase/social-scheduled-posting-2026-08.sql` plus the same schema
contract in the canonical Instagram/Facebook SQL. The migration adds/indexes
both columns, safely moves existing queued rows to future allowed evening slots
instead of making them immediately due, and updates Instagram's atomic claim
helper. The owner applied it on 2026-08-02. A signed-in dashboard refresh then
loaded both channels successfully, reported both schedulers Ready, and showed
the existing Instagram and Facebook item 10 rows scheduled for Aug 3 midnight
EDT with their original Aug 2 9:23 PM EDT queue timestamps intact. The
Instagram reschedule modal also read that value and exposed only the four fixed
slots; it was cancelled without saving. Nothing was published or mutated.

Signed-in browser verification confirmed the four-option picker, Eastern-Time
copy, and midnight explanation without saving queue state or publishing.
Verification: 692/692 tests pass with `npm test -- --maxWorkers=4`; `npx tsc
--noEmit`, `npm run lint -- --no-cache`, and the 443-page `npm run build` all
pass.

## 2026-08-02 - Admin gains a unified Social Media Queues dashboard

Added **Social Queues** as a first-class main Admin tab and built the dynamic
`/admin/social-queues` route. The dashboard keeps the two channel queues
separate and oldest-first while showing one owner-facing overview: connected
account/Page, scheduler readiness, daily post cap, trailing-24-hour post usage,
Eastern run times, next/last scheduled run, latest result, and the total across
both channels.

Every queue entry shows its channel position, product photo/title/inventory
number/status, preparation readiness, exact Eastern queued time, elapsed wait,
and an estimated publish window. The projection simulates the real twice-daily
UTC schedules and rolling 24-hour cap, including already-published posts; copy
labels it advisory because manual posts, failures, or setting changes can move
the result. Each row links directly to its Instagram/Facebook manager and an
outlined Refresh action reloads the server state in place. Queries select only
the dashboard columns and cap each queue at 200 rows.

Queue-row Manage links carry the allowlisted `returnTo=social-queues` origin.
The shared marketplace manager then labels its outlined return action **Back to
Social Queues**, targets the queue dashboard, highlights Social Queues in the
Admin header, and preserves the origin across Instagram/Facebook (or other
marketplace) tabs. Direct manager URLs without that exact origin retain **Back
to Products**, so the existing product workflow does not change.

While tracing the displayed schedule, found and fixed a pre-existing state
contract mismatch: `queueProduct` writes `sync_state = pending`, but both
scheduled drips selected only `review`, so a visibly queued prepared post could
never drain. Both drips now accept `pending` and `review`, with a source guard
and pure schedule-projection tests. The signed-in ultra-wide preview showed item
10 in both local queues, the exact queued time, and correctly offset Instagram
(10:20 AM ET) / Facebook (10:40 AM ET) projections. Refresh was exercised; no
queue entry was changed and nothing was published.

Verification: 689/689 tests pass with `npm test -- --maxWorkers=4`; the eBay
sanitize test that timed out once under unrestricted worker contention also
passed alone; `npx tsc --noEmit`, `npm run lint -- --no-cache`, and the 443-page
`npm run build` all pass.

## 2026-08-02 - Combined social review can queue both channels

The shared Instagram/Facebook review modal is now titled **Publish or queue
both channels** and places an outlined **Add both to posting queue** action
beside the gold public-publish action. Queueing is allowed only when both final
reviews exist and their opening sentences match. It calls each channel's
existing queue contract without invoking either publish path, reports the two
results independently, and changes each successful channel label to **In
posting queue**. The public-post warning remains visually separate above the
two grouped actions.

The signed-in item 10 test uncovered an older Instagram-only queue regression:
`sync_state = pending` made the preview ignore its stored prepared caption,
replace the conversational opener with the fallback, mark the review stale,
and hide the unqueue control. Prepared-caption selection is now based on the
stored caption plus prepared renditions, not the transient queue state, and is
shared with Facebook through `getPreparedSocialCaption`. The reviewed caption
therefore stays byte-for-byte stable while queued.

Unqueue had a companion state bug on both channels: it cleared `queued_at` but
always left `sync_state = pending`, hiding normal Publish controls even when the
caption and renditions were still fully prepared. It now restores `review` when
those prepared assets exist and uses `pending` only for an actually unprepared
post.

Item 10 was added to both local posting queues through the new modal, both
success states and the preserved Instagram review were verified, then both
queue entries were removed. No post was published and the product's final queue
state is unchanged. Verification: 682/682 tests, `npx tsc --noEmit`, full lint,
and the 441-page production build all pass.

## 2026-08-02 - Generated social cards add a centered availability eyebrow

The shared Instagram/Facebook lead-card renderer now places a small,
letter-spaced **NOW AVAILABLE** line in the card accent color directly above
the item title. It is fixed presentation copy rather than another operator
setting, so both channels receive the same hierarchy on every newly generated
card while captions remain unchanged.

Item 10's prepared Instagram upload was regenerated locally and its dark card
was inspected in the signed-in full-size slide viewer. The label is centered,
clears the two-line title, and does not disturb the photo, specifications, or
price. No post was published. Verification: 679/679 tests,
`npx tsc --noEmit`, full lint, and the 441-page production build all pass.

## 2026-08-02 - Facebook publish receipt recovery prevents duplicate posts

Investigated item 26 after Facebook showed the new post but the manager returned
to its Publish review. The audit row proved Meta had consumed all six prepared
photo ids and the retry logged "These photos were already posted." A read-only
Page-feed check found exactly one post with the prepared caption, created at
8:20:07 PM, while the local row still had no `fb_post_id`.

The publish path now commits Meta's returned post id immediately, before its
optional read-back/permalink enrichment. When a request was interrupted inside
that remaining narrow window, a retry with checkpointed photos reads the recent
Page feed and accepts only one exact caption match created after the photo
checkpoint. Missing or multiple matches never change local state or create a
second post. Meta's consumed-photo error gets the same recovery attempt and
otherwise fails closed.

Prepared captions now remain the source of truth in review, publishing, error,
and published states. Failed UI actions reload the persisted row instead of
leaving the pre-click Publish screen visible. A recoverable consumed-photo error
shows its saved message and a dedicated **Recover published Facebook post**
confirmation that explains no new post will be created.

The signed-in manager used that exact recovery flow to repair item 26. It now
shows Published, the live Facebook permalink, and the original 8:20:07 PM post
time; the remote Page still has the one verified matching post. Verification:
679/679 tests, `npx tsc --noEmit`, full lint, the 441-page production build, and
the final signed-in browser reload all pass.

## 2026-08-02 - Facebook app secret configured and Page reconnected

Configured the server-only `FACEBOOK_APP_SECRET` in gitignored
`next-app/.env.local` and in all five Netlify deploy contexts, then restarted
the local Next development server. No credential value was logged or added to
project memory.

Using the signed-in Meta session, exchanged the short-lived User credential,
derived the **Naples Estate Jewelry** Page token, and inspected it through Meta
before connection. The metadata confirmed the expected Page id, PAGE token type,
Naples Estate Jewelry Social app id, valid state, and data-access limit of
2026-10-31. The signed-in local Settings flow then stored the token through the
normal encrypted connection route and displayed **Connected to Naples Estate
Jewelry** with **Token valid until 10/31/2026**. Recent activity recorded the
successful connection. No Instagram or Facebook post was published during this
configuration pass. The Netlify secret is ready for the next deployment; this
session did not trigger a production deploy.

## 2026-08-02 - Facebook connection now rejects short-lived Page tokens

The Page token rotated earlier on 2026-08-02 passed the existing Page-profile
and feed-read probes but Meta later rejected it with error 190: its session had
expired roughly five hours before the attempted publish. The old validator only
proved that a token worked at paste time, then unconditionally stored
`token_expires_at = null` and told the operator that Page tokens do not expire.

Facebook connection now calls Meta's server-only `/debug_token` endpoint before
any candidate can replace the stored credential. The response must be valid,
belong to the Naples Estate Jewelry Social app, and either report no finite
expiration or have at least 30 days remaining. The earliest positive
`expires_at` / `data_access_expires_at` value is persisted and shown in Settings;
same-day/short-lived, expired, invalid, and wrong-app candidates fail without
changing the connection. Same-Page protection now also remains active while the
stored connection is in `needs_reauth`, rather than only while `connected`.
Token error redaction covers both `access_token` and `input_token` query values.

Admin Settings no longer claims all Page tokens are non-expiring. It explains
that the Page token must be derived from a long-lived User token, reports a
finite date when Meta supplies one, and otherwise says only that Meta reported
no finite expiration. Connection/replacement is disabled until the existing
encryption key and new server-only `FACEBOOK_APP_SECRET` are configured. The
Meta app id defaults to the documented public Naples Estate Jewelry Social app
id and may be overridden with `FACEBOOK_APP_ID`.

At that point, the signed-in local Settings panel was browser-verified with the
secret absent: it showed the explicit configuration warning and kept Connect
disabled instead of accepting another uninspected token. Verification:
676/676 tests, `npx tsc --noEmit`, `npm run lint -- --no-cache`, and the complete
441-page production build all pass. That same-day configuration was completed
later in the entry above: the app secret was added without documenting its
value, local dev was restarted, and the Page was reconnected. No post was
republished during that setup; the Instagram post from the failed two-channel
attempt was already live.

## 2026-08-02 - Card generation is now inseparable from social preparation

### Follow-up: Tiffany hashtags always use #tiffanyandco

The shared Instagram/Facebook hashtag builder now canonicalizes direct Tiffany
brand variants - `Tiffany`, `Tiffany & Co.`, `#tiffanyco`, `tiffanyandco`, and
the full company-name forms - to one deduplicated **`#tiffanyandco`** tag. This
applies to product brands, product tags, and configured base hashtags, so neither
channel can generate the shorter legacy spelling on its next Prepare. Existing
prepared captions remain byte-for-byte review artifacts until explicitly
re-prepared. Item 26's Instagram draft was therefore re-prepared through the
normal owner action, then **Sync wording** refreshed its Facebook draft while
preserving Facebook photos. The combined review now shows `#tiffanyandco` on
both channels; nothing was published. Added Instagram normalization and
Facebook final-caption regressions. Verified with
`npx tsc --noEmit`, `npm run lint -- --no-cache`, `npm test -- --run` (668/668),
and `npm run build` (441 pages), all passing.

### Follow-up: social sync is split into wording, photos, or both

Replaced the misleading ready-to-ready **Match wording** action with three
explicit source-to-target controls in **Publish to both**: **Sync wording**,
**Sync photos**, and **Sync wording & photos**. Wording-only re-prepares the
destination with its existing lineup/crops/card choices; photo-only copies the
source photo curation but deliberately reuses the destination's reviewed
caption; combined sync copies both. Missing-channel Prepare still defaults to
the full source setup and now says so. The signed-in Instagram modal was checked
at desktop width: all three buttons render cleanly with an explicit
`Copy from Instagram to Facebook` direction, and no sync or publish was run.
Added separate route regressions for wording-only and photo-only preservation.
Verified with `npx tsc --noEmit`, `npm run lint -- --no-cache`,
`npm test -- --run` (666/666), and `npm run build` (441 pages), all passing.

### Follow-up: cross-channel preparation now carries the photo setup

The **Publish to both** flow previously copied the ready channel's reviewed
caption but rebuilt the destination from its older independent photo settings.
Preparing Instagram from Facebook, or Facebook from Instagram, now first copies
the ordered lineup, exclusions, crops, card source, and card background, then
generates the destination's own fresh renditions. The direct **Copy setup** API
and combined preparation route now share one server-only implementation, so
stale product-image filtering, live-target protection, platform upload
invalidation, and sync logging cannot drift. Added pure curation sanitization
coverage plus route tests for both directions and copy-before-prepare ordering.
Verified with `npx tsc --noEmit`, `npm run lint -- --no-cache`,
`npm test -- --run` (664/664), and `npm run build` (441 pages), all passing.

### Follow-up: social-caption dashes now follow the spaced house style

The shared Instagram/Facebook opener normalizer now converts unspaced em or en
dashes such as `bracelet—and` to `bracelet — and`, with exactly one space on
each side. This applies to AI output, deterministic fallback text, extracted
prepared captions, and admin edits; compound-word hyphens remain unchanged.
The AI instruction now requests the same punctuation style before normalization
is needed. Added the exact em-dash regression plus en-dash coverage. Verified
with `npx tsc --noEmit`, `npm run lint -- --no-cache`, `npm test -- --run`
(658/658), and `npm run build` (441 pages), all passing.

### Follow-up: fixed Photo 4's false white canvas and crop-preview mismatch

Item 26's fourth social photo exposed two separate problems. Its tight bracelet
crop reached one lower corner, so four-corner backdrop detection reported a
75-point disagreement and incorrectly fell back to white; the dominant border
median measured the actual uniform cream sweep as `#fbf8f2` with zero spread.
Square framing and rendition generation now share that border-median detector,
while genuinely mixed borders still fall back safely. The Instagram/Facebook
crop modal now places the editable **Source crop** beside a live square
**Prepared post preview**. Full frame explicitly explains that it adds matching
canvas; **Fill square** immediately changes the preview to no added canvas
before Apply. A signed-in local item-26 check verified both states without
applying a crop, saving, or re-preparing. Added three regressions for tight-crop
and mixed-border detection plus renderer canvas selection. Verified with
`npx tsc --noEmit`, `npm run lint -- --no-cache`, `npm test -- --run` (657/657),
and `npm run build` (441 pages), all passing.

### Follow-up: social lineup framing now mirrors the prepared rendition

Instagram and Facebook curation thumbnails now use the same post-crop framing
calculation and sampled canvas color as `renderSquareJpeg`, so portrait and
landscape photos visibly match their prepared square rendition before Save &
prepare. A **Canvas** label identifies intentional contain padding and the
existing **Crop** label identifies a stored or local crop. The incorrect
hardcoded-white side preview was removed rather than retained as a competing
representation. The crop dialog keeps the deliberate editable **Fill square**
starting point. Normalized the remaining social workflow Cancel, confirmation,
and destructive actions to the shared outline/danger button treatments. Added
a renderer-parity image test. Verified with `npx tsc --noEmit`,
`npm run lint -- --no-cache`, `npm test -- --run` (654/654), and `npm run build`
(441 pages), all passing.

### Follow-up: square framing is clear before social preparation

Selected Instagram and Facebook curation photos now display a compact
**Prepared square framing** preview that mirrors the renderer's
contain-to-square composition, exposing letterboxing before the owner saves.
The existing crop dialog gained **Fill square**: it starts a centered square
crop but leaves all edges draggable and requires the normal Apply / Save &
prepare path, so it never silently crops, saves, or replaces a prepared upload.
Added four geometry regressions for landscape/portrait crops, contained canvas
placement, and source alignment. A separate signed-in local Instagram check
selected Photo 4, showed the preflight preview, opened Crop, and verified the
editable Fill square affordance without saving or re-preparing anything.
`npx tsc --noEmit`, lint, the full 653/653 test suite, and the 441-page
production build pass.

### Follow-up: Tiffany social openers use the complete house name

The shared social opener path now tells the AI to use **Tiffany & Co.** and
normalizes any `Tiffany`, `Tiffany and Co.`, or already-canonical variant to
that complete form when the product identifies Tiffany. This applies to AI,
fallback, and manually edited social opener text before either Instagram or
Facebook preview is assembled. The sentence validator recognizes the period in
`Co.` as an abbreviation rather than a second sentence. Added a regression
case reproducing the shortened generated opener. Focused 11/11 social-opening
tests, TypeScript, lint, the full 649/649 suite, and the 441-page production
build pass.

### Follow-up: preparation follows, rather than precedes, photo setup

Moved the sole **Save & prepare** action (and the conditional outlined **Reset
changes** control) out of the Photos heading and to the end of the full
photo/card setup in both managers. This makes the visible order match the
required owner flow: select/reorder/crop/choose the card first, then save and
prepare the final upload. Removed the duplicate lower-page instruction so it
cannot compete with the one completion action. A fresh signed-in local
Instagram inspection confirmed the button appears after all photo and Card bg
controls. `npx tsc --noEmit`, `npm run lint -- --no-cache`, the full suite
(648/648), and the 441-page production build pass.

### Follow-up: reset makes its scope explicit

Replaced the setup-row's bare **Cancel** text with the shared outlined-button
form **Reset changes**. It now restores every local setup input—not just the
photo lineup—including crops, card source/background, AI direction, and caption
opening, and is hidden until there is an actual unsaved edit to discard. Browser
verification filled a temporary opener, clicked Reset changes, observed the
original opener return, and confirmed the control disappeared; no draft was
saved.

Removed the independent **Generate card** preview/modal from both social
managers. It looked like a completed workflow step even though it only rendered
an ephemeral image and had not created a prepared upload. **Save & prepare**
is now the only path that makes the real card, and that card appears first in
the review step. Saved/unprepared, setup-edit, caption-edit, and review states
now expose only their appropriate controls; review requires an explicit Edit
caption or Edit photos & card choice before those inputs reappear.

The shared workflow regression matrix now covers explicit setup and caption
editing states as well as dirty/published states. Verification: local signed-in
Instagram and Facebook checks showed a stale caption has no card/publish
shortcut; an unprepared caption change returns to Step 1 with **Save &
prepare**. No draft, prepare, or publish operation was performed. `npx tsc
--noEmit`, `npm run lint -- --no-cache`, the full suite (648/648), and the
441-page production build pass.

## 2026-08-02 - Social preparation now follows a guided owner workflow

Both Manage Instagram and Manage Facebook now guide the owner through
**curate → Save & prepare → review → queue/publish**, rather than exposing
separate internal save and preparation steps alongside downstream actions. The
new shared pure `lib/social-workflow.ts` stage helper is covered by five
regression cases. A changed lineup makes the current prepared upload stale and
hides queue, Publish to both, publish, and discard; a caption-opening edit
shows **Update prepared upload** for the same reason. The action that formerly
only saved a lineup now saves it and immediately creates the final upload.

Saving photo choices also keeps an in-progress caption draft intact rather than
reloading older preview text over it. No database, API, environment, prepare,
or publish operation was performed during verification.

Verification: local signed-in browser inspection confirmed a complete
Instagram review stage and a Facebook preparation stage where only **Prepare
images & post** remained (no queue/publish/discard controls). `npx tsc
--noEmit`, `npm run lint -- --no-cache`, the full test suite (645/645 at that
time), and the
complete 441-page production build pass.

## 2026-08-02 - Prepared social slides can be reviewed in sequence

Prepared upload thumbnails on both Instagram and Facebook now open one shared
`PreparedSlideViewer` rather than a one-image-only modal. The full-size review
has visible previous/next arrows, left/right keyboard navigation, an ordered
slide count, and disabled end controls. It is strictly review-only: the
verified product 26 prepared Instagram upload was not changed.

The social image-toolbar **Remove** and action-row **Discard prepared upload**
controls now use the established outlined-button form with lift/press feedback
and a red destructive hover/focus treatment instead of bare text.

Verification: browser check in the signed-in product-26 Instagram manager
(slide 1 → slide 2), full suite 640/640, `npx tsc --noEmit`,
`npm run lint -- --no-cache`, and the complete 441-page production build. No
schema, environment, prepare, or publish change.

## 2026-08-02 - Instagram captions use a stacked link-in-bio item block

Replaced Instagram's single `Shop:` caption line with two adjacent lines:
`Store link in bio` and `Item: NaplesEstateJewelry.com/p/{inventory#}`. The two
lines have no blank line between them, while the caption keeps its established
single blank line above the block and below it before the CTA. Products without
an inventory number fall back to `Item: NaplesEstateJewelry.com`.

Cross-channel preparation now adapts the reviewed caption's platform-specific
link block as well as its hashtag footer. Facebook → Instagram inserts the new
two-line block; Instagram → Facebook restores the clickable full `Shop:` URL.
All other reviewed wording remains intact. Existing prepared captions remain
immutable and need an explicit re-Prepare to receive the new format. No post was
prepared or published during verification.

Verification: focused social mapping tests 87/87, full suite 640/640,
`npx tsc --noEmit`, `npm run lint -- --no-cache`, and the complete 441-page
production build. No schema or environment change was required.

## 2026-08-02 - Publish-to-both preparation keeps reviewed wording aligned

Fixed the combined **Publish to both** modal so preparing the missing channel
uses the already-ready channel's reviewed opening sentence. Previously the
modal sent the target channel's own preview opener, which commonly restored the
deterministic `Available now: {title}.` text and lost the AI/admin wording the
owner had just reviewed on the source side. The behavior is symmetrical:
Facebook can seed Instagram and Instagram can seed Facebook.

The transfer was then extended to the complete reviewed caption, not just the
opener: CTA, specs, price sentence, Spanish line, spacing, and all other wording
are copied from the source. The destination mapper substitutes its
platform-specific link block and final hashtag line. A dedicated admin-only
`/api/admin/social/prepare-from-channel` route reads the source caption from its
stored `review` row, so the browser never supplies trusted caption text. The
Prepare button states which channel supplies the wording, and the preview
remounts after a text change so it returns to the top.

Live inspection then exposed an existing ready/ready mismatch on product 21:
Facebook held the reviewed heritage opener while Instagram still held its older
deterministic opener. The modal now detects this state, disables combined
publishing, identifies the mismatch, and offers one explicit **Match … wording**
button. The manager page that opened the modal is authoritative, so opening from
Facebook matches Instagram to Facebook and opening from Instagram does the
reverse. Verification did not click that button, so the owner's prepared drafts
were not changed.

Added five pure regression tests for ready-source selection, target fallback,
bidirectional channel mapping, mismatch detection, and target-specific caption
adaptation. Verification at the time: targeted social tests 85/85, full suite
638/638, `npx tsc --noEmit`,
`npm run lint -- --no-cache`, and the
complete 441-page production build. No schema or environment change was
required; no channel was prepared or published during verification.

## 2026-08-02 - Facebook hashtags reduced to three

Kept hashtags on Facebook, but changed the channel cap from 30 to three so Page
posts retain useful discovery labels without looking like Instagram caption
copies. The existing shared builder already orders the most relevant signals
first—product type, jewelry type, brand, product tags, then configured base
tags—and removes duplicates and internal taxonomy, so Facebook simply takes the
first three. Instagram's independent hashtag behavior is unchanged.

Added a Facebook mapping regression test proving both the exact relevance order
and the three-tag ceiling. Verification: focused Facebook + Instagram mapping
tests 80/80, full suite 633/633, `npx tsc --noEmit`,
`npm run lint -- --no-cache`, and the complete 440-page production build. No
schema or environment change was required.

## 2026-08-02 - Optional AI opener direction + natural “This…” voice

Reworked the shared Facebook/Instagram opener control into a two-stage flow.
The first field is now blank **Optional AI direction** (400 characters) for
tone/emphasis suggestions; the second field remains the actual editable opening
sentence. Leaving direction blank and skipping Generate preserves the existing
deterministic `Available now: {title}.` copy exactly. Generate becomes
Regenerate after use, retains the direction for refinement, and never persists
or publishes the guidance itself.

Added a shared **Suggest AI direction** menu with six one-click options on both
channels: warm/conversational, heritage/craftsmanship, history/character,
holiday gifting, collector appeal, and styling/wearability. A selection only
fills the existing session-only direction field, so the admin can refine it
before generating and nothing new is persisted or posted.

The provider prompt no longer forces the catalog title verbatim. It now prefers
conversational “This…” wording and explicitly avoids mechanical “The {full
title} is now available” constructions. Generated text may shorten the title
naturally but must overlap a meaningful product term, so vague copy such as
“This one is available now” is rejected. Existing safety rules remain: one
sentence, 260 characters, no “our,” links, hashtags, inventory numbers, quotes,
extra sentences, fabricated facts, or stale availability claims.

After a live check showed that generation still changed too little, the prompt
was strengthened to require a genuine conversational thought—an observation,
feeling, question, invitation, or reason to pause—and explicitly reject a mere
title rewrite followed by availability. Sentence structure is intentionally
varied and provider temperature is now `0.78`. A signed-in Facebook smoke test
with the warm/conversational direction produced: “If you've ever wanted a heavy
14k yellow gold Cuban link bracelet that truly has presence on the wrist, this
one is available now.” The shared suggestion control was also verified in the
Instagram manager. Nothing was Prepared or published.

Live signed-in browser verification covered both managers on product 21. Blank
generation produced “This heavy 14K yellow gold Cuban link bracelet is
available now”; steering toward Italian origin produced “This heavy Italian
14k yellow gold Cuban link bracelet is available now” on both channels. Nothing
was Prepared or published. Verification: 632/632 tests,
`npx tsc --noEmit`, `npm run lint -- --no-cache`, and the complete 440-page
production build. No schema or environment change was required.

## 2026-08-02 - Safe Facebook token rotation + New Page Experience status fallback

Added an in-place **Replace Page token** flow to Admin Settings. The current
token remains active while the candidate is verified; a replacement must
resolve to a Page, pass the Page-feed read probe, and match the already
connected Page id exactly. A valid token for another managed Page is rejected
without changing the connection. No token value is logged or documented.

The owner generated the correct **Naples Estate Jewelry Co.** Page token with
the required read/publish permissions and rotated it successfully in the local
admin. The first real refresh exposed a Meta New Page Experience edge case:
the stored API post id was prefixed with the Page id, while the public permalink
used a different Page actor id. The stored form returned code 10 after the post
had been manually deleted; the permalink-derived composite form returned the
expected missing-object response. Refresh now tries that strictly numeric,
Facebook-hosted permalink fallback and still requires both same-Page `/me` and
a fresh Page-feed read before changing Published to Removed.

Live signed-in verification on product 21 proved the full path: replacement
accepted for Page `1236201566238924`, manual refresh changed the deleted post to
Removed, and the prepared renditions/local remote metadata were cleared. Full
verification: 629/629 tests, `npx tsc --noEmit`, and
`npm run lint -- --no-cache`; `npm run build` completed all 440 static pages.
No schema or environment change was required.

## 2026-08-02 - Instagram + Facebook published-status reconciliation

Published social state is no longer treated as permanent after an owner deletes
a post directly on Meta. Both product managers now make one remote read when a
locally Published panel opens and expose **Refresh Instagram/Facebook status**.
Confirmed remote absence changes the local record to Removed, clears remote and
queue metadata, and deletes the prepared rendition objects. Each channel also
offers **Already removed on Instagram/Facebook** as an explicit local-only
recovery path.

The reconciliation is deliberately conservative. Meta's error 100/subcode 33
can mean a missing object or a permission problem, so it is accepted as deletion
only after a second `/me` probe proves the token is healthy and still belongs to
the expected Page/account. Invalid tokens, missing permission, rate limits,
network failures, and ambiguous errors preserve Published and return actionable
feedback. New Facebook Page-token connections now prove
`pages_read_engagement` with a one-item feed read before storing the token.

Live signed-in browser verification on product 21 proved the Facebook button,
the local-only recovery control, and fail-closed behavior. The stored token can
publish but Meta returned code 10 for post read-back; the panel retained
Published and now explains that the token needs `pages_read_engagement`. The
Instagram manager loaded cleanly; product 21 is not published on that channel,
so status controls correctly remained hidden. Verification: 627/627 tests (8
new client classification tests), `npx tsc --noEmit`, `npm run lint -- --no-cache`,
and the complete 440-page production build pass. No schema or environment
change is required.

Follow-up UX refinement: Refresh no longer routes a permission or network
limitation through the panel-wide red action-error banner. Feedback stays under
the button: “status is up to date” for an unchanged successful read, an
immediate Removed badge for a confirmed deletion, or a quiet neutral note when
Meta cannot check. Facebook's permission note includes a small **Update
connection →** link. Live browser verification confirmed the current code-10
response now renders in that contained treatment.

## 2026-08-02 - Site-wide ultra-wide canvas expansion

Audited every route/component max-width rather than widening only the Manage
Instagram example. Added three opt-in canvas tiers in `globals.css`, active at
2000px+: medium 1600px, standard 1800px, and wide 2200px, all bounded by the
viewport minus 6rem so ultra-wide screens retain intentional outer gutters.
`PageContainer` content/wide/full modes now select a tier automatically.

Applied the tiers across 27 source files and 52 canvas instances: shared home,
about and contact layouts; Shop and product detail; account dashboard/security;
Admin buyers, subscribers, users, invoices, marketing, settings, messages,
orders and order detail; all four marketplace manager pages (including Manage
Instagram/Facebook); gold/silver/estate services, estate jewelry, sell + city
pages, bullion, free evaluation, services, and the footer. Admin Products was
already independently fluid from 2100px and retains that specialized table
behavior.

The expansion is deliberately selective. Legal/FAQ prose, authentication
cards, checkout steps, confirmation/editor dialogs, and other focused task
surfaces keep their existing readable widths. A new source-integrity test
fails if a future 6xl/7xl or established 1200-1800px large canvas omits an
ultra-wide tier, and also asserts that legal/auth surfaces stay narrow.

Verification: 619/619 tests, `npx tsc --noEmit`, `npm run lint`, and the full
438-page production build pass. The local browser tab remained on a cached
connection-error page after the dev server restart, so representative visual
spot-checks are recorded as a post-deploy/manual refresh step rather than
claimed as complete.

## 2026-08-02 - AI-assisted personable openers for both social channels

Instagram and Facebook captions now begin with one short, personable sentence
instead of separate `Available now!` and title paragraphs. Preview loads are
deterministic (`Available now: {title}.`) and make no model call. Each panel has
a shared editable **Opening sentence** control: **Generate AI opener** calls the
already-configured provider on demand, then becomes **Regenerate AI opener**;
typing directly in the field rewrites the full caption preview and character
count immediately. Unsaved wording hides the publish controls and says Prepare
is required. Prepare sends the exact draft back for server validation/storage,
so reviewed and published copy cannot drift. Direct Prepare calls never invoke
AI and use the safe fallback when no opening was supplied.

The new shared `social-caption-opening.ts` boundary treats all model/browser
text as untrusted: generated output requires the exact current title; deliberate
admin edits may paraphrase it; both paths require one line/one sentence with a
260-character hard cap and reject “our,” links, hashtags, inventory numbers,
quotes, extra sentences, or stale availability claims. Invalid AI output or
provider failure keeps the safe deterministic fallback with a preview warning. Only
the opener is AI-written; specs, spot-linked price language, Spanish line,
links, CTA, hashtags, image curation, and publication behavior remain
deterministic. No schema, migration, model, or environment change is required.

Existing prepared captions remain untouched by design. Product 28's staged
Instagram/Facebook drafts must be explicitly re-prepared after deployment to
adopt the new opener. Verification: 86 focused social tests, all 616 tests,
`npx tsc --noEmit`, `npm run lint`, and the complete 438-page production build
pass. Signed-in browser verification on product 21 proved the default state,
live manual edit (`This heavy Italian bracelet is available now.`), immediate
preview/count update, a real provider generation, and the Generate → Regenerate
transition. Nothing was prepared or published during that check.

## 2026-08-02 - Admin Products fills wide and ultra-wide table space

Owner reported a blank white strip at the far right of the Admin Products
inventory table on a wide desktop. Browser measurement at a 2209px viewport
confirmed the scroll area was 2103px wide while the table stopped at its
1960px 2XL minimum, leaving 143px unused after the action chevron.

Added a wide-only rule in `components/admin/AdminShell.tsx`: from 2100px
upward, the inline table becomes width-fluid, the Brand header/body/footer
cells share a fluid 150-220px width target, and automatic table layout spreads
the remaining surplus through the other flexible columns. The mobile
full-screen table and every viewport below 2100px retain their existing fixed
widths and horizontal scrolling.

Measured browser results:
- 2209px: table 2103px = scroll viewport 2103px, 0px trailing gap; Brand
  187.42px (was 95px).
- 2100px: table 2003px = scroll viewport 2003px, 0px trailing gap.
- 1920px: unchanged 1960px table with horizontal scroll and 95px Brand.

Visual inspection confirmed the right-side white strip is gone and the
additional spacing remains balanced. Verification: 605/605 tests, lint, and
the complete 438-page production build pass. The port-3002 preview was stopped
for the build and restarted afterward.

## 2026-08-02 - All 7 account password fields normalized to one shared toggle

Owner asked to extend the sign-in toggle to the other password fields. The
audit found the account area had **three different treatments** across seven
inputs, not simply "some missing a toggle":

| Page | Fields | Before |
|---|---|---|
| sign-in | 1 | eye toggle (added earlier today) |
| sign-up | 2 | text **Show/Hide** button in a bordered segment (`.modern-password-*`) |
| reset-password (update mode) | 2 | same text Show/Hide variant |
| Change Password (AccountDashboard) | 2 | **no toggle at all** |

The text-button variant also used its own padding (0.78rem) and font-size
(0.95rem), so on the sign-up page the password inputs were visibly a
different size from the email field directly above them.

**New shared component** `components/account/PasswordInput.tsx` — renders the
input + eye toggle over the existing `.password-field` utility, forwards all
standard input props, and takes `isEs` and `confirm`. All seven fields now
route through it; the per-page `.modern-password-*` CSS blocks were deleted
from both auth pages, and the local `showPassword`/`showConfirmPassword`
state disappeared with them (state now lives in the component).

Details worth keeping:
- `confirm` gives the second field a distinct label ("Show confirm password" /
  "Mostrar confirmación") — two buttons both announcing "Show password" are
  ambiguous when tabbing.
- `useId()` fallback guarantees an input id, so `aria-controls` is never
  dangling on the dashboard fields, which wrap their input in a `<label>` and
  passed no id.
- Admin token fields (Instagram/Facebook) deliberately keep plain
  `type="password"` — those are pasted secrets, not user passwords.

**New tests** (`password-input.test.ts`, 6): masked-by-default with
`aria-pressed="false"` while the label still reads "Show", distinct confirm
labels, both locales, id/`aria-controls` always paired, caller props
forwarded, plus a **source guard** asserting no file outside the component
(and the two allowed admin panels) declares `type="password"` — so the site
cannot drift back to three treatments.

Verified in-browser at desktop and 375px, EN + ES: sign-in and both sign-up
fields toggle independently with correct labels and `aria-controls`, zero
`.modern-password-field` nodes remain, and sign-up's password inputs now
match the email field exactly (padding, font-size, height all equal).
605/605 tests, tsc, lint, and the production build exit 0.

**Not visually verified** (unreachable without credentials I will not enter):
the two Change Password fields and the two reset-password *update-mode*
fields — the latter needs a live recovery token. Both use the identical
component and are covered by the tests and the build. Worth an owner
eyeball after deploy.

## 2026-08-02 - Show/hide password toggle on the account sign-in page

Owner request. The sign-in password field
(`src/app/[locale]/account/sign-in/page.tsx`) now has an eye toggle that
switches the input between `password` and `text`.

- **New shared CSS utility** `.password-field` / `.password-field__toggle` in
  `globals.css`, placed beside `.form-field` / `.clearable-field` so the
  sign-up, reset-password, and security pages can reuse it rather than
  re-implementing. The input reserves a 2.9rem right pad so long passwords
  never run under the button, and `::-ms-reveal` is suppressed (Edge would
  otherwise render a second eye beside ours).
- **New icon**: `visibility_off` → Lucide `EyeOff` registered in
  `AppIcon.tsx` (`visibility` → `Eye` already existed). The icon-integrity
  test enforces that every statically named icon is mapped, so this had to be
  registered rather than inlined.
- **Accessibility**: the button carries `aria-pressed` (state) plus
  `aria-controls="password"`, and its `aria-label`/`title` flip between
  Show/Hide — so the label never claims the password is visible when it is
  not. Bilingual (Mostrar/Ocultar contraseña). Focus-visible ring, and the
  pressed state stays gold without hover.

Verified in-browser at desktop and 375px, both locales: toggle flips
`type` password↔text and back, `aria-pressed` and both labels update, the
button sits inside the field (4.8px inset), is vertically centred (0px
offset), clears the text by 5.6px, presents a 36×36 tap target in a 44px
field, and causes no horizontal overflow. 599/599 tests, tsc, lint, and the
production build all exit 0.

**Not applied elsewhere yet** — the sign-up, reset-password, and account
security password fields still have no toggle. The utility is ready if the
owner wants it there too.

## 2026-08-02 (post-deploy) - Live redirect spot-check: 27 of 28 restored, one data mismatch found

Swept every redirect class against production after the deploy.

**Working (all verified 200 at the end of the chain):**
- Retired pages, EN + ES — 6/6 at 308, single hop.
- Legacy static-site `.html` URLs — 12/12 at 308 (`/index.html` → `/`, etc.).
  These were 404ing before this deploy.
- Drawer URLs (`/cart`, `/wishlist`, `/saved`, `/account/saved`) — 4/4 at 307,
  correctly temporary rather than permanent.
- Re-slugged products — 5 of 6 at 308 to a live product page.
- ES twins of every class — all correct, `/es/index.html` → `/es` (not `/es/`).
- Domain level: `.co`, `www.co`, naplesantiquesllc.com + www, and http→https
  all 301 to `.com` with query strings preserved; the `.co/api/*` carve-out
  still serves 200 (webhooks safe).
- No regressions: home, shop, terms, privacy, about, contact, sell,
  sell/[city], free-evaluation, checkout, /es routes, /p/21, sitemap, robots
  all unchanged.

**One defect found and resolved:** `/shop/new-listing-04` 308'd to
`/shop/14k-gold-rope-chain-necklace`, which 404s in both locales. Owner
confirmed that listing was **deleted** a few days earlier (the similarly
named `14k-infinity-rope-chain-necklace-01`, Item #9, is a different piece).
The rule was removed rather than re-pointed, so the URL now returns an honest
404 like any other deleted listing, with the 404 page's Browse Shop / Go Home
actions as the way forward. Regression test asserts the rule stays absent,
and the "delete the line, never re-point it" rule is recorded in
`DECISIONS.md`.

**Deletion-related health check (all clear):** every one of the 115 live
sitemap URLs returns 200, so no deleted listing is still being advertised to
Google — the sitemap is generated from the database and drops removed
products automatically. No sitemap resubmission or GSC action is required
when listings are deleted.

**One minor inefficiency noted (not fixed):** host-level redirects land on
`/en/`-prefixed paths (`.co/shop` → `.com/en/shop` → `/shop`), because the
edge proxy rewrites the path before the Netlify host rule captures `:splat`.
It self-corrects in one extra hop and every canonical tag is right (`/shop`,
never `/en/shop`), and the sitemap contains zero `/en/` URLs — so this costs
one redirect hop, nothing more. Could be collapsed by handling the host
redirect inside `proxy.ts`; deliberately deferred as an optimisation.

## 2026-08-02 - Thumbnail rail: clipped right border fixed + boundary-wrap stutter eliminated

Owner reported two defects on product detail pages, both root-caused with
live measurements and fixed in the SHARED gallery code
(`ProductImageGallery.tsx` + `lib/product-gallery-thumbnails.ts`), so the fix
applies to every product page and the lightbox identically.

**1. Last visible thumbnail missing its right border.** Two real causes:
- *Persistent (fractional widths):* the whole-card fit measured
  `track.clientWidth`, which is integer-ROUNDED — a fractional available
  width (e.g. 423.59px) rounds UP to 424, the snapped `width: 424px` exceeds
  the real space, and `flex-shrink: 1` squeezes the box back down, clipping
  the last card's 2px right border in the missing fraction (reproduced
  exactly in-browser: styleWidth 424 vs rectWidth 423.59). Fixed by flooring
  `getBoundingClientRect().width` and setting `flex-shrink: 0` on the
  snapped track (squeeze now measures 0.00).
- *Page load (pre-hydration):* the server-rendered track has no width snap
  at all — it fills its row and hard-clips a partial card mid-border at
  almost any width (this is the state in the owner's screenshot). New CSS
  soft-fades the trailing 48px of the track until the fit sets
  `data-thumbnail-fit`, so the pre-JS state reads as an intentional
  "more to scroll" hint instead of a broken border.

**2. Boundary "stutter" approaching the last images and the wrap.** Driven
empirically: clicks through indices 1-7 stride 72px cleanly, but index 8
wanted scrollLeft 576 with the track's max at 504, and the forward-wrap
clone wanted 648 — the browser clamps every animation frame, so the rail
visibly FROZE for the full eased duration (twice), then the invisible reset
jumped the active card two slots. Cause: only 2 edge clones per side, while
the 6-visible layout needs up to 4 trailing / 3 leading. Fixes:
- Clones per side raised to `min(itemCount, 4)` (`THUMBNAIL_CLONES_PER_SIDE`).
- `visibleCount` now capped at the original count, which makes every scroll
  target (both wraps included) exactly reachable for EVERY collection size
  ≥ 2 — proven by a new invariant test sweeping 2-12 originals × 2-6 visible.
- Belt-and-braces: targets are clamped to the scrollable range before
  animating, so any residual unreachable target animates its reachable part
  instead of freezing.

Verified in-browser after the changes: full forward loop + both wraps show
uniform 72px strides with the active card locked in slot 3 at every step
(previously slots drifted 2→4 at the boundary), backward wrap from index 0
animates, the lightbox rail strides identically, and the fractional-width
squeeze is gone. 598/598 tests (2 new), tsc, lint, and the 438-page build
all exit 0. The stale-CSS moment during dev was the documented Turbopack
cache gotcha (cleared with `.next`). **Rides the next deploy** together with
the legacy-redirects consolidation.

## 2026-08-02 - Retired redirects live; found and fixed 22 more dead redirects (long-standing)

- **Retired-page redirects verified LIVE in production**: `/auctions` →
  `/shop`, `/auction-terms` + `/vendor-terms` → `/terms`, all 308 in one
  hop, in both locales and via `/en/*`. The proxy-level fix works.
- **Then the same check exposed a much wider, pre-existing bug.** `/cart`
  returned 404 in production, and testing outward showed **all 22
  English-side redirects were dead** — every one returning 404 while its
  `/es/*` twin worked correctly:
  - the 12 legacy static-site URLs (`/index.html`, `/shop.html`,
    `/about.html`, `/contact.html`, `/free-evaluation.html`,
    `/estate-jewelry.html`, `/gold-services.html`, `/silver-services.html`,
    `/bullion.html`, `/faq.html`, `/privacy.html`, `/estate-services.html`)
  - `/cart`, `/wishlist`, `/saved`, `/account/saved`
  - the 6 re-slugged product URLs (`/shop/new-listing-01…06`)
  This was **not** caused by recent work — the next-intl proxy has swallowed
  these for as long as it has existed, and the working `/es/*` twins hid it.
  The `.html` and re-slug URLs are precisely the ones likely to still be
  indexed or linked from the pre-Next.js site, so they were 404ing away real
  link equity.
- **Fix — one source of truth.** New `src/lib/legacy-redirects.ts` holds
  every legacy/retired path as locale-less keys with a `permanent` flag;
  `resolveLegacyRedirect()` normalises `/x`, `/en/x`, and `/es/x` to a single
  rule and re-prefixes Spanish destinations (including the `/es/index.html`
  → `/es` root case). `src/proxy.ts` serves them before the locale rewrite:
  **308** for equity-carrying URLs (legacy pages, retired pages, re-slugs),
  **307** for drawer-only URLs that were never real pages (`/cart`,
  `/wishlist`, `/saved`). `next.config.ts` `redirects()` was **deleted
  outright** — on this platform it is a layer that silently does nothing —
  along with the now-unused `HTML_PAGES` constant, and both it and
  `netlify.toml` carry comments pointing at the proxy as authoritative.
- **New coverage**: `legacy-redirects.test.ts` (8 tests) pins locale
  normalisation, the `/es` root case, 308-vs-307 intent, that live routes are
  untouched, and that no redirect points at another redirect (no chains).
  596/596 tests, tsc, lint, 438-page build all exit 0.
- **Google Search Console: no action needed or possible.** The sitemap is
  already current — 115 URLs, zero auction/vendor entries — and the copy
  submitted on 2026-08-01 was taken *after* those removals, with GSC
  reporting exactly "115 pages discovered". The `.com` Page-indexing report
  still reads "Processing data, check again in a day or so" (property is one
  day old), so there are no 404 issues to validate yet; the Change of Address
  banner confirms the move is active. Re-check in a few days once data lands.

## 2026-08-02 - Etsy tiers provisioned; retired-page redirect root-caused to the edge proxy

- **Etsy tiered shipping: PROVISIONED.** After the delivery-days fix
  deployed (`main@5028f21`), the action returned HTTP 200 — seven shipping
  profiles created, zero warnings: `fee-19` → `312257322074`, `fee-25` →
  `312257322442`, `fee-29` → `312311477117`, `fee-35` → `312257322688`,
  `fee-59` → `312311477379`, `fee-99` → `312257323028`, `fee-165` →
  `312311477843`. Confirmed persisted: the sync log reads "Provisioned 7
  shipping-tier profiles (7 created, 0 updated, 0 unchanged)" and all seven
  "NEJ Insured Shipping $N" entries appear in the Etsy profile dropdown.
  **Both marketplaces are now fully provisioned.**
- **Retired-page redirects: correctly root-caused on the third attempt.**
  The English URLs kept 404ing while `/es/*` worked. Two prior fixes were
  based on a wrong model of the request path:
  1. `force = true` on the netlify.toml rules — no effect.
  2. `next.config.ts` `redirects()` — passed in `next dev`, no effect in
     production. **`next dev` does not reproduce Netlify's edge-middleware
     ordering**, which is what made this look fixed twice.
  The real cause: on Netlify the next-intl proxy is deployed as an edge
  function that runs ahead of BOTH the Netlify redirect engine and the
  Next.js server. It rewrites locale-less paths — `/auctions` →
  `/en/auctions`, a route that no longer exists — so the 404 is produced
  before any redirect layer is reached. `/es/auctions` escapes only because
  it is already locale-prefixed.
  Fix: `RETIRED_PATHS` + `retiredPageRedirect()` at the top of
  `src/proxy.ts`, returning a 308 before the locale rewrite and normalising
  `/x`, `/en/x`, and `/es/x` to one rule. The `next.config.ts` block was
  **removed** (a layer that silently does nothing is worse than no layer) and
  both it and `netlify.toml` now carry comments pointing at the proxy as the
  authoritative handler.
  Verified locally: all three EN + all three ES + `/en/auctions` return 308
  to the right destinations, with `/cart` (307), `/p/21` (302), and every
  live page unchanged. 588/588 tests, tsc, lint, 438-page build all exit 0.
  **Still needs one deploy**, and must be re-checked against production —
  not locally — once it ships.

## 2026-08-01 (post-deploy) - eBay tiers provisioned; Etsy provisioning bug fixed; scheduled functions verified

Owner deployed, then asked for the remaining runbook items to be worked
through. Results:

- **eBay tiered shipping: PROVISIONED.** Seven fulfillment policies created,
  one per distinct fee (`fee-19` `252701344026` … `fee-165` `252701350026`);
  sync log records "Provisioned 7 shipping-tier policies (7 created, 0
  updated)."
- **Etsy tiered shipping: real bug found, fixed, awaiting deploy.** The live
  action returned `400 — "For the entry with destination to US: You must
  provide either a carrier and mail class or min/max delivery days."` The
  create payload sent `min/max_processing_time` but no *delivery* window,
  which Etsy requires on every shipping-profile destination. Fix:
  `MarketplaceShippingTier` gained `minDeliveryDays`/`maxDeliveryDays`
  derived inside `checkout-shipping.ts` from the existing tier table, so
  Etsy's quoted transit can never drift from the site's promise — tiers that
  travel only Priority quote 1-5 business days, while the $99 and $165 tiers
  quote the slower Registered 2-10 window (the $99 fee spans both a Priority
  band and a Registered band, and the shared object must not over-promise on
  the slower one). `marketplaceShippingTierLabel()` was narrowed to
  `Pick<…,'fee'>` so the provisioning idempotency key can never shift when
  unrelated tier fields change. The failed attempts left **no partial state**
  (Etsy rejected the first create, before any profile or mapping row).
- **English retired-page redirects fixed.** `/auctions`, `/auction-terms`,
  `/vendor-terms` 404'd in production while their `/es/*` twins 301'd — the
  next-intl proxy handles locale-less paths inside the framework before
  Netlify's redirect engine runs, so even `force = true` never fired for the
  bare English URLs. Moved into `next.config.ts` `redirects()`, which runs
  ahead of the proxy and covers both locales; netlify.toml rules kept as a
  fallback. Verified locally: all six now 308 with existing redirects
  (`/cart`, `/shop.html`) and live pages unaffected.
- **All five Netlify scheduled functions verified** with Scheduled badges and
  correct next-execution times — `etsy-price-push`, `ebay-price-push`,
  `instagram-drip`, `facebook-drip`, `instagram-token-refresh`. This closed
  the same "confirm after deploy" item duplicated across three doc sections.
- **Production post-deploy verification**: Facebook `/p/21` short link 302s
  to the product page (resolving the multi-day deploy-urgency item), redirects
  and the `/api/*` carve-out behave, sitemap is all-`.com`, core routes 200,
  and Admin Settings shows `Site URL: https://naplesestatejewelry.com` with
  sender addresses correctly still on `.co`.
- `TASKS.md` and `CURRENT_STATUS.md` fully reconciled against live production
  rather than carried forward on assumption.

Verified: 588/588 tests, `npx tsc --noEmit`, `npm run lint`, and the 438-page
production build all exit 0 (three test expectations updated for the new tier
fields, which also locks in the Registered-window rule as coverage).

## 2026-08-01 (late) - Deploy verified; PayPal/eBay/Etsy re-registered on .com; GSC Change of Address confirmed

The owner deployed the batch; production verification and the external
re-registration runbook (TASKS steps 5-7) were completed the same evening via
the owner's signed-in Chrome. Full detail lives in the ⚠️ domain-switch item
in `TASKS.md`; highlights:

- **Production checks**: `.co` and naplesantiquesllc.com 301 to `.com`
  path-preservingly, `.co/api/*` carve-out serves 200, sitemap is all-`.com`.
  One gap found and fixed in source: the three page-retirement redirects
  were unforced and never fire under the Next runtime (the deployed
  `/auctions` 404'd instead of 301ing) — `force = true` added to all six
  rules in root `netlify.toml`; **needs the next deploy**.
- **PayPal**: webhook URL edited in place → same stored webhook ID (no
  `PAYPAL_WEBHOOK_ID` environment change needed; value intentionally omitted).
- **eBay**: account-deletion endpoint re-registered (challenge validated +
  test notification delivered), auth accepted/declined + privacy URLs →
  `.com`, and the endpoint-down notify email corrected from the nonexistent
  `info@naplesestatejewelry.com` to the real `info@naplesestatejewelry.co`.
- **Etsy**: `.com` callback added alongside the kept `.co`/localhost ones.
- **Search Console**: `.com` URL-prefix property verified via a GoDaddy DNS
  TXT record (the on-site HTML tag belongs to the `.co` property's
  verification and failed for `.com`); sitemap submitted (Success, 115 pages
  discovered); **Change of Address `.co` → `.com` validated (both required
  checks green) and CONFIRMED** — GSC shows "This site is currently moving"
  dated August 2, 2026. Keep both properties + 301s for 180 days.
- Not covered: the Meta app's site/privacy URL fields (posting is
  unaffected); `/api/*` carve-out removal deferred until webhook traffic on
  `.com` is confirmed for a while.

## 2026-08-01 - Legal copy scrubbed of auction/vendor and "if enabled" language (owner-approved, case by case)

Owner requested a scan for auction/vendor mentions and aspirational
"will be implemented"-style language, reviewed six flagged cases, and
approved all six. Each edit applies to BOTH locales (English page copy +
`spanish-legal-copy.ts`):

1. Terms: removed the entire "Auctions, Marketplace, and Vendors" /
   "Subastas, Mercado y Vendedores" section (12 sections remain).
2. Terms "Our Website and Services": dropped the trailing "Auction,
   marketplace, and vendor features may be … separately enabled." sentence.
3. Privacy "Information We Collect": removed the auction/vendor
   registration-data bullet.
4. Privacy "How We Use Information": removed the "Support auction, vendor,
   or marketplace workflows…" bullet.
5. Terms meta description (`legal-metadata.ts`): dropped "auctions"/
   "subastas" from the EN and ES descriptions.
6. Terms "Orders, Pricing, and Payments": the stale conditional "If online
   payments are enabled, payment processing may be provided…" is now
   present-tense ("Online payment processing is provided by a third-party
   payment processor…") — payments have been live via PayPal since
   2026-07-09.

Deliberately kept (reviewed with the owner): the estate-jewelry page's
"we track auction records" appraisal copy, customer-review wording,
"vendedores" meaning jewelry sellers on sell/service-area/accessibility
pages, the privacy "do not currently store full card numbers" fact, and
technical uses (eBay AUCTION format constant, vendored-fonts comment).

Verified in-browser on the dev preview: `/terms` and `/es/terms` render 12
sequential sections with zero auction/vendor matches in the page text and
the new present-tense payments sentence; `/privacy` and `/es/privacy` have
zero matches. Suite: 588/588 tests, tsc, lint, and the 438-page production
build all exit 0 (dev server stopped for the build, restarted cleanly).

## 2026-08-01 - Vendor Terms legal page retired (completes the aspirational-legal-page cleanup)

Owner follow-up: `/vendor-terms` — the last "future features" legal page,
never linked from the footer or any page — is removed the same way as
auction-terms:

- **Deleted** `src/app/[locale]/vendor-terms/page.tsx` (EN + ES; build
  440 → 438 static pages).
- **Removed**: the `'vendor-terms'` key from the `LegalPageKey` union + its
  `LEGAL_METADATA` entry, the Spanish copy block (`spanish-legal-copy.ts`),
  the `/vendor-terms` sitemap entry, and the key from
  `legal-metadata.test.ts` (test count 590 → 588);
  `spanish-legal-copy.test.ts` route count 7 → 6.
- **Kept**: the Terms of Service "Auctions, Marketplace, and Vendors"
  section and the Privacy policy's conditional vendor-data language — both
  are future-conditional and remain accurate with no standing page.
- **`netlify.toml`**: `/vendor-terms` + `/es/vendor-terms` 301 → the
  matching `/terms` page (the URL was sitemapped at priority 0.1).

The remaining legal set is: privacy, terms, returns-refunds, shipping,
accessibility, cookie-preferences (6 routes, matching the footer's legal
links plus Contact).

Verified: `/vendor-terms` 404s in dev (301 in production), repo grep returns
zero references, and after the stop-server → clear-`.next` → rebuild dance:
**438-page build exit 0, tsc exit 0, 588/588 tests, lint exit 0**, dev
server restarted cleanly (home/terms 200, vendor-terms 404).

## 2026-08-01 - Auction Terms legal page retired (follow-up to the auctions removal)

With the auctions page gone, the owner retired `/auction-terms` as well. Note
the page was NOT fully orphaned before this: the footer's legal-links list
still linked it on every page, and it was sitemapped — both removed here.

- **Deleted** `src/app/[locale]/auction-terms/page.tsx` (EN + ES; build
  442 → 440 static pages).
- **Removed**: the footer "Auction Terms"/"Términos de subasta" legal link
  (`SiteFooter.tsx`), the `'auction-terms'` key from the `LegalPageKey`
  union + its `LEGAL_METADATA` entry (`legal-metadata.ts`), the full Spanish
  copy block (`spanish-legal-copy.ts` — typed `Record<LegalPageKey, …>`, so
  the union and entry had to move together), the `/auction-terms` sitemap
  entry, and the key from `legal-metadata.test.ts`'s page list.
- **Updated**: `spanish-legal-copy.test.ts` route count 8 → 7 (the one test
  failure the removal caused; comment records why).
- **Kept**: the `/vendor-terms` legal page (same future-features category,
  untouched — flagged to the owner), and the Terms of Service "Auctions,
  Marketplace, and Vendors" section, whose future-conditional language
  ("additional Auction Terms … may apply … under the specific rules
  presented for that feature") remains accurate without a standing page.
- **`netlify.toml`**: `/auction-terms` + `/es/auction-terms` 301 → the
  matching `/terms` page (the URL was sitemapped).

Verified: `/auction-terms` 404s in dev (301 in production); EN and ES footers
render the 6/7-item legal lists with no auction entry; repo grep for
`auction-terms` in `next-app` returns zero matches. Suite (after the same
stop-server → clear-`.next` → rebuild dance as the auctions removal):
**440-page build exit 0, tsc exit 0, 590/590 tests, lint exit 0**, dev
server restarted cleanly (home/terms 200, auction-terms 404).

## 2026-08-01 - Auctions page retired; Shop is a direct nav link (no submenu)

Owner decision, pre-deploy: remove the auctions page and collapse the header's
Shop dropdown into a direct `/shop` link at every viewport size.

- **Deleted** `src/app/[locale]/auctions/page.tsx` (the whole `auctions/`
  route — EN + ES renderings; static page count drops 444 → 442). The
  `/auction-terms` legal policy page is intentionally KEPT (still linked from
  Terms); its intro no longer references "the current Auctions page"
  (`auction-terms/page.tsx` + the Spanish twin in `spanish-legal-copy.ts`).
- **Header (`SiteHeader.tsx`)**: removed `SHOP_ITEMS`, the desktop
  `DesktopDropdown` under Shop, the mobile Shop `MobileAccordion`, and the
  `shopOpen` state. Desktop ≥xl: Shop is a plain nav link like Home/Contact
  (active state = `isActive('/shop')` only). Mobile/tablet menu: Shop is a
  direct `MobileLink`; Sell and About keep their accordions.
- **Cleanup**: `/auctions` removed from `sitemap.ts`; unused `nav.store`
  ("Catalog"/"Catálogo") and `nav.auctions` ("Auctions"/"Subastas") keys
  removed from `messages/en.json` + `es.json`; root `netlify.toml` 301s
  `/auctions` → `/shop` and `/es/auctions` → `/es/shop` (the URL was indexed
  and sitemapped).

Verified: browser checks on the dev preview — desktop hover on Shop shows no
dropdown and the click lands on `/shop`; the 375px menu shows Shop with no
chevron (Sell/About accordions intact), and tapping it navigates and closes
the menu; Spanish nav ("Tienda") mirrors both; `GET /auctions` 404s in dev
(301 in production via the new rule); DOM probe confirms exactly 2 dropdown
containers remain. 592/592 tests and lint passed; `tsc` initially failed on
the stale generated `.next/types/validator.ts` still referencing the deleted
route (dev server was running during the deletion — the known stale-`.next`
gotcha), fixed by stopping the server, deleting `.next`, and rebuilding:
**442-page production build exit 0, tsc exit 0**, dev server restarted
cleanly (home/shop 200, auctions 404).

## 2026-08-01 - Brand wordmark cleanup: header drops the domain suffix; splash screens → .com

Owner follow-up to the domain switch, pre-deploy:

- **Header brand** (`SiteHeader.tsx`, both the desktop and mobile spans) now
  reads **"Naples Estate Jewelry"** with no domain suffix; the root 404
  shell's brand link (`app/not-found.tsx`) matches. The label is shorter than
  before, so the tuned 320px thin-mobile fit only improves.
- **Loading screens**: both wordmarks that spell the domain with a `<wbr>`
  split — `SiteLoadingScreen.tsx` (route-loading fallback) and
  `HomeBootSplash.tsx` (server-rendered homepage first-paint splash) — still
  said `Jewelry.co`; the earlier repo-wide domain grep missed them because
  the `<wbr />` tag splits the literal string. Both now render
  `NaplesEstateJewelry.com`. A follow-up `Jewelry\.co\b` sweep over
  `next-app/src` confirms the only remaining `.co` strings are the
  intentional `@naplesestatejewelry.co` email addresses and the legacy-GSC
  comment.

Verified: 592/592 tests, `npx tsc --noEmit`, `npm run lint`, and the full
production build all exit 0 (dev server stopped for the build, restarted
cleanly after). Browser checks on the dev preview: desktop and 375px headers
show the suffix-free brand with no overflow and zero console errors, and the
served homepage HTML contains `NaplesEstate<wbr/>Jewelry.com` (×2) with no
`.co` variant — re-confirmed after the post-build server restart.

## 2026-08-01 - Domain switch: naplesestatejewelry.co → naplesestatejewelry.com

The owner bought `naplesestatejewelry.com` and decided to make it the primary
domain, keeping the business email on `.co`. Full audited sweep of every
`naplesestatejewelry.co` reference (152 occurrences across 53 files were
reviewed; URLs switched, email addresses kept):

- **App code → `.com`**: `metadataBase`/OG URL + GSC comment (`app/layout.tsx`),
  sitemap `BASE`, robots sitemap URL, JewelryStore JSON-LD
  `@id`/`url`/`image`/`logo` (`[locale]/layout.tsx` — stale "com NOT owned"
  comment corrected), product page OG/canonical/Offer/Breadcrumb URLs
  (`shop/[id]/page.tsx`), sell hub + city pages (OG, canonical, LocalBusiness
  image/logo, breadcrumbs; `sameAs` now lists only `naplesjewelrybuyers.com`
  since `.com` is the site itself), Terms intro copy in English
  (`terms/page.tsx`) and Spanish (`spanish-legal-copy.ts`), marketing site-URL
  fallback (`marketing.ts`), order-email branding (`DEFAULT_SITE_URL`,
  `SITE_DOMAIN_LABEL`), invoice/fulfillment/owner-notification email closings
  and header labels + image-URL fallback, checkout receipt line
  (`CheckoutClient.tsx`), footer domain line (`SiteFooter.tsx`), header brand
  label → "Naples Estate Jewelry.Com" (`SiteHeader.tsx`, root
  `not-found.tsx`), admin marketing panel fallbacks, and the
  Facebook/eBay/ebay-account-deletion test fixtures. Instagram caption/card
  already used `.com` (unchanged).
- **Kept on `.co` (owner decision — business email does not move)**: every
  `info@`/`chris@`/`noreply@naplesestatejewelry.co` address in senders,
  reply-tos, mailto links, JSON-LD `email`, admin fallbacks, and
  `DEFAULT_ORDER_NOTIFICATION_EMAIL`.
- **`netlify.toml`**: the four naplesantiquesllc.com 301s retarget to `.com`
  (one hop, not two); new forced path-preserving 301s for
  `.co` apex + www, both schemes → `https://naplesestatejewelry.com/:splat`;
  a forced 200 carve-out serves `https://naplesestatejewelry.co/api/*`
  directly so the PayPal webhook, eBay account-deletion endpoint, and OAuth
  callbacks registered on `.co` keep answering until re-registered on `.com`;
  and a ⚠️ DEPLOY GATE comment (the `.com` must be live on Netlify before
  this file deploys).
- **Config/docs**: `ACCOUNT_SETUP.md` Supabase Auth URLs (add `.com`, keep
  `.co` during transition), local `.env.local` `NEXT_PUBLIC_SITE_URL`/
  `SITE_URL` → `.com` (stale file, updated for consistency; `EMAIL_FROM`
  kept), `features/paypal-checkout.md` webhook URL + migration note,
  `features/product-videos.md` Stream webhook URL,
  `features/facebook-posting.md` Shop-link example, PROJECT_OVERVIEW /
  CLIENTS / CURRENT_STATUS / TASKS / DECISIONS updated (migration runbook is
  the ⚠️ DEPLOY GATE item in `TASKS.md`).
- **Not changed**: historical CHANGELOG entries, the etsy/ebay plan folders
  (they document what is actually registered externally today, which is still
  `.co` until step 6 of the runbook), and the on-disk folder name
  `NaplesEstateJewelry.co/` in STRUCTURE/ARCHITECTURE repo maps.

**External wiring — completed the same session via the owner's signed-in
Chrome (browser-verified at each step):**

- **GoDaddy (`naplesestatejewelry.com`)**: discovered the domain carried a
  pre-existing Connect-Domain **302 forwarding to `.co`** — the exact broken
  GoDaddy product (HTTPS failure, dropped paths, and here a *temporary* 302)
  removed from naplesantiquesllc.com on 2026-07-30 — and it held the DNS
  records product-locked. Removed the connection plus both apex and www
  forwarding entries (which auto-deleted the locked parking A records), set
  apex `A @ → 75.2.60.5` (600s TTL), added
  `CNAME www → naplesantiques.netlify.app`. NS/SOA/`_domainconnect`/`_dmarc`
  untouched; `.co` DNS (and its MX/email) never opened.
- **Netlify**: added `naplesestatejewelry.com` + `www.naplesestatejewelry.com`
  (both DNS-verified within minutes), set the `.com` apex as **PRIMARY**
  (`www.com` auto-redirects; `.co` demoted to alias), re-added
  `www.naplesestatejewelry.co` as an alias (the primary flip silently
  dropped it), and forced a Let's Encrypt renewal so the cert covers all
  six hosts. Env vars `NEXT_PUBLIC_SITE_URL` (all four deploy contexts,
  value revealed-verified) and `SITE_URL` (all scopes) →
  `https://naplesestatejewelry.com` — effective at next deploy.
- **Supabase Auth**: Site URL → `https://naplesestatejewelry.com`; added
  redirect URLs `https://naplesestatejewelry.com/**` + bare origin (10
  total, `.co` entries retained for the transition).
- **Verified live**: `https://naplesestatejewelry.com/shop` renders the full
  storefront with a valid certificate and live spot prices;
  `https://naplesestatejewelry.co` still serves normally (its 301s activate
  when the pending batch deploys). The deployed build still shows `.co`
  branding until that deploy.

Remaining owner steps (5-7 in `TASKS.md`): deploy the batch, re-register
PayPal/eBay/Etsy/Meta endpoints on `.com`, then Search Console Change of
Address.

Verified after the sweep: `npm test -- --run` **592/592 passed**,
`npx tsc --noEmit` exit 0, `npm run lint` exit 0, and `npm run build`
completed the full production build with exit 0 (port 3002 confirmed free
before building, so no dev/build `.next` collision). A repo-wide grep for
`naplesestatejewelry.co` (word-boundary, excluding `.com`) now matches only
email addresses, historical changelog/plan entries, the intentional legacy-GSC
comment, and the migration notes themselves.

## 2026-08-01 - Discard prepared upload (both channels)

Cancelling a prepared-but-unpublished draft previously had no explicit action:
review-first meant it could never auto-post, but the "Ready to publish" chip,
stored caption, and slide files lingered until the next Prepare. New
`discardPrepared` (`lib/instagram/sync.ts` + `lib/facebook/sync.ts` mirror,
`action: 'discard'` on both sync routes):

- Deletes the rendition files and clears the prepared caption/price/hash,
  staged containers/photos, and any queue entry.
- **Keeps the curation** — lineup, crops, card source, card background —
  so "changed my mind" costs nothing; one Prepare rebuilds the draft.
- Refuses on published posts (that is Remove's job) and mid-publish
  (discarding would race the container flow).
- Resets the row to `pending`; both panels' status chips now render `pending`
  without a queue entry as **"Not posted"** ('pending' previously always
  displayed "Queued", which would have been wrong after a discard).

UI: a quiet "Discard prepared upload" action in both panels' action rows
(visible when a draft is prepared and not published), with an inline confirm
naming exactly what is deleted and what is kept.

Verified: tsc, lint, 592 tests, 444-page build, and a live walkthrough on
product 28's Facebook draft — discard → chip "Not posted", strip and publish
buttons gone, lineup + CARD badge intact → one Prepare fully restored the
7-slide draft. Guard confirmed: discarding product 21's LIVE Facebook post
returns 400 "This post is live — use Remove post instead."

## 2026-08-01 - Card auto-crop never upscales (blurry zoomed-in card fix)

Owner spotted product 28's card showing the ring zoomed in and blurry. Cause:
`renderInstagramCard` applies an auto-proposed content crop, and
`renderPhotoLayer` fits that region into the 929×588 photo well with
enlargement allowed — a tight crop around a small subject (a ring) gets
upscaled past its native resolution.

Fix: `guardProposedCrop` in `src/lib/instagram/card.ts` — the AUTO proposal is
discarded in favour of the full frame whenever honouring it would enlarge
(region smaller than the well on both axes). Composition never justifies
upscaling; the full frame always carries at least as many pixels. Operator-set
crops are exempt on purpose — they are a deliberate choice made against a live
preview. Applies to both channels and the Generate-card preview (shared
renderer).

Verified: regenerated card and re-prepared both channels for product 28 — ring
now renders at natural size, sharp; tsc, lint, 592 tests, 444-page build.

## 2026-08-01 - Publish to both channels + copy-curation between channels

The audit finding behind this: post CONTENT is identical across channels by
construction (shared caption/card/rendition code), but curation state (lineup,
crops, card source/background) is deliberately per-channel — so the operator
did everything twice. Two additions close that gap:

- **`POST /api/admin/social/copy-curation`** `{productId, from}` — copies the
  saved lineup, crops, card source, and card background onto the other channel,
  verbatim including nulls ("make the other channel match this one"), with
  everything re-validated against the product's CURRENT images. Refuses when
  the target post is live (a published post's images are historical). Like a
  lineup save, it drops the target to `pending` and clears its staged
  containers/photos, so publishing always goes through a fresh Prepare.
  Surfaced as a **"Copy setup to Facebook/Instagram"** button in each panel's
  lineup header (hidden while the lineup has unsaved local drafts, which are
  never copied).
- **`SocialPublishBothModal`** (shared by both panels, opened by a
  **"Publish to both…"** button beside each single-channel publish) — a
  read-only side-by-side review of BOTH channels' captions and prepared
  slides, with per-channel Prepare buttons for whichever channel is not ready.
  Publish order is **Instagram first, deliberately**: it is the permanent
  channel (no API delete/edit) with the most failure modes, so if it fails
  nothing has gone out anywhere; Facebook — synchronous, deletable, trivially
  retried — goes second, and is auto-skipped with an explicit "not attempted"
  result if Instagram failed. Instagram's async "still processing" responses
  are re-POSTed up to 4 times with 4s waits before handing back to the
  single-channel button. Adapts labels when one channel is already published
  ("Yes, publish to Instagram" only).

Verified: tsc, lint, 592 tests, production build, and live in the operator UI —
copy 400-refused onto product 21's live Facebook post, copy succeeded
IG→Facebook for product 28, and the modal on product 28 showed IG ready + FB
needs-prepare, prepared Facebook in-modal (7 slides), and flipped to "Yes,
publish to both". Deliberately NOT clicked — publishing is the owner's call.

Also investigated (owner question): **linked-account auto-crossposting does
not apply to API-published posts.** Meta's Content Publishing API has no
share-to-Facebook parameter and the Accounts-Center "Sharing across profiles"
auto-share is an app-composer feature; today's API-published Instagram test
post produced no copy on the linked Page. So "Publish to both" cannot
double-post. If the owner ever posts from the Instagram APP with auto-share
on, that WOULD crosspost the app-format caption — worth keeping off now that
each channel gets tailored copy.

## 2026-08-01 - Card replaces its source photo; slide zoom; shorter default CTA

Three owner requests in one pass, all channel-shared:

- **The generated card now REPLACES its source photo in the slides**
  (`buildRenditions` in `src/lib/instagram/images.ts`). The card composites the
  photo full-bleed, so the standalone copy right after it showed the same image
  twice. The photo is dropped only when the card actually rendered — a card
  failure still degrades to ALL photos. A single-photo product now prepares as
  one card-only slide; both publish paths already have single-image branches
  (Instagram `isSingleImage` container, Facebook attached_media). Re-prepared
  drafts: product 21 went 9→8 slides, product 28 7 slides.
- **Prepared-slide thumbnails are clickable** in both product panels and open
  the full-size 1080px rendition in an AdminModal ("Slide N · generated card"
  for the card) — the modal-not-inline site convention.
- **Instagram default CTA shortened** to "DM us or visit the site for live
  spot-linked pricing." — the old default repeated NaplesEstateJewelry.com
  right under the new Shop line. The DB `caption_cta` is null (verified), so
  the code default is what publishes; the caption now names the domain exactly
  once (tested).

Verified: tsc, lint, 592 tests, and in the operator UI — 8 deduped slides,
card modal opened from the strip, new CTA in the stored caption.

## 2026-08-01 - Instagram caption ported to the final Facebook post structure

Per owner ("make sure all the features we adjusted apply to Instagram too"),
`buildInstagramPost` (`src/lib/instagram/mapping.ts`) now emits the exact
structure Facebook settled on: bare **"Available now!"** hook first
(available-status only) → title → spec line → **"≈ $X at time of posting
(based on $Y/oz gold spot)."** — with the uniform one-blank-line rhythm, no
description body, and the spot parenthetical omitted for manual prices.

Two changes reach further than wording order:

- **Inventory number is now out of public copy on BOTH channels** (caption and
  alt text). New shared `buildPublicSpecLine` strips it in one place; Facebook's
  inline filter was replaced with the same helper so the rule cannot drift.
  (`buildSpecLine` itself keeps the number — it still feeds internal surfaces.)
- **Instagram gains a Shop line**: `Shop: NaplesEstateJewelry.com/p/{inv#}`.
  Instagram never linkifies caption URLs, so unlike Facebook's clickable
  full-URL line this is a *typeable* brand-case short link — and it replaces
  the inventory number as the way a buyer identifies the exact piece. Falls
  back to the bare domain when a product has no inventory number.

`computeInstagramContentHash` strips the full new price sentence (incl. the
basis parenthetical) so spot moves still never flag a post out of date. Tests
rewritten/added to mirror the Facebook suite: pinned order regex, uniform
rhythm, sold-status never claims availability, manual-price basis omission,
inventory omission, Shop-line forms, description exclusion, card priceNote.

Verified: tsc clean, lint clean, **592 tests** (58 files), production build,
and the live admin preview for product 21 renders the new caption end-to-end.
Captions are immutable after publishing, so this applies to future posts only —
no live Instagram post exists to drift.

Owner spotted a generated card painting CREAM around a photo whose area behind
the product was WHITE. Root causes, both in backdrop sampling:

- **Lighting falloff**: studio photos are cream at the frame corners but
  near-white behind the piece, so corner-sampling the full frame matched the
  corners, not the composited region.
- **Shadow-touching crops**: sampling the cropped region's corners instead
  failed differently — a content-box crop hugs the product, so its corners
  routinely land on drop shadow (measured: a uniform-cream photo sampled tan).

Fix: `detectBorderBackdrop` — per-channel **median of 64 samples around the
cropped region's border ring**, with interquartile range as the uniformity
measure. Shadow/product touches become outliers; the card colour lands on the
dominant colour actually surrounding the piece. Pixel-verified: card background
now exactly equals the photo's surround (251,248,241 both sides).

Also, per owner:

- **Admin background picker** — Card bg select (Auto / White / Black / Cream)
  in both panels' toolbars, used by Generate card immediately and persisted per
  post via `card_background` (`supabase/social-card-background-2026-08.sql`,
  **must be run** — saves 503 naming the file until then; generating works
  regardless). Prepare uses the stored choice, hex-validated everywhere.
- **Light-theme card type fixed**: bright brand gold read washed-out on
  cream/white, so light cards now use deep bronze (#7e6222) for price/divider
  and warm charcoal (#6a5e4e) for brand mark, specs, and price note. Dark cards
  keep the brand gold.

583 tests, tsc, lint, 443-page build; auto-detection and the forced-white
override both pixel-verified through the live card-preview endpoint.

## 2026-08-01 - Social lineup editor redesign: selection toolbar + modal windows

Scrapped the per-thumbnail button clusters in both social panels (the 3×2
Cover/Crop/Card pads under 96px thumbnails shattered into text fragments at
moderate widths). New pattern, both channels:

- Thumbnails are **selection targets** carrying badges only (COVER, CARD, Crop);
  clicking selects (gold ring) and a **single toolbar** acts on the selection:
  ← Move / Move → / Set as cover / Crop… / Use for card / Remove, plus Generate
  card on the right.
- **Crop and the generated-card preview open in pop-up windows** via the new
  shared `AdminModal` (dimmed backdrop, title bar, ✕, Escape, click-outside) —
  codified as a site convention in DECISIONS.md: admin editing surfaces never
  expand inline space under the page. The crop editor lost its own chrome
  (the modal provides it), also removing the misleading "Crop for Instagram"
  header that showed inside the Facebook panel.
- Also restructured the Facebook message per owner: bare `Available now!` opens
  the post, title next, then the punctuated price sentence with spot basis
  directly above the spec line, with a uniform one-blank-line rhythm between
  every line (rhythm pinned by a test that fails on any adjacent content lines).

583 tests, tsc, lint, 443-page build pass; selection → crop modal → card modal
verified by clicking through the live panel.

## 2026-08-01 - Facebook copy polish: short links, spot basis, tighter posts

Owner-directed refinements after reviewing the second live post (which was then
deleted through the API — deletion's second live confirmation):

- **Price line**: `Available now! ≈ $5,111 at time of posting (based on
  $4,044/oz gold spot).` — exclamation instead of the dot separator, terminal
  punctuation, and the live spot basis in parentheses. The parenthetical is
  omitted for manually priced items (no spot basis to cite), and the
  content-hash strip now removes the whole sentence so daily spot movement
  still never flags a post out of date. New shared helper `formatSpotBasis`
  (gold whole-dollar, silver two-decimal).
- **No description body on Facebook.** The spec line already carries every hard
  fact and the full story lives behind the link; posts dropped from ~712 to
  ~477 characters. The Spanish line stays (it is a setting, not the
  description). Deterministic extraction was chosen over an AI summarizer — the
  spec line IS the important-numbers extraction, already tested.
- **Short product links.** Facebook cannot render anchor text (the literal URL
  is what links), so posts now use `naplesestatejewelry.co/p/<inventory#>` —
  new public route `src/app/p/[code]/route.ts` 302s to the product page
  (302 not 301: slugs have been re-slugged before), unknown codes land on
  /shop, and the proxy matcher excludes `p/` from the locale rewrite. Products
  without an inventory number fall back to the full slug URL.
- **Card price note** (both channels, incl. the card-preview endpoint): small
  line under the price — `PRICE AT TIME OF POSTING · $4,044/OZ GOLD SPOT` —
  sized to clear the bottom border rule.

Live-verified through the dev server: preview text exact, `/p/21` resolves to
the product page and `/p/99999` to /shop, and the on-demand card render shows
the note. 582 tests, tsc, lint, and the 443-page build pass.

## 2026-08-01 - Facebook live-verified end to end + card source picker + post copy changes

**Facebook posting is live-proven.** Owner steps completed same-day: ran
`facebook-sync.sql`, copied both env vars to Netlify, and connected the
**Naples Estate Jewelry Co.** Page with a token believed to be non-expiring at
the time (Meta later proved the 2026-08-02 replacement was finite). The token
journey had three real-world snags, all resolved and worth remembering:

- The Instagram-type Meta app offered no `pages_*` permissions until the
  **"Manage everything on your Page" use case** was added in the dashboard, and
  each permission then had to be individually added INSIDE the use case
  (Explorer's Add-a-Permission list mirrors the use case, not the docs).
- The first OAuth dialog died with *Invalid Scopes: pages_read_user_content* — a
  stale scope leaked from the other app's Explorer session. Fixed by also adding
  that permission to the use case so the scope is valid regardless.
- The Explorer's "Page Access Tokens" dropdown and `me/accounts` do NOT list the
  business-owned Page even when fully granted (Granular Scopes proved the grant).
  The working path: extend the user token in the Access Token Debugger (60-day),
  then `GET /{page-id}?fields=access_token`. The original runbook assumed that
  derived token was permanent; the 2026-08-02 lifetime guard now verifies the
  actual Meta metadata rather than relying on that assumption.

Live test through the operator UI (visible browser walkthrough): prepare (10
slides, card leading) → publish (photos checkpointed, `attached_media` feed
post, permalink read back) → **Remove post genuinely deleted it via the API**
and cleaned renditions + local state. A first API-published post was
hand-deleted by the owner mid-test; the `forget` path cleared it as designed.

**Post copy changes (owner decisions):**

- Facebook posts now lead with **"Available now · ≈ $X at time of posting"** —
  only when `product.status === 'available'`, so a queued post that publishes
  after a sale cannot open with a lie. Hash stays price-invariant.
- Facebook posts no longer carry the **inventory number** (the Shop link already
  identifies the piece; Instagram keeps it since it has no link).
- The generated card's brand line is now **NAPLESESTATEJEWELRY.COM** (both
  channels — on Instagram the card is the only clickable-nothing surface that
  can say where to buy).

**New: card source picker + on-demand card render.** The admin can mark any
lineup photo as the card's base (per channel, `card_source_url` via
`supabase/social-card-source-2026-08.sql` — **must be run**; saves 503 with the
filename until then) and click **Generate card** to render the card instantly
without preparing or storing anything (`POST /api/admin/card-preview`,
channel-agnostic, admin-gated, product-image-validated, fonts traced). Both
panels: CARD badge, per-image Card button, preview image. Removing an image
clears its card choice; choosing the cover clears the override.

18 Facebook mapping tests (579 total). `tsc`, lint, and the 443-page build pass.

## 2026-08-01 - Facebook Page auto-posting (mirror of the Instagram integration)

Built the full Facebook channel in one pass as a deliberate file-for-file mirror
of Instagram's: schema (`supabase/facebook-sync.sql` — **must be run**),
`lib/facebook/{client,auth,store,mapping,images,sync}`, ten
`/api/admin/facebook/*` routes, `FacebookSettingsPanel` + `FacebookProductPanel`
(lineup editor, crops via the shared channel-agnostic crop editor/endpoint, card
badge, queue/publish), AdminShell wiring (row-chip map, Actions-modal "Manage
Facebook" card, editor drawer section, `/admin/products/[id]/facebook`), and the
`facebook-drip.mts` scheduled function (14:40/22:40 UTC — 20 minutes after the
Instagram drip so the channels never publish simultaneously).

Where Facebook's API differs from Instagram's, the build leans into it:

- **Facebook has no refresh cron in this owner flow.** Connect now validates the
  token lifetime before storage; the original implementation assumed Page
  tokens did not expire and only handled explicit invalidation. Connect also
  validates the paste is a PAGE token (Page nodes
  carry `category`; user nodes don't) and says exactly what to re-copy if not.
- **Publishing is synchronous** → unpublished photos (`published=false`,
  checkpointed with a 24h expiry like IG's containers) + one `feed` post with
  `attached_media`; no FINISHED polling.
- **Deletion genuinely works** → Remove deletes the post via the API; no
  manual-delete detour. "Forget" remains for hand-deleted posts.
- **Links are clickable** → every post carries `Shop: <product URL>`; the
  default CTA leans on it ("Message us here or shop the full collection
  online.").

Sharing boundaries, chosen explicitly: API clients are never shared between
channels (copied shape, separate code); pure caption/lineup helpers ARE imported
from `lib/instagram/mapping` so copy fixes land on both; the rendition/card
engine is shared but writes under a Facebook-only `facebook-renditions/` prefix
with its own `facebook_posts.rendition_paths` GC reference — shared objects
would let one channel's re-prepare delete files the other still references.
`next.config.ts` traces the card fonts into the Facebook routes too (verified: 6
font files in the sync/preview bundles).

Env: generated `FACEBOOK_TOKEN_ENC_KEY` + `FACEBOOK_CRON_SECRET` into
`.env.local` (values not recorded anywhere else — copy them to Netlify; the ENC
key must be byte-identical because local and production share one database).

13 new tests (575 total). `npx tsc --noEmit`, `npm run lint`, and the 442-page
production build pass. Live-verified through the dev server: status degrades
gracefully pre-migration, the preview builds the real message (clickable URL,
Spanish line, card copy identical to Instagram's) against a real product, and
the settings panel renders the full connect flow. **Not yet verified against the
live Graph API** — needs the SQL, Netlify env, and a pasted Page token first.

## 2026-08-01 - Instagram backdrop matching: padding fix, generated ad card, per-image crops

**Fixed a live rendition defect.** `renderSquareJpeg` hard-coded a white pad and
flatten background. That is invisible on the cream-sweep majority, but every
black-backdrop photo got white bars: the chains are all portrait, so a pure-black
1080-square rendition carried ~92px of white down each side. The pad colour is now
sampled from the photo's own corners, so it disappears on both. Measured across the
catalog: **109 light/cream covers, 19 opaque black, 0 non-uniform** (128 products
with images). White remains the fallback for a non-uniform frame, where there is no
single backdrop colour to match.

**New `lib/instagram/backdrop.ts`.** One decode yields the backdrop colour, its
uniformity, and a proposed content box. Corner patches are composited over white
when sampled, so a background-removed photo (transparent corners, e.g. product 21's
sizing shot) reports white and therefore agrees with whatever `flatten()` paints —
reading raw RGB there would have called it "black" and padded a white-flattened
image in black.

**Generated ad card (`lib/instagram/card.ts`), part of the pipeline.** Every
carousel now leads with a designed slide: title, spec line and price over the
cover photo. Deliberately not a setting — it is what a post *is*, not a
preference, so there is no toggle and no `card_enabled` column. The card's
background is the photo's own backdrop colour, which is what makes it work — an
earlier cut-out-onto-black approach required separating the studio drop shadow
(near-neutral, only ~10-35 luminance below the sweep) from real dark detail, which
punched holes through polished metal and failed outright on sterling against cream.
Matching the backdrop deletes the problem: the shadow lands on the surface it was
cast on and no matte is needed. Product pixels are only cropped, scaled and placed —
never redrawn — so the piece cannot drift.

- Type renders through Satori (`next/og`), not sharp's SVG text, because Satori
  takes font buffers directly and needs no system fonts; fontconfig on Netlify's
  Lambda image has none.
- Brand faces vendored as OFL **static** TTFs in `next-app/src/assets/fonts`
  (Libre Caslon Text 400/700, Hanken Grotesk 500/600, licenses included). Static
  specifically: Satori's bundled opentype parser throws on a variable font's `fvar`
  table, so Google's single-file `Family[wght].ttf` builds cannot be used.
- `next.config.ts` `outputFileTracingIncludes` ships the fonts with the Instagram
  routes; nothing imports them, so tracing cannot infer them. Verified: 6 font files
  traced into all 12 `/api/admin/instagram/*` route bundles.
- The card permanently occupies one of Meta's ten slots, so photos cap at
  `INSTAGRAM_MAX_PHOTO_ITEMS` (9). That cap lives in `buildInstagramPost` itself
  rather than behind a flag the preview and prepare paths each have to remember to
  pass, so the count reviewed is the count that publishes by construction.
- **A card failure is not fatal.** Photos and caption are the substance of a post;
  the card is presentation, so a render failure degrades to a card-less carousel
  with a warning instead of blocking. This is deliberately the opposite of the
  fail-closed rule on price — a published caption is a durable public claim, a
  missing decorative slide claims nothing. Review-first means the operator sees the
  prepared slides regardless.
- The card's Storage object is named `card-<hash>.jpg` rather than `0-<hash>.jpg`,
  so the review UI reads whether slide 0 is really the card instead of assuming it
  from position — otherwise a skipped card would still be labelled `CARD`.

**Per-image crops, auto-proposed and hand-adjustable.** Stored as normalized rects
keyed by image URL in `instagram_posts.image_crops` — keyed by URL so a crop
survives reordering, normalized so it survives re-encoding. Applied only when
building Instagram renditions; `products.image_urls` stays untouched for the
storefront, Etsy and eBay.

- Proposal mode follows the backdrop: `tolerance` on light sweeps, `saturation` on
  dark ones. The saturation path exists for the chain shots, where the piece hangs
  on a neutral black velvet bust — a tolerance box frames the whole bust and leaves
  a fine chain small in a lot of dead space (Byzantine: 57% of frame → 21%).
  Saturation is *not* a general default: sterling on cream is barely more saturated
  than the sweep and would vanish under it.
- The photo layer's edge is feathered (6%, smoothstep). A crop sitting on bare
  backdrop needs no help and the feather is a no-op there; it matters for any
  tighter crop, which necessarily cuts through the prop. The velvet bust reads
  rgb(3,3,3) against a rgb(0,0,0) card, and three levels along a long straight edge
  shows as a rectangle.
- New `InstagramCropEditor` (drag to move, four corner handles, **Auto**, **Full
  frame**) in the Manage Instagram panel. Crops are a local draft until **Save
  lineup**, saved by the same request as the order so the two cannot drift apart.
  Removing an image drops its crop.

- New: `supabase/instagram-image-crops-2026-08.sql` (**must be run**; adds
  `instagram_posts.image_crops`). It touches no connection columns, so
  `getConnection` is unchanged and caption settings cannot be affected by whether
  it has been applied yet.
- New route `POST /api/admin/instagram/crop-suggest`; it validates the image belongs
  to the product so it cannot be used to make the server fetch an arbitrary URL.
- 25 new tests (562 total, up from 537). `npx tsc --noEmit`, `npm run lint`, and the
  production build all pass. Backdrop analysis, crop proposal and the non-uniform
  refusal were verified live against real catalog photos through the running dev
  server. Satori was proven to render the vendored fonts, and the compositing was
  proven in a prototype, but `renderInstagramCard` has not yet been exercised
  end to end — the first Prepare after deploy is the check.

## 2026-08-01 - Instagram per-post image lineup + AI on-model image plan

- Added a per-post image lineup editor to the Manage Instagram panel: remove a
  photo from the carousel, reorder with ←/→, promote any image to **Cover**,
  and add back excluded photos from a "Not in this post" strip. Edits are a
  local draft until **Save lineup**, so a mis-click never silently changes what
  would publish; saving invalidates prepared renditions so the post returns to
  needing a fresh Prepare. A published post's lineup is locked (Instagram
  cannot edit a live post).
- Stored as `instagram_posts.image_selection` (new migration
  `supabase/instagram-image-selection-2026-08.sql`) — deliberately NOT a
  reordering of `products.image_urls`, which drives the storefront gallery,
  Etsy, and eBay. A saved selection is definitive: images left out stay out, so
  a photo added to the product later cannot silently rejoin a curated carousel;
  it surfaces in the "not included" strip instead. Entries pointing at deleted
  product photos are ignored at build time.
- The save route validates every URL against the product's own images, so a
  tampered payload cannot point Instagram at an arbitrary URL, and enforces the
  1-10 image bounds.
- 7 new tests (537 total) covering lineup resolution — default fallback,
  operator order, definitive-selection semantics, deleted-image handling,
  duplicate collapsing, cover choice, and the emptied-lineup block.
  `npx tsc --noEmit`, `npm run lint`, and the 431-page production build pass.
- Signed-in browser verification completed once the owner applied the
  migration: promoting the 4th photo to Cover moved it to position 1; removing
  a photo dropped the lineup to 8 and surfaced the removed one under "Not in
  this post (1)"; the unsaved-changes warning and Save/Cancel pair appeared
  only while dirty; and saving persisted the selection while correctly
  returning the post to "Queued". A follow-up Prepare then built **8**
  renditions (not 9) led by the promoted image — proving the saved lineup, not
  the product's own image order, drives the build. Zero console errors, no
  horizontal overflow.
- Planned the AI on-model image pipeline in
  `features/instagram-posting-plan.md` (§8b), including the finding that
  **Claude cannot generate images** (vision is input-only), so this needs a new
  third-party provider. Plan calls for a hand-run fidelity bake-off across
  general editing models (Gemini 3 Pro Image / Nano Banana 2, Seedream 5,
  FLUX.1 Kontext) and purpose-built jewelry try-on services before any code,
  scored on product fidelity rather than beauty — with abandoning the feature
  recorded as a legitimate outcome for one-of-one estate pieces. Also flags the
  disclosure decision (label AI imagery; never the only image) as an
  owner/counsel call to make before the first public post.

## 2026-08-01 - Instagram operator UI

- Added `InstagramProductPanel`: a per-product review-and-publish surface whose
  centrepiece is a verbatim, monospaced caption preview with a character count
  against Instagram's 2,200 limit, plus thumbnails of the **actual square JPEG
  renditions** that will be uploaded (not the WebP source photos). Because a
  published post can be neither edited nor deleted through the API, this is the
  operator's only chance to catch a mistake, so the panel says so explicitly and
  puts publishing behind a two-step confirmation ("Publish now? This cannot be
  edited or deleted afterwards" → "Yes, publish").
- The panel also surfaces blocking reasons (no images, fail-closed spot
  pricing), warnings, queue add/remove, the live permalink once published, and
  the manual-delete path: on a delete attempt it renders Instagram's limitation,
  links straight to the post, and offers "I deleted it — clear this record"
  which calls the `forget` mode.
- Mounted in three places, mirroring Etsy/eBay exactly: a standalone
  `/admin/products/[id]/instagram` page (with the three marketplace tabs now in
  the manager header), a collapsible **Instagram** section in the product editor
  drawer, and a **Manage Instagram** card in the product actions modal carrying
  a status chip.
- Added Instagram row-state chips (`INSTAGRAM_CHIP_LABELS` / `instagramChipTone`)
  fed by one `refreshInstagramChips` fetch for the whole table, matching the
  Etsy/eBay one-fetch-not-one-per-row pattern; its route returns an array, so it
  is reduced to the same keyed shape.
- Verified signed-in in the browser: the standalone page renders all three
  marketplace tabs and the caption preview; clicking **Prepare images & caption**
  moved the product to "Ready to publish", rendered 9 rendition thumbnails, and
  revealed the Publish button; the actions modal shows all three marketplace
  cards with correct chips; zero console errors and no horizontal overflow.
  The publish confirmation gate was verified by inspection rather than by
  simulating the click, to avoid publishing a real post.
- **530 tests**, `npx tsc --noEmit`, `npm run lint`, and the **430-page
  production build** all pass.

## 2026-08-01 - Instagram CTA points to the website; .com is now owned

- Changed the default caption call-to-action from
  "DM or call (239) 404-8505 · Live spot-linked pricing at the link in bio" to
  **"DM or visit NaplesEstateJewelry.com for live spot-linked pricing"**, at the
  owner's request. It keeps the live-pricing pointer that the
  "at time of posting" price qualifier depends on. Note Instagram does not
  hyperlink URLs in captions, so this renders as plain text — the only
  clickable link on Instagram is the profile bio.
- The owner cleared the test post manually; its local record and nine rendition
  objects were cleaned up through the new `forget` path, which exercised that
  code end to end.
- **`naplesestatejewelry.com` is now owned** (owner-confirmed 2026-08-01),
  superseding the 2026-07-11 finding that it was an unowned parked GoDaddy
  listing priced at $2,100. `PROJECT_OVERVIEW.md` is corrected. The domain is
  wired to nothing yet — no DNS, alias, redirect, or `sameAs` entry — and
  Instagram captions now cite it, so pointing it at the site is queued in
  `TASKS.md` (301 to the `.co` apex recommended, mirroring the
  naplesantiquesllc.com recovery).
- Verification: **530 tests**, `npx tsc --noEmit`, `npm run lint`, and the
  **430-page production build** all pass; the live preview renders the new CTA.

## 2026-08-01 - First live Instagram post, and two limits it exposed

- Connected the account (`@naples_estate_jewelry`, BUSINESS, token valid to
  2026-09-30, weekly refresh armed) and ran the first end-to-end live test:
  prepare → 9 renditions → review caption → publish → verify.
  **The post published successfully** as a 9-image carousel at
  `instagram.com/p/Dbf7lhNoN-T/`, with correct square white-padded images,
  the live spot price, the Spanish line, and clean hashtags. The whole
  path — Sharp transcode, Storage hosting, container checkpointing, carousel
  assembly, publish, read-back verification — works.
- **Finding 1 (fixed): "Inventory #21" became a hashtag.** Instagram
  auto-linked `#21` into a clickable tag pointing at an unrelated tag page.
  The spec line now writes "Inventory 21" with no `#`, covered by a regression
  test. The already-published post carries the flaw permanently.
- **Finding 2 (architectural): Instagram's API cannot delete posts.**
  `DELETE /{media-id}` returns "does not support this operation" — the
  Instagram API with Instagram Login exposes no media-deletion endpoint, and
  the `instagram_manage_contents` permission that can delete belongs to the
  Facebook-Login variant requiring a linked Page. This invalidates the planned
  automatic delete-and-repost correction path. `deletePost()` now detects the
  unsupported response, keeps the local record (the operator needs the
  permalink), and returns actionable instructions; a new `forgetPost()` clears
  local state and renditions after a manual deletion. The delete route gained a
  `mode: 'forget'` branch and returns 200 for the manual-delete outcome, since
  that is expected behaviour rather than an error.
- Both limits are now recorded in `DECISIONS.md`: an Instagram post is
  effectively permanent once published, which is precisely why this integration
  is review-first and fails closed on uncertain pricing.
- Verification: **529 tests**, `npx tsc --noEmit`, `npm run lint`, and the
  **430-page production build** all pass. The test post remains live pending
  manual deletion by the owner.

## 2026-08-01 - Instagram Phase 2: rendition pipeline + publish state machine

- Sent the Instagram Tester invite to `naples_estate_jewelry` from the Meta App
  Dashboard; it shows **Pending** until the owner accepts it from the Instagram
  account (Settings → Apps and websites). Three similar handles existed in
  Meta's picker; the exact one the owner gave (and the only one with a real
  profile image) was selected.
- Built the rendition pipeline (`lib/instagram/images.ts`): source image →
  Sharp → white-padded **1080x1080 sRGB JPEG** → Supabase Storage under
  `instagram-renditions/` in the existing product-images bucket, with immutable
  cache headers and content-addressed filenames. Padding (not cropping) is
  deliberate: Instagram crops every carousel image to the first image's aspect
  ratio, and jewelry detail lives at the edges.
- Built the publish state machine (`lib/instagram/sync.ts`): prepare → review →
  publish → verify, with child-container ids checkpointed as they are created,
  24h container-expiry handling, a bounded FINISHED-status wait before
  publishing, read-back verification, idempotent sold-commenting, deletion
  (media + renditions), and a drip runner that respects the owner's daily limit
  and Instagram's rolling quota.
- Added routes `preview`, `sync` (prepare/publish/queue/unqueue), `posts`,
  `delete`, and the cron-guarded `drip`, plus `netlify/functions/instagram-drip.mts`
  (14:20 and 22:20 UTC, offset from the Etsy/eBay pushes).
- **Storage GC hazard fixed:** renditions live in the product-images bucket but
  are referenced by `instagram_posts.rendition_paths`, not by any product row,
  so the existing sweep would have deleted them as orphans after 24h and broken
  any prepared-but-unpublished post. `storage-gc` now includes them in the
  reference set, tolerating a missing table so the sweep still runs where the
  migration has not been applied. Verified: 872 referenced paths, 21 orphans,
  none of them renditions.
- **Two caption bugs found by live preview that unit tests had missed**, both
  fixed with regression tests: a naive sentence split truncated descriptions at
  decimals ("Measures 7." instead of "Measures 7.75 inches wearable length…"),
  and internal `jt:`/`ct:`/`len:` taxonomy tags were being published as
  nonsense hashtags (#jtbracelet, #ctcubanlink, #len775). Also fixed a crash
  where callers passing `undefined` settings clobbered the defaults instead of
  falling back to them.
- Verified live against the real database: preview renders a clean, complete
  caption with the correct live price; prepare built 9 renditions; each is
  publicly fetchable anonymously at HTTP 200 as `image/jpeg`, 1080x1080, ~67KB,
  with year-long immutable caching — exactly what Meta's fetcher requires.
  **528 tests** (36 Instagram), `npx tsc --noEmit`, `npm run lint`, and the
  **430-page production build** all pass. Nothing has been posted to Instagram:
  publishing is blocked until the owner accepts the tester invite and pastes a
  token.
