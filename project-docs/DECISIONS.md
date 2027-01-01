# Decisions

> Current durable decisions only. Superseded experiments and session-by-session
> reasoning remain in `CHANGELOG.md`. Older runbooks that cite a dated
> `DECISIONS.md` "session" or "addendum" should follow the same date/label in
> `CHANGELOG.md`; those historical entries moved there during the 2026-07-23
> compaction. Last reconciled: **2026-12-31 (17)** (closures and special hours). Before that **2026-12-31 (16)** (pinned shop filter buttons). Before that **2026-12-31 (14)** (buying from a business). Before that **2026-12-31 (4)** (📊 reports). Before that **2026-12-30 (6)** (wording of all customer emails). Before that **2026-12-30 (5)** (automatic reply wording). Before that **2026-12-30 (3)** (payment link). Before that **2026-12-30 (1)** (menu lettering). Before that **2026-12-29 (3)** (button lettering, Category buttons, card and magnet tiles). Before that **2026-12-28 (5)** (item title size). Before that **2026-12-28 (4)** (share box). Before that **2026-12-28 (1)** (🚨 PayPal decided). Before that **2026-12-27 (8)** (🏠 billing address). Before that **2026-12-27** (🔎 larger customer text). Before that **2026-12-26 (8)** (🎞️ slideshows 2 and 3 on/off). Before that **2026-12-26 (7)** (📌 filter taps keep the place). Before that **2026-12-26 (6)** (🔎 search spelling; (5) ✨ Clear filters button; (4) 🎯 where the shop lands after a filter). Before that **2026-12-26 (2)** (🌙 closed hours go by the clock alone). Before that **2026-12-25 (11)** (✨ small touches). Before that **2026-12-25 (10)** (📌 Today button). Before that **2026-12-25 (9)** (🔔 tell me when). Before that **2026-12-25 (8)** (💍 card photo). Before that **2026-12-25 (7)** (🧾 kept sale). Before that **2026-12-25 (5)** (🪪 ID on file). Before that **2026-12-25 (3)** (🏷️ brand = who made it; metal color = the whole piece). Before that **2026-12-25 (2)** (🔎 shop search by whole words). Before that **2026-12-25 (1)** (🔎 shop Metal filter goes by what the piece is made of). Before that **2026-12-23 (6)** (Google product list fields). Before that **2026-12-23 (3)** (📦 Orders: one row per order on every screen). Before that **2026-12-23 (1)** (📦 Orders: Total sales = paid orders only, partial refunds off; one shared period row + total band with the Log). Before that **2026-12-22 (4)** (🧾 Buy Receipts Log: total = every match, never the page; voids and drafts out, trade-in credit in). Before that **2026-12-22 (3)** (📱 thumbnail strips are sized from layout pixels, never drawn ones). Before that **2026-12-21 (12)** (🖼️ product photo changes go through `CrossFadeImage`: the photo on screen stays until the next one has LOADED, then the next fades in — never a fade that starts before the photo arrives). Before that **2026-12-21 (11)** (📌 sticky bar: comes in when the main button is half under the header, stays to the very bottom; a spacer after the footer keeps the footer clear). Before that **2026-12-21 (10)** (📌 sticky bar motion P6: comes in from the top fading in, leaves by sinking down — never flies back up). Before that **2026-12-21 (9)** (📌 product page sticky bar: shows only while the page's own last button block is out of view, reuses the real cart / price / save parts). Before that **2026-12-21 (8)** (🔒 internal notes + My cost live only in the private `internal_notes` / `cost_basis` columns, behind an admin-only box). Before that **2026-12-21 (7)** (🔀 filter glide: the gallery grid keeps `align-content: start` so held height never stretches cards). Before that **2026-12-21 (5)** (✨ homepage Buy / Sell pulse starts on the press — nothing waits). Before that **2026-12-21 (4)** (🔀 shop filter reflow: cards glide 1.0 s on filter/sort; paging, view switch and reduce motion stay instant — first entry). Before that **2026-12-21 (3)** (🎨 cart buttons softened to S2: coloured outline + light fill + dark words — replaces the solid pair of (18)). Before that **2026-12-21 (2)** (❤️ header heart red + pop on a save — reverses the (16) out-of-scope line). Before that **2026-12-21 (1)** (⏱️ live-price countdown: 30 s on /spot-prices in step with the feed, 1 min elsewhere, bar fills). Before that **2026-12-20 (22)** (🍎 Apple Branded Mail + gold octopus). Before that **2026-12-20 (21)** (🐙 Gmail sender picture via the noreply alias + info@ photo). Before that **2026-12-20 (20)** (🏠 address suggestions on every form where an address is typed). Before that **2026-12-20 (19)** (🏠 address suggestions while typing: Google Places via our own server routes, plain box whenever anything fails — first entry). Before that **2026-12-20 (18)** (🎨 cart buttons: green Add, solid gold "in the cart" — every cart button). Before that **2026-12-20 (17)** (🛒 Add to Cart celebration, option A + C). Before that **2026-12-20 (16)** (❤️ wishlist heart pop + red saved heart). Before that **2026-12-20 (15)** (🖼️ thumbnail strips settle on whole thumbnails after a hand-scroll — first entry). Before that **2026-12-20 (14)** (✨ pulse to confirm: one listener + one CSS list for every button — first entry). Before that **2026-12-20 (13)** (👀 Recently Viewed is browser-only, still-for-sale only, one shared card for both bottom rows — first entry). Before that **2026-12-20 (12)** (🪄 header menus grow out of their button; menus stay in the page inert while shut; reduce motion = instant — first entry). Before that **2026-12-20 (11)** (🛒 the cart drawer estimates shipping + Florida tax from checkout's own functions; one remembered pick). Before that **2026-12-20 (10)** (🔓 a saved buy receipt opens as the full form, locked). Before that **2026-12-13 (32)** (🪪 buy receipts: Apt / Work phone / Marks optional, only Apt prints — first entry). Before that **2026-12-13 (31)** (🏷️ bulk eBay review: Best Offer per item, saved on Submit — first entry). Before that **2026-12-13 (30)** (🗂️ Admin → Products: page scrolls on short screens, table keeps 8 rows — first entry). Before that **2026-12-13 (12)** (👤 a previous customer is pieced together from the receipts and orders we already keep — no customers table; a pick fills EMPTY boxes only; the last ID photo comes along ticked, the thumbprint only on "Re-use last print"; a matching certificate applies itself to a sale — first entry). Before that **2026-12-12 (1)** (📸 the seller landers invite a photo by text — one band under every hero, "anytime" never "store hours", QR card on computers, Text tap counted — first entry). Before that **2026-12-11 (7)** (✎ Edit order reopens the original Instant Sale form — one button, same order number, Paid by records a payment on an unpaid invoice, Wire transfer in every Paid by (reverses 2026-12-11 (1) decision 4) — first entry). Before that **2026-12-11 (6)** (💸 a manual sale's discount = one order-level dollar amount, off the items before tax and off the taxed items first — first entry). Before that **2026-12-11 (5)** (no new decision — SQL + storage verification only). Before that **2026-12-11 (4)** (no new decision — live check only). Before that **2026-12-11 (3)** (no new decision — the temporary test print was removed as its own 2026-12-02 rule said). Before that **2026-12-11 (2)** (no new decision). Before that **2026-12-11 (1)**. Before that **2026-12-10 (1)**. Before that **2026-12-09 (2)**. Before that **2026-12-05 (1)**. Before that **2026-12-04 (7)**. Before that **2026-12-04 (6)**. Before that **2026-12-04 (5)**. Before that **2026-12-04 (3)**. Before that **2026-12-04 (2)**. Before that **2026-12-02 (1)**. Before that **2026-11-29 (1)**. Before that **2026-11-27 (4)**. Before that **2026-11-27 (1)**. Before that **2026-11-26 (6)**. Before that **2026-11-26 (5)**. Before that **2026-11-25 (5)**. Before that **2026-11-25 (1)**. Before that **2026-11-24 (11)**. Before that **2026-11-24 (10)**. Before that **2026-11-24 (9)**. Before that **2026-11-24 (4)**. Before that **2026-11-24 (3)**. Before that **2026-11-24 (2)** (docs only, no new decision). Before that **2026-11-24 (1)**. Before that **2026-11-23 (1)**. Before that **2026-11-22 (2)**. Before that **2026-11-22 (1)**. Before that **2026-11-21 (6)**. Before that **2026-11-21 (5)**. Before that, **2026-11-21 (3)**. Before that, **2026-11-21 (2)**. Before that, **2026-11-19 (7)**. Before that, **2026-11-19 (2)**. Before that, **2026-11-18 (12)**. Before that, **2026-11-18 (10)**. Before that, **2026-11-18 (6)**. Before that, **2026-11-18 (4)**. Before that, **2026-11-18 (2)**. Before that, **2026-11-16 (5)**. Before that, **2026-11-16 (1)**. Before that, **2026-11-10 (2)**. Before that, **2026-11-09 (3)**. Before that, **2026-11-09 (1)**. Before that, **2026-11-08 (1)**. Before that, **2026-11-05 (5)**. Before that, **2026-11-05 (2)**. Before that, **2026-11-02 (2)**.

> Entries from November 2026 on are below. Older entries are word for word in
> [`archive/DECISIONS-before-2026-11.md`](archive/DECISIONS-before-2026-11.md) and **still apply**: before changing an
> area, find its title in the index at the end and read that entry.

## 📅 Closures & special hours (2026-12-31 (17), owner: "Build it all" on mockup 3)

- ⛔ Never in `shop_settings`: anyone can read that table. `store_closures` is server-only; pages get only entries inside their notice days, never the private note.
- ⛔ The weekly hours never change for a holiday. An entry changes its own dates only. Overlap: Closed wins, then the last saved.
- ⛔ Never say travel or vacation in the public label (safety); the form warns.
- Full day and month names for customers; short ones only in tight places (very large text on phones, admin list).
- The hours list must never contradict the notice: each line follows that weekday's next date (owner, 12-31 (18)).
- Hours list (owner, 12-31 (20)): one line per day. Small TODAY tag on ordinary days; gold stripe and "Closed today", no tag, when today is an entry. ⛔ Never both.
- Shop price slider (owner, 12-31 (21)): ends at $5,000+ and the end means NO top price. ⛔ Never stretch it to the dearest piece, never send `priceMax=5000` from the far end. A button in the pinned row opens only its own filter; only Filters opens the panel. (22): the page never moves while the Price box is open, and no filter may bring the search bar back from a pinned row; the whole slider bar takes the finger, never only the dots. Any new two-dot slider uses `ShopRangeSlider` (23). Computer filters are one closed line each and the column stays small; lists over 7 choices scroll in their own box; year bar stays on top, version A (24).
- The shop stays open online. "Orders ship starting" shows only with Shipping paused ticked, from the last open day before the closure to its end.
- ⛔ Later closed dates are not revealed early: the calendar greys only dates already announced; the owner's email flags the rest.
- The homepage banner stays separate and by hand. AI Spanish is a suggestion: read it before saving, typing always works.
- ⛔ No second scheduler: pg_cron only, and it clears pages only when the notice changed.

## 📊 Reports and sales tax (2026-12-31)

- Florida returns are **quarterly** from October 2026 (`FILING_SCHEDULE`). Only a letter from the state changes that.
- A sale counts the day it was paid; a refund counts the day the money went back. A filed return keeps its own copy of the figures.
- The report adds up the tax that was **charged**. It never re-figures or changes an order. Anything unclear is listed, never quietly left out.
- Notifications on Taxes due are worked out from the orders and cleared one by one (owner, 12-31 (11)). ⛔ Clearing only hides the message: never a figure or an order. ⛔ No customer names. A changed amount brings it back.
- ⛔ Mark Paid fills an empty paid date only, never replaces one: that would move a sale to another tax period.
- Costs and stock values stay out of this folder and off customer pages.
- ⛔ Profit and cost of goods are never shown from a guess: a missing cost, stock value or outside sale reads "Not typed yet" or is counted as missing.
- A sale lost to a PayPal dispute counts as money given back in Sales and Year-end. For sales tax it is only flagged.
- Refinery and dealer sales are company, date, amount and an optional sheet (owner: "just make it simple"). In Taxes due they are gross and exempt, sold for resale (owner has the certificates, 2026-12-31 (4)), never tax. ⛔ No melt details unless the owner asks.
- A saved Dec 31 list never changes its pieces. A cost typed later still counts.

## Shop list view follows eBay's layout (2026-12-31 (15), owner: "Build a3")

- Row CSS lives in `components/shop/shop-list-row-css.ts`; the button's size in `larger-text.css`. ⛔ The phone button stays small (A2's size "looks a little bit big"), but its tap area stays taller than it looks.
- ⛔ The shipping line comes from `getCheckoutShippingFee`, never typed. ⛔ "or Best Offer" only with `accepts_offers`. ⛔ Neither shows on an Inquire or sold piece.
- Phones and tablets: search, then the button row; Sort, Metal and Type are real pickers laid over the words (no size below 16px on the select). Clear stays at the end of the row, grey when empty, never hidden (2026-12-26 (5)).
- (16) Only the button row is pinned, not the search bar (owner asked for the filter bar; pieces keep the room). ⛔ On phones and tablets `.shop-filters` and `.shop-filter-sidebar` stay `display: contents`: any box around the row ends the pinning where that box ends. The buttons are slim ovals, 30px tall (owner approved 12-31: the 40px ones were "very circular"); ⛔ keep the taller tap area. The dot between specs in a row shows only between two specs on one line.

## Buying from a business (2026-12-31 (14), owner)

- `seller_name` holds the business name; first and last name are the contact. Greetings, mailing list and a trade-in's sale use the contact (`sellerPersonName`).
- Exempt from the ID boxes and the sheriff's ticket: dealer, auction, charity, estate (Florida Statutes 538.03(2), 2025 text; the 2026 text and the wording are not confirmed by an attorney). ⛔ "Other business" is not exempt: it keeps the ticket and the reminder. ⛔ The reminder never blocks a save.
- ⛔ The short form never hides or drops ID details or pictures that are already there.
- ⛔ The certificate number is on the shop copy only, never emailed, and not readable by the service role.

## Orders show everything that was saved (2026-12-31 (12), owner)

- Whatever is typed on a sale or a buy receipt must show when an admin opens it, not only on the printed copy, and be there again when it is edited. A blank says it is blank. Specs come from `orderItemSpecs`; the rest from `loadOrderPageFacts`.
- ⛔ `buy_receipts` is read as the signed-in admin, never with the service client (no grant, it holds ID data). Doing so fails silently and stopped every Trade-in sale from reopening.
- ⛔ No metal saved means "Other", never Gold.

## Wording of customer emails (2026-12-30 (6), owner approved)

- Thanks first, full sentences, sorry before a no. First name only; titles, initials, couples and company names stay whole (`inquiryGreetingName`).
- Order emails take their question line and "Warm regards, Naples Estate Jewelry" from `order-email-branding.ts`; ⛔ never type them again elsewhere. Pinned in `graceful-emails.test.ts`.
- ⛔ The owner's old web business name never appears to customers. Supabase email subjects live in its dashboard, so a code search does not find them.

## Automatic reply to the inquiry forms (2026-12-30 (5), owner approved)

- ⛔ A form's own name never goes into the shop item sentence ("Thank you for your interest in ..."). Each form has its own words in `lib/inquiry-confirmation.ts`, EN and ES, pinned in `spanish-subscribers.test.ts`. This replaces the "English stays byte-identical" rule for this one email.
- Only the free evaluation (and item) email invites to the showroom, never sell by mail or shop items. Hours come from Store Hours, never typed.
- First name only, except titles, initials and couples. Replies go to info@.

## Button lettering (2026-12-29 (1), owner picked P3 + C3)

- Customer buttons: Hanken Grotesk 600, normal letters, no added spacing. One rule in `larger-text.css` section 2; ⛔ no `uppercase` or bold on a button.
- ⛔ Never type a button label in capitals: it now shows that way. Title Case, EN and ES.
- The shop's two Category buttons match: 600, normal letters, 14px (2026-12-29 (2), owner picked A).
- Tiles on /card, /kittcard and /magnet use normal letters too (2026-12-29 (3)).
- Turned down: smaller capitals, lighter weight, Libre Caslon Text, Jost.
- Phones set to Larger Text take the same letters but keep their own sizes (`phone-larger-text.css`).

## Payment link on a failed website order (2026-12-30 (3))

- Same order, never a second one. The link is a `remote_sale_invoices` row whose token starts with `web-`. ⛔ Never read "has an invoice row" as "is a Remote sale": use `invoiceOrigin()`.
- ⛔ Turn off link stops the link only. It never cancels the order.
- ⛔ The site never texts the customer: the owner's own phone sends it.
- "Declined" is said only when PayPal says so; otherwise "not finished".
- The first try on the link always asks PayPal for a new order.

## The visitor's internet address comes from the edge step (2026-12-30 (2))

- Read it only through `getClientIp`. Behind `api-rate-limit.ts` Netlify's `x-nf-client-connection-ip` is Netlify's own server, so `x-nej-client-ip` must win.
- ⛔ The edge step always overwrites or removes that header (a visitor could send it) and must never throw (Netlify would block checkout and every form).
- ⛔ Orders before this push hold a server address: never read one as a fraud sign.

## Phone and tablet menu lettering (2026-12-30 (1), owner picked 5 + C + G)

- List rows: headline font (Libre Caslon) 400, 22px, normal letters. Links inside Sell / About: Hanken Grotesk 500, 16.5px. The headline font is for these rows only; buttons stay Hanken Grotesk 600.
- "Menu" / "Close" button (430 to 1279px): 16px, 600, normal letters, soft gold fill `#f7f0dc`, solid gold while open. ⛔ No capitals.
- Three-line icon (under 430px): 24px, 20px under 350px. The box size did not change, so the cart badge keeps its room.
- Larger Text rows start at the normal 22px. ⛔ If the normal size changes, change `phone-larger-text.css` with it.
- Turned down: Hanken Grotesk at 17 to 21px, no-outline button, headline font on the button, icon only.

## Item page title size (2026-12-28 (5), owner picked C)

- 28px with balanced lines from 768px up; phones stay 20px. Turned down: 32, 30 and 26px.
- ⛔ The title in `product-page.tsx` and its copy in `lib/photo-opening.ts` change together (`item-title-size.test.ts`).

## Share box on item pages (2026-12-28 (4), owner's "Build it" on share mockup 1)

- Computers get the box; ⛔ phones and tablets keep their own share menu, which already has the customer's apps.
- One quiet Share button. ⛔ No row of network icons beside Add to Cart.
- ⛔ No outside share script or widget: plain links from `lib/share-links.ts`.
- ⛔ No Instagram button: we know of no web link for posting to it. The QR code is the way there.
- Logos are the brands' own files; never recolour or redraw.

## Shop card corner and short title (2026-12-28 (3), owner's "Build A + 1" on shop cards mockup 1)

- The photo's left corner holds the status chip at every width. ⛔ No round cart button on shop cards; the Add button below is the one way to add.
- The small title shows only where there is no hover title (under 1024px, or a touch screen).
- An automatic short title is never stored, so it follows the full title. Only a hand-typed one is saved. Metal, purity, size and maker are dropped first because they have their own chips.
- Turned down: no chip, New only, the year as a chip, heading font, title below the price, on the photo, two lines.

## Customer Orders page (2026-12-27 (15), owner's yes on orders mockup 1)

- Guest and in-store orders are matched to an account when the page is READ, by the account's confirmed email. ⛔ Never write `user_id` onto old orders to link them. ⛔ Never match an unconfirmed email. ⛔ Never for an admin account (store sales entered under the shop's email are not the owner's purchases).
- ⛔ Never invent a date: a step without a known day shows none. "On its way" and "Delivered" need carrier scans.
- `loadAccountOrders` uses the service client, so its own filters are the protection: keep both, and never return internal notes or payment references.
- ⛔ No button stretched over a card with `::after`: the press-in effect shrinks it mid-click. The card takes the click.

## Contact links on computers open a box (2026-12-27 (12), owner's yes on contact box mockup 1)

- ⛔ Don't hide call buttons on computers and don't send people to the Contact page: hiding costs calls, leaving the page loses their place.
- Phones and tablets are never intercepted. "Computer" = a mouse that hovers and not a phone or tablet browser; one rule in `lib/contact-box.ts`, repeated in `.on-mouse` / `.on-touch`.
- New contact links need nothing extra: plain `tel:` / `sms:` / `mailto:` to the shop. ⛔ No per-button handlers. Words that say "tap" go through `ClickOrTap`.
- Pictures and tiles open pages; only things that say "call" dial.

## "Bank verified" says yes only for the bank's own yes (2026-12-27 (11), owner's yes on secure mockup 1 + carrier mockup 1)

- ⛔ "Yes" needs authentication Y and the liability shift. "Only asked" (A) reads "no". The wording stays "may cover the loss": PayPal promises nothing.
- "No" is a reminder to call, never a block. Old orders read "not recorded"; nothing is guessed.
- After shipping, the carrier used is the headline and the buyer's choice is the small line. ⛔ Never edit the order's saved shipping choice to match.

## Disputes: locked when unsure (2026-12-27 (9), owner's yes on dispute mockup 1 + extra locks)

- While a PayPal dispute is open: no refund, Cancel, Delete or Restore to inventory. Only a dispute the shop won unlocks refunds; a lost or unclear result keeps them locked (`RESOLVED_WITH_PAYOUT` can mean the customer was paid).
- ⛔ If PayPal cannot be asked, the refund is refused, never sent.
- ⛔ A dispute writes one note on the order and nothing else. `payment_response` is the payment's own record and evidence.
- Alerts go out only when a case opens, needs an answer, is decided for the customer or closes.
- ⛔ PayPal's `status` alone is not the result (2026-12-28 (1)): it can decide and take the money while still saying `UNDER_REVIEW`. "Decided for the customer" needs both the newest adjudication against the shop and the money taken. It never unlocks anything; a decision for the shop is announced only when the case closes.

## Billing address: saved as given, never guessed (2026-12-27 (8), owner's yes on mockup 1)

- Every order keeps the address sent to PayPal and where it came from. "Same as shipping" saves a full copy. No address from the payment method = "Not provided"; older orders = "Not recorded". ⛔ Never fill either from shipping. ⛔ Never save a card number or security code.
- Card buyers picking up type the full address, not only the ZIP.
- Any difference in street, city, state or ZIP warns the admin; a gift gets a calm note.
- A missing billing address never stops a sale.

## Homepage hero: jewelry passing behind the words stays (2026-12-27)

- Owner saw pictures of pieces crossing "Get first look at new pieces" and showing through Buy / Sell / Visit Us on computers: "I don't mind the homepage hero as it is.. leave it". ⛔ Do not raise it again or add backgrounds there.

## The site follows the phone's Larger Text setting (2026-12-27 (2))

- ⛔ **Nothing may be smaller with Larger Text on than at normal size** (owner caught Add to Cart shrinking, 2026-12-27). Only exception: the homepage title on tablets, so it clears the buttons.
- **Decision:** only a phone or tablet whose own text size is turned up gets the larger layout; the switch is `data-big-text` on `<html>`, set before first paint. Normal size gets no attribute, so nothing changes.
- **Why not plain rem scaling:** big text got too big and rows broke. Small text grows most, headings least, gaps not at all.
- **⛔** Never add `<meta name="text-scale">` as well (Android would enlarge twice). ⛔ Never let a heading start below its normal size. ⛔ Sizes for this live only in `app/phone-larger-text.css`.
- **Owner's alignment choice:** centered when wrapped, except pages marked `data-keep-left` and form labels.
- **Item specs:** name left, value right, thin lines, at every size.

## Customer text sizes live in one file (2026-12-27)

- `next-app/src/app/larger-text.css` wins over component sizes, so the owner can go back a version. ⛔ Change a customer text size there, not in the component.
- ⛔ Not for admin (`data-admin-text` in `[locale]/admin/layout.tsx`) or print (receipts are fitted to one page).
- ⛔ Larger hero buttons or labels = re-measure `COMPACT_BANDS_*` with compact OFF, EN + ES, resizing the WIDTH each step (a height-only resize is ignored on purpose, so it measures nothing).
- The banner stays one line; its phone size comes from the wording's length (`bannerPhoneFit`). Since 2026-12-30 it is 8% smaller (size A, owner): the 0.92 in `larger-text.css`; not for Larger Text phones.
- The magnet arrow may never cover a button or tile (`data-cue-avoid="box"`); its corner size is in both `ScrollCue.tsx` and `globals.css`.

## Slideshows 2 and 3 can be switched off (2026-12-26 (8))

- Off and empty are different: an EMPTY slideshow that is on still copies Slideshow 1; only `show_slideshow_alt` / `show_slideshow_third` = false leaves it out. A missing column reads as on.
- In `HomeHeroStack`, panes B and C are positions, not slideshow numbers: what is on fills B, then C.
- ⛔ The runway shrinks with the count (`--hero-runway-share`: 1 / 0.61 / 0). 0.61 = `PHASE_1_END`, which keeps one handover at the same speed. Never leave an empty pane in the full runway.
- Slideshow 1 has no switch.

## A filter tap keeps the visitor's place, even through a reload (2026-12-26 (7))

- After a deploy, an old tab's next filter tap is a full page load; that is Next.js, not a bug to remove. The spot and the open panel travel in `lib/shop-resume.ts`. ⛔ A new shop control goes through the shared `push()`, or it loses this.
- ⛔ `data-customer-reveal-skip` stays on the shop wrapper: with no grid on the page the entrance effect would blank the whole shop.
- Test filter jumps with a stale tab (changed build id) and a dropped request, not only on a fresh page.

## After a filter the shop lands on the results, never the footer (2026-12-26 (4))

- Start of the new list scrolled away → bring it back; on screen or still below → ⛔ do not move the page (a phone visitor is still in the open filter panel).
- One place: `lib/shop-landing.ts`, asked by the shared `push()`. ⛔ No scroll code in a single filter. Paging scrolls by itself (`reflow: false`).
- `<ShopResultsLanding>` stays BEFORE the grid, so the page is in place before the cards glide.

## Clear filters is always drawn, grey when nothing is picked (2026-12-26 (5), owner's yes on mockup 2)

- ⛔ Never hide it when empty: showing it on the first pick pushed the whole panel down. `aria-disabled`, not `disabled`, so the keyboard keeps its place.
- One `clearFiltersButton` in two places (computer bar / beside Filters on phones). A new kind of filter must join BOTH `hasFilters` and `activeDrawerFilterCount`; era was missing from both.

## Shop search: fix a misspelling only when the word finds nothing (2026-12-26 (6), owner's yes on mockup 1)

- One place: `lib/shop-search-spelling.ts`; suggestions come only from our own listing words. No outside service.
- ⛔ Always say so on the page (the gold line); never swap a search silently.
- ⛔ Never guess at numbers or at a real word with no such piece (`REAL_WORDS`). A wrong guess reported → add the word there; a missed misspelling → `KNOWN_MISSPELLINGS`.

## A closed metals market is told by the clock, then by the price, never by the feed's time (2026-12-25 (20), changed 2026-12-26 (2))

- ⛔ Never use the feed's `updatedAt` to decide: it is new every 30 s even when closed. Rules live only in `lib/metals-market.ts`: regular hours, else gold AND silver unmoved for 10 minutes. No holiday list.
- ⛔ In the regular closed hours the clock alone decides (owner, 12-26): never let a moving price say "open" there. The feed wobbles on a closed market.
- Weekday holidays still go by the price (owner: leave as is).
- ⛔ Always name the metal ("Gold market closed"): "Market closed" alone reads as the STORE being closed. Say "paused", not "frozen".
- ⛔ Never guess a reopening time on a weekday holiday.
- A feed that is down keeps its own words (last known price); checkout does not read any of this.

## `expireTime` stays above one year (2026-12-25 (19))

- ⛔ Never one year or less while Netlify stamps stored pages as one year old: every ready-made page would be rebuilt for its first visitor.

## The shop gallery is copied by Netlify, not saved by Next (2026-12-25 (17))

- ⛔ Never split a saved `/shop` from the filtered one: Next keeps the filter panel, open drawer and card glide only while the route stays the same.
- ⛔ `Netlify-Vary: query` stays whole; never a list of filter names (a forgotten one shows the wrong pieces). ⛔ Nothing about the visitor in the gallery's HTML.

## Item pages are saved ready-made (2026-12-25 (16))

- ⛔ `shop/[id]`, `/contact` and `/free-evaluation` never read `searchParams`, cookies or headers: one read rebuilds the page for every shopper. A link that needs its `?…` part gets a per-visit twin in `lib/per-visit-pages.ts`.
- ⛔ Any code that changes a piece calls `refreshPieces([ids])` (`lib/shop-refresh.ts`), a shop-wide setting `refreshAllPieces()`. Never `revalidatePath('/shop/…')`: it does not match English pages, and a sold piece would stay for sale. Guarded by `saved-pages.test.ts`.
- `fetchCache = 'default-no-store'` on the item page stays: without it a cleared page can be rebuilt from a saved old row.
- ⛔ No keep-awake visits: measured, they do not make item pages faster.

## Every link that opens a piece is a PieceLink (2026-12-25 (15))

- A new row, strip or panel that opens a piece uses `PieceLink` (or `openPiece` for a link it does not own), never a plain `Link`, so it answers the tap the same way. In a panel or pop-up pass `onOpen` to close it, and `overPanel` for a side panel.
- Never start the zoom for the page already open: nothing would arrive to end it (`isPieceOpen`).

## Item page reads go out together (2026-12-25 (14))

- A new read on `shop/[id]/page.tsx` that needs only the id joins the `Promise.all` at the top; never a lone `await` further down (each one adds a full database trip to every open). A read in that list must fall back on its own, never reject.
- The piece itself is never saved between visitors: price and availability stay live.

## A tap on a shop card answers at once (2026-12-25 (13))

- The item page takes about a second, so the tap itself draws the opening screen (`lib/photo-opening.ts`): plain DOM on `<body>`, never React state, so it does not wait for the shop grid to redraw.
- ⛔ The screen reuses the item page's own layout classes. Change the top of `shop/[id]/page.tsx` (trail, Back row, photo, thumbnails, facts, name) and `drawPage` must change with it, or the photo and name shift at the hand-over.
- ⛔ Loading ahead is for the mouse only. On touch it gained nothing and would load a page for every scroll that starts on a card.
- Reduce motion still gets the screen, as a fade: feedback is information, not decoration.

## A travelling photo must land on a picture that is already loaded (2026-12-25 (12))

- ⛔ Never let the item page's frame be empty when the motion starts: the card's own file (`currentSrc`) is shown under the big photo until that one is decoded. Asking for any other size would be a new download, and the flicker comes back.
- (Replaced by (13): opening no longer swaps the two pages.) Going back keeps "old out, then new in", which the owner likes.

## Small touches: what each one must not do (2026-12-25 (11))

- ⛔ Profit shows only inside the admin-only box in Edit item, never on the product list: a customer may see the screen. eBay / Etsy always say "before fees".
- ⛔ "Lower since you saved it" never guesses an old price: `saved_price` is written once, at the save. $10 or more; never says a price went up.
- Only the changing number goes through `RollingPrice`; the words around it stay outside ("12" rolls, " of 162 pieces" does not).
- The no-match buttons use the same rules as the filter panel (`changeShopItemTypeParams`, `changeShopItemGroupParams`), and name only filters that are in force.
- ⛔ No "new pieces every week" claim; it says "often".

## The "Today" button starts closed and counts like the other pages (2026-12-25 (10))

- ⛔ Always closed when the page opens, on every width; the red flag is the only thing that shows (owner: an open strip was "way too big on mobile"). Do not remember it as open.
- ⛔ Bought shows receipts only, never dollars: a customer may see the screen.
- Order counts come from `orderLineTag`, sold from `ordersListTotal`; never a second rule, or Today and Orders disagree.
- A failed check says so ("!" and "Could not check just now"); it must never look like "nothing waiting".

## "Tell me when one like this comes in": the owner sends, the site only matches (2026-12-25 (9))

- ⛔ Nothing is emailed without the owner's "Email them": item records can be typed loosely, and a wrong match should never go out.
- ⛔ A request is not a newsletter sign-up and never joins text deals; a cell number is only for a phone call.
- What is wanted is worked out on the server from the sold piece, never from the browser. No confirmation email, so the form cannot mail strangers.
- `piece_requests` / `piece_request_answers` are service-role only. Claim the answer row BEFORE sending; that unique pair is what prevents a second email.
- Email headline: "You asked us to watch for this" + what came in. ⛔ Not "one like yours" (owner: confusing).

## Card photo ⇄ product page: one motion, armed by two taps only (2026-12-25 (8))

- **Owner picked B, 0.7 s.** `lib/photo-travel.ts` decides when; `globals.css` holds the look. ⛔ No other page change may start a view transition: a card carries the shared name only during its own trip.
- **Opening = React `<ViewTransition>`; going back = `document.startViewTransition` by hand**, because React never animates a history step.
- **⛔ Keep the `<html>` name `root` while armed:** without it React drops the page fade (measured: the shop vanished at once).
- **⛔ The entrance fades (`CustomerReveal`, `.shop-entry-reveal`) must stay off on these arrivals,** or the photo lands on an invisible page.
- **Back to Shop steps back in history** only when that entry is exactly the list the piece was opened from (noted on the product page's own history entry); otherwise it loads the shop as before.

## A half-typed In-store sale stays in that browser, without pictures (2026-12-25 (7))

- **Owner approved as drawn:** saves itself, this device only, 24 hours. ⛔ Never store photos, the certificate photo or anything from "ID on file"; `sanitizeKeptSaleForm` is the only way in and out. Sign-out clears it.
- **Record pressed, no answer:** the bar must keep saying "Check Orders first" (a second entry would be a second real order).
- **"Off eBay" tag:** ⛔ never while the piece has an `ebay_listing_id`; red must stay for a real problem.
- **Full-screen swipe** reuses `lib/photo-swipe.ts` and is off while pinch-zoomed.

## Shop Metal filter: what the piece is made of, never its color (2026-12-25 (1))

- Gold and Silver follow the item's `category` only. ⛔ Bicolor gold never shows under Silver again (replaces the June 2026 rule). A silver piece with gold accents stays under Silver.
- One place: `productMatchesShopMetal` in `lib/shop-filter-state.ts`; the database read in `shop-page-renderer.tsx` must say the same.

## A person's ID photo and fingerprint follow them to every admin form, and outlive a deleted receipt (2026-12-25 (5))

- **Why:** the owner wants a seller who comes back as a buyer looked up once, ID included, and a deleted receipt had just erased a customer's only ID photo.
- **Rules:** (1) Still **no customers table**. `customer_id_files` holds ONLY pictures rescued from deleted receipts (admin policy, no anon or service_role grant). (2) The newest picture of EACH kind counts, from recorded and void receipts and kept rows; drafts never. (3) **On a sale it is view only:** ⛔ never stored on the order, never on a receipt, invoice, gift slip, print page or email. Only the two sale forms and the order page render `IdOnFileBox` (a test guards it). (4) ⛔ The order page matches by phone or email, NEVER by name; in the picker a name never joins two records whose phones or emails differ. (5) Keeping happens before anything is removed, all or nothing. Erasing (2026-12-25 (6)) is one picture at a time, asks first, and exists ONLY for kept pictures: ⛔ never erase a picture that belongs to a receipt from these screens. (6) The search answer now carries the pictures' private-bucket PATHS (not pictures, no ID number); opening one still takes the admin's own signed link. This amends 2026-12-12 (3), whose other rules stand, including "Re-use last print" for the fingerprint.

## Brand = who made it; Metal Color = the whole piece (2026-12-25 (3))

- Brand is a person or company. ⛔ Never a place (Taxco, Peru, Thailand), a people (Navajo), a style or a material (Roman glass): those go in the title, where search finds them. Replaces the older prompt rule that made Taxco and Navajo brands.
- Two gold colors in the design = Bicolor Gold; white prongs do not count; silver with gold accents = Silver.
- The rules live in the assistant prompt (`lib/ai-product-provider.ts`); the silver color and the two-tone title are enforced in `lib/ai-product-schema.ts`.

## Shop search: whole words, any order (2026-12-25 (2))

- Every word typed must be in the piece, in any order. Whole words only ("ring" is not in "earrings"); the start of a word counts only while no piece has the whole word, so results keep coming while typing. ⛔ Never go back to "contains these letters".
- One place: `matchShopSearch` in `lib/shop-filter-state.ts`; what it reads is `getShopSearchText` in `shop-page-renderer.tsx`.

## Google product list: age group, color, gender (2026-12-23 (6))

- Worn pieces only (jewelry, watches, cufflinks), Google channel only; tableware, boxes, coins and the Meta feed never get them.
- The title wins on gender ("Men's" = male, "Ladies'" / "Women's" = female); everything else is unisex.
- Color comes from the item's metal; unknown metal = send nothing, never a guess; a pearl strand "with … clasp" = Pearl/Gold. One place: `lib/google-feed-attributes.ts`.

## Orders: one row per order (2026-12-23 (3))

- **Decision (owner):** phone, tablet and computer share one list: date, customer, first item under the name, total. A click opens the card; View Order inside goes to the order. The computer table is gone.
- **Rule:** one row component (`OrderLines.tsx`) for every width, never a separate phone card or table again. The tag means "something is left to do" or "not a sale"; a finished order has none. ⛔ Never take `order_status: 'completed'` as handed over: the site sets it the moment an order is paid; read `fulfillment_status` (`lib/order-line.ts`).

## Orders: periods and "Total sales" (2026-12-23 (1))

- **2026-12-28 (2), owner:** a sale lost to a PayPal dispute never reads "Paid" and is not counted. ⛔ Shown through `shownPayment()` from the dispute, never written to the order (evidence, and PayPal can reverse it).

- **Decision (owner):** same Show buttons as the Buy Receipts Log, plus **Total sales** for every order the filters match, **paid orders only**. Partial refunds are taken off; unpaid, held, cancelled (even when paid) and refunded are left out and counted in a line. Site orders at the full total (tax, shipping, trade-in credit in), eBay / Etsy at the item price. No total in the Recycle Bin.
- **Rule:** the period row and the total band are ONE component each (`PeriodButtons.tsx`, `ListTotal.tsx`) for the Log and Orders — never a second copy. ⛔ Never cap the orders or marketplace rows behind the total (`readAllRows`). Search text stays out of the address.

## Buy Receipts Log: "Total spent" and periods (2026-12-22 (4))

- **Decision (owner):** the total under the list covers every receipt the filters match, on all pages. Void receipts and drafts are left out (and counted in a line); trade-in credit is included, with its share shown. No custom from–to dates.
- **Rule:** ⛔ never total only the rows on screen; ⛔ never cut a month in UTC — a period is Naples days (`lib/buy-receipt-periods.ts`). Search text still stays out of the address.

## Product page sticky action bar (2026-12-21 (9))

- **Rule (product photo fade, owner 2026-12-21 (12) "just do a smooth fade into each new photo"):** the product page photo and the full-screen viewer change photos ONLY through `components/shop/CrossFadeImage.tsx`. ⛔ Never start a fade before the new photo has loaded, and never remove the old photo on a timer — that was the flash. The fade is a CSS animation (`.cross-fade-image-in`), not a transition (cached photos would pop). Its load/settle steps build on the latest rendered list, never a React updater (the first click dropped its photo). Reduce motion = plain swap.
- **Rule (sticky bar mockup 1 → owner "Build A"; trigger + footer changed 2026-12-21 (11)):** one bar on product pages only, phones AND computers. It comes in once the page's MAIN button (first button of the `data-sticky-bar-anchor` grid: Add to Cart / Check Availability; sold = the Inquire pair) is half under the header, and leaves when it is more than half back. ⛔ It stays to the very bottom of the page (owner: "stay all the way to the bottom") — never hide it at the footer again; instead `.product-sticky-bar-spacer` (the bar's height, footer colour) after the footer keeps the footer's last line clear. If the bar's height changes, change the spacer's height with it.
- Phone = price + Call + Add to Cart (no Make an Offer, no Save — room). Computer adds the phone number, Make an Offer (items that take offers) and Save. Sold = Call + Inquire.
- ⛔ **Reuse, never copy:** the bar's price is `LiveItemPrice`, its cart button is `CartButton` (`bar` variant), its save is `WishlistButton` — so the countdown, S2 colours, celebrateAdd and the pulse all stay one code path. Never a second add-to-cart button or a hard-coded price in the bar.
- Clear of the iPhone home bar, never printed, reduce motion = no slide, sits below the cookie notice.
- **Motion (2026-12-21 (10), mockups 2–5 → "Go with p6"):** IN = from just under the header, fading in over the first 0.25 s, gliding 1 s to the bottom, no bounce; OUT = sinks slowly off the bottom edge, 0.65 s. ⛔ Never fly it back up on leaving, never a bounce (owner: "a little bit hard"); never animate on page load.

## Internal notes + My cost (admin only) — item editor box (2026-12-21 (8))

- ⛔ **Private item data lives only in the private product columns** `internal_notes` and `cost_basis` (and the others in `products-internal-columns-authenticated-2026-07.sql`). Never put it in a public column (`public_notes`, `description`, tags, title) and never add a new private column without adding it to that grant list AND every channel mapper's strip list (eBay, Etsy, Instagram, Deepfield).
- The editor shows them only behind the "🔒 Internal notes — admin only" box. Ticked automatically when the item has either; **unticking clears both on Save**. Duplicate and Clone start the copy with neither (a copy is a different piece).
- `cost_basis` is the one cost field: it is what the Offers page shows as "Your cost". Do not add a second cost field.

## Shop filter reflow — cards glide to their new places (2026-12-21 (4))

- ⛔ **The gallery grid keeps `alignContent: 'start'`** (2026-12-21 (7)). The reflow holds the old grid height while cards move; with the default `align-content` the rows stretch to fill it and a lone card grows as tall as the old grid, then squeezes. Any new held-height animation on a grid needs the same.

- **Rule (filter reflow mockups 1 + 2 → owner "Build C (1.0 s)"):** a filter or sort change on /shop animates: staying cards glide 1.0 s, leaving cards fade + shrink 0.38 s, new cards fade up after 0.65 s (0.6 s each, 0.14 s apart), a shorter grid holds its height then closes up. Gallery and list view alike.
- **Never animate:** paging / per-page (they jump to the top — `reflow: false`), gallery ↔ list switch (different card shapes), reduce motion (instant), cards off screen.
- **One place:** `lib/shop-reflow.ts` (`SHOP_REFLOW_TIMING` = the speed); the snapshot is taken only in the shared shop `push()` (`ShopNavigationProgress.tsx`), played only by `ShopProductGrid`. A new shop control that navigates goes through that `push()` and gets the glide for free; pass `reflow: false` if it scrolls away.
- ⛔ Leaving cards are animated as throw-away copies that remove themselves; never keep a transform or a copy in the page afterwards.

## Live prices count down and update in step with the feed: 30 s on /spot-prices, 1 min elsewhere; the bar fills (2026-12-21)

- **Decision (owner, mockup 2 → "Build it"; cycle by AskUserQuestion "30 s, in step"):** `/spot-prices` hero = option A (one "● Live · Next update in 0:12" pill + one gold bar under the four cards); product page = P1 ("Last updated … · Updates in 0:42" + thin bar). The bar **grows** toward the next update (owner: "grow instead of shrink"). Shop cards follow the same 1-minute cycle with no timer.
- **Why 30 s, not 15 s:** gold-api.com publishes a new quote exactly every 30 s (:04 and :34, measured 2026-12-21), so a 15 s cycle would show the same number every other time. Checks land 3 s after a quote.
- **Rules:**
  - ⛔ Checkout still never reads the live store (unchanged, test-enforced).
  - ⛔ Never read prices from the TradingView ticker: cross-site iframe, widget terms, and OANDA CFD quotes ≠ our selling spot.
  - The open pages' route reads gold-api.com fresh, shared ≤ 5 s per server, CDN ≤ 10 s; keep well under gold-api.com's "up to 6 requests per second" (its terms threaten bans for "multiple requests per second"). Pages keep the 5-minute cached read.
  - A page whose quote is over 6 minutes old asks at once (the 12-21 "doesn't update itself" cause: built a moment ago from a 12-hour-old cached quote, then waited 5 minutes).
  - Reduce motion: the seconds still count; the bar is hidden; no roll.
- **Replaces** the "every 5 minutes" cycle in "Prices update themselves every 5 minutes…" (2026-12-20); the rest of that entry stands.

## Sender logo in Apple Mail = Apple Business Connect Branded Mail (2026-12-20 (22))

- Most customers read mail in Apple Mail. Apple's free **Branded Mail** (Apple Business, same brand as the Apple Maps listing) was chosen over BIMI (Apple needs a VMC = registered trademark + ~$900–1,500/yr). One icon everywhere: the **gold octopus on navy, octopus only** (no words; unreadable at inbox size). ⛔ The Apple brand logo also drives the Apple Maps place card; changing it re-triggers Apple review. Logo shows only on English-language Apple devices.

## Gmail sender picture = info@'s Google profile photo (2026-12-20 (21))

- Site emails send as `noreply@naplesestatejewelry.com`, which is an **alias of info@** in Workspace; info@'s profile photo (set by the admin, the octopus) is what Gmail shows. Owner chose this free route over BIMI (paid certificate, yearly). ⛔ Do not delete the noreply alias or change info@'s photo without the owner — both feed the sender icon. Any new sending address on our domain needs the same (alias of info@) to show the octopus. BIMI stays an option if Gmail does not show it or Apple/Yahoo matter.

## Address suggestions while typing — Google Places (2026-12-20)

- **Choice:** Google Places API (New) autocomplete (owner picked option A of three: Google / Smarty-Geoapify / browser autofill only). Owner: *"Mock it up"* → *"Build it"*.
- **Rule — never break typing:** the box must behave like a plain input whenever anything fails — no key, Google down/slow (4 s timeout), rate limit, nothing found, or the shopper presses "Type it in yourself". The routes always answer 200; `enabled:false` stops lookups for the page visit. Browser autofill stays (the `autoComplete` token is passed through).
- **Rule — key stays on the server:** `GOOGLE_PLACES_API_KEY` (Netlify, never `NEXT_PUBLIC`); the page only calls `/api/address/suggest` and `/api/address/details`. ⛔ Never load Google's Maps JavaScript / Places widget in the page instead.
- **Cost guard:** one session token per typed address (suggestions + the one pick billed as a session), details ask for `addressComponents` only, street-address types only, U.S. only, 3-character minimum + 0.25 s wait, per-IP limits (150/40 per 10 min). Owner sets Google quotas + a $5 budget alert (TASKS (19)).
- **Google's logo** ("powered by" + the site's official wordmark) sits under the list — required by Google when suggestions show without a map. It is a required attribution, not a review badge, so the once-per-section logo rule does not limit it.
- **Privacy page** names it (English + Spanish). Any new place that sends typed text to a third party gets its own line there.
- **Where (owner 2026-12-20 (20): "anywhere that addresses are typed in on the site"):** checkout shipping + card billing (19), and Make an Offer shipping street, My Account address, Pay an invoice (/pay/<token>) ship-to, Admin → Orders manual order, Admin → order ✎ Edit order (shipping + billing), Admin → Instant Sale ship-to / mailing address, and the buy-receipt seller Street. A NEW form with a street box gets the same `AddressAutocompleteInput` + `AutofilledBox`/`AutofilledNote` (and a line in the wiring test). Admin boxes keep `autoComplete="off"`; the printed buy-receipt sheet gets no hint text and no tint. Not for "City & state"-only boxes or the shop's own one-line address.

## Cart button colours — green Add, gold "in the cart" (2026-12-20; softened 2026-12-21)

- **Rule (2026-12-21 (3), soft cart buttons mockup 1 → owner "Build S2"; the 12-20 solid pair was "too strong"):** EVERY cart button (shop card, product page, list-view row, small round button on phone cards / wishlist drawer, Recently Viewed / You Might Also Like) uses the SAME soft pair: before = green OUTLINE `#0f5f46` 1.5px, mint fill `#e3f2ea`, dark green words `#0b4f3b`; in the cart = gold outline `#b5890c` 1.5px, light gold fill `#f8ecc4`, dark words `#4d3d00` (it matches the product page's Saved button). Words 8:1+ at rest, 7:1+ on hover; hover = one step deeper fill (`#cfe8da` / `#f2df9f`) + the usual lift. One place: `globals.css` `.cart-add-green` / `.cart-in-gold` + `.detail-cart-button` (every product-page cart button, incl. Check Availability / Unavailable there). ⛔ Never back to solid green / solid gold blocks. Before that (12-20 (18)): solid green `#0f5f46` white words / solid gold gradient dark words.
- ⛔ Never white words on gold (3.2:1, fails); never go back to a white "In Cart" (owner disliked it).
- Unavailable / Check Availability card buttons stay cream (not an add). List-row and small round buttons were matched the same day (owner: *"Match both"*). A new cart button joins the same two classes.
- The shop card's own sheet (ProductCard `.modern-product-card .shop-card-cart-button`) has an `!important` gold border; it must keep its `:not(.cart-add-green, .cart-in-gold)` or it repaints the new colours.

## Add to Cart celebration — option A + C (2026-12-20)

- **Owner, cart mockups 1–3 → "go with your original recommendation of a+c":** the tapped button's cart backflips (0.8 s); 0.26 s later the header cart does a smaller flip, and the badge shows the new number and pops when it lands (~0.78 s). The pulse ring stays.
- **Not chosen:** B (bubble flies to the header) and the A + B / A + B + C combinations, D (sparkle), E (wheelie). Mockup 3 found the long computer flight needs its own, longer time to match the phone's speed (0.94 s vs 0.62 s), if a flight is ever revisited.
- **Only the shopper's own add celebrates:** `celebrateAdd()` is called by `CartButton` only; programmatic adds (Meta checkout hand-off) and removals stay still; nothing plays on page load (counter starts at 0 / `celebration` null).
- **Badge timing is CSS, not timers:** old and new numbers are both rendered for the latest celebration and swapped by an animation at 780 ms, so a later remove can never flash the stale old number. Reduce motion hides the old number and shows the new one at once.

## Wishlist heart pop + red saved heart (2026-12-20)

- **Owner, heart mockup 1 → "Build it":** saved heart = red `#d4344a` wherever a heart toggles a save (shop cards, list rows, product Save button — that button and its word stay gold). Only the shopper's own save pops; unsave and page load never do. Reduce motion = red only.
- **One signal per save:** the Save button sets `data-no-pulse` while unsaved, so saving shows the heart pop, not the pulse ring too; unsaving keeps the pulse.
- **Header heart (2026-12-21 (2), header heart mockup 1 → option A + Claude's picks; reverses the earlier out-of-scope line):** red `#d4344a` while anything is saved (its number stays gold, like the cart's); a shopper's own save — shop card, list row or product Save — pops it ~0.3 s after the clicked heart and pops the number (`cart-badge-pop`, or `-in` when the list was empty). One signal: `WishlistButton` → `celebrateSave()` in `WishlistContext`; `from` is fixed at the save so a removal never replays the number pop. Never on page load, never on removal. Phone menu's Saved Items count = red. Reduce motion = red only. The saved list itself is unchanged.

## Thumbnail strips settle on whole thumbnails after a hand-scroll (2026-12-20)

- **Rule (2026-12-22 (3); replaces the rest check of (1)):** size and place thumbnail strips from layout sizes (`offsetWidth`, `offsetLeft`, computed width). ⛔ Never `getBoundingClientRect()` when fitting on page load: the entrance animation draws everything at 99.2%. The page strip keeps 4 px spare at each end (less than the 8 px gap).

- **Owner, thumbnail mockup 1 → "Build it":** after a trackpad swipe, Shift + wheel or finger drag ends, the strip glides (0.2 s; reduce motion = instant) to the NEAREST whole thumbnail. Both strips (page + full-screen viewer).
- **The size was never the problem:** the 2026-08-02 width fixes hold at every width and scaling measured. A "cut-off last border" report = the strip left off a card boundary. Check `scrollLeft` against the card boundaries first, then the strip's width right after the page OPENS (see the 2026-12-22 (3) rule above).
- **Only wheel / touch count as the shopper's scroll.** Arrows, clicks, the fit and the wrap move the strip in code and already land on whole cards — never route those through the settle. ⛔ No CSS `scroll-snap-type` on these strips: it would snap every frame of the eased arrow animation.

## Pulse to confirm on button clicks (2026-12-20)

- **Owner, pulse mockup 1 → "Build it":** a clicked button springs back past full size and a soft gold ring grows out of its edge and fades (~0.55 s); the held press-in stays; disabled / busy buttons never pulse; reduce motion = glow in place, no spring.
- **One place:** `components/layout/ButtonPulse.tsx` (one capture-phase click listener in `app/[locale]/layout.tsx`) + `lib/button-pulse.ts` + the "Pulse to confirm" block in `globals.css`. ⛔ Never add per-button pulse code. A new button style that should pulse is added to BOTH `PULSE_SELECTOR` and the CSS `:is(...)` list (the test keeps them equal); an area that must not pulse gets `data-no-pulse`.
- **Nothing may move:** the ring is a `::after` box-shadow outside the button; a static button is made `relative` only while it plays. ⛔ Never animate width, padding or margin for it.
- Scope: gold / outlined / dark buttons, header Call Now, homepage Buy/Sell/Visit Us, Join the List, the phone call bar. Text links, menus and photo arrows stay as they are.
- **Buy / Sell (2026-12-21 (5), Buy/Sell pulse mockup 1 → "Build P1"):** buttons that leave the page at once carry `data-pulse-early` (today: homepage Buy + Sell only) and pulse on `pointerdown`; the click of the same press does not restart it. ⛔ Never delay a navigation so a pulse can show (P2/P3 holds were declined). ⛔ Never mark a Call button.

## Recently Viewed row + one card for both bottom rows of a product page (2026-12-20)

- **Owner, recently-viewed mockup 2 → "Build it":** a Recently Viewed row just above You Might Also Like, shown only when the shopper has viewed other pieces; up to 4, newest first, never the current piece; the last 12 remembered.
- **Browser-only:** the list is piece addresses in localStorage `nej-recently-viewed`, never sent to us, never on an account, no table. The privacy page names it. ⛔ Never move it server-side or into analytics without updating the privacy page and asking the owner.
- **Read fresh, still-for-sale only:** names, photos and prices are fetched each view (`status = 'available'`), so sold pieces drop out and prices are live. ⛔ Never store titles or prices in the list.
- **One card:** `RelatedProductCard.tsx` draws both rows (title and chips centred, price on its own centred line at the foot, larger). The bigger centred price is for these two rows only — the shop grid's cards are not changed by it.

## Header menus grow out of the button that opened them (2026-12-20)

- **Owner, menus mockup 1 → "Build it":** computer Sell/About grow from the middle of their word; the phone menu spreads as a circle from the menu button and folds back into it; Sell/About unfold from their row. ~¼ s to open, a little faster to close, the same everywhere.
- **Origin without measuring on the computer:** `.nav-dropdown-anchor` is exactly as wide as the word (left/right 0 of the `.group`), so `transform-origin: 50%` is the word's middle in any language. ⛔ Don't move the scale/opacity back onto `.nav-dropdown` (its 50% would be the card's middle, not the word's).
- **Phone menu and its lists stay in the page while shut**, `inert` + `visibility: hidden` + `data-open`, so they have something to fold back into. ⛔ Never return to `{menuOpen && …}` / `{open && …}` (no closing movement) and never drop `inert` (hidden links would be reachable by keyboard / screen readers). The circle's centre is measured from the button on each open (`openMenuFrom`).
- **"Reduce motion" wins:** menus appear and go at once. The owner's desk Chrome has it on, so movement is checked on the laptop or phone.
- Scope: header menus only. The old `customer-menu-reveal` mount fade no longer applies to them.

## The cart drawer shows a Shipping drop-down and a Florida estimate; checkout opens with the same pick (2026-12-20)

- **Owner, mockup 3 → "Build it":** the price shows once, in the drop-down; the small carrier note sits right-aligned under it. Insured Shipping is picked first.
- **One set of numbers.** The drawer's fee and tax come from `getCheckoutShippingFee` and `calculateFlSalesTax(items, shipping)` through `cartShippingEstimate` (`lib/cart-shipping-estimate.ts`). ⛔ Never write a second price table or tax rule in the drawer; the test compares it with `buildOrderDraft`. The drawer only estimates; the server quote charges.
- **Tax shown = a Florida buyer's tax**, labelled "Florida addresses and pickup only.", with the no-tax total on its own line ("Shipping outside Florida? No sales tax: $X"). A guest has no address, so the drawer never guesses one. Pickup is always taxed, so it gets no outside-Florida line.
- **One remembered pick**, `useShippingChoice()` (sessionStorage `nej-shipping-choice`, this tab only): the drawer and checkout's Delivery method both read and write it. ⛔ Never give checkout its own separate shipping state again. A pick not offered at the cart's value (Express at $5,000+) falls back to Insured.
- **Order in the drawer:** Insured, Express, Pickup (cheapest way to have it sent first). Checkout keeps its own order and wording.

## A saved buy receipt opens as the full form, locked; Edit unlocks; the paper is behind "Printed copy" (2026-12-20)

- **Decision (owner, mockup 1 → "Build it"):** opened from the Log, a receipt shows every box the New receipt form has (the ◇ never-printed ones too), filled in and locked. Edit unlocks the same boxes. "Printed copy" shows the shop copy as it prints. A void receipt opens locked with no Edit.
- **Rules:** ⛔ one form, never a look-alike: the locked view is `BuyReceiptSheet mode="edit" locked`, fed by `draftFromReceipt` (the same loader Edit uses), so a new box appears in the view by itself. The photo and thumbprint change only under Edit (`viewOnly` strips). A Trade-in receipt's Edit stays on the Trade-in screen. The printed paper and the seller's copy are unchanged.

## The shop list keeps a visitor's place on every way back (2026-12-20)

- Owner: going back must return to where they were scrolling. The spot is recorded in ONE place, `ShopScrollRestoration`; cards and rows carry no handler of their own.
- "Back to Shop" uses the tab's last spot (storage); Back and swipe use the spot on the list's own history entry, so two visits to the list never mix. A refresh uses storage written on `pagehide`: ⛔ never `history.replaceState` there, browsers drop it.

## Prices update themselves every 5 minutes and only changed digits roll; checkout stays still (2026-12-20)

- **Decision (owner, mockup → "Build style A"):** every storefront price that follows the market reads one shared spot (`lib/live-spot.ts`) and shows through `RollingPrice`.
- **Rules:**
  - ⛔ Checkout never reads the live store or rolls; its totals come only from `/api/checkout/quote` (test-enforced).
  - ⛔ Never animate without a real change in the number.
  - ⛔ No built-in metal price, ever (owner, 2026-12-20 (7)). Feed down → the last real quote from `spot_last_known`, with its time shown. Read spot through `shownSpot()`, item prices through `getStorefrontDisplayPrice()`.
  - ⛔ Charging code asks `isSpotPriceTooOldToSell()` per item (a saved price sells for 2 hours, then buyers call); anything published or recorded (marketplaces, feeds, Sold locks) asks `isLiveSpotMissing()`. Never test `spotData.source` alone: gold can answer while silver does not.
  - A live figure uses the same helper as the server, fed by `pricedFields()`; do not send whole product rows to the browser.
  - At rest a price is plain text; the moving strips exist only during a roll. Reduced motion = no roll.
- **Replaces** the `router.refresh()` part of "Live-spot surfaces are tap-to-refresh via SpotRefreshPill" (archive). The pill's DIV root and portaled note still apply.

## Trade-in sale: tax on the full price, unless the owner turns on "Tax only the difference" (2026-12-20, one switch since 2026-12-31)

- **Changed (owner, 2026-12-31):** one switch for the whole sale, starting off, replaces the box on each item; bullion is never marked. The rules below hold for the switch.
- **Decision (owner, mockup 1 → "Yes, build it"):** a per-item box on the Trade-in sale only. Ticked = untaxed up to what the gold on that receipt is worth, 6% on the rest. Starts unticked, so the 2026-11-21 rule stays the default.
- **Why:** Florida takes the trade-in credit off the taxed price (s. 212.09, F.S.; Rule 12A-1.074). ⚠️ Whether gold sent to melt counts is NOT settled in the rule; the accountant question is open in `TASKS.md`.
- **Rules:** ⛔ never on In-store or Remote (a separate purchase of gold is not a trade-in); never start it ticked without the owner relaying the accountant's answer; bullion wins if both are sent. The mark lives in `payment_response.trade`, so any code that rewrites that object must keep `no_tax_items` / `no_tax_amount`.

## The Buy Receipts log and the "Previous customer" picker never have a fixed row limit (2026-12-19)

- **Decision (owner):** admin can reach every receipt. The Log pages in the database (25 / 50 / 100, default 25) with an exact count; the picker reads every match.
- **Why:** a silent `.limit(100)` hid the oldest receipts and the count looked like a total.
- **Rule:** ⛔ no bare `.limit()` on a list that claims to show everything; page it, with the full count. Search text stays out of the address (sellers' names and phones).

## Online payments are held (authorized) and captured only by the owner; 72 h hold; Sold while held; $10,000 online cap (2026-12-17)
- Owner answers: review every order; 72 h then auto-release (reminders 24 h / 48 h, email); piece shows **Sold** and comes off eBay/Etsy, relisted on reject/expiry; above $10,000 = bank wire; text alerts for High risk or > $2,500; signature from $500; **no one-click approve from email**; buyer text "usually within one business day".
- A single weak sign never makes an order High; only a previously flagged customer does alone. Buyers never see the reasons.
- `capture-order` keeps its URL so every pay button keeps working; it now holds. One gate for holds: `holdApprovedOrder`; one for captures: `approveHeldOrder`; one for releases: `rejectHeldOrder` (claim pattern prevents double actions). The DB triggers block the browser from bypassing them.
- Card data kept: brand + last 4 only.

## Buy receipts: FinderPawn's Apt, Work Phone and Marks are optional boxes; only Apt prints (2026-12-13)

- **Decision (owner, mockup 1, "Yes, build it"):** the receipt holds every customer box FinderPawn's Create Ticket form shows. The last three were Apt, Work phone and Marks/scars/tattoos. They are optional (as on FinderPawn): never required, never grey when empty, and never on the "Not filled in" reminder.
- **Apt prints** as part of the street line on both copies and in the email. **Work phone and Marks are ◇: ⛔ never printed or emailed**, like Employer.
- The ID read may fill Apt (only together with the street). ⛔ It never guesses marks.
- **Not added:** vehicle/trailer boxes, pawn-loan dates and finance charge, and the customer photo upload (browsers cannot fill a file box; it stays manual).

## Bulk eBay review: Best Offer is shown per item and saved only on Submit (2026-12-13)

- The "Review before submitting to eBay" window shows each item's saved "Allow offers" + minimum and saves edits only when Submit is pressed (minimum first, then the on/off, then the sync), through the drawer's own routes. Skip and Back change nothing. "Use these offer settings for the next item too" is unticked by default. ⛔ Never autoAcceptPrice (unchanged rule).
- Etsy gets no offer control: its listing API has none.

## Admin → Products: the page may scroll on short screens; the product table never drops below 8 rows (2026-12-13)

- At 768px and up the products page is at least the window's height, not locked to it. The table's scroll box has a 630px minimum (8 rows of 69px + header + scrollbar). On a shorter window the PAGE scrolls; on a taller one the table fills the window as before. Phones keep the full-screen table.
- ⛔ Any flex level between the page and `#admin-product-table-scroll` must size from content at md+ (`md:flex-auto`), and the scroll box must start at `md:basis-0`. A % basis (`flex-1`) inside an auto-height column resolves to the full table and the page grows to every row.
- If the row height changes (thumbnail size, padding), re-measure and update the 630px.

## USPS labels are bought from the order page through EasyPost, charged to the EasyPost wallet; EasyPost insurance except for coins/bullion (2026-12-13)

- **Decision (owner: "yes, build it"):** labels come from Admin → Orders through EasyPost's Shipment API, with the shop's USPS business account linked to EasyPost as a *USPS Ship* carrier account, not through USPS's own Labels API and not through PayPal's Shipping Center. Why: EasyPost is already wired for tracking, one call buys label + insurance, and a label under the shop's Mailer ID is the only kind USPS Tracking v3 answers for free (see the entry below). PayPal labels keep working exactly as before (Mark Shipped + paste).
- **Expected-delivery date = USPS's own number, never a provider's guess (2026-12-13 (16), owner):** the source of record for the customer email is USPS's service standard (Service Standards v3, free) computed from the first acceptance scan — identical to what tools.usps.com shows (proven on Express `9471…4960`: both Wed 12-16; EasyPost null). EasyPost's tracker date is a fallback only where USPS gives none; aggregator "AI" dates are never shown to customers. **BUILT 2026-12-13 (19)** (owner "Yes, do both"): USPS packages ask USPS first — Tracking v3, else the Service Standard from the acceptance scan; a class that cannot be told (Registered, unknown) gets no day rather than a guess; when USPS lists several delivery options the LATEST day is promised.
- **Own USPS account on EasyPost = paid plan → skipped (2026-12-13 (14)):** "My Carrier Accounts" sits behind Upgrade Plan ($20/month + per-label fee). At 1–5 labels a month the labels buy under EasyPost's USPS account (EasyPost's MID); the shop's EPS account stays unused at no cost. Revisit if volume grows.
- **Payment:** EasyPost takes a card or a US bank account only — ⛔ no PayPal (docs.easypost.com/docs/users/billing, read 2026-12-13). The owner's question "can we pay with PayPal through EasyPost?" = no; the nearest thing is a PayPal Business Debit card added to EasyPost as the card. The USPS EPS account from 2026-12-13 is not charged for these labels.
- **Insurance:** EasyPost's own (1%, $1 min, $5,000 cap) — chosen because USPS carrier insurance cannot be added on an EasyPost label and the claim is one form by email, paid as account credit within 30 days (terms) / ~10 business days (EasyPost's guide). ⛔ EasyPost excludes **bullion, coins, ingots and unset gems** — the block says so in red; those ship with counter-bought USPS insurance. Compared against USPS: USPS insurance costs more ($7.55 at $500, $15.05 at $1,000, $75.05 at $5,000; Notice 123) and claims need the receipt, proof of value and a 15–60-day window, decided in 5–10 days; no "delivered"-scan claims either side.
- **Defaults from the order:** Express Overnight Insured → padded flat‑rate envelope + Express + adult signature; Insured Shipping → small flat‑rate box + Priority + signature; $5,000+ → no label (Registered Mail at the counter). Own box = dimensions required. Weight default 8 oz.
- **Buying = Mark Shipped:** carrier "USPS <service>", tracking number, delivery-email registration, and (since 2026-12-31, owner) the Shipped email sent by itself unless its box is unticked, before that a dialog to click; ⛔ a failed email never fails the purchase; void reverses all of it. ⛔ One live label per order; the buy refuses a shipment whose `reference` is not this order.
- **Mockup rule honoured:** static mockup 1 (desktop before/after, phone, decisions) sent and approved before any code (CHANGELOG 2026-12-13 (11)).

## USPS Tracking v3 only answers for packages under YOUR Mailer ID — PayPal labels are out of reach without an EPS account + Tracking Access (2026-12-13)

- **What we learned (live, 12-13):** the fallback ran end to end; the token was issued; `tracking/v3` answered 401 "The client application identifier is invalid." before and after Refresh Claims. The Business Portal's API Licenses page: tracking "packages that belong to another company, based on the Mailer ID for the package" needs Request Tracking Access, which needs an Enterprise Payment account first. CITNC's IMpb number carries MID 110615 (PayPal's label provider), not the owner's 904311281/904311283.
- **Rules:** (1) The fallback stays in the code — it needs no change to work for labels bought under the owner's own USPS business account, and a refused call costs one log line. (2) ⛔ No `scope: tracking` experiment in production; (3) no EPS account / Tracking Access request unless the owner asks for it; (4) a hand note from the owner's mailbox stays the fix for a PayPal-label customer who gets no date.
- **Where:** `features/delivery-tracking.md` (USPS date fallback bullet), `TASKS.md` 2026-11-19 (7) 5c (b), `CLIENTS.md` USPS row.

## USPS's own Tracking API is the fallback source for the expected day — a date only, same send path, first source wins per order (2026-12-13)

- **Why:** EasyPost's tracker carried no `est_delivery_date` for a USPS Priority Mail Express package for two days while USPS's page showed the guaranteed day; most insured shipments go USPS, so the expected-date email was in practice UPS/FedEx-only. The owner said yes ("we want to do … the usps fallback") and registered the USPS business account + app on 12-13.
- **Rules:** (1) EasyPost is read first on every pass; USPS is asked only when the carrier is USPS, EasyPost has no day, and the package is pre/in transit. (2) ⛔ `usps-tracking.ts` supplies a DATE only — the decision, the claim and the send stay in `order-tracking-server.ts`, shared with EasyPost's day, so two sources can never mean two emails. (3) **An order keeps whichever source first gave it a day** (`est_delivery_source`); a switch is never a "date change". (4) Unset keys = no fallback, nothing else changes; UPS/FedEx never touch USPS. (5) A USPS failure logs and answers null — never breaks the sweep.
- **Where:** `next-app/src/lib/usps-tracking.ts`, `order-tracking-server.ts` (the `easyPostDate` / `storedSource` block), `supabase/order-tracking-date-update-2026-12.sql`, `features/delivery-tracking.md`, `CLIENTS.md` (USPS Developer Portal).

## A carrier date change gets ONE more email per change, at most two per order — claimed on the day the customer was last told (2026-12-13)

- **Why:** the expected-date email was "once, never re-sent when the date moves" (2026-11-19). The owner asked for a "delivery date updated" email ("That could be useful"), approved mockup 1 with all five decisions, and the double-send worry (USPS fallback + EasyPost both producing a date) had to stay impossible.
- **Rules:** (1) Only after the expected-date email, only `in_transit`, the new day different from the day last told and not past (Eastern), never after the out-for-delivery / delivered email. (2) **Cap 2 per order**; a third change is silent (the later emails cover it). (3) **Earlier dates send too.** (4) The previous day stays in the email, struck through, with the direction ("one day later"). (5) **The claim is a conditional update on `expected_emailed_date`** (the day last told) — one winner per change, the Resend key carries the new day, a failed send puts everything back. (6) ⛔ A date SOURCE switch (EasyPost ↔ USPS fallback) is never a change: an order keeps whichever source first gave it a date. (7) Until `supabase/order-tracking-date-update-2026-12.sql` runs the email is simply off — code checks `'expected_emailed_date' in row`.
- **Where:** `order-tracking-server.ts` (`DATE_UPDATE_EMAIL_CAP`, the `date_updated` block, `EmailClaim`), `order-fulfillment-email.ts` (`buildDateUpdatedEmail`), `features/delivery-tracking.md`.

## A "previous customer" is the receipts and orders we already keep — no customers table; a pick fills EMPTY boxes only; the last ID photo comes along ticked, the last thumbprint only on request; a certificate on file applies itself to the sale (2026-12-12 (3))

- **Why:** repeat sellers and buyers were typed in from scratch every visit, and their ID photo and thumbprint retaken. The owner asked for a name-or-phone picker that fills the buy receipt (ID, thumbprint and all) and the sale form (with the tax certificate). A separate customers table would be a second copy of what `buy_receipts` and `orders` already hold, with its own edit screen, sync bugs and a migration; the records themselves are the truth, and the newest one is the best spelling.
- **Rules:** (1) **No customers table.** The list is RECORDED buy receipts + PAID, undeleted orders (web buyers included — owner's answer 2), joined by phone digits, else email, else full name; newest visit first; the newest record's spelling wins and a blank never replaces a value. To "fix" a customer, record them right on the next receipt or sale. (2) **A pick fills EMPTY boxes only.** Typed boxes stay; "FL" / "US" count as empty while the address is untouched; a second pick replaces only what the first filled; Clear undoes only the fill; typing in a filled box makes it the owner's. ⛔ Never overwrite typed text from a pick. (3) **Pictures are COPIED, never shared.** The last ID photo comes along TICKED ("Use this ID", owner's answer 3) and is copied inside the private bucket into the new receipt's own folder on save; the thumbprint is copied ONLY when the owner presses "Re-use last print" (owner's answer 1) — a fresh print stays the default because FL §538.04 wants the seller's print on each transaction's record. A receipt never points at another receipt's object, so deleting one never empties another. ⛔ The search answer never carries an ID number or a picture. (4) **A matching certificate on file APPLIES itself** to an In-store / Remote sale (owner's answer 4): Tax-exempt ticked with it picked and a green "applied" line; untick for a taxable sale; a certificate the owner picked by hand is never replaced; never on a reopened sale (the saved exemption stays). (5) **Not on reopened forms or duplicates** — those come filled in. (6) Items, payments, notes and the receipt language are never filled from a pick.

## The seller landers INVITE a photo by text — one band under every hero, "anytime" and never "store hours", a QR card where a text cannot be started, and the Text tap counted like a call tap (2026-12-12 (1))

- **Why:** the Text buttons had opened Messages with the seller line typed since 2026-09-20, but no page SAID a photo was welcome, so sellers kept asking by phone whether they could send a picture. The owner chose this over the other "something new" candidates and set the tone: "don't mention replies during store hours… inviting customers to text anytime… we usually can respond quickly depending on hours… short and sweet." A text is the lowest-friction first contact on a phone and lands on the owner's cell, where it turns into a call.
- **Rules:** (1) **One band, same two lines everywhere:** "Have a photo? Text it anytime." · "We usually reply quickly, depending on the hour." (ES: "¿Tiene una foto? Envíela por texto cuando quiera." · "Solemos responder rápido, según la hora.") — right under the hero of the eleven seller landers (`CONTACT_BAR_SECTIONS`, `/sell` = the city pages), never on the homepage, the shop, the card pages or the guide sub-pages. ⛔ Never "replies during store hours" / "showroom hours" (the owner's words); photos are a first look, so no number and no promise on the band. (2) **The number is the owner's cell from `contact-links.ts`**, for the button AND the QR (`smsQrPayload` = `SMSTO:<cell>:<seller line>`, drawn at render time) — never a typed number, never the toll-free text-deals line. (3) **Phones get the button, computers get the QR card** (the swap at `md`, 768px): a computer cannot open a text, and the printed number sits beside the QR for people who would rather type it. (4) **A Text tap to the shop number is a conversion like a call tap** (Primary, count Every, ad-click visitors only, the tap not the message) — `textTap` fires from the same document listener; an action with no label fires nothing. (5) **"No photos or forms needed" may not sit under a photo invitation:** `/free-evaluation`'s lede became "No appointment or forms needed". (6) A page edit for this feature is allowed on the ranking landers: it is site content for sellers, not an ads tag (the 2026-09-20 "pages that rank are never edited for ads" rule is about the tag, which still mounts from the layout).
- **Not built on purpose:** no admin record of texts (the forms stay the recorded path); no attachment by link (impossible — the seller adds the photo); no per-page wording; no second band on sub-pages.

## ✎ Edit order on an Instant Sale order REOPENS the form it was recorded on — one button, every field, the same order number; Paid by on an unpaid invoice RECORDS the payment; Wire transfer is in EVERY Paid by (2026-12-11 (7))

- **Why:** the owner edits finished records the way they filled them in — "reopen the original form and be able to edit any field". The compact Edit order window (2026-11-24/26) covered the fields but not the FORM: an unpaid invoice's Paid by was empty with nowhere to record how it was paid (that was the complaint), unlisted items could not get their metal / weight / photo back, a Trade-in could only be voided and redone. Two buttons ("Reopen" + "Edit order") were drawn in mockups 1–2 and refused: "reopen and edit order are basically the same… I don't need both".
- **Rules:** (1) **ONE button.** ✎ Edit order on an In-store / Remote / Trade-in order opens `/admin/instant-sale/<form>?edit=<orderId>` — the whole form, every box as saved (`lib/sale-edit-server.ts` → `loadSaleForEdit`; `saleFormKind` decides the form from `payment_method`, the invoice row, the trade snapshot or the note's head). Web-checkout orders keep the small window; it is not a second path for sale orders. (2) **Same order, same engine.** Every reopened form saves through `applyOrderEdit` (`POST /api/admin/orders/<id>/edit`; the Trade-in through `PUT /api/admin/trade-in-sales/<orderId>`, which also updates the buy receipt in place): no new order number, a Change history "Edit order" row with every before → after, the internal note's automatic head rewritten and the owner's own words kept. ⛔ Never record a reopened sale as a new order. (3) **Nothing emailed unless ticked** — "Email the customer the updated receipt" is OFF on open; the one exception is (4). (4) **Paid by on an UNPAID order records the payment** (`rules.recordsPayment`): the save runs the Record-payment path (order paid, listed pieces sold, paid receipt sent, pay link closed) — the "Not paid yet" chip means "change the invoice only". (5) **PayPal-held money is a record, never a lock:** a PayPal order's Paid by may be changed with the existing warning; its refund / parts are never written from an edit (the 2026-11-26 rule stands). (6) **Trade-in = both halves on one screen**, the credit re-figured from the receipt; the "void it and record the trade again" refusal is gone (`BuyReceiptDetail`'s Edit on a trade receipt links to the Trade screen). (7) **Wire transfer in every Paid by** — In-store, Trade-in, Remote, the window and the reopened forms — recorded with the landed date (required) + bank reference (optional) in `payment_response.wire`; receipts print "Wire transfer · received <date>". This **reverses 2026-12-11 (1) decision 4** ("wire is a Remote method only") on the owner's word: "paid by should include wire transfer everywhere".
- **Not built on purpose:** no per-line discounts on the forms (Edit order only), no edit of a deleted order (restore first), no edit of a voided buy receipt (record the trade again), no SQL.

## A manual sale's discount is ONE order-level amount, typed as dollars or a percent, taken off the items before the tax — and off the taxed items first (2026-12-11 (6))

- **Why:** the owner was lowering each item's price by hand to give a discount at the counter, which hides the discount on the record and makes the receipt look like a cheaper sale. ✎ Edit order already had an "Order discount" box (2026-11-26) and every receipt, email, pay page and Orders view already printed `orders.discount` — so the sale forms needed the same ONE box, not a new column or a new receipt line. The customer pays Florida tax on what they actually pay, so the discount comes off before the 6% (the rule web discount codes and Edit order already follow).
- **Rules:** the In-store, Remote and Trade-in forms carry one **Discount** row ($ | % switch + a box; `components/admin/instant-sale/SaleDiscountRow.tsx`); a percent is turned into dollars to the cent ONCE on the server (`resolveSaleDiscount`, `lib/in-store-sale.ts`) and only the dollars are stored (`orders.discount`) — the percent survives only in the order note ("Discount 10% ($186.00)"). The discount never exceeds the items total and never touches shipping. With bullion on the sale the discount comes off the TAXED items first (`inStoreTotals` caps `taxFree` to the discounted base), so the bullion stays tax-free until the discount is bigger than everything else — the same arithmetic as `computeEditTotals`. Per-line discounts stay an ✎ Edit order affair (not on the sale forms — owner pick 1 of mockup 1 was one order-level box). A Remote invoice's discount is the same dollars at any address (`payPageTotals`) and is sent to PayPal as the breakdown `discount` (`createPayPalOrder`), never folded into unit prices. ⛔ No "reason" box: the Note line is there if the owner wants to say why.

## Wire transfer on a Remote sale: bank details live in Settings, never in the repo; the reference is the order number (2026-12-11 (1))

- **Why:** some customers pay large invoices by wire. The sender's bank needs the full routing and account number (owner decision 2: full numbers, not last-four), so they must print on the invoice — but a bank account is not code. They are typed ONCE in Admin → Admin Settings → Wire transfer details (`shop_settings.wire_instructions` jsonb) and prefilled into the Remote sale form, where the owner may edit them for one invoice (`remote_sale_invoices.wire_instructions`). A test greps the wire files for any 9-digit run.
- **Rules:** the wire's **reference is the order number** (what the owner matches at the bank); **Mark paid by wire** records the sale through the same `recordOfflinePayment` path as Zelle/check (`payment_method remote_wire`, the date + memo in `payment_response.wire` and in `payment_reference`) and the paid receipt names the day the wire landed; ~~**Wire is a Remote method only** — `REMOTE_PAYMENT_METHODS` (In-store keeps its seven chips; decision 4)~~ — **REVERSED 2026-12-11 (7)** on the owner's word ("paid by should include wire transfer everywhere"): wire is in `IN_STORE_PAYMENT_METHODS` too, so In-store, Trade-in and Edit order take it with the same landed date + reference (see the entry above); a wire-only invoice still gets a pay page (no form, no PayPal — the wire block and "Nothing is held") reached by a quiet "View this invoice online" link, so Copy pay link works for a text (decision 1); nothing is reserved until the wire lands (the counter-offer rule). Spanish copies of every customer line; English labels typed in the Settings lines print as typed.
- **Customer sends label** (same release): a $0 shipping choice on BOTH sale forms (decision 3) recorded as `orders.customer_sends_label`; every surface says the label comes from the customer by email and that nothing was charged; no automation chases the label.
- **Fallbacks:** one dated SQL (`supabase/remote-sales-wire-2026-12.sql`); the new choices are REFUSED before it runs (bullion pattern) and every reader tolerates the missing columns by selecting with the optional columns first and retrying with the base list — the explicit column lists never gain them.

## eBay price markup is 20%, because eBay's fee is taken from the whole order total (2026-12-10 (1))

- **Why:** eBay's 15% Jewelry & Watches final value fee applies to item price + shipping + the buyer's sales tax, plus $0.40 per order. At a 15% markup the shop netted $1,654.65 on a $1,723 piece (order 14-15535-93891): the fee on the item alone exceeds the markup (15% of 1.15 S > 0.15 S), and the fee on the sales tax (~$25 here) is money the shop never sees. 20% nets ≈ the site price in a 7–8% tax state; 17.65% would only cover the fee on the item.
- **Rule:** `ebay_connection.price_markup_pct` = **20** (Admin → Admin Settings → eBay Sync). Change it only through that field, then "Push prices to eBay now". Etsy keeps its own markup (**14%**, checked live 2026-12-10; 6.5% + 3% + $0.25 + $0.20 fees → 14% nets ~2–3% over the site price) — decide separately.
- **Rule:** a markup change never touches sold items (locked `sold_price`, 2026-12-09 (2)) or per-item Best Offer minimums (dollar amounts).
- **Revisit:** at the 2027-01-10 check-up (`TASKS.md` 2026-12-10 (1)) — the owner's call if eBay sales pace drops clearly.

## A marketplace sale records the SITE price beside the sale price; a sold item is never marked up again (2026-12-09 (2))

- **Why:** the owner reported "the 15% markup did not apply on eBay" after item #41 sold at $1,981.45. It had applied ($1,723 × 1.15). The sale sweep wrote the eBay price into `sold_price` — the owner's own 2026-09-12 rule, "what the buyer paid" — and since a sold item's price is that lock on every screen, Admin showed the eBay figure as the site price. Worse, `computeEbayPrice` marked the lock up again in the preview ($2,278.67).
- **Rule 1 — `sold_price` stays what the buyer paid** (unchanged; it is history, never re-rounded or recomputed).
- **Rule 2 — the site's own price at the moment of a marketplace sale is written beside it:** `marketplace_sale_events.site_price` (shown under the Orders row as "site price $X") and `products.sold_site_price` + `products.sold_channel` (shown as "eBay · site $X" under the product's price and "Sold on eBay for $S · site price $X" on Manage eBay/Etsy). Read BEFORE the sale is applied (`marketplaceSaleSitePrice`); null — never a guess — when the item is already sold, has no numeric price, or is spot-priced with only a fallback spot. Cleared with `sold_price` when the item returns to Available.
- **Rule 3 — ⛔ a SOLD item is never marked up:** `computeEbayPrice` / `computeEtsyPrice` return the lock as the price with `locked: true`; the admin wording says "Sold … for", never "before markup". Guarded by the mapping tests ("never marks up a sold item").
- **Migration order is free:** the sweep retries the 6-argument `apply_marketplace_sale` when the 7-argument one is missing, and the Orders / Products reads drop the new columns when they are missing. Older marketplace sales keep no site price (not knowable); item #41 is filled in by the SQL by arithmetic.
- **Evidence:** `CHANGELOG.md` 2026-12-09 (2); SQL `supabase/marketplace-sale-site-price-2026-12.sql`.

## Buy receipts → the sheriff's FinderPawn ticket (2026-12-04 (3))

- **Owner:** "update the buy receipt form to match our new reporting requirement with the Collier sheriff's dept"; "limit what goes on the customer copy"; "limit what gets printed at all, most we will keep internally"; one seller area, no redundant name boxes; mockup 2 → "Yes, build it".
- **What prints:**
  - Seller's copy: name, phone, email, address, items (description only) and money. ⛔ No ID type, no ID last 4, no date of birth, no item weight.
  - Shop copy: the same, plus ID type · last 4 · DOB, and the item detail line (type · metal · karat · grams).
  - ⛔ Never printed or emailed: the full ID number, issued-by, country, gender, race, height, weight, hair, eyes, employer.
- **Stored as FinderPawn's own codes** (NCIC: M/F/U, W/B/H/I/A/U, BRO, HAZ …, height in inches) so the ticket gets exactly what its lists hold. If FinderPawn changes a list, update `lib/buy-receipt-details.ts` after reading the page again.
- **Full ID number kept internally** (admin-only RLS row). The paper prints the last 4 only. The pickup log still keeps the last 4 only.
- ⛔ **AI never reads race or employer** off an ID; the owner picks them. The ID read fills only empty boxes.
- **Fill form from ID reads every kind of ID** (owner, 2026-12-05: "make sure that the form can read passports and all sorts of id's too"). Height in any printed style (Florida prints `6' -02"`) and metric; Issued by = a US state only (passports / federal / foreign → empty); Country from the printed address replaces the default US only when no part of the address was typed. ⛔ Never the place of birth or the issuing office as an address. A new card style that does not fill = add the style + a test in `lib/buy-receipt-id-read.ts`, never loosen the "Never guess" rule. Evidence `CHANGELOG.md` 2026-12-05 (1).
- **Transfer = the bookmark,** owner's choice. The ticket goes to the clipboard of the computer in use, never to a server. ⛔ The bookmark never presses Submit and never touches photo boxes; the owner checks and submits. No automation submits anything on FinderPawn.
- **Employee** = "Christopher Surette" on every ticket (owner).
- **BUY number → each item's Owner Number,** because FinderPawn's Control Number is read-only and FinderPawn numbers its own tickets. The owner asked for the Control Number "if that's acceptable"; it is not possible.
- **Coins** → "Coin Sets (Commerative/Collector)" and **bars** → "Bar (Gold or Silver)" (owner). Rose gold → "Other", with "(rose gold)" in the description.
- **Start date: receipts from Dec 5, 2026 on** (owner, 2026-12-04 (5): "no receipt Dec 4 or earlier will be entered"). One constant, `FINDERPAWN_START_ISO` in `lib/finderpawn.ts`; older receipts show no FinderPawn card and never count as "Not in FinderPawn yet".
- **"Missing" reminders stay, ⛔ never required** (owner, 2026-12-04 (7): "keep missing warnings, but dont make them required"; replaces (6) "remove any missing warnings"). The card says "Not filled in (optional): …"; empty FinderPawn boxes are grey on the form. Saving needs only the seller's first + last name, one item and how they were paid; Copy and the bookmark work with gaps.
- **Evidence:** `CHANGELOG.md` 2026-12-04 (3)–(7).

## No awkward wraps in card titles and text (2026-12-04 (2))

- **Owner:** "we dont want awkward wraps".
- **What counts as awkward:**
  - a card title over 2 lines at 375 px or wider;
  - one word left alone on a last line;
  - a narrow multi-column grid that breaks a title into a stack of single words.
- **Fixes, in this order:**
  1. Fewer columns at that width.
  2. `text-balance` for titles and centred intro lines; `text-pretty` for body text.
  3. Shrink in place by about 1 px (see the compact-labels rule).
- **Never:** reword, move or stack labels to fix a wrap.
- **Before building:** check wraps on new card grids at 375 / 768 / 1024 px, EN + ES. 320 px may run to 3 lines.
- **Evidence:** `CHANGELOG.md` 2026-12-04 (2).

## Coins get their own page, `/gold-silver-coins`; `/bullion` keeps bars (2026-12-02)

- The page buys coins for their metal and says rare dates CAN be worth more (owner: "we do sometimes pay higher for rare date") — never a promise of collector prices. "Coins We Don't Buy" stays, softened with "bring in anything, we'll check it".
- Photos: public-domain only (U.S. Mint PD-USGov, BnF PD, Daderot CC0), credited on the page — **one owner-approved exception (2026-12-03, asked and answered "Yes, use it with credit"): the Krugerrand photo, CC BY-SA 4.0 (Gruener Panda / coininvest.com), with its credit + licence link in the page's credit line; that credit stays as long as the photo does. Any further CC BY-SA photo = ask again.** **Second owner exception (2026-12-03 (8)): the gold-round card uses the owner's chosen photo from an eBay listing (`i.ebayimg.com`, listing 146478727283) — NOT openly licensed (no credit line possible), used on the owner's instruction after being told a dealer's product photo (APMEX, declined) is someone else's copyright. Replace it with the shop's own photo of a round when one exists; if the photo's owner ever objects, swap it back to the drawn disc (one line).** Never use a competitor dealer's own product photo (APMEX etc.). **2026-12-04: the owner's own photos (sent by WhatsApp) now fill every remaining coin + bar card; own photos need no credit line.** Two of them (1945 nickel, Stillwater round) look like dealer/listing shots and the owner did not confirm the source when asked — treat as owner-supplied; if a rights holder objects, swap that card back to its drawn fallback (one line). **Never put a poured bar with iron-cross / eagle-and-wreath stamps on the site** (owner replaced it with a plain Monarch bar after the flag). Otherwise CC BY-SA coin photos are NOT used (Commons' LicenseShortName can say "Public domain" on BY-SA files — check the file page's license tag). Coins with no PD photo show a drawn disc until the owner shoots real coins.
- `/bullion` ranks and stays as is except ONE owner-approved link to the coins page (Mockup 3 question 5). Header menu / footer unchanged unless the owner asks.

## The Coins campaign buys gold and silver only; bullion and bars get their own ad group (2026-12-02)

- **Rule (owner):** *"Those gold and silver coins are all I want"* — the Coins campaign (renamed "NEJ Gold & Silver Coins + Bullion - Search") targets only metal-named searches (gold / silver coins, Eagles, Krugerrands, junk silver, Morgan dollars, halves) and, in its own **Bullion & Bars** group, bars / bullion / platinum / palladium. Generic coin keywords with no metal ("who buys coins", "sell old coins", "coin appraisal", "sell coins near me"…) are PAUSED, and everyday-coin searches are blocked (state quarters, presidential / Sacagawea / Susan B. Anthony dollars, foreign coins, paper money, stamps, value checkers).
- **Why:** 14 days of search terms showed the generic keywords spending ~95% of the campaign on non-precious coins; the owner's 10-22 rule already ranks coins below jewelry / gold / silver.
- **Trade-off accepted:** generic coin keywords brought most of the recent Coins conversions, so spend and conversions will drop. Undo path (in `TASKS.md` 2026-12-02 (1) item 7): if Coins averages < ~$4/day with 0 conv by ~Dec 16, re-add only `"sell coins near me"` + `"coin buyers near me"` with the everyday-coin negatives kept.
- Coins / bullion stay a separate campaign from Sellers (Sellers keeps its broad `coin` / `coins` / `bullion` negatives) so coin money never competes with jewelry / gold / silver money. Every ad line comes from the landing page's own words (`/bullion` until a coins page exists).

## Custom Buy links: the owner sets the length, 1–720 whole hours; buyers may counter back 3 times (2026-11-29)

- **Rule (owner):** every custom Buy link — counter-offer, Check Availability "Available", Remote Sale "Pay online" — gets a length the owner picks when sending: **whole hours 1–720** ("as little as one hour… whole hours, no minutes"), one rule `lib/link-hours.ts`, one picker `LinkHoursPicker`. Starting choices = the old fixed values (72 h / 48 h / 7 days). **Change deadline** on a live link moves its end to N hours from now and **reopens** an expired one while the piece is still for sale. ⛔ Never minutes, never a date-time box (owner swapped "pick a date & time" for "Custom hours").
- **Rule (owner):** on a counter-offer the buyer may **counter back**, eBay-style: above every offer they made (never the same or lower) and **no upper limit — at or above the counter is fine** (owner, 2026-11-29 (2): "if they want to offer more than my counter, let them"), **held through PayPal like a first offer** (Accept charges at once), at most **3** counter-backs, then call/text. The owner's next counter must come **down** (below their last counter) while their offer is still under it; once it reaches the counter, only today's price caps it. ⛔ Never re-add a "below your counter" cap. Check Availability links: no counter-back (shop price, not a negotiation).
- **Why:** a fixed 72 h was too long for some pieces and too short for others; the owner wants the eBay back-and-forth without buyers walking back an offer.
- **How to apply:** a new Buy-link type uses `parseLinkHours` + `LinkHoursPicker`. The 72-hour **offer answer window** is NOT a Buy link — it is PayPal's guaranteed 3-day hold and stays fixed. A link email after the first needs its own Resend idempotency key (the status key silently drops a repeat). Thread columns (`parent_offer_id`, `round`) are read separately from `OFFER_COLUMNS` so offers work before their SQL.

## Every browser upload through our routes stays under ~4.5 MB — shrink photos first (2026-11-27)

- **Rule:** any photo the browser sends to a `/api/*` route is shrunk in the browser FIRST — a batch with `prepareLeadPhotos` / `shrinkFormPhotos`, one admin photo with `prepareSinglePhoto(file, (f) => shrinkPhotoFile(f, LISTING_PHOTO_TIER))` (`lib/listing-photo-upload.ts`). ⛔ Never `body: file` with a camera original. Non-photo files (PDFs) get a client cap ≤ 4 MB with a plain message (`TAX_CERT_MAX_BYTES`).
- **Why:** Netlify caps a function request at 6 MB and base64-encodes a binary body (~33%), so ~4.5 MB is the real ceiling. Above it the request is refused before our route runs — no JSON, no 413 — and the screen shows the browser's bare network error ("Load failed" on iPhone, "Failed to fetch" in Chrome). It bit the lead forms (2026-09-20) and then Text Deals (2026-11-27 (4)), which was added later and never got the shrink.
- **How to apply:** a new upload screen reuses one of the helpers above and wraps its `fetch` so a thrown network error shows `PHOTO_CONNECTION_DROPPED`-style plain words. A server size limit above ~4.5 MB is unreachable on Netlify — put the real limit in the browser. Large media (video) goes straight to its store (tus → Cloudflare Stream), never through a function.

## Get Directions: phone/tablet menu + top of /contact (2026-11-26)

- **Decision (owner, proposal 1 → "Build A"):** the phone/tablet menu carries a "Get Directions" / "Cómo Llegar" row right after Call and Text (map pin, gold, like them). The top of /contact shows Call and Get Directions as two matching outline pills in one row (stacked on phones), Call first, the hours line under both.
- **Why:** walk-ins are the strongest channel, and a desktop visitor had no quick directions link (the only one on /contact sat far down in Visit Us). A quieter text link (B) was offered and not picked.
- **How to apply:** ⛔ every directions link uses `directionsHref()` (Google Maps) — never an Apple Maps or hand-built URL: the site-wide Ads listener (`isDirectionsHref`) counts only Google Maps links, and every directions button should behave the same. Keep Call first wherever the two sit together.

## Site header below 1280px: three-line menu icon, ES/EN at every width (2026-11-26)

- **Amended same day (owner, 2026-11-26 (6)):** the three-line icon is used ONLY below **430px**, where the worded button can't fit comfortably beside ES. From 430 to 1279px the worded MENU / CLOSE (MENÚ / CERRAR) pill is back, in its old look. "Comfortably" = name not clipped with 8px to spare and the cart badge ≥ 4px off the pill's outline, in the widest case (Spanish CERRAR, open) — first true at 422px. ⛔ Don't move the 430 switch down without re-measuring that worst case; ⛔ choose the look in CSS (both the icon and the word are rendered), never with a JS width check (flash on load). The points below still hold for the icon below 430.

- **Decision (owner, mockups 1–5 → "Yes, build it"):** the worded menu toggle (MENU / CLOSE, MENÚ / CERRAR) is a **three-line icon** (Lucide `menu`, an **X** — `close` — while the menu is open) on every width where it shows (below `xl`, 1280px). Same box and icon size as the phone and cart buttons (32px, 28px below 350px), gold like the phone icon, label in `aria-label` (`t('menu')` / `t('close')`). The **ES/EN chip shows at every width** (it was `md:` and up since 2026-08-17). The cart count badge stays where it always was (`-top-1 -right-1`).
- **Why:** owner wanted ES visible on phones. The worded pill was the widest control in the row (CERRAR worst). Proposals 1–4 squeezed spacing and then nudged the badge inward; the owner rejected the badge nudge and asked for a hamburger instead, which made ALL the spacing changes unnecessary: with today's spacing every width 320–1279px has ≥ 8px spare, and the badge sits ≥ 8.9px from the icon's lines (before, it sat flush against the MENU outline below 400px).
- **How to apply:** ⛔ don't bring back a worded toggle or a bordered pill below `xl` without re-measuring 320–430px with the ES chip in place. ⛔ Don't add narrow-band `.site-header-language` rules — none are needed. ⛔ Don't move the cart badge inward to buy room (owner: badge stays out to the right, not over the cart). Rules live in `HEADER_STYLES` in `SiteHeader.tsx` (`.menu-toggle` block) — still no backticks in that template literal. ⛔ Keep the `@media (min-width:1280px){ .menu-toggle{display:none} }` rule: the block's unlayered `display:flex` beats Tailwind's `xl:hidden`, and without it the icon showed on desktop (caught 2026-11-26 before any push). Reverses the 2026-08-17 "chip below md hidden" call (second postscript in *"The header brand row is full on a phone"* below).

## Chris's email signature: ONE block, from `lib/email-signature.ts` (2026-11-26)

- **Decision (owner, mockups 1–6 → "Build 4c at 12 px"):** every customer email signed by Chris ends with the same block — "— Chris Surette" (Georgia 20px) above a white card with a 3px gold top bar: octopus logo left (56×43, `email-signature-logo.png`), NAPLES ESTATE JEWELRY (12px, 0.4px spacing), "Call or text (239) 404-8505", info@; then a cream strip with the one-line address + NaplesEstateJewelry.com (centred when it wraps on a phone). No "and the Naples Estate Jewelry Team".
- **Where:** thank-you follow-ups (the line "Chris" in a template); offer, Check Availability and remote-sale invoice emails ONLY when the owner typed a note (the note itself is no longer signed "— Chris"); Email Campaigns sent with the "Chris" sender (above the unsubscribe footer). No-reply campaigns and all other order / receipt emails: no block.
- **How to apply:** ⛔ never hand-write a "— Chris" / "Chris" sign-off in an email builder — call `chrisSignatureHtml` / `chrisSignatureText`. ⛔ Don't widen the business-name spacing, the logo cell or the padding without re-measuring the invoice on a 360 px phone (12px at the old 1.4px spacing wrapped). Phones get tighter cells from the ≤480px rule in `EMAIL_SIGNATURE_STYLE`, and the logo hides at ≤340px (owner, mockup 7, 2026-11-26 (3)); computers keep the full spacing. A changed logo = a new file name.

## Google Ads work runs only through this project's agent (2026-11-25)

- **Decision (owner):** *"when it comes to 3, log that here... ill only work with an agent from this project"*. The separate ads agent (whose briefs the owner used to paste in, checked against code + DECISIONS first) is no longer part of the workflow. Every Google Ads change is made or recorded here: `CHANGELOG.md` with the before state + "To reverse", and a dated `TASKS.md` check-up with its decision rule.
- Earlier rules still hold: account 321-137-8976; no Max conversions; no buy-wording negatives; never negative `naples jewelry buyers` or a competitor's name; ask before any account change; live ad-text changes = copy into the same ad group paused → edit → enable → pause the original once Eligible.

## The showroom address names no other business — "inside Sharon Lynch Collections" is gone everywhere (2026-11-25)

- **Decision (owner):** *"remove 'inside sharon lynch collections' from everywhere.. we now have proper signage and we are just as much the shop as sharon"*. Our own sign is up, so the shared-suite landmark is no longer wayfinding we need, and it made the business read as a guest in someone else's shop.
- Every surface prints the plain address (`addressOneLine()` / `streetLine()` + `cityLine()`); the one "how to find the door" sentence is `wayfindingSentence()`: *"… at 6240 Shirley St, Suite 104 — look for the Naples Estate Jewelry sign."*
- ⛔ Do not re-add a landmark naming the other business (site, emails, receipts, prints). `no-shared-suite-name.test.ts` enforces it in the app.
- **Supersedes** the 2026-08 rules below that called the landmark load-bearing wayfinding ("inside … — a destination", "keep it in the pickup directions", `ShowroomAddress`'s second line). Those sections are history.
- The street address stays byte-identical across GBP / eBay / Etsy / citations (NAP); off-site listings that carry the "inside …" wording are the owner's to edit.
- Google Ads (2026-11-25 (7), owner's yes): the walk-in description is now *"No appointment needed during open hours. Visit our showroom at 6240 Shirley St."* (ES *"…Visite nuestro salón en 6240 Shirley St."*); the 5 old ads are paused — ⛔ never re-enable them. Method for live ad text changes: copy into the same ad group paused → edit the copy → enable → pause the original once Eligible (no serving gap).

## Follow-up thank-you = "Rob's blend": the AI writes ONLY the opening line; the review ask is fixed, direct and the same for everyone (2026-11-25)

- **Decision (owner, after a friend's review of mockups A/B/C + mockup 1 "Yes, both together"):** step 1 = personal opening → (11-25 (2), owner: "it makes it seem like the email is not 100% about the review") "If any questions come up about your visit or your receipt [buyers: your order — many never visit], just reply to this email, or call or text me at {phone}." → "As a small local business, your review means the world to us… Would you take a moment to share your experience?" → a button → "Here whenever you need us" (BELOW the review) → "A couple of things for later" (guides · pass the number along / buyers "Ready to sell something?") → "Chris, and the Naples Estate Jewelry Team". No "treated fairly", no "I hope", no "if you have a minute". "Small LOCAL business" until the owner says "family" is true.
- **The AI writes the opening only** — 1–2 sentences from the item NAMES and the owner's note. The review request, box, cards and sign-off are fixed template text.
- **Why:** Google forbids selective review asks (gating) — a fixed, identical request keeps every email safe to send unseen, while the opening carries the personal touch the owner wanted ("analyze what I put on the receipt"). Supersedes the 2026-11-24 "review = soft last line / if you have a minute" wording (the no-gating rule itself is unchanged).
- **How to apply:** ⛔ never let the AI write or reword the review request; ⛔ never give it amounts, weights, ID / address / phone / email or the receipt's printed Notes (`cleanItemForAi`, `openingUserPrompt`); every answer passes `checkAiOpening` before it is stored, else the standard line. The day is the `{when}` placeholder (Change time can never make it wrong). Opening columns are read on their own query (`loadOpenings`), never in `MESSAGE_COLUMNS`. An opening the owner typed is never replaced automatically. A new sale / buy screen needs no change; one that edits items should call `resetOpenings`.

## "Note for the thank-you email" is INTERNAL ONLY — its own column, never printed, never emailed as written (2026-11-25)

- **Owner:** "make sure the 'note for the thank you email' never prints on either paper copy of the receipt, so the customer doesn't see it when signing... internal only.. it can show on the buy receipt page internally."
- **How to apply:** `buy_receipts.thank_you_note` / `orders.thank_you_note`, read / written only through `lib/thank-you-note-server.ts` and the opening writer. ⛔ Never add it to `BUY_RECEIPT_COLUMNS`, the order detail select, the paper (`BuyReceiptSheet`), the Print Station, the receipt email, an invoice / print-out / gift slip (`follow-up-opening.test.ts` scans them). The card lives beside the paper and is `print:hidden`. ⛔ Not the receipt's **Notes** field — Notes PRINTS and goes in the seller's emailed copy.

## Buy receipt "Customer input mode" REMOVED (2026-11-25)

- **Owner:** "we can remove customer mode from the buy receipts... I don't use it anymore now that the form gets filled from the ID."
- **What went:** the button, the locked screen, the staff code, the lock cookie + proxy bounce, `requireAdmin`'s 423 lock check and its `duringCustomerMode` option, the tab guard (and the account layout that only held it). The 2026-10-03 entries below are history. The "Mailing list" box stays on the form.
- **How to apply:** don't re-add a per-browser lock for a hand-over without a fresh mockup; to restore the old mode, take the files from the GitHub commit before the 2026-11-25 push (`CHANGELOG.md` 2026-11-25 (1) lists them).

## Editing an order: FULL CONTROL — nothing locked, the tax follows every change, warnings instead of locks (2026-11-26 (1)) — SUPERSEDES the 2026-11-24 (11) entry below

- **Decision (owner, mockup 1 "Yes, build it" + all 5 recommended picks):** ✎ Edit order can change everything on any non-deleted order, paid or not: items, prices, quantities, discounts, shipping, "Bullion — no sales tax" per line, the tax, "Paid by" (orders paid outside the site) and Refunded (paid, not PayPal). Picks: (1) the payments must add up to the new total to save; (2) PayPal and Trade-in orders are editable with warnings — PayPal's "Paid by" + Refunded and the Trade-in credit part stay as saved; (3) keep a manual "Charge FL sales tax when it applies" box; (4) removing a listed piece from a paid order puts it back on sale, adding one marks it Sold; (5) a payment's type can change as well as its amount. "Mark Refunded" on a non-PayPal order asks first.
- **Why:** the owner rang NEJ-20261124-LL8G0 before the bullion box existed and had to fudge the price so price + tax ≈ $2,200; the 11-24 locks left no way to correct it, and pressing "Mark Refunded" to get around them wrote a refund that never happened. Editing records what happened — it never moves money — so the locks protected nothing the warnings don't.
- **How to apply:** the rules stay in ONE place (`lib/order-edit.ts`: `orderEditRules`, `taxApplies`, `editTotals`, `keepFixedMoney`, `editRefusal`) and the server re-checks them. ⛔ Never re-add money locks without the owner's word. ⛔ The tax rule is `taxApplies` = Instant Sale / checkout's `inStoreChargesTax` — never a second copy. ⛔ PayPal orders: never write `refund_amount` / payment parts from an edit (`apply_paypal_refund` owns them). ⛔ A name-only fix never re-figures an old order's totals (unchanged numbers keep the saved ones). "Paid by" is saved exactly as Instant Sale saves it (`payment_method`, `payment_reference`, `payment_response.payments`).

## Follow-ups: ONE thank-you email per seller / shop buyer, the review a soft last line, same email for everyone (2026-11-24)

- **Decision (owner, mockup 1 "Yes, build it", option C + all defaults):** Admin → Follow-ups covers sellers (buy receipts with an email, Trade-ins too) AND shop buyers (paid orders with an email). Step 1 = the thank-you, style A ("a note from Chris", plain, from "Chris at Naples Estate Jewelry" `<info@>`), next morning 10 AM (buyers: after pickup, or the morning after "Delivered"; 7 days after shipping if never delivered). Step 2 for each (sellers ~6 months "whenever you're ready", buyers 30 days "care tips") is built and **OFF**. Auto-send with time to step in: Send now / Change time / Skip / Pause all. One thank-you per address per 90 days; nothing older than 14 days is scheduled automatically; no Sunday sends.
- **Why:** reviews are the business's weakest local signal (a same-named competitor has ~2× the count), and a thank-you the morning after reads personal. ⛔ Google forbids "selectively soliciting positive reviews" (review gating) and the FTC's 2024 rule (16 CFR 465) forbids rewards for reviews — so every person gets the same email, the ask is "if you have a minute", never "if you enjoyed it", and there is no happy/unhappy split. The review link is in step 1 only.
- **How to apply:** wording lives in `DEFAULT_FOLLOW_UP_TEMPLATES` (`lib/follow-ups.ts`) and owner edits in `follow_up_settings.templates`; a test fails if a default says "if you enjoyed / loved / were happy" — keep it. Skip is for dealers / regulars / "please don't email me", never to leave out unhappy customers. Any unsubscribe anywhere stops follow-ups (`suppressMarketingEmail` → `recordFollowUpUnsubscribe`); a new marketing-email path must also respect `follow_up_stops`. Sending is claimed (`scheduled → sending`) before Resend is called — never send without the claim. ⛔ Never add `after()` for these sends; the 15-minute sweep is the only sure runner on Netlify. A new place that records a sale or a buy with an email needs no change if it writes `buy_receipts` / `orders` as today.
- **buy_receipts access (2026-11-24 (10)):** the service role may READ only nine columns (`supabase/follow-ups-receipts-grant-2026-11.sql`: id, receipt_number, seller_name, seller_email, seller_phone, seller_language, total, status, created_at). ⛔ Never widen it to a table grant and never add ID columns; a test (`follow-ups.test.ts`) fails if `follow-ups-server.ts` reads any other column. A seller-side failure must never stop the buyer side of the sweep.

## Bullion is tax-free PER ITEM on the Instant Sale screens; the checkout's order RPC is never changed for it (2026-11-24)

- **Decision:** every Instant Sale item (In-store, Remote, Trade-in) has a "Bullion — no sales tax" box. Ticked items are left out of the 6% (`inStoreTotals` `taxFree`); a shipment taxes only the non-bullion share of the shipping (owner pick 3), so all-bullion = no tax at all. Listed items typed Coin/Bullion start ticked (pick 2); unlisted bullion must be Gold / Silver / Platinum (pick 4). Each bullion line is marked `order_items.tax_free_bullion` AFTER `create_paypal_order` writes it (`markBullionLines`) and named in the order's internal note; receipts print "Bullion — not taxed" + the law line (pick 5).
- **Why:** Florida DOR TIP 25A01-03 (bullion exempt at any price from 2025-08-01) and TIP 26A01-08 (99.5% gold / 99.9% silver coins from 2026-07-01); Rule 12A-1.0371(6) wants the metal, quantity, form and price of each exempt item on record, or the whole sale is taxable. The checkout RPC is shared with every web sale, so it stays untouched; the mark is a separate update, and every reader reads it on its own (`lib/bullion-sale-server.ts`) so pages work before the SQL.
- **How to apply:** a new sale screen that computes tax must pass `taxFree` to `inStoreTotals` and call `bullionNotReadyError` → `markBullionLines`. ⛔ Never add `tax_free_bullion` to an existing `order_items(...)` select (pages would break before the SQL); merge with `withBullionFlags`. The web checkout / Make an Offer / admin "Create order" do NOT have the box — no coin/bullion is listed in the shop; adding bullion to the shop needs its own change. Jewelry, sterling and collectibles are never bullion.

## Shipping update emails are a PER-ORDER setting, separate from "Update customer via email"; off never stops the tracking, back on never catches up (2026-11-24)

- **Owner:** mockup 1 → *"Yes, build it"* (picks: box starts on; Turn off / Turn on on the Delivery line; no catching up; wording "Send customer shipping updates"). Record `CHANGELOG.md` 2026-11-24 (3).
- **Two boxes, two jobs:** "Update customer via email" = the hand-sent Shipped email only. "Send customer shipping updates" = the three AUTOMATIC emails (expected date, out for delivery, delivered). Neither box controls the other.
- **Stored on the order** (`orders.delivery_emails`, `delivery_emails_on_at`), ⛔ read/written ONLY through `lib/order-delivery-emails-server.ts` on its own query — never in a shared select. Missing column = ON (as before).
- **Off:** the package is still registered and tracked (the order page keeps showing it); `applyTrackerUpdate` stores the scan and sends nothing. The Shipped email then never promises follow-ups. **Back on:** only scans at or after `delivery_emails_on_at` send — a skipped email is never sent late.
- ⛔ Save Fulfillment saves the setting BEFORE marking Shipped (registering the package can send at once). Any new automatic customer email about a shipment must also pass `scanAllowsDeliveryEmail`.

## `/magnet` is its own landing page — the owner's REAL truck photo or nothing; held until it exists (2026-11-23; photo set 2026-11-24)

- **Owner:** mockup 4 "C1" → *"Yes, build it"*. Record `CHANGELOG.md` 2026-11-23 (1).
- **Photo + strip (2026-11-24, truck mockups 1–4 → *"Build A at 117 px"*):** the owner's own photo, the FULL photo width ("zoomed out" — mockup 1's tight crops were *"too zoomed in"*), truck a little low in the frame, strip **10:3** (117 px on a 390 px phone; was 25:8 / 125 px) to save phone space. The file is cut to 10:3 itself, so the page crops nothing more. 7:2 (111 px) is the floor at full width — shorter cuts the roof or tyres. Record `CHANGELOG.md` 2026-11-24 (4).
- **Switch:** ONE value, `MAGNET_TRUCK_PHOTO` in `lib/magnet-landing.ts`. `null` = `/magnet` stays the counted 302 to `/free-evaluation` and the page 404s. ⛔ Never a stock, generated or stand-in truck in the live value — the photo is the point of the page (same rule as the owner photo on `/free-evaluation`). A later photo gets a NEW file name (CDN cache).
- **Layout rules (approved):** no header / footer / cookie notice; noindex, never in the sitemap; one-row brand (octopus left, name + "Gold, Sterling & Jewelry Buyers"; no "Naples, FL"); 10:3 truck strip (was 25:8 until 2026-11-24) with the round face; **gold = Schedule a Free Evaluation → `/free-evaluation`**, Call dark, Text outline (prefilled "I saw your truck"); the three buttons + today's hours fit the first iPhone screen — don't add height above them; directory for sellers (no social tiles).
- **The "more below" arrow** (`ScrollCue`) never covers a button or the hours: bottom-centre → bottom-right corner → not shown; gone after the first scroll for that page view; no bob under reduced motion. Anything new on the first screen that matters gets `data-cue-avoid`.
- **Counting, one way at a time:** while held `/api/magnet` counts; once live the page's `ScanBeacon` counts `magnet` (`PAGE_SCAN_SOURCES`). This supersedes the 10-31 "⛔ never let a page report `magnet`" — a page may now report it because the proxy no longer sends `/magnet` to `/api/magnet` once the page is live. ⛔ Never have both active (don't point anything else at `/api/magnet`).

## Spanish subscribers: every text and email goes out in the SUBSCRIBER's language (`homepage_subscribers.locale`); English stays word for word (2026-11-22)

- **One value per subscriber:** `homepage_subscribers.locale` ('en' / 'es'). Set by where they joined (the /es site, or "¿Prefiere español?" in the Join window — the window sends the language it SHOWS), a Spanish buy receipt's mailing-list add, or the owner's **Language** switch in Admin → Subscribers (Edit + Add; switching sends nothing). Email recipients with no newsletter row (accounts, past buyers) follow their LATEST order's language (owner "4A"); a Spanish newsletter row wins.
- **Texts:** Spanish confirmation / opt-in / "¡Es suya!" / "spoken for" / deal layout B with Spanish labels. ⛔ STOP and HELP stay the words to type in every Spanish text (Twilio acts on them). Spanish stop words (ALTO, PARAR…) are OURS: mark stopped + one Spanish answer. Never mark a Spanish row confirmed by hand — "Sí" / "Si" / "YES" from their phone does it.
- **Deals (owner "1B", "2A"):** Spanish pictures are a full second set (same photos, Spanish line / badge / "Foto N de M"), rendered beside the English at Preview; a Spanish subscriber with no Spanish set gets the English pictures — never none. Metal, purity and the labels are built in (`DEAL_METALS_ES`) — ⛔ never send them to the machine. The owner's words are machine-translated at Preview / send; the owner's corrections are NEVER overwritten except by "Translate again" (`spanishTranslationPlan`); a deal goes out with the automatic Spanish unread; a failed translation never stops a send (Spanish falls back to English words; the standard closing to the built-in Spanish one).
- **Email (owner "3A"):** Spanish recipients get the Spanish version only when BOTH subject and body are filled (`campaignVersionFor`); otherwise the English email. Spanish footer + `/es/unsubscribe`. Translate = visible words only; tags, links and images kept.
- ⛔ New customer text or marketing email → take a language, keep the English literal byte-identical, add a case to `spanish-subscribers.test.ts`. Spanish wording is Claude's draft — owner's translator to confirm (as the receipts).
- **Admin → Subscribers shows it (2026-11-24 (1)):** a sortable **Language** column (Español pill / English) replaced the ES label in Alerts; it is the CURRENT setting (sign-up language unless switched — only one value is stored). ⛔ Every field the table or Edit reads goes through `subscriberRowFromDirectory` (`lib/subscriber-sort.ts`) — the page once copied fields by hand and dropped both languages, so Edit opened on English after every reload though Spanish was saved.
- **Lead-form confirmations (2026-11-22 (3), owner "Yes, add it"):** the customer's "we received your inquiry" email follows the PAGE the form was sent from (the form sends `locale`; missing = English). Built in `lib/inquiry-confirmation.ts`; the owner's copy and the admin inbox stay English. Supabase account emails (sign-up / reset) are the one customer email left English — dashboard templates, owner's call later (`TASKS.md`).

## Spanish receipts: ONE language per order (`orders.customer_language`); the customer's emails and printouts follow it, the shop's copies stay English (2026-11-21)

- **Set by where they bought or by the owner:** /es checkout, an /es offer, the /es pay page set it automatically; In-store / Remote "Receipt language" (starts English), the Trade-in's "Both receipts" switch, and the order page's Language switch set it by hand. Older orders and anything unset = English (owner pick 4).
- **What follows it:** receipt/invoice email, Fulfillment updates, the 3 delivery emails, the pickup email, the one-page paper, Print Order, gift slip, pickup customer copy. Print pages also take `?lang=` ("Print in"), which does NOT change the order.
- **What never follows it:** shop/store copies, owner notification emails, admin screens (pick 6). A Spanish order's pickup STORE copy prints the English statement AND the Spanish one under it (the customer reads what they sign — same rule as buy receipts).
- ⛔ **Read the column only through `lib/order-language-server.ts`**, on its own query — never add `customer_language` to a shared select (a missing column would blank every receipt). New customer-facing email or paper → take an `OrderLanguage`, keep the English literal byte-identical, add a case to `spanish-receipts.test.ts`.
- **Words:** formal "usted"; built by hand, not `Intl` in Spanish (server and browser must agree); typed text prints as typed; a listed piece uses `title_es` when present (pick 2). ⚠️ The pickup statement and the tax-exempt line are Claude's Spanish — owner's translator/attorney to confirm (pick 5).

## Trade-in sale: ONE screen, ONE save, TWO records that name each other; the link lives in the payment lists (no SQL) (2026-11-21)

- **Why two records, not one:** the buy receipt is the Florida secondhand-dealer record of the gold (seller, ID, thumbprint, signed statement) and must exist on its own; the sale is an order like any In-store sale. The screen joins them; it never merges them.
- **Same form, not a copy:** the left half IS `BuyReceiptForm` (`trade` prop) — customer input mode, ID photo, thumbprint and print sets cannot drift from Buy Receipts.
- **The link:** buy receipt `payments[0]` = `trade_credit` (order number in `reference`, `order_id`); order `payment_response.payments[0]` = `trade_credit` (BUY number in `reference`) + `payment_response.trade`. Read with `buyReceiptTrade` / `TRADE_IN_COLUMN` (never the whole response). ⛔ `trade_credit` is written ONLY by `/api/admin/trade-in-sales` — never offered on the plain forms, never accepted by `normalizeSalePayments` or a plain `normalizeBuyReceiptInput`.
- **Money (owner picks 2026-11-21):** credit = min(gold, sale total); the customer pays the rest; gold worth more → the rest is paid to the seller ON THE BUY RECEIPT. Tax 6% on the full price, as every pickup — except items ticked "Trade-in — no sales tax" (2026-12-20, entry above). Pickup only; no drafts; no store-credit balance.
- **Pairs:** a trade receipt is never edited alone (void both, redo) and cannot be deleted until void. Void / Recycle Bin each ASK (an unticked box) whether the other goes too — never silently; the order side is record-only (the item stays sold).
- **Save order:** receipt → sale → link → emails. If the sale fails, the route deletes the receipt so nothing is half-recorded.

## Every logged customer email keeps its own copy; the viewer shows it in a SANDBOXED frame; older emails are rebuilt WITH a warning (2026-11-21)

- **Copies:** every `order_emails` insert goes through `logOrderEmail` (`lib/email-copies.ts`) with the email's HTML + text (`body_html` / `body_text`); a wiring test fails on any direct `from('order_emails').insert(`. Buy receipts keep their latest sent copy (`emailed_html` / `emailed_text`) in a SEPARATE write, so a missing column can never lose the emailed stamp. Before `supabase/email-copies-2026-11.sql` runs, writes fall back to the bare row — the email itself is always sent first.
- **Viewer:** `EmailCopyViewer` renders the copy in an `<iframe sandbox>` WITHOUT `allow-scripts` (links → new tab via `<base target="_blank">`); never `dangerouslySetInnerHTML` into the admin page (a test checks the sandbox).
- **Older emails** (no copy): invoice / receipt, manual Fulfillment updates and pickup receipts are rebuilt from the order AS IT IS NOW and always carry "⚠ Rebuilt from the order as it is now…". The automatic delivery emails are NEVER rebuilt (they printed the carrier's scan of that moment) — the pop-up says so. Remote-sale invoices rebuild without their Pay block (the warning covers it).
- Copies are text (~10–30 KB); pictures stay links. The pickup ID photo / signature are never in an email, so never in a copy.

## Local Pickup: Log Pickup on the order page — the ID photo and signature are PRIVATE, the customer copy and email never carry the ID, the AI only fills empty boxes (2026-11-21)

- **Where:** the Pickup card on a Local Pickup order (`shipping_method = 'pickup'`), never on an in-store sale (`in_store_*` — carried out at the counter). Logging marks the order Picked Up server-side and REPLACES the Fulfillment card's "picked up" email (one email, not two). `picked_up_at` is the first log and never moves. **Both cards agree (2026-11-22 (4)):** the Pickup card's "Picked up" follows the order's Fulfillment status AND shows whether a log exists (`pickupCardStatus`); Mark Picked Up in Fulfillment with no log → "marked picked up in Fulfillment · no pickup log yet"; ⛔ Unmark never deletes a log — it stays on file with a note.
- **Signing:** finger on the device the admin holds, full screen, **no lock** (owner: *"admin will be right there"*), Pointer Events + `touch-action: none`; or paper (Save & Print). A finger signature is a lossless WebP; switching to paper removes it.
- ⛔ **Private:** ID photo + signature only in the private `buy-receipt-ids` bucket under `order-pickups/<order id>/`, WebP checked, PATHS in `order_pickups`, shown by signed link only. The paper carries `data-nej-private` paths and the printing browser fills them (order page or Print Station) — never a stored URL. Delete Forever removes the folder.
- ⛔ **Customer copy and email:** never the ID photo, ID type or last 4, the signature picture (email) or prices. The email goes to the BUYER's address even when someone else picks up.
- **Different email (2026-11-22, owner's yes to mockup 1):** Log Pickup has two boxes — the order's email (ticked by default) and **To a different email** (typed) — one, the other or both. Each address gets its OWN email (never two addresses in one `to`) and its own Email History row. ⛔ The typed address is used for that email only — never written onto the order or the customer. Works on an order with no email. First log only. Recipients come from `pickupEmailRecipients` alone.
- **AI fill** (owner: *"fill the id info with AI like we do on the buy receipt"*): the buy receipt's own `/api/admin/buy-receipts/id-read` (nothing stored), EMPTY boxes only — ID type, last 4, a blank "Someone else" name. A name that does not match the buyer is a WARNING with a button, never an automatic switch.
- **Statement** = `PICKUP_STATEMENT` in `lib/order-pickup.ts` (owner's yes to mockup 1); change the words there only.
- **Copies:** store first, one job; store = ID + Staff line + order/print time beside the ID (no footer row — keeps ~6 items to one sheet); customer = name only + returns/hours footer; a paper pickup's customer copy has no signature row.

## Delivery emails, 4 of them: the expected-date email goes ONCE, in transit, with the carrier's date printed as given (2026-11-19)

- **Owner:** asked to email a delivery date when the package is first scanned and the carrier adds one; approved mockup 1 ("the 4-email plan").
- **Rule:** Shipped → Expected delivery date → Out for delivery → Delivered. Email 2 goes once per order (claim on `order_tracking.expected_email_at`), only for an `in_transit` tracker with a date that is today or later (Eastern), and only if neither later email has gone. ⛔ Never re-send when the carrier moves the date (the out-for-delivery email covers the real day). ⛔ The date is a DAY: `carrier_detail.est_delivery_date_local`, else the date part of `est_delivery_date` — never converted through a time zone. ⛔ No promise of a USPS hold / reschedule option in the email (signature packages; not verified) — the email says call or text us. Progress line stays 3 steps (a 4th wraps on phones).
- **Why:** every package needs a signature; knowing the day lets the customer be home (fewer missed deliveries / post-office trips).
- Record `CHANGELOG.md` 2026-11-19 (7); runbook `features/delivery-tracking.md`.

## Buy receipt for a Spanish-speaking seller: the seller's copy follows the seller's language; the shop copy stays English and adds the Spanish statement (2026-11-19)

- **Owner:** asked how the two printed copies should handle Spanish speakers; shown Claude's recommendation + static mockup 1 (alternatives ranked: both copies Spanish — the file / sheriff copy in Spanish, avoid; 2 copies of each — double paper, no gain; one bilingual page always — nothing to remember but every English receipt changes; the owner's own idea, Spanish copy + plain English copy — the seller signs a statement they cannot read). Owner: *"Yes, build it"*.
- **Rule:** one switch, "Seller's copy: English / Español", starts on English, saved on the receipt (`buy_receipts.seller_language`, `en` | `es`, default `en`). Español → the seller's copy (paper) and the emailed copy are Spanish; the SHOP copy stays English and prints the ownership statement a second time in Spanish right under the English one (the seller signs that copy). ⛔ The shop copy is never fully Spanish (it is the record kept on file / for the sheriff). ⛔ What the owner types (names, item descriptions, notes) prints as typed — never machine-translated.
- **Words:** every printed / emailed word lives in ONE file, `lib/buy-receipt-language.ts` (`BUY_RECEIPT_PAPER_WORDS`, `BUY_RECEIPT_EMAIL_WORDS`, ES payment and ID-type labels, the two Spanish statements). The English values are the old literals, pinned in `buy-receipt-language.test.ts`; a test also fails if a Spanish key is missing. A new printed word goes in both languages there.
- **Dates:** the Spanish date and time are built by hand from the Eastern day key and the English time ("19 nov 2026 · 2:14 p. m."), never `Intl` in Spanish — the server (email) and the browser (paper) must print the same, and ICU versions differ.
- **⛔ `seller_language` is in `BUY_RECEIPT_COLUMNS`** (the station prints from the row): the SQL (`supabase/buy-receipts-seller-language-2026-11.sql`) must run BEFORE a deploy, and the column must never be dropped while that code is live. A missing value reads as English (`buyReceiptLanguage(row)`).
- **Paper:** the Spanish statement adds 37 px to a shop copy → with pictures one sheet holds 1 item (English 2); without, 9 (English 10). Accepted; ⛔ not won back by shrinking the pictures or squeezing the signature row (owner, 10-06).
- **Legal (not legal advice):** FL Stat. §538.04 (2026 text, read 11-19) is silent on the form's language and on giving the seller a copy; (3) requires a signed rightful-owner statement with no fixed wording. The Spanish statement is Claude's translation — the owner has it approved by an attorney / certified translator (the English one is also still "confirm with your attorney").
- **Not built:** the seller choosing the language on the customer-input screen (owner picks it on the form). Files: `STRUCTURE.md` → *Buy receipt seller language*. Record `CHANGELOG.md` 2026-11-19 (2).

## Hero slideshows B/C never mount mid-spin — on Safari they mount at pane A's reveal (2026-11-18)

- **Measured** on the owner's iPhone with the hidden `?heroDebug=1` readout: the iPhone "double stutter" at the first transition was exactly two frames — 53 ms when slideshow B mounted, 59 ms when C mounted — because Safari has no `requestIdleCallback` and the fallback timers (2.5 s / +0.3 s) fired mid-spin. Chrome's idle path mounts them ~1 s in, before the ring shows.
- **Rule:** a whole-carousel mount costs ~50–100 ms on a phone; it must land where nothing visible is moving. On browsers without `requestIdleCallback`, B mounts the moment pane A is revealed (`HomeHero onReady`) and C `SAFARI_ARM_C_AFTER_B_MS` (150) later — both inside the fade-in's 260 ms invisible delay. ⛔ Never go back to a fixed timer. If the fade-in delay is ever shortened below that, move the mounts before the reveal. Guard `lib/__tests__/hero-pane-arming.test.ts`. (Same lesson as the 2026-08-06 C-mount-during-scroll stutter.)
- **Method:** Safari can't be traced from the Windows PC — a temporary on-phone readout (`?heroDebug=1`, code-split, data stays on the phone) is how an iPhone-only stutter gets measured. It was REMOVED 2026-11-18 (12) after the owner confirmed the fix ("Smooth"); if needed again, rebuild it from the `CHANGELOG.md` 2026-11-18 (8) description.
- Record `CHANGELOG.md` 2026-11-18 (8)–(10).

## Hero ring cards keep `will-change: transform` — it removes the once-per-card hitch (2026-11-18)

- **Owner:** *"a very slight ... stutter each time a new photo completely comes onto the screen"* → *"Yes, add the fix"*.
- **Rule:** `.card` in `next-app/carousel/components/Carousel.module.css` carries `will-change: transform`. ⛔ Never remove it as "unneeded" or move it to the photo (`.img` — measured: no help). Without it Chrome's compositor misses one card tile per card step (`missing_tile_count: 1`) and the whole ring skips a frame every ~2.7 s; with it, 0 skipped frames, same sharpness, same raster work. Guard `lib/__tests__/carousel-card-layer.test.ts`.
- **How to check a "stutter" claim:** the page's own frame timing (rAF / long-animation-frame) cannot see it — it lives in the compositor. Record a Chrome trace (throwaway profile, visible window) and count `Display::DrawAndSwap` gaps > 25 ms and `TileBasedLayerImpl::AppendQuads checkerboard` events; test CSS by injecting it into that test browser before changing code. Separate from the weak-machine FREEZE rule below (that one is sustained low FPS, not a single held frame).
- Record `CHANGELOG.md` 2026-11-18 (4).
- **iPhone follow-up (2026-11-18 (6), owner: one hitch "just once, when the first new photo ... comes onto the screen"):** upcoming photos are decoded BEFORE they come round — `decodeAhead` (`img.decode()`) on each ring card's `onLoad` (fires for every photo swapped in at the hidden back) and on the preloader; the offscreen preloader is `loading="eager"` + `fetchPriority="low"` (⛔ never back to next/image's default `lazy`: parked at `left:-9999px` it can be skipped) and mounts only after page `load` + 1.5 s and only for a live pane (`preloadArmed`), so it never competes with visible photos. Guards in the same test file. Unverified on the iPhone until the owner looks.

## eBay / Etsy sales can be DELETED from Admin → Orders (Delete → Recycle Bin → Restore / Delete Forever, with bulk checkboxes) — ⛔ HIDDEN, never erased (2026-11-18)

- **Owner (verbatim):** *"it brought in too many of my orders, some that don't have anything to do with the Naples Estate Jewelry site. Give me the option to manually delete orders from eBay /etsy (like we have for normal orders) ... so they just don't exist on the Naples Estate Jewelry site. Mainly so that I can just manually delete any orders from previous months or years"*; plan read back → *"yes, build it with the bulk checkboxes"*.
- **What it does:** every eBay / Etsy row in the Orders list has a checkbox + **Delete** (phone: **Delete Sale**); ticking rows (or the header / "Select all eBay / Etsy" box) shows **Delete N eBay / Etsy Sales** at the top. One confirm box → the whole marketplace order goes to the **Orders Recycle Bin**, beside deleted site orders, with **Restore** / **Delete Forever** and the bin's existing select-all + **Delete All … Forever**. Site orders keep their own one-at-a-time Delete (no checkboxes on them in the list).
- ⛔ **Hide, never erase.** Each `marketplace_sale_events` row is also the sales sweep's ONLY "already seen" mark (unique `(channel, external_order_id, external_line_id)`; `apply_marketplace_sale` inserts *on conflict do nothing*). Erasing it would let the next re-read record the sale again and, for a matched product, mark it sold again. So **Delete** sets `deleted_at` (bin) and **Delete Forever** sets `purged_at` (never read again by the site — the loader filters `purged_at is null`; the row stays as the marker, still no buyer data). The server writer only ever UPDATEs (`setMarketplaceSalesHidden`); the sweep never touches these two columns — both guarded in `marketplace-sale-hide.test.ts`.
- ⛔ **Deleting never touches a product or the eBay / Etsy order** (no "return to inventory" choice, unlike site orders). Writes go only through the admin route `POST /api/admin/orders/marketplace-sales` (`requireAdmin`; browsers still have no table access).
- A sale deleted while still in the list can be restored; one deleted forever cannot come back through the UI (by design). Before `supabase/marketplace-sale-hide-2026-11.sql` runs, the page works as before with no Delete buttons.
- Record `CHANGELOG.md` 2026-11-18 (2). Supersedes the "no Delete … the Recycle Bin never shows them" line in the 2026-11-16 entry below.

## Split payment: only where the owner takes the money (Instant Sale In store + Remote "Record payment"); online checkout stays ONE payment (2026-11-16)

- **Owner (verbatim):** *"on an instant sale, lets allow admin to record multiple payment methods for the customer's payment... also, do you think we should allow all customers to pay with multiple payment methods?"* then *"when i say all customers, i mean all types of orders.. (instant, normal store orders, etc)"*. Mockup 1 → *"yes build it.,. decisions: 1: yes, 2: yes, 3: yes, 4: yes"*.
- **Where a split is allowed:** Admin → Instant Sale → In store (section 4 "Paid by" → **+ Split payment**) and the Remote invoice's **Record payment**. 2–4 payment lines, each a method + amount; the same method may repeat (two cards on Zettle); the **last line fills itself with what is left** until typed in (decision 1); the amounts must equal the total **to the cent** — the form refuses and the server re-checks against the total IT computes (`normalizeSalePayments`). One line left = one method again.
- ⛔ **Online orders stay ONE payment** (decision 4): web checkout (PayPal + card fields / Apple Pay / Google Pay / Venmo), Make an Offer, Check Availability buy links, `/meta-checkout`, the Remote `/pay/<token>` link. Why: each order is one PayPal capture that marks the piece sold on capture (capture-on-approve) — a second payment can fail after the first cleared (piece half-paid); the refund route refunds ONE capture id; one big sale spread across several cards is a stolen-card pattern and Seller Protection is per transaction; weeks of payment-code work for a rare ask. A buyer who wants to split calls and the owner records it as an in-store or Remote sale.
- **Storage (no SQL):** `orders.payment_method` = `in_store_split` / `remote_split` (label "In store · Split" / "Invoice · Split"); the parts go in `orders.payment_response.payments` (`[{ method, amount }]`, written through `capture_paypal_order`'s `p_payment_response`); `payment_reference` = "In store · Cash $500.00 + Card · Zettle $1,302.00". Receipts read the parts with the select alias `SPLIT_PAYMENTS_COLUMN` (`split_payments:payment_response->payments` — never the whole response, which on a web order is PayPal's full reply) and print one "Paid by" line each (`paidByLines`). A single-method sale is stored exactly as before.
- ⛔ Any NEW reader that prints "Paid by" must select `SPLIT_PAYMENTS_COLUMN` and use `paidByLines` (test `split-payment.test.ts` lists the four readers). Refunds of a split in-store sale happen where the money was taken (Zettle app / cash), as for any in-store sale.
- Record `CHANGELOG.md` 2026-11-16 (5).

## eBay / Etsy sales are RECORDS mixed into Admin → Orders — what sold, when, how much; NEVER buyer data; eBay account-deletion opt-out granted (2026-11-16)

- **Owner (verbatim):** *"add a record in our "orders" on my site that shows / lists an item that has sold on ebay / etsy.. no need to record buyer data though.. just a simple record letting me know it sold, when, and how much"*; mockup → **"option b, mixed in"**. Each eBay / Etsy order is one row in the Orders list, placed by date, with an eBay (blue) / Etsy (orange) chip, the marketplace order number, item title(s), price before shipping and fees, "Paid on eBay · On eBay · Sold" (or Refunded / Cancelled), and **View on eBay / Etsy ↗**. Customer and email show "-".
- ⛔ **They are NOT `orders` rows** — no receipt, no tax totals (eBay/Etsy collect Florida tax), no buyers list. They come from `marketplace_sale_events` (`lib/marketplace-sale-records.ts`, server read `marketplace-sale-records-server.ts`). Status filters hide them; search finds them. *(2026-11-18: they CAN now be deleted — hidden, never erased — and deleted ones show in the Recycle Bin; entry above.)*
- ⛔ **No buyer data, ever:** eBay orders and Etsy receipts are cut to order/line id, date, status, item/SKU/title, quantity, price the moment they arrive (`trimEbayOrder` / `trimEtsyReceipt`). This is the basis of the eBay Marketplace Account Deletion **exemption ("I do not persist eBay data"), GRANTED 2026-11-16** — storing a buyer field from eBay would break that attestation (eBay: "penalties or having your account disabled").
- Items listed on the marketplace by hand (not linked to a product) are recorded too (`outcome = 'unmatched'`, product untouched). A one-time fill-in reads past sales (eBay 89 days, Etsy 2 years) as **records only** (`outcome = 'recorded'`) — it never marks a product sold (the 09-12 rule: sales before arming were the owner's). A refund or cancellation is shown only when the fill-in sees it; the 30-minute sweep reads new orders only, so a LATER return does not change a row (known limit, owner told).
- Record `CHANGELOG.md` 2026-11-16 (1); SQL `supabase/marketplace-sale-records-2026-11.sql`.

## Check Availability pieces say "Inquire", never "Available"; one button label; no separate Inquire button (2026-11-10)

- **Owner-approved (mockup 1 + mockup 2 version A, "A, one line"):** a ticked "Confirm availability first" piece shows a gold **INQUIRE** / **CONSULTAR** chip on the shop card, the list row and the item page — never "Available", which contradicts a button asking the buyer to check. Card button = ONE label **"Check Availability"** with a mail icon at every width, the same height as "Add" (fits a 360px phone on one line; Spanish shrinks at ≤370px). Item page row = **Check Availability · Save · Call** — no separate Inquire (contact form) button, because Check Availability already is the inquiry. Make an Offer stays (11-05 rule unchanged).
- ⛔ **The card-button stylesheet comes only from the grid's FIRST card** (`includeCardStyles`). Every `CartButton` card branch must render `<CardButtonStyles />`, or a page whose first card takes that branch loses ALL its card-button styling ("ADD TO CART ADD" on every card — happened live on Newest arrivals until 2026-11-10). A test guards it. Record `CHANGELOG.md` 2026-11-10 (2).

## Photo / online submissions are a "first look": the evaluation is almost always in person; out-of-area sellers are told so plainly (2026-11-09)

- **Owner:** people from all over the country submit items with no intention of coming in; the purpose of the free evaluation is to get sellers in the door. Wording approved from mockups 1–2: one-line note box **"Photos are a first look — most pieces still need to be seen in person."** (option C, chosen over a 72- and a 34-word version); "Outside Southwest Florida" note = option A (**note only, no required tick** — option B's tick "I understand the final evaluation happens in person in Naples" was offered and not chosen).
- **The rules:** ⛔ never promise a price, "ballpark" or "range" from photos alone; photos give "a first look", the final number comes in person (showroom or SWFL home). Photos stay optional (2026-09-11 rule unchanged). Allowed: "now and then that's enough for an accurate number" (FAQ only) — never name an example item unless the owner gives one. The `/faq` question string lives in ONE constant (`PHOTOS_QUESTION_EN`) because the data, JSON-LD and JSX all match on it. `/sellbymail` is the deliberate exception: no note box, its own label/button/success text.
- **Out-of-area note:** `outOfAreaNote(isEs, area)` — only `outside-swfl` gets "we usually can't give an evaluation from photos alone for sellers outside the area… if you'll be visiting Naples, tell us when"; `swfl-other` keeps the softer local note. Record `CHANGELOG.md` 2026-11-09 (1).

## Admin → Messages: every message starts COLLAPSED and opens to labelled lines in the owner-email order; opening never marks it read (2026-11-08)

- **Owner-approved (mockup 4):** collapsed row = chip, title, New, date (+ photo count), Mark Read / Open Order, ▼ arrow. Open = Appointment (+ note), Name, Phone (tap-to-call), Email (tap-to-email / "Not provided"), Location, Preferred contact, Source → **Message** box → **Photos (N)**. Name and email live ONLY in the labelled lines (no longer on the date line). Everything starts collapsed, New ones too; opening does NOT mark read — the New tag stays until Mark Read.
- **Display-only:** `admin_notifications.body` stays plain text exactly as the routes write it; `lib/admin-message-body.ts` reads it. ⛔ Keep the parser strict — a label is lifted only from the builders' own blocks (last paragraph all Phone/Location/Preferred contact/Source; first paragraph starting "Appointment requested:"), so a customer's own "Note:" / "Phone:" lines and order/bounce sentences stay as text. A NEW labelled line added to a body builder (`contact-message`, `inquire`) must be added to the parser's label list too, or that whole paragraph falls back to plain text.
- Record `CHANGELOG.md` 2026-11-08 (1).

## Check Availability: a piece another dealer holds is ASKED about first (no payment) and sold only through the owner's Buy link (2026-11-05)

- **Owner:** some listed pieces are with another dealer; confirm the dealer still has it before promising it. Per item, box **Confirm availability first**.
- **Why no PayPal hold (owner's call):** making a buyer "pay" for a piece that may be gone frustrates them — they ask with name + email, nothing else, and pay only after the owner confirms. Trade-off accepted: an ask is not binding.
- **The answer:** **Available** = the counter-offer Buy link at TODAY's price, **48 h**, nobody else can buy meanwhile; **Not available** = "this piece has sold" email, "Also mark Sold" ticked by default. 72 h unanswered → "couldn't confirm in time". Buyers are emailed, never texted (offer texts stay shelved).
- ⛔ **The checkout route is the enforcement** (`check_availability_first`): never sell a ticked item without its Buy link. ⛔ Never Accept/Counter an availability row (no hold exists).
- **Channels:** kept off **eBay and Etsy** (they sell instantly; pre-flight refuses). **Stays on Instagram/Facebook** (owner, 2026-11-05): `/meta-checkout` sends a Buy tap to the form — if Meta ever flags that checkout, take ticked items out of the Meta feed. Google feed keeps them (links to the item page).
- **Data:** one `product_offers` table, `kind` 'offer' | 'availability' — reuses the counter link, the sweep and the Offers screen. Runbook `features/availability-check.md`; record `CHANGELOG.md` 2026-11-05 (4).

## Delivery emails: our own Out-for-delivery and Delivered emails from carrier scans via EasyPost — the webhook is a nudge, the tracker is re-read (2026-11-05)

- **Owner:** wanted the "out for delivery / delivered" emails other shops send, from our own domain with our own content, at the cheapest long-term cost → **EasyPost** ($0.01–$0.03 per shipment; works with PayPal-printed USPS labels). USPS direct was rejected (Mailer-ID onboarding, 2026 access changes, may not see PayPal's labels, no retries); Shippo bills outside labels; 17TRACK's free tier is a 100-number trial.
- **Design = mockup 4 (approved):** shipped email gets a Track Your Package button + progress line; out-for-delivery says someone must sign (every shipped order needs a signature — the site promises it); delivered has the owner's "Not in your hands yet?" box + the Google review link; tracking number on one line when it fits, never wrapped; labels never wrap; values on their label's baseline. New subjects "Your order … has shipped / is out for delivery / was delivered".
- ⛔ **Never act on a webhook body** — it only names the tracker; re-read it from EasyPost with our key. ⛔ **Never send without the claim** (conditional update first, release on failure). ⛔ Never email for an order no longer Shipped with the SAME number, in the recycle bin, or without an email; never "out for delivery" for a scan > 24 h old or "delivered" > 7 days old.
- **Times are the scan's local time** (EasyPost's offset kept as TEXT; UTC stamps shown in Eastern) — no Intl. The hourly pg_cron sweep (existing `TEXT_ALERTS_CRON_SECRET`, no new Vault secret) is the backstop; no second scheduler. Runbook `features/delivery-tracking.md`; record `CHANGELOG.md` 2026-11-05 (2).

## The owner can add a customer to text deals by hand — but the customer still confirms with YES, and only the customer can undo a STOP (2026-11-02)

- **Owner:** customers sometimes ask the shop to add them; Add Subscriber in Admin → Subscribers takes a mobile number + the tick box **"Sign them up for text deals."** (owner's wording; never pre-ticked).
- **Why the YES text stays:** the toll-free registration describes web-form opt-in; a by-hand add is a spoken request, so the customer's own YES reply from their phone is the written confirmation. ⛔ Never mark a hand-added number `confirmed` directly; never send a deal to `pending`.
- **Record of consent:** `ADMIN_SMS_CONSENT_TEXT` (not the website statement, so no `SMS_CONSENT_VERSION`), source `admin_manual`.
- ⛔ **A `stopped` number is refused** — Twilio blocks it (21610) until the customer texts START/YES themselves. Record `CHANGELOG.md` 2026-11-02 (1).
- **Edit + Combine (2026-11-02 (2)):** Edit works by row id on every newsletter row. A typed email / number already on another row is never saved over it — the owner is offered **Combine**, which only `merge_homepage_subscribers` performs (one transaction; ⛔ never re-implement it as separate API writes — a half-done combine loses the number). The number keeps its status and history (Confirmed stays Confirmed, no new YES text); the email keeps its unsubscribe token so old unsubscribe links work. No combine when both rows have an email or both have a number. Name in the Edit box wins; clearing a box takes them off that list after a confirm, never both.

## The colour Google logo ONCE per section — one or two per page (2026-11-01)

- **Owner:** *"only use the color google logo once on each section.. if a section like the block on the homepage has google multiple times, only use the color version once... using it too much looks bad"*; plan for *"just … once or maybe twice on each page"*.
- **The rule:** per section, the single most visible "Google" gets the logo (a rating line / rating panel first); every other "Google" in that section — cards, captions, "Read on Google" links, notes — is the plain word. 1 logo per page, 2 at most. ⛔ Never on the gold button, legal/cookie text, the heard-about dropdown or Google Pay.
- **Placement — BUILT 2026-11-01 (15) on the owner's yes, with one change: J `/card` gets the logo on a WHITE PILL inside the gold button (not the word):** A homepage reviews section → the rating line only (cards + note back to the word) · B /sellbymail → 2: the rating line under the intro + the white pill on the dark panel (panel link, featured caption, band cards and the quote above the form back to the word) · C product-page band → the "Client reviews on Google." note · D `/reviews` → the rating line (intro, buttons, 51 cards stay the word) · E `/free-evaluation` → the "From our 50+ five-star Google reviews" label (link stays) · F `/about`, G `/bullion`, H `/faq` → the one reviews link · I `/silver-services` → the Linda Cusumano caption · J `/card` gold button → STAYS the word (Google's yellow "o" vanishes on gold).
- Supersedes the logo-on-every-card build in `CHANGELOG.md` 2026-11-01 (12)–(13). On dark or gold surfaces use `GoogleWordmark pill`. Guarded by `google-reviews.test.ts` (per-page counts). Record (14)–(15).

## Google's own wordmark for "Google" on /sellbymail only; trust reviews picked by name, highlighted never edited (2026-11-01)

- **Owner:** *"for the word 'google' can use use the real google logo / word in its signature colors?"* → mockup → **"Yes, build it"**. Told before building: Google's brand rules generally restrict using its logo, though it supplies it for businesses promoting their reviews; low risk on an unlisted page with real reviews linking to the profile — the owner's call.
- **The file is Google's own** (`public/assets/images/brands/google.svg`, official `Google_2015_logo.svg`) — ⛔ never redrawn or recoloured (same rule as the social logos). On a dark surface it sits on a white pill.
- **Scope:** /sellbymail only (`GoogleWordmark`, opt-in `googleLogo` props). Using it on the homepage / `/reviews` / `/free-evaluation` is an open owner question, not done.
- **Trust picks** live in `lib/sell-by-mail-trust.ts` by reviewer NAME; the words come from `lib/testimonials.ts`. The gold-bold "highlight" is emphasis on a verbatim run — ⛔ never a shortened or reworded quote (mockup 1 trimmed two quotes and was corrected before it was shown). Record `CHANGELOG.md` 2026-11-01 (12).

## An UNLISTED `/sellbymail` page for clients and dealers the owner knows — never public (2026-11-01)

- **Owner:** shown the 2026-08-30 "No mail-in page" decision (Florida Ch. 538 Part III registration for buying by mail/Internet) before anything was built; answered *"thats why its unlisted.. i'll only send this link to people and dealers i know.. not the general public"* — the owner's call, recorded as such (Claude does not decide licensing).
- **The rule:** `/sellbymail` + `/es/sellbymail` exist only behind the link the owner sends: `noindex, nofollow`, ⛔ never in `sitemap.ts`, ⛔ never linked from a menu, footer, page, email template or ad, ⛔ never in `SAME_AS` / schema. Guarded by `lib/__tests__/sell-by-mail-page.test.ts`. The site's public local positioning (no mail-in, "no mailing off your valuables") is unchanged.
- **Facts on the page are the owner's (11-01) and only those:** prepaid label, USPS / FedEx / UPS by value, insured inbound with coverage by value, photo ID before payment, offer within one day of arrival, Zelle / bank transfer / mailed check, customer pays return shipping. New claims need the owner's word.
- Photo-form leads arrive as **"Sell by Mail Request"** (`EvalForm variant="sell-by-mail"`). Record `CHANGELOG.md` 2026-11-01 (9).

## EVERY button reacts to hover — a lift (or colour change) on hover, a press-in on click, a focus ring for the keyboard (2026-11-01)

- **Owner (verbatim):** *"give some feedback to hover-over of the socials buttons we added... make them raise up on hover-over.. we want to adhere to the rule that all buttons give feedback on hover-over.. record that rule if we havent before"*. (A softer form sat deep in this file — *"Desktop interactive controls should expose a small, consistent hover lift or color/background reaction plus press feedback"* — never as its own entry; this is it.)
- **The rule:** anything that looks like a button or a tile link — pills, tiles, logo links, icon buttons — changes visibly on hover: the site's lift (`.gold-button` / `.outline-button` −1px; `.lift-tile` −2px + gold border + deeper shadow; `.lift-icon` −3px + drop shadow) or, where movement does not fit, a colour/background change. Plus a press-in on `:active` and a visible `:focus-visible` ring.
- **How:** reuse the shared classes (`.gold-button`, `.outline-button`, `.lift-tile`, `.lift-icon` in `globals.css`) — never a one-off. Hover rules inside `@media (hover: hover)` (a tap would latch them on a phone). Under `prefers-reduced-motion: reduce` the movement stops but the colour / border / shadow change stays — the owner's desk Chrome has reduced motion ON, so there the owner sees the gold border and shadow, not the lift.
- **Checking it:** a real mouse hover in Playwright, comparing computed `transform` / border / shadow / `textDecorationThickness` before and after (a hidden pane freezes transitions — [[dev-server-gotchas]]). New buttons ship with their hover; guard tests pin the classes (`social-links.test.ts`, `hover-feedback.test.ts`).
- **Shared classes (2026-11-01 (6) sweep):** `.hover-chip` (small bordered buttons), `.hover-link` (text links / text buttons; `.hover-link-on-dark` on dark bands), `.hover-text` (links with their own border-b), `.hover-dim` (logo links); sitewide `main a.underline` thickens its underline and `main details > summary` gets an underline — ⛔ never a colour change in those two sitewide rules (some sit on dark sections). False alarms the audit always reports: closed dropdown/accordion contents, overlay hit areas whose parent reacts, active/disabled controls.
- Record `CHANGELOG.md` 2026-11-01 (5).

## The Google review count is admin-edited and shown ROUNDED DOWN ("50+"); "All five stars" only while the owner's box says so; all reviews on /reviews, the full-length ones on the band (2026-11-01)

- **Owner:** *"mention 50+ reviews, all five star"*; *"make the # of reviews on the new line a variable accessible from the admin settings"*; *"Yes, build it all"* (line on the homepage, /reviews, /free-evaluation + the 29 missing reviews).
- **The rule:** `shop_settings.google_reviews` = { exact count, allFiveStar } edited in Admin → Settings → Google Reviews. The site shows `floor(count/10)*10` + "+" (never more than the profile has between updates; no count under 10). "All five stars" + the five drawn stars render only while `allFiveStar` is true. Before claiming a new figure, read the Google Maps **histogram**, never the rounded "5.0".
- **Where:** homepage reviews section (under the h2; not the product-page band), `/reviews` under the h1 (⚠️ reverses the 09-08 "no count anywhere" on the page body — title/meta stay count-free), `/free-evaluation` quote label. ⛔ Still no `aggregateRating` / `Review` schema anywhere.
- **Reviews:** `testimonials.ts` holds every written review on the profile (51 on 11-01), verbatim; `BAND_TESTIMONIALS` (quote ≥ 160 chars) feeds the scrolling band — a length rule, not hand flags. The list is reconciled against the profile (dated check-up in `TASKS.md`).
- **Not built:** a live count from Google's Places API (billing account + key, Google attribution, storage limits, and it cannot tell "all five stars"). Record `CHANGELOG.md` 2026-11-01 (3).

## Social links use each brand's OFFICIAL colour logo, from one shared list, in five places — never on the call-first landing pages (2026-11-01)

- **Owner:** *"use original logos for each one.. not drawn ones.. use color"*; placements homepage (above "Visit Us"), footer, Contact; About recommended and approved; footer moved to *"their own line … another horizontal separator line … stretch most of the way across"*; *"DO NOT INCLUDE THE YELLOW DOTTED LINE"* (mockup marker only).
- **The rule:** one list, `lib/social-links.ts` → `SOCIAL_PROFILES` (Instagram, Facebook, TikTok, Nextdoor — URLs from `business-location.ts`, which also feed `SAME_AS`), rendered only through `components/SocialFollow.tsx` (and the card page's tiles). Logos = `public/assets/images/social/*.webp`, the brands' own files (Meta Brand Resource Center, TikTok Developers logo pack, Nextdoor media page), margin-trimmed + scaled only. ⛔ Never recolour, redraw, swap for an icon font, or make them bigger than our own brand (each brand's guidelines). Written names exactly "Instagram", "Facebook", "TikTok", "Nextdoor". A "Follow Us" row is the context Meta allows Instagram/Facebook beside other networks.
- **Where:** homepage band between the reviews and `#visit-us`; footer's own row between the four link columns and the address band (two separator lines); Contact under the showroom details (⛔ never above the message form); About under the Google-reviews link ("Follow Along"); `/card` + `/kittcard` tiles. ⛔ Not on `/free-evaluation` or `/sell/<city>` bodies — those exist for calls (guard test). Links open in a new tab (`noopener noreferrer`) with "Naples Estate Jewelry on X (opens in a new tab)" as their name.
- Record `CHANGELOG.md` 2026-11-01 (2).

## eBay Best Offer can have a MINIMUM per item, sent as eBay's auto-decline price and worked out from the current eBay price; still NEVER auto-accept (2026-11-01)

- **Owner (verbatim):** *"push a minimum price for the best offer like ebay allows sellers to set … either a set amount below asking, or a percentage off asking, or a set amount alone"*; mockup 1 → *"Yes, build it"*. This **reverses the 10-14 "never auto-decline" rule for the minimum only**; auto-accept stays forbidden.
- **The rule:** `products.ebay_offer_min_mode` = `off_amount` | `off_percent` | `fixed` | null, one number column per kind (a number never changes meaning; switching kinds keeps the others). "Asking" = the **eBay listing price** (after markup). Relative kinds round **down** to whole dollars; fixed is used as entered. eBay gets `autoDeclinePrice = minimum − $0.01` (eBay declines offers equal to or below it). Applies only while "Allow offers" is on.
- **Never sent** when it is at/above the eBay price (eBay requires it below Buy It Now), under $1, or the item has no price — the box shows an amber warning; it returns by itself on a later price push.
- **Why it no longer goes stale (the 10-14 objection):** it is recomputed on every offer write, and items with a minimum take a FULL `updateOffer` for every price push (drawer, manual batch, scheduled) because `bulk_update_price_quantity` cannot change `bestOfferTerms`. ⛔ Never route a minimum item through the price-only call; ⛔ never put `offerMinimum` in `computeContentHash`; ⛔ never add the columns to `ADMIN_PRODUCT_SUMMARY_KEYS` (the drawer Save spreads the row and would write a stale minimum back). The minimum lookup for pushes degrades to "none" on ANY error so a missing column can never stop price pushes.
- Record `CHANGELOG.md` 2026-11-01 (1); runbook `features/ebay-sync.md` top banner.

## Index of older decisions (still in force)

- (SUPERSEDED 2026-11-26 (1)) Editing an order: details always, money only while unpaid; shipping fee also on paid non-PayPal single-payment orders; Trade-in money never (2026-11-24 (11)) (L5)
- An item's own trade-in price can also be a % or a $ amount OFF the asking price; the site-wide panel keeps its two choices (2026-10-31) (L11)
- The entrance fade plays only on a page-to-page click inside the site — never on the first page of a visit, never on a language switch (2026-10-31) (L17)
- `/free-evaluation` hero shows the OWNER'S photo where it says "I'm Chris", and short verbatim reviews under the Call buttons; the pinned call bar is the phone's call button (2026-10-31) (L22)
- Competitor-name searches belong to "NEJ Competitors - Search" alone; NEJ Sellers keeps its `covenant` negative ONLY while that campaign runs (2026-10-31) (L29)
- A dial-only button never says "call or text" — when a Text button sits beside it, it says "Call" (2026-10-31) (L36)
- Page titles stay ≤ ~60 characters INCLUDING the " | Naples Estate Jewelry" suffix (24 chars); `/contact` = "Contact Us & Request an Appointment" (2026-10-29) (L41)
- A checkout gift ships under the RECIPIENT's name with a price-free gift slip; the buyer keeps the priced receipt; card billing never defaults to the gift address (2026-10-29) (L46)
- Appointments are REQUESTED on the contact form and confirmed by a call or text — never self-booked; days follow the admin hours up to 12 months ahead, times are 10 AM–5 PM (2026-10-29) (L51)
- Make an Offer's hold step uses the new pay box — PayPal + card boxes, "Send offer · Hold $…"; NO Venmo, Apple Pay or Google Pay on offers until one real Apple Pay hold is proven (2026-10-29) (L57)
- "How did you hear about us?" is ONE optional answer on the Order Received screen, saved on the order as an English key; main checkout only, no tally yet (2026-10-29) (L63)
- Checkout = PayPal Advanced Checkout: Apple Pay / Google Pay on top, PayPal + Venmo, then card boxes on our page; still ONLY PayPal (2026-10-28) (L69)
- A declined card at checkout says "declined — NOT charged, try again above" (the buttons sit above the message; was "below" until 10-28 (16)); never auto-reopen PayPal, never the "do not pay again" lock (2026-10-28) (L75)
- A dark interior-page hero (`min-h-[…px] items-center`) always carries its own vertical padding, `py-12 md:py-16` (2026-10-28) (L80)
- Lee County (Fort Myers / Cape Coral) is reached by its OWN small Search campaign, never by adding Lee to NEJ Sellers; it sells gold, sterling and jewelry collections only — no coins, no bullion (2026-10-28) (L85)
- A Google Ads impressions drop is judged on impression share and the eligible-search pool, never on raw impressions; a demand dip gets no bid, budget or keyword move (2026-10-28) (L92)
- `/guides` is an INDEX of the guides, never a home for them; no diamond-grading guide (2026-10-27) (L98)
- Tax-exempt sales: Florida certificates only; the owner approves every website certificate; the record lives on the order and in Admin → Tax Exempt (2026-10-27) (L108)
- Google Ads say "free evaluation" AND "free appraisal" on every ad; the showroom leads, home visits are secondary (2026-10-26) (L126)
- Google-AI sitelinks: remove on sight, never re-create, never trust the tooltip (2026-10-26) (L132)
- In-store sale receipts can print on the desktop Print Station — the same station as buy receipts, its own queue table (2026-10-26) (L138)
- Reviews band: product pages AND the homepage show one scrolling band that stops on hover and drags both ways; /reviews stays a list (2026-10-25) (L149)
- The gold karat range we buy is 8k–24k, never "10k–24k" (2026-10-25) (L158)
- The product page has ONE desktop layout from 768px up — 2000px+ included; the 2026-08-14 ultrawide arrangement is gone (2026-10-25) (L163)
- Browser photo prep is ONE shared shrinker that releases memory on every path; a batch upload never drops a photo without naming it, and always says how many it received (2026-10-25) (L168)
- `.form-field` is full width by default, but its width lives in `@layer components` so a width utility on the field wins; a short field gets a width class, never a full row (2026-10-25) (L180)
- The site-wide trade-in line can be a % off the ASKING price as well as a % over melt; the admin picks one, each keeps its own number (2026-10-25) (L187)
- The Meta catalog (Instagram shop) reads the SAME merchant feed with `?channel=meta`: brand added, photos converted to JPEG on request; Google's feed never changes for Meta (2026-10-25) (L198)
- A select that must LOOK smaller than 16px on a phone shows its choice in a label and lays the real select over it, invisible — never a smaller select (2026-10-25) (L211)
- Text deals: photos can go first; Metal + Purity are must-pick and build the line on the pictures; the comparable price is words only, "Comparable retail"; the text is a LIST (layout B) up to 1,500 characters (2026-10-24) (L219)
- Keywords go on the page in sentences, never as a list; sterling silver is named beside gold and platinum; one guide per real topic, never one page per brand (2026-10-22) (L233)
- Paper receipts are ONE page and are not the email: Record & print receipt and Print Invoice print `order-receipt-paper.ts`; the in-store email drops what a carried-out sale does not need (2026-10-21) (L244)
- Instant Sale: In-Store Sale becomes "Instant Sale" with two ways — In-store sale (several items, a photo each, Email copy) and Remote sale (an emailed invoice = an unpaid order with a private pay link) (2026-10-21) (L253)
- Every place that tells a seller what to bring says to bring a government photo ID, in the city pages' wording (2026-10-21) (L267)
- Buy receipt: no Qty box at any size; the paper and the seller's email show Qty only for a real quantity; the phone layout is the owner's mockup v1 (2026-10-20) (L274)
- An in-store sale can be SHIPPED: stored exactly like a shipped web order; the charge is the website's fee, none, or typed; Florida tax follows the web checkout rule (2026-10-20) (L288)
- `/free-evaluation` H1 = "Free Estate Jewelry Appraisal in Naples, FL" (the old headline sits under it as a `<p>`); `/estate-jewelry` = "Estate Jewelry Buyers in Naples, FL" title + eyebrow; "Naples, FL" never splits (2026-10-19) (L297)
- The hero headline keeps its letter tails inside its own box: `padding-bottom: 0.15em` + `margin-bottom: -0.15em` on `.home-hero-top h1` (2026-10-18) (L309)
- Never `dynamicParams = false` on a prerendered route: an unknown param is turned away by `force-static` + an explicit `notFound()` (2026-10-17) (L315)
- Make an Offer on the site shop: the offer HOLDS the buyer's money and Accept charges it at once; 72 hours, no floor, counters by private Buy-now link, the AI ticks the box only on the owner's words (2026-10-15) (L321)
- eBay Best Offer is chosen per item, with NO auto-accept or auto-decline price; ticking the box changes a live listing at once (2026-10-14) (L341)
- The cookie notice is SHORT on phones — no title, Privacy · Preferences as links inside the sentence, one row of two buttons — because on an ad click it is the first thing between the visitor and the call buttons; the ad landing pages get no new call bar, they already have one (2026-10-12) (L353)
- Google Ads: the Diamond Jewelry group and the NEJ Coins campaign stay running while the business is new; no negative may cost a diamond or coin seller; the ads agent's plan is applied only item by item after an audit against the live account (2026-10-10) (L360)
- A buy receipt can be saved as a DRAFT and finished on another device: it takes its number at draft time, needs only the seller's name, and keeps the form as typed (2026-10-09) (L367)
- "Fill form from ID": with the box ticked the AI reads the seller's ID photo and fills only the EMPTY seller boxes; the photo may go to Anthropic for that one read (2026-10-09) (L386)
- The seller-ID webcam window draws no guide frame: Capture saves the whole camera picture, so the ID fills the whole picture (2026-10-09) (L404)
- A text deal carries up to five photos in ONE message — the main picture with the full price card, every detail shot with a small price strip, because phones show them in a random order (2026-10-07) (L414)
- Seller thumbprint on the buy receipt: taken with the free SecuGen utility and picked up from a watched folder; private like the ID photo; printed on the shop copy only — whose signatures are now one row with the pictures under it (2026-10-06) (L436)
- The `/gold-services` hero shows the shop's own jewelry, not bars and coins; a brief from the ads agent is checked against the code and these decisions before anything is built (2026-10-05) (L466)
- Google Ads conversion tracking: the tag loads only for visitors who clicked an ad; every call dials the real number (taps are counted, no forwarding number); the notice gained a real "Essential only" (2026-10-02) (L479)
- Buy receipts: the paper is the form, the desktop prints by itself, the ID photo is private (2026-09-30) (L495)
  - Customer input mode IS the form, and "Mailing list" is a box on the form (2026-10-03, night) (L541)
  - Customer input mode (2026-10-03) — the seller types their own details on a locked screen (L564)
- Google Ads advertiser verification is the legal entity, Naples Antiques LLC, matched to Dun & Bradstreet (2026-09-28) (L595)
- Google review replies: drafted in the owner's voice, posted by the owner, one at a time (2026-09-25) (L604)
- Etsy and eBay: high-value items stay off Etsy, and a manual delist on either marketplace is sticky (2026-09-24) (L618)
- Google Ads: read placement and matched-vs-targeted locations before reading CTR or geography (2026-09-23 night) (L627)
- Google Ads: a CTR collapse after a reach change is diagnosed by decomposing impressions by source, never by reaching for a bidding lever (2026-09-23) (L637)
- Owner rulings on Google Ads search intent (2026-09-23) (L648)
- The `naplesjewelrybuyers.com` satellite leads with the Naples Estate Jewelry name; the "Naples Jewelry Buyers" crest is retired from the hero (2026-09-23) (L657)
- Yelp is not downgraded while the bonus credit is unused (2026-09-23) (L661)
- Sister site Naples Antiques and Estate Services is kept clearly separate from NEJ (2026-09-21) (L665)
- Google Ads runs with NO site tag; the pages that rank are never edited for ads; the goal is any seller contact (2026-09-20) (L688)
- Lead-form photos are shrunk in the browser to fit ONE request; the server makes them WebP; a photo is never silently lost (2026-09-20) (L739)
- A sent lead form shows ONE shared success panel that puts itself on screen (2026-09-20) (L775)
- The phone contact bar is mounted from the layout by an allow-list of seller sections (2026-09-20) (L791)
- Customer Call / Text / Directions links come from `contact-links.ts`; a Text link always reaches the owner's cell (2026-09-20) (L817)
- A fallen-through sale is reopened as a NEW deal; deleting a deal never touches a photo another deal shares (2026-09-18) (L834)
- Mark sold texts the buyer and everyone else who got the deal — once, as picture messages (2026-09-18) (L853)
- Guest order lookup needs the order number AND the email or phone on the order; order emails point there, as NaplesEstateJewelry.com (2026-09-17) (L876)
- Text alerts: every customer-facing text is a picture message (2026-09-17) (L899)
- Business-card pages: one component, per-holder values — a card URL is printed once and never moves (2026-09-16) (L925)
- In-store sales: Zettle takes the card, the site only records the sale — and an unlisted piece is an order line, never a product (2026-09-16) (L947)
- Product schema: the Offer price is the canonical value, never the storefront label — and a page with no numeric price emits no Product schema (2026-09-16) (L991)
- The hero sign-up is one button; the window offers Email, Text or Both, and text deals are pieces that never reach the site (2026-09-15) (L1020)
- Text deals: the reply is the claim, only YES-confirmed numbers are texted, and every send is a row before it is a request (2026-09-15, Step 2) (L1083)
- The hero's compact limits were re-measured for the one-button sign-up block (2026-09-15) (L1120)
- The homepage headline shrinks in place on a short window; its position never moves (2026-09-13) (L1166)
- The hero keeps a minimum height on the tiniest windows; compact heroes get smaller controls and a higher phone headline (2026-09-13) (L1217)
- A hero too short to fit goes "compact" — and a hero that already fits is never touched (2026-09-13) (L1289)
- A marketplace sale marks the product sold on the site through the checkout rule, and only from the moment it was enabled (2026-09-12) (L1336)
- Review-window edits write to the product, never to a marketplace-only override (2026-09-12) (L1364)
- Etsy photo checkpoints are verified against the live listing; recovery never adopts a tracked image (2026-09-13) (L1392)
- Length is stored in inches; a value that carries `mm`/`cm` converts once, on the way in (2026-09-12) (L1416)
- Purity prints as "14K" / "925", never the bare column number (2026-09-12) (L1436)
- `/free-evaluation` is the call/visit-first "Free Estate Jewelry Appraisal" page; buttons say "Free Appraisal" (2026-09-11) (L1443)
- The Turbopack build cache stays off (2026-09-10) (L1470)
- Seller acquisition emphasizes jewelry, gold and sterling; truthful phone availability (2026-09-10) (L1485)
- Diagnose seller calls with comparable, correctly defined evidence (2026-09-10) (L1517)
- The hero's "New Arrivals" is a text link under the trio, never a fourth button (2026-09-10) (L1554)
- "Newest arrivals" sorts by `created_at`, newest `sort_order` breaks ties (2026-09-10) (L1585)
- The storefront photo says "which door"; the homepage Visit Us block is a centred column with the photo and the square map beneath it (2026-09-08; new photo + wide frame 2026-10-03) (L1610)
- Phone hours are stated in words, never as the Business Profile's main hours ("Option C", 2026-09-08) (L1659)
- Hero buttons on the buy-side landers include the phone (2026-09-08) (L1689)
- A meta description that carries the phone number stays near 150 characters (2026-09-08) (L1699)
- A language switch is a text swap, never an arrival — no entrance fade (2026-09-08) (L1716)
- The `/reviews` page — the site's own review list, not a Google link (2026-09-08) (L1743)
- Silver-marks photos: the shop's own first, eBay by the owner's call, provenance always recorded (2026-09-06) (L1785)
- Hero text over photos is measured, not eyeballed — and a light hero needs a wash that covers the TEXT BOX (2026-09-06) (L1836)
- Homepage services strip: five cards, buy-side leads, 3 + 2 centered on desktop (2026-09-05) (L1860)
- Illustrated marks: the owner's icon pack is the source, clay is the fallback set (2026-09-04) (L1878)
- Cookie banner: one "Okay" button, no Reject / "essential only" pair (2026-09-03) (L1907)
- The `/card` page — the URL printed on the business cards (2026-09-03) (L1938)
- The Smart Listing Assistant fills the form (2026-09-09) (L2019)
  - The assistant fills the form; the admin corrects by clearing and re-running — no review step (L2021)
  - Our provider abort must sit under Netlify's real cap — which is 60 s for synchronous functions, not 26 (L2054)
  - Rate limits count successes, never attempts (L2066)
- Thumbnail rails on wide displays (2026-09-02) (L2074)
  - The rail fit must save and restore `scrollLeft` around its width re-measure (L2076)
- Admin on a phone (2026-09-02) — ⛔ THE WHOLE BATCH WAS REVERTED the same night; the entries below are FINDINGS, not shipped rules (L2090)
  - Option B chosen (owner, 2026-09-02): the phone action row is ONE compact line, in flow, with a ⋯ sheet — no hide-on-scroll (L2112)
  - Portaled overlays inside a clickable row must `stopPropagation` (2026-09-02) (L2127)
  - Option C on top of B (owner, 2026-09-02): hide-on-scroll for an IN-FLOW row needs show triggers that are not scroll events (L2142)
  - (reverted) The viewport zoom lock is `/admin/*` ONLY — never lift it to the public site (L2154)
  - "Accidental zoom" on iOS is tap-to-zoom on sub-16px inputs, not a pinch (L2163)
  - ⛔ A sideways-scroll box that holds anything `position:absolute` (incl. `sr-only`) must itself be positioned (2026-11-27) (L2182)
  - ⛔ Never put `touch-action: pan-x pan-y` on an ANCESTOR of a scroller — use `manipulation` (L2196)
  - ⛔ The editor's Save row is IN FLOW on phones and hides by COLLAPSING — never an overlay (2026-09-02, follow-up 3) (L2206)
  - (superseded 2026-09-02 by the rule above — kept for the Safari facts) Overlaid controls must reserve their space from the FIRST painted frame — and as a flex ITEM, never `padding-bottom` (L2227)
  - The editor's Save row overlays and hides on scroll on PHONES only (L2254)
- Media & hero loading (2026-08-31) (L2265)
  - Every Storage upload sets `cacheControl: '31536000'` — the CDN TTL IS the object metadata (L2267)
  - Hero reveal gates wait on the FIRST TWO card images + `decode()` — and the 1800 ms cap is untouchable (L2284)
- SEO & GBP (2026-08-30) (L2300)
  - /sell/naples owns the buyer-noun family — never re-duplicate the homepage title (L2302)
  - Premium-pattern framing: top tier only, and never discount the rest (owner rule) (L2314)
  - /jewelry-appraisal: we do NOT sell written insurance appraisals — the honesty IS the differentiator (L2327)
  - Lab-grown diamonds: we buy them, priced against their (much lower) resale market (L2335)
  - GBP operational facts worth not re-discovering (L2344)
- Media (2026-08-30) (L2406)
  - `canvas.toBlob` silently returns PNG — the requested type is a REQUEST, not a result (L2408)
  - Measuring delivered image bytes: two traps that both give confident wrong answers (L2431)
- Buy-Side Channels (2026-08-30) (L2455)
  - ⛔ No mail-in / "ship us your items" page — REJECTED, do not re-propose (L2457)
- Layout (2026-08-30) (L2493)
  - `SiteFooter`'s `locale` prop is REQUIRED — never give it a default again (L2495)
  - A locale assertion about CHROME must be scoped to that chrome element (L2527)
- Buy-Side Content Strategy (2026-08-29) (L2542)
  - Deep educational content lives ONCE, on the hub — never templated across city pages (L2544)
  - The city template renders the WINNERS — restructure it never, extend it via data only (L2551)
  - /silver-services is the striking-distance page — content effort goes there before /sell/naples (L2560)
  - The homepage H1 says "Sterling", not "Sterling Silver" — decided on evidence 2026-09-01 (L2567)
  - Every sibling sell page links to /silver-services once, in context — except /free-evaluation (L2584)
  - The brand mark is the octopus, everywhere — including the JSON-LD `logo`; the "Naples Jewelry Buyers" artwork is gone (L2613)
  - `/watch-buyers` exists — every buy category now has a lander, and city cards link to all six (L2633)
  - Every sitemap page carries BreadcrumbList JSON-LD via ONE helper; the business schema has ONE name and no aliases (L2643)
  - Guide pages live UNDER their parent service page, use the flatware-value template, and may only say what the site already says (L2686)
  - Column counts on a `CardGrid` are pinned with an UNLAYERED rule in `globals.css`, never a `grid-cols-*` utility (L2733)
  - Bing gets IndexNow pushes after every URL-changing deploy; the key is public by design (L2756)
  - GSC Request Indexing quota: assume ~10/day, property-wide, HARSHER than rolling-24h (L2787)
- Crawling & Indexing (L2795)
  - A page that can say `noindex` must NEVER also be blocked in `robots.txt` (L2797)
  - Query-parameter URLs are controlled by canonical + `nofollow`, never by `robots.txt` (L2822)
  - Every language version gets its OWN `<url>` entry in the sitemap (L2850)
  - Judge product state by JSON-LD `availability`, never by grepping for "sold" (L2869)
  - Search Console: the "no access" screen does not mean a permissions problem (L2881)
  - Two `.com` properties (URL-prefix + Domain) are the recommended setup — they do not hurt (confirmed 2026-09-03) (L2901)
  - GSC inspect box — the sequence that works from Chrome MCP (2026-09-03) (L2927)
  - Bing's "Indexing allowed: No" is an index-selection verdict, not proof of a `noindex` (2026-09-03) (L2940)
  - ~~Static `[param]` routes with `generateStaticParams` must set `dynamicParams = false`~~ (2026-09-03) — ⛔ SUPERSEDED 2026-10-17 (L2964)
  - The resale-vs-melt positioning: "we price it both ways", never "we pay more than melt" (2026-09-03) (L2977)
  - Adjacent inline elements need an explicit whitespace text node — JSX eats the newline (2026-09-03) (L3004)
- Homepage Announcement Banner (L3024)
  - The strip's copy is admin data, and its LENGTH is enforced, not remembered (L3026)
  - A banner that goes nowhere is a `<div>`, and loses its arrow (L3045)
  - The banner's destination is an ALLOW-LIST, never free text (L3054)
- Store Hours (L3062)
  - Showroom hours are DATA, and every formatter is pure (L3064)
  - An hours save busts the WHOLE page tree, deliberately — and it WORKS (L3102)
  - Prose never names the open days (L3116)
- Auth Abuse Protection (L3127)
  - Auth abuse is gated by Supabase-enforced CAPTCHA, and it is coupled to SMTP (L3129)
- Repository And Memory (L3156)
  - Source-of-truth folder has no git workflow (L3158)
  - Startup memory is a snapshot, not a second changelog (L3176)
  - The wholesale copy must exclude agent worktrees (L3189)
- Business Model (L3206)
  - The showroom is store-first; home visits continue by request (L3208)
  - The showroom map is a keyless embed, pinned to GEO, and always lazy (L3261); since 2026-12-27 (13) the lazy load starts early, 2,000px ahead and after page load (`LOAD_AHEAD`)
  - The homepage invites a visit, and the invitation is hours-conditional (L3310)
  - "Today" on the hours list is a client-only fact, in the SHOWROOM's timezone (L3353)
  - A display address is laid out; a prose address is a string (L3375)
  - Hours are a day-by-day list, and closed days are part of the answer (L3417)
  - Showroom detail emphasis is weight and opacity, never colour (L3458)
  - The reviews marquee is CSS-only, and four details in it are load-bearing (L3495)
  - A review is published verbatim or not at all (L3530)
  - An in-page jump is an `<a>`, an id constant, and a scroll-margin (L3559)
  - The copy-address button copies the address, not the wayfinding (L3583)
- Application Architecture (L3601)
  - Next.js under `next-app/` remains the only runtime (L3603)
  - All legacy/retired redirects live in lib/legacy-redirects.ts, served by proxy.ts (L3609)
  - Admin timestamps display in Eastern time (L3660)
  - The primary domain is naplesestatejewelry.com; all app-facing email is .com (L3673)
  - Resend's sending domain moved to .com because the Free plan allows only one (L3722)
  - proxy.ts runs BEFORE netlify.toml redirects — host redirects belong in the proxy (L3755)
  - Development and production builds never run concurrently (L3777)
  - Supabase is the system of record (L3784)
  - Localized behavior remains paired (L3791)
  - An RLS policy without a table GRANT is a page that reads but cannot write (L3798)
  - `orders.payment_response` records which PayPal ENVIRONMENT a row came from (L3839)
  - A PayPal `PAYMENT.CAPTURE.REFUNDED` resource is a REFUND, not a capture (L3864)
  - `paypal_refunds.amount` is THIS refund's own amount, and the order's total (L3909)
  - is SET from PayPal's cumulative (L3910)
  - Tailwind font utilities work on a `<button>` again — the duplicate reset is deleted (L3971)
  - The header brand row is full on a phone — its three sizes move together (L4043)
  - Tap feedback is CSS-only, and the route bar shows only when it must (L4125)
  - The route bar is immediate, and that is the whole point (L4193)
  - The homepage title leads with the brand; interior pages keep it as a suffix (L4255)
  - The favicon is the octopus mark, cropped from the existing nav logo (L4367)
  - A page-level `openGraph` REPLACES the layout's — it does not merge (L4429)
  - A `noindex` page is never listed in the sitemap (L4476)
  - The homepage `<h1>` states the service, and its LENGTH is load-bearing (L4493)
  - Hero copy states CATEGORIES, never the service model — a storefront is coming (L4601)
  - The homepage renders TWICE in the client DOM — that is React, not our code (L4642)
  - The Suspense fallback must not contain an `<h1>` (L4678)
  - The nav dismisses on outside interaction, anchored to the whole `<header>` (L4692)
  - A hidden Browser pane freezes CSS transitions — do not trust computed values (L4719)
  - UI icons are inline SVG, never ligature fonts (L4753)
  - /free-evaluation is a sendable landing page, not a form page (L4782)
  - Illustrated clay marks are IMAGES; functional UI icons stay Lucide SVG (L4824)
- Product Data And Media (L4952)
  - Outbound partner sync sends an allow-list, fails closed on price, and never (L4954)
  - crosses the credential boundary (L4955)
  - Discount codes: the cap is the control, "once per email" is a speed bump (L4999)
  - Product rows store references, not media bytes (L5081)
  - Product videos use staged direct Cloudflare Stream uploads (L5091)
  - Product measurement contracts are explicit (L5102)
  - Related-strip pills never wrap, and wrap uniformly when they must (L5126)
- Storefront (L5192)
  - The hero reveal is pre-hydration; the PSI mobile perf number is not chased (L5194)
  - The cookie banner is SERVER-rendered; its visibility gate runs before paint (L5220)
  - An imperative attribute on `<html>` does NOT survive a locale switch (L5249)
  - The inline `<head>` scripts stay, and React's dev warning about them is filtered (L5278)
  - The first pixel is gated by ONE 21KB stylesheet — protect its lane (L5313)
  - The fixed header's height is one token, and the header obeys it (L5375)
  - Item prices are whole dollars, and the rounding happens on the VALUE (L5399)
  - Never charge a total the buyer was not shown (L5441)
  - The purchase panel sizes against itself, and its rows stay flush (L5527)
  - The product page fills the space under the photo, and DOM order stays semantic (L5556)
  - Only on-screen slideshows animate, and the STACK decides which (L5712)
  - A machine that cannot hold the spin gets a FROZEN ring, never a slower one (L5771)
  - Product-page label type has an 11px floor (L5817)
  - The reviews band is never one column, and the card compacts to allow it (L5846)
  - Always-mounted off-canvas panels must cap their width at the viewport (L5915)
  - The homepage announcement bar never wraps (L5931)
  - `/shop` is the only storefront entry (L6026)
  - The homepage hero is a scroll-pinned THREE-slideshow parallax stack (L6041)
  - Every carousel card paints the backdrop its own photo was shot against (L6414)
  - One solid background per slideshow — the per-photo sweep is removed (L6451)
  - On touch, the hero snaps exactly one slideshow per gesture (L6493)
  - A crowded shop-card date drops its "Ca." prefix — it never moves or reformats (L6527)
  - An undecided swipe is not a scroll — and a duplicated gesture rots (L6562)
  - Shop-card photos: swipe + windowed dots on touch; hover affordances are mouse-only (L6613)
  - Homepage carousel uses one server-authoritative initial payload (L6664)
  - Optimize cards before introducing virtualization (L6674)
  - `svh` is NOT stable in an in-app browser — freeze the height in JS (L6682)
  - Viewport height is `svh`, and `resize` is never listened to bare (L6752)
  - Responsive failures are tested by width and height (L6839)
- Checkout, Tax, And Payments (L6847)
  - Contact fields are validated for substance, and their ORDER is load-bearing (L6849)
  - Server pricing is authoritative (L6887)
  - Shipping is U.S.-only and structurally validated (L6906)
  - Current tax policy is Florida-only (L6912)
  - Checkout is a single-page two-column layout (L6922)
  - There is exactly ONE sign-in/guest gate, and it lives outside `.checkout-page` (L6979)
  - PayPal captures on approval with no reservation (L7018)
- Admin And Orders (L7036)
  - Lifecycle changes are explicit (L7038)
  - Admin tables favor working visibility (L7049)
- AI And Bilingual Listing Copy (L7080)
  - Buyer-facing copy excludes seller guesses (L7082)
  - AI listing refinement is conversational but remains a draft (L7089)
  - AI review safety is application-enforced (L7102)
  - Spanish regeneration is explicit and fill-only (L7117)
- Marketplace Integrations (L7123)
  - Etsy and eBay remain independent channels (L7125)
  - Review-first is the default (L7132)
  - Remote lifecycle and local freshness are separate (L7138)
  - Never put a marketplace call in the buyer's payment path (L7148)
  - On a freeze-on-response platform, post-response work is best-effort BY DESIGN (L7172)
  - Post-response work uses `after()`. A floating promise is not scheduling. (L7205)
  - Persist first, announce second — an early return must not strand a write (L7235)
  - A listing the Inventory API cannot reach must be republished, not unblocked (L7246)
  - A scheduled marketplace job's time budget is an ABSOLUTE deadline, stamped on entry (L7276)
  - Marketplace bookkeeping is batched; the API call is not the cost (L7294)
  - A red scheduled job does not mean the work failed (L7322)
  - Marketplace writes require a live relevant-metal quote (L7335)
  - Daily marketplace price runs are bounded and observable (L7343)
  - Lead forms ask where the sender is and how to reach them; the server stays lenient (L7419)
  - A scheduler is judged by its log rows, and sub-daily work never rides on GitHub `schedule` (L7444)
  - An absent record is a fault, not a clean slate (L7475)
- The Instagram token refreshes inside 14 days of expiry, so the weekly job gets two tries (2026-09-14) (L7496)
- The "30-minute checks" card turns red after 60 minutes without a check (2026-09-14) (L7509)
- Every Etsy and eBay request has a time limit; a timeout is typed, logged and not retried (2026-09-14) (L7527)
  - Content freshness and price-push health are two separate signals (L7569)
  - Watches are not listed on eBay (L7608)
  - A bounded bulk run must also be bounded in TIME, not just in count (L7643)
  - A bounded bulk run must ORDER its queue, not just cap it (L7696)
  - Etsy queue progress is durable (L7725)
  - eBay verification follows relists without mutating them (L7731)
  - eBay write blocks are pinned by id, and bulk runs are capped (L7738)
  - An Instagram post is effectively permanent once published (L7755)
  - Instagram renditions are padded squares, and the GC must know about them (L7876)
  - Match the backdrop instead of cutting the product out (L7924)
  - The lead card is pipeline, not preference (L7956)
  - Instagram card type renders through Satori, not sharp (L7981)
  - Instagram connects by pasted token, not redirect OAuth (L8001)
  - Facebook mirrors Instagram as an independent channel (L8012)
  - Social preparation is one owner action, not two internal pipeline actions (L8035)
  - Social square framing lives in the editable lineup (L8069)
  - Remote social status is reconciled conservatively, never inferred (L8088)
  - Facebook publish completion is receipt-first and exactly recoverable (L8122)
  - Do not publish off-eBay contact information (L8135)
- Security And Privacy (L8141)
  - A public form filter is tuned by MEASUREMENT, and fails open toward the human (L8143)
  - A silently-dropped submission must still be logged (L8171)
  - A query parameter is never an authorization signal (L8194)
  - Abuse controls are layered (L8229)
  - Headers are defense in depth (L8240)
  - Security remediation must preserve a working supported toolchain (L8249)
- Testing (L8262)
  - A test must be able to fail; check that it can (L8264)
  - A duplicated-constant defect can only be caught by reading the source (L8288)
- Email Deliverability (L8323)
  - A bounce is ground truth; a "did you mean?" guess is not (L8325)
  - The Resend webhook endpoint (L8348)
- Compliance And Marketing (L8364)
- UI Conventions (L8375)
  - --color-primary is the light-surface gold; #f2ca50 is its on-dark counterpart (L8377)
  - Centre wrap groups of repeated small items; leave prose-anchored rows alone (L8392)
  - Admin editing surfaces open in pop-up windows, never inline (L8439)
  - Mobile admin accounts prioritize the Admin Panel entry (L8461)
  - Admin Products consumes surplus width only on wide desktops (L8470)
  - Ultra-wide expansion is opt-in by canvas, not a global max-width override (L8481)
  - Product-summary specifications wrap as one group (L8509)
  - A dark product page themes the PAGE, and light cards opt back out (L8519)
  - The product gallery has no magnifier, and its arrows only navigate (L8548)
  - Product-detail thumbnail rails keep the active-next pair visible (L8635)
  - Shop is a direct nav link with no submenu (L8655)
  - Thin-mobile headers preserve the brand and primary actions (L8666)
  - iOS format detection stays off; tappable numbers are explicit anchors (L8678)
  - Live-spot surfaces are tap-to-refresh via SpotRefreshPill (L8687)
  - Social queues stay channel-specific inside one owner dashboard (L8741)
  - Social posting uses seven explicit Eastern reservations (L8797)
  - Social card instructions name slide 1 explicitly (L8829)
- Staging handoff is a file copy, separate from deployment (2026-09-10) (L8837)
