
# Changelog

> Entries from 2026-12-13 on. Older ones are word for word in the monthly files listed at the end.

## 2026-12-31 (24) — 🗂️ Computer shop filters: one line each; year bar fits every width — BUILT, NOT PUSHED, no SQL, no env vars

- **Owner:** accordions, "as neat and condensed as possible", version A (year bar stays on top; "I may change my mind down the line"); year bar must fit "on all screen sizes"; brands must scroll in their own box so the bar stays small.
- **Before:** the computer column showed every control at once (1,088px tall at 1366), with two large metal price boxes on top and the piece count under it. On phones the year bar named 4 of 7 eras at 7px; at 768 to 1180 era names were cut or ran together; Spanish at 320 was wider than the screen.
- **Now:** Filters + Clear, search, then one line per filter, all closed (about 515px). A closed line shows what is picked. Any number can be open. Lists over 7 choices (brands, item types) scroll inside a 6½-line box, never the page. Metal prices are one small line at the bottom. The piece count sits beside the grid/list buttons. Sort is only in the toolbar on computers.
- **Year bar:** names above the line when it is wide; normal letters on smaller computers; small era buttons when it is narrow, so all 7 eras can be picked on phones. The buttons are centered, and so are the picked years on phones (owner). Fits by its own width (container query).
- **Phones and tablets:** same Filters panel as before, apart from the year bar.
- **Files:** `ShopFilterAccordion.tsx` (new), `ShopFilters.tsx`, `ShopYearFilter.tsx`, `shop-page-renderer.tsx`, `AppIcon.tsx` (search icon), `SpotRefreshPill.tsx` (comment), `larger-text.css`, tests `shop-filter-accordion` (new), `shop-landing`.
- **Verified:** real clicks at 1366 through every kind of filter; brand list by mouse wheel at 1280×640, 1366×860, 1920×1080; year bar measured at 12 widths from 320 to 1920 in English and Spanish: nothing cut, touching or wider than the screen. Spanish clicks, phone panel and both sliders rechecked on the finished build. tsc 0; vitest 297 files, 3,529 tests; lint 0 errors (4 old warnings); build OK. **Not tried:** a real iPhone or tablet.
- **To reverse:** put (23)'s files back and delete `ShopFilterAccordion.tsx` and its test. **Version B later** (year inside the list): add one section in `ShopFilters.tsx` and drop the standalone bar in `shop-page-renderer.tsx`.

## 2026-12-31 (23) — 📆 Shop year slider: as easy to grab as the price slider — BUILT, NOT PUSHED, no SQL, no env vars

- **Owner:** "Make it the same way" (as (22)).
- **Before:** only the 16px dots took the finger, and each applied range rebuilt the slider, so on a slow connection a second drag was cut off. **Now:** the whole line grabs or taps, 26px dots on phones and tablets, a second drag carries on. Each dot's middle sits exactly on its year's mark (it was up to 8px off). Leaving the slider unchanged no longer reloads the list.
- One shared slider for price and years: `ShopRangeSlider.tsx` and `lib/shop-range-slider.ts` replace `ShopPriceSlider.tsx` from (22). Styles stay in `ShopFilters.tsx`.
- **Files:** also `ShopYearFilter.tsx`, `shop-page-renderer.tsx` (no more `key` on the year filter), `lib/shop-price-slider.ts`, one test.
- **Verified:** headless Chrome with touch events at 390: drag from beside a dot, tap the line, two drags at 1.5 s delay, Reset; mouse and era button at 1366 in Spanish; the price slider again. Swiping up across either slider in the full panel only scrolls. tsc 0; vitest 296 files, 3,524 tests; lint 0 errors (4 old warnings); build OK, finished build tried too. **Not tried:** a real iPhone.
- **To reverse:** put (22)'s files back.

## 2026-12-31 (22) — 👆 Shop price slider: easy to grab, and the page stays still — BUILT, NOT PUSHED, no SQL, no env vars

- **Owner, after using (21) live:** "it tends to reset the page a bit and show the search field again"; "the slider is really hard to grab"; then "touch a point on the line, too and make the closest dot jump to it".
- **Before:** each price change sent the shop to the start of the catalog, which un-pinned the buttons and showed the search bar. Only the 16px dots took the finger. **Now:** the page does not move while the Price box is open. If the new list ends before the visitor's place, it goes to the first match with the buttons still pinned.
- **Slider (phones, tablets, full panel, computers):** the whole bar responds: near a dot picks it up, anywhere else brings the closer dot. Fingers get 26px dots on a 48px bar. Both dots on one spot: the direction of the pull decides. In the full panel, up and down still scrolls.
- **Also changed:** after Metal, Type, Sort or closing Filters from far down, phones land on the results with the buttons pinned, no search bar. Chrome's own scroll shifting is off for the shop list (`overflow-anchor: none`), so it behaves like an iPhone.
- **Files:** new `ShopPriceSlider.tsx`; `ShopFilters.tsx`, `ShopProductGrid.tsx`, `ShopNavigationProgress.tsx`, `lib/shop-landing.ts`, `lib/shop-price-slider.ts`, three tests.
- **Verified:** headless Chrome with touch events at 390, list and grid, from far down the list: grab 22px beside a dot, tap the line, tap beside a dot, no matches, Reset; mouse at 1366. On the finished build the pinned row's position was read in every frame during Price, Reset, Clear, Metal, Type and Sort: it never moved. tsc 0; vitest 296 files, 3,524 tests; lint 0 errors (4 old warnings); build OK. **Not tried:** a real iPhone.
- **To reverse:** put these files back and delete `ShopPriceSlider.tsx`.

## 2026-12-31 (21) — 💲 Shop: Price opens only the price, slider ends at $5,000+ — pushed 12-31, deployed (owner's word, not checked live by Claude), no SQL, no env vars

- **Owner:** "when the user chooses price, it opens the full filters. Can we have it just open the specific filter"; picked A from mockup 8, with "the top end … something like 5000+ instead of the most valuable piece's exact price".
- **Before:** on phones and tablets Price opened the whole filter panel and scrolled to its slider. The slider ran to the dearest piece, so $200 and $900 sat on top of each other. **Now:** Price drops its own box under the pinned row: slider, Min, Max, Reset, and a gold "Show 16 pieces". The gold button, Price again, a tap outside or Escape closes it. Sort, Metal and Type already opened only their own list. Filters still opens everything.
- **Slider, everywhere (computers and the full panel too):** ends at "$5,000+", which means no top price, so dearer pieces stay in the list. If nothing costs more than $5,000 it ends at the real top price. A higher Max can still be typed.
- Found on a second check before the push and fixed: on a slow connection, typing Max then Min quickly could lose the Max; after Clear or Back the slider could still show the old range (that one is older than (21)).
- Min and Max keep what is typed until the visitor leaves the box (they used to jump while typing). Leaving the slider or a box unchanged no longer reloads the list.
- **Files:** new `lib/shop-price-slider.ts`, `ShopPriceBox.tsx`, `shop-price-slider.test.ts`; `ShopFilters.tsx`.
- **Verified:** dev server, headless Chrome at 320 (ES), 390, 820 and 1366, plus Larger Text at 1.6: open, drag both handles to each end and back, type, Reset, Escape, tap outside, Filters while open; no sideways overflow, no console errors. tsc 0; vitest 296 files, 3,520 tests; lint 0 errors (4 old warnings); build OK. Then on the finished build: 1.5 s slow connection, finger drags, Min above Max, 8000, Back, no matches, phone sideways; homepage and contact hours list in both languages. **Not tried:** a real iPhone.
- **To reverse:** put `ShopFilters.tsx` back and delete the three new files.

## 2026-12-31 (20) — 📅 Hours list: one line per day, small TODAY tag, gold stripe on a holiday — pushed 12-31, deployed (owner's word, not checked live by Claude), no SQL, no env vars

- **Owner:** "I don't like how it looks wrapped too much"; picked from mockups 6 and 7 ("Build it that way").
- **Before:** on a phone, a holiday that is today wrapped onto a second line beside a large TODAY tag. **Now:** ordinary day = a small TODAY tag. Today is a closed or short day = no tag, a gold stripe, and "Closed today" or "10 AM – 1 PM today". Each line shares its own width, so a holiday's name uses the room a short "Closed" leaves.
- **Where:** tag and stripe on the homepage and contact page. Names and "Closed today" also on the city pages, About and the footer.
- **Files:** `ShowroomHours.tsx`, `ShowroomTodayBadge.tsx`, `ClosureNotice.tsx`, `globals.css` (`.hours-row*`), `larger-text.css` (`.hours-today-tag`).
- **Verified:** dev server with stand-in entries at 320, 375 and 1440, EN and ES, footer, About, a city page, the phone Larger Text setting at 1.6: no wrapped holiday line at normal text size, no sideways overflow. tsc 0; vitest 295 files, 3,517 tests; lint 0 errors (4 old warnings); build OK. **Not tried:** a real phone.
- **Known:** the longest names can still take a second line on small phones (Spanish Thanksgiving) or with Larger Text.
- **To reverse:** put the files back.

## 2026-12-31 (19) — 📅 The holiday's name after the closed day — BUILT, NOT PUSHED, no SQL, no env vars

- **Owner:** "put New Year's Day right after Friday, so they know that it's the particular Friday".
- **Before:** "Friday … Closed". **Now:** "Friday (New Year's Day) … Closed", also on short days; Spanish uses the Spanish label. No label, no parentheses. On the day itself the TODAY tag stays beside the day, the name after it. A long name goes to its own line.
- **Files:** `ClosureNotice.tsx` (`ClosureDayLabel`), `ShowroomHours.tsx`, `lib/store-closures.ts`, `globals.css`, `larger-text.css`, one test.
- **Verified:** dev server with stand-in entries at 320, 375 and 1440, EN and ES, footer, a 38-letter name; very large text is no wider than before. tsc 0; vitest 295 files, 3,517 tests; lint 0 errors (4 old warnings); build OK.
- **To reverse:** put the files back.

## 2026-12-31 (18) — 📅 The closed day reads "Closed" in the hours list too — pushed and deployed 12-31 (owner's word, not checked live by Claude), no SQL, no env vars

- **Owner:** the notice said closed Friday while the list below still gave Friday hours: "we will change the hours to closed".
- **Before:** only today's line changed. **Now:** each line follows that weekday's next date, today to six days ahead: "Closed" in red (today: "Closed today"), or the short hours in gold. It goes back by itself the day after. Homepage, footer, contact; English and Spanish. Sunday keeps its quiet "Closed". The weekly hours setting and Google's regular hours are unchanged.
- **Files:** `lib/store-closures.ts` (`weekRowEntry`), `ClosureNotice.tsx`, `ShowroomHours.tsx`, one test.
- **Verified:** dev server with stand-in entries, 375 and 1440: one closed day, a short day, a closure across a whole week, Spanish. tsc 0; vitest 3516 passed; lint 0 errors (4 old warnings); build OK.
- **To reverse:** put the files back.

## 2026-12-31 (17) — 📅 Closures & special hours — LIVE, checked 12-31 8:25 PM (homepage, contact, free evaluation, checkout and shop pages; EN and ES homepage and contact; Google data), SQL `supabase/store-closures-2026-12.sql` run by the owner 12-31, no env vars

- **Owner:** asked for one list of closed days and short days under Store Hours that shows customers a notice by itself, then AI Spanish buttons (also on the Homepage Banner) and full day names; approved mockup 3 ("Build it all").
- **Before:** a holiday meant changing the weekly hours or the homepage banner by hand, and the calendar, checkout and emails still offered closed days. Banner Spanish was typed by hand.
- **Now, Admin → Settings → Store Hours → Closures & special hours:** first and last day, Closed or special hours, optional label EN/ES (blank = "Temporarily closed" / "Cerrado temporalmente"), private note, days of notice (7), Shipping paused. Edit, Delete, Reopen now / End now, past entries, a preview of the customer's words, warnings for overlaps, normally closed days and travel words, and a to-do list after saving (Google; eBay and Etsy for 3 days or more).
- **Customers see** a notice beside the hours: homepage, footer, contact, free evaluation, /card, /kittcard, /magnet, with the reopening day worked out. Today's row reads "Closed today" or the short hours. Pickup notes: checkout, offers, item pages, pickup emails. Shipping paused: item page, checkout, offers, shipping page. The appointment calendar greys closed days and offers only the short hours. The automatic replies to inquiries mention it. Tax-certificate answer times skip closed days.
- **Google:** `specialOpeningHoursSpecification` in the business data; regular hours unchanged.
- **Spanish buttons:** Translate to Spanish, Translate shorter, Undo; typing by hand still works. A blank Spanish closure label is translated on Save.
- **Hourly check:** pg_cron `nej-store-closures` (:05) refreshes pages only when the notice changed.
- **Left alone:** printed receipts and pickup sheets, phone hours, text replies, the homepage banner's own words.
- **Files:** `features/store-closures.md` has the list.
- **Verified:** dev server with a stand-in for the two new tables (nothing written to the live ones), headless Chrome at 320, 375 and 1440 plus Larger Text: New Year's Day; Dec 31 to Jan 2 with shipping paused (reopens Monday Jan 4, past Sunday); closed today; special hours today and later; English and Spanish; no sideways overflow; private note not in the page. In the owner's Chrome: add, overlap, travel warning, Reopen now, Delete, real AI translations, shorter, Undo (Save Banner not pressed). The SQL run twice in a throwaway database, customers refused. tsc 0; vitest 295 files, 3,511 tests; lint 0 errors (4 old warnings); build OK. **Not tried:** the live hourly job, a real email, a real phone.
- **To reverse:** put the files back, then run `select cron.unschedule('nej-store-closures');`. The two tables can stay.

## 2026-12-31 (16) — 📌 Shop filter buttons stay pinned on phones and tablets — pushed 12-31 (owner's word, not checked live by Claude), no SQL, no env vars

- **Owner:** "make the new filter bar sticky to the top so when the user scrolls up, they always see it just like on eBay".
- **Before:** the search bar and filter buttons ((15)) scrolled away with the page, in a bordered box. **Now, below 1024px, both views:** the button row (Filters, Sort, Price, Metal, Type, Clear) sticks right under the header from the search bar to the end of the shop list, about 49px tall, full width, white. The buttons are slim ovals, 30px tall with a 44px tap area, words the same size (owner approved from pictures; they were 40px, Clear 44px). The search bar scrolls away; the box around them is gone. Computers unchanged (the filter column was already sticky).
- Filters pressed far down the list brings the panel in under the row; closing it part-way through goes to the start of the results. A filter picked far down still lands on the results, now counting the pinned row's height.
- **Phone Larger Text:** the buttons stay on one line (they stacked, which would have covered the screen), and list rows read from the left instead of half centered (a flaw in (15)). The dot between specs shows only between two specs on the same line, never at the start or end of a wrapped line (owner), done in `shop-list-row-css.ts`.
- **Files:** `ShopFilters.tsx`, `ProductListRow.tsx`, `shop-list-row-css.ts`, `shop-page-renderer.tsx`, `lib/shop-landing.ts`, `phone-larger-text.css`, two tests.
- **Verified:** headless Chrome at 390, 768 and 1280, plus Larger Text at 1.5: pinned at the header's edge, no sideways overflow, panel opens and closes in place, a Metal pick lands on the results. tsc 0; vitest 3,478 tests; lint 0 errors (4 old warnings); build OK. **Not tried:** a real iPhone.
- **To reverse:** put these files back.

## 2026-12-31 (15) — 🛍️ Shop list view laid out like eBay — pushed 12-31, deployed (owner's word, not checked live by Claude), no SQL of its own, no env vars

- **Owner:** asked for a row form "that kind of models the format of eBay"; after mockups 1 to 3: "Build a3".
- **Before:** boxed rows, 92px photo, status tag, metal line, colored spec chips, price and a large cart button on their own line. **Now, list view:** no boxes; photo 136px on phones, 200px wider up, with the heart on it, swipe and dots (arrows under a cursor); title, one gray spec line, large dark price, "or Best Offer" (only pieces that take offers), the checkout shipping fee for that price, "Free pickup in Naples, FL". Small Add to Cart (29px tall, 45px tap area) beside the price; full size above 640px.
- Sold, Inquire and pending pieces keep a tag on the photo and show no shipping or offer line. A sold row has no button.
- **Phones and tablets, both views:** search bar first, then one sideways-scrolling button row: Filters, Sort, Price, Metal, Type, with Clear fixed at the end. Replaces the centered Filters button and the Sort box below. Computer filter column and Sort box unchanged. Gallery cards unchanged.
- The list view's Check Availability button went from solid gold with white words to the green outline the item page uses.
- No longer in the list rows: brand or link tag, metal line (both are usually in the title). Width shows above 640px only.
- **Files:** new `ShopListPhoto.tsx`, `shop-list-row-css.ts`, `shop-list-rows.test.ts`; `ProductListRow.tsx`, `ShopProductGrid.tsx`, `ShopFilters.tsx`, `ShopSortSelect.tsx`, `CartButton.tsx`, `PieceLink.tsx`, `shop-page-renderer.tsx`, `larger-text.css`; three tests.
- **Verified:** headless Chrome at 320, 390, 768 and 1280: no sideways overflow; swipe, add to cart, Metal, Price, open a piece, a sold row, Spanish. tsc 0; vitest 293 files, 3,474 tests; lint 0 errors (4 old warnings); build OK. **Not tried:** a real iPhone, the phone's own Larger Text setting.
- **To reverse:** put these files back.

## 2026-12-31 (14) — 🏢 Buy receipt: a Business box with a short form — pushed 12-31, deployed (owner's word, not checked live by Claude), SQL `supabase/buy-receipts-business-2026-12.sql` run by the owner 12-31, no env vars

- **Owner:** "add a checkbox that says "business", and then opens up a condesned form with business name, etc.. in case we buy from a business and dont need the full compliant form"; approved mockup 2 ("Build it").
- **Before:** every receipt used the person's form. **Now:** tick Business under Seller: business name, kind of business, contact, phone, email, address, certificate number (optional). Unticked, the form is as before.
- **Kinds:** jeweler or secondhand dealer, auction house, charity, estate executor or trustee = no ID boxes and no sheriff's ticket. **Other business** = a yellow reminder with "Open the full ID boxes", and the ticket stays. The reminder never blocks a save.
- **Nothing hidden:** ID details or pictures already on the receipt keep the ID boxes on screen for any kind.
- **Paper:** business name and contact on both copies; certificate number on the shop copy only; no empty ID lines; "Signature for the business" under its own statement (English and Spanish). The emailed copy follows the seller's copy.
- **Elsewhere:** the Log shows a Business tag, searches contact names too, and leaves exempt kinds out of "Not in FinderPawn yet". Previous customer finds a business by name or contact. Thank-you emails, the mailing list and a trade-in's sale use the contact's name, never the business's.
- **Columns:** `seller_business_kind`, `seller_business_name`, `seller_business_number`; `seller_name` holds the business name. The service role may read only the business name and the contact's two names.
- **Files:** new `lib/buy-receipt-business.ts` and its test; `buy-receipts.ts`, `buy-receipt-language.ts`, `buy-receipt-email.ts`, `buy-receipt-log.ts`, `buy-receipt-id-read.ts`, `finderpawn.ts`, `trade-in-sale.ts`, `customer-fill.ts`, `customer-lookup.ts`, `customer-lookup-server.ts`, `customer-id-keep-server.ts`, `follow-ups-server.ts`, `BuyReceiptSheet.tsx`, `buy-receipt-sheet-css.ts`, `BuyReceiptForm.tsx`, `BuyReceiptDetail.tsx`, `BuyReceiptLog.tsx`, `CustomerPicker.tsx`, three admin routes.
- **Verified:** SQL run twice in a throwaway database, with its rules (7 checks). On dev with saves blocked: tick, each note, the full ID boxes, what Save sends, the untouched person's form; phone and tablet widths from a copy of the form. Both printed copies drawn from the real component with made-up data. tsc 0; vitest 292 files, 3,470 tests; lint 0 errors (4 old warnings); build OK. **Not tried:** a real save, a draft, the Log and an opened business receipt (they need the SQL), real paper, a real email.
- **To reverse:** put the files back. The three columns can stay; they are empty for a person.

## 2026-12-31 (13) — A photo added to a listed piece stays when a saved sale is edited — pushed 12-31, deployed (owner's word, not checked live by Claude), no SQL, no env vars

- **Owner:** "Fix the photo gap" (found in (12)).
- **Before:** on a reopened sale, a photo taken for a LISTED piece was never sent, so it was lost on save. **Now:** it is saved on that order and its receipt, and the Change history says "Photo · <item>". The listing itself is not touched.
- **Remove** goes back to the listing's own photo. An untouched photo sends nothing. Picking another piece on the card does not carry the old piece's photo over; a photo added for it is kept.
- **Files:** `sale-edit-form.ts` (`editItemsPayload`), `sale-edit-server.ts` (`withListingPhotos`), `order-edit.ts`, `order-edit-server.ts`, `order-item-specs.test.ts`.
- **Verified:** on dev on a real in-store sale with uploads and saves blocked: add, Remove and untouched each send the right thing. tsc 0; vitest 291 files, 3,457 tests; lint 0 errors (4 old warnings); build OK. **Not tried:** a real save.
- **To reverse:** put these files back.

## 2026-12-31 (12) — Orders show every saved detail; a Trade-in sale can be reopened — pushed 12-31, deployed (owner's word, not checked live by Claude), no SQL, no env vars

- **Owner:** the specs typed on an Instant Sale showed only on the receipt; "make sure i can see the specs (karat, weight,) etc.. and also that they show up for editing", and sweep orders and buy receipts for any other missing field.
- **Before → now, order page:** Items showed the name only → metal, karat, weight and year under it ("No metal, karat or weight saved" when blank). Summary now also shows the paid date (a wire's own day first), the discount code, an accepted offer, the invoice sent (ways to pay, link end date, times sent, message), and on a trade-in each piece the customer traded with its karat and weight. The open card in the Orders list shows the specs too.
- **Bug fixed:** ✎ Edit order on ANY Trade-in sale went back to the order page. `loadSaleForEdit` read `buy_receipts` with the service role, which has no grant on that ID data, on purpose. It now reads it as the signed-in admin. Saving already did.
- **Bug fixed:** a piece saved as "Other" metal reopened as Gold, so the next save would have made it gold. It stays Other; an untouched metal is saved exactly as it was.
- **Editing:** the small Edit order window (website and manual orders) has Metal, Karat and Weight boxes for a typed item; a listed piece shows its listing's specs there and on the sale forms.
- **Buy receipts:** every box was already on the opened form. Only an old receipt's quantity above 1 was missing; it now shows under the description.
- **Files:** new `lib/order-item-specs.ts`, `lib/order-page-facts.ts`, `lib/order-page-facts-server.ts`, `order-item-specs.test.ts`; `OrderDetailPanel.tsx`, `OrdersPanel.tsx`, `EditOrderWindow.tsx`, `SaleItemsEditor.tsx`, `sale-edit-form.ts`, `sale-edit-server.ts`, `BuyReceiptSheet.tsx`, the order and trade-in pages.
- **Verified:** on dev against real orders, nothing saved: an in-store sale, a trade-in (order page, reopened form, its buy receipt), an invoice paid by wire, a manual order, the Orders list. tsc 0; lint 0 errors (4 old warnings); vitest 291 files, 3,456 tests; build OK. **Not tried:** a real save of a reopened trade-in; the quantity line on an old receipt; phone width.
- Photo gap on listed pieces: fixed in (13).
- **To reverse:** put these files back.

## 2026-12-31 (11) — Reports: notifications you can clear, and Mark Paid saves the date — pushed 12-31, deployed (owner's word, not checked live by Claude), SQL `supabase/report-notices-2026-12.sql` run by the owner 12-31, no env vars

- **Owner:** a flag showed on NEJ-20261020-DDPR9 (paid the same day by card); then "make the flags section a notifications center that i can manually clear an individual notification in"; picked "Clear and Put back buttons, plus Mark Paid saves the date; no customer names".
- **Cause of the flag:** the order was marked paid by hand, and Mark Paid never saved a paid date. The order itself was not changed: it already counts on Oct 20.
- **Before → now:** "Needs a look before you file", a fixed list → "Notifications" with a count, one row per order, a Clear button each, and a Cleared list with Put back. Cleared for every computer and every period picked; it returns if the order's amounts change. Reminders (resale certificates, no dealer sales, monthly returns) are cleared per period. No figure changes.
- **Mark Paid** fills `paid_at` with the moment it is pressed, only when it is empty: a refunded order marked paid again keeps its first date and its tax period.
- **Files:** new `lib/report-notices.ts`, `components/admin/reports/Notifications.tsx`, `api/admin/reports/notices/route.ts`, `report-notices.test.ts`, the SQL (table `report_notices_cleared`); `TaxesDue.tsx`, `sales-tax-report.ts`, `sales-tax-report-server.ts`, reports `page.tsx`, `OrderDetailPanel.tsx`.
- **Verified:** SQL run twice in a throwaway database (admin can clear, read, put back; others cannot); Reports on dev with every save blocked, count, Clear, Put back, error line, card at 343px. tsc 0; lint 0 errors (4 old warnings); vitest 290 files, 3,452 tests; build OK. **Not tried:** a real Clear, a real Mark Paid.
- **To reverse:** put these files back; the table can stay, nothing else reads it.

## 2026-12-31 (10) — Buying a label emails the customer the tracking number by itself — pushed 12-31, deployed (owner's word, not checked live by Claude), no SQL, no env vars

- **Owner:** bought a label on NEJ-20261229-BPSYL and "the first email didnt automatically go out"; then "Sends on purchase, with a ticked box to skip and a sent or failed message".
- **Cause:** by design (12-13) buying opened a "Notify Customer" window that waited for a click, and the label PDF opened in a new tab over it. Email History had no Shipped email.
- **Before → now:** window + click → the server sends the same Shipped email right after the label is bought. Box beside Buy label, "Email the tracking number to the customer", ticked (unticked with an EasyPost test key, off when the order has no email). The Bought label always says "✓ Tracking email sent to …" or "The customer has not been emailed the tracking number." with a button that opens the old window; a failure shows in red with "Send it again". A slow email service (10 s) never holds back the label.
- **Unchanged:** the wording, the language, Mark Shipped by hand, the automatic delivery emails.
- **Files:** new `lib/order-update-email-server.ts` (one sender, used by the `email-update` and `label` routes), `OrderLabelPurchase.tsx`, `OrderDetailPanel.tsx`, `order-labels-server.ts` (comment), new `label-tracking-email.test.ts`, two tests repointed.
- **Verified:** order page on dev with every save blocked and made-up answers: sent, failed + Send it again, unticked. tsc 0; lint 0 errors (4 old warnings); vitest 289 files; build OK. **Not tried:** a real purchase or a real email; phone width.
- **To reverse:** put these files back; the window opens after buying again.

## 2026-12-31 (9) — Shipping labels: return address says "NEJ" — pushed 12-31, deployed (owner's word, not checked live by Claude), no SQL, no env vars

- **Owner:** the label from the order page "still prints naples estate jewelry on the return address".
- **Cause:** our own code sent the business name to EasyPost as both the name and the company. Not an EasyPost setting.
- **Before → now:** "Naples Estate Jewelry" → "NEJ" (Claude's pick, a name is required), once, USPS and UPS. Same street, suite and phone. The shop's email is no longer sent with it.
- **Files:** `lib/order-labels-server.ts` (`LABEL_SENDER`, `labelFromAddress`), new `order-label-sender.test.ts`.
- **Verified:** tsc 0; lint 0 errors (4 old warnings); vitest 288 files / 3439; build OK. **Not tried:** real USPS and UPS rates or a label with the new name (this PC has no EasyPost key; check after the push).
- **To reverse:** put the old name back in `labelFromAddress`. Labels already bought keep the old name; void and buy again to change one.

## 2026-12-31 (8) — Trade-in sale: one "Tax only the difference" switch — pushed 12-31, deployed (owner's word, not checked live by Claude), no SQL, no env vars

- **Owner:** "give admin the option to toggle tax charged on only the difference"; "one switch for the whole sale, starting off; the box on each item goes" (mockup 1).
- **Before → now:** a "Trade-in — no sales tax" box on every item → one switch above the tax line, for every item except bullion. Same math: no tax up to the gold's value, 6% on the rest. $1,460 chain, $600 gold: tax $87.60 off, $51.60 on. A line under the switch says what is taxed.
- **Kept:** the same marks are saved, so receipts, emails, the order page, Reports and ✎ Edit order needed no change (Change history now reads "Tax only the difference"). An older sale with only some items marked reopens as saved until the switch is clicked.
- **⚠️ Still open:** the accountant question about gold sent to melt (`TASKS.md` 2026-12-20 (3)).
- **Files:** `TradeInSaleForm.tsx`, `SaleItemsEditor.tsx` (`tradeTaxSwitchFrom`, `withTradeTaxSwitch`), `lib/order-edit.ts` (label), `trade-no-tax.test.ts`.
- **Verified:** dev page with saving blocked: off, on, two items, bullion, gold worth more, Clear, the values sent. tsc 0; lint 0 errors (4 old warnings); vitest 287 files / 3438; build OK. **Not tried:** a real save, a print, reopening a saved trade on the page, phone width.
- **To reverse:** put these files back; saved sales are not affected.

## 2026-12-31 (7) — Buy receipts: a past date — LIVE (checked 12-31, saving blocked), SQL run 12-31, no env vars

- **Owner:** "input a buy receipt and choose a past date.. only for filling in receipts from before this system was in place, so most of the time we'll still want to autofill the current date".
- **Before → now:** the date was always the moment of saving → still so, with a small "Change" beside the date on New receipt that opens a date box (2000 to today; "Undo" goes back). The past date is the receipt's date on the paper, email, Log, Reports and totals, with no time shown. The number is still the next one.
- **How:** `created_at` is set to noon in Naples on that day; exactly noon means "day only" (`isDayOnlyReceipt`). A saved past date, or a draft's date, can be corrected. A receipt saved with the real clock keeps its date for good. Not on a trade-in sale.
- **Follows by itself:** before Dec 5, 2026 no FinderPawn card; more than 14 days old, no automatic thank-you email.
- **🗄️ SQL:** `supabase/buy-receipts-past-date-2026-12.sql` (safe to re-run, before or after the push): lets the database accept a corrected date. Adding a past receipt works without it. `buy-receipts-2026-09.sql` carries the same rule.
- **Files:** `lib/buy-receipts.ts`, `BuyReceiptForm.tsx`, `BuyReceiptDetail.tsx`, `BuyReceiptSheet.tsx`, `buy-receipt-sheet-css.ts`, `buy-receipt-client.ts`, the two `buy-receipts` routes, new `buy-receipt-past-date.test.ts`.
- **Verified:** dev page with saving blocked: change, undo, the day sent, nothing sent for today. SQL in a throwaway database: past dates and drafts can move; real-clock, void and future dates refused. tsc 0; lint 0 errors (4 old warnings); vitest 287 files / 3436; build OK on the second try (the first could not download a Google font). **Not tried:** a real save, a print, correcting a saved date on the page.
- **To reverse:** put these files back; receipts already typed in keep their dates.

## 2026-12-31 (6) — Refinery and dealers: how they paid, one or more payments — LIVE (checked 12-31, saving blocked), SQL run 12-31, no env vars

- **Owner:** "a field to choose how the receipt was paid to me.. cash/check/wire.. if check, check number field too", then "multiple payment methods too... similar to the buy receipts".
- **Before → now:** how they paid was not kept → "Paid by" (Cash, Check, Wire; must be chosen), with an optional check number on a check. "+ Another payment" splits a sale over up to 4 payments, each with its amount; they must add up to the sale. Shown beside the date in the log ("Check #1042 $700.00, Cash $300.00") and in the Refinery and dealers and the sales downloads. Sales saved before this stay as they are until edited.
- **🗄️ SQL, run BEFORE the push:** `supabase/outside-sales-payments-2026-12.sql` (safe to re-run): `payments` on `outside_sales`. Without it the log still opens, but saving says to run it. It replaces `outside-sales-paid-by-2026-12.sql`, which was never pushed; its two columns do no harm if it was run.
- **Files:** `outside-sales.ts`, `business-report-server.ts`, `OutsideSalesLog.tsx`, the `outside-sales`, `download` and `sales-tax` routes, tests.
- **Verified:** dev page with saving blocked: one payment, a split, the adding-up line, the values sent; 390px layout. tsc 0; lint 0 errors (4 old warnings); vitest 286 files / 3423; build OK. SQL run twice in a throwaway database: old sales kept. **Not tried:** a real save.
- **To reverse:** put these files back; the column can stay.

## 2026-12-31 (5) — Refinery and dealers: company dropdown — LIVE (checked by the owner 12-31), no SQL, no env vars

- **Owner:** pick a company already typed once instead of typing it each time; chose A of mockup 1.
- **Before → now:** a text box with browser suggestions → a dropdown, most used company chosen and on top, "+ New company" last (turns into a text box, "Back to the list"). Text box only while the log is empty. A saved name typed again keeps its saved spelling. Editing: New company keeps the name in the box, to fix a typo.
- **Files:** `outside-sales.ts` (`savedCompanies`, `sameCompany`), `OutsideSalesLog.tsx`, `OutsideSales.tsx`, tests.
- **Verified:** dev page with made-up sales (taken out again) and saving blocked: list order, new, back, retyped name, edit, 390px. tsc 0; lint 0 errors (4 old warnings); vitest 286 files / 3416; build OK. Not tried: a real save.
- **To reverse:** put the text box and `<datalist>` back in `OutsideSalesLog.tsx`.

## 2026-12-31 (4) — Taxes due counts refinery and dealer sales as exempt — LIVE (checked 12-31), no new SQL, no env vars

- **Owner:** refinery and bullion sales are tax exempt and the resale certificates are on file; "Add them as exempt".
- **Before → now:** the log was left out of Taxes due → it is in gross and in exempt sales, with its own line "Refineries and dealers, for resale". Tax, allowance and amount to send never change. Also in the year table, the sales and tax-by-month downloads, and the copy kept by Mark as filed. "Changed after you filed" now also watches gross and exempt.
- **Files:** `sales-tax-report.ts` (`salesTaxReport` needs the log as its fourth part), `TaxesDue.tsx`, `OutsideSales.tsx`, `reports/page.tsx`, the `sales-tax`, `download` and `tax-return` routes, tests.
- **Verified:** dev page with $57,459.26 of made-up log sales (taken out again): gross $74,459.60 → $131,918.86, exempt $56,763.00 → $114,222.26, to send $1,035.25 before and after; both downloads the same; phone width OK. tsc 0; lint 0 errors (4 old warnings); vitest 286 files / 3414; build OK.
- **Live check:** six tabs and three downloads load; signed-out visitors get 401 or the sign-in page; to send $1,035.25; gross $74,989.60 on the page and in the download.
- **To reverse:** give `salesTaxReport` an empty list in those places.

## 2026-12-31 (3) — Admin → Reports: Refinery and dealers — LIVE (checked 12-31), SQL run 12-31, no env vars

- **Owner:** a way to add each refinery melt receipt; after mockup 1: "just make it simple.. company.. date, amount". Taxes due stays off.
- **Before → now:** these sales had one typed box on Year-end → a log: company (remembers names), date, amount, and an optional photo or PDF of their sheet. Edit and Delete. Year-end adds the log in by itself; the typed box is now "Other sales not on this site", and blank means none once the log has sales in that year. Download, and a file in the accountant pack.
- **Left out on purpose:** weights, purity, spot price, certificates.
- **🗄️ SQL:** added to `supabase/reports-year-end-2026-12.sql` (safe to re-run): table `outside_sales`, private bucket `sale-sheets`.
- **Files:** new `lib/outside-sales.ts`, `components/admin/reports/{OutsideSales,OutsideSalesLog}.tsx`, `api/admin/reports/outside-sales/route.ts`, `outside-sales.test.ts`; changed `business-report.ts`, `business-report-server.ts`, `year-end.ts`, `YearEnd.tsx`, `YearEndNumbersForm.tsx`, `reports/page.tsx`, `download/route.ts`.
- **Verified:** dev page with made-up rows (taken out again): log, form, Year-end, download; phone width, no side scroll; bad amounts, signed-out requests and wrong file names refused. SQL run twice in a throwaway database: customers refused, table and folder. tsc 0; lint 0 errors (4 old warnings); vitest 286 files / 3413; build OK. **Not tried:** a real save, upload or delete, because the table does not exist until the SQL is run.
- **To reverse:** remove `outside` from `TABS` in `reports/page.tsx`. The table and bucket can stay.

## 2026-12-31 (2) — Admin → Reports: Year-end, Sales, Buying, Stock and profit — LIVE (checked 12-31), SQL run 12-31, no env vars

- **Owner:** "build it all, then I'll push" (mockup 1).
- **Before → now:** Reports showed only Taxes due → five tabs that keep the same period. Year-end is always a whole year. Each tab has Download and Print; Year-end has five files for the accountant.
- **Changed from the mockup:** a box for **sales not on this site**. Buy Receipts hold $321,691.97 of buying against $86,044.62 of recorded sales, because dealer and refiner sales are not in Orders; without the box "Left before other expenses" would be a large false loss. It stays "Not typed yet" until that box and both stock values are filled.
- **🗄️ SQL:** `supabase/reports-year-end-2026-12.sql` (safe to re-run): `stock_lists`, `year_end_numbers`, yearly job `nej-year-end-stock-list`. Reads products, changes none.
- **Files:** new `lib/business-report.ts` (sums), `lib/business-report-server.ts` (reading), `lib/year-end.ts`, `lib/csv.ts`, `components/admin/reports/{Sales,Buying,Stock,CostList,YearEnd,YearEndNumbersForm,TaxesDue,ui}.tsx`, `api/admin/reports/{cost,year-end,download}`, `business-report.test.ts`; changed `sales-tax-report-server.ts`, `reports/page.tsx`, `ReportPeriodPicker.tsx`, the sales download (Where, Paid with).
- **Verified:** live records, view only. Buying = the Buy Receipts Log total ($321,691.97, 132). December sales less the disputed one, plus tax, = the Orders page ($49,948.85). Every list adds up to its total; downloads match the page. 375px: no side scroll on any tab. Signed-out requests refused, bad numbers refused. SQL run twice in a throwaway database: the list stops changing after midnight, customers refused. tsc 0; lint 0 errors (4 old warnings); vitest 285 files / 3399; build OK. **Not tried:** a real save of a cost or of the year-end numbers.
- **To reverse:** remove the tabs from `TABS` in `reports/page.tsx`; in Supabase `select cron.unschedule('nej-year-end-stock-list');`. The two tables can stay.

## 2026-12-31 (1) — Admin → Reports: Taxes due — LIVE (checked 12-31), SQL run 12-31, no env vars

- **Owner:** a Reports tab for year-end taxes and totals, taxes due first; use the tax notes in Google Drive, then go ahead as recommended.
- **Before → now:** no report existed → `/admin/reports` shows the tax to send, the due date, the DR-15 lines, why sales had no tax, what needs a look, and the year by month. Download (CSV) and Print. Menu item after Buy Receipts.
- **From the owner's notes:** returns are quarterly; the first covers October to December 2026.
- **🗄️ SQL:** `supabase/reports-2026-12.sql` (safe to re-run): `sales_tax_returns`, `order_refunds`, one trigger on `orders`. Changes no order.
- **Files:** new `lib/report-periods.ts`, `lib/sales-tax-report.ts`, `lib/sales-tax-report-server.ts`, `components/admin/reports/*`, `admin/reports/page.tsx`, `api/admin/reports/*`, `sales-tax-report.test.ts`, `features/reports.md`; changed `AdminHeader.tsx`, `PeriodButtons.tsx` (its CSS is exported).
- **Also:** the Dec 31 stock list was saved outside this folder, because it is for costs.
- **Verified:** dev page with the live records, view only: tax collected equals a separate sum of the orders and of the download; 375px wide, no side scroll; the filed form seen with a test date, not saved. SQL run twice in a throwaway database: customers refused, refunds still save if the log breaks. tsc 0; lint 0 errors (4 old warnings); vitest 284 files / 3386; build OK.
- **To reverse:** remove the Reports item in `AdminHeader.tsx`; in Supabase `drop trigger orders_log_refund on public.orders;`. The two tables can stay.

## 2026-12-30 (7) — Homepage banner words a little smaller — LIVE, checked by the owner 2026-12-31, no SQL, no env vars

- **Owner:** shrink the banner text a little on the normal site, not for phones set to larger text. Picked **A** from the picture (now, A, B, C).
- **Before → now, letter size:** 390 phone 12.5 → 11.5px (Spanish 11.5 → 10.6), tablet 16 → 14.7px, computer 15 → 14px. Room beside the words at 390: 14.5 → 29px.
- **Unchanged:** phones set to larger text (`phone-larger-text.css` has its own size).
- **File:** `app/larger-text.css`, section 3.
- **Verified:** measured on the dev site at 320, 390, 440, 820, 1279, 1280, 1440, EN and ES: one line, no side scroll; Larger Text at 1.1 and 1.4 uses its own size. tsc 0; lint 0 errors (4 old warnings); vitest 283 files / 3372; build OK.
- **To reverse:** computers back to `0.9375rem`; phones and tablets back to `min(var(--banner-fit, 2.8) * 1vw, 1rem)`.

## 2026-12-30 (6) — Kinder wording in the other customer emails; old business name removed — LIVE, owner looked at the live site 12-31, no real email seen yet, no SQL, no env vars (one Supabase setting changed, live)

- **Owner:** "Yes" to the two now / new pictures, and: the old business name must go everywhere it occurs.
- **Before → now, EN + ES:** offer not accepted, not answered or sold: thanks and an apology first. Withdrawn counter-offer or Buy link: "We are sorry to let you know". Payment review step 3 and order not approved: full sentences, thanks and sorry. Order being prepared, packed, cancelled: warmer lines. Receipt and invoice: new opening line. Tax certificate: thanks first; the refusal's heading is "About your tax-exempt certificate".
- **Every order email:** first name only (titles, initials, couples and company names stay whole), "If you have any questions, please call or text us at (239) 404-8505.", "Warm regards, Naples Estate Jewelry". Was: full name, "Call or text us ... with any questions", "Thank you, NaplesEstateJewelry.com".
- **Supabase (live at once):** the sign-up confirmation email's subject was "DARKMATTER Portal: Confirm your email address". Then both account emails got the approved warmer wording (owner "Yes"): sign-up "Welcome to Naples Estate Jewelry. Please confirm your email", password "Reset your Naples Estate Jewelry password", each with a gold button, the phone number and "Warm regards". English only: Supabase keeps one version. The sender name was already right; the other four templates are never sent by the site and were left.
- **Old name in this folder:** none in the app. Prose in the docs reworded. It stays in the GitHub account address (a working address) and in this entry.
- **Files:** `offer-emails`, `payment-review-emails`, `order-email-branding` (`orderQuestionsLine`, `orderSignOff`), `order-fulfillment-email`, `order-invoice-email`, `tax-exempt-server`, `inquiry-confirmation` (company names), `OrderDetailPanel` (sign-off on two lines); `graceful-emails.test.ts` new, five tests updated.
- **Verified:** tsc 0; lint 0 errors (4 old warnings); vitest 283 files / 3372; build ✅; three emails rendered and looked at. No real email was sent.
- **To reverse:** put the old sentences back in those files and tests; the account emails are in Supabase → Authentication → Emails. Before: sign-up "Follow the link below to confirm this email address and finish signing up." + link "Confirm email address"; password, subject "Reset your password", "We received a request to reset your password. Follow the link below to choose a new one." + link "Reset password" + "If you didn't request this, you can safely ignore this email." ⛔ Keep `{{ .ConfirmationURL }}` as the link in both.

## 2026-12-30 (5) — Kinder automatic reply to the inquiry forms — LIVE, owner looked at the live site 12-31, no real email seen yet, no SQL, no env vars

- **Owner:** the reply to a free evaluation request read a little off. Approved the mockup.
- **Before:** one sentence for everything: "Thank you for your interest in **Free Evaluation Request**. We will be in touch with you shortly." Subject "We received your inquiry about: Free Evaluation Request". Full name in the greeting. Replies went to noreply@ (an alias of info@).
- **Now:** free evaluation, sell by mail and shop item questions each have their own words, EN and ES. Free evaluation also invites the customer to the showroom, with the address (map link) and the hours from Store Hours. First name only; "Dr. Woods", "J. Woods" and "Ann and Bob Woods" stay whole. Replies go to info@.
- **Files:** `lib/inquiry-confirmation.ts`, `lib/business-location.ts` (`hoursSentence`), `api/inquire/route.ts`, `spanish-subscribers.test.ts`.
- **Verified:** tsc 0; lint 0 errors (4 old warnings); vitest 282 files / 3367; build ✅. No real email was sent.
- **To reverse:** put back the old `inquiryConfirmationEmail` (one sentence with the form title), and take out `replyTo` and `getStoreHours()` in the route.

## 2026-12-30 (4) — Zelle goes to (239) 404-8505 — LIVE, number checked on the live site by the owner 2026-12-30, no SQL, no env vars

- **Owner:** Zelle should go to 239 404 8505.
- **Before:** (239) 304-6229, the owner's own number, used since 2026-10-21. **Now:** (239) 404-8505.
- **Where:** Remote sale form, Send payment link window, invoice emails and the payment page. Emails already sent keep the old number; open pay links show the new one after the push.
- **Files:** `lib/remote-sale.ts` (`ZELLE_PAY_TO`), two tests.
- **Verified:** tsc 0; lint 0 on the changed files; vitest 282 files / 3362; build ✅.
- **To reverse:** put the old number back in `ZELLE_PAY_TO` and the two tests.

## 2026-12-30 (3) — "Send payment link" on a website order whose payment failed — LIVE, checked 2026-12-30 (box only, no link sent yet), no SQL, no env vars

- **Owner:** a customer's Apple Pay was declined and she asked for a direct payment link. Approved payment-link mockup 1: box, send window, email and text buttons, and the Orders list button.
- **Before:** the only way was to build a new Remote sale by hand (a second order). A declined payment read "Unpaid" in the Orders list, with no reason anywhere on the site.
- **Now, order page:** a box says what happened, read live from PayPal ("Apple Pay, American Express ending ..., declined Dec 29 at 11:44 AM"), or "Payment was not finished". **Send payment link** opens a window filled in from the order. After sending, the box has Copy link, Text the link, Resend email, Change deadline, Record payment, Turn off link.
- **Now, Orders list:** red "Payment failed" tag (was "Failed", or "Unpaid" for a decline) and the same button in the open row.
- **How it works:** the Remote sale pay link (`remote_sale_invoices`, `/pay/<token>`) put on the SAME order. Its token starts with `web-`, so Edit order, the Instant Sale list and Cancel invoice never mistake the order for a Remote sale. A payment still waits for Approve. The item is not held.
- **Text the link** sends nothing itself: Messages opens on a phone, a computer copies the text.
- **Guards:** no link for a paid, held or deleted order, a sold item, or an order under 15 minutes old with no decline. Turn off link never cancels the order, and sending again makes a new link. The link always opens a new PayPal order, because the declined one would come back. An old checkout tab closing no longer cancels an order with a live link. The pay page now counts more than one of an item.
- **Files:** `lib/order-payment-link.ts`, `lib/order-payment-link-server.ts`, `api/admin/payment-links/route.ts`, `components/admin/OrderPaymentLink.tsx` (new); `OrderDetailPanel`, `OrdersPanel`, `order-line`, `remote-sale-server`, `order-edit(-server)`, `sale-edit(-server)`, `api/admin/remote-sales/[id]`, `api/pay/[token]/create-order`, `pay/[token]/page`, `api/paypal/cancel-order`; tests.
- **Verified:** tsc 0; lint 0 errors (4 old warnings); vitest 282 files / 3362; build ✅. Dev site, signed in, with every save and send blocked: box, window, sent box, turn off, list button; phone layout at 390px. The live order was not changed and nobody was emailed or texted.
- **⚠️ Not checked:** a real link saved, emailed and paid; Messages opening on the iPhone.
- **To reverse:** remove `<OrderPaymentLink>` from `OrderDetailPanel` and `<PaymentLinkButton>` from `OrdersPanel`. Leave the `web-` handling while any such link exists.

## 2026-12-30 (2) — Orders and forms save the visitor's real internet address — LIVE, checked 2026-12-30, no SQL, no env vars

- **Found:** unpaid order NEJ-20261229-BPSYL showed an Amazon address; Supabase's sign-in log showed the customer on Comcast. `rate_limits` had the same Amazon address for a contact message and that checkout.
- **Cause:** the edge step in front of `/api` forwards each request, so the app saw Netlify's server in `x-nf-client-connection-ip`.
- **Before:** every visitor looked like one of a few Amazon addresses: order details wrong, "too many tries" limits shared by everybody, and the payment review's "same address" counts could link strangers.
- **Now:** the edge step passes on the real address (`context.ip`) as `x-nej-client-ip`, always overwriting anything a visitor sends; `getClientIp` reads it first, then the old headers. City and region were already right.
- **Files:** `netlify/edge-functions/api-rate-limit.ts`, `src/lib/rate-limit.ts`, two tests.
- **Verified:** tsc 0; lint 0 errors (4 old warnings); vitest 281 files / 3342, then the two changed test files again after the last edit; build ✅.
- **Live check 2026-12-30:** one test request was saved in `rate_limits` under the shop computer's own address, not Netlify's. Orders saved before it keep the server address.
- **Also found, that order:** two payment tries (11:41 and 11:44 AM). PayPal denied the 11:44 Apple Pay / Amex one with `PPSE` = AMEX_DENIED. Nothing charged. PayPal reports Apple Pay on for the site, Amex included.
- **To reverse:** in the edge file return `context.next()` and drop the header lines; in `getClientIp` drop `x-nej-client-ip`; put the tests back.

## 2026-12-30 (1) — Phone and tablet menu: headline font, soft gold button — LIVE, checked 2026-12-30 (styles, not a real iPhone), no SQL

- **Owner:** asked for different sizes and styles for the menu button and its list; picked list 5, button C and icon G from menu mockup 2.
- **Before:** list rows Hanken Grotesk bold (700) capitals 19px, links inside Sell / About 17px regular; MENU button (430 to 1279px) bold capitals 16px, 0.06em spacing, clear with a gold outline; three-line icon (under 430px) 20px, 17px under 350px.
- **Now:** list rows headline font (Libre Caslon) 22px, normal letters; links inside 16.5px, weight 500; "Menu" / "Close" 16px, weight 600, normal letters, soft gold fill (still solid gold while open); three-line icon 24px, 20px under 350px. Saved Items count 15px.
- **Larger Text:** rows start at 22px (were 19px, which would now be smaller than normal). The Call row shrinks to fit, never under 22px: "Llamar (239) 404-8505" was cut off on narrow phones. Icon drawn at 24px.
- **Files:** `SiteHeader.tsx` (font, weight, button, icon), `larger-text.css` (sizes), `phone-larger-text.css`, two tests.
- **Verified:** dev site, headless, EN + ES, open and closed, 13 widths 320 to 1279px: nothing cut off or wrapped, name whole, last row reachable. Larger Text 1.12x, 1.4x, 1.8x: nothing cut off; two long Spanish links use two lines at the biggest sizes on narrow phones. tsc 0; lint 0 errors; vitest 281 files / 3338; build ✅.
- **⚠️ Not checked:** a real iPhone.
- **To reverse:** in `larger-text.css` put back `.mobile-nav-link` 1.1875rem + 0.03em, `.mobile-sub-link` 1.0625rem, `.menu-toggle` 0.06em; in `SiteHeader.tsx` `.mobile-nav-link` back to `var(--font-label)`, 700, capitals, and `.menu-toggle` back to no fill, 700, capitals; icon default 20px; put the tests back. In `phone-larger-text.css` the rows go back to `19px + (ts - 1) * 7px`.

## 2026-12-29 (3) — Card and magnet page tiles: normal letters — LIVE (owner pushed and deployed), live site not checked, no SQL

- **Owner:** saw the tiles on both pages, now and in normal letters, and said to change them on /card, /kittcard and /magnet.
- **Before:** capitals. **Now:** normal letters. Size, weight (600), boxes and icons unchanged; the light "email or text deals" hint stays light (500).
- **Files:** `app/larger-text.css` (landing pages, `.lift-tile`), `larger-text.test.ts`.
- **Verified:** dev site, headless, the three pages in EN + ES at 320, 360, 390, 430, 820 and 1440px and Larger Text 1.5x and 1.8x: nothing cut off, at least 6px each side. tsc 0; lint 0 errors; vitest 281 files / 3336.
- **⚠️ Build:** the first run failed and its log was not kept, so the cause is unknown; run again with no change, it passed. If a Netlify build fails, read its log before retrying.
- **⚠️ Not checked:** a real iPhone.
- **To reverse:** remove `text-transform: none` from that `.lift-tile` rule and the test line.

## 2026-12-29 (2) — Shop Category buttons: normal letters — LIVE (owner pushed and deployed), live site not checked, no SQL

- **Owner:** soften the "Jewelry & Watches" / "Everything Else" lettering too; picked A from four.
- **Before:** bold (800) capitals, 12.5px, 0.01em spacing. **Now:** normal letters, weight 600, 14px, no added spacing.
- **Files:** `app/larger-text.css` (`.modern-sidebar-gender-button`), `larger-text.test.ts`.
- **Verified:** dev site, headless, EN + ES at 320, 360, 390, 430, 820, 1024, 1280 and 1440px, and Larger Text 1.25x to 1.8x: one line, at least 5px each side, nothing off the screen. Larger Text sizes grow by the same share as the normal size. tsc 0; lint 0 errors; vitest 281 files / 3336; build ✅.
- **⚠️ Not checked:** a real iPhone.
- **To reverse:** in that rule put back `font-size: 0.78125rem; letter-spacing: 0.01em;` and remove `font-weight` and `text-transform`; put the test back.

## 2026-12-29 (1) — Button lettering: normal letters, medium weight — LIVE (owner pushed and deployed), live site not checked, no SQL

- **Owner:** disliked the large button text, mostly on phones at the normal text setting. Picked P3 (phones) and C3 (computers) from seven options each. Larger Text sizes stay.
- **Before:** bold (700-800) capitals. Phones and tablets: buttons 16.5px, homepage up to 20px, shop card Add 16px, Clear filters 17px, bottom call bar 16px (Directions 14px), landing pages up to 19px. Computers: 15px, homepage 18px, Call Now 16px, shop card 15px.
- **Now:** normal letters, weight 600, no added spacing. Phones and tablets: 16px (15px under 375px), homepage up to 18px, shop card 15px, call bar up to 15.5px, landing pages up to 18px. Computers: 15px, homepage 17px, Call Now 15px, shop card 14.5px. Shop LIST view button: 14.5px (was 10px, missed on 2026-12-27).
- **Wording:** 161 labels typed in capitals now read normally ("Free Appraisal", "Llamar (239) 404-8505"), 23 page files.
- **Files:** `app/larger-text.css` section 2 and the phone blocks, `HomeHeroOverlay.tsx` (short-screen size; `--hero-cta-track` removed), `--label-em` on free-evaluation, services and `CookiePreferencesClient.tsx`, the 23 pages, two tests.
- **Verified:** dev site, headless, 29 addresses in all, EN + ES, 320 to 1440px (3 to 6 widths each): no cut-off or tight label; two-line labels only at 320px. Larger Text: 391 buttons compared before and after, only the shop list button differed; it now keeps its old size with a 14.5px floor (measured: 14.5 at 1.1x, 17.9 at 1.8x). Homepage buttons on short screens (320x520 to 1366x600): room on both sides, EN + ES. tsc 0; lint 0 errors; vitest 281 files / 3336; build ✅.
- **⚠️ Not checked:** a real iPhone; cart window, checkout and account buttons by eye. The tiles on /card, /magnet and /kittcard were changed in (3).
- **To reverse:** in `larger-text.css` delete the "Button lettering" rule and put back the sizes above. Labels can stay: the old style prints capitals itself.

## 2026-12-28 (5) — Item page title 28px on computers — LIVE, checked 2026-12-29, no SQL

- **Live check 2026-12-29:** brooch page in the owner's Chrome at 1551px wide: 28px, balanced, two lines, no sideways scroll. The bumble bee ring page serves the new title classes in English and Spanish.
- **Owner:** shrink the item title on desktop product pages; picked C (28px, even lines) from four sizes.
- **Before:** 36px from 768px up. **Now:** 28px with `text-wrap: balance`, so a title does not end on one word. Phones (under 768px) keep 20px. Tablets change with computers. The price stays 30px.
- **Files:** `shop/[id]/product-page.tsx`, `lib/photo-opening.ts` (its copy of the title, drawn while a card photo opens), new `item-title-size.test.ts` (keeps the two equal).
- **Verified:** finished build, two items, EN + ES, at 1920, 1440, 1280, 1024, 820, 767 and 390: 28 of 28 (size, no lone last word from 768px up, no sideways scroll). vitest 281 files / 3335; tsc 0; lint 0 errors; build ✅ 644.
- **⚠️ Not checked:** the photo-opening animation by eye; a real tablet.
- **To reverse:** put `md:text-4xl` back in both files, without `md:text-balance`, and delete the test.

## 2026-12-28 (4) — Share box on item pages for computers — LIVE, checked 2026-12-29, no SQL

- **Live check 2026-12-29:** on the brooch page Share opens the box with photo, link, Copy link, Email, Facebook, Pinterest, WhatsApp and the QR code; all logos load. Nothing was sent or posted. Not checked: scanning the code, Facebook signed in, a real iPhone.
- **Owner:** wants real share options like other shops. Said "Build it" to share mockup 1, with official Pinterest and WhatsApp logos.
- **Before:** Share on a computer only copied the link. Phones opened their own share menu.
- **Now:** on a computer Share opens a box: photo, name, Copy link, Email, Facebook, Pinterest, WhatsApp, and a QR code that opens the piece on a phone. English and Spanish. Phones and tablets are unchanged. If the box cannot be downloaded, the link is copied as before.
- **No Instagram button:** no web link for posting to it is known; the QR line points to the phone's own menu.
- **No outside script:** plain links only. The box is downloaded when Share is pointed at or clicked.
- **Logos:** Pinterest red badge PNG (pinterest-assets.com) and WhatsApp green digital glyph PNG (Meta brand page, guidelines box ticked with the owner's yes), trimmed and scaled to 128px WebP, not redrawn.
- **Files:** new `lib/share-links.ts` + test, `components/shop/ShareBox.tsx`, `social/pinterest.webp`, `social/whatsapp.webp`; changed `ShareLink.tsx`, `shop/[id]/product-page.tsx` (passes the photo), `globals.css` (`.share-box-*`).
- **Verified:** finished build in a temporary copy, one item, 34 of 34 checks: EN 820 and 1280, ES 1280 and 1920; links, copy, clipboard, ×, outside click, Esc, focus back; phone width with a stand-in share menu. Pinterest and WhatsApp opened with the right piece. vitest 280 files / 3334; tsc 0; lint 0 errors (4 old warnings); build ✅ 644.
- **⚠️ Not checked:** a real iPhone; the QR code with a phone; Facebook past its sign-in page; a finished post on any network; an email sent; a dark item page.
- **To reverse:** restore the three changed files and delete the new ones.

## 2026-12-28 (3) — Shop cards on phones: "Available" chip and a small title; Short title box — ✅ LIVE 2026-12-28 (checked), SQL run

- **Owner:** remove the round cart button on the left of the phone cards, and add a short, quiet title. Picked "A + 1" of shop cards mockup 1, plus a Short title box.
- **Before:** phones showed a round cart button in the corner and hid the Available chip; no card showed a title except on hover on a computer.
- **Now:** phones show the same gold chip as desktop ("Available", "5 in stock"). The green Add button stays. Phones and tablets (iPad sideways too) show a one-line title above the price; it opens the item. Cards are 19px taller. Computers keep the hover title and look the same.
- **Short title box:** Admin → Edit item → Listing details, English and Spanish, 28 letters at most, filled in automatically. Only a hand-typed one is saved; emptying the box goes back to automatic.
- **🗄️ SQL, run BEFORE the push:** `supabase/product-short-title-2026-12.sql` (safe to re-run; adds two empty columns). Before it runs the cards still show automatic titles and items still save; only a hand-typed short title is refused, with a message.
- **Files:** new `lib/short-title.ts` + test, `ProductCard.tsx`, `AdminShell.tsx`, `shop-page-renderer.tsx`, `types/product.ts`, `larger-text.css`, `phone-larger-text.css`.
- **Verified:** on dev, all 57 pieces for sale in EN and ES at 360 and EN at 390, first page at ES 375, 820, 1180 and 1280: no title cut off, no chip touching the heart, no sideways scroll. Editor box typed in, emptied and closed without saving. vitest 279 files / 3329; tsc 0; lint 0 errors; build ✅ 644.
- **Checked live (view only):** all 57 cards at 390 EN and 360 ES, first page at 820 and 1280: chip, title, no round button, nothing cut off; both columns readable; both boxes filled in on Edit item. Orders: December $48,411.85, 28 paid, 1 not counted.
- **⚠️ Not checked:** saving a hand-typed short title; a real iPhone.
- **To reverse:** restore the files. The two columns can stay.

## 2026-12-28 (2) — A sale lost to a PayPal dispute reads "Disputed & refunded" and leaves Total sales — ✅ LIVE 2026-12-28 (checked), no SQL

- **Owner:** the lost order still counted; "leaving it untouched reading as paid is not correct".
- **Before:** NEJ-20261211-F24TE read "Paid" and its $8,299.00 was in Total sales (PayPal sent no refund message).
- **Now:** red "Disputed & refunded" tag on the row, "Disputed & Refunded" as Payment on the row's card and the order page, with "PayPal gave the money back to the customer. Not counted in Total sales." The total's line says "1 disputed & refunded not counted". The Payment filter has it too, and "Paid" no longer finds it. If PayPal takes back only part, that part comes off like a partial refund.
- **⛔ The order is not written to:** it is worked out from the dispute each time, so it corrects itself if PayPal reverses the decision. An undecided or won dispute still counts as a sale.
- **Files:** `lib/orders-list-total.ts` (`shownPayment`), `paypal-disputes.ts` (`returnedByDisputes`), `order-line.ts`, `types/sales.ts`, `admin/orders/page.tsx`, `OrdersPanel.tsx`, `OrderDetailPanel.tsx`, two tests.
- **Verified:** on dev in Chrome (view only): row, card, order page; December = $48,411.85, 28 paid orders, 1 not counted. vitest 278 files / 3314; tsc 0; lint 0 errors; build ✅ 644.
- **⚠️ Not changed:** the printed receipt, the account order totals on Users, and the item editor's Profit line for the bracelet still treat it as sold. Phone not looked at.
- **To reverse:** restore the files.

## 2026-12-28 (1) — PayPal dispute: say when PayPal has decided — ✅ LIVE 2026-12-28 (checked), SQL run

- **Owner:** PayPal closed the dispute on NEJ-20261211-F24TE for the customer, but the order still said reviewing. Yes to box wording, alerts and locks, order untouched.
- **Cause:** PayPal's message arrived (2026-12-27, 11:04 PM) and was saved, but its `status` was, and still is, `UNDER_REVIEW`. The decision was only in `adjudications` (`RECOVER_FROM_SELLER`, reason `INELIGIBLE_SELLER_PROTECTION_POLICY`) and `fund_movements`, which the site did not read. No alert, because the closing one waits for `RESOLVED`. "Money is still on hold" was wrong too: the hold had been released.
- **PayPal's record:** hold released $8,058.87; taken for the customer $8,299.00; chargeback fee $20.00; a settlement fee of $240.13 is in `money_movements` only. Checked in the PayPal account 2026-12-28: it is the original sale fee, kept, not charged again; fees lost $260.13. Seller protection "Not eligible" because "Direct Payment and Virtual Terminal transactions are not covered" (a card typed on the site).
- **Now:** red box "PayPal decided for the customer", "PayPal took back $8,299.00. Don't refund it again."; one text + email at the decision, another when the case closes. Refunds stay locked; Cancel, Delete and Restore stay locked until PayPal closes the case. The hold line counts released money.
- **🗄️ SQL (run by the owner 2026-12-28, before the push, which was fine):** `supabase/paypal-dispute-decided-2026-12.sql` (safe to re-run). Corrects the saved case from the message already received. Touches `paypal_disputes` only; no order, no text or email.
- **Files:** `lib/paypal-disputes.ts`, `paypal-disputes-server.ts`, `paypal-disputes.test.ts`, the SQL.
- **Verified:** the new code read PayPal's four real messages: only the last one is a decision, and the box, history and locks come out as above. vitest 278 files / 3311; tsc 0; lint 0 errors; build ✅ 644.
- **Checked live 2026-12-28 (view only, computer):** the order shows the red box, $8,299.00, the decision in the history, no hold line; Refund, Partial Refund, Cancel, Delete and Restore are off. Saved record correct.
- **⚠️ Not checked:** the box on a phone; no real decision alert has gone out.
- **To reverse:** restore the three files. A saved `DECIDED_FOR_CUSTOMER` is harmless to the old code.

## 2026-12-27 (23) — Item page button row with more than one in stock (version C) — ✅ LIVE 2026-12-27, checked on production

- **Owner:** picked C of three mockups: quantity beside a wide Add to Cart; Save, Inquire and Call below.
- **Before:** on a computer the quantity wrapped above Add to Cart and stretched Save, Inquire and Call to 73px tall (normal 39px).
- **Now:** `.product-cta-grid-quantity`, set when stock is over 1 and the piece is not Check Availability. It follows the stock, so the row keeps its shape once the item is in the cart. One-of-a-kind items keep their single row; phones already looked like this.
- **Files:** `shop/[id]/product-page.tsx`, `globals.css`, `quantity-signs.test.ts`.
- **Verified:** finished build, Safari's engine: 320, 390, 768, 1024, 1280, 1920, in cart, Spanish at 1280, Larger Text at 390 and 820: no clipped label, no sideways scroll; a single-stock item unchanged. vitest 278 files / 3306; tsc 0; lint 0 errors; build ✅ 644.
- **To reverse:** remove the class from the page and its CSS block.

## 2026-12-27 (22) — Quantity + and − show again on item pages — ✅ LIVE 2026-12-27, checked on production

- **Owner:** the plus and minus on either side of the quantity were empty boxes.
- **Cause:** `.product-cta-grid :is(button, a)` padding (about 15px a side) also reached the small quantity buttons, and `svg { max-width: 100% }` then shrank the icon to 0px on a computer, 3px on a phone.
- **Now:** no side padding on `.checkout-quantity-button` there, and `.app-icon` has `max-width: none`, so no site icon can be squeezed by its button. `globals.css`, new `quantity-signs.test.ts`.
- **Verified:** finished build. 15 public pages plus cart and checkout at 1280 and 390: no squeezed icon, none outside its button, no sideways scroll. Safari's engine at 1280, 390 and 390 with Larger Text: both signs show, + and − change the number. vitest 278 files / 3305; tsc 0; lint 0 errors; build ✅ 644.
- **⚠️ Not checked:** admin pages on screen. Their + signs are typed text or the same icon, which the shared rule covers.
- **To reverse:** remove both rules.

## 2026-12-27 (21) — Computer call box shows phone hours — ✅ LIVE 2026-12-27, checked on production

- **Owner:** "Phone hours only", after seeing it with phone hours and with both.
- **Before:** the call box showed the showroom hours, "Mon–Sat, 10 AM to 4 PM", so an evening or Sunday visitor could think nobody answers.
- **Now:** "Calls answered 9 AM – 6 PM, every day" / "Llamadas 9 a.m. – 6 p.m., todos los días", from `phoneHoursLabel` (same source as the footer). Text and email boxes unchanged.
- **Files:** `[locale]/layout.tsx`, `lib/contact-box.ts` (unused `contactHoursText` removed), `contact-box.test.ts`.
- **Verified:** finished build in Chrome, EN + ES; vitest 277 files / 3303; tsc 0; lint 0 errors; build ✅ 644.
- **To reverse:** restore the three files.

## 2026-12-27 — Live check of (10) to (20)

- Pushed by the owner. Checked on production, read-only: offer card and testing card (EN + ES), chart links, city titles, Spanish footer, shop button, home-visit button, call box on a computer (opens, Esc closes), map starts 1,936px early, no shadow on the right edge, sign-up keeps `next=/checkout`, no page errors on /estate-jewelry and the homepage at rest.
- **⚠️ Not checked live:** (10) and (11), which are admin pages; the signed-in Orders page; a real sign-up from checkout.

## 2026-12-27 (20) — Estate jewelry page: new "An Offer You Can Understand" card (version E) — ✅ LIVE 2026-12-27

- **Owner:** did not like the block with the checkmark; from mockups A to D chose C's four pictures with B's gold band (E).
- **Before:** gray box inside a gray box, checkmark off to the left, one paragraph: "We explain how the metal, maker, gemstones, and condition of your pieces contribute to an offer based on the current market. The evaluation is free, with no obligation to sell."
- **Now:** white card: heading, "We explain how each one affects your offer, based on the current market.", four of the site's own pictures (Metal, Maker, Gemstones, Condition), gold band "Free evaluation / No obligation to sell". Spanish: Metal, Fabricante, Gemas, Estado; "Evaluación gratuita / Sin obligación de vender".
- **File:** `next-app/src/app/[locale]/estate-jewelry/page.tsx`.
- **Verified:** Safari's engine at 320 to 1440, EN + ES: no sideways overflow, heading on two lines at most from 390 up; vitest 277 files / 3303; tsc 0; lint 0 errors; build ✅ 644 (first try failed on the known Google Fonts download flake, second passed).
- **To reverse:** restore the previous copy of that file.

## 2026-12-27 (19) — City names stay together, shorter Spanish footer labels — ✅ LIVE 2026-12-27

- **Owner, on the four spots left by (18):** leave both /bullion links as they are; do the other two.
- **City pages (`sell/[city]/page.tsx`):** card titles may take two lines, but the city name never splits (no-break space, added when shown). Wording unchanged.
- **Spanish footer (`SiteFooter.tsx`), before → now:** "Programa de Intercambio" → "Intercambio"; "Tasación de Herencias Gratis" → "Tasar una Herencia"; "Precios de Metales en Vivo" → "Precios en Vivo"; "Consultar mi pedido" → "Ver mi pedido".
- **Verified:** finished build in Safari's engine, six city pages + About, EN + ES, 375 to 1440: no split city name, no wrapped footer link, nothing off the side. vitest 277 files / 3303; tsc 0; lint 0 errors; build ✅ 644.
- **To reverse:** put the four old labels back; in the city page show `item.titleEs` / `item.titleEn` directly.

## 2026-12-27 (18) — Sweep: links that wrap onto two lines — ✅ LIVE 2026-12-27

- **Owner:** sweep the whole site for links that wrap; fix the easy ones, show the rest for approval.
- **Cause found:** `larger-text.css` set `text-wrap: balance` on `.uppercase` and `.font-semibold`, which also cancels `whitespace-nowrap`. Now `text-wrap-style: balance`.
- **Fixed (one line at 375 to 1440, EN + ES unless noted):** /estate-jewelry "Request an Appraisal" (tablet); /sellbymail "Read on Google →"; /bullion coin link (EN); /free-evaluation home-visit button; /services estate button (ES); /cookie-preferences "turn off" button (ES); shop sidebar "Jewelry & Watches". New class `one-line-button` (`larger-text.css`), parent carries `one-line-link-box`.
- **Shown to the owner, answered in (19):** /bullion chart link EN + ES and coin link ES; city page card titles; Spanish footer (Precios de Metales en Vivo, Consultar mi pedido, Programa de Intercambio, Tasación de Herencias Gratis).
- **Left alone on purpose:** links inside a sentence. Not swept: admin, pages that need a private link (pay, offer), the signed-in account, /magnet, /card, /kittcard (they count visits).
- **Verified:** 98 page visits in Safari's engine at 6 widths, before and after; vitest 277 files / 3303; tsc 0; lint 0 errors; build ✅ 644.
- **To reverse:** put back `text-wrap: balance` in `larger-text.css`, and remove the `one-line-button` / `one-line-link` classes from the pages above.

## 2026-12-27 (17) — Gold page testing card: dark band across the bottom (version B) — ✅ LIVE 2026-12-27

- **Owner:** did not like the off-center dark "Live-Market Pricing" box; picked B from four mockups (A centered box, B band, C white card, D side by side).
- **Before:** dark box hung off the card's bottom left corner from 768px up and was hidden on phones. Spanish caption "Pruebas de laboratorio en el sitio" said lab tests are done on-site.
- **Now:** one card, picture and caption above, dark band across the full bottom, on phones too. Spanish caption "Pruebas en el sitio y de laboratorio". Replaces the card layout of (16); the link part of (16) is unchanged.
- **File:** `next-app/src/app/[locale]/gold-services/page.tsx`.
- **Verified:** Safari's engine at 320, 390, 768, 1024, 1440, EN + ES: no sideways overflow; vitest 277 files / 3303; tsc 0; lint 0 errors; build ✅ 644.
- **To reverse:** restore the previous copy of that file.

## 2026-12-27 (16) — Gold page: chart link on one line, smaller testing card — ✅ LIVE 2026-12-27

- **Owner (two iPhone screenshots):** the arrow of "Full-size charts…" dropped to a second line; the "On-site & lab testing" card is too big on the phone, look at the computer too.
- **Before:** link on 2 lines at phone sizes and at 1024, on /gold-services and /silver-services. Card fixed at 4:5: 358×448 at 390, 656×820 at 1440, mostly blank; at 768 the dark "Live-Market Pricing" box covered its caption.
- **Now:** the link stays on one line and shrinks to fit its column (`.one-line-link-box`, `globals.css`); may wrap with the phone's Larger Text on, arrow kept with the last word. Spanish wording shortened to "Gráficos completos: oro, plata, platino y paladio". The card is as tall as its contents: 254px at 390, about 466px at 1440; the caption is clear of the dark box.
- **Verified:** Safari's engine at 320–1440, EN + ES, both pages: one line, no sideways overflow. The last 16px of bottom room (`md:pb-32`) was added after those pictures. vitest 277 files / 3303; tsc 0; lint 0 errors; build ✅ 644.
- **To reverse:** in `gold-services/page.tsx` put back `aspect-[4/5]` and `gap-16` and remove the `py-8 md:pt-14 md:pb-32` and `purity-card-mark` classes; drop the `one-line-link` classes in both pages and the two rules in `globals.css`.

## 2026-12-27 (15) — 📦 My Account → Orders: tracking, plain status, guest orders, back to checkout — ✅ LIVE 2026-12-27

- **Owner:** "does their order show up in their account dashboard… shipping status, etc?" then yes to orders mockup 1.
- **Before:** only orders placed while signed in; no tracking; a shipped order said "Completed"; unfinished payments and deleted orders were listed; Create Account at checkout ended on the account page. On 2026-12-27 none of the 49 current orders was tied to an account.
- **Now:** list with photo, plain status, total and Track package; the opened order starts with the shipping steps, latest scan place, carrier and number. EN + ES. Guest and in-store orders under the same CONFIRMED email show too. Unfinished payments and deleted orders are hidden. A failed read says so instead of "No orders yet".
- **Checkout:** Create Account carries `?next=/checkout`; the email link returns there; the "Check your email" screen says the cart is saved and offers guest checkout.
- **Files:** new `lib/account-orders.ts` (rules), `lib/account-orders-server.ts` (reads), `components/account/AccountOrders.tsx`, `BackToCheckoutNote.tsx`, `account-orders.test.ts`; changed `account/page.tsx`, `AccountDashboard.tsx`, sign-in, sign-up, `CheckoutGate.tsx`, `CheckoutClient.tsx`, `open-piece.test.ts`.
- **Verified:** vitest 277 files / 3303 tests; tsc 0; lint 0 errors (4 old warnings); build ✅ 644 pages. Real page with made-up orders in Safari's engine at 1280 and 390, EN + ES. Live orders read with every customer email (27): no wrong match, nothing written. Supabase requires email confirmation (read from its public settings).
- **⚠️ Not checked:** a real sign-up from checkout through the email link (the bot check stops automated tests); a signed-in customer on the live site.
- **To reverse:** restore the previous copies of the files above; no data to undo.

## 2026-12-27 (14) — Gray shadow down the right edge removed — ✅ LIVE 2026-12-27

- **Before:** the closed cart and wishlist panels wait just off the right side of the screen and still cast their shadow onto every page.
- **Now:** each panel has its shadow only while open (it fades with the slide). `CartDrawer.tsx`, `WishlistDrawer.tsx`, new `drawer-shadow.test.ts`.
- **Verified:** Safari's engine at 440 and 1280: right edge one even colour with both closed; the open cart keeps its shadow. vitest 276 files / 3291 tests; tsc 0; lint 0 errors (4 old warnings); build ✅ 644 pages.
- **To reverse:** put `shadow-2xl` back as a fixed class on both panels.

## 2026-12-27 (13) — 🗺️ Map loads before you reach it; tax-exempt link on one line — ✅ LIVE 2026-12-27

- **Owner (iPhone):** the map "takes a minute to load in"; keep "Get your Florida tax-exempt certificate verified" on one line.
- **Before:** the map used the browser's own lazy loading. Measured in Safari's engine: it began about 700px before the map. The link broke over two lines at 440px.
- **Now:** the map begins loading about 2,000px below the screen, only once the page itself has loaded (`LOAD_AHEAD` in `ShowroomMap.tsx`; homepage and Visit Us panel). Without script, the old lazy loading still applies. The link moves down whole and shrinks a little below about 375px (`.one-line-link` in `globals.css`); with the phone's Larger Text on it may still wrap.
- **Verified:** Safari's engine on this PC: load began 2,736px down the page view against 736px before; not at page open on the homepage. Link = one line at 320, 360, 375, 390, 440, 768 and 1280 (EN), 320 and 440 (ES), no sideways scroll. vitest 275 files / 3289 tests; tsc 0; lint 0 errors (4 old warnings); build ✅ 644 pages.
- **⚠️ Not checked:** a real iPhone on 5G.
- **To reverse:** put `loading="lazy"` back in `ShowroomMap.tsx`; remove `one-line-link` from the homepage link.

## 2026-12-27 (12) — 📞 Computers: call, text and email links open a box, not an app + three small fixes — ✅ LIVE 2026-12-27

- **Owner:** Call Now on a computer tried to open an app; then "Build it all" (contact box mockup 1).
- **Before:** every `tel:`, `sms:` and `mailto:` link tried to open an app on a computer. The six "What We Appraise" pictures on /free-evaluation dialed the phone. Tax-exempt forms showed "Take photo" on computers. Computers read "Tap to…".
- **Now:** on a computer those links open a box: number (or address), hours, QR code to call or text from a phone, Copy, Send a message, and a small "Call from here" link that still opens the app. EN + ES. Phones and tablets dial, text and email as before. If the box cannot load, the link does what it always did.
- **How:** one listener for the whole site (`ComputerContactLinks`), so new links are covered too. Only the shop's own number and address; admin is left alone.
- **Smaller fixes:** the six pictures open Gold, Diamonds, Watches, Silver, Bullion and Estate Services (phones too); "Take photo" shows only on phones and tablets; "Click" instead of "Tap" on computers.
- **Google Ads:** the click that opens the box counts as the call or text, as before; "Call from here" does not count a second time.
- **Files:** new `lib/contact-box.ts`, `lib/qr-path.ts` (moved out of TextPhotoBand), `components/cta/ComputerContactLinks.tsx`, `ContactBox.tsx`, `components/ClickOrTap.tsx`, `contact-box.test.ts`; changed `[locale]/layout.tsx`, `globals.css`, `ads-tracking-browser.ts`, `free-evaluation/page.tsx`, both tax-exempt forms, `SpotRefreshPill.tsx` and the seven files with "Tap" wording.
- **Verified:** vitest 275 files / 3288 tests; tsc 0; lint 0 errors (4 old warnings); build ✅ 644 pages. Headless Chrome: all three boxes, both languages, keyboard, Esc, copy, Send a message; an emulated iPhone still dials. Both QR codes read back correctly.
- **⚠️ Not checked:** scanning with a real phone; a real tablet.
- **To reverse:** remove `<ComputerContactLinks>` from `[locale]/layout.tsx`; the small fixes are separate.
- **📅 Check-up 2027-01-10:** calls and form messages against the two weeks before; fewer call taps from /free-evaluation are expected (the pictures no longer dial).

## 2026-12-27 (11) — 🏦 "Bank verified" box, bank check on card offers, device, and the real carrier — ✅ LIVE 2026-12-27

- **Owner:** "Build both. I build bank verified and actual carrier as drawn; you run one small SQL file."
- **Before:** the 3-D Secure answer sat inside "Show what PayPal sent"; card offers never asked the bank; the device was not saved. A shipped order kept saying "Insured Shipping (Registered Mail)" with packing notes even when it went by UPS.
- **Now, bank verified:** a box right above Approve says yes (green), no (amber) or doesn't apply (grey), and the confirm box asks "Have you spoken with them?" when it is no. It never blocks a button. Same box on Admin → Offers: above the buttons on a phone, in a full-width row under the offer on a computer. Card offers ask the bank under the same "Always" setting as checkout. "Device" ("iPhone · Safari") shows in "Show what PayPal sent" and in the offer's box.
- **"Yes" needs the bank's own Y.** A card that was only asked ("A") reads "no", and the risk list no longer says the bank verified that buyer.
- **Now, carrier:** once shipped with a carrier saved, the Summary box and the printed order (EN + ES) say "Shipped by UPS", the tracking number and "Buyer chose: …", without packing notes. The customer's lookup drops "(Registered Mail)" when another service was used. Display only: no saved order changes.
- **🗄️ SQL (run by the owner 2026-12-27):** `supabase/offer-bank-check-2026-12.sql` (safe to re-run; adds two columns to offers). Before it runs everything still works; Offers just shows no box.
- **Files:** new `lib/bank-check.ts`, `components/admin/BankCheckBox.tsx`, `bank-check.test.ts`; changed `lib/payment-review.ts`, `payment-review-server.ts`, `offers-server.ts`, `shipping-service.ts`, `order-lookup.ts`, `api/offers/route.ts`, `PaymentReviewCard.tsx`, `OffersPanel.tsx`, `OrderDetailPanel.tsx`, the order print page and client, two tests.
- **Verified:** vitest 274 files / 3282 tests; tsc 0; lint 0 errors (4 old warnings); build ✅ 644 pages. SQL ran twice in a throwaway database. Real review card, Offers page and order page drawn with made-up data at 1280 and 390; printed order at computer size in both languages.
- **⚠️ Not checked:** a real card offer with a bank window.
- **To reverse:** restore the changed files. The two columns can stay.
- **📅 Check-up 2027-01-10:** how many reviews read yes / no; did any card offer fail at the bank step?

## 2026-12-27 (10) — 🕐 UPS scan times read right — ✅ LIVE 2026-12-27

- **Owner:** "Do all three. UPS times first, then mockups for 3D Secure and actual carrier."
- **Before:** UPS scan times showed 5 hours early (4 in summer) on the order page and in delivery emails: "Delivered 7:05 AM" for a 12:05 PM delivery. UPS sends local time marked "Z" (UTC), so the site took hours off. Proof: a delivered scan stamped 12:05Z, our email left at 12:25 PM Eastern.
- **Now:** `carrierStamp()` in `lib/shipment-tracking.ts` turns UPS's false "Z" into the Eastern offset. Used when a scan arrives (emails, and what is saved), on the order page (so older UPS orders read right too; their saved rows are not edited) and in follow-up timing. USPS is unchanged: its stamps are true UTC.
- **Files:** `lib/shipment-tracking.ts`, `order-tracking-server.ts`, `follow-ups-server.ts`, `components/admin/OrderDeliveryTracking.tsx`, `shipment-tracking.test.ts`.
- **Verified:** vitest 273 files / 3268 tests; tsc 0; lint 0 errors (4 old warnings); build ✅ 644 pages.
- **⚠️ Not checked:** a new UPS package's emails; FedEx (no scan has ever come in). Emails already sent keep the old time.
- **To reverse:** restore the four files.
- **Also:** two mockups drawn, nothing built: "bank verified" + 3-D Secure on offers + device, and the actual carrier.

## 2026-12-27 (9) — 🚨 PayPal disputes: alert, order page box, locks — ✅ LIVE 2026-12-27 (checked), SQL run

- **Owner:** "Build with extra locks. I build it as drawn and also lock Cancel, Delete and Restore during a dispute" (dispute mockup 1).
- **Before:** a dispute was only a note on the order. Every PayPal update added the same note again and overwrote `payment_response`; nobody was told; the site could still refund, cancel, delete or restock the order.
- **Now:** a text to the owner's phone and an email to the shop when a dispute opens, needs an answer or closes. The order shows a dispute box (what to do, amount, reason, case number, history) and Orders shows a red "Dispute" tag. While it is open both refund buttons, Cancel, Delete and Restore to inventory are locked. One dated note per dispute; `payment_response` is left alone.
- **On the server too:** the refund route asks PayPal itself before any money moves and refuses if it cannot ask; the database refuses Cancel, Delete and Delete Forever.
- **🗄️ SQL (run by the owner 2026-12-27):** `supabase/paypal-disputes-2026-12.sql` (safe to re-run). It copies the dispute updates PayPal already sent, so the open case gets its box and locks. It changes no order.
- **Files:** new `lib/paypal-disputes.ts`, `paypal-disputes-server.ts`, `paypal-dispute-lock.ts`, `components/admin/OrderDisputes.tsx`, `paypal-disputes.test.ts`, `features/paypal-disputes.md`; changed `lib/paypal.ts`, `payment-review-server.ts` (two helpers shared), `order-line.ts`, `OrderLines.tsx`, `OrdersPanel.tsx`, `OrderDetailPanel.tsx`, both admin order pages, the PayPal webhook and the refund route.
- **Verified:** vitest 273 files / 3265 tests; tsc 0; lint 0 errors (4 old warnings); build ✅ 644 pages. The SQL file ran twice in a throwaway database: 16 checks pass (no order changed, one note, locks, late and repeated updates, nobody but admins can read it). The real order page, box in six states and the tag drawn with made-up data at 1280 and 390.
- **Checked live 2026-12-27 (view only):** the open case is saved with its three updates; its order page shows the amber box and all five buttons locked; Orders shows one red Dispute tag; visitors cannot read the table; the order itself was not changed.
- **⚠️ Not checked:** a real alert (none was sent) and a real refused refund.
- **To reverse:** restore the changed files; then in Supabase `drop trigger guard_disputed_order on public.orders;`. The table can stay.

## 2026-12-27 (8) — 🏠 Billing address saved on every order + two payment review checks fixed — ✅ LIVE 2026-12-27 (checked), SQL run

- **Owner:** "Approve and build. I build it as drawn, plus the two broken payment review checks" (billing mockup 1).
- **Before:** the billing address went to PayPal for the card check and was then lost (`billing_address` null on every order). Pickup asked for the ZIP only. The admin page showed no billing address, AVS or CVV.
- **Now:** every new order keeps it, with where it came from. "Same as shipping" shows and saves the full address; pickup card buyers type the full address; PayPal, Venmo and in-store say "Not provided"; older orders say "Not recorded". Admin → order shows shipping, billing and card check side by side, with a warning when they differ (calm note on gifts).
- **Payment review:** (1) billing against shipping now uses our saved copy, since PayPal does not send it back; (2) card country is read from `bin_country_code`, the name PayPal really uses. Both checks never ran before, so scores can come out higher: another state +3 (gifts too), another ZIP +1, foreign card +2.
- **Files:** new `lib/order-billing.ts`, `components/admin/OrderAddresses.tsx`, `order-billing.test.ts`, `features/billing-address.md`, `supabase/offer-billing-address-2026-12.sql`; changed `card-billing.ts`, `CardBillingInputs.tsx`, `PayPalCheckoutButton.tsx`, `PayPalOfferButton.tsx`, the checkout, pay-link, offers, in-store, trade-in and remote-sale routes, `offers-server.ts`, `order-edit-server.ts`, `payment-review.ts`, `payment-review-server.ts`, `OrdersPanel.tsx`, `OrderDetailPanel.tsx`, admin order page.
- **Verified:** vitest 272 files / 3250 tests; tsc 0; lint 0 errors (4 old warnings); build ✅ 644 pages. Test browser with PayPal faked and the order request blocked, EN + ES at 390 and EN at 1280: ticked, unticked empty (refused), typed and pickup each send the right address to us and to PayPal. Admin box drawn in seven states at three widths, and one real older order opened (view only).
- **Checked live 2026-12-27:** the SQL column exists; checkout on the live site, phone width, EN + ES, all four cases, PayPal faked and the order request blocked (no order made); one older order opened, view only.
- **⚠️ Not checked:** a real card payment, Apple Pay, Google Pay, a real offer.
- **To reverse:** restore the changed files above from the copy before this push; the SQL column can stay.

## 2026-12-27 (7) — 🛡️ Chargeback on NEJ-20261211-F24TE: read-only check, plan given — docs only, nothing built

- ⛔ **That order is evidence:** do not edit, refund, cancel, delete, restock or re-send its emails. Copies of the records are kept outside the project (they hold customer details).
- **Found, not fixed (waiting for the owner's go-ahead):**
  - Checkout never saves the billing address (`api/paypal/create-order/route.ts` writes null), and PayPal does not send it back, so the billing/shipping mismatch check in `lib/payment-review.ts` probably never has data.
  - `lib/payment-review.ts` reads the card country from `issuing_country_code`; the real PayPal reply calls it `bin_country_code`.
  - UPS scan times arrive as local time marked "Z", so `formatScanTime` shows them 5 h early (4 h in summer). USPS stamps are true UTC.
  - Every PayPal dispute event adds another "PayPal dispute opened." note and overwrites `payment_response`; nobody is alerted; the refund route does not check for a dispute.
  - Make an Offer holds do not ask for 3-D Secure "Always" or save the internet address.
- No live order has gone through payment review yet (0 rows with `authorized_at`).

## 2026-12-27 (6) — 🧮 Owner's Buyers entry and 7 test invoices removed — ✅ LIVE data change; no code, no push

- **Owner:** "I didn't make any real orders. They were all test orders." No orders exist under that email; the `buyers` count only ever goes up, deleted test orders stay counted.
- **Before → now:** 12 orders / $18,299.87 → entry deleted (owner's yes). The user account and admin access are untouched.
- **Also deleted (owner ran the SQL):** test invoices INV-20260704-VPBG0, INV-20260705-SPWIC, INV-20261217-3U5HD, -6MDNL, -MT7ZC, -AV8PK ($855.91). None had an order any more; permanent. The server key may not delete invoices.
- **Then also deleted (owner ran the SQL):** INV-20260705-DC4HC, $815.97, a guest checkout with the owner's email and no order left. No invoice remains under that email.
- **To reverse:** the Buyers entry needs nothing; the next paid order under that email makes a new entry.

## 2026-12-27 (5) — 🔗 One customer's order unlinked from the owner's account — ✅ LIVE data change; no code, no push

- **Before:** order NEJ-20260916-OFM07 and invoice INV-20260916-OFM07 sat under the owner's user account. **Why:** the sale went through the website checkout while the owner was signed in; `api/paypal/create-order` saves the signed-in user's id. Instant Sale saves none, so it is not affected.
- **Now:** `user_id` is empty on both. Only `user_id` and `updated_at` changed; the owner's account shows 0 orders, 6 invoices, $855.91. It was the only account-linked order with a different email.
- **Also cleared (owner's yes):** the same hidden `user_id` on that customer's `buyers` row; name, order count and $900 total unchanged.
- **To reverse:** set `user_id` on all three rows back to `f4bb3ae2-d783-4f3c-8729-35eb39b9dafd`.

## 2026-12-27 (4) — 🧹 Style warning cleared (leftover "·" with Larger Text) — ✅ LIVE 2026-12-27; no SQL, no env vars

- **Before:** the build's CSS reader did not know `::highlight()` and warned on every page. **Now:** `PhoneTextSize.tsx` adds that one rule itself, only when it finds a leftover dot. Nothing looks different.
- **Files:** `PhoneTextSize.tsx`, `phone-larger-text.css`, `phone-larger-text.test.ts`.
- **Verified:** dev log clean after the change; Chromium with Larger Text faked: leftover dots found and see-through, gone again at normal size. vitest 271 files / 3235 tests; tsc 0; lint 0 errors (4 old warnings); build 0, no style warning. Not checked on a real iPhone.
- **To reverse:** put `::highlight(stray-dot){color:transparent}` back under `@media screen {` in `phone-larger-text.css` and remove `addStrayDotRule`.

## 2026-12-27 (3) — 🌙 "Gold market closed" note grows with Larger Text — ✅ LIVE 2026-12-27; no SQL, no env vars

- **Before:** on item pages with Larger Text the heading stayed 8 to 11px, and the two lines under it started at different places. **Now:** heading 15.7 to 21px, moon to match, all lines start at the same edge. Normal text size looks the same.
- **Files:** `PriceUpdateTicker.tsx` (class `market-closed-note`, the line split in two spans), `phone-larger-text.css`.
- **Verified:** EN + ES at 320, 390, 820px and four text sizes, with the live site's "closed" answer fed to the test browser (the local feed was down). tsc 0; lint 0 errors; vitest 3235 pass; build 0.
- **To reverse:** remove the `.market-closed-note` block from `phone-larger-text.css`.

## 2026-12-27 (2) — 🔎 The whole site follows the phone's Larger Text setting + new item page specs — ✅ LIVE 2026-12-27 (checked)

- **Owner:** "adapt the entire site to respond to the larger text… for normal users it stays the same… much larger and most importantly: graceful". Eight picture rounds → "build it all now".
- **Before:** the site ignored the phone's text setting. **Now:** iPhone (Larger Text) and Android (font size) are read before first paint; from one step up, small text grows the most (up to 1.8×), headings and big buttons a little. Tablets stop at 1.4×, very narrow phones at 1.5×. The shop shows one piece per row, buttons and cards stack.
- **Centered when it wraps:** header name, homepage, selling pages, free evaluation, sign-up window. **Left:** item page, contact, silver and gold marks, checkout, account, offer and pay pages, all form labels.
- **Everyone sees (normal size too):** item page specs = name left, value right, thin line between rows. The phone-hours line ("9 AM – 6 PM") no longer splits over two lines.
- **Fixed before the push (owner's catch):** the item page bottom bar's Add to Cart text was 14.5px at Larger Text and 16.5px at normal; now 16.5 to 19px. A sweep of text on about 40 pages plus cart, checkout, sign-up and menu fixed the same fault in the homepage buttons, shop $ amounts and some headings. Also fixed: phones 430px and wider squeezed the word MENU (now the three-line icon), a phone held sideways showed the name twice and the homepage title ran into the buttons. Reviews are one column and the shop's Sort box has its own row on wide phones.
- **Only exception:** the homepage title on a tablet held sideways eases down (91 → 83px) so it clears the buttons.
- **Truck page:** the "more below" arrow is hidden for Larger Text customers (it covered words).
- **Files:** new `lib/phone-text-size.ts`, `components/layout/PhoneTextSize.tsx`, `app/phone-larger-text.css`, `phone-larger-text.test.ts`, `features/PHONE_LARGER_TEXT.md`; `[locale]/layout.tsx`, `app/layout.tsx`, `globals.css` (`.product-spec-list`), `product-page.tsx`, `ShopFilters.tsx` (short search hint), `SiteHeader.tsx` ("Item added" box width), `business-location.ts`, `data-keep-left` on the left-aligned pages.
- **Checks:** vitest 271 files / 3235 tests · lint 0 errors (4 old warnings) · tsc 0 · build ✅ 644 pages; looked at again on the finished build. Chrome pretending to be an iPhone, about 60 pages at 320, 390, 768 and 1024px, EN + ES, plus the cart and checkout with an item (nothing submitted): no sideways scroll left on the pages rechecked, no heading smaller than normal on phones.
- **⚠️ Not checked:** a real iPhone or Android with the setting on, signed-in account pages, real offer and pay links.
- **To reverse:** Larger Text: delete the `PHONE_TEXT_SCRIPT` line and `<PhoneTextSize />` in `[locale]/layout.tsx`. Specs: in `product-page.tsx` put back `flex flex-col gap-2` on the `<dl>`, `flex gap-3 text-sm` on each row and `w-20 flex-shrink-0 … pt-px` on each `<dt>`.

## 2026-12-27 — 🔎 Larger, easier-to-read text on customer pages (Version 4) — ✅ LIVE 2026-12-27 (checked)

- **Owner:** a customer found the phone buttons hard to read. Four versions mocked up → "Let's go with version 4", banner option B.
- **Before → now (phone):** magnet/card main buttons 11–13px → about 19px; magnet tiles about 11 → 14–17px; homepage buttons → up to 20px; small print 9–12px → 12–14.5px; body text 14 → 16px. Tablets and computers get the same treatment, a little smaller. Gold buttons have dark words. Pages are about 3–10% longer.
- **Banner:** always one line; the phone size follows the wording's length, EN and ES.
- **Magnet arrow:** hides, or moves to the corner (now 32px), instead of covering a button.
- **Homepage on very short screens:** the compact layout starts earlier (`COMPACT_BANDS_*`), because the buttons are larger.
- **Fixed before the push:** the wider button padding had squeezed the phone icon out of the round Call button in the item page's bottom bar (1px wide). `.product-sticky-bar-call-icon` now has no side padding; test added; icon seen at 320, 390 and 768px, EN + ES.
- **Also fixed before the push:** on tablets (768 to 900px) the same bar's four wider buttons covered the price, worse in Spanish. From 768 to 1023px they are now 14px with less side padding and the small photo is hidden (also hidden below 375px). Checked with $34,999, 320 to 1280px, EN + ES; test added.
- **Unchanged:** admin screens, printed receipts, the computer menu words, sizes set inside some checkout and account components.
- **Files:** new `app/larger-text.css`, `[locale]/admin/layout.tsx`, `larger-text.test.ts`; `app/layout.tsx`, `globals.css` (corner arrow), `(home)/page.tsx`, `lib/home-banner.ts`, `HomeHeroOverlay.tsx`, `CardLanding.tsx`, `MagnetLanding.tsx`, `ScrollCue.tsx`, `CardJoinListButton.tsx`, `SiteHeader.tsx`, `ShopFilters.tsx`, `shop-page-renderer.tsx`, `product-page.tsx`, `EvalForm.tsx`, `estate-jewelry/page.tsx`, `hero-short-screens.test.ts`.
- **Checks:** vitest 270 files / 3223 tests · lint 0 errors (4 old warnings) · tsc 0 · build ✅ 644 pages. Chrome, 320–1280px, main pages EN + ES: no sideways scroll; banner 280–430px. Not checked: a real iPhone, a signed-in admin screen, checkout past the empty cart.
- **To reverse:** delete `import './larger-text.css';` in `next-app/src/app/layout.tsx`. Versions 2 and 3: `features/LARGER_TEXT_VERSIONS.md`.

## 2026-12-26 (8) — 🎞️ Homepage slideshows 2 and 3 can each be turned off — 🟡 needs a push (SQL run 2026-12-27); no env vars

- **Owner:** a checkbox on the second and third slideshow; unchecked = left off the homepage; both off = only the first, which scrolls away with the page. Mockup → "Build it as shown".
- **Now:** Admin → Settings → Store Carousel Hero: "Show on homepage" under the Slideshow 2 and 3 tabs (Slideshow 1 says "Always shown"). Saved with Save All Slideshows. Off keeps its pieces, order and colors, and its photos are not loaded on the homepage.
- **Homepage:** both on = as before. One on = one handover, 0.61 of the scroll distance (same speed), slideshow 3 follows 1 directly when 2 is off. Both off = no pinning.
- **🔴 SQL:** `next-app/carousel/sql/add-slideshow-visibility.sql` (two columns, default true: running it changes nothing by itself). Before it runs, all three show and the admin says the boxes were not saved.
- **Files:** `HomeHeroStack.tsx`, `AdminCarouselSettingsPanel.tsx`, `home-carousel-server.ts` (cache key v6), `home-carousel-payload.ts`, `carousel/lib/carouselData.ts`, `carousel/sql/setup.sql`, new SQL file, new `slideshow-visibility.test.ts`.
- **Checks:** vitest 269 files / 3213 tests · lint 0 errors (4 old `<img>` warnings) · build ✅ 644 pages · tsc 0. Chrome, 1280 and 390 px, all four combinations: no gap before the next section, no errors, one phone flick = one slideshow. Admin panel at 1200 and 375 px against a stand-in database: save, reload and the missing-SQL warning. Not checked: the signed-in admin (Chrome was not connected), a real iPhone.
- **To reverse:** tick both boxes and save.

## 2026-12-26 (7) — 📌 Shop filters: a tap never throws you back to the top — ✅ LIVE (checked 2026-12-26); no SQL, no env vars

- **Owner:** on the iPhone, choosing Sold near the bottom of the open filters "jumped back up to the top instead of just staying where I was"; asked for the same check on every filter.
- **Cause 1 (reproduced, the likely one):** a tab opened before the last deploy, or a request that fails, makes Next.js reload the whole page on the next filter tap: scroll 0, filters shut. Any filter, not only Sold. An ordinary tap on a fresh page held its place, locally and on the live site, which is why the (4) sweep missed it.
- **Cause 2 (found in the sweep):** when a filter had no matching pieces, the site's page-entrance effect (`CustomerReveal`) replayed over the whole shop: blank, blurred, 27 px lower, then a fade back in. It skips the shop only while a product grid is there.
- **Now:** 1. the spot and the open panel are carried over the reload (`lib/shop-resume.ts`, tab storage, 30 s, that one address, used once). 2. `data-customer-reveal-skip` on the shop wrapper.
- **Files:** new `lib/shop-resume.ts` + test; `ShopNavigationProgress.tsx`, `ShopResultsLanding.tsx`, `ShopFilters.tsx`, `lib/shop-landing.ts` (`landPassedResults`), `shop-page-renderer.tsx`.
- **Checks:** vitest 268 files / 3210 tests, lint 0 errors (4 old warnings), tsc 0, build ✅ 644 pages. Built site: 13 forced reloads (Safari engine and Chrome, phone and computer, EN + ES): same spot within 2 px, filters open; far down on a computer = start of the results. Phone sweep 111 options: control moves at most 1 px (4 era names are not shown on phones). Real-tap sequences through every kind of filter: no jump from the site. Live site after the push: 5 forced reloads kept the place (EN + ES, phone and computer), 19 ordinary taps moved at most 1 px, a no-match filter no longer blanks the shop. Computer sweep 108 of 108 still land on the results. Not checked on a real iPhone.
- **Known:** the reload itself is still a reload (a brief flash) before the place comes back; it cannot be avoided after a deploy.
- **To reverse:** remove the `expectShopList(href)` line in `ShopNavigationProgress.tsx` (1) and `data-customer-reveal-skip` in `shop-page-renderer.tsx` (2).

## 2026-12-26 (6) — 🔎 Shop search forgives spelling mistakes — ✅ LIVE (checked 2026-12-26); no SQL, no env vars

- **Owner:** "does our custom search field … forgive spelling mistakes?" It did not; mockup 1 → "Build it as shown".
- **Before:** neckless, braclet, earings, pendent, dimond, saphire = 0 pieces and "Nothing like that right now".
- **Now:** a typed word found nowhere in the shop becomes the closest word from our own listings, with a light gold line over the results: "Showing results for **necklace** instead of “neckless”" (ES: "Mostrando resultados de … en lugar de …"). The search box keeps what was typed. Correct searches: same counts as before.
- **Not guessed:** anything with a number, words under 4 letters (4 letters: only two swapped ones), a different first letter, and real words we have no piece for (opal, platinum, gucci, scrap…). No close word = the "Nothing like that" page as before.
- **Also fixed:** Clear filters, or removing the search chip, left the typed word in the search box; both boxes now empty. ((5) said they did; that check had not really typed.)
- **Files:** new `lib/shop-search-spelling.ts` + test; `shop-filter-state.ts` (three exports), `shop-page-renderer.tsx`, `ShopFilters.tsx`, `shop-landing.test.ts`.
- **Checks:** vitest 267 files / 3204 tests, lint 0 errors (4 old warnings), build ✅ 644 pages. About 45 misspellings and 130 real words against the 162 live listings; built site by really typing (computer, phone, slow connection, Clear, chip) and at 320 to 1280 px, EN + ES. Not checked on a real iPhone.
- **To reverse:** in `shop-page-renderer.tsx` set `correctedSearch` to `null`.

## 2026-12-26 (5) — ✨ Shop: a gold "Clear filters" button that stays in view — ✅ LIVE (checked 2026-12-26); no SQL, no env vars

- **Owner:** the Clear button is "hard to see at the bottom"; mockup 2 → "Build it as shown. Gold button on computer and phone, grey when nothing is picked".
- **Before:** a small white button at the top of the panel, drawn only once a filter was on (the panel jumped about 47 px on the first pick) and scrolled out of sight on computers; a small underlined link at the bottom.
- **Now:** computer = a bar fixed on top of the filter panel, "Filters (2)" + gold button (bottom link kept). Phone/tablet = the button beside "Filters", panel open or closed (small link removed there). Nothing picked = grey, so nothing jumps.
- **Files:** `ShopFilters.tsx` (`clearFiltersButton`, `.shop-clear-bar`, `.shop-clear-button`), `shop-page-renderer.tsx` (`scroll-padding-top`), pulse lists in `lib/button-pulse.ts` + `globals.css`, tests `shop-landing.test.ts`, `button-pulse.test.ts`.
- **Checks:** vitest 266 files / 3186 tests, lint 0 errors (4 old warnings), build ✅ 644 pages. Built site at 320, 375, 430, 768, 1024, 1440 px, EN + ES: one button showing, nothing wider than the screen; pressing it clears everything (search box too) and pulses; first pick moves the Gender box 0 px; scrolled-down sweep still 0 of 108 bad.
- **Known:** Spanish on a 320 px phone: the button sits on its own line under "Filtros". Not checked on a real iPhone.
- **To reverse:** restore the `hasFilters && .shop-clear-filters-top` block in `ShopFilters.tsx` and drop `.shop-clear-button` from both pulse lists.

## 2026-12-26 (4) — 🎯 Shop filters: the page always lands on the results, never the footer — ✅ LIVE (checked 2026-12-26); no SQL, no env vars

- **Owner:** after a filter "sometimes the user is brought to the bottom of the page, under where it tells them there are no items"; asked for a sweep of all the filters.
- **Cause:** every filter keeps the scroll position; when the new list is much shorter that position is gone, and the browser slides to the footer. On phones, "Save and Apply" folds away a panel taller than the screen.
- **Before (measured, every option, computer 1440x900, starting 2,600 px down):** 101 of 108 choices left the first result off screen; the footer filled over half the screen on 81. From the top of the results: 0 of 115 bad.
- **Now:** when the new list is in and its start has scrolled away under the header, the page goes to the start of the results, level with the sticky filters; if the start is on screen or still below (a phone with the filters open), nothing moves. "Save and Apply" lands at the start of the catalog. Cards still glide, from where they were seen.
- **After, same sweep:** computer, scrolled down 0 of 108 bad; computer, from the top 0 of 115 and the page never moved; phone 390 px, filters open: 111 choices, the page never moved. Save and Apply: 8 cases, same spot every time, with and without the browser's own scroll correction (Safari-like).
- **Also:** picking only an era now counts as a filter (badge number, Clear filters).
- **Files:** new `lib/shop-landing.ts`, `components/shop/ShopResultsLanding.tsx`, `lib/__tests__/shop-landing.test.ts`; `ShopNavigationProgress.tsx` (`push`), `ShopFilters.tsx`, `lib/shop-reflow.ts` (`shiftShopGridSnapshot`), `shop-page-renderer.tsx`.
- **Checks:** vitest 266 files / 3183 tests, lint 0 errors (4 old warnings), build ✅ 644 pages.
- **Not checked:** a real iPhone; four era buttons on the phone sweep (short labels; same code as the rest).
- **To reverse:** remove `<ShopResultsLanding>` from the shop page and the `appliedRef` effect in `ShopFilters.tsx`.

## 2026-12-26 (3) — 🛍️ Merchant Center check: the 38 warnings are gone — docs only, nothing changed

- **Owner:** "check the Merchant Center warnings in my Chrome". Read-only, 1:30 PM ET.
- **57 Approved · 0 Limited · 0 Not approved · 0 Under review;** "What needs attention (0)"; setup and policy: "No issues for you to fix". Before (12-23): 38 items missing age group / color / gender.
- **Google has the values:** #86 shows White Gold / Unisex / Adult (the one item opened). Live feed: 57 items, 38 with all three. Last pickup 12-26 12:00 AM.
- **Harmless:** #86's own tab still lists "Invalid product condition for Discover" (used items cannot run in Demand Gen ads on Discover); its details page says "already resolved, 0 products impacted". ⛔ Never change the condition to "new" for it.

## 2026-12-26 (2) — 🌙 Weekend: the site flipped between "market closed" and the countdown — ✅ pushed + deployed 2026-12-26 (wobble not yet seen live); no SQL, no env vars

- **Live result (12-26, Saturday, 12:57 to 1:08 PM ET):** owner says deployed; the pushed file on GitHub (commit `71286cd7`) is identical to staging. `/api/metal-prices` closed on 63 of 63 reads; `/spot-prices` EN + ES and piece #155 say closed in the owner's Chrome; `/shop` and `/es/shop` carry closed. **Not proven:** the feed stood still the whole time (last move about 10 AM), and the old rule says closed then too.

- **Owner, Saturday 12-26:** the first piece said closed, later the live site acted open, then closed again.
- **Cause:** the feed wobbles on a closed market. Watched 9:46 to 9:51 AM ET: silver bounced between 42.622 and 42.75, gold went from 3636.99 to 3638.10. The rule had an exception inside the regular closed hours: a price that moved in the last 2 minutes = open.
- **Before:** `if (still != null && still < STILL_MS) return OPEN;` (`STILL_MS` = 2 minutes) in `lib/metals-market.ts`.
- **Now (owner: "Clock alone decides in regular closed hours; weekday holidays stay as they are"):** that line is gone. Friday 5 PM to Sunday 6 PM ET and 5 to 6 PM Mon-Thu always say closed.
- **Not changed:** weekday holidays still go by the price (10 minutes still), so a wobble can say "open" there; prices still follow the feed's latest number.
- **Checks:** vitest 265 files / 3176 tests, lint 0 errors (4 old warnings), tsc 0, build ✅ 644 pages. Built site with a pretend feed bouncing silver, 10 reads in about a minute: closed 10 of 10; live in the same minute: "open" 10 of 10.
- **To reverse:** put the line and `STILL_MS` back.

## 2026-12-26 (1) — 🌙 Shop tap note could say "Price is current" while the market is closed — ✅ LIVE (checked 2026-12-26)

- **Found in the live check of 2026-12-25 (20):** once, on `/es/shop`. When the shop page is built after the price answer, it shows its own price, and only item pages and `/spot-prices` carried `market`.
- **Now:** `shop-page-renderer.tsx` reads its price through `withMetalsMarket` too. No SQL.
- **Checks:** with the price answer made older than the page, live said "Price is current" 6 of 6, the fixed build 0 of 6. vitest 265 files / 3176 tests, lint 0 errors, build ✅.
- **Live result (12-26, Saturday, about 9:08 AM ET):** same forced test on live, 6 of 6 right (`/shop`, `/es/shop`, `/shop?category=Gold`; 390, 320, 1280 px); Gold and Silver also right in the owner's Chrome.
- **To reverse:** remove that `withMetalsMarket` call.

## 2026-12-25 (20) — 🌙 "Gold market closed · Price updates paused" instead of a countdown — ✅ LIVE (checked 2026-12-26), SQL run

- **Live result (12-26, Saturday):** `/spot-prices` and two pieces, EN + ES, say closed and "resume Sunday 6 PM"; the saved price's `changed_at` holds while `quoted_at` moves, so the SQL works; prices on one line at 320 to 1280.

- **Owner:** the countdown kept running on Christmas Day; show a placeholder when the market is closed, plus "updates paused, will resume". Mockup 3 → "Yes. Build it".
- **Before:** the countdown always ran. gold-api.com gives a new time every 30 s even when closed (20 reads in 10 minutes on 12-25: 20 times, one price).
- **Now:** closed = the regular hours (Friday 5 PM to Sunday 6 PM ET, and 5 to 6 PM Mon-Thu), or gold AND silver unmoved for 10 minutes (holidays, early closings; no reopening time shown). `/spot-prices`: moon + "Metals market closed" and "Price updates are paused and resume Sunday at 6 PM ET." Item pages: "Gold market closed / Price updates paused · Resume Sun 6 PM" (Silver on silver pieces). Tap note: "Gold market closed · Updates paused". EN + ES. The countdown returns by itself when a price moves.
- **While closed** open pages ask every 5 minutes, not every 30 to 60 s. Prices, checkout, eBay and Etsy: unchanged.
- **Also fixed:** the tap note is kept inside a phone screen (the longer one was cut off on the left).
- **Also fixed (owner, 12-26):** `/spot-prices` prices stay on one line: they shrink a little below 375 px (24 → 20.5 px at 320) and use the 30 px size only from 1024 px (upright tablets broke too). Fits up to $12,888.88. To reverse: the price `dd` was `mt-1 text-2xl … md:text-3xl`.
- **Code:** `lib/metals-market.ts` (rules + words), `lib/metals-market-server.ts`, `/api/metal-prices` (`market`), `live-spot.ts`, `SpotCountdown.tsx`, `PriceUpdateTicker.tsx`, `LivePrices.tsx`, `SpotRefreshPill.tsx`. SQL `supabase/metals-market-closed-2026-12.sql` adds `spot_last_known.changed_at`.
- **Checks:** built site with a pretend feed, in a browser at 320, 375, 390 and 1280, EN + ES: closed, reopening today, holiday, price moves → countdown back; nothing clipped, no console errors. vitest 265 files / 3175 tests, lint 0 errors (4 old warnings), build ✅.
- **Not checked:** the real feed on an open market (does gold or silver always move within 10 minutes?); the regular hours are general knowledge, not looked up.
- **To reverse:** remove the two `withMetalsMarket` calls on the pages and the one in `/api/metal-prices`; the column can stay.

## 2026-12-25 (19) — ⚡ Ready-made pages are no longer thrown away after a deploy — ✅ LIVE (checked 2026-12-25)

- **Live result:** 30 of 30 unopened pieces (EN + ES) came from the saved copy, middle time about 0.3 s, slowest 1.1 s (before: 14 of 16 rebuilt, 0.9 to 1.7 s). Wake burst of 12: 0.2 to 1.2 s.
- **Found while checking (13) to (18) live:** 14 of 16 pieces nobody had opened since the deploy took 0.9 to 1.7 s; a saved one took about 0.15 to 0.2 s from the server.
- **Cause:** Netlify stamps every page it stores at a deploy as exactly one year old (`prerendered.js`, `Date.now() - 31536e6`); Next discards a saved page older than `expireTime`, one year by default. All 418 timed pages (pieces, Contact, Free Evaluation, homepage, guides) were rebuilt for their first visitor.
- **Now:** `expireTime` = two years in `next.config.ts`. The first visitor gets the saved page at once and it is refreshed behind.
- **Checks:** real saved pages aged to 366 days: before, pieces 1.9 and 2.4 s, Contact 0.5 s (`REVALIDATED`); after, 0.02 to 0.11 s (`STALE`, then `HIT`). vitest 264 files / 3163 tests, lint 0 errors, build ✅.
- **Small trade:** a piece that sells while a deploy is building can show as for sale to the first visitor of its page on the new deploy.
- **To reverse:** remove the `expireTime` line.

## 2026-12-25 (18) — ⚡ A server that wakes up no longer loads the whole site first — ✅ LIVE (checked 2026-12-25)

- **Live result:** 12 first requests at once: 0.6 to 1.0 s for six, 3.0 to 3.3 s for six (was 5.9 to 6.9 s on 10 of 12).
- **Owner:** "Yes, do whatever will speed it up".
- **Before (live):** a route that does nothing took 5.9 to 6.9 s on 10 of 12 first requests, 0.1 to 0.3 s awake.
- **Now:** `experimental.preloadEntriesOnStart: false` in `next.config.ts`; each page's code loads the first time it is asked for.
- **Measured here** (built site started the Netlify way, 4 runs each): first answer 1.5 s → 0.72 s, memory 186 → 150 MB; first `/shop` about 50 ms more. The rest of the start is Next itself (our own code is a small part).
- **Checks:** all 312 entries load, 25 pages opened at once on a fresh server, no 5xx, same status twice; vitest 264 files / 3162 tests, lint 0 errors, build ✅.
- **Not checked:** the live gain (only after the push).
- **To reverse:** remove that line.

## 2026-12-25 (17) — ⚡ Shop gallery: Netlify keeps a copy of every view — ✅ LIVE (checked 2026-12-25)

- **Live result:** saved views open in 0.07 to 0.12 s; 9 of 9 views match a fresh build; 5 of 5 filter switches right card by card in Chrome; Home to Shop 0.66 s; Back 0.08 s with the scroll place kept.
- **Owner:** asked whether Home to Shop still feels slow, then "Yes" to saved gallery copies.
- **Before (live, 2026-12-25):** 0.3 to 0.5 s with the server awake, about 7 s asleep; ten views at once: 7 of 10 took 6.7 to 7.3 s.
- **Now:** `lib/shop-list-cdn.ts` (used by `next.config.ts`) tells Netlify to keep each `/shop` and `/es/shop` view, every `?…` combination apart, for a minute; after that the copy is still handed out at once and replaced behind (up to 7 days). The `shop-catalog` tag removes them all on a sale or edit. The page and its filters are unchanged.
- **Also fixed:** a failed database read was saved as an empty shop for 5 minutes for everyone. Now it is never saved, and a list already known stays up.
- **Checks:** Netlify's own header code run on these headers keeps all three; stand-in cache over 13 views, twice: 26 of 26 lists right; no other page carries the headers; pretend outage: 24 pieces before and during, a never-opened view recovers at once. vitest 264 files / 3161 tests, lint 0 errors, tsc 0, build ✅.
- **Not checked:** Netlify itself (only possible after the push). A never-opened view opened during an outage can show empty for about a minute.
- **To reverse:** remove the `SHOP_LIST_SOURCES` line from `next.config.ts`.

## 2026-12-25 (16) — ⚡ Item pages, Contact and Free Evaluation load ready-made — 🟡 STAGED, needs a push; no SQL, no env vars

- **Owner:** "dig deeper into how to speed up the item page load on those slow loads. There must be a better way than the visit timer?"
- **Before:** built on the server for every visit (`no-store` live), because each read its own `?…` address part. Measured live 2026-12-25 with the server awake: tiny request 0.27 to 0.30 s, item page 1.2 to 2.3 s. A keep-awake visit was tested and dropped: it does not help.
- **Now:** all three are saved pages (`force-static`; items refresh every 5 minutes at most, on a visit). `?returnTo=` (Back to Orders / Admin) goes through the proxy (`lib/per-visit-pages.ts`) to `shop/[id]/return/page.tsx`, and `/contact?item=` to `contact/item/page.tsx`, both built per visit. The address in the browser does not change. The page bodies moved to `shop/[id]/product-page.tsx` and `contact/contact-page.tsx`.
- **Sales and edits:** `lib/shop-refresh.ts` is the one place that clears saved pages. The old `revalidatePath('/shop/<id>')` calls never matched English pages (the proxy serves `/en/shop/<id>`); replaced at every sale, hold, release, refund, edit, video and settings step, the PayPal webhook included. Other item pages (You Might Also Like) open instantly and are rebuilt behind.
- **Old prices:** an open page asks for the current price at once when it is old. Gold/silver-priced item pages (English) are also opened twice a day (10:00 and 22:00 UTC) by the existing offers sweep (`lib/saved-price-refresh.ts`), so Google does not read an old one.
- **A database hiccup** now keeps the last good page (or a 500 if there is none), never a saved "not found".
- **Changed on purpose:** a hidden piece opens only from a "Back to…" link while signed in, no longer from its bare address. `?submitted=1` on the two forms was dropped (nothing linked to it).
- **Checks:** local production build, database stand-in that refuses writes: saved pages answer in 8 to 17 ms; pretend sale shows Sold on the first open in EN and ES; hidden pieces 404 with and without `returnTo` when signed out; outage gives no 404; a page made to look 9 hours old corrected $158 to $197 in about 1.6 s. Headless Chrome 390 and 1280, EN + ES: no errors, no sideways scroll, zoom, Back and "Back to Orders" fine. vitest 263 files / 3157 tests, lint 0 errors, tsc 0, build ✅.
- **Not checked:** the live speed and a real sale on Netlify (after the push); a hidden piece while signed in; the twice-a-day refresh itself.
- **To reverse:** restore `searchParams` in the three `page.tsx` files and remove `force-static`; keep `lib/shop-refresh.ts`.

## 2026-12-25 (15) — 👆 The photo zoom, everywhere a piece opens — 🟡 STAGED, needs a push; no SQL, no env vars

- **Owner:** "Apply the zoom to all other places a piece opens somewhat slowly".
- **Before:** only shop cards zoomed; everywhere else a tap showed only the gold bar.
- **Now zooming too:** list view (photo and name), You Might Also Like, Recently Viewed, Just In, Saved panel, cart panel, checkout summary, account Saved list, past orders, homepage slideshow.
- **How:** one opener `src/lib/open-piece.ts` and one link `src/components/shop/PieceLink.tsx` (row marked `data-piece`, `data-piece-photo`, `data-piece-price`); hover head start shared in `src/hooks/usePieceHeadStart.ts`. `ProductCard` uses the same opener.
- **Also changed:** the Saved and cart panels and the past-order pop-up now CLOSE when a piece in them is tapped (they stayed open over the page). A slideshow card opens inside the site instead of a full reload. List view: Back to Shop shrinks the photo into its row.
- **No zoom, on purpose:** the piece already on screen (its own row in the cart just closes the panel); a row with no saved photo; text links back from the offer and availability pages.
- **Checks:** production build filmed in headless Chrome on a slowed connection at 390 and 1280 (Just In, list name at 390 only): first drawn 0.01 to 0.03 s after the tap, photo exactly on the page's own at hand-over, no page errors. Also: piece to piece three times and browser Back, Home tapped while waiting, reduce motion, list view returns to the same spot. Account Saved list checked in the owner's Chrome on localhost. vitest 262 files / 3149 tests, lint 0 errors, tsc 0, build exit 0.
- **Not checked:** a real iPhone / Safari; a past order that has a photo (the owner's one order has none, it opened normally).
- **To reverse:** swap `PieceLink` back to `Link` in the row concerned; for the slideshow remove `onOpen` in `HomeHero.tsx`.

## 2026-12-25 (14) — ⚡ Item pages load about three times faster — 🟡 STAGED, needs a push; no SQL, no env vars

- **Owner:** first loads feel slow, the second is quick; "look into if we can fix the slow loading".
- **Found:** item pages were slow on EVERY open, first or not (live: 0.66 to 1.1 s on repeats). `shop/[id]/page.tsx` read the piece, then settings + video, then the trade-in default, then the related pieces: four database trips in a row.
- **Now:** everything is asked for at once (`Promise.all` at the top of `ProductDetailPage`). The "You Might Also Like" pool is saved 5 minutes under the `shop-catalog` tag (`RelatedProductsStrip.tsx` `loadCandidates`), so any edit or sale that refreshes the shop grid refreshes it too. The piece itself (price, availability) is still read live every time.
- **Measured, local production build, 18 loads of 3 pieces:** middle 624 ms before, 201 ms after (fastest 560 → 171). Expect less on the live server's own timings until checked there.
- **Not a page fault:** a new server copy waking up. `/contact` alone 0.13 to 0.17 s, up to 0.8 s when ten requests arrive together. Home → Shop for a brand-new visitor: loading screen 0.03 to 0.36 s after the click; one 1.6 s reading was not seen again.
- **Left alone:** Admin → Follow-ups (2.9 s, one reading): opening it runs the reconcile that queues emails.
- **Checks:** 14 pieces (4 sold, some Spanish) word for word the same as production; unknown piece still 404; vitest 3146 pass, lint 0 errors, tsc 0, build exit 0 (642 pages).
- **To reverse:** put the reads back one after another in `page.tsx` and the query back inside `RelatedProductsStrip`.

## 2026-12-25 (13) — 👆 A tapped shop card zooms at once — 🟡 STAGED, needs a push; no SQL, no env vars

- **Owner:** after a tap "there is a pause", the gold bar is hard to see, "it almost seems like the page is broken". Mockup 1, option A (zoom right away) with a head start: "Yes".
- **Before:** nothing but the 2px gold bar moved until the item page arrived: 0.9 to 1.6 s on the live shop (three pieces, fast and slower connection), nearly all of it the server preparing the page.
- **After:** the card's photo starts growing about 0.02 s after the tap, into its place on the item page, still 0.7 s. The name and price show with it; soft moving bars hold the rest until the page arrives. The big photo starts loading at the tap.
- **Head start, mouse only:** a page starts loading when the cursor rests on its card for 0.12 s. Click to page on a local build: about 0.9 s with no hover, 0.2 to 0.3 s after 0.7 s of hovering, under 0.1 s after 1.5 s. A page loaded early can be up to 5 minutes old; checkout still checks price and stock. Tried on touch and dropped: no gain, and every scroll that began on a card would load a page.
- **If the page does not come:** another link, Back, or 15 s puts the shop back. No connection at the tap = the browser's own page, as before.
- **Reduce motion** (the owner's desk Chrome): the same screen fades in instead of zooming.
- **Also:** a card swiped to its second photo zooms that photo (it jumped back to the first).
- **Files:** new `lib/photo-opening.ts`, `lib/product-page-theme.ts`; changed `ProductCard.tsx`, `ProductImageGallery.tsx`, `CrossFadeImage.tsx`, `lib/photo-travel.ts` + test, `shop/[id]/page.tsx`, `globals.css` (`.photo-opening`).
- **Checks:** production build filmed in headless Chrome at 390 and 1280 on a slowed connection: photo and name do not move at the hand-over. Also 320 in Spanish, a swiped card, Home and Back tapped while waiting, scrolling as the page lands, reduce motion, offline, Back to Shop twice (same scroll spot); no page errors. vitest 261 files / 3146 tests; tsc 0; lint 0 errors (4 old `<img>` warnings); build exit 0, 642 pages.
- **Not checked:** Safari / a real iPhone; the 15 s limit; a dark-background piece. At tablet width a piece whose facts take two lines shows its name fading rather than still.
- **Not included:** the shop's list view and the small rows (You Might Also Like, Recently Viewed, Just in) open as before.
- **To reverse:** remove the `startPhotoOpening` call in `ProductCard.tsx`: the page then opens with no zoom. The older zoom (12) is in the copy pushed 12-25.

## 2026-12-25 (12) — 💍 No flicker when a shop photo opens into its page — ✅ LIVE 12-25 (owner pushed; not checked by me on production)

- **Owner:** opening a piece flickers between the pages; going back to the shop does not.
- **Cause (filmed on the live site):** when the pages swapped, the big photo had not loaded, so the travelling photo faded out over an empty frame and back in (about 90 ms in). Going back lands on a card photo that is already loaded. Two smaller ones: the screen went almost blank white at about 290 ms, and the row of small photos jumped when the motion ended.
- **After:** the card's own picture sits in the frame until the big one is ready; on opening, the two pages overlap instead of one after the other; the row of small photos is fitted before the page is first drawn. Still 0.7 s. Back to Shop unchanged.
- **Files:** `lib/photo-travel.ts` (`travellingPhoto`) + test, `ProductCard.tsx`, `ProductImageGallery.tsx`, `globals.css` ("Card photo").
- **Checks:** production build filmed frame by frame in headless Chrome at 390 on a slow connection and 1280: the photo stays solid, no blank screen, no jump. Also a card swiped to its second photo, Next tapped at once, Back to Shop, reduce motion; no page errors. vitest 261 files / 3145 tests; tsc 0; lint 0 errors (4 old `<img>` warnings); build exit 0, 642 pages.
- **Not checked:** Safari / a real iPhone.
- **To reverse:** remove the `standIn` block and `<img>` in `ProductImageGallery.tsx` and the two `[data-photo-travel="open"]` rules in `globals.css`.

## 2026-12-25 (11) — ✨ Six small touches (last of the site sweep) — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** site sweep item 5, mockup 1, "Yes" to all six as drawn.
- **Share:** across from Back to Shop on every product page. Phone or tablet: its own share menu. Computer: copies the link and says "Link copied". Before: no share link.
- **Rolling numbers:** the shop's piece count, Total sales and Total spent now roll like the prices. The cart total already did; not touched.
- **Saved list:** "↓ $46 lower since you saved it", green. $10 or more only; never for a rise, a sold piece, or a piece saved before this went live (its old price was not kept).
- **Fixed with it:** a saved piece kept the typed price it had on the day it was saved, even after the owner changed it. The list now picks up the new price.
- **No match in the shop:** was one gray line. Now "Nothing like that right now", a button per filter to take it off, Clear filters, Call, and the four newest pieces for sale. English and Spanish.
- **Profit:** Edit item, inside the admin-only box, on a sold piece with My cost filled in: "Sold for $1,600.00 / Profit $…", red "Loss" below cost, "before fees" for eBay / Etsy. Blank until My cost is typed (0 of 162 pieces on 12-25).
- **Messages:** "Mark replied" on customer messages → "✓ Replied Dec 25", press again to undo; also marks read. Without its SQL the button is hidden and Messages works as before.
- **Files:** new `lib/saved-price.ts`, `lib/piece-profit.ts`, `lib/shop-active-filters.ts`, a test, `ShareLink.tsx`, `ShopNoMatch.tsx`, `JustInRow.tsx`, the SQL; changed `shop-page-renderer.tsx`, `ShopFilters.tsx`, `shop-filter-state.ts`, `shop/[id]/page.tsx`, `AppIcon.tsx`, `ListTotal.tsx`, `WishlistContext.tsx`, `WishlistDrawer.tsx`, `AdminShell.tsx`, `MessagesPanel.tsx`, `admin/messages/page.tsx`, `api/admin/messages/route.ts`.
- **Checks:** dev site: Share on a phone size (stubbed share menu) and a computer (link copied); no-match page at 390 and 1280, and 320 in Spanish, no sideways scroll; one filter taken off, the count rolled; a piece saved at its live price, then shown $46 lower. Owner's Chrome: both admin totals rolled; profit, loss and blank on a sold piece (not saved); Mark replied, undo and a failed save with saves stubbed. vitest 261 files / 3144 tests; tsc 0; lint 0 errors (4 old `<img>` warnings); build exit 0, 642 pages (the first try failed on the known Google Fonts download hiccup).
- **Live check 12-25, production, after the push (covers (1) to (11)):** no-match page, chip taken off, rolling count; Share copies the link; Tell me when window opens on a sold piece; a saved piece shows $46 lower (separate test browser); "rings" shows no earrings, Silver shows no gold; Messages 10 × Mark replied; Today closed, opens, nothing waiting; 3 grey Off eBay, no red; Waiting for a piece (0); Total sales changes by period; sale form: Note box, ID on file picture, pick-up bar after a reload, Start fresh clears it. The three SQL files' tables and column answer, closed to the public. Nothing recorded, sent or marked. Not checked: the photo growing (the owner's desk Chrome has motion turned off), swipe and share menu on a phone, a real Mark replied, sign-up or keep-on-delete, the ID box on an order whose customer has an ID.
- **Not checked:** a real phone's share menu; the SQL and a real Mark replied; a typed price change reaching a saved list.
- **To reverse:** each touch stands alone: remove `<ShareLink>`; put plain text back for `<RollingPrice>`; remove the `drop` line in `WishlistDrawer.tsx`; put the one-line message back for `<ShopNoMatch>`; remove the `editingProfit` block; the SQL file names its own undo.

## 2026-12-25 (10) — 📌 "Today" button on admin Products — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** site sweep item 4. Mockup 1 (an open strip) was "way too big on mobile"; mockup 2, "start collapsed and show a small notification flag", approved.
- **Before:** what needed the owner was spread over Orders, Offers and Messages. **After:** a Today button beside Filters, always closed at first, with a red number for everything waiting. No flag = nothing waiting; "!" = it could not check.
- **Opened:** payments to approve and offers to answer first, with the time left (the soonest, when there are several); then to ship, to deliver, waiting for pickup, new messages. Zeros are left out. Below: Sold (dollars, sales) and Bought (receipts only, no dollars) for the Naples day.
- **Added while building:** a "To deliver" line for local delivery orders, which would otherwise be missing.
- **Where the numbers come from:** orders by the same tag the Orders list shows (`orderLineTag`); Sold = the Orders page's Total sales rule (tax and shipping in, eBay / Etsy included); messages = the Messages badge.
- **A line opens its list:** `/admin/orders?waiting=ship` shows only those orders, says "Showing: To ship", and Clear shows all.
- **Checks itself** when the page opens, every minute while the tab is on screen, on coming back to the tab, and when opened.
- **Phone:** Actions, Filters and Today share one row (slightly smaller letters), so the toolbar is no taller.
- **Files:** new `lib/admin-today.ts`, `lib/admin-today-server.ts`, a test, `api/admin/today`, `AdminTodayButton.tsx`; changed `AdminShell.tsx`, `OrdersPanel.tsx`, `admin/orders/page.tsx`, `globals.css`.
- **Checks:** owner's Chrome on the dev site: real numbers (nothing waiting, 1 sale today), then made-up busy numbers; opens closed, flag, Escape, click away, failed check + Try again, the To ship link. Real toolbar drawn at 375 and 320 wide, also with "Actions (12)": one row, no sideways scroll. Signed out = 401. vitest 260 files / 3135 tests; tsc 0; lint 0 errors (4 old `<img>` warnings); build exit 0, 642 pages.
- **Not checked:** a real phone; a real waiting order (there is none now).
- **To reverse:** remove `<AdminTodayButton>` from `AdminShell.tsx` and the `admin-tool-button` block at the end of `globals.css`.

## 2026-12-25 (9) — 🔔 "Tell me when one like this comes in" on sold pieces — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** site sweep item 3, mockup 1. Email wording: "Combo of 3 and 1. 3 remind them that we are emailing since they asked us, and 1 says what it is" → "You asked us to watch for this" above "A gold bracelet just came in" (also the subject).
- **Before:** a sold piece offered Inquire and Call only. **After:** a gold button above them opens a window: a close match ("Gold Cuban link bracelets", or the maker's name) or any ("Any gold bracelet"), email required, first name and cell optional. English and Spanish.
- **Owner's side:** after a piece is saved or marked Available, a bar above Products says "2 people are waiting for one like this": **Email them** / **Not a match**. It names the piece, and comes back after a reload (pieces added after the person asked) until answered. ⛔ Nothing is emailed without the click.
- **Subscribers → "Waiting for a piece"**: who, what they want, the sold piece they asked from, email, cell to call, Waiting / Emailed / Stopped, Remove.
- **Match:** same metal and kind of piece; a close request also needs the same maker, or the same link style when the sold piece had no maker. "Any silver spoon" includes berry spoons; a napkin ring is not a ring.
- **Never twice:** one row per person and piece is claimed before sending. A refused email frees it, says why, and can be pressed again.
- **Stopping:** the email's link stops all of that person's piece alerts. Unsubscribing from the newsletter stops them too. Asking does not add anyone to the newsletter or text deals.
- **Before the SQL runs:** the window says it did not save and to call (239) 404-8505; the tab names the SQL file; no bar.
- **Files:** new `lib/piece-requests.ts`, `lib/piece-requests-server.ts`, `lib/piece-request-email.ts`, two tests, `api/piece-requests` (+ `/stop`), `api/admin/piece-requests`, `TellMeWhenButton.tsx`, `PieceWaitingBar.tsx`, `WaitingForPieceList.tsx`, `PieceStopForm.tsx`; changed `shop/[id]/page.tsx`, `AdminShell.tsx`, `admin/subscribers/page.tsx`, `unsubscribe/page.tsx`, `api/unsubscribe/route.ts`.
- **Checks:** dev site with the save faked: window at 1280 and 375 wide, English and Spanish, bad email, failed save, thank-you, Escape; the real route without its table gives the "call us" message. Owner's Chrome: the bar with made-up people (one email failing, both sent, Not a match) and the tab with made-up rows. The email drawn in both languages. Tests: sends once each even on two clicks at once, never to a stopped person, never for a sold piece. vitest 259 files / 3128 tests; tsc 0; lint 0 errors (4 old `<img>` warnings); build exit 0, 641 pages. Bar and list also drawn at 375 wide with the built styles.
- **Not checked:** a real sign-up, a real email and the stop link end to end (need the SQL); a real phone.
- **To reverse:** remove `<TellMeWhenButton>` from `shop/[id]/page.tsx` and `<PieceWaitingBar>` from `AdminShell.tsx`. The table can stay.

## 2026-12-25 (8) — 💍 Card photo grows into the product page, shrinks back on Back to Shop — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** site sweep item 2, mockup 1 (A 0.5 / B 0.7 / C 1.0 s): "Build the 0.7 second one".
- **Before:** the shop vanished, then the product page faded in (0.62 s). **After:** the tapped card's photo grows into its place in 0.7 s while the shop fades out and the page fades in around it; the header stays still. Back to Shop shrinks it into its card, at the same spot.
- **Back to Shop is faster too:** straight after opening a piece from the shop, the link now steps back in the browser's history (as the Back button does) instead of loading the shop again behind the gray placeholder. Otherwise it works as before.
- **Plain page change as before:** reduce motion, browsers without view transitions, the browser's own Back / iPhone edge swipe, list view, the photo scrolled out of view, a product page not opened from the shop.
- **Files:** new `lib/photo-travel.ts` (+ test); `ProductCard.tsx`, `ProductImageGallery.tsx`, `ProductBackLink.tsx`, `ShopNavigationProgress.tsx` (`ShopScrollRestoration`), `CustomerReveal.tsx` (no entrance fade on an arriving photo), `shop/[id]/page.tsx`, `globals.css` ("Card photo ⇄ item page").
- **Checks:** production build in headless Chrome at 1440 and 390 wide, slowed down frame by frame, both ways: photo starts and lands on the exact card / frame box, list back at the same scroll spot. Also Spanish + a metal filter, slow connection, photo off screen, direct visit, reduce motion, browser Back, view switch; no page errors. vitest 257 files / 3113 tests; tsc 0; lint 0 errors (4 old `<img>` warnings); build exit 0, 638 pages.
- **Not checked:** Safari / a real iPhone.
- **To reverse:** in `lib/photo-travel.ts` make `canTravel()` return false (motion off everywhere). The history step is the `wasOpenedFromShop` branch in `ProductBackLink.tsx`.

## 2026-12-25 (7) — 🧾 Sale "Pick up where you left off?" · 👆 full-screen photo swipe · 🩶 "Off eBay" tag — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** site sweep batch 1, mockup 1: "Yes, build all three as drawn".
- **In-store sale. Before:** a refresh or wrong click lost everything typed. **After:** the form saves itself in that browser; coming back shows a gold bar with Start fresh / Pick up. Gone when the sale is recorded, on Clear, Start fresh, sign-out, or after 24 hours. Not used by ✎ Edit order, Remote or Trade-in.
- Never kept: item photos, the certificate photo, the ID on file. After Pick up the form says which photos to add again, and names a listed piece that is no longer for sale.
- **Added while building:** if the page closed after Record was pressed and before the answer, the bar says to check Orders first, so a sale is not entered twice.
- **Photo viewer. Before:** arrows and small photos only. **After:** a sideways swipe changes the photo. While pinch-zoomed, a finger moves around the photo instead.
- **Products list. Before:** #83, #84 and #151 showed red "Error / Price failed" although they are kept off eBay on purpose. **After:** one grey "Off eBay". Only when eBay holds no listing number for the piece.
- **Files:** new `lib/in-store-sale-keep.ts`, `lib/kept-sale-storage.ts`, `components/admin/instant-sale/KeptSaleBar.tsx`, two tests; changed `InStoreSaleForm.tsx`, `SaleItemsEditor.tsx` (`saleItemsFromDraft`, moved from `RemoteSaleForm.tsx`), `AdminShell.tsx`, `AdminHeader.tsx`, `SignOutButton.tsx`, `lib/ebay/guards.ts`, `lib/photo-swipe.ts`, `ProductImageGallery.tsx`, `photo-swipe.test.ts`.
- **Checks:** Chrome on the dev site, nothing recorded (save call faked): keep, reload, Pick up, Start fresh, a failed record, a good record, an unanswered record; the three grey tags, 0 red left; swipe next / back / up-down with made-up touches, a tap beside the photo still closes. A listed piece came back, one no longer for sale was named. Bar at 390px wide. vitest 256 files / 3106 tests; tsc 0; lint 0 errors (4 old `<img>` warnings); build exit 0, 638 pages.
- **Not checked:** a real phone (swipe, pinch), a Remote draft reopened in Chrome after the shared code moved.
- **To reverse:** remove `<KeptSaleBar>` and the two keep effects from `InStoreSaleForm.tsx`; the lightbox effect in `ProductImageGallery.tsx`; the two `isKeptOffEbay` branches in `AdminShell.tsx`.

## 2026-12-25 (6) — 🗑️ Erase an ID kept from a deleted receipt — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** mockup 3 approved, "Builds the erase link and confirmation as drawn on all three screens, then stages it".
- **Before:** an ID kept from a deleted receipt could only be erased in Supabase. **After:** "View larger" on the In-store sale, Remote sale and order page has a red "Erase this photo" / "Erase this fingerprint" link; it asks first in the same window, erases that one picture for good, says so, and shows what is left (an older one takes its place if there is one).
- Only for kept pictures. One on a receipt that still exists has no erase link; the window names the receipt to open (a void receipt is frozen, so it says deleting it is the only way).
- The site checks the picture is really gone from storage before it says erased.
- **Files:** `components/admin/IdOnFileBox.tsx`, new route `api/admin/customer-id-files/[id]`, `lib/customer-id-keep-server.ts` (`eraseKeptPicture`), `lib/customer-id-file.ts`, `sale-customer-pick.ts`, the two sale forms, `OrderDetailPanel.tsx`, the test.
- **Checks:** Chrome on the dev site: In-store with the erase call intercepted (question, failure message, success, box left with the fingerprint); order page shows the receipt note and no erase link. Remote uses the same box, not opened this time. vitest 254 files / 3095 tests; tsc 0; lint 0 errors (4 old `<img>` warnings); build exit 0, 638 pages.
- **Not checked:** a real erase (needs the SQL and a kept ID), a phone.
- **To reverse:** remove the `kept` branch under the picture in `IdOnFileBox.tsx` and the route folder.

## 2026-12-25 (5) — 🪪 ID photo + fingerprint on the sale forms and the order page; kept when a receipt is deleted — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** one list for sellers and buyers, their ID photo and fingerprint shown on the order form and on the reopened order, never on a customer's copy. Mockups 1 and 2 approved: "Build both. Sale form, order page, search tag and keep-on-delete, all as drawn".
- **🔴 SQL:** `supabase/customer-id-files-2026-12.sql` (new admin-only table `customer_id_files`). Before it runs everything works except keeping an ID on a delete: that shows a message and deletes nothing.
- **Before:** the search list was already shared, but the pictures showed only on the buy form, only from the newest receipt; deleting a receipt erased them for good (this is how one customer's only ID photo was lost on 12-25).
- **After:** (1) In-store and Remote sale: an "ID on file" box under the picked customer, click to enlarge, view only. (2) Order page: the same box in the Customer block, past and website orders too, matched by phone or email only. (3) Search list: "ID on file" tag; a busy row wraps to a second line instead of being cut off. (4) The newest picture of each kind is used, void receipts included; the buy form takes the photo and the fingerprint from different receipts when needed. (5) Deleting a receipt: "Keep the ID photo … on file", ticked each time; unticked erases as before. (6) A pick also fills the sale's mailing address, seen once "Add a mailing address" or Ship is chosen; never from a gift order.
- **Rule change in the list:** two records with the same name but different phones (or emails) are now two people. Before, the name alone joined them, which could have shown the wrong person's ID.
- **Files:** new `lib/customer-id-file.ts` (+ test), `lib/customer-id-keep-server.ts`, `components/admin/IdOnFileBox.tsx`; changed `lib/customer-lookup.ts`, `lib/customer-lookup-server.ts`, `lib/customer-fill.ts`, `CustomerPicker.tsx`, `sale-customer-pick.ts`, `InStoreSaleForm.tsx`, `RemoteSaleForm.tsx`, `OrderDetailPanel.tsx`, `admin/orders/[id]/page.tsx`, `BuyReceiptForm.tsx`, `BuyReceiptLog.tsx`, `buy-receipt-client.ts`, routes `buy-receipts/[id]` and `[id]/copy-pictures`.
- **Checks:** Chrome on the dev site, nothing saved or deleted: In-store and Remote pick (both pictures, address filled, Clear empties all), larger view, a real order, its print and invoice pages without the ID, the Delete window opened and closed, the buy form pick. Phone layout checked at 308px block width, not on a phone. vitest 254 files / 3092 tests; tsc 0; lint 0 errors (4 old `<img>` warnings); build exit 0, 638 pages.
- **Not checked:** a real keep-on-delete and copying a kept picture to a new receipt (both need the SQL and a real receipt; covered by tests with a stand-in database only).
- **To reverse:** remove `<IdOnFileBox>` from the three screens and the tick box from `BuyReceiptLog.tsx`; the table can stay.

## 2026-12-25 (4) — 📝 Sale "Note" box wraps and grows — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** the Note (optional) box under "Paid by" should wrap and get bigger when the text does not fit.
- **Before:** a single-line box; a long note ran out of sight. **After:** one line tall like the other boxes, grows with the text, shrinks back. Still 300 characters.
- Enter no longer records the sale from this box; pasted line breaks become spaces (the note stays one line of text on the order).
- **Files:** new `components/admin/instant-sale/SaleNoteField.tsx`; used by `InStoreSaleForm.tsx` and `TradeInSaleForm.tsx` (same box). Remote sale has no such box.
- **Checks:** In-store form on the dev site in Chrome, nothing recorded: 44px empty and short (same as the Email box), 65px at 229 characters, 149px when 300px wide, back to 44px when cleared, never clipped. Trade-in screen not opened. vitest 253 files / 3079 tests; tsc 0; lint 0 errors (4 old `<img>` warnings); build exit 0, 638 pages.
- **To reverse:** put `<input className="form-field" … maxLength={300} />` back in both forms and delete the new file.

## 2026-12-25 (3) — 🏷️ Nine item records corrected (LIVE) + listing assistant learns brand and color — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** "correct all of them, and amend the AI assistant prompt to educate it on how to better handle these inputs in the future."
- **Records, live since 12-25** (through `PUT /api/admin/products/fields`; before → after): brand #15 Navajo → Len Adakai; #62, #63, #64 Taxco → blank; #85 Peru → blank; #91 Roman glass → blank; #120 Thailand → blank; color #12, #27 Yellow Gold → Bicolor Gold. A before / after comparison of every public record shows only these nine fields changed. Blank brand reads "Unbranded" on eBay.
- **Cause:** the prompt itself told the assistant to use Taxco, Navajo, Bali and Siam as brands; it said nothing about two-color pieces.
- **Prompt `product-listing-fill-v21`:** a brand is a person or company, never a place, people, style, material or registry code (those go in the title and description); two gold colors = Bicolor Gold, even when the note says only "yellow gold"; white prongs do not count; silver with gold accents stays Silver; link types use the shop's own names; men's / ladies' is never Unisex.
- **Settled in code, because the model was not reliable:** a silver piece can never get a gold color; a NEW title for a bicolor piece says "Two-Tone Gold", a title already on the form is never touched (`alignTitleWithMetalColor`).
- **Also:** the hidden Quick Fill text no longer says Bicolor Gold appears under Silver.
- **Files:** `lib/ai-product-provider.ts`, `lib/ai-product-schema.ts`, its test, `lib/admin-settings.ts`, `app/api/admin/ai-product-fill/route.ts`.
- **Checks:** the real assistant on the dev site, nothing saved, photos of #15, #27, #62, #91, #131 plus text-only notes. Final wording: #131 four times, a white-prong ring and Taxco, all right; Navajo, Roman glass and #27 right on the wording just before. Peru right on the first wording only. vitest 253 files / 3079 tests (two halves); lint 0 errors (4 old `<img>` warnings); tsc 0; build exit 0, 638 pages.
- **Known:** "a sapphire in a white gold head" gave Bicolor Gold; the note names two golds.
- **To reverse:** put the old brand / color back on the items (listed above); prompt = v20's `brand`, `metal_variant`, `chain_type`, `gender` lines.

## 2026-12-25 (2) — 🔎 Shop search matches whole words; every filter walked through — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** "walk through all the filters and make sure nothing else is misrepresented like that and all the filter results are accurate."
- **Fixed, the search box.** It looked for the typed letters anywhere, as one phrase. **Before (for sale):** "rings" = 6 earrings and no rings; "ring" included every pair of earrings; "pin" = a pineapple pendant; "cartier ring", "14k bracelet", "sterling spoon" = nothing. **After:** every word must be there, in any order, as a whole word; plurals and accents do not matter; a part-typed word matches word starts. It also reads the item type in both languages, and "pin" finds brooches.
- **Everything else was right:** metal, color, purity, gender, item type, category, link type, length, width, brand, era, price range, sorting and status.
- **Left as is:** "ring" also finds napkin rings (#52, #104) and the "Bar & Ring Link" necklace (#151); "gold" finds #52 (gold-washed inside): the words are in their titles. A piece dated on an era's edge (e.g. 2000) shows in both eras; the slider shows both years. #6, #12 and #7 match a link type by their tags on purpose.
- **Records that look wrong, NOT changed (live data, owner's call):** see `TASKS.md` 2026-12-25 (2).
- **Files:** `lib/shop-filter-state.ts` (new `matchShopSearch`), its test, `app/[locale]/shop/(list)/shop-page-renderer.tsx` (`getShopSearchText`).
- **Checks:** all 159 public records compared with their own title, tags and description; 298 filter views against the records (only #6/#12 and #7 differ, as above); 7 price ranges and 7 sorts; 31 searches, 3 Spanish; Chrome on the dev site: the real controls operated one by one and in combinations, counts equal to the records. vitest 253 files / 3075 tests (two halves, 1690 + 1385); lint 0 errors (4 old `<img>` warnings); tsc 0; build exit 0.
- **Not checked:** dragging the price handles (the Min / Max boxes were used), a phone, production.
- **To reverse:** in `shop-page-renderer.tsx` replace the `searchHits` lines with a plain "text includes query" test.

## 2026-12-25 (1) — 🔎 Shop filters: gold no longer shows under Silver — ✅ LIVE 12-25 (pushed, SQL run)

- **Owner:** "sorted the items to only show silver, and several gold items showed up near the end of the list … check our filters … let's fix it."
- **Cause:** a June 2026 rule put every Bicolor Gold piece under both Gold and Silver. Bicolor gold is white + yellow gold, no silver in it. Four pieces for sale: #89, #131, #147, #149.
- **Before:** Metal = Silver showed 30 for sale, 4 of them gold (checked on production). **After:** 26, all silver. Gold is unchanged (31, the four included). Silver pieces with gold accents (e.g. #19) stay under Silver.
- **Second fix, found by the sweep:** Link Type "Box Link" missed pieces recorded as just "Box" (sold #36). "Box" and "Box link" now count as the same.
- **Files:** `lib/shop-filter-state.ts` (new `productMatchesShopMetal`), its test, `app/[locale]/shop/(list)/shop-page-renderer.tsx`.
- **Checks:** dev shop against the product records, 298 filter views (149 choices, for sale and sold: metal, color, purity, category, item type, gender, brand, link type, width, length, one year range). All match except two sold necklace views, which match on the item's tags on purpose (#6, #12 Cuban; #7 Oval). Not swept: price slider, search box. Chrome on the dev site: Silver = 26, no gold. vitest 253 files / 3073 tests (two halves, 1688 + 1385); lint 0 errors (4 old `<img>` warnings); tsc 0; build exit 0.
- **To reverse:** in `queryShopCatalog` and `productMatchesShopMetal`, let `bicolor_gold` count as silver again.

## 2026-12-23 (6) — 🛍️ Google product list: age group, color and gender — LIVE 2026-12-24; no SQL, no env vars

- **Production check 2026-12-24** (owner: "pushed and deployed, use chrome to check production"): live `/api/merchant-feed` = 200, 57 items, 38 with all three fields, 0 partial, 19 with none; #84 = male; #158/#159/#160 = Pearl/Gold. `?channel=meta` = 200, 57 items, 0 with the fields. Not yet known: Google accepting them (next pickup is midnight Dec 25).

- **Owner:** "yes, add the age group, color and gender" (Merchant Center warned on 38 items, see (5)).
- **Before:** the Google feed sent none of the three. **After:** worn pieces only (jewelry, watches, cufflinks) send `age_group` adult, `gender` unisex, `color` from the item's metal (Gold, White Gold, Rose Gold, Silver, Platinum; two colors joined with "/"). Tableware, boxes, coins and bullion send none.
- **Two exceptions, so Google never contradicts the title:** "Men's" / "Ladies'" in the title sends male / female (#84); a pearl strand "with … clasp" sends Pearl/Gold, not the clasp's color (#158, #159, #160). Unknown metal = no color.
- **The Instagram / Facebook list (`?channel=meta`) is unchanged.**
- **Files:** new `lib/google-feed-attributes.ts`, `lib/__tests__/google-feed-attributes.test.ts`; `app/api/merchant-feed/route.ts`.
- **Checks:** dev feed against the live feed, 57 items each: 38 with the new fields (the number Google flagged), 19 without, every other field except the live price identical; Meta feed identical. vitest 253 files / 3072 tests; lint 0 errors (4 old `<img>` warnings); tsc 0; build exit 0.
- **Not checked:** Google accepting the values; only visible after the push and the next midnight pickup.
- **To reverse:** remove the `worn` lines and the import in the feed route, delete the two new files.

## 2026-12-23 (5) — 🛍️ Google Merchant Center check: 57/57 approved — docs only, nothing changed

- **Owner:** "yes, check Merchant Center for rejected items". Read-only, account 5836867944 (sign-in info@surettesystems.com).
- **57 Approved · 0 Limited · 0 Not approved · 0 Under review;** none rejected in the last 28 days. Feed picked up 12-23 00:00 EST, 57 products, same as the live feed.
- **Clicks, last 28 days:** 220 (+2.8%).
- **Warnings only (items still show):** missing age group / color / gender on 38 items; the feed does not send them.
- **Store quality "Fair" (was "Good" on 10-25):** shipping cost Low (average $71.05), return cost "Incomplete" (the policy there is defects only).
- **Shipping price table = `checkout-shipping.ts` Standard tiers, every row.** Delivery speed there is "UPS 2nd Day Air" for all items, but pieces of $5,000 and up go by Registered Mail (site: 2-10 business days), so Google can show too fast a date on those. Not changed.
- ⛔ Still never click "Add all products found" (57).

## 2026-12-23 (4) — 🔎 Google "pages not indexed" emails investigated — docs only, no code change

- **Owner:** four Search Console emails on 12-22 evening. All four are ONE new reason, "Duplicate, Google chose different canonical than user": two properties, each with an "all pages" and a "sitemap" email.
- **Affected: 1 page, `/es/estate-services`,** last crawled Aug 19. URL Inspection says Google-selected canonical = "Same as user-declared", so Google's own data disagrees with the label. The live page is correct: 200, own canonical, en/es/x-default hreflang, Spanish title / description / H1, in the sitemap. `/estate-services` (English) is indexed.
- **Report (data to 12-20):** 298 indexed (241 on 09-07), 340 not indexed. Noindex 87 (72 are `/offer/`, rest legal / account / order-lookup, on purpose); Crawled not indexed 126 (99 are `/contact?item=`, moved over from "Alternate page"); Alternate 58 (contact / shop query URLs); Redirect 41 (`/en/...`, old addresses); 404 12 (deleted items, stray text); Discovered 14 (new items not visited yet, 6 English + 8 Spanish). Sitemap: Success, read 12-22, 186 pages.
- **Nothing to fix in code.** Owner: "Yes, submit" → Request Indexing sent 12-23 for `/es/estate-services` and the new English items #142, #150, #158, #159, #160 (#161 is sold); all six answered "Indexing requested". #142, #150 and #159 already read "URL is on Google" that evening.
- **Not checked:** the URL behind the one "Blocked by robots.txt" row (already Passed on the main property).

## 2026-12-23 (3) — 📦 Orders: one row per order, opens on a click — ✅ LIVE 2026-12-23 (pushed, checked on production); no SQL, no env vars

- **Owner:** "compress each order into a single line accordion" (orders were very tall on the phone). Then "shrink the name … include a one-liner of … the first item they bought". Mockups 1–3 → **A, item under the name**. First phones only, then "also apply this new format to the computer view" and tablet.
- **Before:** phones: a full card per order (about 420 px each). Tablet / computer: a 10-column table; a row click went straight into the order.
- **After, every screen:** one row (52 px on phones, 56 px wider): date (year only when not this one), customer, first item with "+N more", total, arrow. A click opens the card under it with View Order and Delete Order; several can be open. Open rows are kept on the history entry, so Back from an order and a refresh find them open, at the same scroll place.
- **Tag beside the name only when needed:** To ship / For pickup / To deliver, Unpaid / Failed / Review (held), or gray Refunded / Cancelled / Not charged.
- **eBay / Etsy rows:** the chip in place of the customer (no buyer data), then the item. Their tick box is inside the opened card; "Select all eBay / Etsy" stays above the list. In the Recycle Bin the tick boxes are on the rows.
- **Added beyond the mockup:** the opened card lists each item's full title instead of "1 item", because a closed row can cut the title short.
- **Files:** new `components/admin/OrderLines.tsx`, `lib/order-line.ts`, `lib/__tests__/order-line.test.ts`; `components/admin/OrdersPanel.tsx` (table and its row parts removed).
- **Checks:** vitest 252 files / 3065 tests (two shards, 1681 + 1384); lint 0 errors (4 old `<img>` warnings); tsc 0; build exit 0. Owner's Chrome on the dev site, 52 real orders, read-only: rows add up to Total sales ($78,218.42); Back kept the open rows and the scroll place; Recycle Bin 22 rows, tick works while closed; no console errors. Made-up orders at 320 / 390 / 820 / 1024 px: nothing cut or wider than the page (temporary page removed).
- **Production check (owner: "use chrome to check production"), read-only:** 52 rows; Last 30 days, This month, Last month and All time each equal the add-up of the rows; every row 56 px; Back kept the open rows and the scroll place; Recycle Bin 22 rows, tick works while closed; no console errors.
- **Not checked:** a real iPhone or iPad; pressing Delete / Restore for real.
- **To reverse:** restore `OrdersPanel.tsx` from before this entry and delete the three new files.

## 2026-12-23 (2) — ✅ Production check of 2026-12-22 (3), (4) and 2026-12-23 (1) — docs only

- **Owner:** "pushed and deployed, use chrome to check production". Read-only on naplesestatejewelry.com; nothing saved.
- **Orders (1), signed in as the owner, 51 real sales:** all time, last 30 days, all 6 months and the whole year equal a separate add-up of the rows; Back from an order keeps the month and total; the Recycle Bin has the buttons and no total; search box 460 px.
- **Buy Receipts Log (4):** each Show button changes the total; 117 receipts all time, the same figures as the preview.
- **Thumbnail strip (3), item #54, simulated phones 375 / 390 / 440 px:** 4.0 px clear on both sides before any press and after 4 presses.
- **Chrome's "tab using resources" alert (owner, shop tab, same day):** not reproduced. Live /shop idle 0.6% CPU; memory flat over 24 price updates and 18 filter changes. Likely this PC being busy with builds and tests; no code change.
- **Not checked:** a real iPhone.

## 2026-12-23 (1) — 📦 Orders: period filters + "Total sales" — ✅ LIVE 2026-12-23 (pushed, checked on production); no SQL, no env vars

- **Owner:** "lets add the same filters to the orders page". Mockup 1, A (filters only) or B (filters + total) → "Filters + total … paid orders only".
- **Before:** search + Payment / Fulfillment / Order drop-downs, no dates, no total; the choices were lost when an order was opened.
- **After:** one filter box: search, the three drop-downs (and Payment review, Clear), and the Log's Show row: All time / Last 30 days / This month / Last month / Pick a month. It goes by the date in the list (order placed; eBay / Etsy item sold), in Naples days, in the Recycle Bin too. Back from an order returns to the same choices (kept on the history entry, never in the address).
- **Total sales** under the list (not in the Recycle Bin): paid orders the filters match. Partial refunds are taken off. Unpaid, held, cancelled and refunded orders are not added in and are counted in a small line. Site orders at their full total (tax, shipping, trade-in credit included); eBay / Etsy at the item price. Sales, not profit.
- **Shared parts:** the Log's buttons and total band moved to `components/admin/PeriodButtons.tsx` and `ListTotal.tsx`; the Log looks and works as before.
- **Every row is read:** orders and marketplace sales were capped at 1,000 rows by one request; `lib/read-all-rows.ts` now asks until the end, so the total can never be quietly short.
- **Code:** `lib/orders-list-total.ts` + `lib/read-all-rows.ts` (new), `lib/__tests__/orders-list-total.test.ts` (new, 6 tests), `lib/buy-receipt-periods.ts` (`isInBuyReceiptPeriod`), `lib/marketplace-sale-records-server.ts`, `components/admin/OrdersPanel.tsx`, `admin/orders/page.tsx`, `BuyReceiptLogFilters.tsx`, `BuyReceiptLogTotal.tsx`.
- **Verified:** read-only on the dev site signed in as the owner in Chrome (51 real sales): all time, last 30 days, each of the 6 months and the whole year equal a separate add-up of the rows; Back from an order keeps the month; the Recycle Bin filters and shows no total; the Log still works. Made-up orders in headless Chrome at 1280 / 800 / 390 px (unpaid, held, cancelled, refunded, partial refund, empty result, Clear, Payment review; no sideways overflow, no console errors; temporary page removed). Full: `npx vitest run` 251 files / 3059 ✅ (two halves); `npm run lint` 0 errors (4 old warnings); `npx tsc --noEmit` exit 0; `npm run build` exit 0.
- **Not checked:** a real unpaid, held, cancelled or refunded order (none in the list right now), the owner's iPhone.
- **To reverse:** in `OrdersPanel.tsx` drop `<PeriodButtons>`, `<ListTotal>` and `period`; the shared parts stay for the Log.

## 2026-12-22 (4) — 🧾 Buy Receipts Log: "Total spent" + period filters — ✅ LIVE 2026-12-23 (pushed, checked on production); no SQL, no env vars

- **Owner:** a total at the bottom of the Log for the entire list, and a filters area for the last 30 days or particular months. Mockup 1 → "Build it … exactly as in the mockup, with no custom dates".
- **Before:** search + "Not in FinderPawn yet" only; no total anywhere.
- **After:** one filter box above the list: search, FinderPawn tick, and Show: All time / Last 30 days / This month / Last month / Pick a month (every month since the first receipt, then whole years). All of them work together. Under the list: **Total spent** for every match on every page. Void receipts and drafts are not added in and are counted in a small line; trade-in credit is included, with its share shown when there is any. The Log still opens on All time.
- **Days are Naples days** (Eastern, both clock changes handled); 30 days includes today.
- **Code:** `lib/buy-receipt-periods.ts` (new); `lib/buy-receipt-log.ts` (`period`, `summary`, `loadFirstBuyReceiptDay`); `components/admin/buy-receipts/BuyReceiptLogFilters.tsx` + `BuyReceiptLogTotal.tsx` (new); `BuyReceiptLog.tsx`; `admin/buy-receipts/log/page.tsx`; `lib/__tests__/buy-receipt-log.test.ts` (+5 tests).
- **Verified:** real components with made-up receipts in headless Chrome at 1280 and 390 px (every button, search, empty result, paging; no console errors; temporary page removed). Read-only on the dev site signed in as the owner in Chrome (real receipts): for all 7 periods the total equals a separate add-up of the rows across all pages. Full: `npx vitest run` 250 files / 3053 ✅ (two halves); `npm run lint` 0 errors (4 old warnings); `npx tsc --noEmit` exit 0; `npm run build` exit 0.
- **Not checked:** a real void receipt or draft (none exist right now; covered by tests), the owner's iPhone.
- **To reverse:** restore the old search row in `BuyReceiptLog.tsx`, drop `<BuyReceiptLogTotal>`, and remove `period` / `summary` from `buy-receipt-log.ts`.

## 2026-12-22 (3) — 📱 Cut-off right thumbnail: REAL cause found (page entrance animation) + strip a little wider — ✅ LIVE 2026-12-23 (pushed, checked on production); no SQL, no env vars

- **Owner:** "The thumbnail is still cut off. It looks exactly the same … the strip … just needs to be a little bit wider".
- **Cause (corrects 2026-12-21 (12) and 2026-12-22 (1), which blamed Safari's scrolling):** the owner's screenshot, re-measured, shows the strip centred, its first frame exactly lined up, and **278 px wide instead of 280**. While a page opens, the entrance animation (`[data-customer-reveal]` in `globals.css`) draws the content at `scale(0.992)`. The strip was fitted at that moment from `getBoundingClientRect()`, which returns DRAWN sizes: 280 × 0.992 = 277.8. An arrow press fitted it again at full size, which is why every earlier test (all after presses) read 0.0 px.
- **Reproduced on production in desk Chrome** by holding the page at that scale while the strip was fitted: 440 px phone = strip 277.8, last frame cut 2.25 px; 375 and 390 px phones = 206.3, cut 1.67 px. So not only iPhones.
- **After:** the strip is fitted and scrolled from layout sizes (`offsetWidth` / `offsetLeft` / computed width), which ignore the animation. The page strip also has 4 px of spare room at each end (288 px for 4 frames; the arrows sit 4 px further out), so a border is never right on the cutting edge. Same experiment on the new code: 4.0 px clear on both sides at 375 / 390 / 440, after 4 presses and after 15 fast ones.
- **Removed:** the 2026-12-22 (1) rest check (`lib/thumbnail-rest-check.ts` + its test and calls), built on the wrong theory.
- **Code:** `components/shop/ProductImageGallery.tsx` (`measureThumbnailCard`, `positionThumbnailPair`, `fitWholeThumbnailCards`, `PAGE_STRIP_INLINE_PADDING` + `px-1`); `lib/__tests__/product-gallery-fit-scroll.test.ts` (+2 tests).
- **Verified (dev, nothing saved):** the experiment above; full: `npx vitest run` 250 files / 3048 ✅; `npx tsc --noEmit` exit 0; `npm run lint` 0 errors (4 old warnings); `npm run build` exit 0, 638/638; `.next` removed after.
- **Not checked:** the owner's iPhone. The full-screen viewer shares the code (not re-tried).
- **To reverse:** in `ProductImageGallery.tsx` measure with client rects again, drop `PAGE_STRIP_INLINE_PADDING` and `px-1`; drop the 2 tests.

## 2026-12-22 (2) — ✅ Production check of 2026-12-21 (11), (12) and 2026-12-22 (1) — docs only

- **Owner:** "Pushed and deployed, use Chrome to check production". Checked on naplesestatejewelry.com, item #54, desk Chrome (reduce motion off), nothing saved or added to the cart.
- **Photo fade (12):** 4 single presses + 6 presses 70 ms apart: 0 blank frames, new photo 0 → 1 over the old one, 1 photo left at the end. Full-screen viewer, 4 presses: 0 blank frames.
- **Thumbnail rest check (12-22 (1)):** strip at the iPhone's 280 px: 4 next, 6 fast, 5 back all 0.0 px off; pushed 2 px short during a move → back to 0.0; simulated touch shows the step aside and back (648 → 647 → 648). Full-screen viewer strip (440 px): 0.0 px off on 4 presses.
- **Sticky bar (11):** 8 px before the midpoint hidden, 4 px after in; still in at the very bottom, footer bottom 1208 = bar top 1208.
- **Not checked:** a real iPhone (`TASKS.md` (12) steps 2–3, (9) step 2).

## 2026-12-22 (1) — 📱 Cut-off right thumbnail on iPhone: the strip checks its own resting place — ✅ LIVE (pushed + checked 2026-12-22); no SQL, no env vars

- **Owner:** "Yes, build the iPhone thumbnail fix" (the finding is in 2026-12-21 (12): on the iPhone the strip stops ~2 px short of a whole frame after an arrow press; Chrome lands exactly).
- **Before:** the arrows moved the strip and trusted the browser to stop where it was told.
- **After:** 0.12 s after ANY move of the strip (arrow, thumbnail click, wrap-around, page load, resize, the glide after a finger swipe) it measures where the frames sit and, if it is off a whole frame by 0.5 px or more, puts it on the nearest one. On touch screens it also always steps 1 px aside and back on the next frame, because Safari may report the right place while showing an older one: measuring cannot see that, and setting the same number again is ignored. A second, measure-only look follows at 0.4 s. A finger, the wheel or a new move cancels the check, so it never fights the shopper. Page strip and full-screen viewer strip.
- **The exact Safari cause is NOT proven** (it can't be reproduced on this PC); the fix covers both ways it could happen.
- **Code:** `lib/thumbnail-rest-check.ts` (new); `components/shop/ProductImageGallery.tsx` (calls it at the end of every move in `positionThumbnailPair` and `settleThumbnailTrack`; cancels in `cancelThumbnailTrackAnimation`, on wheel, touch and unmount); `lib/__tests__/thumbnail-rest-check.test.ts` (new, 6 tests).
- **Verified (dev, nothing saved; desk Chrome, #54, strip at the iPhone's 280 px):** mouse path AND a simulated touch path: 5 next, 7 back, 20 fast presses all 0.0 px off; strip pushed 2 px short during a move → back to 0.0; simulated swipe left 2 px short → 0.0 (touch run). Touch trace shows the step aside and back: 1008 → 1007 → 1008, one frame. Full: `npx vitest run` 251 files / 3052 ✅; `npx tsc --noEmit` exit 0; `npm run lint` 0 errors (4 old warnings); `npm run build` exit 0, 638/638; `.next` removed after.
- **Not checked:** a real iPhone — the only place that can confirm it (TASKS (12) step 3). The full-screen viewer's strip was not tried separately (same code).
- **To reverse:** remove the `scheduleThumbnailRestCheck` / `cancelThumbnailRestCheck` calls and import from `ProductImageGallery.tsx`; delete `thumbnail-rest-check.ts` and its test.

## 2026-12-21 (12) — 🖼️ Product photo: smooth fade between photos (no flash) + cut-off thumbnail investigated — ✅ LIVE (pushed + checked 2026-12-22); no SQL, no env vars

- **Owner (iPhone screenshot of #54, the tazza set):** clicking the arrows by the thumbnails makes "the big photo shown flash and kind of stutter … make it just do a smooth fade into each new photo". Also: the far-right thumbnail's right edge is still cut off — investigate why and how to fix it.
- **Cause of the flash (measured frame by frame in desk Chrome):** the old 280 ms fade started the moment the arrow was pressed, before the new photo had downloaded, and the old photo was removed by a fixed 320 ms timer. The new photo arrived at about 300–370 ms, so for a moment there was an empty frame (one blank frame measured at 361 ms), then the photo popped in. On a phone over 5G the downloads are slower, so the blank flash is longer.
- **After:** new `components/shop/CrossFadeImage.tsx` + `lib/cross-fade-layers.ts`. The photo on screen **stays until the next one has fully loaded**, then the next one fades in over it (0.42 s ease-in-out) and the old one is removed. Fast clicking drops photos that never arrived, so nothing queues up. Once the shopper starts moving through the photos, the photos either side are fetched quietly in the background, so the next press is usually instant. Used for the page photo AND the full-screen viewer. Reduce motion = no fade (a plain swap, still no blank frame). The first photo never fades (no change to page load).
- **Two traps found while building (both in the code comments):** (1) a photo already in the browser cache loads before the page ever paints it invisible, so a CSS *transition* had nothing to fade from — it is an *animation* (`.cross-fade-image-in`) instead; (2) on the FIRST click after the page loaded, a React state updater was applied to the list from before the new photo was added, which dropped the new photo — the load/settle steps now build on the latest rendered list (`layersRef`).
- **Code:** `components/shop/CrossFadeImage.tsx` (new); `lib/cross-fade-layers.ts` (new, the layer list rules); `components/shop/ProductImageGallery.tsx` (main frame + viewer use `CrossFadeImage`; removed `prevImage` / `lastActive` / the 320 ms timer); `app/globals.css` (`.cross-fade-image-in` replaces `.product-gallery-fade-in`); `lib/__tests__/cross-fade-layers.test.ts` (new, 3 tests).
- **Verified (dev, nothing saved; desk Chrome, real timing, #54, every frame sampled):** 4 arrow presses in a row incl. the first — 0 blank frames each; old photo at full strength the whole time, new one 0 → 0.06 → 0.36 → 0.78 → 1.0 over ~420 ms, old one removed at ~530 ms. 6 presses 70 ms apart: 0 blank frames, list back to 1 photo, landed on photo 7. Full-screen viewer: 0 blank frames, old photo held while the next loads. Full: `npx vitest run` 250 files / 3046 ✅; `npx tsc --noEmit` exit 0; `npm run lint` 0 errors (4 old warnings); `npm run build` exit 0, 638/638; `.next` removed after.
- **Cut-off thumbnail — investigated, NOT changed yet:** the owner's screenshot (iPhone, 440 px wide, 4 thumbnails) measured pixel by pixel: frame 4's right edge is cut by ~2 CSS px — its whole border — and frame 1 sits ~1–2 px in from the strip's left edge. So the strip came to rest ~2 px short of a whole-frame position; the strip width itself is right (4 × 64 + 3 × 8 = 280). In desk Chrome at the same strip width (row narrowed to the iPhone's 408 px), 5 slow presses, 8 fast, 20 very fast and 7 fast back presses ALL landed exactly on whole frames (0.0 px cut every time). So the width math and the arrow math are right, and the leftover cut happens only in iPhone Safari (memory: Chromium cannot reproduce WebKit scroll behaviour). Proposed fix in `TASKS.md` block 2026-12-21 (12).
- **Not checked:** a real iPhone (TASKS (12) step 2).
- **To reverse:** in `ProductImageGallery.tsx` put back the `fadingFrom` + `current` `<Image>` pairs, the `prevImage` / `lastActive` state and the 320 ms effect; restore `.product-gallery-fade-in` in `globals.css`; delete `CrossFadeImage.tsx`, `cross-fade-layers.ts` and its test.

## 2026-12-21 (11) — 📌 Sticky bar stays to the very bottom + comes in sooner — ✅ LIVE (pushed + checked 2026-12-22); no SQL, no env vars

- **Owner (after pushing (7)–(10)):** "the drop-down sticky action bar needs to stay visible as the user scrolls all the way down to the bottom of the page … once they near the footer it currently disappears, but I want it to stay all the way to the bottom", and "it needs to drop down into place a little bit sooner. The user is able to scroll a little bit past the add to cart button before it drops down".
- **Before:** the bar waited for the LAST button block (the Make an Offer row when the item takes offers) to be fully under the header, and stepped aside as soon as the footer came into view.
- **After:** it starts to come in once the page's **main button** (the first button of the button grid: Add to Cart / Check Availability; sold pieces: "Inquire about a similar piece") is **half** under the header, and leaves when that button is more than half back. It **stays to the very bottom** of the page — no footer rule any more. So the footer's last line is never under it, a **spacer the bar's height** (phone 3.6rem, 768px+ 4.4rem, + 1px border + iPhone home bar; footer colour) now sits after the footer; the bar renders after `SiteFooter`. The Make an Offer row is no longer an anchor.
- **Code:** `lib/product-sticky-bar.ts` (`stickyBarShouldShow({ buttonTop, buttonBottom, headerBottom })` — midpoint rule, no footer); `components/shop/ProductStickyBar.tsx` (measures `anchor.firstElementChild`; renders `.product-sticky-bar-spacer`; no footer query); `app/[locale]/shop/[id]/page.tsx` (anchor always on the button grid, removed from the offer row; bar moved after the footer); `app/globals.css` (`.product-sticky-bar-spacer`, hidden for print); `lib/__tests__/product-sticky-bar.test.ts` (midpoint rule, anchors, spacer, no footer).
- **Verified (dev, nothing saved):** in-app pane 375×812: anchor = `product-cta-grid`, first button ADD TO CART; stepping the scroll: 835 → button middle 66 px vs header 56 → bar away; 850 → middle 51 → bar in; 145 px sooner than before on this item (the offer row used to be fully gone only at 990). Bottom of page: bar `in`, footer bottom 754 = spacer top 754, bar top 753 (spacer 59 = bar 59), footer + spacer both rgb(243,243,243). Sold spoon (#58): anchor = the sold pair, first button "INQUIRE ABOUT A SIMILAR PIECE"; at the bottom the bar shows (239) 404-8505 + INQUIRE. Owner's desk Chrome (2560×1279, reduce motion off, real timing): 8 px before the midpoint `hidden`, 4 px after `in`, 250 ms later top 415 (falling), rests at 1208; page bottom `in`, footer bottom 1208 = bar top 1208, spacer 71 = bar 71; back up → `out`, 250 ms later 1227 (sinking), then hidden. (The in-app pane at 1440 emulation ran the animation slowly — pane throttling, not the page.) Full: `npx vitest run` 249 files / 3043 ✅; `npx tsc --noEmit` exit 0; `npm run lint` 0 errors (4 old warnings); `npm run build` exit 0, 638/638; `.next` removed after.
- **Not checked:** a real iPhone (TASKS (9) step 2), reduce motion on.
- **To reverse:** put `data-sticky-bar-anchor` back on the offer row (and `p.accepts_offers === true ? undefined : ''` on the grid), restore the `anchorBottom <= headerBottom && footer not in view` rule + footer query, move `<ProductStickyBar>` back before `<SiteFooter>`, drop the spacer div and its CSS.

## 2026-12-21 (10) — 📌 Sticky bar motion: fades in from the top and glides down; sinks gently away (P6) — ✅ LIVE (owner pushed and deployed 2026-12-21); no SQL, no env vars

- **Owner:** "does it always show or only when the add to cart buttons scroll out of view?" (answer: only once they are out of view — unchanged) and asked for it to "fall down into place". Mockup 2 (slide-up / small drop / falls from the buttons) → mockup 3 ("when they scroll back up … it just slowly scrolls away and goes down") → mockup 4 ("I don't love the physics … a little bit hard": P1 slow glide, P2 fades in halfway, P3 soft settle, P4 short drift, P5 feather) → mockup 5 (+ P6 fades in from the top, P7 fades in ¼ of the way) → **"Go with p6"**.
- **Before (2026-12-21 (9)):** the bar slid up from below the bottom edge in 0.32 s and slid back down the same way.
- **After:** coming IN, the bar starts just under the header (where the buttons went), fades in over the first 0.25 s while it moves (fully there a little under halfway down) and glides to its place at the bottom, 1 s, `cubic-bezier(0.3, 0.25, 0.3, 1)`, no bounce. Going OUT (buttons back in view, or the footer), it never flies back up: it sinks slowly off the bottom edge, 0.65 s, `cubic-bezier(0.45, 0, 0.55, 1)`. Nothing animates on page load (state `hidden` until it first comes in). The fall distance (header → resting place) is measured once as it starts to come in, so a scroll mid-fall never shifts it. Reduce motion: no movement (appears / disappears).
- **Code:** `components/shop/ProductStickyBar.tsx` (`data-state` hidden / in / out, set in the scroll measure — no state-in-effect; `--sticky-bar-fall` set once per entrance); `lib/product-sticky-bar.ts` (NEW `stickyBarFallDistance`); `app/globals.css` (`product-sticky-bar-fall` / `-fade` / `-sink` keyframes replace the transition); `lib/__tests__/product-sticky-bar.test.ts` (5 tests: fall distance, state wiring, all three animations, reduce motion).
- **Verified (dev, in-app pane on screen, 375×812, nothing saved):** at load `hidden`, 0 animations. Scrolled past the buttons → `in`, animations `product-sticky-bar-fall 1000` + `product-sticky-bar-fade 250`, `--sticky-bar-fall -697px` (header bottom 56). Seeking the running animation: 0 ms top 56 px opacity 0 · 100 ms 136 px 0.40 · 250 ms 334 px 1.00 · 500 ms 614 · 750 ms 726 · 1000 ms 753 (resting place, = 812 − 59). Scrolled back to the top → `out`, `product-sticky-bar-sink 650`: 0 ms 753 visible · 200 ms 765 · 400 ms 799 · 650 ms 818 hidden; inert. Screenshot mid-fall (170 ms, 219 px, opacity 0.68). Full: `npx vitest run` 249 files / 3043 ✅; `npx tsc --noEmit` exit 0; `npm run lint` 0 errors (4 old warnings); `npm run build` exit 0, 638/638; `.next` removed after. (Hidden pane = throttled frames; the pane was put on screen for the timing check.)
- **Not checked:** reduce motion on (CSS rule covered by the test only), a real iPhone (folded into TASKS (9) step 2), computer width of the new motion (same CSS, distance measured per screen).
- **To reverse:** in `globals.css` put back `transition: transform 0.32s cubic-bezier(0.25, 0.8, 0.25, 1), visibility 0s linear 0.32s;` on `.product-sticky-bar`, a `[data-shown]` rule with `transform: none; visibility: visible;` and the zero-delay transition, and drop the three keyframes; in `ProductStickyBar.tsx` go back to a `shown` boolean + `data-shown`.

## 2026-12-21 (9) — 📌 Product page sticky action bar (version A) — ✅ LIVE (owner pushed and deployed 2026-12-21); stay-to-bottom + sooner = 2026-12-21 (11)

- **Owner:** "a sticky action bar to the product pages for add to cart and other similar things" → mockup `sticky-bar-1.html` (A–D) → "Build A".
- **Before:** once a shopper scrolled past the price/buttons block (into the description, specs, related items) there was no way to buy or call without scrolling back up.
- **After:** a white bar slides up from the bottom of every product page once the page's own LAST button block has gone under the header (the Make an Offer row when the item takes offers, else the button grid; sold pieces = their Inquire/Call pair), and slides away when those buttons come back or the footer comes into view. **Phone:** photo · live price over the short name · round Call · Add to Cart. **Computer (768px+):** photo · name over live price · (239) 404-8505 · Make an Offer (only items that take offers) · Save · Add to Cart. Sold / not for sale: price reads "Sold", buttons = Call + Inquire. "Confirm availability" pieces: Check Availability (the cart button's own branch). The price is the same `LiveItemPrice` as the page (countdown-driven, rolls in step). Add to Cart is the real `CartButton` (new `bar` variant = the detail look, no quantity stepper) — same S2 green / gold In Cart, icon backflip, header cart flip + badge pop, pulse ring. Spanish: "Agregar al carrito", shrinks in place to "Agregar" under 400px (spoken label stays full). Clear of the iPhone home bar (safe-area); never printed; reduce motion = no slide; below the cookie notice. Inert / hidden from screen readers while away.
- **Code:** NEW `lib/product-sticky-bar.ts` (`stickyBarShouldShow`, anchor attribute); NEW `components/shop/ProductStickyBar.tsx`; `components/shop/CartButton.tsx` (`bar` variant); `app/[locale]/shop/[id]/page.tsx` (`data-sticky-bar-anchor` on the last button block, bar before the footer); `app/globals.css` (`.product-sticky-bar*`, `.cart-bar-label-*`); NEW `lib/__tests__/product-sticky-bar.test.ts` (4 tests); `lib/__tests__/availability-check.test.ts` slice updated to the new detail/bar line.
- **Verified (dev, in-app pane, nothing saved):** 375px: hidden at the top; shown after scrolling past Make an Offer; visible = Call 40×40 + Add to Cart; tap Add → "IN CART" gold on bar AND page, animations ran: cart-icon-backflip + button-pulse in the bar, cart-header-backflip + badge pop in the header; tap again → removed (cart left as found); hidden back at the top and with the footer in view; no sideways scroll. Spanish 375 + 360: fits ("AGREGAR" at 360, aria-label full), price $635 never cut. 1440: (239) 404-8505 · MAKE AN OFFER · Save · ADD TO CART, bar 71px. Sold spoon (#58): "Sold" + (239) 404-8505 + INQUIRE, no cart. First pass showed the computer-only buttons on phones (`.outline-button` later in the file sets display) — fixed with a two-class rule. Full: `npx vitest run` 249 files / 3042 ✅; `npx tsc --noEmit` exit 0; `npm run lint` 0 errors (4 old warnings); `npm run build` exit 0, 638/638; `.next` removed after.
- **Not checked:** a real iPhone (home-bar gap, Safari toolbar show/hide), a Check Availability piece in the bar, reduce motion on.
- **To reverse:** delete the `<ProductStickyBar … />` block and the three `data-sticky-bar-anchor` attributes in the product page; the `.product-sticky-bar*` / `.cart-bar-label-*` CSS block; `ProductStickyBar.tsx`, `lib/product-sticky-bar.ts` and its test; optionally the `bar` variant in CartButton (and its test slice).

## 2026-12-21 (8) — 🔒 Item editor: "Internal notes — admin only" box opens private notes + My cost (option B) — ✅ LIVE (owner pushed and deployed 2026-12-21); no SQL, no env vars

- **Owner:** on Add item / Edit item, a box that opens an internal-notes field only when ticked, "for the few items that I actually have a set cost on"; "customers and buyers should never see these fields. It should only be accessible and seen by admin." Mockup `internal-notes-1.html` (box off / A notes / B notes + My cost) → "Build B".
- **Before:** products already had two private columns, `internal_notes` and `cost_basis`, but the editor had no field for either (save carried `internal_notes` through untouched; `cost_basis` was never set — the Offers page "Your cost" read "not entered" everywhere). Read-only count on 12-21: 26 items had internal notes (25 sold, 1 available — mostly the auto-folded "Former extra notes: …" block), 0 had a cost.
- **After:** under the public Notes (EN / ES) in Listing details: a checkbox "🔒 Internal notes — admin only". Ticked → an Internal notes text box and a **My cost** dollar box (both marked "Only admin sees this", light-gold fill, gold left rule). My cost accepts `340`, `$1,250.50` (stored to the cent); anything else shows "Type a dollar amount, e.g. 340." and saves no cost. The box opens ticked when the item already has a note or a cost. Unticking hides both and **clears both on Save** (re-ticking before Save brings the text back). Duplicate (row action) and Clone (open editor) start the copy with no note and no cost. `cost_basis` fills "Your cost" and "over / under your cost" on the Offers page.
- **Privacy (checked):** the public anon key gets `42501 permission denied` for `internal_notes` and `cost_basis` on production (title reads fine); `supabase/products-internal-columns-authenticated-2026-07.sql` keeps them unreadable by signed-in customer accounts; the eBay / Etsy / Instagram / Deepfield mappers strip both. The editor reads them through `adminGetProduct` (service role, admin-gated) and writes them with the existing admin update. No new column, no SQL.
- **Code:** NEW `lib/product-internal-notes.ts` (`hasInternalDetails`, `parseCostInput`, `resolveInternalFields`); `components/admin/AdminShell.tsx` (box state reset by every opener — new, edit, duplicate, clone; payload writes `resolveInternalFields(editing, internalBoxOpen)`, notes still pass through `foldExtraDetailsIntoInternalNotes`; both duplicate paths clear the two fields; the box + fields after the public Notes); NEW `lib/__tests__/product-internal-notes.test.ts` (5 tests incl. privacy guards on the grants SQL and all four feeds).
- **Verified (dev, owner's desk Chrome signed in as admin, NOTHING saved — dev writes the live database):** Add Product → Listing details: box unticked, no fields; tick → both fields; "abc" in My cost → the red hint; "$1,250.50" accepted; untick → both fields gone; re-tick → "Test note - paid 340" and "$1,250.50" still there; Cancel → Close discarded the draft. Edit the Bumble Bee Ring (#29) → box opens ticked with its old note "Spot pricing at 2.0x multiplier.", My cost empty; Clone → "New listing" with the box unticked and no note; discarded. Full: `npx vitest run` 248 files / 3038 tests ✅; `npx tsc --noEmit` exit 0; `npm run lint` 0 errors (4 old warnings; a first pass flagged a setState-in-effect, removed — openers reset the box instead); `npm run build` exit 0, 638/638; `.next` removed after.
- **Not checked:** a real Save (writes the live catalog — first real use by the owner is the test), the Offers page showing a real cost, phone width of the editor.
- **To reverse:** remove the box block after the public Notes in `AdminShell.tsx`, put the payload line back to `internal_notes: foldExtraDetailsIntoInternalNotes(editing),`, drop the four `setInternalBoxTicked(null); setCostDraft(null);` resets, the two copy-clearing lines in Duplicate and Clone, `lib/product-internal-notes.ts` and its test. Data entered stays in the columns (harmless, still private).

## 2026-12-21 (7) — 🔀 Filter glide fix: a lone card no longer stretches to the old grid height (Fix A) — ✅ LIVE (owner pushed and deployed 2026-12-21); no SQL, no env vars

- **Owner:** on /shop, start on All items and tap Art Deco: the one card left "becomes super long, the length of the entire product page, and then it shrinks" as the Add button comes up into place. Asked to keep the card its size the whole time; mockup `filter-reflow-fix-1.html` (Today / Fix A / Fix B) → "Build Fix A".
- **Before (measured on production 12-21, desk Chrome 2560 px):** the lone card was 1,519 px tall for the first second (= the held old grid height), then squeezed to 365 px. Cause: `playShopReflow` holds the old grid height for `shrinkDelayMs` then shrinks it (lib/shop-reflow.ts, the `height` animation), and the gallery grid had the default `align-content: normal`, which stretches auto rows to fill the grid — every remaining row stretched, a lone card the most.
- **After:** the gallery grid gets `style={{ alignContent: 'start' }}` (`components/shop/ShopProductGrid.tsx`). Rows keep their own height; the held space is plain empty space under the cards, which then closes exactly as before. Timing, glide, ghosts and arrivals unchanged (option C). At rest the grid height is automatic, so nothing changes outside the animation. List view is a flex column whose rows never grow, so it had no such stretch and is unchanged.
- **Code:** `components/shop/ShopProductGrid.tsx` (gallery div, with a comment); `lib/__tests__/shop-reflow.test.ts` (+1 test: the gallery div carries `alignContent: 'start'`; the existing gallery wiring assertion now allows the attributes on separate lines).
- **Verified (dev, Browser pane 1440×900, reduce motion off):** All items → real click on Art Deco: the lone card was 337 px in all 133 frames; grid held 2,108 px for ~1.0 s, then closed to 337 px; 0 ghosts left; computed `align-content: start`. Full: `npx vitest run` 247 files / 3033 tests ✅; `npx tsc --noEmit` exit 0; `npm run lint` 0 errors (4 old warnings); `npm run build` exit 0, 638/638 pages; `.next` removed after.
- **Not checked:** iPhone / Safari and phone widths (the 📅 12-28 filter-reflow check-up covers it).
- **To reverse:** remove `style={{ alignContent: 'start' }}` from the gallery div in `ShopProductGrid.tsx` and the matching test.

## 2026-12-21 (6) — ✅ Production check of 2026-12-21 (1)–(5) + address suggestions key (owner pushed and deployed)

- **Owner:** "Pushed and deployed. Use Chrome to check production for all the changes we did."
- **How:** desk Chrome (`4845baac…`, the only one connected), 2560 px wide, `prefers-reduced-motion` was **off** this time (memory said on), tab visible. Real clicks where it mattered.
- **(1) Countdown:** `/spot-prices` pill read 0:21 → 0:16 → 0:11 → 0:06 → 0:01 → restarted at 0:34 → 0:29 → 0:24 over 35 s, exactly one `/api/metal-prices?at=…` request at the turn. Product page (`/shop/14k-yellow-gold-modernist-organic-link-bracelet-40`): "Updates in 0:39" + one filling bar. ✅
- **(2) Header heart:** real click on the product Save button → header heart `fill`/`color` rgb(212, 52, 74) (red), animations `wishlist-heart-pop`, `wishlist-heart-ring`, `wishlist-heart-dots` + the gold number `cart-badge-pop-in`, count 1. Clicked again to unsave → count empty, heart outline (`fill: none`) — Saved Items left empty as it was. ✅
- **(3) S2 cart buttons:** Add = bg rgb(227, 242, 234) / border rgb(15, 95, 70) / words rgb(11, 79, 59) on the product page and shop cards; in the cart ("Remove from cart", the piece already in the cart) = bg rgb(248, 236, 196) / border rgb(181, 137, 12) / words rgb(77, 61, 0). ✅
- **(4) Filter reflow:** `/shop` gallery carries `data-shop-reflow="gallery"` (24 ids). Real click on the Victorian era chip → 4 glides at 1000 ms, 12 leaving ghosts (380 ms), 4 arrivals (600 ms), 1 grid-height animation (1650 ms); after 4.5 s: 0 ghosts left, 0 cards with opacity ≠ 1 or a transform, 8 cards. ✅
- **(5) Buy / Sell pulse:** only Buy (`/shop`) and Sell (`/estate-jewelry`) carry `data-pulse-early`; 0 `tel:` links. A pointerdown on Buy set `data-pulse` with `button-pulse-pop` running on the next frame; cleared after 0.9 s. A real click on Buy opened `/shop` normally. ✅
- **Address suggestions key (2026-12-20 (19)/(20)):** `POST /api/address/suggest` on production → `enabled: true`, 5 real Google suggestions for "1000 5th Ave S, Naples, FL" (a street with no house number returns 0, by design of Google). The Netlify key is live. ✅
- **Not checked:** iPhone / Safari (the 📅 12-28 check-ups stay), the laptop, phone widths, Spanish pages.
- **To reverse:** nothing changed in this entry (checks only).

## 2026-12-21 (5) — ✨ Homepage Buy / Sell pulse starts on the press (P1) — ✅ LIVE (pushed 2026-12-21, checked on production 12-21 — see 2026-12-21 (6))

- **Owner:** idea from 12-20 (*Buy / Sell leave the page at once, so the pulse is never seen*) → *"mock up the pulse on homepage Buy/Sell"* → Buy/Sell pulse mockup 1 (Today / P1 start on touch-down / P2 hold 0.2 s / P3 hold 0.35 s) → *"Build P1"*.
- **Before:** the pulse started on the click, about 0.06 s before the page changed, so it was never seen.
- **After:** on the homepage Buy and Sell buttons the pulse (spring + gold ring) starts when the finger touches down or the mouse button goes down. A normal tap lasts about 0.1 s, so the press and the start of the spring show before the next page. **Nothing waits** — the navigation is not delayed. The click that ends the same press does not restart it. Keyboard (Enter) still pulses on the click. Visit Us, Join the List, Call Now and the phone call bar are unchanged. New Arrivals is a text link with no pulse style, so nothing changes there (the mockup's note listing it was wrong). Reduce motion = the in-place glow, as before.
- **Code:**
  - `next-app/src/lib/button-pulse.ts`: `PULSE_EARLY_ATTR` (`data-pulse-early`), `earlyPulseTarget()`, `playEarlyPulse()`, `clickAlreadyPulsed()` (a click within 1 s of the press is the same press).
  - `components/layout/ButtonPulse.tsx`: a second capture-phase passive listener on `pointerdown`; the click listener skips a press that already pulsed.
  - `components/home/HomeHeroOverlay.tsx`: the route `<Link>` buttons (Buy, Sell) carry `data-pulse-early`; the Visit Us `<a>` does not.
  - `app/globals.css`: `[data-pulse][data-pulse-early]:active` keeps the spring playing while the finger is down (the normal rule stops it while held); a matching `animation: none` inside the reduce-motion block.
  - `lib/__tests__/button-pulse.test.ts`: 3 new tests; the old reduce-motion pattern widened for the two-selector rule.
- **Verified (dev, computer width):** press on Buy → `data-pulse` set at once, `button-pulse-pop` + `button-pulse-ring` running at 33 ms; the click 0.1 s later left them running (167 ms, not restarted); Sell the same; Visit Us press → nothing, its click → pulse as before; no `tel:` link marked. A real click on Buy: pulse set once, cleared 0.7 s later, page went to `/shop`. vitest 247 files / 3032 tests ✅ · tsc 0 · lint 0 errors (4 old `<img>` warnings) · build exit 0, 638/638 pages.
- **Not checked:** a real finger tap on the owner's iPhone (touch timing, Safari `:active`); the desk Chrome (reduce motion → glow only).
- **To reverse:** remove `data-pulse-early=""` from the Buy/Sell `<Link>` in `HomeHeroOverlay.tsx` — everything else then does nothing.

## 2026-12-21 (4) — 🔀 Shop filter reflow: cards glide to their new places (1.0 s) — ✅ LIVE (pushed 2026-12-21, checked on production 12-21 — see 2026-12-21 (6))

- **Owner:** idea from 12-20 → *"mock up the filter reflow"* → filter reflow mockup 1 (Today / R1 glide / R2 soft fade) → *"re-mockup the glide, but make the cards go slower"* + *"give me a few options of speed in different mockups"* → mockup 2 (A 0.4 s / B 0.7 s / C 1.0 s / D 1.4 s) → *"Build C (1.0 s)"*.
- **Before:** changing a filter or the sort made the shop grid blink from the old list to the new one.
- **After:** when a filter or sort changes the list, cards that stay glide from their old place to their new one over 1.0 s; cards that drop out fade and shrink away (0.38 s); new cards fade up into the free spots one after another (starting 0.65 s in, 0.6 s each, 0.14 s apart); a shorter list holds its height while the cards move, then closes up so the footer does not jump under them. Whole change ≈ 1.4 s. Same in the list view. Paging and the per-page box stay instant (they jump to the top of the results); switching gallery ↔ list stays instant; reduce motion = instant swap, as before. Only cards on screen animate, so long lists on phones stay smooth.
- **Code:**
  - `next-app/src/lib/shop-reflow.ts` (new): `SHOP_REFLOW_TIMING`, `snapshotShopGrid(href)` (notes every card's place just before the router moves), `playShopReflow(container, view)` (Web Animations API: glide, fading copies of leaving cards — removed when done — arrivals, height hold). The snapshot is handed over once, only to the same URL + view, within 15 s.
  - `components/shop/ShopNavigationProgress.tsx`: the one shop `push()` takes the snapshot unless the caller passes `reflow: false`; the router still receives only `{ scroll }`.
  - `components/shop/ShopPagination.tsx`: page links and the per-page box pass `reflow: false`.
  - `components/shop/ShopProductGrid.tsx`: gallery and list containers carry `data-shop-reflow` + `data-reflow-ids`; a `useLayoutEffect` on the id list plays the reflow before paint.
  - `lib/__tests__/shop-reflow.test.ts` (new, 10 tests).
- **Verified (dev, 1440 px):** All items → Brooches: 4 cards glided (1000 ms each), 9 leaving copies faded, 2 new cards faded up, grid height held then shrank; frozen at 450 ms the brooches were mid-glide; afterwards 0 copies left, 0 leftover transforms, every card opacity 1. List view: filter back to All items → 4 glides, 2 fades, 6 arrivals. Gallery → list switch: 0 animations. Gallery view restored after testing. vitest 247 files / 3029 tests ✅ · tsc 0 · lint 0 errors (4 old `<img>` warnings) · build exit 0, 638/638 pages.
- **Not checked:** Safari / iPhone (memory "Phone editor: Safari measure-first" — Chromium cannot vouch for WebKit), a phone-width run in the browser, the owner's desk Chrome (reduce motion → should be instant).
- **To reverse:** in `ShopProductGrid.tsx` remove the `useLayoutEffect` that calls `playShopReflow` (or make `snapshotShopGrid` return at once). Speed lives in `SHOP_REFLOW_TIMING` (`glideMs` 1000 → 400 = mockup option A).

## 2026-12-21 (3) — 🎨 Cart buttons softened: coloured outline + light fill, dark words (S2) — ✅ LIVE (pushed 2026-12-21, checked on production 12-21 — see 2026-12-21 (6))

- **Owner:** idea from 12-20 (*solid green / solid gold "too strong" — outline + light fill instead*) → *"mock up the softer cart buttons"* → soft cart buttons mockup 1 (Today, S1 palest, S2 light mint / light gold, S3 deeper tint; shop cards, product page, list row, small round, hover) → *"Build S2"*.
- **Before (12-20 (18)):** Add = solid green `#0f5f46`, white words; in the cart = solid gold gradient, dark words.
- **After:** Add = green outline `#0f5f46` (1.5px), mint fill `#e3f2ea`, dark green words `#0b4f3b`; in the cart = gold outline `#b5890c`, light gold fill `#f8ecc4`, dark words `#4d3d00`. Hover = one step deeper fill (`#cfe8da` / `#f2df9f`) + lift. Words 8:1+ at rest, 7:1+ on hover. Everywhere: shop cards, product page (incl. Check Availability / Unavailable there — same class), list rows, small round phone button, Recently Viewed / You Might Also Like. Sizes, words, icons, pulse, backflip unchanged; card Unavailable / Check Availability stay cream.
- **Code:** `app/globals.css` (`.detail-cart-button`, `.cart-add-green`, `.cart-in-gold` + hovers; one comment block); `components/shop/CartButton.tsx` (comment only). Tests: `cart-add-celebration.test.ts` colour test rewritten for S2 (and guards against the solid colours coming back).
- **Line endings:** today's Python edits had saved 17 TS/TSX files with Windows line endings (CRLF); the repo's norm is LF and a test that slices `CartButton.tsx` on `\n` failed. All 17 files from 2026-12-21 (1)–(3) put back to LF; `globals.css` stays CRLF as it was. About 60 older files from earlier sessions are still CRLF — left alone (they work; a bulk change would touch every one of them).
- **Verified:** `npx vitest run` 246 files / 3019 tests · `npm run lint` 0 errors (4 old `<img>` warnings) · `npm run build` ✅ 638 pages (exit 0) · `npx tsc --noEmit` 0. Dev site: shop card Add `rgb(227,242,234)` fill / `rgb(15,95,70)` border / `rgb(11,79,59)` words → tap → Remove `rgb(248,236,196)` / `rgb(181,137,12)` / `rgb(77,61,0)`; hover `rgb(207,232,218)` + 1px lift; product page Add to Cart → In Cart same pair, In Cart beside Saved (screenshot); small round + list-view buttons same green at 375 px, page 375 wide. Test cart items removed again; gallery view restored. No current-page console errors.
- **Not checked:** Safari; the product page of a Check Availability piece by eye.
- **To reverse:** in `globals.css` put back `.detail-cart-button` `#0f5f46` / white, `.cart-add-green` solid green + white, `.cart-in-gold` `linear-gradient(135deg, #e2bd48, #c99a17)` + `#1a1c1c` (values in this entry's Before line and in the 12-20 (18) entry), and the old test.

## 2026-12-21 (2) — ❤️ Header heart turns red and pops when a shopper saves a piece (option A + picks) — ✅ LIVE (pushed 2026-12-21, checked on production 12-21 — see 2026-12-21 (6))

- **Owner:** idea from 12-20 (*"header heart red + pop"*) → *"mock up the header heart red and pop"* → header heart mockup 1 (Today, A red heart + gold number, B red number, C a small heart flies up) → *"build with your picks"* = **A**, the phone menu's Saved Items count red, and the same pop from a product page's Save button.
- **Before:** header heart (computers, 1280 px+) grey outline when empty, solid GOLD + gold number when something was saved; a save changed only the number. Phone menu count gold. 2026-12-20 (16) had left the header heart out on purpose.
- **After:** header heart RED while anything is saved, number stays gold. A shopper's own save (shop card, list row, product Save) pops it ~0.3 s after the clicked heart — swell, ring, sparkles — and the number pops (pops in from nothing on the first save). Removing a piece = no pop; nothing on page load; reduce motion = red only. Phone menu count red.
- **Code:** `context/WishlistContext.tsx` (`saveCelebration {id, from}` + `celebrateSave()`); `components/shop/WishlistButton.tsx` (calls it on save only); `components/layout/SiteHeader.tsx` (`WISHLIST_RED`, heart wrapped in a keyed `.wishlist-heart--header` span, badge `data-heart-pop` / `data-from-zero`, menu count red); `app/globals.css` (header heart block after "Wishlist heart pop", reuses its keyframes + `cart-badge-pop`). Tests: `wishlist-heart-pop.test.ts` +3 (one old assertion updated for the new `if (!saved) {` block).
- **Found and fixed while checking:** the first version worked out "from empty" from the live count, so removing a piece back to 1 swapped the number's animation and replayed its pop. Now `from` is fixed at the moment of the save.
- **Verified:** `npx vitest run` 246 files / 3019 tests · `npm run lint` 0 errors (4 old `<img>` warnings) · `npm run build` ✅ 638 pages (before the `from` fix; tsc + the heart tests re-run after it) · `npx tsc --noEmit` 0. Dev site, 1440 px: empty list → card heart tap → header grey→red, heart pop + ring + dots + `cart-badge-pop-in`, gold badge "1"; second save → `cart-badge-pop`; removal → nothing running; reload with 1 saved → red, no animation; product Save → header pops (still captured mid-swell); 375 px: header heart hidden, menu "SAVED ITEMS 2" count `rgb(212, 52, 74)`, page 375 wide. No current-page console errors.
- **Not checked:** Safari; the owner's laptop by eye.
- **To reverse:** in `SiteHeader.tsx` put `GOLD` back for the heart colour and the menu count and drop the keyed span / `data-heart-pop`; delete the CSS block "Header heart"; remove `celebrateSave` from `WishlistButton`.

## 2026-12-21 (1) — ⏱️ Live prices count down and update themselves: /spot-prices every 30 s in step with the feed, product pages every minute, bars fill — ✅ LIVE (pushed 2026-12-21, checked on production 12-21 — see 2026-12-21 (6))

- **Owner:** *"the live metals prices page doesn't update itself… on the live prices shown in the hero on that page I want the prices updated every few seconds… with countdown timer until next update… also on the product pages, make sure we show a live timer countdown and the prices all update when it hits 0, without a page refresh."* Asked whether the TradingView ticker's price could be used → no (cross-site iframe the page cannot read, TradingView's widget terms, OANDA CFD quotes ≠ our selling spot). Mockup 1 (hero A/B/C, product P1/P2) → *"go with your picks, but make the loading bar grow instead of shrink.. mock it up again"* → mockup 2 → *"Build it"*. Measured gold-api.com before building: a new quote exactly every 30 s (:04 and :34) → owner picked **"30 s, in step"** over 15 s.
- **Cause found (the "doesn't update itself"):** on dev at 10:56 AM the `/spot-prices` hero showed last night's 11:07 PM quote ($3,659.80) while the feed had $3,627: the page was built a moment earlier from an old cached quote, and the store waited a full 5 minutes from the build time before asking.
- **Before:** every price page asked every 5 minutes; `/spot-prices` had no countdown ("refreshes every 5 minutes"); product line "Last updated 10:55 AM · Updates in 4:54 · 11:00 AM"; `/api/metal-prices` served the 5-minute cached feed read, CDN 30 s.
- **After:**
  - `/spot-prices` hero: "● Live · Next update in 0:12" pill (Spanish "En vivo · Actualiza en 0:12") + one gold bar under the four cards that **fills** toward each update; every 30 s, landing 3 s after each feed quote; changed digits roll; "Updated 11:34:04 AM EST · source: gold-api.com" (date only when the quote is from another day).
  - Product pages: "Last updated 11:40 AM · Updates in 0:23" + a thin bar that fills; every minute, in step; "Updating…" at 0:00; item price, Scrap Gold Value, Based on Spot and the trade-in line all follow (one store). Shop cards and the services pages follow the same minute, no timer.
  - A page whose quote is over 6 minutes old asks at once.
  - `/api/metal-prices` reads gold-api.com fresh, shared 5 s per server; CDN `s-maxage=10`; each request carries `?at=<5-second bucket>`. Last-known prices saved at most once a minute per server. Reduce motion: seconds count, bar hidden, green dot still.
- **Code:** `lib/live-spot.ts` (`SPOT_CHECK_INTERVAL_MS` 5 min → 1 min, `SPOT_PAGE_CHECK_INTERVAL_MS` 30 s, `FEED_STEP_MS`, `FEED_LAG_MS`, `nextCheckTime`, `firstCheckAt` quote-age rule, `useSpotCheckInterval`, `useSpotCycleStartAt`, `?at=`); new `components/shop/SpotCountdown.tsx`; `PriceUpdateTicker.tsx` (bar, live seconds, clock time dropped, `nextUpdateAt` prop removed); `app/[locale]/spot-prices/page.tsx` (`<SpotHeroCountdown>`); `LivePrices.tsx` (`formatQuoteTime` with seconds; "refreshes every 5 minutes" removed); `lib/spot-price.ts` (`live` reads, `quotedAt` on `fetchSpotData`); `types/product.ts` (`SpotData.quotedAt`); `app/api/metal-prices/route.ts` + `next.config.ts` (`s-maxage=10`); `lib/spot-last-known-server.ts` (once a minute); `app/[locale]/shop/[id]/page.tsx` (5-minute constant removed); `globals.css` "Live-price countdown" block. Tests: `live-rolling-prices.test.ts` +10 (cycle lengths, in-step landing, fallbacks, bar fill, countdown text, quote time, stale-quote rule, 30-second request, wiring, route/CDN, reduce motion).
- **Verified:** `npx vitest run` 246 files / 3016 tests · `npm run lint` 0 errors (4 old `<img>` warnings) · `npm run build` ✅ 638 pages (`/api/metal-prices` ƒ dynamic) · `npx tsc --noEmit` 0. Dev site in the browser pane, real feed: `/spot-prices` checks went out at 16:33:37 and 16:34:07 (3 s after the :34/:04 quotes), gold $3,625.96 → $3,627.54 → $3,628.09 with digits rolling, pill 0:30 → 0:01, bar 0 → 0.99 then empty; product page check at 16:35:28 then in step (next 16:36:07), Based on Spot $3,626.47 → $3,626.07, bar filling; after the `quotedAt` change a reloaded product page was in step from the first cycle; Spanish 320 px: pill 250 px, product line 274/286 px, page not widened; green dot + ping served after `.next` was cleared. No current-load console errors; no server errors.
- **Found and fixed while checking:** the Spanish pill read "En vivo · Próxima actualización en" = 343 px on a 375 px phone → "Actualiza en" (250 px at 320). The dev server served the old stylesheet (no dot colour) until `.next` was cleared (known trap).
- **Not checked:** Safari / iPhone; Netlify's real CDN with `?at=`; weekend (frozen feed) behaviour; reduce-motion look by eye (CSS rule test only).
- **To reverse:** `SPOT_CHECK_INTERVAL_MS` back to `5 * 60 * 1000` and remove `<SpotHeroCountdown>` from the page; route back to `fetchSpotData()` / `fetchMetalSpotPrices()` and `s-maxage=30` (route + `next.config.ts`).

## 2026-12-20 (22) — 🍎 Apple Mail logo (Branded Mail) + gold octopus everywhere — submitted to Apple, IN REVIEW (no code, no push needed)

- **Owner:** "most customers view the email on apple mail". The Gmail photo (21) does nothing in Apple Mail, and BIMI in Apple Mail needs a VMC (registered trademark, ~$900–1,500/yr). Chosen instead: **Apple Business Connect → Branded Mail** (free, no certificate).
- **Logo:** the owner's 1254 px badge artwork → octopus-only version (frame and words removed, gold on navy `#001A33`, 1024 × 1024 PNG). Owner chose octopus-only over the full badge ("do what you recommend").
- **Gmail (updates (21)):** info@'s Admin-console photo swapped from the blue header octopus to the **gold-on-navy octopus** so every inbox shows the same icon. Needed a Google re-sign-in by the owner; the first two uploads failed silently until then.
- **Apple Business (org "Naples Antiques, LLC", brand "Naples Estate Jewelry"):**
  - Brand **logo** replaced with the octopus-only version → brand "Sent for review on Dec 20" (up to 5 business days). ⚠️ The brand logo is SHARED with the **Apple Maps place card**, so Maps changes too.
  - **Branded Mail** for `naplesestatejewelry.com` (domain was already Verified in Apple Business, so no new DNS record) → status **In Review**.
  - **Cover photo** (Maps place card + Wallet): the old crop cut off the bottom of the storefront. Owner supplied a storefront photo; padded to 1610 × 1050 (Apple minimum 1600 × 1040) with white on the sides and bottom so the crop can include the sidewalk; **the owner uploaded it**. Not verified by Claude (Apple's page only partly loaded the thumbnail).
- **Limits:** Apple shows the logo only in Apple Mail on Apple devices set to **English**, and only after review. Spanish-language Apple devices and Outlook show nothing.
- **Noticed, not changed:** the storefront photo's window sign shows old hours **11–3** (now 10–4), and the door sign still reads Sharon Lynch Collections (see the no-shared-suite rule).
- **To reverse:** Apple Business → Brands → Brand Profiles → Naples Estate Jewelry → Logo / Cover Photo → Update; Brands → Branded Mail → the domain → remove. Gmail: Admin console → Users → Chris Surette → photo.

## 2026-12-20 (21) — 🐙 Octopus as the Gmail sender picture for the site's emails — ✅ DONE in Google Workspace (no code, no push needed)

- **Owner:** eBay's emails show a logo, ours show initials — *"Is there any way… they see our octopus logo icon?"* Options given: (1) free Google profile photo on the sending address, Gmail only, best effort; (2) BIMI (DMARC enforced + SVG Tiny PS logo + a paid CMC ~$750–1,400/yr or VMC with a trademark; no Outlook). Owner: *"Set up Option 1"*.
- **Before:** the site's emails come from `noreply@naplesestatejewelry.com` (Resend; e.g. `lib/order-invoice-mailer.ts:168`), which existed nowhere in Workspace (no user, group or alias) → Gmail drew an initials badge.
- **After (Admin console, shop account):** `noreply@naplesestatejewelry.com` added as an **alternate email (alias) of info@** (info@ already had `info@` and `chris@` on `.co`); info@'s **profile photo set to the octopus** (from `public/assets/images/branding/nav-logo.webp`, centred on white 400×400 so the circle crop keeps every tentacle; uploaded in Admin → Users → Chris Surette → photo, because the user-side photo is "managed by your organization"). Gmail picks a new photo up in ~1–3 days; Gmail only (not Apple Mail / Outlook), and not guaranteed for mail sent through Resend.
- **Side effects:** a customer who REPLIES to a site email at noreply@ now reaches the info@ inbox instead of bouncing. Your own emails from info@ also show the octopus. Admin profile photo applies across Google (Meet, Drive, Calendar).
- **Verified:** Admin console shows the alias saved ("Alternate email addresses updated") and the octopus on the user card. **Not yet verified:** what a Gmail recipient sees (check-up below).
- **To reverse:** Admin console → Users → Chris Surette → User information → Alternate emails → remove `noreply`; profile photo → change/remove.

## 2026-12-20 (20) — 🏠 Address suggestions on EVERY form where an address is typed — 🟡 STAGED, not pushed; no SQL; key already in Netlify (owner, 12-20)

- **Owner:** asked why Make an Offer didn't ask for an address (answer: it does, once a shipping option is picked — Local Pickup is the default and needs none; same single page). Claude noticed the offer page's OWN shipping street was still a plain box → owner: *"Add it"*, then *"add the address suggestion feature anywhere that addresses are typed in on the site, including in account creation when a user adds their address."*
- **Before:** suggestions only on checkout shipping + the card billing street (19).
- **After:** the same box (suggestions, gold auto-filled boxes + ✓, "Filled in from your pick" note, cursor to Apt) on: Make an Offer shipping street, My Account address, Pay an invoice (/pay/<token>) ship-to, Admin → Orders manual order, Admin → order ✎ Edit order (shipping + billing), Admin → Instant Sale ship-to / mailing address, and the buy-receipt seller Street. Sign-up itself asks for no address — a new account adds it under My Account → Edit Profile, which now suggests. Admin boxes keep `autoComplete="off"` (no browser autofill of the store's own details) and their own hints; the buy-receipt sheet shows **no** hint text (it prints) and no tint (its own gold "Previous customer" tint stays the only one). A pick on My Account also sets Country to United States.
- **Not given suggestions (on purpose):** the free-evaluation / contact "City & state" box (not a street), Admin → Marketing settings business-address line (the shop's own one-line NAP).
- **Code:** `AddressAutocompleteInput` gets an optional `placeholder`; wired in `offers/OfferCheckoutClient.tsx`, `account/AccountProfileForm.tsx`, `pay/PayInvoiceClient.tsx`, `admin/OrdersPanel.tsx`, `admin/order-edit/EditOrderWindow.tsx`, `admin/instant-sale/SaleDeliverySection.tsx`, `admin/buy-receipts/BuyReceiptSheet.tsx`. Privacy line widened (EN + ES): "when you type an address (checkout, offers, invoices, and your account)". Tests: `address-autocomplete.test.ts` 8 → 9 (every form wired, its "move to" box exists, the sheet prints no hint).
- **Verified:** `npx vitest run` 246 files / 3006 tests · `npm run lint` 0 errors (4 old `<img>` warnings) · `npm run build` ✅ 638 pages (run twice, last after the temporary test page was deleted) · `npx tsc --noEmit` 0. Real clicks in headless Chrome on the dev site with stand-in Google answers, **30/30**: Make an Offer (live piece) — no address on Local Pickup, street box appears on shipping, list whole and on top, ArrowDown+Enter fills Street/Apt/City/State/ZIP, cursor to Apt, 4 gold boxes + note; My Account, Instant Sale and the buy-receipt sheet rendered for real on a TEMPORARY dev-only page (deleted after; not in the build) — each picks and fills; Instant Sale keeps autocomplete off; the sheet's box keeps the sheet look (30 px, label under it), prints no hint, and a mouse pick inside its `<label>` works; phone 390 px: list opens, page not widened; no page errors.
- **Not clicked live (same component, typed + wiring test only):** Pay an invoice, Orders manual order, ✎ Edit order — they need a real invoice link / admin sign-in. Real Google answers start after the push (key is in Netlify, not in `.env.local`).
- **To reverse:** per form, put back the plain `<input>` (each wiring is marked "Address suggestions (2026-12-20 (20))"); whole feature off = unset `GOOGLE_PLACES_API_KEY` in Netlify.

## 2026-12-20 (19) — 🏠 Address suggestions while typing (Google), checkout shipping + card billing — 🟡 STAGED, not pushed; no SQL; ⚠️ needs `GOOGLE_PLACES_API_KEY` (owner)

- **Owner:** *"when a user is typing their address in anywhere, let's auto search known addresses and show them options in a dropdown, when they choose one, it autofills the rest of the fields… how can we do it?"* Options proposed (A Google Places — recommended, B Smarty/Geoapify, C browser autofill only) → *"Mock it up"* → address mockup 1 (computer steps 1–3, phone with keyboard) → *"Build it"*.
- **Before:** plain address boxes; only the browser's own saved-address autofill.
- **After:** checkout **Street Address** (shipping) and the card **billing street** (checkout + the Make an Offer card hold, one shared component) suggest real U.S. addresses after 3 characters (0.25 s after the last keystroke), nearest Naples first, typed part bold, up to 5. Arrow keys / Enter / tap pick, Esc closes, last line "Can't find it? Type it in yourself" closes it for the rest of that typing. A pick fills Street, City, State, ZIP (Apt only if Google has a unit and the box is empty), tints those boxes gold with a ✓ until changed, shows "Filled in from your pick — you can still change any box.", and moves the cursor to Apartment (hint "Apt, suite or unit — if there is one"). "powered by Google" with the site's official Google logo under the list (Google requires its logo when suggestions show without a map). Spanish wording on /es. Browser autofill unchanged.
- **Safety:** the Google key is server-only (`GOOGLE_PLACES_API_KEY`, Netlify); the page calls our `/api/address/suggest` + `/api/address/details`, which always answer 200: no key → `enabled:false` and the page stops asking (box = plain box, exactly as before); Google error / timeout (4 s) / bad input → empty list; rate limit (shared DB counter) 150 suggests + 40 picks per IP per 10 min. Google is asked for street-address types only, U.S. only, and details for `addressComponents` only (cheapest field set), all in one session token per address → billed as a session.
- **Privacy page:** new Service Providers line (English + Spanish) saying what is typed is sent to Google and nothing else; policy dated December 20, 2026 / 20 de diciembre de 2026 (tests updated). The Google Maps line's "Nothing you enter on our site is sent to it" stays true (that is the map embed).
- **Code:** new `src/lib/address-autocomplete.ts` (pure: limits, parsers, bold pieces), `src/lib/address-autocomplete-server.ts` (Google calls), `src/app/api/address/suggest/route.ts`, `src/app/api/address/details/route.ts`, `src/components/checkout/AddressAutocompleteInput.tsx` (+ `AutofilledBox`, `AutofilledNote`); wired in `CheckoutClient.tsx` and `CardBillingInputs.tsx`; CSS block "Address suggestions" after `.form-field:focus` in `globals.css`; privacy `app/[locale]/privacy/page.tsx` + `lib/spanish-legal-copy.ts`. Tests: new `address-autocomplete.test.ts` (8); `ads-tracking.test.ts` + `spanish-legal-copy.test.ts` dates.
- **Verified:** `npx vitest run` 246 files / 3005 tests · `npm run lint` 0 errors (4 old `<img>` warnings) · `npm run build` ✅ 638 pages (+ `/api/address/details`, `/api/address/suggest`) · `npx tsc --noEmit` 0 errors. Dev checkout in headless Chrome with real clicks/keys, 24/24: **no key** (the dev site today) → list never opens, typed text kept, page stops asking after the first "off"; **stand-in Google answers** (our two routes intercepted) → 2 characters no lookup; list opens with 3, typed part bold, Google logo, combobox ARIA; list on top of the page; Esc closes; ArrowDown + Enter picks the 2nd → Street/City/State/ZIP filled, cursor on Apartment, gold tint + note + Apt hint; editing City drops only City's tint; "Type it in yourself" closes and stays shut while typing on; phone 390px: list fits (316px), page not widened, tap picks. Only console errors = PayPal's own `googlepay_config_error` on localhost (PayPalCheckoutButton.tsx:715, not this change).
- **Found and fixed while checking:** the dev server served the old stylesheet again until `.next/dev` was cleared (known trap).
- **Not checked:** real Google answers (no key yet); the billing street box live (same component, wiring test only); the owner's iPhone/Safari.
- **To reverse:** unset `GOOGLE_PLACES_API_KEY` in Netlify (instant off, boxes back to plain); to remove the code, put back the plain `<input>`s in `CheckoutClient.tsx` / `CardBillingInputs.tsx`, delete the five new files, the CSS block, the privacy lines (and dates) and the test.

## 2026-12-20 (18) — 🎨 Cart buttons: green Add, solid gold "in the cart" — every cart button matches — 🟡 STAGED, not pushed; no SQL, no env vars

- **Owner:** *"explore some different options for the before and after cart button colors… on the gallery page with the cards and then on the product page… I like the green button for add to cart, but I don't like the white in cart color."* Cart colours mockup 1 (shop cards: Today + C1, C1b, C2, C3, C4, C5; product page: Today + P1–P5, each with hover and a contrast badge) → *"do c3 and p3, but make the after in c3 gold like in p3.. yes, they should match"*.
- **Before:** shop card Add = cream with a soft gold border, in the cart = a faint gold tint (looked almost the same); product page Add to Cart = green, In Cart = white with a gold border.
- **After:** both places use the same pair. Add = solid green `#0f5f46`, white words (hover darker green `#0b4f3b`); in the cart (card "Remove", product "In Cart") = solid gold `#e2bd48 → #c99a17` with dark `#1a1c1c` words, border `#b5890c` (6.6:1; white on that gold would be only 3.2:1). The Add to Cart backflip, pulse ring and header flip are unchanged. Unavailable and Check Availability card buttons keep the cream look. **Follow-up, same day:** the owner was shown the list-view row button (was gold Add → white "In Cart", the opposite) and the small round cart button (card photo corner on phones + wishlist drawer; was cream → gold with a white cart) and said *"Match both"* — both now use the same two classes: green with white words/cart before, gold with dark words/cart in the cart. Unavailable keeps its own greyed look.
- **Code:** `src/app/globals.css` new `.cart-add-green` / `.cart-in-gold` after `.detail-cart-button`; `src/components/shop/CartButton.tsx` card button gets one of the two classes (inline gold styles removed), detail In Cart = `gold-button detail-cart-button cart-in-gold` (was `outline-button` + inline gold); list and icon variants take the same classes (their inline colours now only for Unavailable); `src/components/shop/ProductCard.tsx` card sheet's cream/gold rule now `:not(.cart-add-green, .cart-in-gold)` (its `!important` gold border was winning). Tests: 2 added to `src/lib/__tests__/cart-add-celebration.test.ts` (list + round button wiring included).
- **Verified:** `npx vitest run` 245 files / 2997 tests · `npm run lint` 0 errors (4 old `<img>` warnings) · `npm run build` ✅ 636 pages, `.cart-in-gold` in the built CSS · `npx tsc --noEmit` 0 errors. Dev site in headless Chrome with real clicks, 13/13: rules served; card Add green/white with darker-green border, hover darker; pill shape kept; card in cart gold gradient + dark words + `#b5890c` border, hover stays gold; product Add to Cart still green; product In Cart gold + dark words, label "In Cart", hover stays gold; 0 console errors. Computer and 390px phone pictures taken. After "Match both", 5/5 more: list Add green/white, list In Cart gold/dark, round button green before, gold with dark cart after, 0 console errors; vitest 2997 · lint 0 errors · build ✅ 636 · tsc 0 again.
- **Found and fixed while checking:** the shop card's own stylesheet kept its `!important` soft-gold border on the new colours; it now skips them.
- **Not checked:** the owner's iPhone / laptop; no unavailable or Check Availability piece was on the first shop page, so their cream look was not seen live (the code path is unchanged).
- **To reverse:** in `CartButton.tsx` put back the card style `{ borderColor: GOLD, color: GOLD, background: color-mix(in srgb, GOLD 8%, transparent) }` and the detail `outline-button` + `{ borderColor: GOLD, color: GOLD }`, restore the list (gold gradient Add / cream In Cart) and icon (cream / gold gradient white) inline colours, and drop the two classes; remove `:not(...)` in `ProductCard.tsx`; delete the two CSS rules and the two tests.

## 2026-12-20 (17) — 🛒 Add to Cart celebration: the button's cart backflips, then the header cart flips and the number pops — 🟡 STAGED, not pushed; no SQL, no env vars

- **Owner:** *"implement a satisfying action to the add to cart button, similar to what we did to the wish list heart… something like a jumping and backflipping cart."* Five options proposed (A backflip in the button, B fly to the header cart, C header cart flips, D sparkle drops in, E wheelie) + A + C recommended → cart mockup 1 (all six), mockup 2 (A + B, A + B + C), mockup 3 (A + B + C with the computer flight slowed to the phone's speed, measured) → *"go with your original recommendation of a+c"*.
- **Before:** Add to Cart showed only the pulse-to-confirm ring; the header badge changed number instantly.
- **After:** the shopper's own add makes the button's cart icon crouch, jump, backflip and land with a squash (0.8 s) — product-page button, shop-card button, list-row button and the round icon button. 0.26 s later the header cart does a smaller flip; when it lands (~0.78 s) the badge switches from the old number to the new one and pops (the first piece pops the badge in). The pulse ring still plays. Removing a piece, page load and programmatic adds (the Meta checkout hand-off) never animate. Reduce motion (the owner's desk Chrome): nothing moves, the badge shows the new number at once.
- **Code:** `src/context/CartContext.tsx` (`celebration {id, from}` + `celebrateAdd()`), `src/components/shop/CartButton.tsx` (`flip` counter = key of a `.cart-flip-icon` span around every cart icon), `src/components/layout/SiteHeader.tsx` (header icon span + badge keyed to the celebration, old/new number spans), `src/app/globals.css` block "Add to Cart celebration" after the heart pop. New test `src/lib/__tests__/cart-add-celebration.test.ts` (4).
- **Verified:** `npx vitest run` 245 files / 2995 tests · `npm run lint` 0 errors (4 old `<img>` warnings) · `npm run build` ✅ 636 pages, `cart-icon-backflip` in the built CSS · `npx tsc --noEmit` 0 errors. Dev site in headless Chrome with real clicks, 21/21 checks: new rules served; nothing flips on load; card Add → `cart-icon-backflip` + delayed `cart-header-backflip`, badge hidden until landing then "1"; second add → old "1" held mid-flight, "2" after landing; Remove → no replay, no stale number; reload → no flips; product page In Cart button backflips; reduce motion → no movement, numbers at once; 0 console errors. Mid-flip pictures of the card button, product button and header cart taken.
- **Found and fixed while checking:** the header icon and badge first shared one React key (duplicate-key warnings); they now have their own. The dev server was serving the old stylesheet until `.next/dev` was cleared.
- **Not checked:** the owner's iPhone / laptop; the round icon button (wishlist drawer + card corner) was not clicked.
- **To reverse:** delete the "Add to Cart celebration" CSS block (that alone stops all movement and shows the badge's new number at once, old number hidden only by the animation — so also remove the old/new spans in `SiteHeader.tsx`); then remove `celebration`/`celebrateAdd` from `CartContext.tsx`, the `flip` state and `.cart-flip-icon` spans from `CartButton.tsx`, and the test.

## 2026-12-20 (16) — ❤️ Wishlist heart pop + red saved heart — 🟡 STAGED, not pushed; no SQL, no env vars

- **Owner:** *"wishlist heart pop feedback when users click the wishlist heart… also it should turn the heart red"* → heart mockup 1 (real shop cards + product-page Save button, frame by frame, reduce-motion view) → *"Build it"*.
- **Before:** a saved heart was solid gold (`#735c00`), no movement; the product-page Save button played the pulse-to-confirm gold ring.
- **After:** a saved heart is red (`#d4344a`) on the shop cards (grid and list) and the Save button (button + "Saved" word stay gold). The shopper's own save pops it: swell → bounce back, plus a ring and six red/gold sparkles that fade (~0.5 s). Unsaving = outline, no pop. Hearts already saved when the page loads never pop. Saving on the Save button skips the pulse ring (`data-no-pulse`); unsaving keeps it. Reduce motion = red only. Header heart and the saved list unchanged.
- **Code:** `src/components/shop/WishlistButton.tsx` (`pop` counter = key + `data-pop`), `src/app/globals.css` block "Wishlist heart pop" after the pulse rules. Test: `src/lib/__tests__/wishlist-heart-pop.test.ts` (3).
- **Verified:** `npx vitest run` 244 files / 2991 tests · `npm run lint` 0 errors (4 old `<img>` warnings) · `npm run build` ✅ 636 pages, `wishlist-heart-pop` in the built CSS · `npx tsc --noEmit` 0 errors. Dev site, headless Chrome with real clicks: card heart grey → red + ring/dots/pop → unsave grey, no animation; Save button gold heart → red + pop with NO pulse ring → unsave pulse ring plays; saved piece reloaded = red, no pop; reduce motion = red, no animation; 0 console errors.
- **Not checked:** the owner's iPhone.
- **To reverse:** restore the old `WishlistButton.tsx` (gold `#735c00` colour on the card button, no `.wishlist-heart` span, no `data-no-pulse`) and delete the "Wishlist heart pop" CSS block and the test.

## 2026-12-20 (15) — 🖼️ Photo thumbnail strip settles on whole thumbnails after a hand-scroll (the "cut-off right border") — 🟡 STAGED, not pushed; no SQL, no env vars

- **Owner:** *"I don't like how the rightmost image thumbnail has its right edge of the border cut off… we've visited this issue in the past, but it still seems to persist."* Restated, then thumbnail mockup 1 (Today vs Fixed: 2px nudge, small and bigger swipe, two phone drags) → *"Build it"* with the four recommendations.
- **Cause (measured):** not the strip's size — at every computer/phone width and 100–300% display scaling the strip holds exactly whole thumbnails, and arrows/clicks line it up exactly (the 2026-08-02 width fixes hold). The owner's screenshot had every frame 2px right of the arrows' position (first frame 2px of white before it, fifth missing its 2px right side): the strip had been pushed sideways by hand — trackpad, Shift + wheel, finger drag — and it stayed wherever that stopped (nothing re-aligned it; `scroll-snap-align` on the cards does nothing without a snap type). Nudging it 2px on the dev site reproduced the screenshot pixel for pixel.
- **After:** when a hand-scroll ends (still for 140 ms, no finger down), the strip glides 0.2 s to the NEAREST whole thumbnail; reduce motion = instant. Both strips (product page and the full-screen viewer). Arrows, thumbnail clicks, the fit and the endless wrap are untouched — only wheel/touch marks a scroll as the shopper's own.
- **Code:** `src/lib/product-gallery-thumbnails.ts` — new `getSettledThumbnailScrollLeft`; `src/components/shop/ProductImageGallery.tsx` — `settleThumbnailTrack` + a hand-scroll effect in `useCircularThumbnailTrack`. Tests: 4 new in `src/lib/__tests__/product-gallery-thumbnails.test.ts` (the 214 → 216 case is the owner's).
- **Verified:** `npx vitest run` 243 files / 2988 tests · `npm run lint` 0 errors, 4 old `<img>` warnings · `npm run build` ✅ 636 pages · `npx tsc --noEmit` 0 errors. The first build stopped on `.next/dev/types/routes.d.ts`, a dev-server-generated file left with two copies spliced together; that folder was removed (it regenerates) and the rebuild passed. Dev site in headless Chrome with real wheel and touch input: tiny wheel nudge 205 → 216, small swipe 243 → 216, bigger 261 → 288, phone finger drag 313 → 288 (no movement while the finger was still down), full-screen viewer 252 → 216, reduce motion lined up at once; every settled state had 0 cut frames; › arrow still worked; 0 console errors.
- **Not checked:** the owner's own trackpad / iPhone.
- **To reverse:** remove the hand-scroll `useEffect` and `settleThumbnailTrack` from `ProductImageGallery.tsx`.

## 2026-12-20 (14) — ✨ "Pulse to confirm": buttons spring back and send out a soft gold ring when clicked — 🟡 STAGED, not pushed; no SQL, no env vars

- **Owner:** *"Let's try what I saw described as pulse to confirm for button clicks."* Pulse mockup 1 (Today / Proposed / Proposed – reduce motion, slow motion ×4, frame strips on the real product-page buttons) → *"Build it"* with the four recommendations.
- **Before:** a button sank in while held (`scale(.95)`) and simply popped back.
- **After:** on release the button springs back a touch past full size and a soft gold ring grows ~14px out of its edge and fades (~0.55 s). The ring is drawn outside the button, so nothing around it moves; the press-in while held is unchanged; disabled or busy buttons never pulse; it plays on click, tap and keyboard Enter/Space, including buttons that then open another page or the dialler. "Reduce motion" (the owner's desk Chrome): no spring, a gold glow fades in place.
- **Which buttons:** every `.gold-button`, `.outline-button`, `.dark-button` (sitewide and admin, one rule), plus the gold-looking buttons with their own styles — header Call Now (`.nav-cta`), homepage Buy / Sell / Visit Us (`.hero-cta`), Join the List (`.home-subscriber-join`) and the phones' bottom call bar (`.mobile-contact-bar a`). Text links, menus and photo arrows unchanged. An area can opt out with `data-no-pulse`.
- **Code:** new `src/lib/button-pulse.ts` (`PULSE_SELECTOR`, `pulseTarget`, `playPulse` — marks the button `data-pulse` for 700 ms, `data-pulse-pos` makes a static button `relative` only for the play); new `src/components/layout/ButtonPulse.tsx` (one capture-phase click listener, mounted in `app/[locale]/layout.tsx`); `globals.css` (`button-pulse-pop` / `-ring` / `-glow`, one `:is(...)` list kept equal to `PULSE_SELECTOR` — the test checks it). New test `src/lib/__tests__/button-pulse.test.ts` (4).
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors, 4 old `<img>` warnings · `npx vitest run` 243 files / 2984 tests · `npm run build` ✅ 636 pages (dev server stopped first, restarted after — it had been serving the old stylesheet). Dev site in headless Chrome with real mouse clicks: Join the List, Add to Cart, Make an Offer and header Call Now each played `button-pulse-pop` + `button-pulse-ring::after`, the ring caught mid-play, the parent box the same size before and during (nothing moved), the marks gone after 0.9 s; with reduce motion only `button-pulse-glow::after`; 0 console errors.
- **Not checked:** the owner's iPhone / Safari; admin pages in a browser (same rule); a ring next to a parent that clips its overflow may be cut off at that edge.
- **To reverse:** remove `<ButtonPulse />` from the layout (that alone stops it); then delete the two new files, the test and the "Pulse to confirm" block in `globals.css`.

## 2026-12-20 (13) — 👀 "Recently Viewed" row on product pages + bigger centred price and centred chips on both bottom rows — 🟡 STAGED, not pushed; no SQL, no env vars

- **Owner:** *"add another row of items just above [You Might Also Like] that says recently viewed… only show that row if they have recently viewed items… [the price] sits in the very bottom left-hand corner of the card, and it's very small. Let's put it in the center bottom of the card and make it a little bit bigger."* Mockup 1, then mockup 2 (*"instead of the spec chips being left anchored, make them centered"*) → *"Build it"* with the four recommendations.
- **Before:** product pages ended with "Keep Exploring / You Might Also Like" (4 same-category pieces); each card's price was 12px at the bottom left beside left-packed chips. Nothing remembered what a shopper had looked at.
- **After:** a "Pick Up Where You Left Off / Recently Viewed" row (ES "Continúe Donde Lo Dejó / Vistos Recientemente") sits just above You Might Also Like, a dashed line between. Up to 4 pieces, newest first, never the piece on screen, only pieces still for sale (sold ones drop out), prices live. No row at all until the shopper has viewed another piece; 1–3 pieces are centred at full card size. On both rows the title and chips are centred (title added after the build: *"also center the product title on those cards"*) and the price has its own centred line at the card's foot under a hairline: ~17.6px on a computer, ~14.5px on a 2-up phone, and every price in a row lines up. The shop page's own cards are unchanged.
- **Privacy:** the list (last 12 piece addresses) is kept only in the shopper's browser (localStorage `nej-recently-viewed`), never sent to us or saved to an account. The privacy page's browser-storage sentence now names "recently viewed pieces (kept only in your browser, never sent to us)".
- **Code:** new `src/lib/recently-viewed.ts`; new `src/components/shop/RelatedProductCard.tsx` (the one card + section frame both rows use; the column list moved here); new `src/components/shop/RecentlyViewedStrip.tsx` (client: records the view, reads the others fresh with the public Supabase client, `status = 'available'`); `RelatedProductsStrip.tsx` now uses the shared card; `app/[locale]/shop/[id]/page.tsx` adds the row; `globals.css` (`.related-product-price`, centred chips, short-row centring, `.product-strip--recent`); `app/[locale]/privacy/page.tsx`. New test `src/lib/__tests__/recently-viewed.test.ts` (6).
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors, 4 old `<img>` warnings · `npx vitest run` 242 files / 2980 tests · `npm run build` ✅ (dev server stopped first, restarted after; `.related-product-price` in the built CSS). Dev site in headless Chrome: first piece viewed → no Recently Viewed row; ring then bracelet → the ring shows in the row, above You Might Also Like; back to the ring → the bracelet; price 17.6px at 1280 / 14.51px at 390, price and chips centred (0px off), prices in a row level on the computer, 390 wide with nothing past the edge, Spanish heading "Vistos Recientemente", 0 console errors. Found and fixed while checking: piece addresses can be 90+ characters, so the stored-list check allows up to 200.
- **Not checked:** the owner's iPhone / Safari; a dark-background product page in a browser (the cards keep `product-light-surface`).
- **To reverse:** restore `RelatedProductsStrip.tsx`, the product page, `globals.css`, the privacy page; delete the three new files and the test.

## 2026-12-20 (12) — 🪄 Header menus grow out of the button you used (computer + phone) — 🟡 STAGED, not pushed; no SQL, no env vars

- **Owner:** *"origin-aware menus that grow out from the button that the user hovers over… on both desktop and on mobile."* Menus mockup 1 (Today / Proposed, slow motion) → *"Build it"* with the three recommendations (same timing everywhere; "reduce motion" respected; header menus only).
- **Before:** computer Sell / About lists faded in and slid down 4px from their left edge (150ms). The phone menu and its Sell / About lists were added to the page on open with a 180ms fade (`customer-menu-reveal`, only after the first page of a visit) and removed at once on close.
- **After:** computer lists grow from half size out of the middle of the word (Sell 16px, About 24px — exact in Spanish too, no measuring), items arrive one after another, and they shrink back into the word on leave (~¼ s open, faster close). The phone/tablet menu opens as a circle spreading from the menu button (the ✕ / MENU pill, measured on each open) and closes back into it; rows arrive one after another; Sell / About unfold down out of their row and the rows below slide down. Device "reduce motion" = instant, no movement (the owner's desk Chrome has it on — the laptop or phone shows the movement).
- **How:** `SiteHeader.tsx` — `.nav-dropdown-anchor` (as wide as the word, scales; the card hangs out of it), `openMenuFrom()` writes `--menu-origin-x/y`, the phone panel and sub-lists now stay in the page `inert` + hidden while shut (`data-open`), `aria-controls="site-mobile-menu"`. `globals.css` — the old `customer-menu-reveal` fade removed from the menus. New test `src/lib/__tests__/header-menus-grow-from-button.test.ts` (5).
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors, 4 old `<img>` warnings · `npx vitest run` 240 files / 2969 tests before the new file + the new 5 passing · `npm run build` ✅ 636 pages (dev server stopped first, restarted after). Dev site in headless Chrome: origins = middle of the word (16 / 24 px) and the button centre (364, 28 at 390; MENU pill at 820); frames mid-open and mid-close for all three; keyboard Tab from Sell reaches "Estate Jewelry", Esc closes (computer and phone); shut phone menu is hidden + inert and taps reach the page under it; 390 wide, nothing past the edge; reduce motion = 0 running animations, menu at once; 0 console errors.
- **Not checked:** Safari / the owner's iPhone (clip-path circle and grid-row unfolding are supported from iOS 16); Spanish in a browser.
- **To reverse:** restore `SiteHeader.tsx` and `globals.css`; delete the test.

## 2026-12-20 (11) — 🛒 Cart drawer: a Shipping drop-down with prices, tax on items + shipping, and the pick carries into checkout — 🟡 STAGED, not pushed; no SQL, no env vars

- **Owner:** *"can we show them the cheapest shipping option, or maybe a drop-down box right there in the little cart drawer… does it show them Florida sales tax if they're not signed in?"* Mockups 1–3 (3 = one price only, in the drop-down; the small note right-aligned under it) → *"Build it"* with the three recommendations (Insured picked first; Florida tax in the total + an "outside Florida" line; the pick is already chosen at checkout).
- **Before:** Shipping said "Calculated at checkout"; FL Sales Tax was 6% of the items only, shown to everyone; Est. Total = items + that tax (a $517 ring showed $548.02, then $578.76 at checkout for a Florida address).
- **After:** Shipping is a drop-down — Insured Shipping · $29 / Express 1–2 Day · $55 / Local Pickup, Naples · Free (prices follow the cart's value band; Express drops out at $5,000, as at checkout) — with one small note under it (USPS Priority Mail / Express / Registered Mail at $5,000+, or the showroom street). Tax = 6% of items + shipping, with "Florida addresses and pickup only."; Est. Total includes shipping; "Shipping outside Florida? No sales tax: $X" (not for pickup); "Your choice is already picked at checkout; you can still change it there." Checkout opens with the drawer's pick, and a change at checkout shows in the drawer (this tab only). The server quote still decides what is charged.
- **Code:** new `src/lib/cart-shipping-estimate.ts` (estimate from the same `checkout-shipping` / `checkout-pricing` functions; the remembered pick, sessionStorage `nej-shipping-choice`); `CartDrawer.tsx`; `CheckoutClient.tsx` (its `shippingMethod` state now reads the shared pick, default Insured); `globals.css` (`.cart-shipping-*`). New test `src/lib/__tests__/cart-shipping-estimate.test.ts` (6), including that the drawer's fee / tax / total equal `buildOrderDraft`'s for a Florida and an Ohio address at $517, $2,600 Express, pickup and $16,000.
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors, 4 old `<img>` warnings (`TextDealsManager.tsx`) · `npx vitest run` 240 files / 2969 tests · `npm run build` ✅ (dev server stopped first, restarted after). Dev site in the browser pane: the $517 ring showed $578.76 / $606.32 / $548.02 for the three picks (the mockup's numbers); the pick survived a reload; checkout opened with it; a change at checkout showed back in the drawer; 390px: box 16px (no iOS zoom), page 390 wide; the "Your choice…" line no longer leaves "there." alone (`text-wrap: balance`, tested in the page — the dev server kept serving the old stylesheet; the build has the rule).
- **Not checked:** Spanish drawer in a browser (strings are in the code); Safari / the owner's iPhone; a real order.
- **To reverse:** restore `CartDrawer.tsx`, `CheckoutClient.tsx`, `globals.css`; delete the two new files.

## 2026-12-20 (10) — 🔓 Buy receipt opened from the Log shows every box, locked; Edit unlocks — 🟡 STAGED, not pushed; no SQL, no env vars

- **Owner:** *"when admin views a buy receipt in the log, when they open it, we should see everything like we do when we are originally filling it out"* — height etc., and edit all of them. Mockup 1 (Today / Open locked / Edit / Printed copy) → *"Build it"* with the three recommendations.
- **Before:** opening a receipt showed only the printed shop copy; the ◇ never-printed boxes (name parts, full ID number, Issued by, Country, Gender, Race, Height, Weight, Hair, Eyes, Employer, Work phone, Marks) appeared only after pressing Edit. Edit already had every box and saved them all (`draftFromReceipt`, unchanged).
- **After:** the receipt page opens as the same form, every box filled and locked; **Edit** unlocks it; **Printed copy** shows the paper; a void receipt opens locked with no Edit; a Trade-in receipt shows its credit line and its Edit still goes to the Trade-in screen. The ID photo / thumbprint show without buttons until Edit (before, they could be changed without Edit).
- **Code:** `BuyReceiptSheet.tsx` (`locked`), `buy-receipt-sheet-css.ts` (`.brs-view-set`), `IdPhotoField.tsx` + `ThumbprintField.tsx` (`viewOnly`), `BuyReceiptDetail.tsx`. New test `src/lib/__tests__/buy-receipt-open-view.test.ts` (3).
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors, 4 old `<img>` warnings (`TextDealsManager.tsx`) · `npx vitest run` 239 files / 2963 tests · `npm run build` ✅ (dev server stopped first, restarted after). The real `BuyReceiptDetail` rendered with a made-up receipt + the site's CSS in headless Chrome: 1000px (every box shown, no add/remove buttons, Printed copy + Edit), Trade-in credit line, and true 390px phone emulation (page 390 wide, nothing past the edge).
- **Not checked:** behind the real admin sign-in; clicking Edit / Printed copy in a browser (the Edit path itself is unchanged); Safari on the iPad/iPhone (disabled boxes keep their colour via `-webkit-text-fill-color`).
- **To reverse:** restore those five files and delete the test.
## 2026-12-20 (9) — 📍 Refreshing the shop keeps your place — ✅ PUSHED (owner) + checked live 2026-12-20; no SQL, no env vars

- **Found while checking (8) on live:** refreshing the shop list still lost the spot (2300 → 984 at 1280, → 1600 at 390). (8) wrote the spot to the history entry on `pagehide`, and browsers drop that change during a refresh; the local pass was timing luck.
- **After:** the refresh spot is kept in the tab's storage and used once, only for a refresh or a return to the same address. Every restore is held for up to 1.5 s while the page settles (the phone layout shrinks about 400px just after loading) and lets go as soon as the visitor scrolls, taps or types.
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors, 4 old `<img>` warnings · `npx vitest run` 238 files / 2960 tests · `npm run build` ✅ 636 pages · production build in headless Chrome: 18 of 18 refreshes exact (1280 and 390, slow network too), 44 returns, none lost.
- **Live check 2026-12-20 18:17 UTC:** 18 of 18 refreshes exact, 44 returns, none lost, 0 page errors (headless Chrome, 1280 and 390).
- **Owner's iPhone, live, 2026-12-20:** works (covers (8) and (9)).
- **To reverse:** restore the previous deploy's files.

## 2026-12-20 (8) — 📍 The shop always returns to where you were — ✅ PUSHED (owner) + checked live 2026-12-20: every way BACK works, refresh did not (fixed in (9)); no SQL, no env vars

- **Owner:** *"anytime they go back where they were scrolling before, it should preserve scroll position."*
- **Before (measured on live, headless Chrome, 1280 and 390):** Back and "Back to Shop" straight from an item already worked. Lost: item → related item → "Back to Shop" (top of the shop), and refreshing an item then Back (984 instead of 1600, desktop). Refreshing the list itself also landed at 984 (found on the new build).
- **After:** "Back to Shop" on any item uses the last spot in the list, with its page and filters, however many items were opened since; "Back to Orders" / "Back to Admin" are untouched. Back, swipe and refresh read the spot from the list's own browser-history entry. Items opened from the Saved or Cart panels count too.
- **How:** `lib/shop-return.ts`; one click listener in `ShopScrollRestoration` (`ShopNavigationProgress.tsx`) replaces the handlers in `ProductCard` and `ProductListRow`.
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors, 4 old `<img>` warnings · `npx vitest run` 238 files / 2959 tests · `npm run build` ✅ 636 pages · production build in headless Chrome: 41 returns, none lost (pages, filters, list view, Spanish, slow network, refresh, related items, Saved panel, homepage).
- **Not checked:** Safari / a real iPhone; the two-items-in-a-row case at desktop width (passed at phone width).
- **To reverse:** restore the previous deploy's files.

## 2026-12-20 (7) — 🕰️ Price feed down → the last known gold/silver price, site-wide — ✅ PUSHED (owner) + checked live 2026-12-20; ✅ SQL run by the owner 2026-12-20 (`supabase/spot-last-known-2026-12.sql`)

- **Owner:** *"Instead of falling back to a set $3,300 and $33, can we fall back to the last known gold or silver price site-wide?"*
- **Before → after:** the built-in $3,300 / $5,500 gold and $33 silver numbers are deleted from the code. When the feed cannot answer for a metal, the site uses the last real quote it saved, and says when it was real: "as of Dec 20, 11:17 AM" (Gold and Silver pages), the Spot Prices line, the tap note on the shop's spot pills, "Last updated" on a product page. Each metal fails alone.
- **Selling on it:** checkout and Make an Offer accept a last known price up to **2 hours** old (`LAST_KNOWN_SELL_LIMIT_MS`, Claude's number, owner told). After that pages still show it, but buyers are asked to call. Agreed offers and fixed-price items are not affected.
- **Never uses a saved price:** eBay, Etsy, Facebook, Instagram, the Google/Meta feed, Deep Field, the recorded site price of an eBay/Etsy sale, and the price locked when a piece is marked Sold. The feed, Deep Field, sale-record and Sold-lock guards now check per metal (closes (5) item 3).
- **How it is saved:** `remember_spot_prices()` writes one row per metal in `spot_last_known`, from the price check open pages make and from the 30-minute eBay job, so it stays fresh with no visitors. An older quote never replaces a newer one. It is read only when the feed fails.
- **Until the SQL runs:** nothing breaks; with the feed down, pages show a dash / "Call for price" and checkout refuses spot-priced items. Each price check logs "Last known spot price not saved".
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors, 4 old `<img>` warnings · `npx vitest run` 238 files / 2958 tests (new `spot-last-known.test.ts`) · `npm run build` ✅ 636 pages. Dev server with the feed cut off and stand-in saved prices, headless Chrome at 375 and 1280: shop, Gold, Silver (EN + ES), Spot Prices (EN + ES), product page; feed fully down, silver only down, and nothing saved. No sideways scroll; product page also at 320.
- **Not checked:** a real outage on live; the 30-minute job's save (needs the push); a real checkout during an outage; the admin screens.
- **Live check of (5) and (7), 2026-12-20 17:06–17:12 UTC:** 11 pages 200, no $3,300, product feed 200; with simulated prices the digits rolled on 7 page/size pairs with 0 page errors; a product page left open checked at 5:00 by itself and restarted its countdown; with the dev server off, the live site saved newer quotes. Market closed (Sunday), so no real move was seen.
- **After the SQL (2026-12-20):** the check read true | true | false; a price check on dev saved all four metals (gold 3657.75, silver 42.9065, quoted 16:53 UTC); a public caller is refused the save (401, permission denied).
- **To reverse:** restore the previous deploy's files; the table can stay.

## 2026-12-20 (6) — 🛡️ Checkout and Make an Offer refuse silver when only silver's price is missing — ✅ PUSHED (owner) 2026-12-20; no SQL, no env vars

- **Owner:** *"Fix it"* (the gap found in (5)).
- **Before → after:** if the feed answered for gold but not silver, spot-linked silver was priced on a built-in $33/oz. Now checkout refuses those pieces by name and gives the phone number, as it already did when the whole feed was down. Make an Offer treats the piece as having no price for now. Gold, fixed-price silver and already agreed offer prices still sell.
- **How:** `checkout-pricing.ts` and `offers-server.ts` ask `isSpotPriceUnavailable` per item instead of looking only at the feed's `source`.
- **Verified:** `npx tsc --noEmit` 0 errors · `npx eslint src/lib` 0 problems · `npx vitest run` 237 files / 2945 tests (new `checkout-missing-silver.test.ts`) · `npm run build` ✅ 636 pages.
- **Not checked:** a real checkout with the silver quote missing (it cannot be caused on demand).
- **Same gap, not changed:** the Google/Meta product feed, the Deep Field sync and the recorded site price of an eBay/Etsy sale (`TASKS.md` (5) item 3). eBay and Etsy price updates already check per metal.
- **To reverse:** restore the previous deploy's files.

## 2026-12-20 (5) — 🎰 Prices update by themselves and roll into place — BUILT + ✅ PUSHED (owner) + checked live 2026-12-20; no SQL, no env vars

- **Owner:** asked for a number odometer anywhere a number updates; mockup with two styles → *"Build style A"* (only changed digits roll).
- **Before → after:** prices changed only on a page refresh, and the product page countdown did nothing at 0:00. Now open pages ask for the current spot every 5 minutes (and on return to the tab), and changed digits roll for about a second.
- **Where:** shop cards and list rows, gold/silver badges, product page (price, scrap value, spot, trade-in line, related pieces), `/spot-prices` (four metals + per-gram tables), the gold and silver pages, saved items, cart. ⛔ Not checkout. TradingView charts are theirs and unchanged.
- **$3,300 backup gold price:** no longer shown on these pages. With the feed down: spot and scrap show a dash, spot-linked items say "Call for price" / "Llame para precio", the trade-in line and the product's price schema are left out. An open page keeps its last good price and retries each minute.
- **Tapping a spot badge** now asks for the current spot instead of reloading the page's data; the note says "Price is current" or "Could not refresh".
- **How:** `lib/live-spot.ts` (one shared store), `lib/rolling-digits.ts`, `lib/spot-figures.ts`, `components/shop/RollingPrice.tsx`, `components/shop/LivePrices.tsx`. `/api/metal-prices` also returns platinum, palladium and the quote time; its CDN cache went from 300 s + 300 s stale to 30 s. The feed itself is still read at most once per 5 minutes.
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 old img warnings) · `npx vitest run` 236 files / 2940 tests (new `live-rolling-prices.test.ts`) · `npm run build` ✅ 636 pages. Headless Chrome on dev with made-up spot moves: shop (1280 + 375 px), one product page, `/spot-prices` EN + ES, gold, silver, saved items, cart; price boxes kept their size and place, no sideways scroll, feed-down kept the prices, reduced motion changed without rolling.
- **Not checked:** a real 5-minute wait on a real market move, Safari / a real iPhone, production.
- **Found (fixed in (6)):** if the feed answers for gold but not silver, checkout would price silver items on a built-in $33 silver number (`pricing.ts` `FALLBACK_SILVER_SPOT`; the checkout guard in `checkout-pricing.ts` looked only at `source`).
- **To reverse:** restore the previous deploy's files; nothing in the database changed.

## 2026-12-20 (4) — 📚 Docs trimmed, session CLOSED; no code, no SQL, no env vars

- **Owner:** *"update and trim docs … and end session"*. **Before → after:** CHANGELOG 2,936 → 86 KB, TASKS 976 → 99 KB, DECISIONS 741 → 139 KB, CURRENT_STATUS 504 → 2 KB.
- **Moved, not deleted:** older changelog entries by month, decisions from before November (title index kept in `DECISIONS.md`), and full copies of the old TASKS and CURRENT_STATUS are in `archive/`. Checked by script: 0 lines missing.
- `TASKS.md` starts with a dated list; 223 open items from October to early December are one line each, and 63 older blocks are listed by title. None of those were re-checked, so some may already be done.
- **Still staged, not pushed:** (3), the "Trade-in — no sales tax" box. The owner is adding other updates before one push.
- **To reverse:** copy the two full files back from `archive/`, and paste the archived entries back into CHANGELOG and DECISIONS.

## 2026-12-20 (3) — ⚖️ Trade-in sale: "Trade-in — no sales tax" box per item — BUILT + ✅ PUSHED (owner) 2026-12-20; no SQL, no env vars

- **Owner:** *"allow admin to remove tax on an item that is going towards a customer's payout"*. Mockup 1 → *"Yes, build it"*.
- **Before → after:** every non-bullion item on a Trade-in sale was taxed 6% on its full price. Now a ticked item is untaxed up to what the gold is worth and taxed on the rest. Gold $1,500 / item $600: tax $36 → **$0**, payout $864 → **$900**. Gold $1,000 / item $1,460: tax $87.60 → **$27.60**, customer pays $547.60 → **$487.60**. Starts unticked; unticked items work as before.
- **Where:** item cards on the Trade-in sale only (new and ✎ Edit order). It and the Bullion box clear each other. In-store and Remote never show it, and their routes ignore it.
- **What says so:** the tax line on the form, the paper receipt, invoice / emailed receipt ("Trade-in — not taxed" / "Intercambio — sin impuesto"; "tax only on the rest" when partly covered), the order page tag, the order's automatic note, Change history.
- **How:** `payment_response.trade.no_tax_items` (order_items ids) + `no_tax_amount`; no new column. Rule: `tradeNoTaxAmount` (`lib/in-store-sale.ts`), read only by `normalizeTradeInSaleInput`; edits through `lib/order-edit.ts` (`taxFreeParts`). Less gold on an edit brings the tax back.
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 old img warnings) · `npx vitest run` 235 files / 2923 tests (new `trade-no-tax.test.ts`) · `npm run build` ✅ 636 pages. The real form drawn on a temporary dev page (deleted, saving blocked): both examples to the cent in Chrome, and 375 px with no sideways scroll.
- **Not checked:** a real save, print, email or edit of a ticked sale (dev writes to the live database).
- **To reverse:** leave the box unticked (tax is then exactly as before), or restore the previous deploy's files; nothing in the database changed.

## 2026-12-20 (2) — ✅ 2026-12-19 (5) is LIVE: Buy Receipts log pages + picker pushed by the owner; docs only here

- **Checked on production in the owner's Chrome, read-only:** first page "Showing 1–25 of 111", BUY-00115 to BUY-00091; last page (5 of 5) "Showing 101–111 of 111", ending at BUY-00003.
- **Not checked:** the "Previous customer" picker on live, "Print here" from the Log, Delete, and the Log on a real phone. Check-up 2026-12-26.

## 2026-12-20 (1) — Session CLOSED, docs only; 2026-12-19 (5) is STAGED, push not confirmed

- The Buy Receipts log pages and the picker change are in staging. The owner asked about pushing as the next step but has not said it is done. No code changed since (5); no SQL, no env vars.
- **Next session:** ask whether it is live, then `TASKS.md` 2026-12-19 (5) items 2–4.

## 2026-12-19 (5) — 🧾 Buy Receipts → Log: pages (25 / 50 / 100), every receipt reachable; "Previous customer" searches everything — BUILT + STAGED, **not pushed**; no SQL, no env vars

- **Owner:** only a certain number of receipts showed. Mockup 1 approved: *"yes, build it, and make sure we remove the 100 limit, so the previous customer picker has access to all receipts, not just latest 100 and admin can get access to all too"*.
- **Cause:** the Log page asked for `.limit(100)` (`log/page.tsx`), and its search / FinderPawn box had a default limit of 100 (`api/admin/buy-receipts/route.ts`). The count beside the search counted only the rows on screen. The picker had its own limit: the newest 40 matches per table (`customer-lookup-server.ts`).
- **Before → after:** newest 100 only → all 111 (BUY-00003 to BUY-00115), 25 a page, page bar under the list, true total beside the search. Search and "Not in FinderPawn yet" page through all their matches.
- **How:** `lib/buy-receipt-log.ts` (new) filters, counts and ranges in the database and selects only the 16 columns a row shows; "Print here" loads the whole receipt when pressed. A page past the end gives the last page. `components/admin/AdminPagination.tsx` (new) is the bar, in the shop bar's style.
- **Back from a receipt** returns to the same page and search. The choice is kept on the history entry, not in the address, so a seller's name or phone is not left in the browser history.
- **Picker:** reads every matching receipt and paid order, 1,000 at a time until done. It still lists 8 people, newest visit first; typing more narrows it.
- **Also:** the receipt number no longer breaks over two lines; on a phone the seller column is wider.
- **Verified:** `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 old img warnings) · `npx vitest run` 234 files / 2909 tests (new `buy-receipt-log.test.ts`; two source-text tests pointed at the new file) · `npm run build` ✅. Dev in the owner's Chrome, read-only: 111 seen / 111 unique over 5 pages, 100 a page, search for BUY-00003, FinderPawn box (36), Back, and the picker finding BUY-00003's seller. The table fits an iPad's width (956 of 956 px). The page bar alone was drawn at 375 px, no overflow.
- **Not checked:** "Print here" and Delete (no test prints or deletes on live data), and the whole page on a real phone.
- **To reverse:** restore the files named above from the previous deploy; nothing in the database changed.

## 2026-12-19 (4) — 🔎 "Website - Lead form submit" reads **Misconfigured**: tracking WORKS, the label is a quiet spell; nothing changed (no code, no Ads setting, no SQL)

- **Google's only stated issue:** "Conversion has not received tag pings in the last 7 days". Last event ping Dec 6, 12:32 AM.
- **Saved leads match Google's count:** since Nov 19 the site saved 3 leads with an ad click (contact Nov 19 and Nov 22, free evaluation Dec 6 12:32:14 AM ET); Google's Webpages tab (Nov 19 – Dec 18) shows contact 2, free-evaluation 1. After that Dec 6 lead: 4 more saved (1 inquiry, 3 contact messages), none with an ad click ID, so none was expected to ping. Read: dates, item title and click-ID presence only.
- **Live forms tested (headless Chromium, production, submit answered by the test, Google hits blocked: no lead, email or conversion created):** `/free-evaluation?gclid=test` and `/contact?gclid=test` each loaded the tag once, sent the click ID, and fired the lead label only after the accepted submit; `/contact` without a click ID loaded no tag and fired nothing. Not proven: that Google credits a new one, which needs a real ad click.
- **Seen in the same test, minor:** the security policy blocks one extra Google image request (`ad.doubleclick.net/ccm/s/collect`). It is not the conversion request, and the 3 real leads were counted anyway.

## 2026-12-19 (3) — ⏸️ Google Ads: NEJ Competitors **PAUSED** + `covenant` negative **REMOVED** from NEJ Sellers (owner: *"yes, if thats what you recommend"*); no code, no SQL, no env vars

- **Why:** about $148 spent with 0 conversions, past the ~$60 pause line; `DECISIONS.md` (2026-10-31) says the two changes go together, otherwise no NEJ ad can show on Covenant searches.
- **Applied + verified on fresh loads:** Competitors status Enabled → **Paused** (its $5/day budget, ad and 5 keywords are kept). Sellers negatives 118 → **117**; only `covenant` (broad, campaign level) removed. No passkey prompt.
- **Running budgets now:** Sellers $75 · Coins $15 · Lee $12 = **$102/day**. The table's account total read $102 right after the save and $107 on the next load; it lags.
- **To reverse (both together):** Sellers → Negative keywords → + → `covenant` (broad, campaign) → Save; then Campaigns → the dot beside NEJ Competitors → Enable.
- **Check-up ~Sat Jan 2, 2027:** `TASKS.md` top block item 3.

## 2026-12-19 (2) — 💵 Google Ads: Sellers budget $150 → **$75.00/day** (owner: *"Lower it to $75"*); account $182 → $107/day; no code, no SQL, no env vars

- **Why:** the 12-02 (4) short test was never lowered; Dec 3–15 cost $97.05 per conversion vs $31.87 before — numbers in (1) below.
- **Applied + verified on a fresh load:** Sellers $75 · Coins $15 · Lee $12 · Competitors $5 = $107/day. No passkey prompt. Google's own estimate in the editor: 57 fewer clicks, about $534 less cost (period not shown next to it; the examples below it are per week).
- **Not changed:** Competitors (pause is still the owner's call).
- **To reverse:** Campaigns table → Sellers Budget cell → `150.00` → Save.
- **Check-up ~Sat Jan 2, 2027:** `TASKS.md` top block item 3.

## 2026-12-19 (1) — 📖 Google Ads overdue check-ups RUN (read-only, owner's desk Chrome) — NOTHING changed; Sellers was still on the $150/day test; two owner decisions open

- **Owner:** *"run the ads check ups with chrome"*; the owner signed in again ("Verify it's you"). Desk Chrome `4845baac…`, `ocid=8552080464&authuser=4`. Report date views were changed, no account setting.
- **Budgets now:** Sellers **$150** · Coins $15 · Lee $12 · Competitors $5 = **$182/day**. The 12-02 (4) "short test" on Sellers was never lowered.
- **Dec 3–15 vs the Nov 18 – Dec 1 baseline (12-02 (1)):**

| Campaign | Spend | Clicks | Conv. | Cost/conv | CPC | Lost to budget | Baseline |
|---|---|---|---|---|---|---|---|
| Sellers | $1,940.48 ($149/day) | 381 | 20 | $97.05 | $5.09 | 6.5% | $605.57 in 14 days, 19 conv, $31.87, CPC $2.73, 19.3% lost |
| Coins + Bullion | $194.94 ($15/day) | 34 | 4 | $48.73 | $5.73 | 5.3% | $7.96/day, 5 conv, $22.30 |
| Lee County | $167.15 ($12.86/day) | 42 | 2 | $83.58 | $3.98 | 33.9% | 1 conv, $102.85 |
| Competitors | $61.29 ($4.71/day) | 12 | 0 | — | $5.11 | 15.4% | $54.82, 0 conv |
| Account | $2,363.86 | 469 | 26 | $90.93 | $5.04 | 13.2% | $874.74, 303 clicks, 25 conv, $34.99 |

- **Dec 2–18 (whole test so far):** account $2,858.32 / 570 clicks / 39 conv / $73.30. Sellers $2,321.83 / 457 / 31 / $74.91; Lee $211.48 / 54 / 3 / $70.49; Coins $231.78 / 41 / 5 / $46.36; Competitors $93.23 / 18 / 0.
- **Sellers:** over the > ~$80 line on Dec 3–15 → the rule says lower. About $1,335 more than the baseline bought 1 more conversion; the CPC nearly doubled. Recommended $75 (the 12-02 plan), owner decides. ⛔ Walk-ins are not in these numbers.
- **Coins:** keep $15. The coins group on `/gold-silver-coins`: 21 clicks / 1 conv (4.8%), under the ~30 clicks needed to judge the page → no switch back. **Bullion & Bars is showing** (276 impr / 13 clicks / 3 conv / $25.43) → the 3 paused bullion keywords stay paused. New coins ad 113 impr / 13 clicks / 0 conv; older ad 103 / 8 / 1 → too thin to pick one. Keywords read (first 25 rows): every enabled one Eligible; the rest of the list was not read.
- **Coins search terms:** no everyday-coin searches clicked. Off-target: "where to sell copper bullion near me" (1 click, $5.23), "gold buyers in ct" (58 impr, 1 click, $5.94).
- **Lee:** between the rules (≤ $40 keep; > $100 lower) → hold $12. Terms seller-shaped.
- **Competitors:** about $148 spent with 0 conv ($54.82 through Dec 1 + $93.23 Dec 2–18) → past the ~$60 line → owner's call to pause. 9 of 12 clicks = "covenant jewelry buyers".
- **Phone number (call asset):** account total 233 impr; Sellers 114 + Coins 85 = 199, so 34 came from Lee + Competitors (worked out by subtraction) → it shows there. "Phone calls 0" is expected: no forwarding number.
- **Reworded ads (12-02 check-up):** all 5 copies Eligible and drawing clicks on Dec 3–15 (99 + 36 + 27 + 26 + 8 = 196) → no harm. Read on this window, not the planned Nov 26 – Dec 1 (the picker collapsed to one day).
- **Spanish keywords (11-27 check-up):** the five added 10-30 have 0–6 clicks each → under the 15-click line, keep. An older one, `"comprador de oro"`, took 17 clicks / $93.51 / 0 conv → watch.
- **Directions (12-10 check-up):** 64 on Nov 27 – Dec 9 (13 days) vs 45 on Nov 13–26 (14 days) → up, keep. Includes Google's own map directions and the bigger budget.
- **Flag, not changed:** "Website - Lead form submit" reads **Misconfigured** in Goals, though it recorded 3 on Nov 13–26 and 1 on Dec 2–18. Cause not looked into.
- **Driving:** date picker on the Campaigns / Ads pages: Start ≈(785,111), End ≈(905,111); on Goals ≈(925,111) / (1042,111). Typing a start later than the old end collapses the range → read the label back each time.
- **To reverse:** nothing to reverse. No code, no SQL, no env vars.

## 2026-12-17 (4) — 💳 Payment review APPROVED + ✅ LIVE (main@e4c5e2a; first build hit the Google Fonts flake, Retry published it) + refund button fixed
- Owner ran `paypal-refund-ready-fix-2026-12.sql` → `paypal_refund_hardening_ready()` = true; sandbox test: hold → approve → **Refund in PayPal** from the order page → order Refunded, `paypal_refunds` row with request_key (first ever), PayPal capture REFUNDED. Test order, refund row and piece deleted (dry-run first).
- Owner: "approved to go live". `.env.local` back on LIVE PayPal keys. LIVE webhook (3KC0…) gained PAYMENT.AUTHORIZATION.CREATED + VOIDED (done in Chrome, owner's business dev login).
- Verified: tsc ✅ · lint ✅ · vitest ✅ · build ✅ (see CURRENT_STATUS). Staging synced.
- Live check 12-17 (owner asked): /, /shop, /checkout, /order-lookup, /pay, sitemap 200; sweep (no/bad secret), review + security APIs anon → 401; unsigned webhook → 401; capture with no id → 400; live checkout bundle contains "waiting for our review", over_online_limit, turnstile. Sweep cron verified by owner SQL: all 200s after the deploy.
- Sign-up CAPTCHA verified 12-17 (no change): Supabase enforces Turnstile — no-token sign-in → captcha_failed; fake token → invalid-input-response (secret valid). Cloudflare's "siteverify isn't being called" banner = stale.
- Bot check ON 12-17: owner added `TURNSTILE_SECRET_KEY` (Netlify) + redeploy; live admin API turnstileServerKey=true. To reverse: delete the variable + redeploy (check goes back to 'off', no risk points).
**To reverse:** see `features/payment-review.md` → To reverse; webhook events can be unticked in PayPal Developer → Live → NaplesEstateJewelry → Live Webhooks.
## 2026-12-17 (3) — 🧾 "Refund in PayPal" button: cause found + SQL fix written (old bug since 2026-08-13) — ⛔ SQL not run yet
**Before:** `paypal_refund_hardening_ready()` checked for the 8-arg `apply_paypal_refund` that `paypal-refund-ledger-2026-08-13.sql` dropped → false → the admin refund button refused every refund (webhook-synced refunds unaffected). **After (once run):** `supabase/paypal-refund-ready-fix-2026-12.sql` checks the 9-arg signature. No app code change.
**To reverse:** re-run the function from `paypal-checkout-hardening-2026-07.sql` (puts back the 8-arg check, i.e. the button refuses again).
## 2026-12-17 (2) — 💳 Payment review SANDBOX TEST run — 10 of 12 pass, 2 not runnable here, 1 old refund-button problem found; fixes made; still NOT staged/pushed
**Before:** built, untested against PayPal. **After:** tested end to end on dev (LIVE DB + PayPal sandbox): hold, approve, reject + flag, expiry, reminder, double-click, race, $10k cap, 3-D Secure all pass (table in `features/payment-review.md`). Fixes: 3DS result read back from the order; Delete Order locked while held; email-history label; "1 point". `.env.local` now on SANDBOX PayPal keys (LIVE lines commented `# LIVE`). Test orders, piece and flags deleted.
**Verified:** tsc ✅ · lint ✅ (0 errors) · vitest 2903/2903 ✅ · build ✅.
**To reverse:** the fixes are small edits in `payment-review-server.ts`, `payment-review.ts`, `OrderDetailPanel.tsx`, `PaymentReviewCard.tsx`; `.env.local`: un-comment the `# LIVE` PayPal lines and delete the SANDBOX block.

## 2026-12-17 (1) — 💳 Payment review: every online payment is held until the owner approves — BUILT, NOT staged, NOT pushed, SQL NOT run
**Before:** `/api/paypal/capture-order` captured (charged) the moment the buyer approved; the piece went Sold + Paid at once; no risk scoring; no review step.
**After:** PayPal orders are AUTHORIZE-intent; approval becomes a hold (`holdApprovedOrder`), the piece shows Sold and comes off eBay/Etsy, the order shows **Held · Review** with a Payment review card (risk reasons, PayPal checks, hold clock, note, Approve & capture / Reject & release with confirm boxes, payment history). 72 h auto-release via a 15-min pg_cron sweep (reminders 24 h / 48 h). Settings → Payment security. Buyer screens/emails say "authorized — not charged yet". Fulfillment, labels, Mark Paid/Cancel locked while held (UI + DB trigger). Webhook handles AUTHORIZATION.CREATED/VOIDED. Turnstile bot check + per-email rate limit on create-order. $10,000 online cap.
**Files:** see `features/payment-review.md` → Files. SQL: `supabase/payment-review-2026-12.sql` (additive).
**Verified:** tsc ✅, lint ✅, vitest 2902/2902 ✅, build ✅. ⛔ Not run against PayPal sandbox yet; not seen in a browser.
**To reverse:** before deploy — restore the changed files from the owner's repo copy and delete the new ones; after deploy — Settings → Payment security: auto-capture under a high amount, or restore the old capture route + `intent: 'CAPTURE'`. SQL is additive (nothing to undo for old orders).

## 2026-12-13 (33) — ✅ (32) Apt · Work phone · Marks LIVE — owner ran the SQL, pushed and deployed (this also carries (31) and (30)); checked in Chrome

- Checked read-only in the owner's Chrome on production; nothing typed, saved, copied or printed, and the print station was not opened.
  - **New receipt** form: the Seller rows read Last · First · Middle · DOB · Gender / Phone · Work phone ◇ · Email / Street · Apt · City · State · ZIP · Country ◇ / ID type · ID number · Issued by · Race / Height · Weight · Hair · Eyes / Employer ◇ · Marks / scars / tattoos ◇.
  - **Log**: loads 98 receipts with no "could not be loaded", which shows the new columns are in `BUY_RECEIPT_COLUMNS` and present in the database.
  - **BUY-00102** opens. Its FinderPawn card's "Not filled in (optional)" list does not name the three new boxes (correct, they are optional), and the paper shows no Work phone or Marks.
- Still open: the first real receipt with an Apt, work phone and marks (printed copy plus the bookmark on FinderPawn). 📅 Dec 20, `TASKS.md` (32) item 3.
- **Session end (docs only):**
  - `TASKS.md` (31) and (30) are marked pushed.
  - The FinderPawn memory is updated.
  - The scratch build copy and helper scripts are deleted. The two mockups stay in the session scratchpad, outside the project.
  - Verification this session: `npx tsc --noEmit` 0, eslint 0 on the changed files, `npx vitest run` 232 files / 2884 tests pass, scratch `npm run build` exit 0 (624/624 pages), and the live read-only Chrome check above.

## 2026-12-13 (32) — 🪪 Buy receipts: Apt, Work phone and Marks/scars/tattoos (FinderPawn's last three customer boxes) — BUILT + STAGED, not pushed; ⛔ SQL FIRST (`supabase/buy-receipts-finderpawn-extra-2026-12.sql`); no env vars

- **Owner asked:** "add a few fields to the buy receipts form still: work phone, marks/scars/tattoos, etc. Look at the customer info form on FinderPawn." Claude opened a blank FinderPawn Create Ticket form in the owner's Chrome, read all 43 boxes (nothing typed), and closed the tab. Three customer boxes were missing: **Apt** (`Suite`), **Work Phone** (`WorkPhone`) and **Marks/Scars/Tattoos** (`Marks`). All three are optional on FinderPawn. Mockup 1 was approved with "Yes, build it".
- **Left out on purpose:** the vehicle and trailer boxes (hidden on FinderPawn's form), the pawn-loan maturity date, default date and finance charge (we buy outright), and FinderPawn's customer photo upload (browsers never let a page put a file into an upload box, so it stays manual).
- **Form (Seller section):** Phone · **Work phone ◇** · Email / Street · **Apt** · City · State · ZIP · Country / … / Employer ◇ · **Marks / scars / tattoos ◇**. Employer moved to the last line to make room. None of the three is required, none turns grey when empty, and none is on FinderPawn's "Not filled in" reminder.
- **Prints:** Apt only. It joins the street on both copies and in the seller email ("1450 Pine Ridge Rd, Apt 4B"; Spanish copy "Apto. 4B") through `streetWithApt` in `lib/buy-receipts.ts`. ⛔ Work phone and Marks are never printed or emailed.
- **They flow everywhere Employer does:**
  - The draft, save and load (`lib/buy-receipts.ts`, `BUY_RECEIPT_COLUMNS`).
  - The "Fill FinderPawn" bookmark and "Copy for FinderPawn" (`lib/finderpawn.ts`, which sends `Suite`, `WorkPhone` as 10 digits, and `Marks`).
  - "Previous customer" (`SELLER_FILL_KEYS`).
  - "Fill form from ID": it now asks for the apartment separately (`apt`, e.g. "4B"; "Apt 4B" / "#4B" / "Suite 210" are reduced to the unit) and fills it only together with an empty Street. It never reads marks.
- **SQL** (`supabase/buy-receipts-finderpawn-extra-2026-12.sql`, safe to re-run): adds `seller_apt` (≤20), `seller_work_phone` (≤30) and `seller_marks` (≤120). It also re-defines `guard_buy_receipt_finderpawn()` so a VOID receipt freezes the three new columns too. ⛔ Run it BEFORE the push: the receipt pages, the Log and the print station read these columns, and without them they show "could not be loaded". **Dev already reads the live database**, so receipt pages on dev 3007 show that error until it runs. The blank New receipt form works without it.
- **Files:** `lib/buy-receipt-details.ts` (max lengths), `lib/buy-receipts.ts`, `lib/customer-fill.ts`, `lib/finderpawn.ts`, `lib/buy-receipt-id-read.ts`, `lib/buy-receipt-email.ts`, `components/admin/buy-receipts/BuyReceiptSheet.tsx`, `components/admin/buy-receipts/buy-receipt-sheet-css.ts` (new `.brs-c8`; tablet Street 6 + Apt 2; phone Street 8 + Apt 4, Work phone and Marks across, the Marks hint gives way in place). Tests were updated in `buy-receipts`, `buy-receipt-id-read`, `finderpawn` and `buy-receipt-phone-layout`.
- **Verification:**
  - `npx tsc --noEmit` 0.
  - eslint 0 on the 12 changed files.
  - `npx vitest run`: **232 files / 2884 tests pass**.
  - Scratch-copy `npm run build`: exit 0, "Compiled successfully", 624/624 pages (copy removed afterwards).
  - Chrome, dev 3007, New receipt form, read-only (nothing typed or saved): rows match the mockup at 2560 wide. In 700 and 390 popups every row is full with no holes, and there is no sideways scroll (scrollWidth 685 / 375).
  - **Not verified:** a real save, the printed Apt, and the bookmark filling Suite / WorkPhone / Marks on live FinderPawn. The FinderPawn ids come from the form read on 12-13. All of these need the SQL and a real receipt.
- **To reverse:** remove the three boxes and their fields (the files above). The columns can stay; they are NULL-able and unused.

## 2026-12-13 (31) — 🏷️ Best Offer in the bulk "Review before submitting to eBay" window — BUILT + STAGED, not pushed; no SQL, no env vars. Plus a correction to (30)

- **Owner asked:** in Products → select → Actions → sync to eBay, the review window should let you turn on Best Offer the way the single-item eBay form does. Mockup 1 approved as drawn ("Yes, build it"): below Shipping, saves on Submit, with a "use for the next item too" box. **Etsy:** nothing added. Etsy's listing API, which the site uses, has no Best Offer / Make an Offer setting.
- **Now** (`src/components/admin/SelectedMarketplaceReviewFlow.tsx`, eBay only):
  - A **Best Offer** section below Shipping, with "Allow offers" and, when on, the same "Minimum offer" picker as the drawer (No minimum / $ off / % off / fixed) and the same "Today: offers under …" line.
  - It opens with what the item already has saved (`payload.bestOfferEnabled` / `payload.offerMinimum`, which the eBay preview already returned).
  - Nothing is saved until **Submit**. Skip item and Back leave the item alone.
  - On Submit, the minimum saves first through `/api/admin/ebay/offer-minimum`, then "Allow offers" through `/api/admin/ebay/best-offer` (`skipIfUnchanged`), then the normal sync. These are the same routes as the drawer, and an unchanged value makes no call. A bad minimum stops the submit with "Minimum offer: …".
  - **"Use these offer settings for the next item too"** (unticked by default; hidden on the last item) carries the typed values to the next item, where they can still be changed.
- **Shared code:** the minimum box's typed-state helpers (`OFFER_MINIMUM_LABELS`, `OfferMinimumDraft`, `offerMinimumDraftFrom`, `offerMinimumSettingsFromDraft`) moved from `EbayProductPanel.tsx` into `lib/ebay/best-offer.ts`, plus the new `offerMinimumChanged`. The drawer behaves the same. New tests: `lib/ebay/__tests__/offer-minimum-draft.test.ts`.
- **Correction to (30):** that entry said vitest was not run because only classes changed. It should have been run. `viewport-units.test.ts` failed, because `md:min-h-dvh` put a third `h-dvh` match in `AdminShell.tsx` and broke the rule "a scrolling page must not size to dvh". Fixed: the laptop minimum is now `md:min-h-svh` (identical on a laptop, where svh = dvh). The test's comment now records the phone-only lock. (30)'s text was updated to `md:min-h-svh`.
- **Gates:** `npx tsc --noEmit` 0; eslint 0 on the four touched files; `npx vitest run` **232 files / 2880 tests** pass; `npm run build` in a scratch copy (see 12-13 (30) for why). Browser: ✅ seen on dev in the owner's desk Chrome (read-only, nothing submitted). 2 items → Actions → Sync to eBay → Review and submit one by one. Item 1 (offers already on) opened with Allow offers ticked + No minimum. Percent off 10 → "Today: offers under $565" ($628.80 − 10%). Carry ticked → Skip item → item 2 opened with Allow offers on, 10% off, "under $1,245", and no carry box (last item). Closed: 0 requests to best-offer / offer-minimum / sync. (30) re-measured with `md:min-h-svh`: 1366×583 → 8 rows, page 895px tall.
- **To reverse:** remove `bestOfferSection()`, `saveOfferChoice()`, the three offer states, the `saveOfferChoice` call in `submitCurrent` and the carry line in `advance` from `SelectedMarketplaceReviewFlow.tsx`. The shared helpers can stay.

## 2026-12-13 (30) — 🗂️ Admin → Products: the table keeps at least 8 rows on a short laptop screen; the page scrolls instead — BUILT + STAGED, not pushed; no SQL, no env vars

- **Owner asked:** on the laptop the products table shrank to fit the window and showed only 2–3 rows. Wanted: the table stops shrinking at a minimum, and the page scrolls after that. Plan repeated back and approved; minimum "8 rows".
- **Before:** `AdminShell.tsx` locked the whole page to the window (`h-dvh overflow-hidden`), with the table taking whatever was left (`flex-1 min-h-0`). Scrolling over the table never passed on to the page (`overscroll-contain`).
- **Now** (laptop/desktop, 768px and up only; `src/components/admin/AdminShell.tsx`):
  - The page is at least the window's height (`md:h-auto md:min-h-svh md:overflow-visible`), not locked to it.
  - The table's scroll box has `md:min-h-[630px] md:basis-0`. 630px = 61px header + 8 × 69px rows + the sideways scrollbar, measured on dev. The wrapper and `#admin-product-table` use `md:flex-auto` so each level sizes from its content. Without that, a % flex-basis resolves to the whole table and the page grows to every row.
  - `md:overscroll-auto`: when the table reaches its top or bottom, the mouse wheel carries on scrolling the page.
  - Unchanged: tall screens (the table still fills the window, no page scroll), the sticky column header, sideways scroll, drag-reorder auto-scroll, phones (old lock + the full-screen Open Product Table).
- **Checked on dev in the owner's desk Chrome (signed in, read-only; nothing saved):**
  - 1366 × 583 window: page 895px tall, scrolls 312px; table box 630px with 8 full rows; the table still scrolls inside.
  - 1600 × 1043: page = window (no page scroll); table box 776px, ending 32px above the bottom as before.
  - 420 × 793: min height 0px; page = window (phone unchanged).
  - Gates: `npx tsc --noEmit` 0; eslint on the file 0; `npm run build` exit 0. The build ran in a temporary scratch copy (fresh `npm ci`), because the 3007 dev server was not started by this session and a build beside it crashes its hot reload. The copy was deleted afterwards. vitest was NOT run (wrongly, see (31)).
- **To reverse:** in `AdminShell.tsx` remove `md:h-auto md:min-h-svh md:overflow-visible` (outer div), `md:flex-auto` (content wrapper and `#admin-product-table`), and `md:min-h-[630px] md:basis-0 md:overscroll-auto` (`#admin-product-table-scroll`), plus the comment above the outer div.

## 2026-12-13 (29) — ✅ Label fold LIVE (owner pushed + deployed) + checked in Chrome; Larry Mandel date gap explained (no code)

- **Live check:**
  - Larry Mandel's order (NEJ-20261211-F24TE, shipped UPS) shows the folded line "Shipped with a label you already have · UPS · 1Z23H15VA614416229" + Buy another label.
  - Pressing it opened the form (USPS preset, the $5,000 stop shown, as it should be for $8,200). Close folded it again.
  - Unshipped order NEJ-20261121-EPKAU (Pending) still shows the full form, no fold.
  - Nothing bought or saved.
- **Larry's date:**
  - ups.com shows Wed Dec 16, but our row and EasyPost still say Tue Dec 15. No new scan has come since Sat Dec 12, 2:48 PM.
  - The hourly sweep re-reads EasyPost, so the "Delivery date updated" email sends by itself once EasyPost carries Wednesday (likely at Monday's first scan). If the next scan is Out for delivery, the out-for-delivery email covers it instead.
  - Owner: "let it run". Nothing pressed.

## 2026-12-13 (28) — 📦 Label area folds on shipped orders ("Buy another label") — BUILT + STAGED, not pushed; no SQL, no env vars

- **Owner asked:** once an order is marked Shipped, the label form should not take up the order page. Mockup 1 (folded line · opened · bought-here unchanged) approved: "Yes, build it", wording "Buy another label" everywhere.
- **Before:** a shipped order without a label bought on the page showed the whole USPS/UPS form (ship-to, insured value, signature, package tiles, Get rates, PayPal note).
- **Now** (`src/components/admin/OrderLabelPurchase.tsx`):
  - Shipped (PayPal, typed number or Mark Shipped) shows ONE grey line, "Shipping label · Shipped with a label you already have · <carrier> · <tracking>", plus an outline **Buy another label ▾** button.
  - Pressing it opens the full form as before, with a **Close ▴** button beside the heading.
  - The fold follows the order each render: Mark Shipped folds it, Unmark shipped opens it, with no reload.
  - Not shipped: unchanged. A label bought on the page: its compact block (PDF / Copy / Void) is unchanged.
- **Checked:**
  - `npx tsc --noEmit` 0; eslint on the file 0; `npx vitest run` **231 files / 2874 tests** pass; `npm run build` exit 0.
  - Dev in the owner's Chrome, order NEJ-20261212-CITNC (shipped): the folded line shows "USPS Priority Express · 9471…"; Buy another label opens the form (dev has no EasyPost key, so it reads "not connected"); Close folds it. Nothing bought or saved.
- **To reverse:** remove the `unfolded` state, the "Shipped without a label bought here" block and the Close button in that file.

## 2026-12-13 (27) — ✅ UPS labels LIVE + checked in Chrome (rates only, nothing bought)

- **Owner:** added `EASYPOST_UPS_CARRIER_ACCOUNT_ID` in Netlify, pushed and deployed.
- **Checked live** on order NEJ-20261212-CITNC (gift; $599; already shipped by USPS):
  - The USPS / UPS pills show; UPS switches the heading to "UPS label" and the package to "Own box" only.
  - Own box 8 oz, 8×6×4, Adult signature, insured $599, ship today → "Get UPS rates" returned all five services:
    - Next Day Air $44.48 (guaranteed Tue Dec 15);
    - **Next Day Air Saver $37.76** (guaranteed Tue Dec 15, preselected because the order was Express);
    - 2nd Day Air $22.47 (Wed Dec 16);
    - 3 Day Select $20.97 (Thu Dec 17);
    - Ground $16.26 (Tue Dec 15).
  - Address "✓ USPS-verified". Total with $5.99 insurance: $43.75 (customer paid $55).
  - The $1,000 hand-off box was correctly absent ($599).
  - **Not done:** Buy label (it would have bought a real label); the hand-off box on a $1,000+ order; void/refund.
- **Answers to (25)'s open items:**
  - UPS IS on and priced;
  - **Adult signature is accepted** in the quote (no error);
  - whether the $16 air surcharge is inside the shown price: the Next Day prices are what EasyPost returned, so presumably all-in; confirm on the first real buy's EasyPost charge.
- Side note: James's expected-date email went out automatically Dec 13 2:20 PM ("expected Wednesday, December 16"), seen in Email history.

 — ✅ UPS switched on in EasyPost (owner: "Yes, create it")

- EasyPost → Account Settings → Carriers → **UPS Through EasyPost** → both boxes ticked (UPS Technology Agreement + T&C; no prohibited items) → Create Account. The details form was filled with the shop's public details:
  - company **Naples Antiques LLC** (the box takes 20 characters, too few for "Naples Estate Jewelry"; the legal name fits);
  - 6240 Shirley St Ste 104, Naples FL 34109, 239-404-8505;
  - holder name and email prefilled by EasyPost;
  - description "UPS labels from the order page".
- EasyPost: "UPS Through EasyPost created successfully".
  - Account **ca_89d0d1faa8a640c295cb63b206653e93**, type UPSDAP (an account id, not a secret). The code reads "UPSDAP" as UPS (`rateCarrier` startsWith 'UPS').
- Optional: `EASYPOST_UPS_CARRIER_ACCOUNT_ID` = that id in Netlify. Without it, quotes price every switched-on account (Canada Post, DHL ×2, FedEx Wallet, USA Export, USPS, UPS) and keep only UPS rates; with it, only UPS is asked (faster, fewer stray messages).
- **To reverse:** EasyPost Carriers → the UPS row's ⋮ menu (delete/deactivate). The site then shows "UPS returned no rates … switch it on".

 — 📦 UPS labels on the order page BUILT + STAGED ("Any value, remind")

- **Owner:** "Any value, remind" (mockup 1, question 1 = (b)). I chose defaults for the other three:
  - (2) over $5,000 is allowed with $5,000 of EasyPost cover and a red warning;
  - (3) all five UPS services are listed;
  - (4) the three signature pills stay; UPS's refusal, if any, shows as the error.
  These are owner-changeable.
- **What changed:**
  - `next-app/src/lib/order-labels.ts`:
    - `LabelCarrier`, UPS service keys + labels;
    - `packagesFor` (UPS = own box only);
    - `serviceCarrier`, `upsPreferredService`, `orderGoodsValue`, `upsNeedsHandoff` (≥ $1,000);
    - `validateLabelQuote` takes `carrier` (missing = USPS);
    - `labelBlocker(order, carrier)`: the $5,000 Registered-Mail stop is USPS-only;
    - `labelCarrierText('2ndDayAir')` = "UPS 2nd Day Air", so tracking picks UPS (`easyPostCarrier`) and the email link is ups.com (`order-lookup.ts`).
  - `next-app/src/lib/order-labels-server.ts`:
    - `carrierAccountFor` (UPS = optional `EASYPOST_UPS_CARRIER_ACCOUNT_ID`, else every account EasyPost has on, filtered to UPS);
    - rates/messages filtered per carrier;
    - the `order_labels.carrier` column now gets 'UPS' (no SQL: it is free text);
    - a "no rates" error tells the owner to switch UPS on in EasyPost.
  - `next-app/src/components/admin/OrderLabelPurchase.tsx`:
    - USPS / UPS pills under the heading (USPS preset); the heading, button and rate texts follow the carrier;
    - the over-$5,000 cover warning;
    - the `UpsHandoff` box (driver / Customer Center + signed summary; not a drop box / The UPS Store; no contents markings) beside Buy AND after buying when goods ≥ $1,000;
    - void text per carrier.
  - USPS Service Standards stay USPS-only (`order-tracking-server.ts` `isUsps`).
- **Verified:**
  - `npx vitest run` 231 files / 2874 tests ✓ (5 new UPS tests in `order-labels.test.ts`);
  - `npx tsc --noEmit` exit 0; eslint on the 4 files exit 0;
  - `npm run build` ✓ Compiled, 624/624, exit 0.
  - Dev order page renders (owner's Chrome). The switch is hidden there because dev has no `EASYPOST_API_KEY` ("EasyPost is not connected"), so **the UPS form and a real UPS quote are NOT yet seen**.
- **Not known until the first real quote:**
  - whether UPS is switched on for EasyPost's account;
  - the $16 air surcharge;
  - whether UPS takes Adult signature via EasyPost.
- **To reverse:** revert the 4 files. No data or SQL to undo; any UPS label row reads as a normal label.

## 2026-12-13 (24) — UPS labels on the order page: research + MOCKUP 1 sent (no code)

- **Owner:** "Yes, check and draw".
- **EasyPost, verified:**
  - **Shipping Insurance terms** (legal.easypost.com#shipping-insurance, v2.1 eff. June 24 2026; support article "EasyPost Shipping Insurance"):
    - covers any carrier, UPS included, and pre-owned items;
    - max $5,000 per shipment ($15,000 on custom plans);
    - excludes coins, bullion, loose gemstones, bars and ingots, and "personal goods, gifts … shipped on behalf of the insured";
    - theft claims may require signature-required delivery; paid as EasyPost account credit within 30 days.
  - **EasyPost docs:**
    - The shipment options have NO field for UPS's own declared value, so a UPS label from here carries no UPS declared value.
    - `delivery_confirmation` lists USPS / FedEx but not UPS (unconfirmed for UPS).
    - Refund is not documented on the pages read.
    - The UPS guide mentions a $16 per-package surcharge on UPS air services. "UPS Wallet" = EasyPost's account; own account = BYOCA.
- **Consequence (UPS U.S. Tariff, 12-13 (23)):**
  - UPS "does not accept" a package valued $1,000+ processed in a UPS Shipping System and dropped at a Third-Party Retailer / Access Point.
  - Handed to a driver / Customer Center over $1,000, it needs a signed high-value shipment summary. Whether an EasyPost label lets UPS produce one is unconfirmed.
- **Mockup 1** (scratchpad `ups-mockup/ups-label-mockup-1.html` + 4 PNGs; static, `:target` states):
  - a USPS / UPS switch at the top of the label section; the USPS side is unchanged;
  - the UPS side: own box only, UPS services with delivery days, EasyPost insurance up to $5,000;
  - a $1,000+ hand-off box: driver or Customer Center with a signed summary, never a drop box or The UPS Store;
  - over $5,000: a red warning that the rest is uncovered.
- **Four questions to the owner:**
  1. Over $1,000: UPS only under $1,000, or any value with the reminder?
  2. Over $5,000: stop, or allow with $5,000 of cover?
  3. Which UPS services to list (+ the $16 air surcharge to confirm)?
  4. Signature options if UPS has no adult signature via EasyPost.
- **To reverse:** nothing built.

## 2026-12-13 (23) — Research: UPS / FedEx value limits on jewelry (read from the carriers' own 2026 terms) — no code change

- **Owner:** "double check that ups caps jewelry at the 500 no matter how i purchase the label? how about fedex?"
- **Correction:** 12-13's "UPS caps jewelry at $500" was wrong for U.S. domestic shipments. It came from third-party guides and UPS's non-U.S. terms.
- **UPS:** read from the U.S. Tariff/Terms PDF (terms-carriage-us-en.pdf), text extracted in the owner's Chrome, section "Maximum Declared Values".
  - There is no jewelry-specific cap within the U.S.; jewelry caps there are international only ($1,000, or $2,500 to listed destinations).
  - The domestic cap is $50,000 per package, or $70,000 "Enhanced" (Next Day Air + scheduled pickup + UPS Shipping System label).
  - The cap depends on how the package is handed over:
    - UPS Drop Box: **$500**.
    - Third-Party Retailer (e.g. The UPS Store) without a high-value control log: $1,000.
    - A pre-made system label dropped at a retailer or Access Point: up to $1,000.
    - Handed to a driver or UPS Customer Center over $1,000: needs a **high-value shipment summary signed by the driver/counter**.
    - Access Point: up to $10,000.
  - High-value goods incl. jewelry must carry no contents markings.
- **FedEx:** read from the 2026 Service Guide (eff. Jan 5 2026, upd. Sept 11 2026), "Declared value and limits of liability", G.
  - Jewelry (incl. watches, mounted stones, precious-metal jewelry) and precious metals incl. bullion are "limited to a maximum declared value of US$1,000", whoever sells the label.
  - J: "ANY EFFORT TO DECLARE A VALUE IN EXCESS … IS NULL AND VOID".
  - The contract-only **FedEx Declared Value Advantage** (FedEx Jewelry Shipping Program PDF) raises it to US$100,000 domestic, based on FedEx history, claims and revenue.
  - Both carriers say carrier liability is not insurance; FedEx: risk above the declared value can go "to an insurance carrier of your choice".
- **Third-party option seen:** Parcel Pro (UPS Capital): insured UPS/FedEx shipping marketed to jewelers; terms via a rep.
- **To reverse:** nothing changed.

## 2026-12-13 (22) — Late-package guard on USPS delivery days — BUILT + STAGED, needs a push; no SQL, no env vars

- **Owner:** "Yes, fix it" (the gap in 12-13 (21)).
- **Before:** the USPS Service Standard was asked from the acceptance scan whenever an order had no day yet — however long ago that scan was — and a USPS day, once stored, stayed locked even after it had passed.
- **Now:**
  - `lib/usps-service-standards.ts`: new `dayBeforeKey`, `acceptanceIsFresh` (accepted today or yesterday, Eastern) and `standardDayIsAhead` (today counts).
  - `uspsStandardForOrder` (`order-tracking-server.ts`) returns null for a stale acceptance BEFORE calling USPS, and never returns a day that has passed.
  - `applyTrackerUpdate`: a stored USPS day that has passed while the package is still moving (`uspsDayMissed`) drops the lock, so USPS Tracking's or EasyPost's newer day can replace it. If the customer was told the missed day, the normal "date updated" email (cap 2) carries the new one. The standard is never asked again for that order.
  - James's CITNC (accepted Fri 12-12) now never gets a standard day; it waits for EasyPost or out-for-delivery as before.
- **Verification (from `next-app/`):** `npx vitest run` 231 files / **2869** pass (+4) · `npx tsc --noEmit` exit 0 · eslint on 4 files exit 0 · `npm run build` ✓ 624/624, exit 0 (dev server stopped first, restarted after).
- **To reverse:** remove the two guard lines in `uspsStandardForOrder` and the `uspsDayMissed` lines in `applyTrackerUpdate`; restore `storedSource === 'usps' ? (row.est_delivery_date ?? null) : easyPostDate`.

## 2026-12-13 (21) — James Peterson CITNC still no expected-date email (read-only check, owner's Chrome) — recommend a hand note; gap found in option A for LATE packages

- **Seen:** NEJ-20261212-CITNC Delivery line: "In transit · Last scan: Arrived at USPS Facility · Tampa, FL 33630 · Sat, Dec 12 · 10:55 PM · Expected-date email: not yet", Shipping updates ON. Nothing pressed (Check tracking now NOT pressed: it could email him).
- **Why still nothing:** EasyPost has no day for this Express piece; USPS Tracking v3 is blocked for PayPal labels (Mailer-ID rule); the Service Standard (option A) counts from the Fri Dec 12 Naples acceptance, so for Express it lands ~Sat Dec 13–Mon Dec 14 — while USPS's own page says Wed Dec 16 (G20 delay). The email rule refuses past days (`order-tracking-server.ts:315`), so at best it stays silent; at worst it would promise a day USPS already knows is wrong.
- **Gap (not fixed):** a standard is computed once and then locked (`:261`, `:268`); a package already running late gets a promised day it has missed. Proposed fix (owner's call): only use the standard when the computed day is still ahead AND the package was accepted within the last day; never use it once it has passed.
- **Recommendation to owner:** a short hand note to James from info@ — "Wednesday, December 16, by 6 PM" per USPS.
- **To reverse:** nothing changed.

## 2026-12-13 (20) — USPS question SENT (Service Request 94330056); owner: both SQL files run + everything pushed and deployed

- **Owner:** "yes, submit it, but re-draft first.. payment doesnt need to be cc, so omit part about payment.. also- sql's have been run, and changes pushed / deployed".
- **Re-draft:** the "(credit card) Enterprise Payment account" line and the payment question removed → three questions: (1) fee / minimum / contract for USPS Ship + Labels and Payments APIs at 1–5 packages a month; (2) are Labels-API labels manifested automatically, or must we submit an SSF / SCAN form; (3) how to request the Labels + Payments products for the app, approval time, Commercial pricing automatic? Intro: CRID 64829659, MIDs 904311281 / 904311283, app "NAPLES ESTATE JEWELRY" (Default Access), own labels so packages carry our own MID + Tracking API. Signed Chris Surette · info@ · (239) 404-8505.
- **Sent in the owner's Chrome:** emailus.usps.com/s/usps-APIs → API Onboarding → topic "API Onboarding/Upgrade" → Additional Information (1,024 characters, end checked) → contact Chris Surette, info@naplesestatejewelry.com, 2394048505, response by Email, address picked from USPS's list "6240 SHIRLEY ST STE 104, NAPLES, FL 34109-6254" → Review (the page does not echo the message; stepped back to Step 1 and confirmed topic + text still held) → **Submit** → "Your request has been received", **Service Request Number 94330056**, "a response … within 1-3 business days", a confirmation email to info@. Tab closed.
- **Owner-reported, not checked by Claude:** `supabase/order-labels-2026-12.sql` and `supabase/order-tracking-date-update-2026-12.sql` RUN; everything staged today PUSHED + DEPLOYED (label feature, Express rename, date-updated email, USPS tracking trim, picker receipts fix, option A Service Standards). So the first real label / first USPS package now tests both (TASKS 5c (g), 5c checklist).
- **To reverse:** nothing to reverse; the USPS request can be withdrawn by replying to its confirmation email.

## 2026-12-13 (19) — ✅ Option A BUILT + STAGED: USPS's own Service Standard day for every USPS package; USPS question email DRAFTED (not sent)

- **Owner:** "Yes, do both" (build A + draft the USPS email for approval).
- **Before:** a USPS package's expected day came from EasyPost's tracker (often null for USPS — CITNC 12-12/13) and, only when EasyPost had none, USPS Tracking v3 (refused for labels under another company's Mailer ID). EasyPost's day won whenever it had one.
- **After:** for a USPS package with no source yet, USPS is asked FIRST: (1) Tracking v3 (works for own-MID labels), else (2) **Service Standards v3** — `GET /service-standards/v3/estimates?originZIPCode&destinationZIPCode&acceptanceDate&acceptanceTime&mailClass&destinationType=STREET` (+ weight for Ground Advantage), counted from the **acceptance scan** (earliest "accepted / in possession / picked up" scan; else earliest physical in-transit scan; label/electronic events skipped), origin = that scan's ZIP else the shop's 34109, destination = the order's ZIP, class = bought label → Carrier box text → paid service (Registered / unknown = no date, never a guess). Day read from `delivery.expectedDeliveryDateTime` (deprecated `scheduledDeliveryDateTime` as fallback), street options only, the LATEST day if USPS lists several. Stored as `est_delivery_source = 'usps'` (same column, no new SQL) and kept until USPS itself gives another; computed once per order (only while it has no day). A USPS package still at pre_transit takes no day (EasyPost cannot lock the source before acceptance). EasyPost's day is used only when USPS gives none. Same send path: the expected-date and date-updated emails are unchanged.
- **Spec source:** official OpenAPI "Service Standards 3.1.13" (`developers.usps.com/sites/default/files/apidoc_specs/service-standards_11.yaml`, read via the docs page in the owner's Chrome, tab closed): scope `service-standards`; `acceptanceTime` "HHMM", defaults 8:00 am; `effectiveAcceptanceDate` applies the facility cut-off; Priority Mail Next Day ended 11/30/2026.
- **Files:** new `src/lib/usps-service-standards.ts` (pure: `standardsMailClass`, `acceptanceScan`, `destinationZip`, `standardsDateFromPayload`); `usps-tracking.ts` + `uspsServiceStandardDate` (shares the OAuth token; logs and answers null on any failure); `order-tracking-server.ts` (USPS-first date block + `uspsStandardForOrder`); `shipment-tracking.ts` + `scanLocalParts`; tests new `usps-service-standards.test.ts` (17), `usps-tracking.test.ts` source checks updated to the new precedence.
- **Verification:** `npx tsc --noEmit` exit 0 · eslint on the 6 touched files exit 0 · `npx vitest run` 231 files / 2865 tests pass · `npm run build` ✓ Compiled 11.6 s, 624 pages (dev server stopped for the build, restarted on 3007). ⛔ **Not exercised against USPS** — no USPS keys locally by design. Unknowns the first live package settles: (a) whether a PAST `acceptanceDate` is accepted (the spec only says "up to 30 days in advance"; the sweep runs within the hour of the scan, so normally the same day); (b) whether the app's token carries `service-standards` (Default Access lists Service Standards; a 401 logs the token's grants). Log line to look for: `[tracking] USPS service standard for …`.
- **Needs the 12-13 SQL** (`order-tracking-date-update-2026-12.sql`) for the source lock; without it the standards day still fills an empty date. Rides the same push as everything staged today.
- **USPS email drafted (NOT sent; owner approves the send):** text in this entry's reply to the owner and TASKS 5c (f). Destination: the USPS "Email Us" form → USPS APIs (the route USPS staff name on GitHub #21/#129), or USPS Ship support.
- **To reverse:** in `order-tracking-server.ts` put back `const wantsUsps = storedSource === 'usps' || (!easyPostDate && storedSource !== 'easypost');`, the `storedSource === 'usps' ? null : easyPostDate` initialiser and the single `uspsExpectedDate` call; delete `usps-service-standards.ts`, `uspsServiceStandardDate` and its test file. No data to undo (a stored 'usps' day stays valid).

## 2026-12-13 (18) — Research only: option "C" = buy USPS labels through USPS's own Labels API under the shop's Mailer ID (no code)

- **Owner:** "Let's do some more exploration on how we can get our accurate delivery date email… preferably free" → "explore more into c.. why didnt that option show up in earlier research? any cons?"
- **Options laid out:** A = Service Standards v3 at the first acceptance scan ($0, exact first date, no revisions; 12-13 (16) design); B = EasyPost BYOCA $20/mo + $0.08/label (own MID → the built Tracking v3 fallback gives revisions); **C = USPS Domestic Labels 3.0 under the shop's own MID ($0/month)**; D = ShipStation + own USPS account (plan + ~$5/mo own-account fee, undated price list); E = Shippo Pro ~$17–19/mo (AI estimate — ruled out, owner wants USPS's number); F = AfterShip / 17TRACK (paid, ruled out). Also free: ask EasyPost support to switch on `delivery_days` / guaranteed date for Express rates (EasyPost USPS guide: off by default, "can enable upon request"); first EasyPost label shows whether EasyPost's tracker carries a date for its own labels.
- **Why C was not carried forward earlier:** it WAS named — 12-13 (10) ("EasyPost Shipment API with a linked USPS Ship account, or USPS Labels v3") and 12-13 (8) (own-MID labels get the fallback free). 12-13 (12) chose EasyPost + a linked USPS Ship account on the assumption that the link was free; 12-13 (14) found the link is the $20/mo plan and fell back to EasyPost's own USPS account **without re-opening Labels v3**. 12-13 (4) skipped "Enroll in USPS SHIP" on purpose because that session's scope was tracking only. A gap in the earlier analysis, not a new discovery.
- **Facts found (primary sources):** usps.com/business/api-access.htm, "Shippers": creating "your own label and using your own Mailer ID" keeps "continued no-cost access to Tracking data (via Tracking API, Tracking Webhook, or Scan Event Extract)"; the fee + IP agreement apply only to "Service Providers and Others". developers.usps.com/getting-started: Labels APIs need USPS Ship enrollment (outbound + returns) + an Enterprise Payment Account and "additional approval and configuration" (service request on the Email Us page, "USPS APIs"; no timeline stated; third-party blogs say 1–4 weeks). Label calls need a second token (Payments API, ~8 h) — GitHub USPS/api-examples#21: "CRID isn't enrolled in USPS Ship Outbound" until enrolled via the BCG Ship account management service.
- **Cons found — "Guide to USPS Ship" (USPS, Jan 6 2026, 38 pp.):** USPS Ship is the commercial MANIFEST program: postage is debited from the EPA "(ACH Debit or Pre-funded account)" — a credit card is not listed (the shop's EPS from 12-13 (8) is a credit card → may need the Chase ACH); after-the-fact audits charged to the EPA on the 16th of the next month: Census (machine-measured weight/dimensions repriced), Statistical Quality Assessment (1.5%), duplicate IMpbs (120 days), unmanifested packages (fee above a 4% ratio), Package Quality noncompliance (address / manifest / barcode quality); "Shippers should work with USPS sales to be approved for either Commercial or NSA pricing". Not confirmed: whether API labels manifest themselves (the guide lists "connecting to USPS APIs" as a label option), the enrollment fee (none found), whether a credit-card EPA works, the Labels 3.0 extra-service list (insurance / adult signature — the spec page has no body text), refund timing for unused labels.
- **Recommendation given:** build A regardless (works for every label); send USPS ONE question email to settle the four unknowns before choosing C vs B (owner approves any send); C wins if API labels self-manifest, no fee, card or Chase ACH accepted; otherwise B or stay on EasyPost's account + A.
- **To reverse:** nothing changed in code or any account.

## 2026-12-13 (17) — Session closed; USPS-date build deferred

- Owner: "no, not now.. update docs and end session, we will continue later in new session." The Service Standards build (16) is recorded as DEFERRED in TASKS 5c (e) with its design; nothing else changed. Staged and unpushed from today: label feature (12), Express rename (13), plus the earlier USPS-tracking trim and picker-receipts fix. Dev server stopped. EasyPost Billing tab left open in the owner's Chrome for the Chase account.

## 2026-12-13 (16) — Research: a 100%-USPS expected-delivery date for EVERY service (owner: "I'd rather not assume from the predicted, and not all labels are express")

- **The finding:** USPS's tracking page seeds "Expected Delivery" / "Scheduled Delivery by" from its **service standard** for origin ZIP + destination ZIP + mail class + acceptance date/time (usps.com/service-standards: "based on the specified origin, destination, and drop-off time"), then revises it only on delays. **Proven on the owner's own package:** Express `9471…4960`, Naples 34102 → New Smyrna Beach 32168, mailed Sat 12-12 ~1 PM — tools.usps.com says "Scheduled Delivery by Wednesday 16 December, 6:00 PM" and USPS's public price calculator (postcalc.usps.com, same inputs) says "Wed, Dec 16 by 6:00 PM" for every Express envelope; Priority Mail for the same trip = "Thu, Dec 17". Same engine, same number. EasyPost's tracker for that package: `est_delivery_date` null after 5 scans.
- **The free API for it:** USPS **Service Standards v3** `GET /service-standards/v3/estimates?originZIPCode&destinationZIPCode&acceptanceDate&mailClass=PRIORITY_MAIL|PRIORITY_MAIL_EXPRESS|USPS_GROUND_ADVANTAGE` → `delivery.scheduledDeliveryDateTime` + `cutOffTime` (github.com/USPS/api-examples). It is in the **default product** of every USPS developer app (developers.usps.com/getting-started: "Service Standards, Service Standards Files, Shipping Options… and Tracking"), so the shop's existing OAuth client (USPS_CLIENT_ID/SECRET in Netlify) should already have it — ⛔ not callable from the dev box (no USPS key in `.env.local`); the token's `api_products` log line (12-13 (8)) confirms the grant on the first production call. Works for ANY label (PayPal, EasyPost, counter) because it needs no tracking number — only ZIPs, class and acceptance time. Ground Advantage needs the weight (two standards, under/over 1 lb).
- **Design that makes it exact (not built):** compute at the **first USPS acceptance scan** (EasyPost webhook already delivers "USPS electronic receipt of item for mailing" / "Accepted at USPS Facility" with its local time) using that scan's date-time as `acceptanceDate` — the very input USPS uses — origin 34102, the order's ZIP, class from `describeShippingService` (and the label row when bought here), weight from the label row (GA). Store it as `est_delivery_source = 'usps'` (column from 12-13 (9) SQL) so EasyPost's own guess never overrides it; the expected-date email goes out on that scan. Express = USPS's guaranteed date, exact. Priority/GA = USPS's initial Expected Delivery, exact on day one; later revisions are not visible without a tracking feed (see next bullet).
- **Revisions ("date updated" email):** without the shop's own Mailer ID on the label, USPS Tracking v3 stays closed. Options: (a) **free** — tell the customer in the email to text **DATE + the tracking number to 28777** (usps.com/text-tracking: "Changes to the package's expected delivery date trigger updates") and link tools.usps.com; (b) **$20.40/month** — EasyPost's paid tier (BYOCA, $20 + $0.08/label) puts the shop's USPS account/MID on EasyPost labels, which re-opens the free Tracking v3 date fallback already built (12-13 (8)) with revisions; (c) EasyPost's tracker `est_delivery_date` for labels EasyPost itself sold is **unproven** — the nulls seen were all PayPal labels; the first EasyPost label will tell for $0.
- **Ruled out at 1–5 packages/month:** AfterShip (holds a USPS licence, `courier_estimated_delivery_date`, but ~$119/mo API plan); 17TRACK / TrackingMore / Ship24 / ParcelPanel (own "AI" estimates, MID-gated after 2026-04); Shippo tracking (2¢/track, USPS's Expected/Predicted date, but third-party-label access after 2026-04 undocumented — only safe if labels move to Shippo); USPS Tracking v3 IP agreement (~$599/mo tier, 1-year lock, unverified); Pirate Ship / ShipStation (no reliable date); IV-MTR (own MID only).
- **Express wording check-up:** this real Express mailed Saturday was scheduled for **Wednesday** (4 calendar days, 2 business days + weekend). "Express 1–2 Day Insured" (12-13 (13)) is USPS's own promise but Saturday drop-offs stretch it — the USPS-date email is what keeps the customer accurately informed; consider adding "(business days)" to the checkout description if the owner wants belt and braces.
- **Sources:** agent research 12-13 (docs.easypost.com/docs/trackers, support.easypost.com 360044353091 + 17409498201869, docs.goshippo.com/api-reference/track.md + changelog 2026-03-02, aftership.com USPS-agreement post, 17track.net/en/uspsTracking, developers.usps.com/standardsv3, usps.com/business/api-access.htm, usps.com/text-tracking, easypost.com/pricing); live checks in the owner's Chrome (app.easypost.com trackers, tools.usps.com, postcalc.usps.com).
- **To reverse:** nothing changed in code.

## 2026-12-13 (15) — EasyPost: Fifth Third removed, card now Primary (owner: "remove the fifth third bank account… we need to update to chase")

- **Done in the owner's Chrome (signed in):** Billing → Fifth Third ****5025 "Set as Secondary" (card ****2450 became Primary, toast "Successfully changed your Payment Method priorities") → its menu → Delete Payment Method → "Yes, Delete" (toast "Your payment method has been successfully deleted"). Payment Methods now: **Mastercard ****2450 Primary (instant, 3.75%)**, "No Secondary Account". Wallet refill now reads **$100 from Primary when below $0** (EasyPost's card default; was $20 with the bank). Wallet still $19.89.
- **Not done, owner's:** adding the Chase account = Billing → "Add Secondary Account" (Claude never types bank/routing numbers). Once added and verified, make it Primary if the 3.75% card fee should be avoided; ACH refills take 3–5 days, so keep a card as Secondary or top the wallet up before a label.
- **Evidence gathered for the delivery-date question (same visit):** EasyPost Trackers list — USPS Priority Mail Express `9471 2111 0615 1895 3149 60` shipped Sat 12-12: EasyPost `est_delivery_date` **null** after 5 scans (Tampa 22:55), while **tools.usps.com shows "Scheduled Delivery by Wednesday 16 December 2026, 6:00 PM"** (an Express mailed Saturday → Wednesday; the page also carried a G20-summit Miami/West Palm delay alert). USPS Priority Mail `9406 1501 0615 1000 1921 77` (11-30 → Pahrump NV): EasyPost said 12-05, USPS delivered 12-03 ("In Transit, Arriving On Time"). UPS `1Z23H15VA614416229`: EasyPost 12-15. So EasyPost's USPS date is sometimes missing and, when present, not USPS's own number — the owner's "I'd rather not assume" stands. Research of other sources → 12-13 (16).

## 2026-12-13 (14) — EasyPost billing + carriers read: card is set up (secondary), wallet $19.89, own-USPS-account link is a PAID plan

- **Owner:** "ill do cc for easypost, which i think is already setup?" → "Signed in, read it". EasyPost account read 12-13 (14) (owner signed in, read-only): Shipping Wallet **$19.89**; auto-refill **$20 from Primary when below $0**; Primary = Fifth Third bank ****5025 (ACH, free, 3–5 business days), Secondary = Mastercard ****2450 (instant, **3.75% fee**); plan = "EasyPost Wallet Carriers — Free Access", no subscription; carriers = EasyPost's own USPS account `ca_d3bee5e5e7ef4c4e912caaeaef5b0d7b` (+ FedEx/DHL/Canada Post/Asendia wallet accounts); **"My Carrier Accounts" (bring your own USPS account = USPS Ship) is behind "Upgrade Plan" = the paid BYOCA tier ($20/month + per-label fee per easypost.com/pricing)**; "USPS Carrier Claims" auto-filing is ENROLLED (irrelevant to EasyPost-insured labels). Service fees so far: $0.01–$0.02 per tracker.
- **What it means:** (1) a $50 Express label today would exceed the $19.89 wallet, and the refill is $20 by ACH — the owner should either Add Funds (~$100) or make the card Primary / raise the refill before the first label; the block surfaces EasyPost's own error if funds are short. (2) Linking the shop's USPS account (the "USPS Ship" step in `features/order-labels.md`) costs $20/month on EasyPost — at 1–5 labels a month that is more than the postage; **recommendation: skip it, buy under EasyPost's USPS account** (commercial rates, EasyPost's MID → the USPS Tracking-API date stays unavailable, but the delivery emails work, and the rate's own `delivery_date` can seed the expected-date email — proposed next step). The USPS EPS payment account from 12-13 (8) then stays unused at no cost. Nothing was changed in the EasyPost account; the tab was left open for the owner.

## 2026-12-13 (13) — "Express Overnight Insured" → "Express 1–2 Day Insured" everywhere (owner: "we want it 100% accurate for customers")

- **Why:** USPS's own promise for Priority Mail Express is next-day to 2-day delivery by 6 PM, not overnight everywhere (the owner saw it on real shipments). The site promised "overnight" / "next-day" / "nocturno" in 12 source files.
- **Before → after (EN):** label "Express Overnight Insured" → **"Express 1–2 Day Insured"**; checkout + offer-checkout description "Next-day delivery, fully insured." → "USPS Priority Mail Express, 1–2 days, fully insured."; $5,000+ notices "Overnight shipping is unavailable…" / "Express Overnight shipping isn't available…" / "…is not available…" → "Express 1–2 Day shipping …"; admin sale forms "Express overnight" → "Express 1–2 day" (label + $5,000 error); shipping-service detail "USPS Priority Mail Express (1–2 days) — …"; /shipping page intro; order lookup. **(ES):** "Express nocturno asegurado" → **"Express asegurado 1–2 días"**; "Entrega al día siguiente, totalmente asegurada." → "USPS Priority Mail Express, 1–2 días, totalmente asegurado."; "El envío nocturno no está disponible…" / "El envío Express nocturno…" → "El envío Express 1–2 días no está disponible…".
- **Unchanged on purpose:** the option's internal value `express-overnight-insured` (checkout ↔ server contract, fee whitelist, PayPal payloads, in-flight carts) and the fee tiers. Files: `lib/checkout-shipping.ts`, `lib/shipping-service.ts`, `lib/checkout-error-messages.ts`, `lib/checkout-pricing.ts`, `lib/in-store-sale.ts`, `components/checkout/CheckoutClient.tsx`, `components/checkout/OrderSummary.tsx`, `components/offers/OfferCheckoutClient.tsx`, `components/orders/OrderLookupForm.tsx`, `components/admin/InStoreSaleForm.tsx`, `components/admin/instant-sale/RemoteSaleForm.tsx`, `app/[locale]/shipping/page.tsx`; tests updated (`order-invoice-email`, `shipping-service`, `checkout-shipping`, `order-labels` names/expectations). Receipts and emails pick the label up through `describeShippingService` / `CHECKOUT_SHIPPING_OPTIONS`, so past orders now print the new name too (same fee fingerprint).
- **Verification:** `npx tsc --noEmit` exit 0; eslint 0/0 on the 12 files; `npx vitest run` 230 files / 2850 tests pass; `npm run build` ✓ Compiled 11.4 s, 624 pages (both run after the rename).
- **To reverse:** the 23 string replacements back (grep `1–2 Day\|1–2 day\|1–2 días`); nothing else moved.
- **EasyPost card:** the owner will pay EasyPost by credit card ("which i think is already setup?"). app.easypost.com/account/billing asked for a login in the owner's Chrome — Claude does not type passwords; the owner signs in, then the billing page is read to confirm the card on file (memory: card ****2450 was saved on 2026-11-05, not charged then).

## 2026-12-13 (12) — Buy USPS label from the order page BUILT + STAGED (SQL + EasyPost link = owner); PayPal-as-payment answered (no); insurance compared; Express wording flagged

- **Owner:** "yes, build it, and can we pay for the label with my paypal account? maybe add that in easypost? look into it" → then "after the build, look into whether easypost insurance is better and if claims are easier to deal with than usps" → then "express overnight insured (priority express) doesnt seem to always be overnight... we may need to update what we tell the customer".
- **Before:** shipping orders were labelled in PayPal's Shipping Center; the owner pasted the number into Mark Shipped; labels carried PayPal's Mailer ID (USPS tracking date unreachable, 12-13 (7)).
- **Built (runbook `features/order-labels.md`):** `supabase/order-labels-2026-12.sql` (table `order_labels`, admin read / service-role write); `src/lib/order-labels.ts` (packages, signatures, defaults per shipping method, insurance estimate 1%/$1 min/$5,000 cap, `validateLabelQuote`, `labelBlocker`); `src/lib/order-labels-server.ts` (`quoteOrderLabel` / `buyOrderLabel` / `voidOrderLabel` / `loadOrderLabel` / `orderLabelsReady`); `src/lib/easypost.ts` + `createShipment` / `retrieveShipment` / `buyShipment` / `refundShipment`; routes `api/admin/orders/[id]/label/rates` (POST) and `api/admin/orders/[id]/label` (POST buy, DELETE void); `components/admin/OrderLabelPurchase.tsx` rendered by `OrderDetailPanel.tsx` in Fulfillment (`labelBought` marks the order shipped in the UI and opens the existing shipped-email dialog; `labelVoided` resets); `app/[locale]/admin/orders/[id]/page.tsx` loads the row + readiness + EasyPost key mode. Optional env `EASYPOST_USPS_CARRIER_ACCOUNT_ID` (ACCOUNT_SETUP.md).
- **Differences from mockup 1 (told to the owner):** the Express and Priority padded envelopes are ONE tile (same USPS package, the service is the rate you pick); weight in ounces; insurance is EasyPost's (USPS carrier insurance cannot ride on an EasyPost label) with the coins/bullion exclusion shown in red; the shipped email is the existing dialog, not sent silently; Print gift slip stays where it is.
- **PayPal as the payment method:** EasyPost bills a card or a US bank account only (docs.easypost.com/docs/users/billing); USPS EPS = ACH debit / trust account (postalpro.usps.com/EPS). No PayPal on either side; a PayPal Business Debit card added to EasyPost is the nearest thing.
- **Insurance research (EasyPost legal.easypost.com addendum v2.1 June 2026 via summary; USPS Notice 123 + usps.com/help/claims):** EasyPost 1% ($5 on $500, $10 on $1,000, $50 on $5,000) vs USPS $7.55 / $15.05 / $75.05; EasyPost claim = one form by email, credit within 30 days (terms), loss window day 15–60, damage 30 days, excludes bullion/coins/ingots/unset gems; USPS claim online with receipt + proof of value, lost Priority 15–60 days / Express 7–60 days, decided 5–10 days, appeals 30 days. Neither pays a loss after a "Delivered" scan without proof of theft.
- **Express wording (owner's flag):** USPS's own promise for Priority Mail Express is "next-day to 2-day" by 6 PM, not overnight everywhere; the site says "Express Overnight Insured" in 19 files / 38 places (EN "Overnight", ES "nocturno"). Proposed rename "Express 1–2 Day Insured" / "Express asegurado 1–2 días" — owner's decision, TASKS 5c (d). The new label block already shows USPS's real delivery day per shipment before buying.
- **Verification:** `npx tsc --noEmit` exit 0 (before the dev-server restart; the restart left a half-written `.next/dev/types/routes.d.ts`, removed with the server stopped and regenerated); eslint 0/0 on the 9 touched files; `npx vitest run` 230 files / 2850 tests pass (13 new); `npm run build` ✓ Compiled 12.9 s, 624 pages. Visual: the block on James's order (CITNC) in the owner's Chrome against the dev server with the readiness + enabled props forced for the look (both reverted, grep "TEMP visual" = 0): tiles, pills, address card, own-box size validation, and the route's "EASYPOST_API_KEY is not set" answer on this box all right. No label bought; no production call.
- **To reverse:** do not run the SQL (the block never shows) or `drop table public.order_labels;`; code can stay. Full removal = delete the five new files, the three `easypost.ts` additions, the `OrderLabelPurchase` import/props/render in `OrderDetailPanel.tsx` and the three props in the admin order page.

## 2026-12-13 (11) — Mockup 1: Buy USPS label from the order page (no code)

- **Owner:** "Yes, draw it". Static mockup (no script) in the scratchpad `label-mockup/mockup1.html`, rendered with Python Playwright at 2×: desktop before buying (Ship to from the order, insured value + signature pills, ship date, 4 package tiles preset from the shipping method, weight, Get USPS rates → 3 sample rates, This label total vs what the customer paid, Buy label), desktop after buying (Bought badge, label thumbnail, Print label / Open PDF / Print gift slip, void link, Carrier + Tracking filled, Delivery line "Label created — waiting for the carrier"), iPhone 390 stacked, decisions sheet (6 items). Wrap check: no overflow, no tile title over 2 lines; `flat‑rate` uses a non-breaking hyphen. Prices marked SAMPLE. PNGs sent to the owner. Nothing in the app changed.

## 2026-12-13 (10) — Inquiry discarded (owner); labels-from-the-order-page idea raised

- **Owner:** "discard it and close the tab" → done (nothing sent). Asked whether shipping through the USPS account costs more than PayPal and whether label buying can be automated with the same one-page convenience. Answer given: Express flat-rate is the same Commercial price either way; PayPal's edge is mostly weight-based services and cheaper third-party insurance; the automation path is buying the label from Admin → Orders (EasyPost Shipment API with a linked USPS Ship account, or USPS Labels v3), which also gives own-MID tracking. No build decided.

## 2026-12-13 (9) — USPS inquiry drafted and parked; research says it is a paid IP agreement, full stop

- **Owner:** "Draft the inquiry" → edited (1–5 packages/month, shorter) → "Approved, fill it in" → mid-fill: "before we submit.. delegate to a subagent to do more research". Form filled in the owner's Chrome to Step 3 Review (reason API Onboarding, topic API Onboarding/Upgrade, contact Chris Surette / info@naplesestatejewelry.com / (239) 404-8505 / 6240 Shirley St Ste 104, Naples FL 34109). **Not submitted.**
- **Research (subagent, primary sources):** USPS Package Tracking API Access Control Release Overview (Feb 11 2026) + Tracking Access Control tech sheet (Mar 12 2026) + Merchant Onboarding tech sheet (Sep 15 2026): access follows the MID in the barcode; free for the shipper only when that MID is registered to the shipper; platforms get it through a merchant-access token the MERCHANT grants the platform (never the reverse); "Request Tracking Access" is generated "based upon the existence of an IP agreement" on the EPS account. GitHub USPS/api-examples #113 (Apr 2026) and #129 (Dec 7 2026, Stamps.com user): USPS staff — labels not generated through the USPS APIs need an IP agreement and fees; "the addresses and tracking APIs have been monetized". No tracking price is published anywhere. The 401 text is the same one callers got in 2025 for a missing product, so it is not diagnostic on its own.
- **Alternatives found:** PayPal Shipping Center cannot bind labels to the owner's MID; ShipStation proper and EasyPost USPS Ship can (own MID → free Tracking v3). Shippo tracks labels made elsewhere with an `eta` field (2¢/track; untested under the 2026 rule). AfterShip / 17TRACK hold signed USPS data agreements (paid). The expected-delivery text stays public on tools.usps.com.
- **Approved inquiry text (kept for reference):** Name/Company/Phone/username line/URL apis.usps.com/CRID 64829659/MID 904311281 + 904311283/US/34109; "We are a small jewelry retailer shipping 1 to 5 USPS packages a month, with labels bought through PayPal Shipping, so the barcode's Mailer ID is the label provider's. Our approved app \"NAPLES ESTATE JEWELRY\" (Default Access) gets a token, but Tracking v3 returns 401 … for our own shipments, for example 9471211106151895314960. We only want the expected delivery date for our own customers' packages. We have an active Enterprise Payment account. Questions: (1) Can a merchant be authorized to track its own shipments when the label was bought through PayPal, and at what monthly fee? (2) If not, can PayPal or its label provider delegate access for our shipments? (3) Should the \"Request Tracking Access\" button … be visible on our account? No consumer secret is included in this request."
- **Recommendation recorded:** discard; the answer is already public. Owner's decision pending.
- Staging synced (robocopy /MIR).

## 2026-12-13 (8) — USPS Enterprise Payment account created; tracking another MID turns out to be paid access

- **Owner:** "lets setup enterprise account so i can keep shipping thru paypal and get tracking" → "Yes, tick and agree" (Payment Account Terms) → "payment added, continue". Claude ticked the terms box in the owner's Chrome; the owner chose Credit Card / $500 authorization tier and entered the card. Portal: "Your payment account has been successfully added!"; Account → My Payment Accounts: CC, ACTIVE.
- **Then:** API Licenses still shows no Request Tracking Access button; "+ Add API License" offers only Addresses and NCOA+ (paid licenses); Account → Manage Authorizations is alternate-billing (Create New Third Party Shipper). USPS's API Access page sorts the case under "Service Providers and Others": paid access to the Tracking API for specific Mailer IDs, monthly fee + signed IP agreement + Order Form, started through the Email Us inquiry (API Onboarding). Shippers get free tracking only for their own MID.
- **Not done:** no inquiry sent (sending is the owner's call after seeing it is a paid agreement). Both Chrome tabs closed.
- **Side effect worth knowing:** the EPS account also enables Click-N-Ship Business / commercial rates under the owner's own MIDs — labels bought that way get the date fallback for free.
- **To reverse:** Account → Manage Accounts in the Business Portal to remove the payment account (owner).
- Staging synced (robocopy /MIR).

## 2026-12-13 (7) — USPS fallback: Refresh Claims pressed, still refused; cause = Mailer-ID rule

- **Owner:** "yes, press it" → Refresh Claims on the app page ("Claims have been successfully refreshed."; the USPS.com session had expired in between, owner signed in). CITNC Check tracking now → unchanged; function log 11:05:33 AM: the same `The client application identifier is invalid.` with a fresh token (the code drops the cached token on 401).
- **Cause (from USPS's own portal):** API Licenses page — tracking packages "that belong to another company, based on the Mailer ID for the package" needs Request Tracking Access, gated behind an Enterprise Payment account ("No active payment Account found"). CITNC's 22-digit number carries MID 110615 (PayPal's label provider); the owner's MIDs are 904311281 / 904311283. Third-party write-ups agree Tracking moved to Mailer-ID authorization on 2026-04-01.
- **Outcome:** code unchanged beyond 12-13 (6) (trim + grants log, still to push). The fallback stays: it will work for USPS labels bought under the owner's business account and costs one log line per refused pass. Owner's choice recorded in TASKS 5c (b): keep PayPal labels (no USPS dates, hand note), or EPS + Tracking Access, or buy USPS labels at USPS.
- **Not done on purpose:** no `scope: tracking` in the token request (could break own-MID tracking if the product does not grant it); no EPS account; no USPS service request.
- **To reverse:** nothing changed in code this entry.
- Staging synced (robocopy /MIR).

## 2026-12-13 (6) — USPS fallback live check: tracking call refused (claims); diagnostics staged

- **Owner:** "sql run and pushed, check james's order". Netlify published 9:59 AM; CITNC Check tracking now at 10:02 → Delivery line unchanged (In transit, Tampa scan Sat Dec 12 10:55 PM, no date). Function log 10:02:47: `ERROR [tracking] USPS fallback for 9471211106151895314960: The client application identifier is invalid.` (2.47 s).
- **Reading:** the message has no `USPS token request failed` prefix, so the OAuth token was issued and the `tracking/v3` call returned 401 — the same case as USPS/api-examples#56 (token scope listed every default API except `tracking`). The Business Portal's own text says the default product includes Tracking 3.2, and the app shows approved / Default Access, so this is a claims/propagation problem on USPS's side, not the keys and not the code path (which ran end to end on the first pass).
- **Code (staged, needs push):** `usps-tracking.ts` trims `USPS_CLIENT_ID` / `USPS_CLIENT_SECRET` when read (a paste may carry a space) and remembers the token's `scope` / `api_products` (not secret) to print them on a 401 from the tracking call, so the next refusal says exactly what USPS granted. Test file updated (10 tests pass); `npx tsc --noEmit` exit 0; eslint 0/0.
- **Next:** owner presses **Refresh Claims** (My Apps → Manage, under Key Status) → Check tracking now on CITNC. Still refused after the push → read the printed grants; `tracking` absent → USPS API service request (Email Us page: name, company, phone, portal username, URL apis.usps.com, CRID 64829659, MID 904311281, country, ZIP; never the secret).
- **To reverse:** nothing to reverse; the trim and the log line are additive.
- Staging synced (robocopy /MIR).

## 2026-12-13 (5) — USPS Tracking-API date fallback BUILT + STAGED

- **Owner:** "keys are in netlify, build the fallback" (`USPS_CLIENT_ID` / `USPS_CLIENT_SECRET` set by the owner; values never seen here).
- **Before:** the expected day came from EasyPost only; USPS packages got none (CITNC, Dec 12–13).
- **Now:** new `next-app/src/lib/usps-tracking.ts` (server-only): OAuth client-credentials token (`POST /oauth2/v3/token`, cached per warm function, dropped on 401), `GET /tracking/v3/tracking/{n}?expand=DETAIL`, day = expected → predicted → guaranteed → timestamp's date (`uspsExpectedDateFromPayload`, pure), 8 s timeout, never throws. `order-tracking-server.ts`: `easyPostDate` first; for a USPS package with no EasyPost day, pre/in transit, `uspsExpectedDate(row.tracking_number)`; result feeds the SAME `expectedDate` → same rules, same claim, same emails. `est_delivery_source` (new column in the SAME `supabase/order-tracking-date-update-2026-12.sql`, backfilled `easypost`) locks the first source per order; EasyPost's day never leaks into a USPS-locked order. `shipment-tracking.ts`: `dayKeyOf` exported, `ExpectedDateSource`, row field. Admin Delivery line: "expected Wed, Dec 16 (USPS)". `ACCOUNT_SETUP.md` env block, `CLIENTS.md` USPS row, `ARCHITECTURE.md` config line.
- **Tests:** new `usps-tracking.test.ts` (10 tests: payload parsing, client guards, sweep wiring, source lock, SQL, admin). Full suite 229 files / 2837 tests pass.
- **Verification:** `npx tsc --noEmit` exit 0 · `npx eslint` on the 5 touched files 0/0 · `npm run build` "✓ Compiled successfully in 11.2s", 624 pages (dev server stopped, restarted on 3007) · `npx vitest run` 229 / 2837. **Not yet exercised against USPS** — no keys locally by design; first real call = production after the push (CITNC check in TASKS 5c (b)).
- **To reverse:** delete the two Netlify variables and redeploy (fallback off, nothing else changes), or remove the `easyPostDate`/`storedSource` block + the import in `order-tracking-server.ts` and delete `usps-tracking.ts`; the `est_delivery_source` column can stay.
- Staging synced (robocopy /MIR).

## 2026-12-13 (4) — USPS Developer Portal: business account + API app created (no code)

- **Owner:** "signed in to the business gateway, go from View Your Apps" → "Yes, tick abd agree" (API Terms and Conditions).
- **Found:** the owner's first USPS.com account was Personal; the onboarding portal (cop.usps.com) refuses those. A Business account was made through the Business Customer Gateway; the Business Portal lists NAPLES ESTATE JEWELRY, CRID 64829659, 6240 Shirley St Ste 104. The portal also signed the browser out twice (personal session, then an idle timeout while the terms dialog waited) — Log In on cop.usps.com signs straight back in while the USPS.com session lives.
- **Done in the owner's Chrome:** My Apps → Developer Apps → Add App → Terms accepted → App Name "NAPLES ESTATE JEWELRY", Description "naplesestatejewelry.com order tracking: reads the expected delivery date for shipped orders (Tracking API only)", API product **Default Access** (OAuth, Addresses, Pricing, Locations, Service Standards, Shipping Options, UserInfo, Tracking 3.2) → App status Approved, Key Status approved, Expires Never. Consumer Key and Secret are masked on the page and were NOT read by Claude.
- **Not done on purpose:** "Add Your Payment Account" and "Enroll in USPS SHIP" (labels only).
- **Next:** owner copies Consumer Key → Netlify `USPS_CLIENT_ID`, Consumer Secret → `USPS_CLIENT_SECRET` (values never in chat / `.env.local`); then the fallback build (TASKS 2026-11-19 (7) item 5c (b)).
- **To reverse:** delete the app under My Apps (the account can stay).
- Staging synced (robocopy /MIR, docs only).

## 2026-12-13 (3) — "Delivery date updated" email BUILT + STAGED (mockup 1, all five decisions as drawn)

- **Owner:** "1. Keep it. The rest of the answers are 'ok'. Go" (keep the struck-through previous date; cap 2; earlier dates too; subject as drawn; admin line as drawn).
- **Before:** the expected-date email went once per order and the date was never re-announced when the carrier moved it (2026-11-19 design).
- **Now:** `order-tracking-server.ts` — after the expected-date email, an in-transit tracker whose day differs from the day last told (`expected_emailed_date`), not past, under `DATE_UPDATE_EMAIL_CAP = 2`, before OFD/delivered, sends `date_updated`. `sendDeliveryEmail` gained an `EmailClaim` (extra `set`/`release` columns, a `match` column instead of `.is(column, null)`, a `keySuffix` for the Resend idempotency key); the expected-date send now records the day told. `order-fulfillment-email.ts` — `buildDateUpdatedEmail` (EN/ES, new day on top, previous struck through + "one day later/earlier" / "n days …"), `DeliveryEmailKind` + `'date_updated'`, `DeliveryScan.previousExpectedDate`. `shipment-tracking.ts` — `dayKeyDifference`, three optional row fields. `OrderDeliveryTracking.tsx` — "Date-update emails: n (Mon, Dec 14)". Email History label falls out as "Update — Date Updated"; `rebuildPlan` keeps it never-rebuilt.
- **SQL (owner runs):** `supabase/order-tracking-date-update-2026-12.sql` — `expected_emailed_date text`, `expected_update_count integer not null default 0`, `expected_update_email_at timestamptz`, backfill of the day told for orders already emailed, verify row. No grants, no env vars. Until it runs the email is off.
- **Tests:** new `lib/__tests__/date-updated-email.test.ts` (12 tests: day math, EN/ES content, direction words, guards, claim, SQL, admin line); `order-delivery-emails.test.ts` (4 scan gates), `delivery-tracking-email.test.ts` (release regex), `order-lookup.test.ts` (6 shells), `email-copies.test.ts` (+`date_updated` never rebuilt) updated.
- **Verification:** `npx tsc --noEmit` exit 0 · `npx eslint` on the 8 touched files 0/0 · `npm run build` "✓ Compiled successfully in 11.6s", 624 static pages · `npx vitest run` 228 files / 2827 tests pass (dev server stopped for the build, restarted on 3007 after).
- **To reverse:** remove the `date_updated` block + the `EmailClaim` extras in `order-tracking-server.ts` and `buildDateUpdatedEmail`; the three columns can stay (harmless) or be dropped with `alter table public.order_tracking drop column expected_emailed_date, drop column expected_update_count, drop column expected_update_email_at;`.
- Staging synced (robocopy /MIR).

## 2026-12-13 (2) — "Delivery date updated" email (mockup 1 sent) + USPS Tracking-API fallback (sign-up started)

- **Owner:** "Yes, we want to do the delivery date updated email, and the usps fallback. You can use chrome to start the api signup for me." Both are planned, nothing built yet; no code, SQL or env change in this entry.
- **Email:** mockup 1 (EN 600px, ES, phone 390px with the earlier-date case, decisions) sent as PNG + HTML; same shell as the expected-date email, date box = NEW date on top, previous date struck through + "one day later/earlier". Guards agreed: same claim-before-send + Resend idempotency key (so a USPS-sourced and an EasyPost-sourced date can never produce two emails), cap 2 per order, only in transit, never after OFD/delivered. Build will need one SQL (two columns on `order_tracking`).
- **USPS fallback:** developers.usps.com sign-up opened in the owner's Chrome → USPS.com account sign-in (owner's password; tab left open). Getting Started: **Tracking is in the default API product**, so only a USPS Business account + an App (Consumer Key/Secret) are needed, no approval request. Steps + env names recorded in TASKS 2026-11-19 (7) item 5c. Carrier wording ruled out as a cause (12-13 (1)).
- **To reverse:** nothing to reverse yet.
- Staging synced (robocopy /MIR, docs only).

## 2026-12-13 (1) — Delivery-email check-up, NEJ-20261212-CITNC (read-only)

- **Owner's question:** could the expected-date email be held because the carrier was typed as "USPS Priority Express" rather than "USPS"? **No.** `easyPostCarrier()` (`next-app/src/lib/shipment-tracking.ts:59–62`) lowercases, strips non-letters and matches `usps` anywhere in the string, so "USPS Priority Express" → `USPS`. EasyPost's scans (Naples → Tampa) prove the tracker is a USPS tracker.
- **Delivery line 12-13 (Chrome, Check tracking now pressed once):** "In transit · Last scan: Arrived at USPS Facility · Tampa, FL 33630 · Sat, Dec 12 · 10:55 PM · Expected-date email: not yet". No `expected …` date → EasyPost still has no `est_delivery_date` for this Priority Mail Express piece; the email rule (`order-tracking-server.ts` ~264) is waiting as designed. USPS fallback stays ON HOLD (owner, 12-12).
- **Next:** TASKS block 2026-11-19 (7) item 5b — re-check Mon Dec 14; still no date → ask the owner whether to tell James by hand.
- **To reverse:** nothing changed in code or data.
- Staging synced (robocopy /MIR, docs only).

## Older entries

- [`archive/CHANGELOG-2026-12.md`](archive/CHANGELOG-2026-12.md): 49 entries
- [`archive/CHANGELOG-2026-11.md`](archive/CHANGELOG-2026-11.md): 125 entries
- [`archive/CHANGELOG-2026-10.md`](archive/CHANGELOG-2026-10.md): 230 entries
- [`archive/CHANGELOG-2026-09.md`](archive/CHANGELOG-2026-09.md): 214 entries
- [`archive/CHANGELOG-2026-08.md`](archive/CHANGELOG-2026-08.md): 261 entries
- [`archive/CHANGELOG-2026-07.md`](archive/CHANGELOG-2026-07.md): 227 entries
- [`archive/CHANGELOG-2026-06.md`](archive/CHANGELOG-2026-06.md): 18 entries
