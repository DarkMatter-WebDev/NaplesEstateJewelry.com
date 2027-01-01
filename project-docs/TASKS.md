# Tasks

> Open work only. Trimmed 2026-12-20: the full old file is
> [`archive/TASKS-to-2026-12-20.md`](archive/TASKS-to-2026-12-20.md). History is in `CHANGELOG.md`.
> Remove a block when it is done; do not let finished blocks pile up here.

## 📅 Closures & special hours (2026-12-31 (17), `features/store-closures.md`)

- ✅ SQL run, pushed and checked live 12-31: the New Year's Day notice shows in English and Spanish.
- ✅ (18) "Closed" in the hours list pushed 12-31. ✅ (19), (20), (21) pushed 12-31. 📅 2027-01-01: look at the gold stripe on the live homepage.
- 🔴 ◻ **(22) easy price slider, page stays still, (23) year slider, and (24) computer filters as single lines: Owner: push** (no SQL).
  - 📅 By 2027-01-07: does the owner still want version A (year bar on top), or B (year inside the list)? 📅 After the push, by 2027-01-07: on a real iPhone, drag and tap the price line from far down the list, and the year line in Filters.
- ◻ Owner: Google Business Profile → Edit profile → Hours → Special hours: January 1, 2027, closed.
- ◻ Owner, January 2: change the homepage banner back by hand ("Closed New Year's Day" does not end by itself).
- 📅 2027-01-02: is the New Year's notice gone from the homepage and footer by itself (the hourly check works)?
- 📅 2027-01-14: first entry the owner made: right words, in Spanish too? Any appointment or pickup asked for on a closed day?

## 🛍️ Shop list view (2026-12-31 (15))

- ✅ (15) pushed 12-31. ✅ (16) pinned filter buttons pushed 12-31. ◻ On the iPhone: list view, swipe a photo, tap Add to Cart, scroll far down (the buttons stay on top), open Filters from there, try Sort, Price, Metal and Type, and once with Larger Text on. 📅 2027-01-14: is the list view easy to use, and does the shipping line put anyone off?

## 📊 Reports (started 2026-12-31, `features/reports.md`)

- ✅ `supabase/reports-2026-12.sql` run 12-31.
- 🔴 12-31 (14): Business box on the buy receipt (`features/buy-receipts.md`). ✅ SQL run and pushed 12-31. ◻ Owner: ask the attorney or the sheriff's office which businesses need no ID, and to check the business statement. 📅 2027-01-14: first business receipt: right on paper, in the Log and in Previous customer? Exempt kind absent from "Not in FinderPawn yet"?
- 🔴 12-31 (12): order specs and details, Trade-in reopen fixed. ✅ Pushed 12-31. 📅 2027-01-07: first ✎ Edit order saved on a Trade-in sale: both records right? ✅ (13) Listed-piece photo gap fixed; 📅 2027-01-07: first real photo added that way shows on the order and receipt?
- 🔴 12-31 (11): notifications you can clear. ✅ SQL run 12-31. ✅ Pushed 12-31. ◻ Then clear the one on NEJ-20261020-DDPR9. 📅 2027-01-07: is it still cleared? 📅 2027-01-20: does the first order marked paid by hand since then have a paid date (no new "No paid date is saved")?
- 🔴 12-31 (10): tracking email sent when a label is bought. ◻ **Owner: send the missing one on NEJ-20261229-BPSYL** (Edit Shipping Details → confirm → Send Update Email). ✅ Pushed 12-31. 📅 2027-01-07: first label after the push: green "Tracking email sent" line, and the email in Email History.
- 🔴 12-31 (9): "NEJ" on the label's return address. ✅ Pushed 12-31. ◻ After it: get USPS and UPS rates on a paid order (nothing bought) to see both carriers take the name. 📅 2027-01-07: look at the first printed label.
- 🔴 12-31 (8): "Tax only the difference" switch on the Trade-in sale. ✅ Pushed 12-31. ◻ Owner: ask the accountant before using it (block 2026-12-20 (3)). 📅 2027-01-14: first trade with the switch on: tax line on both papers, order page, one ✎ Edit order.
- ✅ LIVE 12-31 (7): past date on a buy receipt (`features/buy-receipts.md`). ◻ Owner: type in one old receipt; check its date in the Log and on the printed copy. 📅 2027-01-20: do the old receipts sit in the right months in Reports → Buying?
- ✅ LIVE 12-31 (6): Paid by, check number and split payments in Refinery and dealers. ◻ Owner: Edit one sale and choose how it was paid (50 have none). 📅 2027-01-20: does every sale since then show how it was paid?
- ✅ 12-31 (5): company dropdown, LIVE, checked by the owner; real sales added.
- ✅ `supabase/reports-year-end-2026-12.sql` run 12-31, stock list saved. Pushed and checked live 12-31. ◻ Not tried yet: a refinery sheet, a piece cost, year-end numbers, Mark as filed.
- ◻ Owner, Reports → Stock and profit: type what each piece cost (74 have none). Then Year-end → Type the rest here: stock on Jan 1 and Dec 31.
- ◻ Owner, Reports → Refinery and dealers: add this year's melts and dealer sales, October to December first.
- ◻ After the push, first real saves, never tried live: one cost, the year-end numbers, one refinery sale with its sheet (then open the sheet), Mark as filed.
- ◻ **By 2027-01-19, 5 PM: pay and file October to December 2026** (late after 01-20). First look at the page's Notifications and add sales made outside the site. Then try "Mark as filed" for real: never tried live.
- ◻ Owner: fill the yellow "What I paid" column in the year-end stock list (kept outside this folder: `Documents/NEJ Year-End 2026`). It lists website pieces only; add the rest.
- ✅ Year-end, Sales, Buying, Stock and profit built 12-31 (2).
- ◻ Owner: a resale certificate from each refinery and dealer (theirs, not ours), good on the sale date; ask for the 2027 ones in January.
- ◻ Ask the accountant: county tax on Florida deliveries; out-of-state sales in the Exempt column.
- 📅 2028-01-02: did the Dec 31, 2027 stock list save itself?
- 📅 2027-01-21: is the return marked filed, and does the amount match what was sent? Did the first hand-marked refund get a date (`order_refunds`)? Did Florida write about monthly returns?

## 💡 Next ideas (owner) — not started; do these in a later session, mockup first

Owner asked 2026-12-20 (after the (10)–(20) push) to note these for a later session. Same steps as always: mockup with real tokens → owner says yes → build → checks → real click → docs → staging.

1. ~~🔀 Filter reflow on the shop gallery~~ → built 2026-12-21 (4) (option C, 1.0 s glide), LIVE 12-21.
2. ~~✨ Pulse visible on the homepage Buy / Sell buttons~~ → built 2026-12-21 (5) (P1: starts on the press, nothing waits), LIVE 12-21. Old note: **✨ Pulse visible on the homepage Buy / Sell buttons.** Visit Us and Join the List show the pulse-to-confirm because they stay on the page; Buy and Sell go to the next page at once, so the pulse is never seen. Idea: hold the page change ~200 ms so the spring + ring shows, then go. Decide in the mockup whether the short wait is worth it; if not, leave Buy/Sell going straight to the next page (owner is fine either way). Never delay Call buttons. Pulse code: one shared listener (memory "Pulse to confirm").

**Site sweep list (owner 2026-12-25: "Let's start working through all those- how you recommend").** One batch at a time: mockup → yes → build → checks → docs → staging.

1. **Batch 1 — ✅ built, LIVE 12-25 (7). Owner 12-25: finish the whole list first, then run the SQL and push once:** In-store sale "Pick up where you left off?" (kept in the browser only, 24 h, no photos, never ID pictures) · swipe in the full-screen photo viewer (reuse `lib/photo-swipe.ts`) · grey "Off eBay" tag for pieces kept off eBay on purpose (⛔ never when the listing is still live).
2. **✅ built, LIVE 12-25 (8), 0.7 s; the owner's iPhone check comes after the push:** card photo grows into the product page (React `ViewTransition`; owner iPhone check needed).
3. **✅ built, LIVE 12-25 (9):** "Tell me when one like this comes in" on sold pieces. SQL run. After the push + SQL: sign up once from a sold piece with your own email, see it on Subscribers → Waiting for a piece, then Remove it.
4. **✅ built, LIVE 12-25 (10):** "Today" button on admin Products, closed at first with a red number flag; no SQL. ⛔ never starts open, no dollars for Bought. After the push: look at it once on the iPhone.
5. **✅ built, LIVE 12-25 (11): the list is finished.** Share link, rolling counts, "lower since you saved it", no-match page, profit in the admin-only box, Mark replied.

**✅ 2026-12-27 (8), LIVE, SQL run:** 🏠 billing address on every order (`features/billing-address.md`). ◻ After the next real card order: its page shows Billing address and AVS / CVV; same after the next accepted offer. 📅 2027-01-10: does every order since the push have a billing address or a reason, are payment review scores sensible, did pickup card orders drop?

**✅ 2026-12-30 (5), LIVE, owner looked at the live site 12-31, no real email seen yet, no SQL:** new automatic reply to the inquiry forms. ◻ Send one free evaluation request with your own email; check the wording, the hours, and that Reply goes to info@. 📅 2027-01-13: do customers reply or stop in more, and does any greeting look wrong?

**✅ 2026-12-30 (7), LIVE, checked by the owner 12-31, no SQL:** homepage banner size A. 📅 2027-01-13: still easy to read, and visits to /free-evaluation no lower than the two weeks before?

**✅ 2026-12-30 (6), LIVE, owner looked at the live site 12-31, no real email seen yet, no SQL:** kinder wording in the offer, order, receipt, invoice and tax certificate emails. ◻ Look at the next real receipt and order update (greeting, ending). 📅 2027-01-13: any greeting that looks wrong, any customer confused?

**✅ 2026-12-30, LIVE in Supabase:** new sign-up and password reset emails. ◻ Owner: use Forgot password once with your own email; check the wording and that the button opens the page to choose a new password. 📅 2027-01-13: did new accounts get confirmed as usual?

**◻ Owner's call, GitHub account name:** it still has the old business name. Renaming it changes the repo address; Netlify and the local repo folder need checking after.

**✅ 2026-12-30 (4), LIVE, checked by the owner, no SQL:** Zelle number. 📅 2027-01-13: did any Zelle payment go to the old number?

**✅ 2026-12-30 (3), LIVE, no SQL:** Send payment link. ◻ Owner: open NEJ-20261229-BPSYL and send the link (first real one). Check it arrives, opens and shows $188.00. ◻ Try Text the link once on the iPhone. ◻ When it is paid: Payment review shows it, Approve works, the box is gone. 📅 2027-01-13: how many links were sent and how many were paid?

**✅ 2026-12-30 (2), LIVE, checked, no SQL:** real internet address on orders and forms. 📅 2027-01-13: do new orders show a home or phone company address, and did any customer report "too many tries"?

**✅ 2026-12-30 (1), LIVE, no SQL:** new menu lettering (list 5, button C, icon G). ◻ Owner: open the menu on the iPhone and a tablet, with Sell open. 📅 2027-01-13: still easy to read, and calls from the menu no lower than the two weeks before?

**✅ 2026-12-29 (3), LIVE, no SQL:** card and magnet tiles in normal letters. ◻ Owner: scan the card and magnet codes with the iPhone and look at the tiles. 📅 2027-01-12: check together with (1).

**✅ 2026-12-29 (2), LIVE, no SQL:** Category buttons in normal letters. ◻ Owner: open Filters on the iPhone and look at them. 📅 2027-01-12: check together with (1).

**✅ 2026-12-29 (1), LIVE, no SQL:** buttons in normal letters (P3 phones, C3 computers). ◻ Owner: look at the homepage, shop and an item on the iPhone. 📅 2027-01-12: still happy with the size, any customer finding buttons hard to read, and calls no lower than before?

**✅ 2026-12-28 (5), LIVE, checked 2026-12-29, no SQL:** item page title 28px on computers. 📅 2027-01-11: still the right size?

**✅ 2026-12-28 (4), LIVE, checked 2026-12-29, no SQL:** Share box on item pages (computers). ◻ Owner, on a computer: Share → scan the code with the iPhone, and try Facebook while signed in. ◻ On the iPhone: Share still opens the phone's own menu. 📅 2027-01-11: any complaint or odd link?

**✅ 2026-12-28 (3), LIVE, SQL run, checked:** shop card chip + short title. ◻ Owner: change one Short title in Edit item, Save, and see it on the phone. ◻ Look at the cards on the iPhone. 📅 2027-01-11: did fewer phone shoppers add to cart from the shop page now that the round button is gone?

**✅ 2026-12-28 (2), LIVE, checked, no SQL:** "Disputed & refunded" and out of Total sales. 📅 2027-01-11: once PayPal closes the case, does it still read that way?

**✅ 2026-12-28 (1), LIVE, SQL run, checked:** 🚨 dispute box and alert when PayPal decides. ◻ When PayPal closes the case: did the text and email arrive? ✅ Owner 2026-12-28: no appeal, the order had no seller protection (don't re-raise). ✅ Fee checked in PayPal 2026-12-28: the $240.13 is the original sale fee, not charged again. 📅 2027-01-11: has PayPal closed it, and does the box say so?

**✅ 2026-12-27 (9), LIVE, SQL run:** 🚨 PayPal dispute alert, order box and locks (`features/paypal-disputes.md`). ◻ At PayPal's next question or when the open case closes: did the text and email arrive, and is the result right? 📅 2027-01-10: any dispute missed, any refund wrongly refused?

**✅ LIVE 2026-12-27 (10), pushed:** 🕐 UPS scan times. ◻ After the push, open a delivered UPS order: the time matches ups.com. ◻ Next UPS package: the delivered email shows the right time. 📅 2027-01-10: any wrong scan time, and has a FedEx scan come in to check?

**🚚 Owner, lost UPS package (seen 2026-12-27):** order NEJ-20261214-HARFS. The last UPS scan (12-21) says it is lost and an investigation has begun. ◻ Check the UPS claim. ◻ Contact the customer.

**✅ LIVE 2026-12-27 (20), pushed, no SQL:** new offer card on /estate-jewelry (version E). ◻ After the push: one look on the owner's iPhone.

**✅ LIVE 2026-12-27 (18), pushed, no SQL:** links that wrapped are on one line. ✅ Owner answered: both /bullion links stay on two lines (don't re-raise); city titles + Spanish footer done in (19). ◻ After the push: a look at the shop sidebar and a few buttons on the iPhone.

**✅ LIVE 2026-12-27 (17), pushed, no SQL:** /gold-services testing card with the dark band (version B). ◻ Look at it on the iPhone together with (16).

**✅ LIVE 2026-12-27 (16), pushed, no SQL:** gold and silver chart link on one line; smaller testing card on /gold-services. ◻ After the push: one look on the owner's iPhone.

**✅ LIVE 2026-12-27 (15), pushed, no SQL:** 📦 customer Orders page. ◻ After the push (owner, not signed in, with an email that has no account): item in cart → Checkout → Create Account → open the email link on the same device → it should land on checkout, signed in, cart kept. If it lands on the homepage: Supabase → Authentication → URL Configuration → Redirect URLs must have `https://naplesestatejewelry.com/**`. ◻ 🔴 NEJ-20261214-HARFS: UPS says lost, under investigation (scan 12-21): owner to check the claim and the customer.

**✅ LIVE 2026-12-27 (14), pushed, no SQL:** gray shadow on the right edge removed. ◻ After the push: a look on the iPhone.

**✅ LIVE 2026-12-27 (13), pushed, no SQL:** 🗺️ map loads earlier + tax-exempt link on one line. ◻ After the push, on the iPhone: scroll the homepage to the map at normal speed.

**✅ LIVE 2026-12-27 (12), pushed with (10) and (11), no SQL:** 📞 call / text / email box on computers + three small fixes. ◻ After the push, on the laptop: click Call Now, scan the code with the iPhone. On the iPhone: Call Now still dials. 📅 2027-01-10: calls and messages against the two weeks before.

**✅ LIVE 2026-12-27 (11), pushed, SQL run:** 🏦 "Bank verified" box, bank check on card offers, device, real carrier. ◻ After the push: a shipped order that went by UPS says "Shipped by UPS". ◻ Next real card order and card offer: the box and the device show. 📅 2027-01-10: how many yes / no, and did any card offer fail at the bank step?

**🛡️ Chargeback 2026-12-27 (7):** ⛔ Order NEJ-20261211-F24TE is evidence: never edit, refund, cancel, delete, restock or re-send its emails. ◻ Owner: UPS signature record, keep the buyer's original thank-you email, back up the evidence folder.

**✅ 2026-12-27 (3), LIVE:** "Gold market closed" note with Larger Text. ◻ Look at an item page with Larger Text on while the market is closed (Fri 5 PM to Sun 6 PM, or 5 to 6 PM). 📅 Check-up 2027-01-10.

**✅ 2026-12-27 (2), LIVE:** phone Larger Text across the site + new specs layout (`features/PHONE_LARGER_TEXT.md`). ◻ Owner: on the iPhone turn on Settings → Accessibility → Display & Text Size → Larger Text and look at the homepage, shop, an item, the truck page and checkout. ◻ 📅 2027-01-10: ask whether any customer mentioned it; check calls and orders did not drop.

**✅ 2026-12-27, LIVE:** larger customer text, Version 4 (`features/LARGER_TEXT_VERSIONS.md`). ◻ Owner: look at the homepage, magnet and card pages, shop and a piece on the iPhone. ◻ Owner, optional: shorter Spanish banner wording ("Especial de fiestas · Evaluación gratuita hoy") so it shows larger. ◻ **Check-up 2027-01-10:** did customers still mention small text? Calls and form leads in Insights/Ads against the two weeks before.

**2026-12-26 (8), pushed 12-27 (admin boxes not yet tried live):** 🎞️ homepage slideshows 2 and 3 on/off. ✅ SQL run by the owner 2026-12-27. ✅ Pushed 2026-12-27. ◻ Owner: Admin → Settings → Store Carousel Hero, untick one, Save All Slideshows, look at the homepage on the computer and the iPhone, tick it back. 📅 2027-01-09: are the boxes used, does the homepage feel right?

**✅ 2026-12-26 (7), live, checked at phone and computer size:** 📌 filter taps keep your place. ◻ On the iPhone, open the shop and its filters BEFORE a deploy; after the deploy tap Sold → a short reload, then the same spot with the filters open (only a tab opened after the 12-26 (7) push shows this). 📅 2027-01-09: any jump left?

**✅ 2026-12-26 (4) + (5) + (6), live, checked on a computer:** iPhone checks left: ◻ 🔎 On the iPhone, search "neckless" → necklaces and the gold line; Clear filters empties the box. 📅 2027-01-09: any wrong guess seen in the shop search?
 🎯 shop filters land on the results. ◻ After the push, on the iPhone: open Filters, pick two, Save and Apply → the results start is on screen. On the computer: scroll far down, pick a filter → first row on screen. ◻ Same iPhone check: the gold Clear filters button beside Filters clears everything, then goes grey. 📅 2027-01-09: any odd landing left?

**✅ 2026-12-26 (2), pushed + deployed:** 🌙 in the regular closed hours the clock alone decides. Live said closed 63 of 63. ◻ Still to see live, before Sunday 6 PM ET: gold or silver moves (`spot_last_known.changed_at` under 2 minutes old) and `/api/metal-prices` still says `closed: true`. ◻ 📅 Next weekday holiday, 2027-01-01 (Friday): does the wobble flip it to "open"? Then ask the owner.

**✅ 2026-12-26 (1), LIVE and checked:** shop tap note fix. **✅ 2026-12-25 (20), LIVE, SQL run:** 🌙 market-closed notes. ◻ 📅 Sunday 2026-12-27 after 6 PM ET: the countdown is back. ◻ 📅 Monday 2026-12-28, market open: watch the feed about 20 minutes; if gold and silver ever both stand still near 10 minutes, raise `FROZEN_MS`.

**✅ 2026-12-25 (19), LIVE:** ⚡ `expireTime` two years; 30 of 30 unopened pieces came saved, about 0.3 s. ◻ (17) still owed: the owner saves any item, then `/shop` must be new. Speed, filters, Spanish, `/en/shop` redirect were checked live 2026-12-25.

**✅ 2026-12-25 (17), LIVE:** ⚡ Netlify keeps a copy of each shop gallery view. ◻ Right after the push, live: second open of `/shop` is a hit in `Cache-Status`; Gold, Silver, Rings, page 2, list view and Spanish each show their own pieces; `/en/shop` still redirects; after the owner saves any item, the next `/shop` is new (the `shop-catalog` tag works). 

**✅ 2026-12-25 (18), LIVE:** ⚡ `preloadEntriesOnStart: false`. ◻ After the push and a quiet spell, repeat the burst: 12 requests at once to `/api/checkout/quote` (GET, 405); before = 5.9 to 6.9 s on 10 of 12.

**◻ Server locations and plans, looked up 2026-12-25, owner decides.** Supabase = us-west-2 (Oregon), compute Nano, 78% memory; the Supabase page prices Micro the same as Nano ($0.01344/hour). Netlify functions = N. Virginia (`iad`, seen in the dashboard), so every database read crosses the country; region can only be changed on Pro ($20/month, 3,000 credits; now Personal, $9, 1,000). Nothing on Netlify keeps a Next.js server awake: "Netlify Server" does not take Next.js and also stops after 5 idle minutes. ◻ A page whose piece does not exist took 11 s here while the price service could not be reached from this PC (10 s connect timeout): look at a shorter limit.

**✅ 2026-12-25 (16), LIVE:** ⚡ item pages, Contact and Free Evaluation load ready-made. ◻ After the push: time first opens live (before: 1.2 to 2.3 s) and check `Cache-Status` shows a hit. ◻ At the next real sale: the item page says Sold on the very next open, in English. ◻ 2026-12-27: `offers sweep` answer after 10:00 UTC carries `pagesRefreshed`. ◻ The shop list: see (17). 📅 Netlify credits: 916 left on 2026-12-25 for the period to 2027-01-17 at about 64 a day; auto recharge off = all sites pause at 0. Look again 2027-01-02.

**✅ 2026-12-25 (15), LIVE:** 👆 the zoom everywhere a piece opens. ◻ After the push, on the iPhone: tap a piece in the homepage slideshow, the cart, Saved, You Might Also Like and the list view. 📅 Look again 2026-12-28 with (13).

**✅ 2026-12-25 (14), LIVE:** ⚡ item pages ask for everything at once. ◻ After the push, time a few live item pages (before: 0.66 to 1.1 s). ◻ Offered, waiting on the owner: instant placeholders in the admin menu.

**✅ 2026-12-25 (13), LIVE:** a tapped shop card zooms at once. ◻ After the push, on the iPhone: tap several pieces; the photo moves right away, and the name and photo stay still when the page fills in. Also tap one, then Home straight away. 📅 Look again 2026-12-28 with the filter-reflow check-up.

**✅ All LIVE 12-25, three SQL files run, checked on production.** Left for the owner on the iPhone: photo swipe (7), photo growing into the page (8), Tell me when with your own email (9), Today (10), Share and Mark replied (11).

## 📅 Coming up

| When | What | Where |
|------|------|-------|
| 📅 2027-01-25 | ✨ Small touches: is Mark replied used? Is My cost being typed, so profit shows? Any "lower since you saved it" seen? | `CHANGELOG.md` 2026-12-25 (11) |
| 📅 2027-01-25 | 📌 "Today" button: is it used, are its numbers right against Orders, anything missing or never needed? | `CHANGELOG.md` 2026-12-25 (10) |
| 📅 2027-01-25 | 🔔 "Tell me when" on sold pieces: how many asked, how many were emailed, any sale from it? Nobody asking → rethink the button | `CHANGELOG.md` 2026-12-25 (9) |
| ✅ Pushed 12-20 (live) | 🔓 Buy receipt opens as the full form, locked (no SQL) | block 2026-12-20 (10) |
| ✅ Pushed 12-20 (live) | 🛒 Cart drawer Shipping drop-down + tax on shipping (no SQL) | block 2026-12-20 (11) |
| ✅ Pushed 12-20 (live) | 🪄 Header menus grow out of their button (no SQL) | block 2026-12-20 (12) |
| ✅ Pushed 12-20 (live) | 👀 Recently Viewed row + bigger centred price on product pages (no SQL) | block 2026-12-20 (13) |
| ✅ Pushed 12-20 (live) | ✨ Pulse to confirm on button clicks (no SQL) | block 2026-12-20 (14) |
| ✅ Pushed 12-20 (live) | 🖼️ Thumbnail strip settles on whole thumbnails after a hand-scroll (no SQL) | block 2026-12-20 (15) |
| ✅ Pushed 12-20 (live) | ❤️ Wishlist heart pop + red saved heart (no SQL) | block 2026-12-20 (16) |
| ✅ Pushed 12-21 (live, checked) | ❤️ Header heart red + pop on a save (no SQL) | block 2026-12-21 (2) |
| ✅ Pushed 12-21 (live, checked) | 🎨 Soft cart buttons S2: outline + light fill (no SQL) | block 2026-12-21 (3) |
| ✅ Pushed 12-21 (live, checked) | 🔀 Shop filter reflow: cards glide 1.0 s (no SQL) | block 2026-12-21 (4) |
| ✅ Pushed 12-21 (live, checked) | ✨ Homepage Buy / Sell pulse starts on the press (no SQL) | block 2026-12-21 (5) |
| ✅ Pushed 12-21 (live) | 🔀 Filter glide fix: a lone card keeps its size (no SQL) | block 2026-12-21 (7) |
| ✅ Pushed 12-21 (live) | 🔒 Item editor: Internal notes + My cost box, admin only (no SQL) | block 2026-12-21 (8) |
| ✅ Pushed 12-21 (live) | 📌 Product page sticky action bar, version A (no SQL) | block 2026-12-21 (9) |
| ✅ Pushed 12-21 (live) | 📌 Sticky bar motion P6: fades in from the top, sinks gently away (no SQL) | block 2026-12-21 (9) (motion = CHANGELOG 2026-12-21 (10)) |
| ✅ Pushed 12-23 (live, checked) | 📱 Far-right thumbnail no longer cut off: real cause fixed, strip a little wider (no SQL) | block 2026-12-21 (12) step 3 |
| ✅ Pushed 12-23 (live, checked) | 🧾 Buy Receipts Log: Total spent + period filters (no SQL) | block 2026-12-22 (4) |
| ✅ Pushed 12-23 (live, checked) | 📦 Orders: period filters + Total sales (no SQL) | block 2026-12-23 (1) |
| ✅ Pushed 12-23 (live, checked) | 📦 Orders: one row per order, opens on a click (no SQL) | block 2026-12-23 (3) |
| 📅 Now (owner's iPhone) | 🖼️📱 Photo fade + far-right thumbnail border on #54 | block 2026-12-21 (12) steps 2–3 |
| ✅ Pushed 12-20 (live) | 🛒 Add to Cart backflip + header cart flip + badge pop (no SQL) | block 2026-12-20 (17) |
| ✅ Live 12-21 (production returns real suggestions) | 🏠 Key CREATED 12-20 (shop account info@naplesestatejewelry.com → project `naples-estate-jewelry-website`, key "Website address suggestions (server)", Places API (New) only; the stray onboarding project "My First Project" with its unrestricted key was shut down 12-20, auto-deleted ~2027-01-19). Owner added it to Netlify 12-20 ✅ — takes effect on the next push; after the push type an address at checkout to confirm real suggestions | block 2026-12-20 (19) |
| ✅ Pushed 12-21 (live, checked) | ⏱️ Live-price countdown: /spot-prices 30 s in step with the feed, product pages 1 min, bars fill (no SQL) | block 2026-12-21 (1) |
| 📅 2027-01-06 | 🔎 Search Console → Pages: is `/es/estate-services` out of "Duplicate, Google chose different canonical", and are #158 and #160 indexed? (All submitted 12-23; #142 / #150 / #159 already on Google.) ⛔ Never "Validate fix" on Page with redirect | CHANGELOG 2026-12-23 (4) |
| 📅 2026-12-28 | ⏱️ Countdown live look on iPhone + laptop; gold-api.com still answering, Netlify function usage normal | block 2026-12-21 (1) |
| 📅 2026-12-29 | 🍎 Apple Branded Mail (22): Apple Business → Brands → **Branded Mail** status should read Approved/Active (was In Review 12-20); brand logo + cover photo approved (Brand Profiles). Then send a site email to an **iPhone (English) Apple Mail** inbox and look for the octopus. Also look at the Apple Maps place card: octopus logo + cover photo showing the whole storefront. Rejected → read Apple's email (CHANGELOG 2026-12-20 (22)) | (22) |
| 📅 2026-12-23 | 🐙 Gmail sender picture (21): send any site email (e.g. a test order receipt or an Instant Sale receipt) to a **personal Gmail** address and look at the sender icon — octopus = done; still initials after 3 days → consider BIMI (CHANGELOG 2026-12-20 (21)) | (21) |
| 📅 2027-03-15 | Google Cloud free trial (started 2026-12-20, 90 days) ends ~2027-03-20 → click **Activate full account** in console.cloud.google.com (shop account) or address suggestions quietly switch off (checkout still works) | (19) |
| ✅ Pushed 12-20 (live) | 🏠 Address suggestions on every address form — offer, My Account, Pay invoice, admin orders / Edit order / Instant Sale, buy receipt (no SQL) | CHANGELOG 2026-12-20 (20) |
| ✅ Pushed 12-20 (live) | 🏠 Address suggestions at checkout (no SQL; key in Netlify ✅) | block 2026-12-20 (19) |
| ✅ Pushed 12-20 (live) | 🎨 Cart buttons: green Add, gold "in the cart" — cards, product page, list view, round button (no SQL) | block 2026-12-20 (18) |
| Before using that box (owner) | Accountant: does gold sent to melt count as a trade-in? | block 2026-12-20 (3) |
| Due 2026-12-20 | First real receipt with Apt / work phone / marks; first reopened sale with ✎ Edit order; first discounted sale | blocks 12-13 (32), 12-11 (7), 12-11 (6) |
| 2026-12-22 | First real online order under payment review | block 12-17 (1) |
| 2026-12-26 | Buy Receipts: "Print here" from the Log, Log on a real phone; "Text it anytime" band + Google Ads "Text tap" | blocks 12-19 (5), 12-12 (1) |
| 2026-12-27 | Rolling prices: seen rolling on live, and on the owner's phone | block 2026-12-20 (5) |
| 2026-12-27 | Last known prices: are the saved rows fresh? | block 2026-12-20 (7) |
| 2026-12-27 | "Previous customer" picker | block 12-12 (3) |
| 2026-12-27 | Buy receipt opens as the full form, locked: first look on the laptop/iPad | block 2026-12-20 (10) |
| 2026-12-27 | Cart drawer drop-down on the owner's iPhone; any order since with a drawer-picked method | block 2026-12-20 (11) |
| 2026-12-27 | Menus grow from their button: look on the owner's iPhone and laptop | block 2026-12-20 (12) |
| 2026-12-28 | Header heart (laptop, not the desk PC): save a piece from a shop card and from a product page's Save button — the header heart turns red and pops, the gold number pops; removing a piece = no pop; on the iPhone the Saved Items count in the menu is red | block 2026-12-21 (2) |
| 2026-12-27 | Heart pop: on the owner's iPhone, tap a shop-card heart and the product Save button — red + pop, unsave = outline; desk Chrome (reduce motion) = red only | block 2026-12-20 (16) |
| 2026-12-27 | Add to Cart celebration: on the owner's iPhone and laptop, add a piece from a shop card and from a product page — the button's cart backflips, then the header cart flips and the number pops; desk Chrome (reduce motion) = number changes, nothing moves | block 2026-12-20 (17) |
| 2026-12-27 | Address suggestions: once the key is in, type an address at checkout on the owner's iPhone and laptop — list, pick, boxes fill; Google Cloud → Billing still $0? | block 2026-12-20 (19) |
| 2026-12-28 | Soft cart buttons (S2): on the owner's iPhone and laptop, a shop card and a product page — Add = green outline + mint fill, in the cart = gold outline + light gold fill, dark words; easy to tell apart and read in daylight? | block 2026-12-21 (3) |
| 2026-12-28 | Buy / Sell pulse: on the owner's iPhone, tap Buy and Sell on the homepage — the spring + gold ring shows before the next page, and the page opens as fast as before | block 2026-12-21 (5) |
| 2026-12-28 | Filter reflow: on the owner's iPhone and laptop, pick a category, a metal and a sort on /shop (gallery and list view) — cards glide smoothly, nothing flickers or sticks half-faded, the footer does not jump; desk Chrome (reduce motion) = instant | block 2026-12-21 (4) |
| 2026-12-27 | Thumbnail strip: swipe it on the owner's laptop trackpad and iPhone — always comes to rest with every frame whole | block 2026-12-20 (15) |
| 2026-12-27 | Pulse to confirm: tap Add to Cart / Call Now on the owner's iPhone and laptop (desk Chrome shows the glow only); any button where the ring looks cut off | block 2026-12-20 (14) |
| 2026-12-27 | Recently Viewed: on the owner's iPhone after viewing 2–3 pieces; a sold piece has dropped out; prices centred | block 2026-12-20 (13) |
| ~2027-01-01 | Google Business Offer ends Dec 31: renew or let it lapse | archive L843 |
| ~2027-01-02 | Google Ads read; Google reviews still all 5 stars? | block 12-19 (1); archive L750 |
| 2027-01-03 | First real ticked trade | block 2026-12-20 (3) |
| ~2027-01-05 | Google Ads seasonal step-down: ask the owner (budgets were already cut to $102/day on 12-19) | archive L260 |
| 2027-01-10 | eBay 20% markup: earnings against site price | block 12-10 (1) |


## ✅ 2026-12-25 (9) — 🔔 "Tell me when one like this comes in" — LIVE 12-25, checked

Record `CHANGELOG.md` 2026-12-25 (9).

1. ✅ 🔴 **Owner: run `supabase/piece-requests-2026-12.sql`** together with `customer-id-files-2026-12.sql`, before the push. The last result is one row, every value true.
2. ✅ **Owner: push** (goes with the rest of the sweep list).
3. ◻ After both: ask from a sold piece with your own email, see it on Subscribers → "Waiting for a piece". On the next matching piece press Email them, check the email, then its stop link.
4. ◻ 📅 2027-01-25: how many asked, how many were emailed, any sale? Any wrong match in the bar?

## ✅ 2026-12-25 (8) — 💍 Card photo grows into the product page — LIVE 12-25, checked

Record `CHANGELOG.md` 2026-12-25 (8).

1. ✅ **Owner: push** (goes with the rest of the sweep list).
2. ◻ Owner's iPhone after the push: tap a card photo, then Back to Shop. Smooth? Lands on the right card? Then swipe back from the edge: only Safari's own slide should play.
3. ◻ 📅 2027-01-08: still liked at 0.7 s? Any report of a flash or of the shop losing its place?

## ✅ 2026-12-25 (7) — 🧾 Sale pick-up bar · 👆 photo swipe · 🩶 "Off eBay" tag — LIVE 12-25, checked

Record `CHANGELOG.md` 2026-12-25 (7).

1. ✅ **Owner: push** (goes with (1) to (6)).
2. ◻ Owner's iPhone after the push: open a photo full screen, swipe both ways, pinch in and move around the photo, pinch out and swipe again.
3. ◻ 📅 2027-01-08: has the pick-up bar helped, or shown when it should not? Any piece reading "Off eBay" that should be listed?

## ✅ 2026-12-25 (5) — 🪪 ID on file: sale forms, order page, kept on delete — LIVE 12-25, checked

Record `CHANGELOG.md` 2026-12-25 (5).

1. ✅ 🔴 **Owner: run `supabase/customer-id-files-2026-12.sql`** in the Supabase SQL Editor (before or after the push). The last result is one row, every value true.
2. ✅ **Owner: push** (goes with (1) to (4) and (6)).
3. ◻ After both: the next time a receipt is really deleted, leave the box ticked, then search that person on a sale: "ID on file" still shows.
4. ◻ 📅 2027-01-08: any person listed twice in the picker (same name, two phones)? Any wrong ID on an order? Look at the iPhone view of the order page.
5. ◻ After both ((6), erase link): the first time a kept ID really should go, View larger → Erase; it should be gone after a refresh too.

## ✅ 2026-12-25 (4) — 📝 Sale "Note" box wraps and grows — LIVE 12-25, checked

Record `CHANGELOG.md` 2026-12-25 (4).

1. ✅ **Owner: push** (goes with (1), (2) and (3)).
2. ◻ After the push: Instant Sale → In-store, type a long note; the box grows and the whole note shows. Same on Trade-in.

## ✅ 2026-12-25 (3) — 🏷️ Listing assistant: brand and color rules — LIVE 12-25, checked

Record `CHANGELOG.md` 2026-12-25 (3); rule `DECISIONS.md` "Brand = who made it". The nine record corrections are already live.

1. ✅ **Owner: push** (goes with (1) and (2)).
2. ◻ After the push: the next Taxco, Native American or two-tone piece listed with the assistant has the right Brand and Metal Color.
3. ◻ 📅 2027-01-08: read the Brand list in the shop filter; no places or materials in it.

## ✅ 2026-12-25 (2) — 🔎 Shop search by whole words + records to correct — LIVE 12-25, checked

Record `CHANGELOG.md` 2026-12-25 (2); rule `DECISIONS.md` "Shop search".

1. ✅ **Owner: push** (goes with (1)).
2. ✅ checked live 12-25. After the push: /shop, search "rings" shows rings and no earrings; "cartier ring" shows #144.
3. ◻ **Owner decides, item records** (the brands and #12 / #27 were corrected 12-25, see (3)):
   - #157: marked Yellow Gold, description has "white-tone gold" frames.
   - ✅ #157 quantity 0: owner set it to 1 on 12-25; live page and shop show Add to Cart, $8,100.
4. ◻ **Owner decides, choices that miss pieces (results are right, but some pieces cannot be picked):** bracelet Length is exact (7, 7.5, 8), so 6 of 9 for sale match no button (6.5, 7.125, 7.13, 7.25 twice, 7.75); Purity has no 900 or 950 silver (#125, #118).

## ✅ 2026-12-25 (1) — 🔎 Shop filters: gold no longer under Silver — LIVE 12-25, checked

Record `CHANGELOG.md` 2026-12-25 (1); rule `DECISIONS.md` "Shop Metal filter".

1. ✅ **Owner: push.**
2. ✅ checked live 12-25. After the push: naplesestatejewelry.com/shop, Metal = Silver shows no gold pieces (26 for sale on 12-25; was 30).

## 2026-12-23 (3) — 📦 Orders: one row per order — ✅ live 12-23; iPhone / iPad check left; no SQL, no env vars

Record `CHANGELOG.md` 2026-12-23 (3); rule `DECISIONS.md` "Orders: one row per order".

1. ✅ **Owner: push** — done 12-23, checked on production.
2. ◻ 📅 2026-12-30: on the iPhone and iPad, open a row, View Order, go Back: the row is still open at the same place. The next unshipped order shows "To ship".

## 2026-12-23 (1) — 📦 Orders: period filters + Total sales — ✅ live 12-23; iPhone check left; no SQL, no env vars

Record `CHANGELOG.md` 2026-12-23 (1); rule `DECISIONS.md` "Orders: periods and Total sales".

1. ✅ **Owner: push** — done 12-23, checked on production (`CHANGELOG.md` 2026-12-23 (2)).
2. ◻ 📅 2026-12-29: on the iPhone and laptop, Orders → each Show button and Pick a month; the total follows; open an order and go Back, the month is still picked. The first unpaid, held or refunded order shows as "not counted".

## 2026-12-22 (4) — 🧾 Buy Receipts Log: Total spent + period filters — ✅ live 12-23; iPhone check left; no SQL, no env vars

Record `CHANGELOG.md` 2026-12-22 (4); rule `DECISIONS.md` "Buy Receipts Log: Total spent and periods".

1. ✅ **Owner: push** — done 12-23, checked on production (`CHANGELOG.md` 2026-12-23 (2)).
2. ◻ 📅 2026-12-29: on the iPhone and laptop, Log → each Show button and Pick a month; the total follows. The first void receipt or draft shows as "not counted".

## 🟡 2026-12-21 (12) — 🖼️ Product photo: smooth fade between photos + cut-off thumbnail (iPhone) — ✅ pushed + checked live 12-22; iPhone checks left

See `CHANGELOG.md` 2026-12-21 (12).

1. ✅ **Owner: push** — done 12-22, checked on production (`CHANGELOG.md` 2026-12-22 (2)).
2. ◻ 📅 After the push, owner's iPhone: open a piece with many photos (#54) and press the arrow by the thumbnails several times, slowly and fast — the big photo should never flash white or go blank; each new photo fades in over the old one. Also open the full-screen viewer and use its arrows.
3. ◻ ✅ Pushed 12-23, 4 px clear on simulated phones; the iPhone check below is left. **2026-12-22 (3)** (cut-off right thumbnail: the first fix did not help; real cause found — the strip was measured during the page's opening animation). No SQL, no env vars. Then 📅 on the iPhone: open #54 from the shop and DON'T press anything — the far-right frame must show its whole right border; then press the arrows and check again.

## 2026-12-21 (9) — 📌 Product page sticky action bar (version A) — ✅ pushed 12-21 (live) with (10) P6 motion; (11) stay-to-bottom + sooner ✅ live 12-22

Record `CHANGELOG.md` 2026-12-21 (9); rule `DECISIONS.md` "Product page sticky action bar".

1. ✅ **Owner: push** — done 12-21 ((9)+(10)). ✅ **2026-12-21 (11)** (stay to the bottom + sooner) — pushed + checked live 12-22.
2. ◻ 📅 After the push, owner's iPhone: open any piece for sale, scroll down past the buttons — the bar fades in from the top and glides down to sit above the home bar (not under it) (P6 motion, 2026-12-21 (10)); scroll back up — it sinks gently away; Add to Cart works from it, it starts falling as Add to Cart is half under the header (11), it stays all the way to the bottom with the footer's last line clear above it (11); scroll with Safari's toolbar showing and hidden.

## 2026-12-21 (8) — 🔒 Item editor: "Internal notes — admin only" box (notes + My cost) — ✅ pushed 12-21 (live); no SQL, no env vars

Record `CHANGELOG.md` 2026-12-21 (8); rule `DECISIONS.md` "Internal notes + My cost (admin only)".

1. ✅ **Owner: push** — done 12-21.
2. ◻ First real use (owner): tick the box on an item with a set cost, type a note + My cost, Save, reopen — both still there; if that item gets an offer, the Offers page shows "Your cost" and "over / under your cost".
3. ◻ Optional look: the item's public page and the shop show nothing new (they cannot — the columns are not readable by shoppers).

## 2026-12-21 (7) — 🔀 Filter glide fix: a lone card keeps its size (Fix A) — ✅ pushed 12-21 (live); no SQL, no env vars

Record `CHANGELOG.md` 2026-12-21 (7); rule `DECISIONS.md` "Shop filter reflow" (align-content line).

1. ✅ **Owner: push** — done 12-21.
2. ◻ After the push: /shop → All items → Art Deco on the laptop: the one card keeps its normal size while it glides (folds into the 📅 12-28 filter-reflow check-up).

## ✅ 2026-12-21 (5) — ✨ Homepage Buy / Sell pulse starts on the press (P1) — LIVE (pushed 12-21, checked on production: CHANGELOG 2026-12-21 (6)); only the 📅 check-up left

Record `CHANGELOG.md` 2026-12-21 (5); rule `DECISIONS.md` "Pulse to confirm" (Buy / Sell line).

1. ✅ **Owner: push** — done 12-21. No SQL, no env vars. Goes up together with 2026-12-21 (1)–(4).
2. ◻ 📅 2026-12-28 check-up (table above): a real tap on the iPhone.

## ✅ 2026-12-21 (4) — 🔀 Shop filter reflow (option C: 1.0 s glide) — LIVE (pushed 12-21, checked on production: CHANGELOG 2026-12-21 (6)); only the 📅 check-up left

Record `CHANGELOG.md` 2026-12-21 (4); rule `DECISIONS.md` "Shop filter reflow".

1. ✅ **Owner: push** — done 12-21. No SQL, no env vars. Goes up together with 2026-12-21 (1)–(3).
2. ◻ 📅 2026-12-28 check-up (table above): iPhone + laptop look; Safari never checked here.

## ✅ 2026-12-21 (3) — 🎨 Soft cart buttons (S2: coloured outline + light fill, dark words) — LIVE (pushed 12-21, checked on production: CHANGELOG 2026-12-21 (6)); only the 📅 check-up left

Record `CHANGELOG.md` 2026-12-21 (3); rule `DECISIONS.md` "Cart button colours" (updated). Replaces the solid pair of 2026-12-20 (18).

1. ✅ **Owner: push** — done 12-21. No SQL, no env vars. Goes up together with 2026-12-21 (1) and (2).
2. ◻ **First look after the push (iPhone + laptop):** shop cards — Add = green outline, mint fill, dark green words; tap it → Remove = gold outline, light gold fill, dark words; product page — Add to Cart / In Cart the same, In Cart beside Saved looks like a pair; list view and the small round phone button match. Easy to read in daylight? 📅 Check-up 2026-12-28.
3. ◻ Not checked by Claude: Safari; a Check Availability piece's product-page button by eye (same CSS class as Add to Cart there, now soft green too).

## ✅ 2026-12-21 (2) — ❤️ Header heart turns red + pops on a save (option A + picks) — LIVE (pushed 12-21, checked on production: CHANGELOG 2026-12-21 (6)); only the 📅 check-up left

Record `CHANGELOG.md` 2026-12-21 (2); rule `DECISIONS.md` "Wishlist heart pop" (updated).

1. ✅ **Owner: push** — done 12-21. No SQL, no env vars. Goes up together with 2026-12-21 (1).
2. ◻ **First look after the push (laptop — the header heart shows at 1280 px and wider; the desk PC's Chrome has reduce motion on, so there it only turns red):** on the shop, tap a card heart → a beat later the header heart pops red and its gold number pops; tap a product page's Save → same; remove a piece → no pop; iPhone: open the menu → the Saved Items count is red. 📅 Check-up 2026-12-28.
3. ◻ Not checked by Claude: Safari; the laptop by eye (checked in the dev browser at 1440 px and 375 px).

## ✅ 2026-12-21 (1) — ⏱️ Live-price countdown (/spot-prices every 30 s, product pages every minute) — LIVE (pushed 12-21, checked on production: CHANGELOG 2026-12-21 (6)); only the 📅 check-up left

Record `CHANGELOG.md` 2026-12-21 (1); rule `DECISIONS.md` top entry.

1. ✅ **Owner: push** — done 12-21. No SQL, no env vars.
2. ◻ **First look after the push (owner's iPhone + laptop, not the desk PC — its Chrome has reduce motion on, so the bar is hidden there by design):** open naplesestatejewelry.com/spot-prices on a weekday — the pill counts 0:30 → 0:00, the gold bar under the cards fills, and at 0:00 the changed digits roll and "Updated … AM EST" moves on by 30 s. Then a gold product page: "Updates in 0:59" counts down with a thin bar under it; at 0:00 Based on Spot changes. 📅 Check-up 2026-12-28.
3. ◻ **Check-up 2026-12-28 (Claude, read-only):** gold-api.com still answering (no ban / 429): `/spot-prices` "Updated" time within a minute of now on a weekday; Netlify function usage for `/api/metal-prices` not jumped out of line (Netlify → Usage). If it has, raise `LIVE_READ_REUSE_MS` / `s-maxage` before anything else.
4. ◻ Not checked by Claude: Safari / iPhone; weekend behaviour (feed frozen → each page asks once on open, then every cycle); a real CDN on Netlify (the `?at=` bucket and `s-maxage=10`).

## 🟡 2026-12-20 (19) — 🏠 Address suggestions while typing (Google) — ✅ LIVE (pushed 2026-12-20); any open check boxes below still stand

1. ◻ **⚠️ Owner: create the Google key and put it in Netlify** (until then the boxes work exactly as before — nothing breaks):
   1. Go to **console.cloud.google.com** and sign in with the shop's Google account. Top bar → project picker → **New project** → name it "Naples Estate Jewelry Website" → Create (or pick an existing shop project).
   2. ☰ menu → **Billing** → link a billing account (card). Google requires one even inside the free monthly allowance.
   3. ☰ → **APIs & Services → Library** → search **"Places API (New)"** (not the plain "Places API") → **Enable**.
   4. **APIs & Services → Credentials → + Create credentials → API key.** Click the new key → Name "Website address suggestions" → *Application restrictions:* **None** (the calls come from Netlify's servers, which have no fixed address) → *API restrictions:* **Restrict key** → tick only **Places API (New)** → Save.
   5. Safety caps (recommended): **APIs & Services → Places API (New) → Quotas** → set "Autocomplete requests per day" to **1,000** and "Place details requests per day" to **300**; and **Billing → Budgets & alerts → Create budget** $5 with email alerts.
   6. **Netlify → site → Site configuration → Environment variables → Add a variable:** key **`GOOGLE_PLACES_API_KEY`**, value = the key, all scopes and contexts → Create. It takes effect on the next deploy (the push).
   7. To try it on the dev site too, add the same line to `next-app/.env.local` yourself (`GOOGLE_PLACES_API_KEY=…`) and tell Claude — Claude never sees the value.
2. ◻ **Owner: push** (same push as (10)–(18)). No SQL.
3. ◻ **First look once the key is in (owner's iPhone + laptop):** add a piece, go to checkout, type the start of a real address → suggestions appear under Street Address with "powered by Google" → pick one → City, State, ZIP fill in gold, the cursor sits in Apartment. Also untick "Billing address same as shipping" under the card form and try the billing street. 📅 Check-up 2026-12-27, including Google Cloud → Billing (expected $0).
4. ◻ Not checked by Claude: real Google answers (no key on the dev box); billing street box live; Safari / iPhone.
5. ◻ Later, if wanted (not built): the same box on Pay an invoice, My Account, and the admin forms (Instant Sale delivery, Remote Sale, Edit order, buy receipts) — ask the owner first.

## 🟡 2026-12-20 (18) — 🎨 Cart buttons: green Add, gold "in the cart" — ✅ LIVE (pushed 2026-12-20); any open check boxes below still stand

1. ◻ **Owner: push** (same push as (10)–(17)). No SQL, no env vars.
2. ◻ **First look after the push (owner's iPhone + laptop):** shop cards show green Add buttons; add one → it turns gold with dark "Remove". On a product page Add to Cart is green, In Cart is gold with dark words. 📅 Check-up 2026-12-27.
3. ◻ Not checked by Claude: Safari / iPhone; an unavailable or Check Availability card (should still be cream). List-view button and the small round cart button (phone card corner, wishlist drawer) were matched too (owner: "Match both") and checked on the dev site.

## 🟡 2026-12-20 (17) — 🛒 Add to Cart celebration (option A + C) — ✅ LIVE (pushed 2026-12-20); any open check boxes below still stand

1. ◻ **Owner: push** (same push as (10)–(16)). No SQL, no env vars.
2. ◻ **First look after the push (owner's iPhone + laptop, not the desk PC):** add a piece from a shop card and one from a product page. The cart on the button backflips; a moment later the header cart flips and the number pops as it lands. Remove one: nothing moves. 📅 Check-up 2026-12-27.
3. ◻ Not checked by Claude: Safari / iPhone; the small round cart button (wishlist drawer and card corner) was not clicked, though it uses the same span and rule.

## 🟡 2026-12-20 (12) — 🪄 Header menus grow out of the button you used — ✅ LIVE (pushed 2026-12-20); any open check boxes below still stand

1. ◻ **Owner: push** (same push as (10) and (11)). No SQL, no env vars.
2. ◻ **First look after the push:** on the **laptop** (not the desk PC — its Chrome has "reduce motion" on, so menus appear instantly there by design) point at Sell and About; on the **iPhone** tap the menu button, then Sell, then ✕. Each should grow out of what you touched and fold back into it. 📅 Check-up 2026-12-27.

## 🟡 2026-12-20 (11) — 🛒 Cart drawer: Shipping drop-down, tax on items + shipping, pick carries into checkout — ✅ LIVE (pushed 2026-12-20); any open check boxes below still stand

1. ◻ **Owner: push** (same push as (10)). No SQL, no env vars.
2. ◻ **First look after the push (owner's iPhone):** add any piece → the drawer shows Shipping · Insured $… with "USPS Priority Mail, fully insured." under it → pick Express, then Local Pickup: the tax and Est. Total change, the "outside Florida" line goes away for pickup → Proceed to checkout → the same choice is already selected. Tapping the box must not zoom the page. 📅 Check-up 2026-12-27.
3. ◻ **Check-up 2026-12-27:** Admin → Orders since the push — any order whose total differs from what the drawer would have shown for its method and a Florida address? (There should be none for Florida; out-of-state orders are lower by the tax.)

## 🟡 2026-12-20 (10) — 🔓 Buy receipt opened from the Log = full form, locked; Edit unlocks — ✅ LIVE (pushed 2026-12-20); any open check boxes below still stand

1. ✅ **Owner: push** — done 12-21. No SQL, no env vars.
2. ◻ **First look after the push (owner, laptop or iPad):** Buy Receipts → Log → Open any receipt from Dec 5 on → height, weight, hair, eyes etc. show, nothing can be typed in → **Printed copy** shows the paper, **Back to the full form** returns → **Edit** → change one box → **Save changes**. On the iPad, the locked boxes should read black, not faded grey. 📅 Check-up 2026-12-27.
3. ◻ Not checked by Claude: behind the real sign-in, the Edit/Printed copy clicks in a browser, Safari.

## ✅ 2026-12-20 (8), (9) — 📍 Shop scroll position — ✅ PUSHED + checked live 2026-12-20

1. ✅ (8) and (9) pushed; every way back and the refresh checked live.
2. ✅ **Owner's iPhone:** works, 2026-12-20. Nothing left open here.

## 🔴 2026-12-20 (7) — 🕰️ Last known metal price as the backup — ✅ PUSHED + checked live 2026-12-20

1. ✅ **Owner ran `supabase/spot-last-known-2026-12.sql`** 2026-12-20 (true | true | false); all four metals saved from dev.
2. ✅ **Owner: push** (same push as (3), (5), (6)).
3. ◻ **After the push:** in `select * from spot_last_known;`, `quoted_at` stays within about 30 minutes of now. 📅 Check-up 2026-12-27.
4. ◻ **Owner may change the 2-hour selling limit** (`LAST_KNOWN_SELL_LIMIT_MS` in `lib/spot-figures.ts`).

## 🔴 2026-12-20 (5) — 🎰 Self-updating prices that roll — ✅ PUSHED (owner) 2026-12-20

1. ✅ **Owner: push** (one push with (3)). No SQL, no env vars.
2. ◻ **Owner's phone, weekday market hours:** leave a product page open past 0:00. The countdown restarts and, if gold moved, the changed digits roll. A computer with "reduce motion" on changes the number without rolling. 📅 Check-up 2026-12-27.
3. ✅ **Missing silver quote, other places:** fixed in (7) with the per-metal check.

## 🔴 2026-12-20 (3) — ⚖️ "Trade-in — no sales tax" box on the Trade-in sale — ✅ PUSHED (owner) 2026-12-20

1. ✅ **Owner: push.** No SQL, no env vars.
2. ◻ **Owner → accountant, before using the box:** "When I take a customer's gold toward a piece on the same receipt, do I tax only the difference, even if I send that gold to melt?" The law (s. 212.09, F.S.; Rule 12A-1.074) takes the trade-in off the taxed price, but the rule speaks of an item "accepted and intended for resale" and does not mention scrap or melt.
3. ◻ **First real ticked trade:** check the tax line on both papers, the order page tag, and one ✎ Edit order. 📅 Check-up 2027-01-03.

## 🔴 2026-12-19 (5) — 🧾 Buy Receipts log pages + picker limit removed — ✅ PUSHED (owner) + live Log checked 2026-12-20 (2)

1. ✅ **Owner pushed** (confirmed 2026-12-20).
2. ✅ **Live Log, read-only, 2026-12-20:** "Showing 1–25 of 111", 5 pages; the last page is 101–111 and ends at BUY-00003. The picker was not opened on live (seen on dev 12-19).
3. ◻ **First real "Print here" from the Log** is its test: it now loads the whole receipt first. Check-up 📅 2026-12-26, with a look at the Log on the owner's phone.
4. ◻ **Found, not changed:** Follow-ups → People reads buy receipts oldest first in one request (`follow-ups-server.ts`, `loadPeople`). If Supabase caps a read at 1,000 rows (setting not checked), the newest sellers would drop off past 1,000 receipts with an email. 111 receipts today, so not urgent.

## 🔴 2026-12-19 (1) — 📖 Google Ads check-ups RUN, Sellers lowered to $75; Competitors PAUSED

Numbers: `CHANGELOG.md` 2026-12-19 (1).

1. ✅ **Sellers $150 → $75/day APPLIED 2026-12-19 (2)** on the owner's word, verified on a fresh load; account $107/day. Before: $97 per conversion Dec 3–15 vs $32. To reverse: Campaigns → Sellers Budget cell → `150.00` → Save.
2. ✅ **Competitors PAUSED + `covenant` removed from Sellers, 2026-12-19 (3)** on the owner's yes, both verified on fresh loads. Running budgets $102/day. To reverse (both together): `CHANGELOG.md` 2026-12-19 (3).
3. ◻ **Check-up ~Sat Jan 2, 2027 (Claude, read-only), Dec 20 – Jan 1 (Sellers at $75 since Dec 19):** Sellers cost/conv ≤ ~$60 → keep $75; > ~$80 with no more walk-ins (owner's read) → $45. Lee: ≤ ~$40 keep; 0 conv → $8; > ~$100 → $5. Coins page: judge once the coins group has ≥ ~30 clicks since Dec 3. `"comprador de oro"`: still 0 conv → ask about pausing. Covenant searches in the Sellers search terms: ≥ ~15 clicks with 0 conv → tell the owner the cost and let the owner choose; otherwise leave.
4. ✅ **"Website - Lead form submit" reads Misconfigured: EXPLAINED 2026-12-19 (4), tracking works.** No ad visitor has sent a form since Dec 6, and Google flags 7 days without one. At the Jan 2 check-up: compare saved leads with an ad click against Google's count; a saved ad lead that Google lacks after ~24 h = a real fault.
5. ◻ **Optional negatives for Coins (owner's yes):** `copper`, `"in ct"`.

## 🔴 2026-12-17 (1) — 💳 Payment review — ✅ LIVE 12-17 (deploy e4c5e2a published after a font-flake retry); refund button fixed + tested
- [x] Owner approved 12-17 (4).
- [x] 12-17 (4): `.env.local` back on LIVE PayPal; LIVE webhook 3KC0… now also has PAYMENT.AUTHORIZATION.CREATED + VOIDED (done in Chrome); Authorize already used live by Make an Offer; staging synced.
- [x] Pushed 12-17 (main@e4c5e2a). 1st build failed = Google Fonts flake (20× hanken_grotesk "Module not found", no code error); Claude pressed Retry → PUBLISHED 10:37 PM (1m 39s). ✅ 12-17: owner added `TURNSTILE_SECRET_KEY` on Netlify + redeployed (10:50 PM); live admin API reports turnstileServerKey=true, botCheck setting on, checkout CSP allows challenges.cloudflare.com. First real order should show "Bot check passed" on the review card (Dec 22 check-up). ✅ Sign-up CAPTCHA checked 12-17: Supabase Attack Protection ON (Turnstile, secret saved); a fake sign-in with no token → `captcha_failed (no captcha_token found)`, with a fake token → `invalid-input-response` (= Supabase called Cloudflare siteverify with a VALID secret). Cloudflare's "Siteverify isn't being called" banner is a stale/lagging dashboard note, not a real gap — ignore unless sign-ups start failing.
- [x] ✅ 12-17 owner ran it: all 200s after the deploy (the one 03:30Z 404 was the sweep firing before e4c5e2a published). Sweep reaching the site: `select status_code, created from net._http_response order by created desc limit 8;`
- [ ] First real online order after deploy: buyer sees "waiting for our review", card shows on the order page, Approve captures. 📅 Check-up 2026-12-22.
- [x] ✅ FIXED 12-17 (4) (owner ran `paypal-refund-ready-fix-2026-12.sql`; sandbox refund via the button worked: order Refunded, ledger row, PayPal capture REFUNDED). Was: "Refund in PayPal" button refused since 2026-08-13 — the Aug 13 ledger SQL replaced `apply_paypal_refund` with a 9-arg version; the readiness check still asked for the 8-arg one (owner's query: apply_fn = false). ⛔ Owner runs `supabase/paypal-refund-ready-fix-2026-12.sql` (expects `true`), then Claude tests a refund in the sandbox. No code change needed.
📅 Check-up: 2026-12-20 — has the owner approved? If not, ask once.
✅ 12-17: step 1 DONE by Claude in Chrome — sandbox "Default Application" keys in `.env.local` (LIVE lines commented `# LIVE …`, restore after the test), token check OK; sandbox buyer = personal account `chris@surette.com` (sandbox). Step 2 SKIPPED for dev (PayPal cannot reach localhost; webhook paths are backstops — test later with a tunnel or after deploy).
Owner steps (in order):
1. PayPal Developer → Sandbox → create (or reuse) an app; put its sandbox client id + secret in `next-app/.env.local` with `PAYPAL_ENV=sandbox` (keep the live values aside — Netlify stays live).
2. Same sandbox app → Webhooks → add `…/api/paypal/webhook` (a tunnel URL for dev) with events PAYMENT.AUTHORIZATION.CREATED, PAYMENT.AUTHORIZATION.VOIDED, PAYMENT.CAPTURE.COMPLETED, .DENIED, .REFUNDED, .REVERSED; put its id in `PAYPAL_WEBHOOK_ID` in `.env.local`.
3. Run `supabase/payment-review-2026-12.sql` in Supabase (additive; old checkout keeps working because it never sets `authorized`). ⚠️ It also schedules the 15-min sweep against production, which answers 404 harmlessly until the code is deployed.
4. Optional: Cloudflare Turnstile secret → `TURNSTILE_SECRET_KEY` in `.env.local` (and later Netlify).
5. Make the hidden $1 test product (or tell Claude to).
Then Claude runs the 12-point sandbox plan in `features/payment-review.md`, deletes the test orders, reports.
After the owner approves the sandbox: PayPal LIVE account → confirm **Authorize** is allowed (Account settings → Payments; most business accounts allow it), add the two AUTHORIZATION events to the LIVE webhook, set `TURNSTILE_SECRET_KEY` on Netlify, then staging sync + push.
📅 Check-up: 2026-12-20 — has the owner done steps 1–3? If yes, run the sandbox plan.

## 🟡 2026-12-13 (32) — 🪪 Buy receipts: Apt · Work phone · Marks/scars/tattoos — ✅ LIVE 12-13 (33): SQL run, pushed, deployed, checked in Chrome; only the first real receipt is left

1. ✅ (12-13 (33), owner) ~~Owner: run `supabase/buy-receipts-finderpawn-extra-2026-12.sql`~~ in the Supabase SQL editor. It is safe to re-run. Its verify queries should return 3 columns, 1 check and 1 trigger. Until it runs, receipt pages on dev 3007 say "could not be loaded" (dev reads the live database), and so would production after a push.
2. ✅ (12-13 (33)) ~~Owner: push~~ — pushed and deployed with (31) and (30). It is one push; all three are staged.
3. **First real receipt** after the push: type an Apt, work phone and marks, save, and check that the shop and seller copies show "…, Apt 4B" and nothing else new. Then Copy → Fill FinderPawn and check that FinderPawn's Apt, Work Phone and Marks boxes fill. Don't submit. 📅 Check by **2026-12-20**.

## 🟡 2026-12-13 (31) — 🏷️ Best Offer in the bulk eBay review window — ✅ LIVE 12-13 (33) (pushed + deployed with (30) and (32)); first real bulk submit left

Record `CHANGELOG.md` 2026-12-13 (31); rule `DECISIONS.md` top entry.

1. ✅ 2026-12-13 (31): seen on dev in Chrome, read-only, all as listed (`CHANGELOG.md` (31)). Was: **Claude: look on dev in Chrome (read-only, never Submit)**. Products → tick 2 items → Actions → sync to eBay → the Best Offer section is under Shipping with the item's saved choice; ticking shows the minimum box and the Today line; the carry box shows on item 1 and not on the last; Skip changes nothing. Also re-measure (30) with `md:min-h-svh` (1366×583: 8 rows, page scrolls).
2. ✅ (12-13 (33)) ~~Owner: push~~ — pushed and deployed.
3. ◻ **First real bulk submit with offers on:** the listing shows Make Offer on eBay, the table chip reads "Live + Offer", and an item with a minimum declines offers under it (eBay → Seller Hub → the listing → Best Offer settings). Decision rule: all right → close; offers missing on eBay → the item's drawer eBay section shows what was saved; report before changing code.

## 🟡 2026-12-13 (30) — 🗂️ Admin → Products table keeps 8 rows on a short laptop screen; page scrolls — ✅ LIVE 12-13 (33) (pushed + deployed); owner's laptop look left

Record `CHANGELOG.md` 2026-12-13 (30); rule `DECISIONS.md` top entry.

1. ✅ (12-13 (33)) ~~Owner: push~~ — pushed and deployed.
2. ◻ **Owner's look on the LAPTOP after the push** (now `md:min-h-svh`, see (31)): Admin → Products shows 8 rows (scroll the page down a little if the top ones are cut off). The mouse wheel over the table scrolls the table, then the page at its ends. Dragging a row to reorder still auto-scrolls. On the desk monitor nothing should look different. If 8 is too many or too few: change `md:min-h-[630px]` (69px per row).

## 🟡 2026-12-13 (28) — 📦 Label area folds on shipped orders — ✅ LIVE 12-13 (29), checked in Chrome

- [x] ~~Owner: push~~ ✅ pushed + deployed; live check pass (`CHANGELOG.md` (29)).
- [ ] 📅 ~Tue Dec 15: Larry Mandel (NEJ-20261211-F24TE): did "Delivery date updated" (Tue → Wed) go out once EasyPost caught up with UPS? Read-only, Email History. If EasyPost never carried the new day, note it as a gap for UPS estimate changes without a scan.
- **Staging (28):** ✅ synced 12-13 ~5:33 PM.
  - ⚠️ The first run left out `/XD .git worktrees` and `/XF *.log tsconfig.tsbuildinfo next-env.d.ts`. It copied `.git` (5,246 files) and `.claude\worktrees` (862 files) into staging, both created at 17:32.
  - Both folders were deleted at once and are confirmed absent. Re-run with the exact command from the memory `confirm-staging-after-each-change`: dry run 0 copied, 0 Extras; SHA-256 of `OrderLabelPurchase.tsx` MATCH; no `.env.local` leak.
  - ⛔ Always use that exact exclude list.
- [ ] 📅 Check-up ~Dec 18 (with the first UPS buy): on a live shipped order the line + Buy another label show, the form opens and buys normally, and a label bought there replaces the folded line with the PDF / Copy / Void block. To reverse: `CHANGELOG.md` (28).

## 🟡 2026-12-13 (25) — 📦 UPS labels on the order page — ✅ LIVE 12-13 (27), live rates checked (nothing bought)

- [x] ~~Owner: push~~ ✅ pushed + deployed + env var set (12-13 (27)).
- [x] ~~Owner: EasyPost Dashboard → Carriers → switch on UPS~~ ✅ DONE 12-13 (26), account ca_89d0d1faa8a640c295cb63b206653e93 (UPSDAP). (EasyPost's own UPS account, "UPS Wallet"; accepting UPS's terms there is the owner's click). Optional env var `EASYPOST_UPS_CARRIER_ACCOUNT_ID` (the `ca_…` id) in Netlify; without it all switched-on accounts are priced and only UPS rates kept.
- [ ] **First real UPS quote (check-up ~Dec 18, or the first UPS order):**
  - rates appear for all 5 services;
  - whether the price includes the $16 air surcharge;
  - whether Adult signature is accepted (if not, drop that pill for UPS);
  - the address check text;
  - void → refund to the EasyPost balance.
- [ ] Decide later (defaults built): over $5,000 allowed with $5,000 of cover; five services listed.

## 🟡 2026-12-12 (3) — 👤 "Previous customer" picker (buy receipts · Trade-in · In-store · Remote) — ✅ PUSHED + DEPLOYED (12-12 (5)); receipts-missing bug FIXED + STAGED — **one more push**, then the seller-pick look (item 1b)

Record `CHANGELOG.md` 2026-12-12 (3); runbooks `features/buy-receipts.md` → "Previous customer", `features/instant-sale.md` → "Previous customer", `features/tax-exempt.md` → section 1; rule `DECISIONS.md` top entry. Owner's answers to mockup 1: "1. give option to re-do thumbprint or re-use, 2. yes, 3. 3 ok, 4. yes".

1. ✅ **DONE 12-12 (5)** — pushed + deployed by the owner; Claude's live look in Chrome (on screen only, nothing saved): buyer pick on the receipt form, sale pick with the certificate auto-applied (Emilio Yarad → Night Bloom resale cert, Tax-exempt ticked, green line), Clear on both, landers' band — all right. **Found + fixed:** buy receipts were missing from the list (`CHANGELOG.md` 12-12 (5)).
   1b. ◻ **Owner: push the fix** (staging holds it; no SQL, no env vars). **Then the seller look (owner, or Claude read-only on screen):** Buy Receipts → New receipt → type "virreira" (BUY-00090) or "tome" → the person shows **Sold to us** BUY-… → pick → all seller boxes fill gold-tinted, the ID strip reads "Seller ID photo · from BUY-…" with Use this ID ticked, the thumbprint strip offers Re-use last print. **Owner only, on a real receipt:** Save → ID photo "Attached" (thumbprint only if re-used) → open it: the pictures are there and the OLD receipt still has its own.
2. ✅ **DONE 12-12 (5)** (curl: search 401, copy-pictures GET 405, forms 307). **Claude re-runs the search curl after the fix push** (still 401 unsigned) and, signed in on screen, `?q=virreira` → one person with `visits: sold:BUY-00090`.
3. ◻ **Check-up ~2026-12-27 (Claude asks; read-only):** (a) does the list find people the owner expects (a seller typed as "Lopez" vs "Lopez-Reyes"; a phone typed with or without the area code)? (b) did any pick fill a box wrongly (an old address, a renewed license)? (c) is "Use this ID" ticked by default still right, or should a renewed license be the common case? **Decision rule:** finds them and fills right → close this block. Someone missing → compare the receipt's `seller_name` / `seller_phone` with what was typed (the match is name WORDS or phone DIGITS; an email is only matched when it is the typed text — add email search only if asked). A wrong old value filled → the rule is "empty boxes only": the owner types first, or Clear + type; no code change unless a box filled over typed text. Renewed licenses common → flip the default to unticked (one line: `useIdPhoto: false` in `pickCustomer`, `BuyReceiptForm.tsx`) after asking.

## 🟡 2026-12-12 (1) — 📸 "Have a photo? Text it anytime." band on the 11 seller landers + QR card on computers + Google Ads "Text tap" — BUILT + STAGED, not pushed; no SQL, no env vars; ⛔ Google Ads action still to create

Record `CHANGELOG.md` 2026-12-12 (1); runbooks `features/lead-capture.md` → "Have a photo? Text it anytime." and `features/google-ads-conversion-tracking.md` → Text tap; rule `DECISIONS.md` top entry. Owner approved mockup 1 as drawn with the recommended answers.

1. ✅ **Owner: push — DEFERRED on purpose.** Owner 2026-12-12 (2): "before i push, i want to do more changes in new session" — staging holds the band (synced; no SQL, no env vars; the new `qrcode` dependency installs itself on Netlify); the push happens after the next session's changes, as one push.
2. ◻ **After the push (Claude, read-only, in Chrome + curl):** `/free-evaluation` and `/es/free-evaluation` show the band under the hero (phone width: the gold Text a Photo button + number; desktop: the QR card + number); `/gold-services`, `/bullion`, `/sell/naples` carry it too; the "Come to Us" lede reads "No appointment or forms needed". **Owner, on the phone:** tap Text a Photo → Messages opens to (239) 404-8505 with "Hi, I have something I'd like to sell. Sending photos:" typed; point the camera at the QR on a computer screen → the same. ⛔ Do not send the test text from a stranger's phone during ad hours — an ad-click visit would count it.
3. ◻ **Google Ads — create the "Text tap" action (Claude, in the owner's Chrome — ASK which; account work is done on the SECOND PC's Chrome, the desk Chrome has an ad blocker):** Goals → Conversions → Summary → + New conversion action → Website → enter the domain → add a conversion action manually: category **Contact**, name **Text tap**, value none, count **Every**, click-through window 30 days, attribution data-driven (or last click, as the call tap has) → **Primary** → Done → open it → Tag setup → "Use Google tag manager / Install manually" → copy the `send_to` label after `AW-18463845461/`. Then paste it into `TEXT_TAP_LABEL` (`next-app/src/lib/ads-tracking.ts`), change `textTap: ''` to the full `AW-…/label` in `ads-tracking.test.ts`, tsc + the ads tests, stage, owner pushes. Until then the code fires nothing for a Text tap (by design — an empty label is skipped).
4. ◻ **Check-up ~2026-12-26 (Claude asks; read-only):** (a) owner's word — are texts with photos coming in, and does "depending on the hour" set the right expectation? (b) Google Ads → Conversions: does "Text tap" show counts beside Phone call tap (needs item 3 done ≥ a week before)? **Decision rule:** texts arriving and taps counting → close this block. Zero Text-tap conversions after a week with normal call taps → open a lander in the IN-APP pane with `?gclid=TEST…`, tap Text, and look for the `googleadservices.com/pagead/conversion/18463845461/` request with the new label (the 10-27 proof method); a missing request = the label in code, a present request = Google's side. Texts arriving without photos most of the time → change the button to "Text a Photo" + a one-line hint "attach the picture before you send" (mockup first).

## 🟡 2026-12-11 (7) — ✎ Edit order REOPENS the original sale form · Paid by records a payment on an unpaid invoice · Wire transfer in every Paid by — ✅ PUSHED + DEPLOYED + checked LIVE 2026-12-11 (8); check-up at the first real edit ~2026-12-20

Record `CHANGELOG.md` 2026-12-11 (7); runbook `features/instant-sale.md` → "Reopen a saved sale — ✎ Edit order"; rules `DECISIONS.md` top entry. Owner approved mockup 3 ("Yes, build it"; "reopen and edit order are basically the same… I don't need both"; "paid by should include wire transfer everywhere").

1. ✅ 2026-12-11 (8): owner pushed + deployed (one push with 2026-12-11 (6)).
2. ✅ 2026-12-11 (8), read-only in the owner's Chrome: Orders → NEJ-20261210-SDVBZ → ✎ Edit order landed on `/admin/instant-sale/in-store?edit=…` — banner, every box as saved, "Nothing yet"; the Remote reopen of NEJ-20261211-W5KRI shows **5. Paid by** ("Change our record" — it is paid); the web order F24TE still gets the small window; the trade PUT route answers 401 behind the gate. NOT seen: the Open-invoices ✎ Edit (Open invoices · 0) and an unpaid invoice's "Record a payment" chip — fold into item 3 (b).
3. ◻ **Check-up at the first real edit (~2026-12-20; Claude asks):** (a) the first reopened In-store / Remote sale: the receipt, the order page and Change history ("Edit order", before → after) all show the new values and the order NUMBER did not change; the customer got an email ONLY if the box was ticked. (b) The first invoice paid through **5. Paid by**: the order reads paid, the listed pieces sold, the paid receipt went out (with "Wire transfer · received <date>" when a wire), the pay link reads paid, the invoice card left Open invoices. (c) The first reopened Trade-in: both the buy receipt and the sale changed in place (same BUY-/NEJ- numbers), the credit followed the receipt's new total, the buy receipt's credit line still names the sale. Decision rule — all three as described = close the block; a wrong number, a double record, or an email nobody ticked = fix before anything else is built on the engine. Also ask the owner then whether the small window on web orders still earns its keep or should go too (decision 1 kept it on purpose).

## 🟡 2026-12-11 (6) — 💸 "Discount" box on the In-store, Remote and Trade-in sale forms — ✅ PUSHED + DEPLOYED + checked LIVE 2026-12-11 (8); check-up at the first discounted sale ~2026-12-20

Record `CHANGELOG.md` 2026-12-11 (6); runbook `features/instant-sale.md` → "Discount"; rule `DECISIONS.md` top entry. Owner approved mockup 1 with all five defaults ("Yes, build it").

1. ✅ 2026-12-11 (8): owner pushed + deployed (one push with 2026-12-11 (7)).
2. ✅ 2026-12-11 (8), read-only in the owner's Chrome: the new In-store form shows the Discount row ("Dollars off" / "Percent off the items" radios + the box) and the Remote reopen shows the same row in its Invoice total; the $60 arithmetic was proven on dev in (6) and is the same code — not retyped on production. Record nothing was kept to.
3. ◻ **Check-up at the first discounted sale (~2026-12-20; Claude asks):** (a) the paper / emailed receipt printed "Discount −$x" and "FL sales tax · 6% on <the discounted amount>"; Orders → the order shows the discount and ✎ Edit order opens with it in "Order discount"; (b) a discounted **Remote** invoice paid online: the `/pay/<token>` page showed the Discount line and PayPal accepted the order (no "Could not start PayPal checkout" — a breakdown mismatch would be PayPal's 422). **Decision rule:** both fine → close this block; a 422 on the pay page → the `discount` key passed in `app/api/pay/[token]/create-order/route.ts` is the place to look (`lib/paypal.ts` derives the amount from the parts).

## 🟢 2026-12-11 (3) — 🗑️ TEMPORARY "Print test (No. 1)" REMOVED from buy receipts — ✅ PUSHED + DEPLOYED + checked LIVE 2026-12-11 (4); ✅ SQL put-back + folder emptying VERIFIED 2026-12-11 (5) — CLOSED

Record `CHANGELOG.md` 2026-12-11 (3) + (4) + (5). Owner: "Remove Print test". Closes blocks 2026-12-02 (12), 2026-12-02 (13) and 2026-12-03 (2) below.

1. ✅ 2026-12-11: code removed (lib + test + route folder; `TEMPORARY` pieces in `BuyReceiptForm.tsx`, `PrintStation.tsx`, `SaleStationPrint.tsx`; route count 11). Gate green: tsc 0 · lint 0 errors · vitest 223 / 2756 · build 0.
2. ✅ 2026-12-11 (4): owner pushed + deployed.
3. ✅ 2026-12-11 (5): owner ran `supabase/buy-receipt-test-print-removal-2026-12.sql`; verified read-only in the SQL editor — `sale_print_requests.order_id` is_nullable **NO**, **0** rows with no order.
4. ✅ 2026-12-11 (5): owner emptied `buy-receipt-ids/test-print/`; verified via `storage.objects` — only `test-print/.emptyFolderPlaceholder` (0 bytes, the dashboard's folder marker) remains; bucket total 117 real objects untouched.
5. ✅ 2026-12-11 (4), checked LIVE in the owner's Chrome: New receipt form has 0 "Temporary" / 0 "Print test (No. 1)" / 0 `.brs-test-print`, the four real buttons present; production `POST …/api/admin/buy-receipts/test-print` → **405** (falls to `[id]/route.ts`, no POST; was 401). Nothing left.

## 🟡 2026-12-11 (1) — 🏦 Remote sale: Wire transfer + Mark paid by wire + 📦 Customer sends label — ✅ SQL RUN + PUSHED + DEPLOYED by the owner 2026-12-11, checked LIVE in Chrome 2026-12-11 (4); owner types the bank details next; no env vars

Record `CHANGELOG.md` 2026-12-11 (1) + (4); runbook `features/instant-sale.md` → "Wire transfer" and "Customer sends label". Owner approved mockup 1 with all six defaults.

1. ✅ 2026-12-11: owner ran `supabase/remote-sales-wire-2026-12.sql`; confirmed live by `GET /api/admin/wire-details` → 200 `{"saved":false}` in 2026-12-11 (4) (a missing column would have been 503).
2. ✅ 2026-12-11 (4): owner pushed + deployed (one push with the test-print removal, 2026-12-11 (3)).
2a. ✅ 2026-12-11 (4), read-only in the owner's desk Chrome — all five pass: (i) Settings → Wire transfer details: six empty fields + "As it prints" + "Nothing saved yet…"; (ii) Remote sale → Wire transfer tick → the instructions box + "No bank details are saved yet — type them here for this invoice, or save them once in Admin → Settings…" hint; unticked, nothing sent; (iii) Ship → "Customer sends label · $0.00 · they email a label" chip; (iv) Open invoices → NEJ-20261211-W5KRI → Record payment → Wire transfer chip (not recorded); (v) curl `/api/admin/wire-details` → 401. Details in `CHANGELOG.md` 2026-12-11 (4).
3. ◻ **Owner — type the real bank details once:** Admin → Admin Settings → **Wire transfer details** (Bank name · Account name · Routing (ABA) · Account number; Bank address + Note optional) → Save wire details. ⛔ Never put them in the repo or a doc — they live only in `shop_settings.wire_instructions`.
4. ◻ **Check-up ~2026-12-18 (Claude asks; read-only):** has a wire invoice gone out? Decision rule — the customer's bank accepted the lines as printed (no "which field is the account name?" call) and Mark paid by wire produced the paid receipt with the right date: close items 1–3 and this line. Any confusion on the wire lines: adjust the Settings wording (not code). Mark paid by wire failed or the receipt lacks the date line: `order_emails` for that order + the Netlify function log for `/api/admin/remote-sales/<id>` — report before changing anything.
5. ◻ **Check-up at the first "Customer sends label" sale:** Admin → Orders → the order shows "Shipping: Customer sends the label — wait for the prepaid label by email…" and the customer's email says "Your prepaid label — …". If the label never arrives after a week the owner emails the customer (no automation planned).

## 🟡 2026-12-10 (1) — 🏷️ eBay price markup 15% → 20% + prices pushed — ✅ LIVE (Admin Settings, no code); check-up 2027-01-10

Record `CHANGELOG.md` 2026-12-10 (1). eBay's 15% final value fee is taken from the whole order total (sales tax + shipping included) + $0.40, so a 15% markup netted $68 under the site price on item #41; 20% nets ≈ the site price.

1. ✅ 2026-12-10: markup saved as 20 (`/api/admin/ebay/status` → `policy.priceMarkupPct: 20`) and "Push prices to eBay now" → Pushed 50, 0 failed; every published listing's `last_pushed_price` ×1.0435.
2. ◻ **Check-up 2027-01-10 (Claude asks; read-only):** for each eBay sale since Dec 10 compare the eBay order's "Order earnings" with the Orders row's "site price" line — the gap should be ≈ $0 (±2%) instead of −4%. Also count eBay sales + Best Offers received Dec 10 – Jan 10 against Nov 10 – Dec 9. Decision rule — earnings ≈ site price AND sales pace not clearly down: close this block, 20% stays. Earnings still well under (> 2%): read the fee lines on that order (a promoted-listing ad fee or an international fee would show there) and report before changing anything. Sales pace clearly down (fewer than half the prior month's eBay sales/offers with the same listing count): propose 18% as the middle ground, owner decides. ⛔ Never re-mark-up a sold item; the markup only changes AVAILABLE listings.

## 🟡 2026-12-09 (2) — 🏷️ Marketplace sales keep the SITE price beside the sale price; sold items never marked up again — ✅ SQL RUN + PUSHED + DEPLOYED 2026-12-09 (owner), checked LIVE 2026-12-09 (3); no env vars

Record `CHANGELOG.md` 2026-12-09 (2). The eBay "markup did not apply" report was NOT a markup bug: item #41 sold at $1,981.45 = $1,723 site price × 1.15; the sale price then became the item's `sold_price`, so every screen showed $1,981.45.

1. ✅ 2026-12-09: owner ran `supabase/marketplace-sale-site-price-2026-12.sql` (the live Orders row reads the new `site_price` column, so it ran and item #41 is filled). Was: **Owner: run the SQL BEFORE the push** (one-row check, all true).
2. ✅ 2026-12-09: pushed + deployed by the owner. Was: **Owner: push** (staging synced; no env vars).
3. ✅ 2026-12-09 (3): checked LIVE in Chrome — Orders row "$1,981.45 / site price $1,723.00"; products table (Status: All) "$1,981 / eBay · site $1,723"; Manage eBay "Sold on eBay for $1981.45 · site price $1723.00". Was: **Check after the push (Claude, read-only, in Chrome)**.
4. ◻ **Check-up at the NEXT real eBay or Etsy sale (Claude asks ~1 week after it):** the new Orders row carries a "site price" line and the product's `sold_site_price` / `sold_channel` are set (eBay sync log line ends "(site price $X)"). Decision rule — present: close this block. Missing while the SQL check was all true: look at the sweep log for a `p_site_price` error and whether spot was `api` at that moment (a fallback spot records nothing, by design).

## Open items from October to early December (223, shortened)

> One line each; `L…` is the line in [`archive/TASKS-to-2026-12-20.md`](archive/TASKS-to-2026-12-20.md), which has the full wording. Many only wait for a first real use and may already be done: check before acting, and delete a line when it is settled.

### 2026-12-05 (1) — 🪪 Fill form from ID: Florida `6' -02"` height + passports / foreign / military IDs — ✅ … (L185)

- [ ] **Owner: first real try** — New receipt with "Fill form from ID" ticked on a Florida license: Height should show e.g. `6' 02"`. If a passport or other ID comes in, check that the name, number, DOB and ID type fill and that the … (L190)
- [ ] **Check-up with the ~Dec 11 FinderPawn check-up (Claude asks):** did Height fill on Florida licenses, and did any non-license ID come through? Decision rule — filled: close this block. Still empty on a license: owner reads out … (L191)

### 2026-12-04 (3) — 🚔 Buy receipts → FinderPawn (sheriff's reporting): seller details, item details, Copy + … (L193)

- [ ] **Owner, once per computer:** on a saved receipt open "Set up the bookmark", press Ctrl+Shift+B, drag **🖊 Fill FinderPawn** to the bookmarks bar. (L200)
- [ ] **Owner: first real receipt** = the bookmark's first live run: Copy for FinderPawn → FinderPawn Create Ticket → click the bookmark → check every box → Submit yourself → tick Done in FinderPawn. Tell Claude what it said and … (L201)
- [ ] **Check-up ~Dec 11 (Claude asks):** did the bookmark fill the ticket? Decision rule — filled fully: close this block. Stuck on an item or a list: owner sends a screenshot of the summary; Claude reads that FinderPawn box again in … (L202)

### 2026-12-04 (2) — ✍️ No awkward wraps on the coin + bar cards (`/bullion` Bars We Buy 2 columns until 1024 px; … (L206)

- [ ] **Owner: push** (no SQL, no env vars). No IndexNow needed for a layout-only change. Session closed 2026-12-04: the owner will push from a new session, after more updates. Ask there whether it went out. (L210)
- [ ] Still optional from the photo push: IndexNow for `/gold-silver-coins`, `/es/gold-silver-coins`, `/bullion`, `/es/bullion` (`npm run indexnow`). Claude runs it when asked. (L211)

### 2026-12-03 (5) — 📞 Google Ads: phone number 24/7 on ALL campaigns + "Walk-Ins Welcome" in the coins + bullion … (L214)

- [ ] **Owner's call — "coin shop / coin dealer" searches:** the 4 `coin shop(s)` / `coin store(s)` negatives only matter if a generic keyword is added (e.g. `"coin dealer naples"`; "coin dealers naples fl" was the best term in 30 … (L218)

### 2026-12-03 (2) — 🖨️ Test print now prints the ID photo + thumbprint from an UNSAVED form — PUSHED + DEPLOYED … (L220)

- [ ] **Owner: try it.** Print Station window open on the desktop → laptop: New receipt → type a sample → add an ID photo + scan a thumbprint (do NOT save) → "Print: Shop copy with ID photo + seller's copy" (the default once a photo is … (L225)

### 2026-12-02 (13) — 🖨️ TEMPORARY "Print test (No. 1)" → DESKTOP printer via the Print Station — SQL RUN + … (L228)

- [ ] **Owner: try it.** Desktop: Print Station window open as usual; laptop/iPad: New receipt → type a sample → "Print test (No. 1)" → "Printed on the desktop." and the paper says **No. 1**; the Log shows no new receipt. Since 12-03 … (L232)

### 2026-12-02 (12) — 🖨️ TEMPORARY "Print test (No. 1)" (prints in the laptop's browser) — PUSHED + DEPLOYED by … (L236)

- [ ] **Owner: push** (separate files from the coins/menu push; either order). Then try it: New receipt → type a sample → "Print test (No. 1)" → the print dialog shows the receipt as **No. 1**; the Log shows no new receipt. (L238)
- [ ] **📅 Wed Dec 9, 2026 — Claude: ask the owner whether the sample print is done and REMOVE the button.** Rule: if the owner has the No. 1 print (or says so), remove it that day; if not, ask again on the next session and remove it … (L239)

### 2026-12-02 (1) — 💵 Google Ads holiday budgets $66 → $107/day APPLIED + Coins campaign = "Gold & Silver Coins … (L242)

- [ ] **Build prompt handed to the owner 2026-12-02 (3)** for a fresh session — **SUPERSEDED 12-02 (5): the owner wants THIS agent to build it** (no separate site agent). **Mockup 2 sent 12-02 (5)** (= Mockup 1 + silver rounds as the … (L250)
- [ ] **Coin + bar placeholder photos (owner supplies, Claude swaps in one at a time) — started 2026-12-03 (1); owner 12-03 (2): some are in Downloads on the desk PC but not sorted — "ok for now to leave".** ✅ **Owner confirmed …** (L259)
- [ ] **Seasonal step-down ~Mon Jan 5, 2027 (owner: "we will reduce budget again later"):** ask the owner, then set back toward Sellers $45 · Coins $8 · Lee $8 · Competitors $5 ($66/day) unless the Dec 16 numbers argue for keeping part … (L260)

### 2026-11-29 (4)–(5) — ✖️ "Cancel Buy link" inside Change deadline (+ email-the-buyer box) — LIVE (pushed … (L262)

- [ ] **First use:** Offers → a live counter → **Change deadline** → **Cancel Buy link** → **Yes, cancel …** (box ticked). The card moves to **Expired** as **Link cancelled**; the buyer's link says "no longer available"; the buyer gets … (L267)

### 2026-11-29 (1)–(3) — ⏱️ Buy-link deadlines you set (1–720 whole hours) + "Change deadline" + 🔁 buyer … (L269)

- [ ] **First real counter:** Offers → Counter → pick a length (try **Custom hours**, e.g. 6) → the email's "until …" time matches the picker; the card reads "link N h left, until …". (L276)
- [ ] **First counter-back (the proof):** on the buyer's counter page, **Make a counter-offer** → PayPal hold → you get "<name> countered back" (email + text) → the Offers card shows **Counter-offer · round 2** and "Name $A → You $B → … (L277)
- [ ] **Change deadline:** on a live counter or Available link, change it with the email box ticked → buyer email has a fresh link (old one stops); unticked → same link, no email. On an expired one, **Reopen link**. Remote Sale invoice … (L278)
- [ ] **Check-up ~Mon Dec 14 (2026-12-14), Claude, read-only:** `product_offers` rows with `round > 1` and their outcomes (accepted / countered / declined / expired), and how many links were reopened. **Rule:** counter-backs accepted … (L279)

### 2026-11-27 (4) — 📷 Text Deals "Load failed" on iPhone: photos now shrunk before upload; certificate cap 5 → 4 … (L281)

- [ ] **First look on the iPhone (the proof):** Admin → Text Deals → New text deal → **Add photos** → pick 2–3 full-size camera photos (not screenshots). Expected: "Uploading 1 of 3…", then "3 photos saved." — no "Load failed". Then … (L286)
- [ ] **Nothing else to do for the scan:** every other upload spot already shrinks or bypasses Netlify (list in the CHANGELOG entry). The only change a customer could notice: a certificate file over 4 MB (was 5 MB) gets "too large (4 … (L287)

### 2026-11-27 (1) — 📱 Admin order page zoomed out on iPhone after ✎ Edit order — FIXED, LIVE (pushed 11-27, … (L289)

- [ ] **First look on the iPhone (the last word):** open an order → ✎ Edit order → Save (and once → Cancel) → the order page should fill the screen with no blank strip and no pinch-out room. If Safari still holds an old zoom from … (L294)

### 2026-11-26 (6) — 📱 Menu toggle: icon only below 430px, worded MENU / CLOSE from 430 to 1279px — PUSHED + … (L296)

- [ ] **First look after deploy:** the owner's iPhone (likely below 430 → three lines) and an iPad / wide phone (MENU / CLOSE pill, gold while open). Checked only in headless Chrome so far. (L301)

### 2026-11-26 (5) — 📍 Get Directions in the phone/tablet menu + beside Call on /contact — PUSHED + DEPLOYED … (L303)

- [ ] **First look after deploy:** on the iPhone, open the menu → "Get Directions" under Text Us opens Maps; on the computer, /contact shows Call and Get Directions side by side at the top. (L308)

### 2026-11-26 (4) — 📱 Site header: three-line menu icon + ES/EN at every width — PUSHED + DEPLOYED … (L311)

- [ ] **First look on the owner's iPhone after deploy:** ES at the top, three lines open the menu and turn into an X, the X closes it; a Spanish page shows EN. With something in the cart, the "1" sits clear of the three lines. Checked … (L316)
- [ ] **Check-up ~Thu Dec 10 (2026-12-10):** in GA4 (or Admin → Insights if it carries it) compare /es page views from phones for Nov 27 – Dec 9 against the two weeks before. **Rule:** up or flat → keep; noticeably down AND phone menu … (L317)

### 2026-11-26 (2) — ✍️ Chris signature block on every email he signs — PUSHED + DEPLOYED (owner-reported … (L319)

- [ ] **First look after deploy (owner's phone):** Email Campaigns → Test email as "Chris" (block above the unsubscribe line; address + website centred on two lines), and the next thank-you that goes out. Check the logo shows (Gmail / … (L324)
- [ ] **Translator:** Spanish block line "Llame o escriba al (239) 404-8505" (draft; owner kept it 2026-11-26 (3)). Since the small-phone fix it fits on one line from 360 px up; if the translator lengthens it, re-measure the invoice at … (L325)
- [ ] **First look on a small Android phone (360 px) after deploy** — 2026-11-26 (3): the card should be the same height as on an iPhone, NAPLES ESTATE JEWELRY on one line. Checked only in headless Chrome so far. (L326)
- [ ] **Optional (owner's call):** the site pages `OfferCheckoutClient.tsx` and `PayInvoiceClient.tsx` still sign the note "— Chris" (web pages, not emails — left as they were). (L327)

### 2026-11-26 (1) — ✎ Edit order: full control on paid orders + tax that follows every change + "Mark Refunded" … (L329)

- [ ] **Owner: fix NEJ-20261124-LL8G0 (Dennis Gray)** in ✎ Edit order: price **2200**, tick **Bullion — no sales tax** (tax shows $0.00 at once), Paid by Cash **800.00** + Zelle **1,400.00**, Refunded **0** → "What will change" lists 6 … (L334)
- [ ] **First look (Claude in Chrome on "verify it live"):** read Dennis's order after the owner's save (Paid, tax $0.00, Paid by Cash $800 + Zelle $1,400, Change history entry). ⛔ Don't save edits on a real order just to test. (L335)

### 2026-11-25 (5) — "inside Sharon Lynch Collections" removed from the site, emails and receipts — BUILT + … (L352)

- [ ] **Owner: push** (the same one push as the block below — nothing extra). (L356)
- [ ] **After the deploy (optional look):** `/about` reads "… look for the Naples Estate Jewelry sign."; the footer / `/contact` / `/card` show the address with no second line; a pickup order's invoice email shows the address + hours … (L357)
- [ ] **naplesantiquesllc.com (separate project, owner's call):** names Sharon Lynch Collections on home, About, Antiques and in the footer of most pages (13 source files in `…\Documents\NaplesAntiquesLLC\src`) — there it describes the … (L364)

### 2026-11-25 (1) — Follow-ups: Rob's blend + AI-written opening + "Note for the thank-you email"; Customer … (L367)

- [ ] **Owner, the note:** next buy receipt → "Receipt saved" → **Note for the thank-you email** → type → Save note. Print a copy (or Print Station): the note must NOT be on it. Within ~15 min that person's opening in Upcoming uses it. (L376)
- [ ] **Owner, optional test send (after the push):** Admin → Follow-ups → People → open a person (yourself if you are on a receipt / paid order, or a customer you're fine thanking) → **Send a thank-you now**. No age limit (only … (L377)
- [ ] **Owner, the iPad:** New receipt has no "Customer input mode" button any more. Nothing else to do. (L378)
- [ ] **Translator:** the Spanish fixed parts (review ask, the "Si le surge alguna pregunta…" line, help box, cards, "y el equipo de…") with the other open Spanish reviews. (L379)
- [ ] **Check-up ~Wed Dec 9, 2026 (Claude, read-only, with the Dec 8 follow-ups check-up):** `select opening_source, count(*) from follow_up_messages where step = 1 and created_at >= '2026-11-25' group by 1;` and read the `body_text` … (L380)

### 2026-11-24 (11) — Admin → Orders: "✎ Edit order" + "✎ Fix name" + Change history — BUILT + STAGED, not … (L382)

- [ ] **Owner: push** — HELD by the owner until more changes (2026-11-24 (12)). The same push carries the staged Follow-ups fixes (10) and the "Email bounced" label. No env vars, no IndexNow. (L387)
- [ ] **Owner, first use (after deploy): Mary Conversano's order NEJ-20261121-EPKAU → "✎ Fix name" on the chain → "Marco Bicego Lariat Chain & Bracelet" → Save name.** Expected: the page reloads with "Item name corrected"; the Items … (L388)
- [ ] **Owner, Tina Soriano (optional):** when you have her right email, her order → ✎ Edit order → Email → Save. She moves on the Buyers list; People in Follow-ups then shows the new address (Send a thank-you now from there if you … (L389)
- [ ] **Check-up ~Tue Dec 8, 2026 (Claude, read-only, with the follow-ups check-up):** `select source, money_changed, count(*) from order_changes group by 1, 2;` and, for any `money_changed`, that order's `subtotal − discount + …` (L390)

### 2026-11-24 (9) — Admin → Follow-ups (thank-you emails to sellers + shop buyers) — BUILT + STAGED, not pushed; … (L392)

- [ ] **Owner: push** the staged follow-ups fixes (sturdier sweep, trailing-dash item names, Spanish item titles). No SQL, no env vars. Before Wed Nov 25 10 AM if Ronal Lopez's Spanish email should name his chain in Spanish. (L398)
- [ ] **Owner, first look (right after deploy):** Admin → **Follow-ups**. Expected: Upcoming lists the buy receipts / paid orders with an email from the last 14 days, each "Wed … 10:00 AM" or "Waits for …". Open **Preview** on one — … (L403)
- [ ] **Owner, wording:** Edit emails → read step 1 English for Sellers and Shop buyers; change anything ("treated fairly", "families in Naples"). → translator: the Spanish versions (all four) with the other open Spanish reviews. (L404)
- [ ] **Check-up ~Tue Dec 8, 2026 (Claude, read-only):** `select audience, status, count(*), count(review_clicked_at) from follow_up_messages group by 1, 2;` + `select jobname, active from cron.job where jobname = …` (L405)
- [ ] **Later, owner's call:** turn on a step 2 (switch on the card) once step 1 has run a few weeks. (L406)

### 2026-11-24 (6) — "Bullion — no sales tax" box on every Instant Sale item (In-store, Remote, Trade-in) — BUILT … (L408)

- [ ] **Owner, first real bullion sale:** Instant Sale → In-store → describe the piece (e.g. "1 oz Gold Maple Leaf · .9999"), Metal Gold / Silver / Platinum, tick **Bullion — no sales tax**. Expected: the total drops by that item's 6%, … (L414)
- [ ] **Owner: one line from the accountant** on pick 3 (a mixed shipment taxes only the non-bullion share of the shipping charge). If they say tax all of the shipping, change `inStoreTotals` in `lib/in-store-sale.ts` (one line: … (L415)
- [ ] **Check-up ~Tue Dec 8, 2026 (Claude, read-only):** `select o.order_number, o.subtotal, o.shipping_fee, o.tax, oi.title_snapshot, oi.price_snapshot from order_items oi join orders o on o.id = oi.order_id where oi.tax_free_bullion …` (L416)

### 2026-11-24 (3) — Order page: "Send customer shipping updates" box (automatic delivery emails on/off per … (L424)

- [ ] **Owner, first look:** any shipping order → Mark Shipped (or Edit Shipping Details on a shipped one) → two boxes under Tracking Number. On the Delivery line: "Shipping updates on" + Turn off. Untick only when you do NOT want the … (L430)
- [ ] **Check-up ~Sat Dec 5, 2026 (Claude, read-only, with the other Dec 5 check-ups):** `select delivery_emails, count(*) from orders where fulfillment_status = 'shipped' group by 1;` and, for any `false` order, `order_tracking` shows … (L431)

### 2026-11-23 (1) + 2026-11-24 (4) — `/magnet` landing page (truck photo · hello · Free Evaluation / Call / Text … (L435)

- [ ] **Owner: push + deploy** — ⛔ this push now turns the page ON (the printed magnets open it). It rides with the 2026-11-24 (1) + (3) blocks above (run the (3) SQL first). IndexNow not needed (noindex). Staged 2026-11-24 (4): … (L441)
- [ ] **After it is live:** Claude checks production `/magnet` + `/es/magnet` (200, `noindex`); owner scans a real magnet on the iPhone (arrow shows, bobs, fades on scroll; Text opens with "I saw your truck"); Admin → Insights → Car … (L442)
- [ ] **Owner → translator:** the page's Spanish (hello, "Agendar Tasación Gratuita", "vi su camioneta", "Ver más abajo") with the other open Spanish reviews. (L443)
- [ ] **Check-up ~2 weeks after live (Claude + owner):** Insights Car magnets scans per week vs before; the owner says whether "I saw your truck" texts / calls came. **Rule:** scans keep coming and some contact → keep; scans but no … (L444)
- [ ] **Later, optional:** once live ~2 weeks, `/api/magnet` and the `/free-evaluation` car-magnet cookie flag are unused — remove only on the owner's yes. (L445)

### 2026-11-22 (2)–(4) — Spanish subscribers + Spanish inquiry email + Pickup↔Fulfillment sync — ✅ SQL RUN + … (L455)

- [ ] **Owner: your Spanish-speaking customer** → Admin → Subscribers → Edit his row → Language **Español** → Save. From then on his texts and emails are Spanish. (A new "reply SÍ" text is NOT sent — he is already confirmed.) (L461)
- [ ] **Owner, first Spanish deal:** Preview → read the Español box (correct anything) + the Spanish pictures under the English ones → **Test in Español** to your cell → Send (the button shows the English / Español split). Then Mark … (L462)
- [ ] **Owner, first email with Spanish subscribers:** Translate to Spanish → Preview Español → Send Test (two emails arrive: English + Español) → Send. (L463)
- [ ] **Owner → translator:** the Spanish text messages (`lib/text-alerts/messages.ts`: confirmation, opt-in, help, opt-out, ¡Es suya!, spoken-for, deal labels) and the email footer (`lib/marketing-email-html.ts`), with the receipts' … (L464)
- [ ] **Check-up ~Sat Dec 5, 2026 (Claude, read-only, with the other Dec 5 check-ups):** `select locale, sms_status, count(*) from homepage_subscribers group by 1, 2`; `select count(*) from text_deals where card_path_es is not null`; … (L465)
- [ ] **11-22 (3) Spanish inquiry email — first look after the push (owner):** send the Free Evaluation form once from `/es/free-evaluation` with your own email → the confirmation should read "Recibimos su consulta sobre: Solicitud de … (L466)
- [ ] **Later, owner's call — Supabase account emails in Spanish** (confirm sign-up, reset password): one English template in the Supabase dashboard (Authentication → Email Templates), sent through Resend SMTP. Spanish would mean a … (L467)

### 2026-11-22 (1) — Log Pickup: email the pickup copy to the order's email, a different email, or both — ✅ … (L469)

- [ ] **Owner, first real use (or a test pickup on a test order):** Log Pickup → tick **To a different email** → type your second address → leave the order email ticked → finish. Check: both emails arrive (separately); the order's … (L474)
- [ ] **Check-up with the ~Sat Dec 5 pickup check-up (Claude, read-only):** `select p.emailed_to, o.customer_email from order_pickups p join orders o on o.id = p.order_id where p.emailed_to is not null and p.emailed_to <> …` (L475)

### 2026-11-21 (6) — Spanish receipts (Spanish emails + printouts for Spanish customers; Print in English | … (L477)

- [ ] **Owner, first look (after deploy):** open any order → Customer card now has **Language: English | Español** → pick Español → "Email Receipt · Español" → the preview is Spanish (send it to yourself if you want to see it arrive). … (L482)
- [ ] **Owner → translator or attorney:** review the Spanish **pickup statement** (`PICKUP_STATEMENT_ES`, `lib/order-pickup.ts`) and the **tax-exempt line** (`exemptReceiptLineEs`, `lib/order-language.ts`) — like the buy receipt's … (L483)
- [ ] **Check-up ~Sat Dec 5, 2026 (Claude, read-only, with the trade + pickup check-ups):** `select customer_language, count(*) from orders where created_at > '2026-11-22' group by 1`. **Rule:** any `es` → open one and check its Email … (L484)

### 2026-11-21 (5) — Trade-in sale (gold traded toward a purchase: buy receipt + sale on one screen, one save, … (L486)

- [ ] **Owner, first real trade (or a $1 test on yourself, then void both):** Instant Sale → Trade-in sale → fill the receipt as usual → pick the piece → check the difference → Save & print both. Check: the buy receipt says "Trade-in … (L491)
- [ ] **Owner → accountant:** does Florida tax only the difference on a trade-in (§212.09)? Today the sale is taxed on the full price. Since 2026-12-20 (3) the owner can tick it per item; the question is now item 2 of that block. (L492)
- [ ] **Check-up ~Sat Dec 5, 2026 (Claude, read-only, with the pickup check-up):** count orders with `payment_response->trade` and buy receipts whose first payment is `trade_credit`; each pair must name the other (order number on the … (L493)

### 2026-11-21 (3) — Email History viewer (click a sent email → see it as it went out; order page + buy receipts) … (L495)

- [ ] **Owner's first look:** open any order with emails → click a row in Email History. An email sent BEFORE the push shows with "⚠ Rebuilt from the order as it is now…" (automatic delivery emails say they cannot be rebuilt). Then … (L501)
- [ ] **Check-up ~Sat Dec 5, 2026 (Claude, read-only, with the pickup check-up):** count `order_emails` rows since the push with `body_html` null. **Rule:** 0 → close; any → which sender skipped `logOrderEmail` (the wiring test should … (L502)

### 2026-11-21 (2) — Local Pickup log + pickup sheet (Log Pickup · ID photo + AI fill · finger or paper signature … (L504)

- [ ] **Owner, first try on the iPad AND the iPhone before a real customer** (Chromium cannot prove Safari touch): open a Local Pickup order → Log Pickup → Use webcam on your own license (Fill from ID should fill ID type + last 4) → … (L510)
- [ ] **Owner: the Print Station** — Send to Desktop Printer once; the desktop prints both copies WITH the ID photo + signature (the station fills the private pictures; it must be signed in as before). (L511)
- [ ] **Check-up ~Sat Dec 5, 2026 (Claude, read-only):** count `order_pickups` rows + `sign_method` split + rows with `id_photo_path` null; ask the owner. **Rule:** ≥ 1 real pickup and happy → close; 0 → ask whether a pickup came up … (L512)

### 2026-11-19 (7) — Delivery emails: one-time "expected delivery date" email (4-email plan) — LIVE; ✅ first UPS … (L514)

- [ ] **First package shipped after 1 + 2 = the test:** once USPS accepts it, the order's Delivery line shows "In transit · expected Tue, Nov 24" and "Expected-date email: sent"; the customer gets "Your order … is expected …". Order … (L520)
- [ ] **Check-up ~Thu Dec 10, 2026 (Claude, read-only), or after 3 packages:** rule in `CHANGELOG.md` 2026-11-19 (7). **Partly done 2026-12-12 (read-only in Chrome):** 2 tracked packages so far. **UPS** NEJ-20261211-F24TE (Larry … (L521)
- [ ] **Check-up Mon Dec 14, 2026 (Claude, read-only, Chrome):** same Delivery line. **Rule:** "expected …" + "Expected-date email: sent" → EasyPost relays USPS dates with a lag; note the lag here and keep waiting for 3 USPS packages … (L540)
- [ ] **FedEx (noticed 12-12, owner's call, nothing broken for a customer):** NEJ-20261211-W5KRI (Emilio Yarad, FedEx 798314104788, customer's own label, shipping updates OFF) → Delivery line "Could not register this tracking number: … (L541)

### 2026-11-19 (2) — Buy receipts for Spanish-speaking sellers ("Seller's copy: English / Español") — SQL RUN + … (L543)

- [ ] **Owner: the Spanish statement** (`BUY_RECEIPT_ATTESTATION_ES` in `next-app/src/lib/buy-receipt-language.ts`) is Claude's translation → have your attorney or a certified translator approve it; send any new wording and Claude … (L549)
- [ ] **Owner's first real use:** pick **Español** on a Spanish seller's receipt → the seller's copy prints in Spanish, the shop copy has the Spanish statement under the English one. With an ID photo, 2 items now take a second sheet … (L550)
- [ ] **Check-up ~Thu Dec 10 (Claude, read-only):** count `seller_language = 'es'` receipts since 11-19 + ask the owner. Rule: 0 → look again ~Jan 10; ≥1 and happy → close; wants the seller to pick on the customer screen → offer it … (L551)

### 2026-11-18 (14)–(17) — Dated check-ups RUN (read-only, nothing changed): what now waits on the owner (L554)

- [ ] **Owner's read:** more sellers / walk-ins at the counter since Oct 28 (Sellers $45, pins)? The numbers say keep either way; the answer only matters if it is "fewer". (L560)
- [ ] **Still open, dated:** ~~Competitors ~Sat Nov 21~~ RUN 11-22 → keep, next ~Jan 2 (`CHANGELOG.md` 2026-11-22 (6)); Spanish keywords ~Nov 27; `/contact` title ~Nov 26; `/guides` ~Nov 26; "How did you hear" ~Nov 28; marketplace … (L562)

### 2026-11-18 (8)–(12) — iPhone "double stutter" at the hero's first transition: FIXED + confirmed smooth by the … (L565)

- [ ] **Owner: push + deploy 11-18 (12)** (readout removal; no SQL, no env vars). After that `?heroDebug=1` does nothing. Then this block is closed. (L567)
- [ ] **Owner, iPhone (portrait):** close every homepage tab → open `https://naplesestatejewelry.com/?heroDebug=1` (capital D) → don't scroll or tap for 30 s (a small "Recording hero…" badge counts down) → **Copy report** → paste it to … (L573)

### 2026-11-18 (2) — Admin → Orders: delete eBay / Etsy sales from the site (row Delete + bulk checkboxes → … (L592)

- [ ] **Owner, first use (the real check — Claude cannot sign in to the admin):** Admin → Orders → tick the old eBay / Etsy sales that have nothing to do with the site (or the header box to tick all shown, then untick the ones to keep) … (L598)
- [ ] **Check-up ~Wed Dec 2 (Claude, read-only):** count `marketplace_sale_events` rows with `deleted_at` / `purged_at` set, and check that none of the forever-deleted orders has a NEWER duplicate row (same `channel` + … (L599)

### 2026-11-16 (5) — Instant Sale: split payment (In store + Remote "Record payment") — DEPLOYED (owner, 11-16); … (L601)

- [ ] **Owner, first real split sale:** Instant Sale → In store → **＋ Split payment** → e.g. cash + the rest on Zettle → Record & print receipt. Check: the paper receipt lists each payment under "Paid by"; the order reads *In store · … (L606)
- [ ] **Check-up ~Mon Dec 14 (Claude, read-only):** count orders with `payment_method in ('in_store_split','remote_split')` and read one's `payment_response->payments`. **Rule:** ≥ 1 and the parts add up to `total` → close this block; … (L607)

### 2026-11-16 (2) — Lead emails → info@ (were going to the owner's personal Gmail) — DEPLOYED (owner, 11-16 … (L610)

- [ ] **Owner, first real lead after the deploy:** the "New inquiry …" / "New website message …" email arrives at **info@naplesestatejewelry.com** (and no longer at the Gmail). Nothing else on the site emailed that Gmail (sitewide … (L615)

### 2026-11-10 (2) — Check Availability pieces: "Inquire" chip + one-label "Check Availability" button + no … (L627)

- [ ] **Owner: push + deploy.** No SQL, no env vars. No IndexNow needed (no wording a search engine reads changed beyond the button row). (L631)
- [ ] **Owner, after the deploy (phone):** Shop → Sort **Newest arrivals** → the Nicolis Cola necklace shows a gold **INQUIRE** chip and a one-line **CHECK AVAILABILITY** button; every other card shows **ADD** (not "ADD TO CART ADD"). … (L632)

### 2026-11-09 (1) — "Photos are a first look" wording (free evaluation form, out-of-area note, FAQ, appraisal, … (L643)

- [ ] **Check-up ~Wed Dec 9, 2026** (Admin → Inquiries, 30 days after the deploy vs the 30 days before): count submissions marked **Outside SWFL** (red chip) and local ones. **Decision rule:** out-of-area down and local steady → keep; … (L649)

### 2026-11-08 (1) — Admin → Messages: collapsed rows that open to labelled lines (like the owner email) — … (L651)

- [ ] **Owner, first look (the real check — Claude could not sign in to the live inbox):** Admin → Messages → every row collapsed → click a recent contact message and a lead (inquiry): Name / Phone / Email / Location / Preferred … (L656)

### 2026-11-05 (4) — Check Availability (ask first, no payment → 48-hour Buy link or "sold") — SQL RUN + DEPLOYED … (L658)

- [ ] **Owner, first use:** Admin → Products → edit a partner piece → tick **Confirm availability first** → Save. Expect the "Check first" chip in the table and, on the item page, **Check Availability** in place of Add to Cart. (L664)
- [ ] **First real request (the check — nothing has run against the live database yet):** expect your email + text, the card in Admin → Offers. **Available — send Buy link** → the buyer's "Good news" email; they pay through it → normal … (L665)

### 2026-11-05 (2) — Delivery tracking emails (Shipped → Out for delivery → Delivered via EasyPost) — CONNECTED … (L668)

- [ ] **First real shipment (the check — nothing has been tested against EasyPost yet):** Mark Shipped with the USPS number → the order's Fulfillment box shows **Delivery: Label created / In transit** within seconds (press **Check …** (L677)

### 2026-11-02 (2) — Subscribers: Edit any row + Combine an email row with a text row — SQL RUN + DEPLOYED … (L680)

- [ ] **Owner, first use — the customer on two rows:** Admin → Subscribers → Edit on their EMAIL row → type their number → Save → the box offers Combine → Combine. Expect ONE row, Both · Confirmed (or Pending YES if it was pending), … (L686)

### 2026-11-02 (1) — Add Subscriber can sign a customer up for text deals — DEPLOYED (owner, 11-02 (3)); ◻ first … (L688)

- [ ] **Owner, first use:** Admin → Subscribers → Add Subscriber → type the customer's mobile number, tick "Sign them up for text deals.", Add. Expect the green "Reply YES text sent to …" line in the box and the row as **Text · Pending …** (L693)

### 2026-11-01 (15)–(18) — ONE push: /sellbymail trust redesign (12) + Google logo once per section (13)–(15) + … (L695)

- [ ] **Owner, optional:** on the phone, look at the homepage reviews line and the `/card` gold "Leave a [G] Review" button (pill). (L700)

### 2026-11-01 (14) — Google logo ONCE per section — plan approved ("looks good" + J on a pill) and BUILT in (15) (L703)

- [ ] **Owner:** yes / changes to the plan: A homepage reviews section → the rating line only (cards + note back to the word) · B /sellbymail → 2: the rating line under the intro + the white pill on the dark panel (panel link, featured … (L707)

### 2026-11-01 (12) — /sellbymail trust redesign — DEPLOYED (owner, 11-01 (18)) (L717)

- [ ] **Owner, optional:** open `https://naplesestatejewelry.com/sellbymail` on the phone and swipe the reviews band once. (L722)

### 2026-11-01 (9)–(11) — UNLISTED "Sell to Us by Mail" page `/sellbymail` (+ option B images) — DEPLOYED (owner) … (L725)

- [ ] **Owner:** the link to send (lowercase only): `https://naplesestatejewelry.com/sellbymail` (Spanish: `https://naplesestatejewelry.com/es/sellbymail`). ⛔ Never post it publicly or link it from the site. (L730)
- [ ] **Owner, first use:** the first photo-form request from the page should arrive as **"Sell by Mail Request"** (email + Admin → Inquiries / inbox "Sell-by-mail request from …"). (L731)

### 2026-11-01 (3)–(4) — "★★★★★ 50+ Google reviews · All five stars" (admin-editable) + 51 reviews — DEPLOYED … (L742)

- [ ] **Owner:** Admin → Settings → **Google Reviews** → Save once (stores 51). From then on: when Google shows more, type the exact number → Save (the site says the number rounded down: 51 → 50+, 60 → 60+). **Untick "Every review is …** (L748)
- [ ] **Check-up ~Jan 2, 2027 (Claude, read-only, owner's Chrome):** Google Maps histogram still all 5★ and ≥ the saved count → nothing; a lower-star review → owner unticks the box; new written reviews since 11-01 → paste them into … (L750)

### 2026-11-01 (2) — Social links with official logos (homepage band, footer row, Contact, About, business cards, … (L752)

- [ ] **Owner (optional):** tap each logo on a phone once — Instagram / Facebook / TikTok / Nextdoor should open your own page (TikTok `@naples_estate_jewelry`, Nextdoor `naples-estate-jewelry-naples-fl`). (L758)

### 2026-11-01 (1) — eBay Best Offer MINIMUM per item — DEPLOYED (owner) 11-01, SQL run; ◻ items 3–5 (L761)

- [ ] **Owner, first use:** open a Live + Offer item → eBay section → Minimum offer → e.g. Percent off asking price 10 → **Save minimum** → the line under the button should read "Minimum saved. eBay confirmed it: the listing now … (L767)
- [ ] **Claude, after the deploy (read-only, on request):** check one scheduled price push in Settings → eBay sync log moves a minimum item (`price_push` ok) and the item's eBay auto-decline follows the new price. (L768)
- [ ] **Later (owner said yes, after this works):** the bulk Products → Actions → "Allow offers on eBay" also sets a minimum, one item at a time. (L769)

### 2026-10-31 (20)–(21) — Item trade-in price: "% off asking price" + "$ off asking price" — **DEPLOYED (owner), … (L771)

- [ ] **Owner:** open one item → tick "Override customer special pricing" → Override Type "Percent off asking price" → 20 → the preview shows asking − 20% → Save → its product page's "pay as little as" line matches (allow ~5 min). Then … (L777)

### 2026-10-31 (7)–(10) — Vehicle magnets + business cards: `/magnet` 302, scan counters (magnet, /card, … (L794)

- [ ] **Owner's call — the cookie notice on a first visit** covers most of the photo on the first phone screen until tapped (every magnet scanner is a first visit). Options: leave it (it disappears after one tap), or hide it for … (L800)
- [ ] **Owner:** Admin → **Insights** → three rows (Car magnets · Chris's business card · Kitt's business card), all 0, and three "No scans yet" blocks (or "Counter not set up yet" if the SQL hasn't run). Then scan a magnet and your … (L801)
- [ ] **Claude, after the deploy:** `npm run indexnow` for `/free-evaluation` + `/es/free-evaluation`; open `https://naplesestatejewelry.com/magnet` at phone size → screenshot (photo on the first screen, pinned Call bar) for the owner. (L802)
- [ ] QR artwork: encode `https://naplesestatejewelry.com/magnet` (apex, not www). Method in memory `reviews-page-and-card-buttons` (segno, error level H, decode-test). (L807)

### 2026-10-31 (3)–(5) — "NEJ Competitors - Search" (id 24417990404) ENABLED 10-31 ~12:40 PM — account … (L809)

- [ ] **Owner:** approve / edit the names and the wording → Claude builds it PAUSED (passkey may be needed for the budget) → owner reads it → "enable". (L825)

### 2026-10-31 (1) — Call buttons beside a Text button say only "Call" (homepage, `/free-evaluation`, … (L827)

- [ ] **Owner:** push + deploy (it also carries the staged 10-30 `HOURS` fallback change). (L833)
- [ ] **Check-up right after the deploy (Claude, curl):** `/`, `/es`, `/free-evaluation`, `/sell/naples` show *Call Chris →* / *Call Chris* / *CALL (239) 404-8505* and no "call or text" button label. Decision rule: any old label still … (L834)

### 2026-10-30 (5) — GBP Offer renewed through Dec 31 (Published); hours Update post PUBLISHED (L836)

- [ ] **Check-up ~Thu Jan 1, 2027:** the Offer ends Dec 31 — Edit → End date forward again (same wording), or let it lapse if the free-evaluation page's calls have moved elsewhere. (L843)

### 2026-10-30 (4) — Store hours **10 AM–4 PM Mon–Sat, Sunday closed** — site LIVE, 7 listings saved; check-up … (L845)

- [ ] **Owner's calls:** (a) ✅ DECIDED 2026-10-30 — owner: *"Leave 10–5"* — the contact-form appointment window stays **10 AM–5 PM** (`appointment-request.ts:100`) even though the showroom closes at 4; ⛔ don't re-propose trimming it. … (L851)

### 2026-10-29 (10)–(11) — `/contact` title "Contact Us & Request an Appointment" — DEPLOYED 10-29 (owner); only … (L856)

- [ ] **Check-up ~Nov 26, 2026 (Search Console → Performance → Pages → `/contact`, last 28 days vs the 28 days before the deploy):** if clicks fell by more than half AND impressions held, the old "Submit Your Item" title was earning … (L862)

### 2026-10-29 (7)–(8) — "🎁 This is a gift" at checkout — DEPLOYED 10-29 (owner ran the SQL first); first real … (L864)

- [ ] **First real gift order (watch for it):** Admin → Orders → the order shows **🎁 Gift**, *Ship To (Gift Recipient)* and the message → **Print Gift Slip** (pop-up) → print it and put it in the box instead of the priced receipt. In … (L872)
- [ ] **Later, owner's call:** gift wrap (not offered); the gift box on offers / counter Buy-now / `/pay` links. (L873)

### 2026-10-29 (5)–(6) — "Request an appointment" on the contact form (month-by-month calendar, up to 12 months … (L875)

- [ ] **One real request from your phone (owner):** `/contact` → tick *I'd like to request an appointment* → tap › to a later month → pick a day + a time → Send request. Check the email subject starts *📅 Appointment request — …* with … (L882)
- [ ] **Later, owner's call:** the same box on the product *Inquire about this item* form ("I'd like to see it in person") once this one is in use. (L883)

### 2026-10-29 (3)–(4) — Make an Offer hold step on the new pay box — DEPLOYED 10-29 (owner); first real card … (L885)

- [ ] **First real card offer (watch for it, no test needed):** Admin → Offers shows it Open with the hold; PayPal Activity shows an **authorization** (not a payment). If a buyer reports a decline: Netlify function log → filter `PayPal …` (L892)
- [ ] **Wallet test, when convenient (owner + Claude) — decides Apple Pay / Google Pay on offers:** owner makes a small offer (e.g. $1 under a cheap piece's price) from the iPhone in Safari. Today it can only be PayPal or card — so … (L893)

### 2026-10-29 (1)–(2) — "How did you hear about us?" on Order Received — LIVE 10-29 (owner ran the SQL, pushed + … (L895)

- [ ] **Owner — first real order:** Admin → Orders → open it → Customer card → **Heard About Us** shows their answer (nothing if they skipped). (L903)
- [ ] **Check-up ~Sat Nov 28 (Claude reads, owner decides):** how many paid orders carry an answer (Supabase: `select heard_about, heard_about_other, count(*) from orders where payment_status = 'paid' and created_at > '2026-10-29' …` (L904)

### 2026-10-28 (15) — Payment processor: keep PayPal (no Stripe / Shop Pay) — the owner's calls (L906)

- [ ] **Owner:** PayPal → Account Settings → Business information shows **Naples Antiques LLC** + the EIN (Business account, not personal); same for Zettle. Also (10-28 (19)): the OTHER PayPal login in the owner's Chrome showed "Your … (L910)
- [ ] **Owner's call — build option:** PayPal Advanced Checkout (card fields on our page, Apple Pay, Google Pay, 2.89% + $0.29). First step is the owner's: PayPal Developer / business account → request "advanced credit and debit card … (L911)
- [ ] **Owner's call:** turn Pay Later back on? (4.99% + $0.49; buyer pays in 4 or monthly.) Off today on purpose or by default — reason not recorded. (L912)

### 2026-10-28 (13) — Joey Windsor's order: two PayPal card declines, then paid — nothing to fix on our side; … (L914)

- [ ] **Owner (optional):** move `NEJ-20261028-V3F0U`, `-I97MU`, `-SFO4E` to the Recycle Bin with **"Yes, Move to Recycle Bin"** ONLY. ⛔ Never **Cancel Order**, **Restore item to inventory** or "…and return to inventory" on them: each … (L918)
- [ ] Optional: the exact decline code is in PayPal (Activity, or support with debug IDs `0d176d3517649` / `cdfdc47412b3e`). (L920)

### 2026-10-28 (11) — Diamond guide polish (hero padding, centred chart hint, clarity abbreviations) — BUILT + … (L922)

- [ ] **Owner:** push + deploy. (L929)
- [ ] **Owner — on the phone after the deploy:** the hero has space above the breadcrumb and below the Call button; the chart's "Tap a grade to read it." sits centred; tap VS1 → *"VS1 Very Slightly Included 1"* first, then the line. (L930)

### 2026-10-28 (6)–(7) — Google Ads: five ranked recommendations — #1 budget APPLIED 10-28 (check-up ~Nov 11); … (L955)

- [ ] **Experiment: Estate group → `/free-evaluation`** (50/50, 4 weeks) via Campaigns → Experiments → Custom experiment on NEJ Sellers, change only the Estate ad group's final URL in the trial. Keep if the trial arm's conv rate (call … (L960)

### 2026-10-27 (12) + 2026-10-28 (1)–(2) — Diamond guide `/diamond-buyers/what-is-my-diamond-worth` + the … (L967)

- [ ] **Owner — at the counter (phone or iPad):** open `naplesestatejewelry.com/diamond-buyers/what-is-my-diamond-worth#color-clarity-chart` — it should land on the chart: 23 color chips D–Z, then one line per grade; the clarity list … (L974)
- [ ] **Owner — a read of the page itself** (phone): anything you say at the counter that is missing, or a line to cut. Claude edits, re-gates, re-stages. (L975)

### 2026-10-27 (10) — NEW `/guides` index page + About menu / footer links — DEPLOYED 10-28; IndexNow + Search … (L980)

- [ ] **Owner — on the phone:** About ▾ → Guides → the seven cards → tap one → the guide opens; the footer's Company column shows Guides. (L986)
- [ ] **Check-up ~Wed Nov 26 (Claude, read-only, desk Chrome):** Search Console → Pages: `/guides` impressions/clicks (few is normal — a destination page), and the seven guides' impressions Oct 28 – Nov 25 vs Sep 30 – Oct 27. Rule: if … (L988)

### 2026-10-26 (7) — Google Ads "free evaluation" changes APPLIED — **check-up ~Mon Nov 9** (2 weeks); reverse … (L1022)

- [ ] Separately noticed 10-26: Gold 2 headline **"Buying 10K, 14K, 18K Gold"** vs the site's "8k–24k" since 10-25 (28) — an "ad says what the page says" mismatch; owner's call to change it to "Buying 8K to 24K Gold" at the Nov 9 read. (L1041)

### 2026-10-26 (1) — In-store sale receipts print on the desktop Print Station — **DEPLOYED (owner, 10-26), SQL … (L1053)

- [ ] **Owner — on the desktop PC:** reload the Print Station window once (click in it, press F5 / Ctrl+R) so it picks up the new version. It should still read *Ready* / *Connected*. (L1059)
- [ ] **Owner — on the laptop:** Instant Sale → In-store sale → a real sale (or a test: a **Not listed** item at $1, so no listing is marked sold, then delete it from Orders) → **Record & send to desktop printer** → the screen reads … (L1060)

### 2026-10-25 (29) — Reviews band on product pages (grid gone); stops on hover, drags both ways (homepage too) — … (L1064)

- [ ] **Owner — on a computer (not the desk one — reduce-motion there keeps it still by design):** a product page → the reviews scroll by themselves; mouse over → stop; click-hold-drag left/right → moves; let go → stays; mouse away → … (L1069)
- [ ] **Owner — on the iPhone / iPad:** swipe the reviews left/right; they pause and start again a few seconds later; swiping up/down still scrolls the page. (L1070)

### 2026-10-25 (27) — Product page: 2000px+ uses the SAME layout as 1280–1999px — **DEPLOYED (owner)**; ◻ item 2 … (L1086)

- [ ] **Owner — on the wide screen (zoomed out as in the screenshot):** a product page → Notes and Shipping / Condition / Payment sit right under the photos; the three badges run full width below both columns — same as at normal zoom. (L1091)

### 2026-10-25 (26) — Shop Sort + "Per page" open lists styled to match the site (Option B, computers only) — … (L1095)

- [ ] **Owner — in Chrome on the computer:** `/shop` → click Sort → the list has room on the left, a gold ✓ by the current choice, a gold highlight under the mouse; pick one → the shop re-sorts. Bottom of the page → "Per page" → the … (L1100)

### 2026-10-25 (24) — "Try again" puts a photo back into its place (continues the original batch) — **DEPLOYED … (L1104)

- [ ] **Owner — on the iPad, next time a photo fails:** tap **Try again** → it lands where it was in the pick, not last. (The red notice stays until Dismiss, a new upload, or closing the editor.) (L1109)

### 2026-10-25 (21) + (22) — Listing photo upload: notice INSIDE the editor, retry at the end + original … (L1113)

- [ ] **Owner — on the iPad:** a listing → Photos → pick a big batch (10+) → under "Take photos" a box reads "Received N photos · N added." and goes away by itself. If a photo fails it stays in red with the photo's name and the reason, … (L1125)

### 2026-10-25 (19) — Listing editor photo uploads: nothing dropped silently; "Received N photos · N added" — … (L1129)

- [ ] **Owner — on the iPad:** Edit listing → Photos → choose 5–8 photos from the library → tap ✓ (grey is normal — Apple's) → the message reads "Received N photos · N added." Compare N with what you picked: fewer received = the picker … (L1136)

### 2026-10-25 (18) — Short admin fields made short (`.form-field` width layered; 15 fields) + trade-in box and … (L1140)

- [ ] **Owner — on the iPad:** Settings → Customer Trade-in Price → the box is short and the "%" sits right after it, on the same line, in both choices. While there: Settings → eBay and Etsy (the "%" boxes), Homepage carousel ("Cards … (L1147)

### 2026-10-25 (16) — Customer Trade-in Price: "% off the asking price" choice — **DEPLOYED (owner), SQL run**; ◻ … (L1151)

- [ ] **Owner — on the iPad:** Admin → Settings → Customer Trade-in Price → the box is still ticked with "Percent over melt value" chosen and 20 in it (nothing changed) → pick **Percent off the asking price** → type 20 → the example … (L1159)

### 2026-10-25 (7)–(11) — Instagram / Facebook shop PUBLISHED (product tags in reels): feed LIVE (61, hourly), … (L1163)

- [ ] First week: Commerce Manager → Catalog → Issues (rejected items), and a sold piece leaving within the hour. (L1180)

### 2026-10-25 (3) + (4) — `/shop` toolbar sort box (option B) + "Products per page" back to their original small … (L1186)

- [ ] **Owner — on the iPhone (and the iPad):** `/shop` → the Sort line reads small and bold like before; tap it → the phone's picker opens and the page does NOT zoom in; pick "Newest arrivals" → the grid re-sorts and the line says it. (L1193)

### 2026-10-24 (1) + (2) — Text Deals form: photos first, Comparable price, Metal + Purity, Size / length, … (L1200)

- [ ] **Owner — first deal on the new form:** Add photos with nothing typed (the draft appears in the list as "— · Untitled draft") → fill Price, What it is, Metal, Purity (Size, Comparable, Description if you like) → **Preview**: the … (L1208)

### 2026-10-22 (8)+(9) — Google Ads: no-extra-spend plan — steps 1–4 APPLIED 10-22 (owner's yes; `CHANGELOG.md` … (L1222)

- [ ] **Ad relevance headlines** (fixes the 7 "Ad relevance: below average" keywords): Silver ads + "Sell Silver in Naples, FL", "Silver Buyers in Naples", "Sell Silver Near You"; Gold ads + "Gold Buyers Near You", "Sell Gold Near … (L1226)
- [ ] **Diamond Jewelry ad** Average → Good (more headlines with "diamond jewelry" / "engagement ring" wording the page uses). (L1227)
- [ ] **Free assets:** callouts "Tested in Front of You" · "15+ Years Experience" · "Born & Raised in Naples" · "Walk-Ins Welcome" (all already on the site); copy the Types structured snippet to NEJ Coins. (L1228)
- [ ] **Pause `"cash for gold"`** (QS 3/10, landing page below average, 2 clicks / $4 lifetime). (L1229)

### 2026-10-22 (3) — Google Ads: recommendations from the 10-22 read — nothing applied; owner's call (L1233)

- [ ] **Optional, read-only:** Keyword Planner volumes (Collier + Bonita + Estero) for turquoise / Native American / Navajo / designer seller terms before adding any as ad keywords. (L1238)
- [ ] **Re-read at ~30 conversions** (about 3–4 weeks at the current pace): day-of-week pattern (Friday 0 of 14 so far), Max conversions question, Estate cost per conversion. (L1239)

### 2026-10-22 — `/estate-jewelry` keywords + Signed & Designer Jewelry + NEW guide … (L1241)

- [ ] **Owner — optional look on the iPhone:** the Signed & Designer cards and the guide. (L1249)
- [ ] **Later:** a photo of a real Native American piece you bought (your own photo) for the guide; Search Console in ~3–4 weeks for "turquoise", "navajo", "zuni" and designer-name queries. (L1250)

### 2026-10-21 (5) + (6) + (7) — One-page paper receipt (In-store **Record & print receipt** + the order page's … (L1254)

- [ ] **Owner — first Record & print receipt** at the counter: the print dialog opens by itself; check it is ONE page on the real printer (the printer's own margins may differ — if it spills, tell Claude the page count). (L1261)
- [ ] **Owner — an older order → Print** (Orders → the order → its invoice number): the same one-page paper. (L1262)
- [ ] **Owner — the next in-store receipt email:** "Paid in full by … on …", no shipping lines, no pickup block. (L1263)

### 2026-10-21 (2) + (3) — Admin → **Instant Sale** (In-store sale: several items, a photo each, Email copy · … (L1271)

- [ ] **Owner — first in-store sale with two items** (Admin → Instant Sale → In-store sale): add a photo to one; check the receipt email shows both items and the photo; try Email copy unticked once. (L1279)
- [ ] **Owner — first remote sale, to yourself first:** Remote sale → one item → your own email → Email invoice. Check the email (message, Pay button, Zelle line), open the link, see the pay page; **Cancel invoice** afterwards (or pay … (L1280)
- [ ] **Owner — first draft:** Remote sale → type a name → Save draft → Instant Sale shows it under Drafts → Continue (on the iPad too) → Email invoice — the draft leaves the list. (L1282)

### 2026-10-20 (3) — Buy Receipts on a phone + **no Qty** (form, paper, seller's email) — **DEPLOYED (owner, … (L1310)

- [ ] **Owner — on the iPhone:** Admin → Buy Receipts → New receipt. Check: (L1320)
- [ ] **Owner — the next real receipt:** the printed copy and the seller's email have no Qty column. (L1325)

### 2026-10-20 (2) — In-Store Sale "Paid by": **Cash App, Venmo, Store credit** — **DEPLOYED (owner, 10-20)**; ◻ … (L1333)

- [ ] **Owner — the next sale paid one of these ways:** pick the chip. The order page should say "In store · Cash App" / "Venmo" / "Store credit". (L1338)

### 2026-10-20 (1) — Admin → In-Store Sale: **Pickup or ship** + the customer's address — **DEPLOYED (owner, … (L1346)

- [ ] **Owner — the first real shipped sale.** (L1359)

### 2026-10-19 (1) — SEO: `/free-evaluation` H1 + `/estate-jewelry` eyebrow / intro / title / descriptions (EN + … (L1372)

- [ ] **Owner — optional look on the iPhone:** `/free-evaluation` — the new headline on three lines, the old one in soft gold under it; `/es/estate-jewelry` — the eyebrow on two clean lines. (L1380)

### 2026-10-18 (5) — Make an Offer, buyer's side: **"Keep an eye on your email"** + success screens start at the … (L1389)

- [ ] **Owner — first look after the deploy:** the next real offer's "We received your offer" email has the centred "We usually reply within an hour…" line. Optionally, on the iPhone: any item with offers on → Make an Offer → the hint … (L1396)

### 2026-10-18 (2) — Admin → Offers: **"Item details" dropdown** on the offer card — **DEPLOYED (owner)**; … (L1400)

- [ ] **Owner — first look:** Admin → Offers (any tab) → **Item details** on a card → the chips, Listed / Melt / Your cost and the line under them, Show all, and **Open item page ↗** opens the shop page in a new tab. On the iPhone too. … (L1407)

### 2026-10-18 (1) — Homepage headline: letter tails cut off during the load-in — **DEPLOYED (owner) + live** … (L1411)

- [ ] **Owner — on the iPhone (optional before the push):** with the dev server up, open `http://10.0.0.208.nip.io:3007` and reload 3–4 times — the g, J and y tails should be whole from the first frame of the fade. Same on the laptop. (L1417)
- [ ] **After the deploy:** the same few reloads on `naplesestatejewelry.com` (phone). ⛔ Not reproducible in desktop browsers here — your phone is the only proof; if the tips still pop in, tell Claude. (L1419)

### 2026-10-17 (1) — HOMEPAGE 404 in production (`/` and `/es`, cached since ~Oct 15 7:26 PM ET) — fix … (L1423)

- [ ] **Owner — push + deploy.** The deploy itself clears the stuck 404. ⛔ Do not expect a carousel re-save to fix it before the deploy. (L1431)
- [ ] **After the deploy:** open `naplesestatejewelry.com` and `/es` — the homepage, not "Page Not Found". Then one carousel save in Admin and the homepage again — still the homepage (that save is what broke it). (L1432)

### 2026-10-15 (9) + (10) + (11) — Offers card on a phone + a message on Decline and Counter + email footers … (L1437)

- [ ] **Owner — on the iPhone:** Admin → Offers — the amount on one line, the info top to bottom, **Accept & charge $…** full width. Make a test offer → **Decline** → type a message → **Yes, decline and send** → the buyer email shows … (L1446)

### 2026-10-15 (6) — Products → Actions → **"Set all accept offers" / "Set all no offers"** — **DEPLOYED** … (L1451)

- [ ] **Owner — the first run:** Products → tick a few items → **Actions** → **Site offers** → **Set all accept offers**. A green line says *"Accept offers is on for N items…"* and their Offers column reads **On** at once; one of those … (L1456)

### 2026-10-15 (4) — **Make an Offer** on the site shop — **SQL RUN + DEPLOYED + TESTED** (owner, 10-15: *"tested … (L1461)

- [ ] **Owner — the one real test** (the only proof your live PayPal account allows hold-now-charge-later): (L1475)

### 2026-10-15 (2) — Product table: eBay chip reads "LIVE + OFFER" for a live listing that allows Best Offer — … (L1487)

- [ ] **Owner — push + deploy — deferred by the owner (10-15: *"i'll push and deploy after next feature"*).** Staging holds it; it ships with the next feature's push. (L1493)
- [ ] **Owner — look at Products:** the eBay column reads **LIVE + OFFER** on items with Best Offer on, **LIVE** on the others. Tick or untick an item's box (or run the bulk) and the chip should change without a page reload. (L1494)

### 2026-10-14 (1) + (2) — eBay Best Offer, chosen per item ("Allow offers" in the item's eBay section) + IN BULK … (L1499)

- [ ] **Owner — the first real one:** Admin → Products → open a LIVE eBay item → its eBay section → **Best Offer · Allow offers** → tick it. Within a few seconds a gold line should say *"Best Offer on — the live eBay listing now shows … (L1509)

### 2026-10-12 (2) — Cookie notice SHORT on phones — **DEPLOYED (owner, 10-12 evening: *"pushed and deployed"*) … (L1522)

- [ ] **Owner, whenever handy: one ad landing page on a real phone as a first-time visitor** (private window) — the notice should be a short card with the hero's call button above it and the Call · Text · Directions bar under it. … (L1527)

### 2026-10-12 (1) — Google Ads: next real read ~10-19, once "Bid strategy learning" has cleared; a real lead to … (L1532)

- [ ] **Watch, don't act yet:** `"sell jewelry"` ($46.96 / 22 clicks / 0 conv on 10-12) — act only past ~40 clicks with 0 conversions; the brand search "naples estate jewelry" (11 clicks / $18.52 lifetime, 5 of 16 visible clicks Oct … (L1538)

### 2026-10-09 (3) — Buy receipt DRAFTS (save in progress, finish on another device) — **DEPLOYED, SQL run** … (L1552)

- [ ] **Owner — run the SQL.** Supabase → SQL editor → paste all of [`supabase/buy-receipts-drafts-2026-10.sql`](../supabase/buy-receipts-drafts-2026-10.sql) → Run. The editor shows the LAST result: expect **two rows** — … (L1564)
- [ ] **Owner — push + deploy.** (L1566)
- [ ] **Owner — the first draft, iPad → laptop:** (L1567)
- [ ] **Owner — say if any of these should be different** (Claude's calls, not asked for by name): (L1572)

### 2026-10-09 (2) — Buy receipt: "Fill form from ID" (the AI reads the seller's ID photo and fills the empty … (L1581)

- [ ] **Owner — push + deploy** (carries (1) below as well). (L1593)
- [ ] **Owner — the first real ID on the laptop:** New receipt → leave **Fill form from ID** ticked → **Use webcam** → Capture → Use this photo. Within a few seconds the boxes should fill. **Check every box against the card** — the ID … (L1594)

### 2026-10-09 (1) — Buy receipt: the seller-ID webcam window has no dashed frame; the ID fills the whole picture … (L1603)

- [ ] **Owner — push + deploy.** (L1615)
- [ ] **Owner — one try on the laptop:** New receipt → **Use webcam** → hold a license so it fills the picture → **Capture**. Is the license readable, or does the camera blur when the card is that close? If it blurs, tell Claude — the … (L1616)

### 2026-10-07 (7) + (8) — Text Deals: "Mark sold to someone else" (a walk-in) and "Mark sold" on every reply row … (L1621)

- [ ] **Owner — the first real walk-in sale is the test** (the button sends real texts, so there is no dry run): the notice should read "Marked sold. Sold to someone else — nobody got the buyer text. N others told it's taken." (L1634)

### 2026-10-07 (6) — Text Deals: pickup only + a "Photo 2 of 5" tag on every picture + a long line that shrinks — … (L1642)

- [ ] (told to the owner 10-07; no objection in the reply that reported the test) **Owner — say if this one should go back:** the buyer's "It's yours" text (sent on Mark sold) said "…to arrange pickup at our Naples showroom or … (L1652)

### 2026-10-05 (3) — Ads agent changed the Google Ads account (two campaigns, new keywords / negatives / ads) — … (L1740)

- [ ] **Ads agent / owner — watch keywords land on `/estate-jewelry`; the site's watch page is `/watch-buyers`.** Diamond and engagement-ring keywords have `/diamond-buyers` (diamond jewelry; loose stones "call first"). (L1754)
- [ ] **Ads agent / owner — two ad wordings the pages do not back:** "Paid at Live Market Rates" / "Paid at Live Silver Rates" (the site says offers are priced FROM live spot), and "We Buy Scrap & Dental Gold" running beside "Paid Same … (L1755)
- [ ] **~10-12 — count of Inquiries with the "Google Ad" chip** for the ads agent's comparison. Behind the admin sign-in: the owner reads it in Admin → Inquiries, or asks Claude to on that day. (L1756)
- [ ] The real keyword / negative counts and both budgets want one read in the account before any doc quotes them again. (L1757)

### 2026-10-03 (8) — Buy receipt: "Mailing list" box on the form + customer input mode as the form itself — … (L1777)

- [ ] **Owner — try it on the iPad before a seller does** (Chromium cannot prove Safari; Claude has not seen this build on a real iPad or behind a real sign-in): (L1791)
- [ ] **Owner — print one receipt** (any copy set) after the deploy and glance at it: the printed paper is meant to be exactly as before (Name wider than Email there). Claude did not run a print for this build. (L1797)
- [ ] **Owner — optional:** should the printed paper also use the wider Email box (Name 4 · Email 5)? Left as it is unless asked. (L1798)

### 2026-10-03 (5)–(7) — Buy receipt "Customer input mode": **DEPLOYED** (owner, 10-03 evening: *"pushed and … (L1800)

- [ ] **Owner, optional but recommended: Guided Access on the iPad** (one-time setup + three taps per hand-over — `features/buy-receipts.md` → *One-time iPad setup*). It is the only thing that stops a seller opening another website or … (L1816)

### 2026-10-03 (4) — Buy Receipts: Cash App + PayPal, and Delete on the Log — **DEPLOYED** (owner, 10-03 ~3:30 PM … (L1825)

- [ ] **Owner, next real purchase paid that way:** pick **Cash App** or **PayPal** in "Paid by" — it should print on the paper and show in the Log. (L1831)

### 2026-10-03 (2) — New storefront photo in all four placements; homepage row = wide photo beside the square map … (L1837)

- [ ] **Claude, next ads read (~10-05):** the two new image assets should read Eligible; if one is disapproved, read the reason (hover the status) before re-cutting — ⛔ straight crops only, never padding. (L1844)
- [ ] **Owner, optional:** once the new Business Profile photo is approved, delete the older orange-storefront photo there if you do not want both (Photos → that tile → trash icon). Claude does not delete published photos. The two … (L1845)

### 2026-10-03 (1) — Print Station desktop shortcut fixed (was 260 characters, Windows keeps 259) — **DEPLOYED** … (L1852)

- [ ] **Owner, if not already done:** open the desktop shortcut on the printer PC once → it should show the Print Station, not the dead page. Tell Claude if it does not. (The owner's "verified live" on 10-03 did not say which parts … (L1857)

### 2026-10-02 (8) — Google Ads budget RAISED $19.00 → $25.00/day (owner's decision, 10-02 ~10:10 PM ET) — … (L1862)

- [ ] **Claude, with the next ads read (~10-05, two clean days after the raise):** confirm the Change history shows the budget change (the report lagged at 10:15 PM), then read clicks / cost / Top-vs-Other CTR / search terms for Oct … (L1867)

### 2026-10-02 (5)–(6) — Website calls taps-only (no Google forwarding number) — DEPLOYED + LIVE-VERIFIED 55/55; … (L1881)

- [ ] **Claude, with the weekly ads read:** the Conversions column now means lead forms + call-link taps (+ Google's Local actions); the first credited one needs a real ad click. Watch that Google does not re-enable call reporting or … (L1888)

### 2026-10-02 — Google Ads conversion tracking DEPLOYED + LIVE-VERIFIED (SQL run + pushed by the owner; 62/62 … (L1893)

- [ ] **Later, owner's call:** once there is data, whether to move the campaign from Maximize Clicks to Maximize Conversions (`DECISIONS.md` 09-23: Maximize Clicks stays until there are conversions to learn from). Offline conversion … (L1902)

### 2026-10-02 — Google support cases closed (owner-reported); D&B update processed; website request SUBMITTED — … (L1906)

- [ ] **Claude, ~10-09:** re-read myD&B → D-U-N-S Profile Manager (the owner signs in; second-PC Chrome) for the Company Website line. The support portal's **Case Status Report** tab needs its own *D&B Single Sign-On* (the owner's), so … (L1911)
- [ ] **Review replies:** the profile is at 41 reviews and 28 were answered on 09-25, so up to 13 are waiting (reinstated + new). Same process as 09-25 — Claude drafts one at a time, the owner posts each (`DECISIONS.md` → *"Google … (L1912)
- [ ] **`/reviews` quotes — re-check before deciding:** the open decision (09-24 block below, item 3) was about eight quoted reviewers whose Google reviews were gone. Most of the 12 lost reviews are back, so first read the public list … (L1913)

## Older blocks that still had open boxes (September and before, or undated)

> Not re-checked on 2026-12-20. Titles only; same archive file.

- L1919 · 6 open · 2026-09-30 — Buy Receipts DEPLOYED (SQL run + pushed 09-30, live-verified signed out) — owner's desktop setup …
- L1940 · 2 open · 2026-09-28 — Google Ads advertiser verification COMPLETE (verified as Naples Antiques LLC via D&B) — owner …
- L1960 · 2 open · 2026-09-25 — GBP **Offer** post "Free Estate Jewelry Evaluations" PUBLISHED ~9:12 PM ET (Sep 25 – Oct 31, …
- L2007 · 3 open · 2026-09-24 — Google Ads image assets: 8 images (16 files) UPLOADED ~8:38 AM ET as manual campaign-level …
- L2025 · 1 open · 2026-09-24 — GBP reviews — ✅ 10-02 (owner-reported): MOSTLY REINSTATED, profile at 41; case `4-6430000041313` …
- L2058 · 2 open · 2026-09-24 — `/card` + `/kittcard` email line (Option B) BUILT + STAGED, awaiting the owner's push (rides …
- L2097 · 1 open · 2026-09-23 night — Independent ads audit reconciled; A, C and D-columns APPLIED on the owner's yes; B and the …
- L2119 · 4 open · 2026-09-23 — Google Ads reach expansion: Step 1 DONE; three owner decisions open
- L2196 · 8 open · 2026-09-21 — Sister-site (naplesantiquesllc.com) audit DONE, read-only — owner decisions open
- L2221 · 1 open · 2026-09-20 (15) — PUSHED 09-20 late night (not production-checked by Claude); owner's iPhone check open: form …
- L2235 · 2 open · 2026-09-20 (9) + (10) — PUSHED + deployed 09-20 night; **owner CONFIRMED both iPhone checks** (no zoom on any …
- L2275 · 10 open · 2026-09-20 (2) — PUSHED by the owner 09-20 (not production-checked by Claude): lead-form photo fix + phone …
- L2595 · 3 open · 2026-09-20 — Google Ads (lean: no tracking tag) + four seller-contact helpers — owner choices needed
- L2648 · 2 open · 2026-09-18 — DEPLOYED + live-verified: Mark sold → buyer confirmation (MMS delivered) · Reopen / Choose photo …
- L2828 · 1 open · 2026-09-16 late night (3) — DEPLOYED + live-verified: Orders Recycle Bin multi-select — owner's delete still …
- L2867 · 2 open · 2026-09-16 late night (2) — DEPLOYED + live-verified: `/kittcard` + the receipt-label fix
- L2921 · 1 open · 2026-09-16 late night — In-Store Sale TESTED LIVE ✅ · receipt-label fix DEPLOYED · invoices grant SQL RUN + …
- L2963 · 1 open · 2026-09-16 night — DEPLOYED + live-verified: Admin → In-Store Sale recorder — $1 test DONE (above)
- L3070 · 3 open · 2026-09-15 night — STEP 2 DEPLOYED (Twilio sending, YES confirmation, Text Deals, replies) — waiting on …
- L3157 · 2 open · 2026-09-15 evening — Join the List DEPLOYED + live-verified · Twilio number bought · registration at the …
- L3215 · 2 open · WHAT'S ACTUALLY LEFT — triaged 2026-09-14 (start here)
- L3496 · 1 open · DEPLOYED 2026-09-13 17:28 ET (main@71a77d8, live-verified — CHANGELOG 2026-09-13 night) — one scheduler: …
- L3519 · 2 open · DEPLOYED 2026-09-13 17:28 ET (main@71a77d8, live-verified — CHANGELOG 2026-09-13 night) — homepage hero on …
- L3556 · 1 open · LIVE + ARMED 2026-09-13 04:00Z — marketplace sale → site SOLD → other marketplace ended (SQL run, deployed, …
- L3617 · 7 open · DEPLOYED 2026-09-12 23:14 ET (main@a985175; review window owner-confirmed on production 09-13) — the …
- L3654 · 4 open · 2026-09-11 — Free-evaluation calls: page rebuilt call/visit-first + small fixes DEPLOYED (production-verified)
- L3691 · 6 open · 2026-09-11 — Citation (NAP) campaign: Steps 1–5 DELIVERED; ✅ Apple + BBB live and correct (checked 09-19); …
- L3848 · 3 open · DONE 2026-09-10 (night) — Yelp moved to buyer-first (owner: "go ahead with all of it"); ◻ one category change …
- L3945 · 1 open · (pre-deploy record) 🟡 READY TO PUSH 2026-09-10 (night) — Netlify "Exposed secrets" FIXED (Turbopack build …
- L4087 · 2 open · DEPLOYED 2026-09-09/10 — Smart Listing Assistant rebuilt (fill-the-form, 50 s timeout) + server-side WebP …
- L4109 · 6 open · CONSOLIDATED at session end 2026-09-08 — everything outstanding, in one place (nothing is in flight; staging …
- L4167 · 10 open · PLAN 2026-09-08 — bring gold + silver calls up to par with diamonds — every site-side item DEPLOYED + …
- L4315 · 2 open · (pre-deploy record) 🟡 STAGED 2026-09-08 (late) — language switch keeps its text, drops the entrance fade …
- L4358 · 3 open · (pre-deploy record) 🟡 STAGED 2026-09-08 (evening) — `/card` "Read Our Reviews" + "View Full Website & Shop", …
- L4386 · 1 open · 2026-09-09 02:49Z — price pushes CONFIRMED on the minute; pg_cron overlap window CLOSED → ◻ cleanup batch is …
- L4450 · 2 open · (pre-deploy record) 🔴 STAGED 2026-09-08 — lead-form Location + Preferred-contact fields — ⚠️ SQL TO RUN …
- L4481 · 1 open · STAGED 2026-09-07 (night) — `public/netlify-forms.html` DELETED (ghost Netlify Forms stub); ◻ owner: finish …
- L4508 · 1 open · STAGED 2026-09-07 (day, later) — status-sweep reconcile-on-refusal + honest repair counts (no SQL, no env …
- L4529 · 3 open · LIVE 2026-09-07 (day) — all seven scheduled jobs now fire from Supabase pg_cron (verified); GitHub + Netlify …
- L4583 · 3 open · 2026-09-07 (night) — six GSC indexing requests SETTLED; `/es/sell/dont-melt-it` already indexed; IndexNow 200 …
- L4642 · 2 open · (pre-deploy record) 🟡 STAGED 2026-09-07 (later still) — admin "Subscribed" column + "Joined" line + …
- L4684 · 2 open · (pre-deploy record) 🟡 STAGED 2026-09-07 (later) — `/en/...` redirect 307 → 308 (Search Console "Page with …
- L4750 · 2 open · DEPLOYED 2026-09-06 (late night) — homepage fifth card + /silver-services hero fix + silver marks GUIDE PAGE …
- L4905 · 6 open · DEPLOYED + production-verified 2026-09-05 — icon pack (all pages) + `/card` cookie suppression + "Okay" …
- L4989 · 1 open · DEPLOY the 2026-09-03 (night) bundle: `/card` cookie-notice suppression + banner button "Okay" (no SQL, no …
- L5107 · 1 open · DEPLOYED + production-verified 2026-09-03 (late) — "Don't Melt It Yet" page + homepage/city resale hook
- L5176 · 1 open · DONE 2026-09-03 — Search Console reviewed; all 12 owed indexing requests settled (8 requested today, 4 were …
- L5213 · 2 open · DEPLOYED + production-verified 2026-09-02 (end of night) — phone-editor batch + mic header + save-time …
- L5255 · 4 open · build/review record — 2026-09-02 (late) — OPTION B built; OWNER PHONE REVIEW on the LAN dev server, THEN push …
- L5459 · 2 open · (bundled into the item above) DEPLOY the 2026-09-02 (late) REVERT of the phone listing-editor batch — then …
- L5493 · 1 open · (REVERTED 2026-09-02 late) follow-up 3 record — the phone editor hide-on-scroll attempt
- L5553 · 1 open · DEPLOYED + production-verified 2026-09-02 (late night): phone editor zoom lock + hide-on-scroll Save row + …
- L5564 · 2 open · Build record — 2026-09-02 (night) phone listing editor batch
- L6415 · 4 open · DEPLOYED 2026-08-31 — the 2026-08-30 SEO growth batch (no SQL, no env vars)
- L6607 · 1 open · DONE 2026-08-30 — blank carousel card DEPLOYED + owner-confirmed fixed
- L6896 · 9 open · 2026-08-27 — recheck in a day or two
- L7496 · 1 open · Owner decision needed — a test submission reached production data
- L8023 · 4 open · TOP OF THE LIST (2026-08-18)
- L8922 · 2 open · After the next deploy: re-measure first paint on production
- L9142 · 4 open · Deep Field Gallery Sync
- L9216 · 4 open · Next Deployment And Production Smoke
- L9494 · 1 open · Checkout, Tax, Orders, And Email
- L9556 · 4 open · Etsy And eBay
