# Current Status

> Short snapshot for session startup. Last reconciled **2026-12-20 (22)**.
> Open work: `TASKS.md`. History: `CHANGELOG.md`. Rules: `DECISIONS.md`.
> The old long version is [`archive/CURRENT_STATUS-to-2026-12-20.md`](archive/CURRENT_STATUS-to-2026-12-20.md).
> Replace the "Start Here" block each session; do not stack them.

## Start Here

- **Session handoff, 2026-12-20 evening:** the owner is still adding small site improvements BEFORE pushing. Eleven changes, (10)–(20), are staged together; none needs SQL; (19)/(20) use the Google key, which the owner has ALREADY added to Netlify. Each one followed the same steps: mockup with real tokens → owner says "Build it" → build → `npx vitest run` / `npm run lint` / `npm run build` / `npx tsc --noEmit` → real-click check on the dev site → docs + memory → staging sync. Next session: keep adding changes the same way. When the owner pushes, move these rows from "Next push" to "Pushed" and keep the 2026-12-27 check-ups.
- **Last full check (after (20)):** vitest 246 files / 3006 tests passed · lint 0 errors (4 old `<img>` warnings) · build ✅ 638 pages · tsc 0 errors · staging synced, follow-up dry run 0.
- **Dev-server traps seen today:** (1) after stopping the dev server, `.next/dev/types/routes.d.ts` can be left spliced and the build stops on "Failed to type check". Fix: with the server stopped, `rm -rf next-app/.next/dev/types`, then build again. (2) After a `globals.css` edit the dev server served the OLD stylesheet until `.next/dev` was cleared (server stopped; name the full path in the `rm`, or the safety check refuses it).
- **Google key DONE (12-20):** `GOOGLE_PLACES_API_KEY` created under the shop account (project `naples-estate-jewelry-website`, Places API (New) only) and added to Netlify by the owner; live after the push. Free trial ends ~2027-03-20 → "Activate full account" (TASKS 📅 2027-03-15). Not in `.env.local`, so the dev site still shows plain boxes.
- **Submitted to Apple (22), no push needed:** Branded Mail for naplesestatejewelry.com + octopus-only brand logo + new storefront cover photo, all **In Review** (check-up 📅 2026-12-29). Gmail photo now the same gold octopus.
- **Done in Google Workspace (21), no push needed:** site emails' sender `noreply@` is now an alias of info@, and info@'s photo is the octopus → Gmail should show the octopus in ~1–3 days (check-up 📅 2026-12-23 in TASKS).
- **Staged, not pushed (20):** 🏠 the same suggestions on every other address form — Make an Offer, My Account, Pay invoice, admin manual order / ✎ Edit order / Instant Sale, buy-receipt seller Street (`CHANGELOG.md` 2026-12-20 (20)).
- **Staged, not pushed:** 🏠 checkout Street Address (shipping + card billing) suggests real U.S. addresses while typing; a pick fills City / State / ZIP (`CHANGELOG.md` 2026-12-20 (19), `TASKS.md` block (19)). Privacy page updated.
- **Also staged, same push:** 🎨 cart buttons: green Add, solid gold "in the cart" with dark words — shop cards now match the product page (`CHANGELOG.md` 2026-12-20 (18), `TASKS.md` block (18)). No SQL, no env vars.
- **Also staged, same push:** 🛒 Add to Cart celebration (option A + C): the button's cart backflips, then the header cart flips and the number pops as it lands (`CHANGELOG.md` 2026-12-20 (17), `TASKS.md` block (17)). No SQL, no env vars.
- **Also staged, same push:** ❤️ wishlist heart turns red and pops on save (shop cards + product Save button) (`CHANGELOG.md` 2026-12-20 (16)). No SQL, no env vars.
- **Also staged, same push:** 🖼️ the product photo thumbnail strip settles on whole thumbnails after a trackpad swipe / finger drag — the cause of the "cut-off right border" (`CHANGELOG.md` 2026-12-20 (15), `TASKS.md` block (15)). No SQL, no env vars.
- **Also staged, same push:** ✨ "pulse to confirm" — gold / outlined / dark buttons (plus Call Now, homepage Buy/Sell/Visit Us, Join the List, the phone call bar) spring back and send out a soft gold ring when clicked; reduce motion = glow only (`CHANGELOG.md` 2026-12-20 (14), `TASKS.md` block (14)). No SQL, no env vars.
- **Also staged, same push:** 👀 product pages get a "Recently Viewed" row above You Might Also Like (only once the shopper has viewed other pieces; still-for-sale only; kept only in their browser), and both bottom rows show centred chips and a bigger centred price (`CHANGELOG.md` 2026-12-20 (13), `TASKS.md` block (13)). No SQL, no env vars.
- **Also staged, same push:** 🪄 header menus grow out of the button you used — computer Sell/About from the word, phone menu from the menu button, Sell/About unfold from their row; "reduce motion" = instant (`CHANGELOG.md` 2026-12-20 (12), `TASKS.md` block (12)). No SQL, no env vars.
- **Also staged, same push:** 🛒 the cart drawer has a Shipping drop-down (Insured $29 / Express $55 / Pickup Free for a $517 cart), tax on items + shipping, an "outside Florida" total, and the pick is already chosen at checkout (`CHANGELOG.md` 2026-12-20 (11), `TASKS.md` block (11)). No SQL, no env vars.
- **Also staged, same push:** 🔓 a buy receipt opened from the Log shows the full form (every box, height/weight/hair/eyes too), locked; Edit unlocks; "Printed copy" shows the paper (`CHANGELOG.md` 2026-12-20 (10), `TASKS.md` block (10)). No SQL, no env vars.
- **Live:** the shop keeps your place after Back, "Back to Shop" or a refresh (`CHANGELOG.md` 2026-12-20 (8), (9)), checked on the owner's iPhone.
- **Pushed 2026-12-20:** trade-in tax box ((3)), rolling self-updating prices ((5)), silver guard ((6)), last known metal price ((7)). (5) and (7) were checked live.
- **Waiting on the owner:** the accountant's answer on gold sent to melt, before the box is used (`TASKS.md` 2026-12-20 (3)).
- **Next dated check-ups:** Dec 22 (first payment-review order), Dec 26 (Buy Receipts printing and phone; text-a-photo band). Full list at the top of `TASKS.md`.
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
