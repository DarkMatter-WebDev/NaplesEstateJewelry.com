# Current Status

> Short snapshot for session startup. Last reconciled **2026-12-31**.
> Open work: `TASKS.md`. History: `CHANGELOG.md`. Rules: `DECISIONS.md`.
> The old long version is [`archive/CURRENT_STATUS-to-2026-12-20.md`](archive/CURRENT_STATUS-to-2026-12-20.md).
> Replace the "Start Here" block each session; do not stack them.

## Start Here

- **🔴 BUILT 2026-12-31 (24), ON STAGING, NOT PUSHED, no SQL:** computer shop filters are one line each, all closed; brands scroll in a short box; year bar fits every width.
- **🔴 BUILT 2026-12-31 (23), ON STAGING, NOT PUSHED, no SQL:** year slider as easy to grab or tap as the price slider.
- **🔴 BUILT 2026-12-31 (22), ON STAGING, NOT PUSHED, no SQL:** price slider easy to grab or tap; the page stays still while Price is open.
- **✅ 2026-12-31 (21), pushed and deployed (owner), no SQL:** shop Price button opens only the price; slider ends at $5,000+ everywhere.
- **✅ 2026-12-31 (20), pushed and deployed (owner), no SQL:** hours list on one line per day: small TODAY tag; gold stripe and "Closed today" when today is the holiday.
- **✅ 2026-12-31 (19), pushed and deployed (owner), no SQL:** the holiday's name after the closed day in the hours list: "Friday (New Year's Day)".
- **✅ PUSHED 2026-12-31 (18) (deployed, owner), no SQL:** in the week of a closure, that day reads "Closed" in the hours list (short days show their short hours).
- **✅ LIVE 2026-12-31 (17), checked, SQL run 12-31 (`supabase/store-closures-2026-12.sql`):** Closures & special hours under Store Hours, notices beside the hours, AI Spanish buttons there and on the Homepage Banner (`features/store-closures.md`). The SQL added Jan 1, 2027.
- **✅ PUSHED 2026-12-31 (16) (owner; not checked live), no SQL:** shop filter buttons stay pinned under the header on phones and tablets, as slim ovals; list rows tidied for Larger Text.
- **✅ PUSHED 2026-12-31 (15) (deployed 12-31, owner), no SQL of its own:** shop list view laid out like eBay (A3), and a search bar with filter buttons on phones and tablets.
- **✅ PUSHED 2026-12-31 (14) (deployed 12-31, owner), SQL run**: Buy receipts: a Business box with a short form. (8) to (14) go up in one push.
- **✅ PUSHED 2026-12-31 (13) (deployed 12-31, owner), no SQL:** a photo added to a listed piece on a reopened sale is now saved; Remove goes back to the listing's.
- **✅ PUSHED 2026-12-31 (12) (deployed 12-31, owner), no SQL:** order pages show metal, karat, weight, paid date, invoice details and traded pieces; Edit order works again on Trade-in sales (it never opened).
- **✅ PUSHED 2026-12-31 (11) (deployed 12-31, owner), SQL run 12-31 (`supabase/report-notices-2026-12.sql`):** Reports → Taxes due: Notifications with Clear and Put back; Mark Paid saves the paid date.
- **✅ PUSHED 2026-12-31 (10) (deployed 12-31, owner), no SQL:** buying a label emails the customer the tracking number by itself (box to skip, sent or failed message).
- **✅ PUSHED 2026-12-31 (9) (deployed 12-31, owner), no SQL:** shipping labels show "NEJ" as the sender, not the business name.
- **✅ PUSHED 2026-12-31 (8) (deployed 12-31, owner), no SQL:** Trade-in sale: one "Tax only the difference" switch, starts off; the box on each item is gone.
- **✅ LIVE 2026-12-31 (7), SQL run, checked live 12-31, no real save tried yet:** Buy receipts: "Change" beside the date for a receipt from before this system.
- **✅ LIVE 2026-12-31 (6), SQL run, checked live 12-31, no real save tried yet:** Reports → Refinery and dealers: Paid by (cash, check, wire), check number, up to 4 payments a sale. The 50 sales typed before it have no payment yet.
- **✅ LIVE 2026-12-31 (5), checked by the owner 12-31, no SQL; the owner has added the real sales:** Reports → Refinery and dealers: company dropdown, most used chosen, New company at the end.
- **✅ LIVE 2026-12-31 (1) to (4), checked live 12-31, no real save tried yet:** Admin → Reports, six tabs: Taxes due, Year-end, Sales, Buying, Refinery and dealers, Stock and profit (`features/reports.md`). `supabase/reports-2026-12.sql` is run. First Florida return October to December 2026: due by Jan 20, 2027, pay online by 5 PM Jan 19.
- **✅ SQL run 2026-12-31, checked:** `supabase/reports-year-end-2026-12.sql`. The 2026 stock list is saved (57 pieces, 61 in all, no costs typed yet).
- **✅ LIVE 2026-12-30 (7), checked by the owner 12-31, no SQL:** homepage banner words about 8% smaller (owner picked A). Larger Text phones unchanged.
- **✅ LIVE 2026-12-30 (6), owner looked at the live site 12-31, no real email seen yet, no SQL:** kinder wording in the offer, payment review, order, receipt, invoice and tax certificate emails (owner approved). Live in Supabase already: new sign-up and password reset emails, old business name gone.
- **✅ LIVE 2026-12-30 (5), owner looked at the live site 12-31, no real email seen yet, no SQL:** new wording for the automatic reply to free evaluation, sell by mail and shop item forms (owner approved). 
- **✅ LIVE 2026-12-30 (4), checked by the owner, no SQL:** Zelle goes to (239) 404-8505 on invoices and payment links (was the owner's own number).
- **✅ LIVE 2026-12-30 (3), checked, no SQL:** "Send payment link" on a website order whose payment failed or was not finished (order page box + Orders list button). First real use: NEJ-20261229-BPSYL.
- **✅ LIVE 2026-12-30 (2), checked, no SQL:** orders, forms and the "too many tries" limits use the visitor's real internet address, not Netlify's server.
- **✅ LIVE 2026-12-30 (1), checked, no SQL:** phone and tablet menu: headline font 22px list, soft gold "Menu" button, 24px three-line icon (owner picked 5 + C + G).
- **✅ LIVE 2026-12-29 (3), live site not checked, no SQL:** tiles on /card, /kittcard and /magnet in normal letters.
- **✅ LIVE 2026-12-29 (2), live site not checked, no SQL:** the shop's two Category buttons match the new button lettering (owner picked A).
- **✅ LIVE 2026-12-29 (1), live site not checked, no SQL:** buttons in normal letters, medium weight, a little smaller (owner picked P3 + C3). Larger Text sizes unchanged.
- **✅ LIVE 2026-12-28 (5), checked 2026-12-29, no SQL:** item page title 28px on computers and tablets (was 36px), even line breaks. Phones unchanged.
- **✅ LIVE 2026-12-28 (4), checked 2026-12-29, no SQL:** Share on item pages opens a box on computers (copy, Email, Facebook, Pinterest, WhatsApp, QR code). Phones unchanged.
- **✅ LIVE 2026-12-28 (3), SQL run, checked:** phone shop cards show the Available chip instead of the round cart button, a small title above the price, and Edit item has a Short title box.
- **✅ LIVE 2026-12-28 (2), checked, no SQL:** a sale lost to a PayPal dispute reads "Disputed & refunded" and is not in Total sales.
- **✅ LIVE 2026-12-28 (1), SQL run, checked:** the dispute box, text and email say when PayPal has decided for the customer.
- **⛔ PayPal chargeback on NEJ-20261211-F24TE, decided for the customer 2026-12-27 (PayPal still lists it as under review):** never refund it. The order is evidence, do not touch it. Findings and plan: `CHANGELOG.md` 2026-12-27 (7); the billing address (8) and dispute (9) parts are built. The case shows in the dispute box.
- **✅ LIVE 2026-12-27 (23):** items with more than one in stock: quantity + wide Add to Cart, then Save / Inquire / Call (owner picked C). No SQL.
- **✅ LIVE 2026-12-27 (22):** quantity + and − no longer empty boxes on item pages; icons can no longer be squeezed. No SQL.
- **✅ LIVE 2026-12-27 (21):** 📞 the computer call box shows phone hours, not showroom hours. No SQL.
- **✅ LIVE 2026-12-27 (20):** /estate-jewelry offer card: four pictures and a gold "Free evaluation" band (owner picked E). No SQL.
- **✅ LIVE 2026-12-27 (18)+(19):** site-wide sweep of links that wrap: fixed, city names stay together, shorter Spanish footer labels; both /bullion links left as they are (owner). No SQL.
- **✅ LIVE 2026-12-27 (17):** /gold-services testing card is one card with a dark band across the bottom (owner picked B). No SQL.
- **✅ LIVE 2026-12-27 (16):** chart link on one line (gold + silver pages), smaller testing card on /gold-services. No SQL.
- **✅ LIVE 2026-12-27 (15):** 📦 My Account → Orders shows tracking, plain statuses and guest orders; Create Account at checkout returns to checkout. No SQL.
- **✅ LIVE 2026-12-27 (14):** closed cart / wishlist panels no longer shade the right edge. No SQL.
- **✅ LIVE 2026-12-27 (13):** 🗺️ the map starts loading well before it is reached; homepage tax-exempt link on one line. No SQL.
- **✅ LIVE 2026-12-27 (12):** 📞 on computers, call / text / email links open a box with the number and a QR code; three small fixes. No SQL.
- **✅ LIVE 2026-12-27 (11), SQL run:** 🏦 "Bank verified" box above Approve and on Offers, bank check on card offers, device, "Shipped by UPS".
- **✅ LIVE 2026-12-27 (10):** 🕐 UPS scan times no longer 5 hours early (no SQL).
- **✅ LIVE, SQL run and checked, 2026-12-27 (9):** 🚨 PayPal dispute alerts, order page box, refund / Cancel / Delete / Restore locks. No real alert has gone out yet. SQL: `supabase/paypal-disputes-2026-12.sql`.
- **✅ LIVE, SQL run and checked, 2026-12-27 (8):** 🏠 billing address saved on every order, shown beside shipping with the card check; two payment review checks fixed. SQL: `supabase/offer-billing-address-2026-12.sql`.
- **✅ LIVE 2026-12-27 (checked):** larger customer text, Version 4 + auto-fit homepage banner. All sizes in `next-app/src/app/larger-text.css`; admin and print unchanged. Switching back: `features/LARGER_TEXT_VERSIONS.md`.
- **✅ LIVE 2026-12-27 (4):** style warning cleared, nothing looks different (`CHANGELOG.md`).
- **✅ LIVE 2026-12-27 (3):** the "Gold market closed" note on item pages grows and lines up with Larger Text.
- **✅ LIVE 2026-12-27 (2) (checked on the live site: home, shop, item, reviews, contact, free evaluation, sell):** the whole site follows the phone's own Larger Text setting (normal size unchanged), and item page specs are name left / value right with thin lines for everyone. How it works: `features/PHONE_LARGER_TEXT.md`. Not yet seen on a real iPhone with the setting on.
- **2026-12-26 (8), pushed and SQL run 2026-12-27:** 🎞️ homepage slideshows 2 and 3 can be turned off. The admin boxes have not been tried live yet (`CHANGELOG.md` 2026-12-26 (8)).
- **✅ 2026-12-26 (7) is live and checked:** 📌 a shop filter tap keeps your place, even when the page has to reload after a deploy; no more blank-and-fade when a filter has no pieces. No SQL (`CHANGELOG.md` 2026-12-26 (7)).
- **✅ 2026-12-26 (4) + (5) + (6) are live and checked** (search counts by direct request, EN + ES; filters, Clear and a typed misspelling in the owner's Chrome): 🔎 shop search forgives spelling mistakes; 🎯 shop filters land on the results, never the footer; ✨ gold "Clear filters" button always in view (grey when nothing is picked). No SQL.
- **✅ 2026-12-26 (2) is pushed and deployed:** 🌙 weekend "market closed" no longer flips to the countdown when the feed wobbles; live says closed, but no wobble happened during the check (`CHANGELOG.md` 2026-12-26 (2)).
- **Everything before that is live.** 2026-12-26 (1) shop tap note fix is LIVE and checked. 2026-12-25 (20) 🌙 market-closed notes are LIVE and checked, SQL run (`CHANGELOG.md`).
- **✅ LIVE and checked 2026-12-25: (12) to (19)** ⚡ speed work: saved item pages and gallery, tap zoom, faster server wake.
- **✅ LIVE and checked on production 2026-12-25: (1) + (2) + (3) + (4) + (5) + (6) + (7) + (8) + (9) + (10) + (11)** ✨ six small touches, the site sweep list is finished, SQL `supabase/admin-messages-replied-2026-12.sql` run; 📌 "Today" button on admin Products (closed, red flag; no SQL); 🔔 "Tell me when one like this comes in" on sold pieces, SQL `supabase/piece-requests-2026-12.sql` run; 💍 card photo grows into the product page and shrinks back (0.7 s); 🧾 In-store sale keeps itself in the browser ("Pick up where you left off?"), 👆 swipe in the full-screen photo viewer, 🩶 "Off eBay" tag; 🗑️ erase link for kept IDs; 🪪 ID photo + fingerprint on the sale forms and order page, kept when a receipt is deleted, SQL `supabase/customer-id-files-2026-12.sql` run; 📝 sale Note box wraps and grows; 🏷️ listing assistant: brand = maker only, two-tone gold = Bicolor (nine item records already corrected live); 🔎 shop search matches whole words ("rings" no longer shows earrings); 🔎 shop filters: gold no longer shows under Silver; Box Link finds every box chain (`CHANGELOG.md` 2026-12-25 (1)). (1) to (4) need no SQL; no env vars.
- **Before that (through 2026-12-23 (6)):** all pushed. LIVE and checked on production: 2026-12-23 (6) 🛍️ Google product list has age group, color, gender (`CHANGELOG.md` 2026-12-23 (6)); Merchant Center checked 2026-12-26: the 38 warnings are gone. 2026-12-23 (3) 📦 Orders, one row per order on every screen, opens on a click (`CHANGELOG.md` 2026-12-23 (3)). The three changes below are LIVE too and checked on production (`CHANGELOG.md` 2026-12-23 (2)). 2026-12-23 (1) 📦 Orders: the Log's period filters + Total sales, paid orders only (`CHANGELOG.md` 2026-12-23 (1)). 2026-12-22 (4) 🧾 Buy Receipts Log: Total spent under the list + period filters (`CHANGELOG.md` 2026-12-22 (4)). 2026-12-22 (3) 📱 cut-off right thumbnail — real cause (strip measured during the page's opening animation) fixed, strip a little wider; it replaces the live 2026-12-22 (1) fix, which did not help. Pushed and checked on production 2026-12-22: 2026-12-21 (12) 🖼️ product photo arrows: the photo on screen stays until the next one has loaded, then the next fades in over it — no more flash (`CHANGELOG.md` / `TASKS.md` 2026-12-21 (12)); (11) 📌 the sticky bar now starts falling as Add to Cart is half under the header, and stays to the very bottom of the page (a spacer after the footer keeps its last line clear) (`CHANGELOG.md` 2026-12-21 (11), `TASKS.md` block (9)). ⏳ Waiting on the owner: the iPhone checks (`TASKS.md` (12) steps 2–3). Owner pushed and deployed 2026-12-21 (7)–(10): filter glide fix, internal notes + My cost, sticky action bar version A with P6 motion (fades in from the top, sinks gently away). Before that: The owner pushed 2026-12-21 (1)–(5) (countdown, header heart, S2 cart buttons, filter reflow, Buy/Sell pulse) and all five were checked on production in Chrome, plus the address-suggestions key (real Google suggestions on production) — `CHANGELOG.md` 2026-12-21 (6). Left: the 📅 12-27/28 iPhone + laptop check-ups in `TASKS.md`; Gmail octopus 📅 12-23; Apple Branded Mail 📅 12-29. Note: the desk Chrome had reduce motion OFF on 12-21. Owner's 12-20 idea list is done.
- **Google indexing emails (12-22) checked:** one page, `/es/estate-services`, stale crawl; no code change; six pages submitted for indexing (`CHANGELOG.md` 2026-12-23 (4)).
- **Google Merchant Center checked 12-26:** 57/57 approved, nothing needs attention (`CHANGELOG.md` 2026-12-26 (3)).
- **Last full check (after 2026-12-30 (7)):** vitest 283 files / 3372 tests · lint 0 errors (4 old `<img>` warnings) · build ✅ · tsc 0.
- **✅ PUSHED + DEPLOYED 2026-12-20 late: (10)–(20) are LIVE.** Owner-requested production check in Chrome: privacy page shows the new Google wording; `/api/address/suggest` returns real Google answers (store address first) and `/api/address/details` fills 6240 Shirley St, Naples, FL 34109; checkout Street box shows the live dropdown (nothing picked); shop cards green Add / gold Remove with dark words; Add to Cart fired button-pulse, cart-icon-backflip, cart-header-backflip and badge out/in/pop (piece removed again, owner cart back to 2); product page Add to Cart green; Recently Viewed appears above You Might Also Like after a second piece. Not checked live: (10)–(12), (14)–(16) by sight, Pay invoice / admin forms.
- **Dev-server traps seen today:** (1) after stopping the dev server, `.next/dev/types/routes.d.ts` can be left spliced and the build stops on "Failed to type check". Fix: with the server stopped, `rm -rf next-app/.next/dev/types`, then build again. (2) After a `globals.css` edit the dev server served the OLD stylesheet until `.next/dev` was cleared (server stopped; name the full path in the `rm`, or the safety check refuses it).
- **Google key DONE (12-20):** `GOOGLE_PLACES_API_KEY` created under the shop account (project `naples-estate-jewelry-website`, Places API (New) only) and added to Netlify by the owner; live after the push. Free trial ends ~2027-03-20 → "Activate full account" (TASKS 📅 2027-03-15). Not in `.env.local`, so the dev site still shows plain boxes.
- **Submitted to Apple (22), no push needed:** Branded Mail for naplesestatejewelry.com + octopus-only brand logo + new storefront cover photo, all **In Review** (check-up 📅 2026-12-29). Gmail photo now the same gold octopus.
- **Done in Google Workspace (21), no push needed:** site emails' sender `noreply@` is now an alias of info@, and info@'s photo is the octopus → Gmail should show the octopus in ~1–3 days (check-up 📅 2026-12-23 in TASKS).
- **Live:** the shop keeps your place after Back, "Back to Shop" or a refresh (`CHANGELOG.md` 2026-12-20 (8), (9)), checked on the owner's iPhone.
- **Pushed 2026-12-20:** trade-in tax box ((3)), rolling self-updating prices ((5)), silver guard ((6)), last known metal price ((7)). (5) and (7) were checked live.
- **Waiting on the owner:** the accountant's answer on gold sent to melt, before the box is used (`TASKS.md` 2026-12-20 (3)).
- **Next dated check-ups:** past due, not recorded as done: Dec 22 (first payment-review order), Dec 23 (octopus picture in a personal Gmail). Coming: Dec 26 (Buy Receipts printing and phone; text-a-photo band), Dec 28 (price countdown), Dec 29 (Apple Branded Mail; Log and Orders filters), Dec 30 (Orders rows on iPhone / iPad), Jan 6 (Search Console). Full list at the top of `TASKS.md`.
- **Docs were trimmed on 2026-12-20:** old entries are in `archive/`, word for word.

## Live now

- **Online payments:** every one is held until the owner approves it on the order page (live since 2026-12-17). `.env.local` is on LIVE PayPal and the dev site uses the LIVE database, so a test save on dev is a real record. `features/payment-review.md`.
- **Instant Sale:** In-store, Remote and Trade-in sales, with discount, wire, bullion box and ✎ Edit order. `features/instant-sale.md`.
- **Buy Receipts:** paged Log with every receipt reachable, "Previous customer" picker, FinderPawn copy, print station, thumbprint. `features/buy-receipts.md`.
- **Orders:** USPS + UPS labels and delivery emails. `features/order-labels.md`, `features/delivery-tracking.md`.
- **Marketplaces:** eBay, Etsy and Meta shop. `features/ebay-sync.md`, `features/etsy-sync.md`.
- **Google Ads (set 2026-12-19):** Sellers $75 + Coins $15 + Lee $12 = $102/day; Competitors paused.

## How it ships

- The owner pushes. Claude syncs the staging folder after every change and says so.
- All scheduled jobs run from Supabase pg_cron. Netlify holds the real environment variables.
- System design: `ARCHITECTURE.md`. Repo map: `STRUCTURE.md`. Pre-publish checks: `INTEGRITY.md`.
