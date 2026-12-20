# Changelog archive: 2026-09

> Moved word for word out of `../CHANGELOG.md` on 2026-12-20.

## 2026-09-30 (19) — (18) DEPLOYED (owner pushed); live-verified; BUY-00002 emailed again to the owner at 9:29 PM ET with the new layout

Owner: *"pushed and deployed, verify it live and email BUY-00002 again"*.

- **Signed out, production:** `/assets/images/branding/email-logo.png` → 200 `image/png` 15,262 B (the email's logo resolves); `/admin/buy-receipts`, `/log` → 307; the email route → 401; `/` → 200.
- **Signed in (owner's Chrome):** BUY-00002's page shows the paper heading **Items purchased by Naples Estate Jewelry** and the paper's unchanged "I certify…" line. **Email again** → status card *Emailed to rcman12589@aol.com · Sep 30, 2026 · 9:29 PM*, no error. The log page's links did not respond to the extension's synthetic clicks once (the tab's renderer stalled on a screenshot); the button was pressed through the page's own click handler and the send went through.
- ⚠️ Not seen from here: the email in the owner's inbox — the logo, the one-line signature + date, and "The seller certifies…" are what to look for.

## 2026-09-30 (18) — Buy Receipts: the seller's email restyled (light, compact, octopus logo, "The seller certifies…"); paper heading "Items purchased by Naples Estate Jewelry" — STAGED, awaiting the push (no SQL)

Owner, after a Staples receipt email: *"shrink down some of the text on the customer receipt email.. change the colorway to a light theme… remove the outermost borders and allow the text to get closer to the edges… add a small version of our octopus logo"*, then over four mockups: drop the two-column block, shrink the signature (twice), *"re-word the 'i certify...'… right now it makes it seems like 'I certify' is referring to me, christopher surette"*, *"make sure the signature underline and date line are one"*, *"change items purchased to items purchased by Naples Estate Jewelry… rename the paper's heading too"*.

- **The email** (`next-app/src/lib/buy-receipt-email.ts`, rewritten): white, no outer frame, 14 px side padding, 12 px Arial body (11 px muted, 15 px bold title). Header = 40 × 31 octopus + "Naples Estate Jewelry" in gold serif + address · phone. Then *Your receipt — BUY-000NN* / *Seller's copy · date*, ONE details list (Seller / Phone / Email / Address / ID — blanks left out) between two thin gold rules, **Items purchased by Naples Estate Jewelry** (Item / Qty / Amount), *Total paid to seller* (14 px bold), *Paid by*, notes, the statement in 10.5 px, then the signature (14 px cursive) and the date on ONE shared underline with *Received by — Christopher Surette, Naples Estate Jewelry* / *Date* beneath, and a two-line centred footer. The plain-text part mirrors it.
- **Third-person statement** — new `BUY_RECEIPT_ATTESTATION_SELLER` in `buy-receipts.ts`: *"The seller certifies that they are the lawful owner of the items listed above, that the items are not stolen or subject to any lien, that they have the right to sell them, and that they are 18 years of age or older."* Used by the email only; **the paper keeps the first-person "I certify…" above the seller's own signature line** (there it IS the seller speaking). A test asserts the email never says "I certify".
- **Logo for email** — new `next-app/public/assets/images/branding/email-logo.png` (80 × 61, 15 KB, made from `nav-logo.webp` with sharp; PNG because Outlook cannot show WebP), referenced as `https://naplesestatejewelry.com/assets/images/branding/email-logo.png` and shown at 40 × 31. It is the ONLY `<img>` in the email (the test now allows exactly one, still forbids the ID path).
- **Paper** — `BuyReceiptSheet.tsx` section title is now *Items purchased by Naples Estate Jewelry* in edit and print modes (the owner's wording). Nothing else on the paper changed.
- **Verification**: the email built from the sample receipt rendered in headless Chrome at 700 px (543 px tall, one short scroll; signature and date share one rule; logo loads). `tsc` 0 · lint 0 errors · **1594/1594** · build 0 · dev server restarted. ⚠️ Not sent from here: the owner's inbox is the real check — the Alex Brush face only shows where the mail app has a script font; elsewhere the name falls back to Brush Script MT / Segoe Script / cursive.

## 2026-09-30 (17) — (11)–(16) DEPLOYED (owner ran the email SQL — two rows — and pushed); live-verified; test receipt BUY-00002 saved and EMAILED to the owner (~evening ET)

Owner: *"ran the sql, got two rows.. ok to push?"* → staging dry run 0 → yes. Then *"pushed and deployed, verify it live, send test receipt with email to rcman12589@aol.com"*.

- **Signed out, production:** `/admin/buy-receipts`, `/log` → 307; the new `[id]/email` route, the create route and the list route → 401; `/` → 200.
- **Signed in (owner's Chrome):** the form opens with ONE item row and the printed signature already on its Received-by line. A test receipt was filled in with the owner's email, the **Email a copy to the seller when saved** box (greyed out until the email was typed) ticked, one $1 line, Cash, and saved: panel **Receipt saved · BUY-00002 · Email: Emailed to rcman12589@aol.com**. The row reads back with `emailed_to` / `emailed_at` set, and the Log lists it. BUY-00002 is left as a recorded $1 test receipt (the owner may void it from its page; it was not voided so the owner can also print it).
- ⚠️ Not seen from here: the email in the owner's inbox (how the signature line renders in their mail app), and the shop copy on paper with the printed signature.

## 2026-09-30 (16) — Buy Receipts: "Email a copy to the seller when saved" — BUILT, needs ONE SQL file + the push (rides with (11)–(15))

Owner: *"add a feature that allows admin to check a box on the buy receipt to 'send via email'.. where, if the customer has entered an email, the receipt is automatically emailed to them as well."*

- **The box** sits under the Email field on the paper (screen only, never printed), greyed out until an email is typed. When ticked, the save route emails the seller their copy right after the row is inserted; the after-save panel shows *Emailed to …*, or the error with an **Email now** retry. A failed email never costs the receipt.
- **The email** (`src/lib/buy-receipt-email.ts`, pure): the SELLER'S copy — header, number + Eastern date + "Seller's copy", the seller lines that were filled in, items, total, paid-by, notes, the attestation, the Received-by line with the owner's name (cursive where the mail app has a script face; Alex Brush is not embedded in email) and the receipt date, thank-you + contact footer. **Never the ID photo, no attachments, no links to the photo.** Subject *Your receipt from Naples Estate Jewelry — BUY-000NN*; a void receipt is marked VOID (the manual route refuses to send one).
- **Sending** (`src/lib/buy-receipt-mailer.ts`, server): Resend, from `noreply@naplesestatejewelry.com`, reply-to `info@`, same as the order receipts; stamps `emailed_at` / `emailed_to`. Routes: the create route takes `emailCopy: true`; new `POST /api/admin/buy-receipts/[id]/email` ("Email to seller" / "Email again" on the receipt page). The Log shows an **Emailed** tag; the receipt page's status card shows when and to whom.
- **SQL** — `supabase/buy-receipts-email-2026-09.sql`: `emailed_at timestamptz`, `emailed_to text`. ⛔ Run BEFORE the push: every receipt read selects them.
- **Verification**: unit test of the email builder (number, lines, total, paid-by line, signer, attestation, "Seller's copy", VOID subject; the ID path appears nowhere and there is no `<img>`); route guards (admin gate, no service role, no attachments); the box on a temporary preview page: present, disabled with no email, enabled and ticked once an email is typed; the email HTML rendered in the pane looks like the paper. `tsc` 0 · lint 0 errors · **1594/1594** · build 0. Temporary page deleted.
- ⚠️ No real email was sent from here. The first real send is the owner's (tick the box on a receipt with their own address, or use **Email to seller** on BUY-00002+; the void test receipt is refused).

## 2026-09-30 (15) — The buy-receipt form works on a tablet and a phone (owner: "usable on both tablet and mobile too, if admin chooses") — BUILT, rides with (11)–(14)

- `buy-receipt-sheet-css.ts`: the tablet block (≤760 px, screen only) already stacked the header and put fields two per row. New phone block (≤520 px): one field per row; each item row becomes a small block — description across, then qty, amount and the remove button; each payment row the same (method + "+"/"×", then check number, then amount); signature cells one per row; slightly tighter padding. `.sheet-input` is 16 px on touch screens (`hover: none` + `pointer: coarse`) so iOS does not zoom on every tap — the sitewide rule is overridden by the paper's own 13 px, so the paper needs its own.
- `IdPhotoCapture.tsx`: the webcam starts with the rear camera on a phone or tablet (`facingMode: { ideal: 'environment' }`); a laptop ignores it.
- `BuyReceiptSheet.tsx`: the description cell has a class (`brs-desc`) so the phone grid can place it in both modes.
- **Verified** on a temporary page in headless Chrome at 390 × 844 (phone), 768 × 1024 (tablet) and 1280 (laptop): no horizontal overflow at any width; phone: sheet 366 px wide, description field 310 px, amount below the description, the buttons inside the screen; tablet: three fields per row, items in a table, buttons in one row. Screenshots sent to the owner. The print output is untouched (all of this is `@media screen`). `tsc` 0 · lint 0 errors · 1592/1592 · build 0. Temporary page deleted.
- ⚠️ Not tried on a real phone or tablet; the owner's iPhone check is the proof (saving, the camera prompt, Print here = the share sheet).

## 2026-09-30 (14) — The shop copy's "Received by" line is pre-signed and pre-dated too: the owner never signs — BUILT, rides with (11)–(13)

Owner: *"can we also pre-print my signature on the store copy, so i dont ever have to sign anything?"* and *"auto fill my date on the store copy too, if you recommend it as safe"* — recommended as safe: the date beside the printed signature is the receipt's own date, already printed at the top; the seller still writes their own date by hand.

- `BuyReceiptSheet.tsx`: one `SignedReceivedBy` (cursive name + receipt date) is used on EVERY copy — the plain shop copy, the shop copy with the ID photo (in its stacked pair), the seller's copy, and the on-screen form. The seller's own *Seller signature | Date* lines stay blank on the shop copies. `SignatureBlock` now takes `dateIso`.
- `tsc` 0 · lint 0 errors · 1592/1592 · build 0. Not printed on paper yet.

## 2026-09-30 (13) — The printed signature came out in a plain face: the cursive font was never fetched for a hidden sheet; the printer now waits for it — BUILT, rides with (11)–(12)

Owner: *"my printed signature came out as regular font.. not cursive... when it printed finally"*.

- **Cause.** The seller's copy is rendered inside the print holder, which is `display: none` on screen. A hidden element never makes the browser download a font, and `window.print()` does not wait for fonts — so on a browser that had not shown the face yet (the station's own profile, or a Log page, which never shows the sheet), the signature printed in the fallback face. The (10) live check saw the *declared* family name, not a loaded font.
- **Fix.** `ensureSignatureFont()` in `BuyReceiptPrintHost.tsx`: `document.fonts.load('32px ' + the face)` + `document.fonts.ready`, capped at 4 s. It runs when any page with a printer mounts (warm-up) and again inside `print()` alongside the image wait, before `window.print()`.
- **Verified** with a FRESH headless Chrome profile (no font cache): a seller's-copy print → the PDF embeds `AlexBrush-Regular`, and the rendered page shows the cursive signature. `tsc` 0 · lint 0 errors · 1592/1592 · build 0. Temporary preview page deleted.
- ⚠️ Not seen on paper yet — the owner prints again after the push.

## 2026-09-30 (12) — A job took over a minute to print: the station was a background tab in the everyday Chrome; the two background switches go back into the (still wizard-sized) shortcut

Owner: *"i did try and print from the laptop through the receipt log.. it took what seemed like over a minute for the job to print out from the desktop though"* (before pushing (11)).

- **Cause.** The station is switched on in the desk's everyday Chrome (found in (10)), as a tab that was not in front. Chrome holds a background tab's `window.print()` until the tab is shown and slows the tab's timers to once a minute; the request was picked up (the station's Web Worker clock keeps polling) but the print itself waited. With the tab in front earlier that day the station checked every ~4 s.
- **Fix.** The shortcut target in `StationSetupHelp.tsx` (and `features/buy-receipts.md`) is now **253 characters** — under the wizard's 259 — and keeps `--disable-backgrounding-occluded-windows` and `--disable-background-timer-throttling`; only `--disable-renderer-backgrounding` was dropped. The shortcut's own window prints silently and is never a background tab. The owner was given the target in chat; the on-page box updates with the push. `tsc` 0 · lint 0 errors · 1592/1592 · build 0.

## 2026-09-30 (11) — Station shortcut shortened to fit the Windows "Create Shortcut" wizard — BUILT, awaiting the push

Owner: *"i cant properly set up the desktop shortcut… the field cuts it short.. the field wont allow all the characters"* (screenshot of the wizard). The wizard's location box stops at 259 characters; the full target with the three anti-throttling switches was longer.

- `StationSetupHelp.tsx` (`stationShortcutTarget`) now gives a 175-character target: `chrome.exe`, `--user-data-dir="%LOCALAPPDATA%\NEJStation"`, `--kiosk-printing`, `--app=…/station`. The `--disable-backgrounding-occluded-windows`, `--disable-background-timer-throttling` and `--disable-renderer-backgrounding` switches were dropped — the station keeps its own Web Worker clock, so they were belt and braces. `features/buy-receipts.md` carries the same short target.
- The owner was given the short target in chat straight away; the on-page box catches up with the next push. `tsc` 0 · lint 0 errors · 1592/1592 · build 0.

## 2026-09-30 (10) — (8)+(9) DEPLOYED (owner ran the seller-copy SQL, pushed) and live-verified, signed out and signed in

Owner: *"ran the sql, got this result (screenshot) and i good to push and deploy?"* — the verify query showed `print_copies_seller · integer · 1`; staging re-checked (dry run 0) → yes. Then *"pushed and deployed, verify it live"*.

- **Signed out, production:** `/admin/buy-receipts`, `/log`, `/station` → 307; list + print-request routes → 401; `/`, `/shop`, `/gold-services` → 200; camera header live.
- **Signed in (owner's Chrome, production):** the Log loads (no error line — the new column is read fine); the row shows **Print here · Send to printer · Open**; the API returns `print_copies_seller: 1` on BUY-00001. **Print here** on BUY-00001 with `window.print` stood in by a stub → **one print call, two sheets in the job**: (1) *Shop copy* — four blank lines labelled Seller signature / Date / Received by — Naples Estate Jewelry / Date, no thank-you; (2) *Seller's copy* — "Christopher Surette" in the loaded **Alex Brush** face, "Sep 30, 2026" on the date line beside it, the thank-you line. The row's count went 9 → 11.
- 🔎 **The station page in that Chrome (the desk Chrome, `4845baac…`) opened as "Ready"** — so the station is switched ON in the owner's everyday Chrome, which was never started with `--kiosk-printing`. That is exactly why the print dialog appears on the desktop. The "Set up printing with no dialog" box (with the shortcut and Copy) is on that page; the fix is to open the station from the shortcut's own Chrome and switch it on THERE (and off in the everyday one).
- ⚠️ Still not seen on paper: the cursive signature on the owner's printer, and whether the dialog is gone on the desktop once the station runs from the shortcut.

## 2026-09-30 (9) — Buy Receipts: a SHOP copy and a SELLER'S copy (the owner's signature printed in cursive), "sign and date" lines — BUILT, needs ONE SQL line + the push (rides with (8))

Owner: *"instead of printing two copies of the exact same receipt, we should print two copies, one with the signature fields for me to keep, and then one that has my signature already filled in at the bottom… find a cursive font and use that for my signature instead.. Christopher Surette"* → font pick **Alex Brush** (of Great Vibes / Alex Brush / Mr Dafoe, rendered with the name), no seller line on the seller's copy → *"move the date up onto the line after the signature, as you'd usually see on a 'sign and date' field"*.

- **Two printed variants** of the paper (`BuyReceiptSheet.tsx`, `variant: 'shop' | 'seller'`, a small "Shop copy" / "Seller's copy" tag under the date):
  - **Shop copy** — blank lines, signed by hand: *Seller signature | Date* and *Received by — Naples Estate Jewelry | Date* (the Received-by line now has its own date line beside it). May carry the ID photo; no thank-you line (it stays in the shop).
  - **Seller's copy** — *Received by — Christopher Surette, Naples Estate Jewelry* with the name printed in **Alex Brush** on the line and the receipt date on the line beside it; no seller line; never the ID photo; the thank-you line.
- **Signature font**: `src/lib/signature-font.ts` (`next/font/google` Alex Brush, `preload: false`, imported only by the paper). Name in `BUY_RECEIPT_SIGNER_NAME` (`lib/buy-receipts.ts`).
- **Print sets** (`BUY_RECEIPT_PRINT_SETS`): *Shop copy + seller's copy* (default) · *Shop copy with ID photo + seller's copy* · *Shop copy only* · *Shop copy with ID photo only* · *Seller's copy only*. Copies are `{ plain, withId, seller }`; without a photo a with-ID shop copy becomes a plain one instead of vanishing. One print job, pages in that order.
- **SQL** — `supabase/buy-receipts-seller-copy-2026-09.sql`: `alter table … add column print_copies_seller integer not null default 1`. ⛔ Run it BEFORE the push: every receipt read and the station's poll select this column.
- Routes: `print-request` stores `print_copies_seller`. Station: prints the seller copies after the shop copies; Test print / Print again = one shop copy.
- **Verification**: real print-to-PDF, both margin modes, every page looked at: *shop + seller* of a six-item receipt → 2 pages (page 2 = the seller's copy with the cursive signature and "Sep 30, 2026" on the date line beside it); *seller only* → 1 page. ⚠️ *Shop copy with ID + seller* of the SIX-item receipt → 3 pages in the zero-margin print: the signature-and-ID block no longer fits under six items with the 0.85 in top margin and moves whole to a second sheet. Up to about four items it is one page. Accepted (the bigger margins were the owner's call); noted in the feature doc. `tsc` 0 · lint 0 errors · **1592/1592** (one test added) · build 0. Temporary preview page deleted (0 references).
- ⚠️ Not verified: the cursive font on the owner's printer, and the SQL line (owner runs it).

## 2026-09-30 (8) — Buy Receipts: more top margin · "Print here" on every Log row · the station now says when a print opened a dialog and shows the shortcut setup — BUILT, awaiting the push

Owner (after pushing (5)–(7) and verifying live): *"add some more space in the upper margin... add a button to 'print here' next to the 'send to printer' button on the main buy receipts log page.. see if there's any way to make the print happen automatically.. we still get the browser modal pop up and user has to manually click print from the desktop"*.

- **Top margin.** Printed sheet padding is now **0.85 in top, 0.45 in bottom, 1 in sides** (was 0.65 / 0.65 / 1). 0.9 + 0.5 was tried first and a six-item file copy with the ID photo spilled to a second page again; 0.85 + 0.45 keeps the same total as before. With browser margins applied the sheet keeps 0.45 / 0.05 / 0.6 in. `buy-receipt-sheet-css.ts`.
- **Log rows** now have **Print here** beside **Send to printer** (`BuyReceiptLog.tsx`, its own `useReceiptPrinter`; default set = 2 plain copies; records the pages through `[id]/printed`).
- **Silent printing on the desktop.** A web page cannot skip the print dialog by itself; that is Chrome's `--kiosk-printing` start-up switch, which the desktop is evidently not running with (the everyday Chrome, or the shortcut not yet made). Two things were built so the owner can see and fix that from the station page:
  - `useReceiptPrinter` now measures how long `window.print()` blocked. A dialog blocks until it is dismissed; kiosk printing returns at once. Over 1.5 s → `dialogSuspected`, and the station shows an amber notice: *"That print opened the print dialog, so this window is not printing on its own…"*.
  - `StationSetupHelp.tsx`: a "Set up printing with no dialog" box on the station page (both the un-chosen view and the armed view; opened automatically after a dialog was detected) with the exact shortcut target and a Copy button, plus the three traps: a real printer must be the Windows default (Print to PDF or none → a dialog), the shortcut starts a separate Chrome, and the station must always be opened from that shortcut.
- **Verification.** Real print-to-PDF in both margin modes: "2 plain + 1 with ID" of the six-item receipt → 3 pages, "2 plain" short → 2 pages, one print call each; the rendered page shows the larger top margin. Owner's Chrome on `localhost:3007`: the Log row shows Print here · Send to printer · Open; clicking Print here (with `window.print` stood in by a stub) made **one print call with 2 sheets in the job**, tore the host down and updated the row's count; the station page shows the setup box with the full shortcut and Copy. `tsc` 0 · lint 0 errors · **1591/1591** · build 0 (dev server stopped first; temporary page deleted, 0 references).
- ⚠️ Not verified: the dialog detection on the real desktop. If it says "opened the print dialog" after the shortcut is in use, the Windows default printer is the next thing to check. `TASKS.md` top.

## 2026-09-30 (7) — Buy Receipts: printed margins wider again — 1 in at the sides, 0.65 in top and bottom (owner: "make the margins even bigger") — rides with (5)–(6), awaiting the push

- Sheet padding in print: **0.65 in top/bottom, 1 in sides** (was 0.6 / 0.7 in); when the print dialog adds its own ~0.4 in, the sheet keeps **0.25 / 0.6 in** so the total is about the same. `buy-receipt-sheet-css.ts`.
- 0.75 in top/bottom was tried first: a six-item file copy with the ID photo then spilled onto a second page (4 pages for "2 plain + 1 with ID"). 0.65 in keeps it on one page with a little room.
- Verified as in (6): real print-to-PDF, every page rendered, both margin modes — "2 plain + 1 with ID" of the six-item receipt → 3 pages, "2 plain" short → 2 pages, one print call each; the one-inch side margin is visible in the render. `tsc` 0 · lint 0 errors · **1591/1591** · build 0 (dev server stopped first; temporary page deleted, 0 references).

## 2026-09-30 (6) — Buy Receipts: wider printed margins (the printer cut the edges) and ONE print job with a page per copy — BUILT, rides with (5), awaiting the push

Owner: *"the form printed out goes too far to the edge of the page … the printer cuts off the edges.. we need to make the margins larger.. also: the 'print' function prints two independent prints jobs, one after the other.. can we simply make 2 pages print out in one print job? each form on a separate page"*.

- **Margins.** The printed sheet's own padding is now **0.6 in top/bottom, 0.7 in sides** (was 0.4 / 0.5 in). When the print dialog applies its own ~0.4 in margins as well, the sheet adds **0.2 / 0.3 in** instead (was 0.04 / 0.02 in), so the content sits about 0.6–0.7 in from the paper edge either way. `buy-receipt-sheet-css.ts`, the `@media print` block and its `max-width: 800px` twin. There is still no `@page` margin: a real page margin would bring back Chrome's header and footer lines under kiosk printing.
- **One job.** `useReceiptPrinter` (`BuyReceiptPrintHost.tsx`) now renders every copy at once — the plain copies, then the copies with the ID photo — and calls `window.print()` **once**; each sheet after the first starts on a new page (`.buy-receipt-sheet ~ .buy-receipt-sheet { break-before: page }` — `~`, not `+`, because every sheet brings its own `<style>` tag, which made the first `+` version print the copies as one continuous flow). The printer no longer pauses between copies. The station and the laptop share this code, so both changed.
- **Verification** — real print output (headless `Page.printToPDF`, every page rendered and looked at), in both modes (margins 0, and 0.4 in browser margins): "2 plain + 1 with ID" of a 6-item receipt → **one print call, 3 pages**, each page a whole receipt, the third with the ID beside the signatures; "2 plain" of a short receipt → one call, 2 pages, the second page starting with the header. Content inset from the paper edge: 0.7 in sides / 0.6 in top in the zero-margin print. `tsc` 0 · lint 0 errors · **1591/1591** · build 0 (dev server stopped first; temporary preview page deleted, 0 references).
- ⚠️ Not verified on the owner's printer: whether 0.7 in clears its cut-off, and the single job. `TASKS.md` top.

## 2026-09-30 (5) — Buy Receipts: the form starts with ONE item row; the printed receipt is one page again (the small-screen layout was reaching paper) — BUILT, awaiting the push

Owner: *"lets change the form so that by default it only shows one item field row, not 3"*, then (with a print-preview screenshot of BUY-00001) *"move the 'Purchase receipt / No. / Date' text to the top right, in line with the logo and company information, so we can save vertical space and make the sheet print as 1 page… currently it prints that last line on a second page"*.

**What the screenshot showed.** On the owner's print the header was stacked (receipt number under the logo) and the seller fields ran two per row. That is the paper's small-screen layout (`@media (max-width: 760px)`). Reproduced here: when the print dialog applies its own margins (0.4 in each side) the page box is about 740 px wide, the rule matches, the sheet grows taller and "Thank you…" lands on a second page — `Page.printToPDF` with 0.4 in margins gave **2 pages** for all three test receipts and a render identical to the owner's screenshot. With the page's own `@page { margin: 0 }` honoured the layout was already correct, which is why the 09-30 (1) check did not catch it. ⚠️ That check verified only the zero-margin path and an *emulated* print screenshot.

**Changes**
- `buy-receipt-sheet-css.ts`: the small-screen block is now `@media screen and (max-width: 760px)`, so it can never reach paper. The header (logo + name on the left, "Purchase receipt / No. / Date" top right) therefore prints on one line in every case.
- The printed sheet is `width: 100%` of the page box (was a fixed 8.5 in, which would be clipped if margins are applied), with `padding: 0.4in 0.5in`; and under `@media print and (max-width: 800px)` — i.e. the browser added margins — the paper's own padding is dropped instead of being added to them.
- Tighter spacing on screen and paper: section titles 12 / 8 px, attestation 12 px, signature block 14 px above with 12 px between lines, thank-you line 12 px.
- **The form starts with one item row** (`BUY_RECEIPT_FORM_ROWS = 1`, was 3); "+ Add item" adds more; opening a saved receipt for editing shows exactly its lines.
- **The paper prints only the lines that were entered** — the two blank numbered rows it used to pad on are gone (they cost ~78 px, and empty numbered lines on a signed receipt invite additions).
- File copy with the ID: label shortened to "Seller ID · file copy only" (one line) and the thank-you line omitted on that copy (it stays in the shop).

**Verification**
- Real print output, headless Chrome `Page.printToPDF`, each PDF rendered to PNG with Chrome's PDF viewer and looked at: the void test receipt, a 6-item receipt, and the 6-item file copy with an ID image → **1 page each, in BOTH modes** (margins 0, and 0.4 in browser margins); header on one line with the number top right; three seller fields per row. Before the fix the browser-margins mode was 2 / 2 / 2 pages.
- Form, owner's Chrome on `localhost:3007` (signed in): a new form shows **1** item row; two "+ Add item" → 3; remove → 2; removing every row leaves 1.
- From `next-app/`: `npx tsc --noEmit` 0 · `npm run lint` 0 errors (the same 3 older warnings) · `npm run test` **1591/1591** · `npm run build` 0 (dev server stopped first). The temporary preview page used for the print check is deleted (source and build manifest: 0 references).
- ⚠️ Not verified: the owner's own print dialog after the deploy (one page, header on one line). `TASKS.md` top.

**Tool notes.** A printed PDF can be looked at by opening the `.pdf` in a headless Chrome tab (`file:///…pdf#toolbar=0&view=Fit`) and taking a screenshot. `Emulation.setEmulatedMedia({ media: 'print' })` at a Letter-sized viewport is NOT a real print: it cannot show a print dialog's margins.

## 2026-09-30 (4) — Buy Receipts: a live test receipt saved, edited and voided on production (BUY-00001, ~10:29 AM ET)

Owner: *"save a test receipt"* (after Claude offered one and said it would be voided afterwards). Driven in the owner's Chrome on production; the tab was closed afterwards. Nothing was sent to the printer.

- **Saved** through the form: seller "Test Receipt", two lines ("TEST ONLY - not a real purchase" $1.00, qty 2 "TEST ONLY - second line" $2.00), a split payment (Cash $1.00 + Check #0000 $2.00; the green "Payments add up to $3.00" line showed), a note. Result panel: **Receipt saved · BUY-00001 · Total paid $3.00 · Paid by Cash $1.00 · Check #0000 $2.00 · ID photo None**. → the generated `receipt_number` column, the `jsonb` items/payments and the insert under the admin session all work on production.
- **Receipt page** `/admin/buy-receipts/390c47a1-d937-4302-8c79-c5a474b2c5c4`: the paper shows No. BUY-00001, "Date: Sep 30, 2026 · 10:29 AM", both lines, the total and the paid-by line; the row read back matches (`status recorded`, `total 3`, `created_by_email` set, no print request).
- **Edited** (Edit → changed the note → Save changes): the note updated, the number and date did not change.
- **Voided** (reason "Test receipt created to verify the feature. Not a real purchase."): VOID mark + the reason line on the paper; Edit and Void disappear, Print / Duplicate remain. A `PUT` afterwards → **409** "A void receipt cannot be edited. Duplicate it instead."; the row still reads `total 3`.
- **Log:** "1 receipt" — BUY-00001 · Test Receipt · Cash $1.00 · Check #0000 $2.00 · $3.00 · tags Void / Not printed / No ID photo.
- ℹ️ Small wart seen: with no address typed, the paper's "City, state, ZIP" line prints "FL" on its own, because the form starts with the state filled in. Cosmetic; not changed.
- ⚠️ **Still unverified:** the webcam capture, the ID photo upload, and any real printing (the desktop shortcut, two copies, the file copy with the ID). BUY-00001 stays in the log as a void test record; the first real receipt will be BUY-00002.

## 2026-09-30 (3) — Buy Receipts live-verified SIGNED IN (read-only, owner's Chrome, ~10:20 AM ET); the ID bucket confirmed private

Owner: *"try the 2nd chrome instance i just opened up.. admin is logged in"*. One browser connected (`4845baac…`); one tab opened on production and closed afterwards. Nothing was saved, sent or printed.

- **New receipt** `/admin/buy-receipts`: title "Admin - Buy Receipts | Naples Estate Jewelry"; the three tabs (New receipt current); "Buy Receipts" in the admin menu; the paper with "Seller" / "Items purchased", 3 item rows, "No. assigned on save", "Date: Sep 30, 2026 · 10:19 AM" (Eastern); the logo loaded (157 px); buttons Use webcam · Choose a photo · + Add item · Clear · Print here · Save · Save and send to desktop printer; `document.featurePolicy.allowsFeature('camera')` → **true**.
- **Log** `/admin/buy-receipts/log`: "No receipts yet" (no red "could not be loaded" line); `GET /api/admin/buy-receipts` → **200, 0 receipts** (the route + the `authenticated` grant + the admin RLS policy work together); `GET …/<unknown uuid>` → 404 "Receipt not found."
- **Print station** `/admin/buy-receipts/station`: opens as "This computer is not the print station". To watch one real poll, the station flag was set for 8 seconds (safe: zero receipts exist, so nothing could print) and then removed: status **"Connected · checked 10:20:09 AM"**, heading **Ready**, a fresh check every ~4 s, "No receipts yet today." → the browser-direct Supabase path (session hydration + RLS + grant) works on production. Flag restored to absent; the page again says it is not the station.
- **ID bucket is private** (anon, read-only): `…/storage/v1/object/public/buy-receipt-ids/…` → `NoSuchBucket` "Bucket not found", while the same request against `product-images` → `NoSuchKey` "Object not found" (a public bucket); anon list of `buy-receipt-ids` → `[]`. This closes the `public = false` check left open in (2).
- ⚠️ **Still unverified** (they write data or need hardware): saving a receipt, the webcam capture, the photo upload, a station actually printing, the kiosk shortcut on the real printer.

## 2026-09-30 (2) — Buy Receipts: SQL run by the owner, pushed + DEPLOYED, live-verified signed out (~8:45 AM ET)

Owner: *"ran sql, got this.. ok to push?"* (screenshot: the four `buy receipt ids` Storage policies), then *"pushed and deployed, verify it live"*.

- **SQL:** the owner ran `supabase/buy-receipts-2026-09.sql`. Their screenshot showed the four bucket policies (delete / read / update / upload) — that query is near the end of the file, so everything before it ran. Checked from here with the public (anon) key, read-only: `GET /rest/v1/buy_receipts` → **401 `42501` permission denied** (the table exists and refuses signed-out visitors); control `GET /rest/v1/buy_receipts_does_not_exist` → **404 `PGRST205`**. ◻ Not seen: the `storage.buckets` row with `public = false` (the editor shows one result at a time) — one-line query handed to the owner.
- **Staging before the push:** fresh dry run 0 to copy / 0 Extras / 1187 total.
- **Live, signed out, `https://naplesestatejewelry.com`:**
  - `/admin/buy-receipts`, `/log`, `/station`, `/<uuid>`, `/es/admin/buy-receipts` → **307**; the station's `Location: /account/sign-in`.
  - All eight handlers (GET/POST list, PUT `[id]`, `print-request`, `printed`, `void`, `id-photo` POST + DELETE) → **401** `{"error":"Sign in required."}` — a 401 rather than a 404 is what proves the new build is the one serving.
  - `Permissions-Policy: camera=(self), microphone=(self), geolocation=(), browsing-topics=()` on `/` and on the station URL.
  - No regression: `/`, `/shop`, `/gold-services`, `/silver-services`, `/free-evaluation`, `/sell/naples`, `/es`, `/contact` → **200**; the CSP header is present; `/gold-services` title unchanged ("Sell Gold in Naples, FL — Gold Buyer | Naples Estate Jewelry").
- ⚠️ **Signed-in checks NOT done:** no Chrome was connected to this session (`list_connected_browsers` → empty), and the in-app pane cannot pass the sign-in page. Still unverified: the form saving, the Log reading under the admin session, the webcam, the photo upload, the station and the printer. `TASKS.md` top.

## 2026-09-30 (1) — NEW: Admin → Buy Receipts (counter form on the laptop, print station on the desktop, seller ID photo, split payments) — BUILT, awaiting the SQL + the push

Owner: *"add a new tab section in the admin area … a buy receipt with my business logo name information etc … several areas to insert an item with fields like item quantity description and purchase amount and fields at the bottom that will be left blank for signature … automatically dated … saves it to the log … another button allows me to print from my laptop on the desktop computer that is printer connected … maybe even to print directly without having to click anything on the desktop."* Planned in plan mode with mockups; the owner's answers and revisions (2026-09-29/30) are the rules in `DECISIONS.md` top entry. Runbook: `features/buy-receipts.md`.

**What was built**
- **Admin → Buy Receipts**, three tabs: *New receipt* (`/admin/buy-receipts`), *Log* (`/log`), *Print station* (`/station`), plus a page per receipt (`/<id>`). Nav entry in `AdminHeader.tsx` after In-Store Sale.
- **The paper is the form.** `BuyReceiptSheet.tsx` renders one layout in `edit` and `print` modes: logo mark + Naples Estate Jewelry + address / phone / email; `BUY-000NN` + Eastern date; Seller (name, phone, email, address, ID type, ID last 4, date of birth); Items purchased (qty, description, amount = line total); total; Paid by; Notes; the ownership statement; blank signature lines.
- **Split payments** (owner 09-30): "Paid by" is a list with a **+** button. One method takes the whole total; two or more each carry an amount and must add up to the total. Check asks for the check number. Methods: Cash, Check, Zelle, Venmo, Bank transfer, Store credit / trade.
- **Seller ID photo** (owner 09-30): "Use webcam" (live capture window) or "Choose a photo". Optional. Stored in a NEW **private** bucket `buy-receipt-ids`; the row holds the path; shown only through 10-minute signed links. Never on the seller's copy.
- **Print set** (owner 09-30): *2 copies, no ID photo* (default) · *1 seller copy + 1 file copy with ID photo* · *1 copy, no ID photo* · *1 file copy with ID photo*.
- **Print station**: the page left open on the printer PC. It polls Supabase directly every 3 s, claims a request with a compare-and-set update, prints, and records it. It does nothing until that browser is chosen as the station. Chrome is started there from a shortcut with `--kiosk-printing`, so there is no dialog (shortcut in `features/buy-receipts.md`).
- **The laptop confirms the print**: after "Save and send to desktop printer" it shows *Waiting for the desktop…* → *Printed on the desktop*, or after 30 s that the station window is probably closed.
- **Printing in place, no pop-up**: `BuyReceiptPrintHost.tsx` portals the paper into `<body>`; the print stylesheet hides every other child of `<body>`.
- Saved receipts are **editable**; **void** (reason required) freezes one; **duplicate** starts a new one from it.

**Sitewide change (the only one):** `Permissions-Policy` `camera=()` → `camera=(self)` in BOTH `next-app/next.config.ts` and root `netlify.toml`. The old value forbade the camera in every document. `(self)` only lets our own pages ask; the browser still prompts. No page content, title, schema, canonical or sitemap entry changed.

**Files.** New: `supabase/buy-receipts-2026-09.sql`; `next-app/src/lib/buy-receipts.ts`, `lib/print-images.ts`, `lib/__tests__/buy-receipts.test.ts`; six routes under `src/app/api/admin/buy-receipts/`; four pages under `src/app/[locale]/admin/buy-receipts/`; thirteen files in `src/components/admin/buy-receipts/`; `project-docs/features/buy-receipts.md`. Changed: `AdminHeader.tsx` (nav), `next.config.ts` + `netlify.toml` (camera), `lib/order-email-branding.ts` (`BUSINESS_EMAIL`), `orders/[id]/invoice/PrintInvoiceClient.tsx` (its image-wait helpers moved to `lib/print-images.ts`, behaviour unchanged).

**Found while building**
- 🔴 The dev server registered the first new page and none of the nested ones (404), and `.next/dev/types/routes.d.ts` was corrupt (a stale tail after a shorter rewrite). The known stale Turbopack dev cache: stop the server → empty `.next/dev` → start. All ten routes answered correctly afterwards.
- The file copy with the ID photo ran onto a **second page** when the photo sat under the signature lines (1111 px of 1056). Moved beside the signature lines → 1007 px, one page.
- `Page.printToPDF` in headless Chrome applies its own 1 cm margins unless they are passed as 0, which made a one-page receipt look like two; and a PDF over a few MB does not fit one DevTools message (it looked like a hang — it was the test harness). Use `marginTop/Bottom/Left/Right: 0` and `transferMode: 'ReturnAsStream'`.
- A stored WebP printed as-is goes into the print job as raw pixels (a 1600 px photo → a 4.3 MB job; the same photo as JPEG → 0.75 MB). The ID photo is therefore handed to the printer as a print-sized JPEG held in memory (`printableIdPhoto`), falling back to the signed link.
- Chrome slows page timers to once a minute in a covered window, and the station is usually behind other windows. Its clock is a Web Worker and the shortcut carries three `--disable-…backgrounding…` switches. The plan's "poll only while visible" was dropped for this reason.
- A `NextResponse` kept in a module constant can only be sent once; the routes build their 404/409 per request.

**Verification**
- From `next-app/`: `npx tsc --noEmit` **0** · `npm run lint` **0 errors** (3 older warnings, all in `TextDealsManager.tsx`) · `npm run test` **1591/1591** (155 files; 42 new in `buy-receipts.test.ts`) · `npm run build` **0** (dev server stopped first, restarted after; the build manifest lists the four pages and six routes).
- Dev server, signed out: `/admin/buy-receipts`, `/log`, `/station`, `/<uuid>`, `/es/admin/buy-receipts/log` → **307** (sign-in); the six routes → **401** `{"error":"Sign in required."}`; `curl -I /` → `Permissions-Policy: camera=(self), microphone=(self), geolocation=(), browsing-topics=()`.
- The paper, on a temporary preview page (deleted; `/zz-receipt-preview` → 404 afterwards): sheet 816 px wide; section titles 15 px / 600 / `rgb(26,28,28)` in Libre Caslon, labels 10.5 px uppercase `rgb(116,107,91)`; Notes 30 px → 50 px with a long note; choosing Check reveals and focuses the check-number field; the split line reads "Payments add up to $1,150.00 but the total is $1,250.00" (red) then "Payments add up to $1,250.00" (green); each validation message fires; Save reaches the API (401 there, by design).
- Print output, headless Chrome over CDP: plain copy **1 Letter page** (889 px tall), with-ID copy **1 Letter page** (1007 px, photo 3.375 × 2.125 in); in print layout the only visible child of `<body>` is `.buy-receipt-print-host`; "2 plain + 1 with ID" called `print()` three times with the ID on the third only; with no print running, print layout shows the normal page (host absent).
- ⚠️ **Not verified (needs the admin login, a camera and the printer):** saving against the real table, the webcam capture, the photo upload, the station's live poll → claim → print, and silent printing on the real printer. `TASKS.md` top.

## 2026-09-28 (3) — D&B website: blocked until the pending change is processed; owner emailed Google Ads support about the display name

- Owner: *"i emailed google support about the name there.. on DNB, do the website work for me"*. The Google Ads display-name question (verified as Naples Antiques LLC; wants Naples Estate Jewelry shown) is now with Google support by the owner's email — answer awaited (`TASKS.md` top, item 1a).
- D&B, read-only (~12:10 PM ET, owner logged in again): D-U-N-S Profile Manager shows *"Changes pending in Overview — You will be able to request additional edits after your changes have been processed"*; the Overview card is locked (lock icon), and the website's "Open Web Form" link lives only inside that card's editor. The Business Listing tabs (Branding — Corporate Messaging is a paid upgrade; Business Profile = the same locked Overview; Operations = languages / hours / payment methods; Social Networks; Photos & Videos) have no website field. → Website deferred to the ~10-05 D&B check. Nothing submitted. D&B's industry line reads SIC 50990701 "Antiques" (noted, not changed).
- ⚠️ The direct `smallbusiness.dnb.com/duns-manager/…` URL lands on a sign-in page; go through my.dnb.com → the D-U-N-S Profile Manager tile (SSO).

## 2026-09-28 (2) — D&B profile update SUBMITTED (trade name Naples Estate Jewelry, phone, principal title) — pending D&B review (under ~7 days)

Owner: *"yes, fill in the DNB info for me to submit"*, then *"managing member.. use 2026.. do it for me"*. myD&B → D-U-N-S Profile Manager → Company Profile → Overview (pencil), in the owner's second-PC Chrome; the owner logged in (once more after D&B timed the session out mid-task — the first, unsubmitted fill was lost, nothing sent).
- **Submitted values:** Doing Business As **Naples Estate Jewelry** (was blank) · Phone **239 404-8505** (was N/A) · Principal Title **Managing Member** (was "Manager", which the form no longer offers) · Year Business Started **2026** (unchanged; the edit form showed it blank and required it) · reason for change **Correction** (options: Legal Change / Correction — nothing legally changed). Business structure, principal name, employees, legal name, state and the 4243 30th Ave SW address untouched.
- **Result:** toast *"Thank you for submitting your information! We've sent an email to info@naplesestatejewelry.com with more details."*; banner *"Changes pending in Overview — You will be able to request additional edits after your changes have been processed"*; D&B: *"Most updates are processed in under 7 days."* The profile shows the old values until approved.
- **Not done:** Company Website is LOCKED in that form (*"You can only make changes using the linked web form"* → **Open Web Form**) — a separate D&B form; `TASKS.md` top.
- Pop-ups handled: cookie banner → **Required Only**; "Is your business Small or Diverse owned?" closed unanswered (Escape); the D&B chat offer ignored. ⚠️ Escape inside the Overview editor closes the WHOLE form without saving.
- Why: the owner wants "Naples Estate Jewelry" shown wherever the public looks. The D&B trade name is a consistency fix; it does not by itself change the Google Ads disclosure (that route is in `TASKS.md` top).

## 2026-09-28 (1) — Google Ads advertiser verification COMPLETE: verified as Naples Antiques LLC through a D&B match; payments-profile name corrected; a wrong "another organization" answer (agency path) caught and fixed the same hour

Owner: *"use chrome to go to our google ads and lets start the process where it's now requiring us to verify business details"*, then *"use naples antiques llc as legal business name … you should be able to access D&B info"*. Driven in the owner's second-PC Chrome (`07fdee3a…`, at the owner's request; the desk Chrome was opened first and closed with nothing submitted). Account 321-137-8976, login info@naplesestatejewelry.com (signed out on that Chrome; the owner signed in — `authuser=1` there).

**Starting state:** banner *"Verify your identity — Some of your ads may be paused or limited … complete advertiser verification by 2026-10-28"*; Admin → Policy → Account → Advertiser Verification: *"Your account will be paused if you don't complete the tasks by Oct 28, 2026"* — answer questions about your organization; provide your Dun & Bradstreet info; EU political ads; optional affiliation and "who pays" questions.

**Steps:**
1. *"What legal name should appear in the ad disclosure?"* offered the payments-profile name **"Naples Estate Jewelry Co"** or **"Another organization's legal name — You'll add this name later"**. Claude picked the second (to reach Naples Antiques LLC) and submitted. 🔴 **That switched the account to the AGENCY path** ("Provide your agency's information" + "Provide client's information"). Caught at once; no agency task was started.
2. Billing → Settings → Payer details (read-only): payments profile 9126-4764-1640, Account type Organization, Organization name "Naples Estate Jewelry Co", Organization address = the Sunbiz/D&B address (4243 30th Ave SW, Naples FL 34116). The **owner** changed the Organization name to **Naples Antiques LLC** and added a Florida **resale** certificate under *United States tax exemption info*. The disclosure then read "Ads funded by Naples Antiques LLC".
3. myD&B (owner logged in on that Chrome): NAPLES ANTIQUES LLC · D-U-N-S 14-442-0694 · LLC · 4243 30TH Ave SW, Naples FL · Phone N/A · Year Started 2026 · Last updated N/A — **no trade name**. The 09-11 D-U-N-S Profile Manager request (trade name / phone / website) never went through.
4. Completed tasks → **Edit task** → the first option, now "Naples Antiques LLC" (preview: *Advertiser: Naples Antiques LLC · Location: United States*) → Submit → the agency tasks disappeared; the required task became the D&B one.
5. D&B form (inside a Google Payments iframe — `find`/`form_input` cannot see it; filled by click + type): Naples Antiques LLC · 4243 30th Ave SW · Naples · Florida · 34116 · D-U-N-S 144420694. The **owner** clicked Submit, answered EU political ads = No, and answered "who pays" (Naples Antiques LLC pays).

**Result (History tab, all Complete):** About your business — *Verification successful* 11:10 AM · Dun & Bradstreet verification — *information verified* 11:14 AM · EU political ads status confirmed 11:15 AM · Advertising funding source confirmed 11:15 AM. The banner is gone; the panel reads "Advertiser identity verified — Naples Antiques LLC — US".

**DBA:** there is no document upload in a D&B-matched verification (Google asks for documents only when the automatic check fails). Google accepts DBA names (since Dec 2023) through that document path, with a document showing both the DBA and the legal name — the Florida fictitious-name registration qualifies. The owner then said they want Naples Estate Jewelry shown **anywhere the public sees** → options (support first, or reset + upload) in `TASKS.md` top. Adding the trade name to D&B does not by itself change the Google display (Google does not document matching on D&B trade names); it remains a worthwhile, free consistency fix.

Rules: `DECISIONS.md` top entry. No app code, config or SQL changed; nothing to push. Sources: Google Ads Help [advertiser verification](https://support.google.com/adspolicy/answer/9703665), [identity verification](https://support.google.com/adspolicy/answer/9870201), [change name / reset](https://support.google.com/adspolicy/answer/15577171), [D-U-N-S](https://support.google.com/google-ads/answer/85961); [ppc.land on DBA acceptance](https://ppc.land/google-expands-advertiser-verification-options-for-trade-names-and-dbas/).

## 2026-09-25 (6) — Session closed (owner: "update docs and end session"); docs only, no app code

**Session scope, all recorded in (1)–(5) and `TASKS.md`:**
- An orientation pass.
- Google Ads image-asset read + swap.
- The status of both Google support cases (the Ads case number was found and recorded).
- 10 GBP review replies (28/30; J. W. + Lan held by Google).
- Research + the initials question.
- The GBP Offer post: plan, publish, three photo edits, public phone-view verification.

**Also:**
- `CURRENT_STATUS.md` got a new 09-25 "Start Here" block.
- `DECISIONS.md` gained *"Google review replies"* and the Offer-post / photo-shape facts under *GBP operational facts*.
- Claude memory (outside the project): corrected the stale `project-overview.md` note (it said email "stays on .co"; also Next 16.3.4, Node 22, dev port 3007). Added `google-support-cases.md` and `review-reply-style.md`, and updated `google-ads-lean-2026-09.md`.

**Verification:**
- No app code, config or SQL changed, so no tsc/lint/test/build gate this session. The last recorded gate stands (09-24: tsc 0 · lint 0 · 1549/1549 · build 0).
- Staging was synced after every doc change; the final sync evidence is in the `TASKS.md` offer block.
- No production site checks were run (none asked).

**Files outside the project** (by design, owner-approved flows):
- 3 straight-crop JPGs added to `OneDrive\Pictures\nej-google-ads-images\` (`0N-…-1.91x1-straight.jpg`).
- The GBP photos were uploaded from the session scratchpad.

## 2026-09-25 (5) — GBP **Offer** post "Free Estate Jewelry Evaluations" PUBLISHED (owner clicked Post ~9:12 PM ET), linking to `/free-evaluation`; runs Sep 25 – Oct 31

Owner: *"make an 'offer' post on my GBP that links to a certain buying offers page … plan it out before we actually post it"*. The research and plan are in the TASKS offer block and in `DECISIONS.md` → *GBP operational facts* ("Offer posts").

**Owner choices:**
- Word it *"free evaluation"*, not "free appraisal".
- Use the arms-crossed photo.
- End date Oct 31 is fine.
- Add the Sep 11 testing photo too, testing view as cover. Then, on reflection, **main = the full arms-crossed photo (uncropped square), secondary = the testing crop**.

**Posted content** (Business Profile Manager → Create post; the composer iframe was opened as its own page, `…/local/business/13397560761204257954/promote/updates/add`):
- Type **Offer**. Title **"Free Estate Jewelry Evaluations"** — the owner added the "s", 31/58.
- Description (421/1,500): *"Have gold, sterling silver or estate jewelry you're curious about? Bring it to our Naples showroom for a free, no-obligation evaluation, or we'll come to your home by appointment. Every piece is tested and weighed in front of you, and we explain exactly how we arrive at our number. If you decide to sell, you're paid on the spot. Inherited collections, broken chains, single earrings and silver flatware are all welcome."* It carries no phone, address, digits, URL or pricing method, following the 09-11 post discipline.
- Start 9/25/2026, end 10/31/2026, no times, "Does not repeat".
- Terms (177/5,000): *"Free verbal evaluation with no obligation to sell. Showroom visits during open hours; home visits by appointment in Southwest Florida. This is not a written insurance appraisal."*
- Link to redeem offer: `https://naplesestatejewelry.com/free-evaluation`. No coupon code.
- Photos (JPG, metadata stripped; the composer's file input takes `multiple`, JPG/PNG/video):
  1. The full 1302² arms-crossed portrait (`OneDrive\Pictures\WhatsApp Image 2026-09-13 at 10.05.44 AM.jpeg`, re-saved q92).
  2. A straight 1320×846 crop of the Sep 11 testing photo (`Downloads\WhatsApp Image 2026-09-11 at 1.45.58 PM.jpeg`, box 0,722–1320,1568): hands testing on the touchstone, both scales, acid kit, calipers, estate tray.
  - Also prepared and shown, not used: a head-to-chest 1302×835 crop (y 15–850) — the ready fix if the square main photo crops badly — and a tighter testing crop.
- No site code changed. The landing page already existed.

**Verification:**
- "Your posts" lists it first: **"Published 8 seconds ago"**, above the 09-11 appraisal update and the 09-10 buyer-first update. The rejected 08-30 post is still listed as Rejected.
- Public Google Maps "From the owner" still showed the 09-11 post ~4 min after publishing, and Search shows no posts carousel on desktop. So the public display, including how Google crops the square main photo, could not be checked yet.
- Google's help confirms a published post can be edited (⋮ → Edit). It does not say whether photos can change; the fallback is delete and repost.

**Follow-ups** in `TASKS.md`: public display 09-26, still-published check ~09-27, renew for November.

**Main photo swapped the same evening (~9:40 PM ET; owner chose "B"):**
- *Why:* the public Google Maps owner-post card was measured on the live page at **174×114 px (1.53:1), `background-size: cover`**. A square main photo would lose the top of the owner's head there.
- *Blurred sides rejected:* Google's Maps media guidelines — which Business Profile photos defer to as "additional criteria" — say *"Avoid adding elements such as borders, text, or collaged images"* and *"quality removals can't be appealed"*. The 09-11 blurred-sides post survived, but the owner took the compliant route.
- *How:* via the post's ⋮ → **Edit**. Edit DOES allow changing photos. Both photos were removed and re-added: **main = the head-to-chest straight crop** (1302×835, y 15–850 of the arms-crossed original), **secondary = the testing crop**. Text, dates and link are unchanged; Google filled in the times 12:00 AM / 11:59 PM.
- *Result:* the saved edit went **Pending**, then **Published** within about a minute, keeping the original "Published 29 minutes ago" stamp.
- *The manager list thumbnail is NOT the public view:* it is a 116×124 near-square `cover` box that trims the SIDES of a wide photo (the "zoomed-in" look). In the 1.53:1 public card the 1.56:1 photo loses about 1% per side and nothing from top or bottom.

**Found publicly, then re-cropped for phones (~9:50–10:15 PM ET):**
- *Found:* a logged-out phone view of Google Search (the built-in browser pane emulating an Android phone; the owner's Chrome can't) shows the offer under "What's new from Naples Estate Jewelry" → **View All** → "Latest Updates". It lists first, with an offer tag, "Valid Sep 25 - Oct 31" and **View Offer**.
  - Desktop Search shows no posts at all.
  - Desktop Maps' single "From the owner" slot kept the 09-11 update.
  - The phone's collapsed "What's new" carousel lists only Update posts.
- *Layout, observed not documented:* a post with ONE photo is shown WIDE (the 09-11 post, ~1.5:1). A post with 2+ photos is a swipeable row of **square tiles** ("1/2" badge, next photo peeking in). The owner saw the wide head-to-chest crop "zoomed in" on the phone — it had become a square tile.
- *Second edit:* main → the Sep 11 testing photo cropped to an exact **1320×1320 square** (30 px off the top, 218 px off the bottom); second → the full 1302² arms-crossed photo.
- *Third change, by the owner:* posted, then swapped in a **new photo of their own** as the secondary: a close-up of a gold signet ring with a carved lapis crest, held in the fingers, with a gold Rolex behind.
- *Final public view:* 1/2 = the testing square, whole; 2/2 = the ring close-up, whole. Status Published; the edits kept the original timestamp.

## 2026-09-25 (4) — Google review replies: 10 posted (28 of 30 now answered); 2 refused by Google as "removed or marked as spam" = the two uncounted reviews (J. W., Lan Kremkau); research: initials-only names are not a removal trigger

Owner: *"lets go through and reply to each one of my unanswered google reviews.. draft each one and let me click submit on each before moving to the next."* Done in the owner's desk Chrome, Business Profile Manager → Reviews (`business.google.com/reviews`, primary-owner login info@surettesystems.com), ~8:10–9:00 PM ET.

**Start:** 30 reviews, 18 already answered (all of them older than Sep 11), **12 unanswered**: Marlene Finberg, John P, Tina L, Maureen Flynn, J. W., Lan Kremkau, Denise Holman, Leah Mueller, Olsi Arqimandriti, Lyn Dukes, Evie Glick, Amy Aditatar.

**Loop, per review:**
1. Claude expanded the full text ("More"), opened "Reply", typed a draft into "Your reply" (checked to be inside the right card), and located the "Post reply" button without clicking it.
2. The owner edited the draft and clicked Post reply.
3. Claude reloaded and confirmed "(owner) · Just now".

**Voice** was matched from the 18 earlier replies ("Thank you, <name>! …", first person, specific, no sign-off). Mid-run the owner asked to vary the openings, then started adding "- Chris".

**The owner's edits** are kept as the style guide in `DECISIONS.md` → *"Google review replies"*:
- They add what was sold: "sterling silver estate jewelry collection", "sterling silver flatware", "gold and platinum jewelry", "family sterling silver".
- They add personal touches (Denise's trip).
- They removed the "priced from the live spot market" line.

**Result — 10 posted:** Marlene, John P, Tina L, Maureen, Denise, Leah, Olsi, Lyn, Evie, Amy. Final read-back: **28 of 30 answered.**
- One typo remains in Maureen's posted reply ("you.." / "It"). It was pointed out to the owner; fixing it is optional (Edit link).

**2 refused:** J. W. and Lan Kremkau, both posted Sep 21.
- On Post reply Google answered *"Sorry, this review may have been removed or marked as spam"*. J. W.'s reply even rendered as posted, then was gone on reload.
- These two are almost certainly the "shown but not counted" pair behind the 30 → 28 counter. The 09-24 guess (the three newest) was wrong: those three took replies normally.
- Denise Holman, posted the same day, took a reply fine.
- Next check 09-26 (`TASKS.md`).

**Research** (owner: *"do research to see if maybe users without a name posted are removed automatically? he has just JW"*):
- **No.** Google's own pages cite behavior, not names: [missing or delayed reviews](https://support.google.com/business/answer/10313341?hl=en) lists policy checks and restrictions, and [Maps 101: fake content](https://blog.google/products-and-platforms/products/maps/google-maps-101-how-we-tackle-fake-and-fraudulent-contributed-content/) lists account-activity patterns and abnormal activity. Google lets users show initials and runs no identity check on names.
- Industry write-ups ([WiserReview](https://wiserreview.com/blog/google-reviews-disappear/), [Wiremo](https://wiremo.co/blog/why-google-reviews-disappear/)) name the usual triggers: thin or new reviewer accounts, bursts of reviews (7 arrived Sep 21–24), and several reviews from the same network or spot.
- Google now emails owners when it removes a "spike in spam reviews" ([SERoundtable, Sep 22, 2026](https://www.seroundtable.com/google-business-profiles-spike-in-spam-reviews-42123.html)). **No such email** is in the profile-owner inbox, and no "review removed" emails either. So this is individual holds, not a profile-wide sweep.
- Owner-facing habit suggested: customers post from their own phone after they leave, not at the counter on the shop Wi‑Fi, and no batch sends of the review link.

**Support case `4-6430000041313`:** re-checked during the research, still only Google's auto-reply plus our Sep 24 reply. An apparent new "Hello, Thank you for the reply…" preview was the start of our own message.

Nothing else was changed on the profile. The Reviews tab was left open at the owner's request.

## 2026-09-25 (3) — Status of the two Google support cases (read-only): reviews case `4-6430000041313` = our reply sent, no human answer yet; Google Ads case `3-2562000042146` (the $500 credit — never logged until now) = acknowledged only, credit NOT applied

Owner: *"you have 2 case numbers recorded... one for the google ads promotion $500, and the other for the appeal of the removed reviews.. see if you can check the status of either of those."* Only the reviews case was in the docs; the Ads case number was found in the inbox and is now recorded (`TASKS.md`). Everything below was read in the owner's desk Chrome, ~7:55–8:10 PM ET; nothing was sent, clicked or changed except two view filters, both restored.

- **GBP reviews case `4-6430000041313`** (inbox info@surettesystems.com, title verified):
  - The thread holds exactly two messages: Google's canned triage from googlebusinessprofile-support@google.com (**Sep 24, 8:38 PM**) and the owner's reply, the one Claude had drafted (**Sep 24, 8:46 PM**; no Draft marker, so it WAS sent).
  - No human answer yet. `in:anywhere 4-6430000041313` = 1 conversation, so no reply is sitting in spam or trash.
  - Next look: 09-26, with the review-count re-read.
- **Google Ads case `3-2562000042146`** (inbox info@naplesestatejewelry.com, title verified):
  - ads-support@google.com, **Sep 24, 1:53 PM**: *"We've opened a case for you… you will hear from us as soon as we have an update."* It is the only message carrying that ID.
  - A Sep 24 "Google Ads Feedback" survey (*"One of our Google Ads advisors recently connected with you"*) says an advisor made contact. It was left unopened, so it stays unread.
  - **Billing → Promotions on 321-137-8976: "You don't have any entries yet"**, both at Last 7 days and at All time (Sep 20–25). The date range was restored to Last 7 days.
  - → The $500 new-advertiser offer is **not applied**. The apply window (14 days from the first impression on 09-20) closes ~Oct 4.
- **Side finding** (same inbox, Sep 24, Google Business Profile): *"Your ownership request has been sent. Your request to manage the Business Profile for Naples Estate…"*. An ownership request was sent from info@naplesestatejewelry.com, alongside the pending Owner invite already recorded; noted in `TASKS.md` for the owner.
- **Method notes:**
  - Gmail `?authuser=<address>` + the tab title confirm the mailbox.
  - Gmail list rows expose no `innerText` in this Chrome, but `find` returns each row's sender/subject/preview; `span.g3[title]` gives exact message times.
  - The Promotions date menu ignored coordinate clicks on its items; a `find` ref on `menuitemradio "Last 7 days"` worked.

## 2026-09-25 (2) — Image-asset swap DONE: the 3 "Collage" disapprovals replaced by straight 1.91:1 crops (Pending / Under review) and removed from the campaign; images now 13 Eligible + 3 Pending (owner: "yes, swap all three")

Owner, after (1): *"do option 1, show me the crops"*, then, after the review sheet, *"yes, swap all three"*.

**Crops.** Straight full-width bands from the original photos, with nothing composited, JPEG q90 and metadata stripped. The recipe is in `TASKS.md` (image-assets block, 2b):
- **01** Chris: the 1302² portrait, y 20–702, resized to **1200×628**. It shows head to mid-chest with the showroom behind; the crossed arms and the counter cannot fit a wide frame.
- **06** cameo: the 900×1600 photo, y 627–1098, **900×471** native. It shows the whole coral carving; the gem clusters above and below are cut.
- **08** Patek: the 900×1600 photo, y 600–1071, **900×471** native. It shows the full dial, bezel and crown.

Review sheet: a local HTML file, not published. It showed each crop beside the rejected file and the approved square, and was checked in headless Chrome at desktop width and via CDP device emulation at 390 and 320 px (scrollWidth equal to the viewport, no overflow). Files copied into `OneDrive\Pictures\nej-google-ads-images\` as `01-chris-counter-1.91x1-straight.jpg` (158,541 B), `06-cameo-1.91x1-straight.jpg` (116,492 B) and `08-watch-1.91x1-straight.jpg` (85,370 B); SHA-256 matched the reviewed files. The old blurred-sides files stay in that folder; nothing was deleted.

**Upload** (owner's desk Chrome, account 321-137-8976 / info@):
- Path: Assets → Create asset → Image → Add to: Campaign — NEJ Sellers - Search (default) → "+ Images" → Upload tab.
- The three files went in one `file_upload` call each (from the session scratchpad copies, identical bytes). Each read "Selected (1 ratio)", and the counter read "Images for your campaign (3/20)".
- The picker's Save was enabled although its title reads "Choose at least 1 square image" — the campaign already has squares.
- Form Save → no "Confirm it's you", no error → Assets showed "1 - 30 of 30".
- New rows: **Pending · Under review · Sep 25, 2026, 7:40 PM · 1.91:1**, `pimgad` IDs 1394096215149436020, 14392790890285485165 and 3510414088902314400.

**Removal** (destructive-op rule followed):
- View filtered to the Image chip (19 of 19).
- Exactly the three rows `pimgad/9648521947873318614` (cameo), `15446113172337142964` (Patek) and `8569247050034162414` (Chris) were ticked. Each was verified by image ID and "Not eligible · Disapproved (Collage)" status, read from `[role=checkbox][aria-checked]`; no other row was ticked.
- Blue bar "3 selected" → **Remove** → Google's dialog *"Remove 3 assets? Removing these assets will remove their associations…"* → Confirm.
- Result: images "1 - 16 of 16", no "Collage" text, none of the three IDs present. The assets remain in the Asset library; only the campaign link was removed.

**Read-back:** 16 images = **13 Eligible + 3 Pending / Under review**, 8 × 1:1 + 8 × 1.91:1. The view filter was reset to All → "1 - 27 of 27" (11 text/call assets + 16 images, the same total as before). Nothing else was touched: budget $19/day, bidding, keywords, negatives, ads, sitelinks, callouts and the call asset are unchanged. The tab was closed.

**Driving notes:**
- The owner's Chrome window was hidden (`document.visibilityState: hidden`). In that state programmatic scrolling does not render further rows of the virtualized table, but real wheel scrolls (`computer` scroll) do.
- The image-only view shifts the columns: status is cell 5 and last-updated cell 7 (the All view uses 6 and 8).
- Checkbox state is `aria-checked` on an inner `div[role=checkbox]`; there is no `<input>`.
- A `find`-ref click on "Create asset" and then "Image" was silently ignored once; a coordinate click worked.
- A long `javascript_tool` loop hit the 45 s ceiling; run it as an async job on `window` and poll.

Next: the new statuses on Sat 09-26 (`TASKS.md` 2c).

## 2026-09-25 (1) — Google Ads image assets read: 13 Eligible, 3 "Disapproved (Collage)" — exactly the three blurred-sides landscapes (01 Chris, 06 cameo, 08 Patek); every square Eligible (read-only, nothing changed)

Owner: *"yes, do the image asset read"* (the dated 09-25 item in `TASKS.md`). Driven ~7:20 PM ET in the owner's desk Chrome (the only connected browser), account **321-137-8976** / info@ (header read back), campaign "NEJ Sellers - Search", Assets page `/aw/assetreport/associations?ocid=8552080464&authuser=4&campaignId=24265714239`.
- **16 image rows**, collected by unique image URL while scrolling the virtualized table (8 at 1:1 + 8 at 1.91:1, all Campaign level, added by Advertiser, last updated Sep 24 8:38 AM): **13 Eligible · 3 "Not eligible — Disapproved (Collage)" · 0 still Pending.**
- **The three disapproved files are the landscapes whose sides are a blurred, darkened copy of the same photo**, identified by thumbnail: 08 Patek watch (`pimgad/15446113172337142964`), 01 Chris (`pimgad/8569247050034162414`), 06 coral cameo (`pimgad/9648521947873318614`). All eight squares, including the square crops of those same three photos, are Eligible, and so are the five straight-crop landscapes (02 door, 03 flatware, 04 chains, 05 rings, 07 sterling).
- **Google's reason** (status popup → "Read the policy" = `support.google.com/adspolicy/answer/10347108`, *Image assets format requirements*): **Collage — "Images that are collaged or combined together in post production"** is not allowed; decision type "Google Investigation"; Appeal offered. The same page also disallows "Image has too much blank space" and "Poorly cropped images". So blurred-copy padding reads as a collage and solid padding risks "blank space": **a landscape image asset must be a straight crop of one photo.**
- **Performance:** 0 impressions / 0 clicks on all 16 under "Last 7 days". Google Ads' preset ends yesterday, so this covers only 09-24, the upload day. Performance stays a 09-27 report item.
- Context on the same page (not chased): campaign Eligible (Learning), $19.00/day; optimization score 81.2%.
- **Nothing changed in the account:** no appeal, no removal, no upload. Owner decision in `TASKS.md` (image-assets block).

## 2026-09-24 (9) — GBP review count 30 → 28: investigated in Chrome (read-only). No review has left the public list — all 30 still render to a non-manager account; only the counter says 28. Twelve OLDER reviews (notified by Google Jul–Sep) are the ones actually gone. Support message drafted; nothing sent.

Owner (~12:30 PM ET): *"earlier today we had reached 30, and now its back to 28 … investigate and gather info, and then prepare to send a message to google support"* — *"the removals just happened today."*

**Sources read:** Business Profile Manager → Reviews (owner account, 30 rows); Maps place page reviews under the OWNER account (30 rows) and under `info@naplesestatejewelry.com`, which is NOT a manager of the profile (30 rows, header "28 reviews"); the Search-panel reviews dialog under the non-manager account (Newest sort: all 10 newest present; topic chips silver / patient / chain); the 27 Google "left a review" / "you got N new reviews" notification emails in the surettesystems inbox (Jul 18 → today); `next-app/src/lib/testimonials.ts`.

**Finding 1 — the public LIST is intact.** Under the non-manager account Maps paged through all 30: Marlene Finberg (4 h), John P (4 h), Tina L (6 h), Maureen Flynn (1 d), J. W., Lan Kremkau, Denise Holman (3 d), Leah Mueller (5 d), Olsi Arqimandriti, Lyn Dukes, Evie Glick, Amy Aditatar (1 wk), Adrian Sanchez, Scott Schultz, Tom Hardesty, Eliana Serra (3 wk), Danna Simmons (4 wk), Krish Pr, Judith Lam, Max Kolegue, Mine Cervantes, Gerald Nestico, Scott Tallent, Ruthe Lloyd, Ariel Babastro, Ryan Smith, Edna Cavazos, Mayelin Pérez (1 mo), Cristian Reatiga, Yisel Perez (2 mo). Same 30 as the manager. So "30 → 28" today is the COUNTER, not the list: two reviews are being shown but no longer counted (Google shows reviews it is still evaluating, and its count/aggregate index lags — the "silver" topic chip still omits Marlene's 4-hour-old review). Which two are uncounted cannot be read from any surface; the likeliest are among today's three (Marlene, John P, Tina L), the usual target of the new-review spam check. Outcome within ~48 h: either the count returns to 30 or two of them drop off the list.

**Finding 2 — the reviews that ARE gone (older, not today):** Google emailed a notification for each of these, and none of them appears in the manager list or publicly: Nathan Pablik (Aug 11 digest), Linda Cusumano + Vasanth Gunasekaran (Aug 14 digest), Douglas Mitchell (Aug 15), Otis Leknug (Aug 19), Bill Boleyn + Stephen Nguyen (Aug 21 digest), Joseph Roth (Aug 27), Nolan Olivier (Aug 30; also Apr 8 under the old profile name), Lorena & Scott Schultz + Jeremy Adams (Sep 3 digest), Onur (Mar 28, old name). Eight of them are quoted verbatim on the site's `/reviews` page (`testimonials.ts`) — they were real when quoted. Consistent with the history already in the docs: 22 (Aug 28) → 23 (Aug 30) → 18 (Sep 10) → 25 (Sep 21) → 30 → 28 today. ⚠️ The site's rule is "every quote must still be live" — those eight are now candidates for removal from `/reviews` (owner call; `TASKS.md`).

**Driving notes:** Maps review paging stalls at 8–10 rows in some tabs and works in others; the Search dialog (`#lrd=…`) never pages past 10 but its Sort/topic chips give different 10-row slices; `?authuser=N` on Maps/Search switches the account (index per Chrome profile, read the account label); the People-and-access dialog lives in an iframe (coordinate clicks only); two parallel `browser_batch` calls repeatedly knocked the extension offline — run them one at a time. The in-app Browser pane cannot be used as a logged-out control while hidden (viewport 0×0, no lazy loading). Side finding: People and access already shows `info@naplesestatejewelry.com` as a PENDING Owner invite — owner will accept it themselves ("dont worry about adding the info@ email, ill do it myself").

**Support case FILED 09-24 ~1:45 PM ET — `4-6430000041313`.** Owner: *"use chrome to navigate to draft this support email for me, let me click any submit buttons though.. make sure we do it in the correct location."* Path driven in Chrome (profile-owner login, verified in a second tab: Business Profile Manager under info@surettesystems.com lists exactly Naples Estate Jewelry, Verified, store code 04174729584373572986): Business Profile Help → Contact us → business "Naples Estate Jewelry" → issue "Review missing" → Resources → Contact options → Email (the only option) → form `missing_reviews` (rendered in a same-origin `renderframe2` iframe; fields set through its `contentDocument` with native value setters + input/change events; the custom listboxes did follow the underlying `<select>`). Filled: name Chris Surette, email info@surettesystems.com (prefilled), phone (239) 404-8505 mobile, relationship "I own this business", business name/address/Profile ID, suspended No, school No, new reviews publishing Yes, missing "11 - 25", time frame (count history 22 → 23 → 18 → 25 → 30 → 28), Reviewer Name(s) = the 12, Related Case IDs blank, no attachment. Description iterated with the owner: first 1,247 chars, then + the Ads-influx paragraph, then + the review-link explanation for the August wave (owner: Google's own setup recommended sharing the link with past customers from before the profile existed), then found the field caps at **1,000** → rewritten to 855, blank lines removed (853), then the two most valuable cuts restored (23 → 18 by Sep 10; "genuine new customers, not solicitation") → **974 chars**. Owner pressed Submit. Reply goes to info@surettesystems.com. **Auto-reply 8:38 PM ET** (googlebusinessprofile-support@google.com, "[4-6430000041313] Your Business Profile support inquiry"): a canned three-bucket triage (Search-vs-Maps lag / missing after reinstatement / prohibited content) ending "reply to this email" for further help. Owner: *"an auto email was sent regarding the case, check gmail"* → read in the surettesystems inbox; a reply rebutting all three buckets and asking for a human review + reinstatement was typed into the Gmail reply box by Claude; ⛔ not sent — the owner presses Send. **"Verification required" banner (owner noticed it on the Help Center page; "we have been verified for a while already"):** account-level Help Center banner ("Verification required for info@surettesystems.com: Some of your edits may not be visible to customers until you’re verified. Get verified" → generic article answer/7107242). Checked every profile surface under that login: Business Profile Manager 1 business / 100% verified / Verified; "Your profiles" lists only Naples Estate Jewelry, Verified; Search panel "You manage this Business Profile" with no Verify button; Edit profile → Business information shows no verification task (only the "messaging options were updated by Google" note from the pending WhatsApp update). Google's own article says a re-verification need shows as a "Get verified" button on the profile — absent. Conclusion: stale/generic Help Center notice, nothing to do unless a Verify button appears on the profile (`TASKS.md` item 5). Note: the first pass set relationship to "friend or family acting on behalf of the owner" because the regex matched "owner" — caught on read-back and fixed before submit; always read the selected option text back.

## 2026-09-24 (8) — $500 Google Ads credit checked: never claimed or applied; the Business Profile "Claim your credit" card opens the abandoned shell account's Smart-campaign wizard (read-only except one click, backed out; no code, no deploy)

Owner: *"check to see if we ever got credited or are taking advantage of the $500 google ads credit, i still see the link to claim on my profile"* → then *"click claim your credit and see what it opens."* Driven in the owner's Chrome.
- **Google Ads 321-137-8976 (info@):** Billing → Promotions table empty (no promotional code ever applied). Billing summary all time: net cost $75.15, payments $60.00 (Sep 23 $50 threshold charge + earlier), balance $15.15, next automatic payment Oct 1 or at $100, Mastercard •••• 2450. No credit line anywhere. Overview and Campaigns pages carry no offer banner.
- **Business Profile (Google Search "Your business on Google" panel, authuser=0):** card *"Claim your credit — Reach more customers with your $500 Ads credit. New advertiser offer only"* + *"Google Ads can help your business grow — Get $500 in Google Ads credit when you spend $500. Offer for new advertisers only."* The card is a button (no readable href).
- **Clicked it on the owner's word:** a new tab opened at `ads.google.com/aw/campaigns/new/express?…mode=signup&sf=AWX_GMB&utm_source=gmb` titled **"Smart campaign - 238-352-7909"** — the OLD shell account (info@surettesystems.com login), step 1 "Where should people go after clicking your ad?" with "Your Business Profile (optimized for your ads)" preselected and the website prefilled. No promo code shown, no terms shown. Closed at step 1 — nothing was saved in either account. Conclusion: the profile card is wired to the Google account that owns the GBP, not to the real Ads account, and would fund a Smart campaign in the wrong account.
- **Offer mechanics** (standard new-advertiser terms): code applied within 14 days of the first ad impression (live 09-20 → by ~Oct 4); spend $500 within 60 days of applying; $500 credit posts within ~35 days. $19/day reaches $500 ~Oct 16 with no budget change.
- **Inbox check (owner: "i have gmail open and logged in, check for the email"; info@naplesestatejewelry.com, read-only):** no Google Ads welcome/onboarding mail from `ads-noreply@google.com`. The credit mails are three Google Workspace marketing sends (googleworkspace-noreply, Sep 2 / ~Sep 10 / Sep 17 "Don't forget: Get up to $4500 in Google Ads credit"), sent to the `.co` alias, with NO promo code — three "Claim your offer" buttons (tiers $500→$500, $1,500→$2,000, $3,000→$4,500) whose tracking links resolve (curl HEAD, not followed in Chrome) to `ads.google.com/signup?sourceid=awo&subid=US-en-xs-edm-aw-q326_GFW_s1_cyo_low_s500g500…` = the new-account signup flow. The offer's terms page (opened in Chrome, public) says the offer is applied *automatically to your first Google Ads account during sign up* and only if the payment method is added *during the initial signup process*; cost tracking toward the $500 starts after the offer is applied; credit posts within ~35 days, expires 60 days after posting; one offer per advertiser; US billing address. **Conclusion: there is no code to enter; the 09-20 account was created outside any offer link, so neither the email buttons nor the profile card can attach the credit to 321-137-8976. Only a Google Ads support request (from inside the real account, while it is still "new") could add it.** Gmail note: a fresh MCP tab maps `/mail/u/4/` to a different account than the earlier tab did — use `?authuser=info@naplesestatejewelry.com` and read the title to confirm the mailbox before reading anything.
- **Left with the owner (`TASKS.md` top):** ask Google Ads support to attach the $500 new-advertiser offer (by ~Oct 4), or leave it. ⛔ Never the email buttons or the profile card.

## 2026-09-24 (7) — Ads/card session closed after the owner's push (docs only; parallel session's (6) holds the deploy record)

Owner, to this session: *"pushed and deployed, update docs and end session."* The deploy is the one recorded in (6) by the parallel session — Netlify Production `main@9d29dae` "sweep rule", Published **9:36 AM ET** — and it carries the Etsy/eBay manual-hold rule ((1) + (2)) together with this session's `/card` + `/kittcard` email line ((3)). That session also switched the Etsy auto-delist toggle back ON and verified the first armed sweep (10:00 AM, 0 repaired), so nothing from the Etsy block is owed. Not production-checked by this session — not asked (standing rule). `TASKS.md`: `/card` push marked done, owner's phone look still open. Google Ads image assets ((5)) needed no deploy. Session total here: ads audit reconciliation + A/C/D applied, `/card` email line, image assets selected and uploaded; gate for the code batch tsc 0 · lint 0 · 1549/1549 · build 0. ⚠️ Two sessions wrote this file at once this morning; entry numbers were reconciled afterwards ((6) = deploy/toggle/GSC, (7) = this close). Staging re-synced after these doc edits.

## 2026-09-24 (5) — Google Ads image assets UPLOADED: 16 files (8 images × square + landscape) as manual image assets at the campaign level; all "Pending / Under review" (owner: "looks good, continue")

Owner reviewed the final eight (sheet built from the exact saved files) and said go. Driven in the owner's Chrome, account 321-137-8976, campaign "NEJ Sellers - Search":
- Assets page (`/aw/assetreport/associations?campaignId=…`) → "+" Create asset → **Image** → form "Add image", **Add to: Campaign — NEJ Sellers - Search** (default, unchanged) → "+ Images" → picker → **Upload** tab. The picker's `<input type=file>` is single-file, so the 16 files went in one at a time through the Chrome extension's `file_upload` (paths under the session scratchpad `adimg/final/`); each registered as "Selected (1 ratio)" — Google recognised the squares as 1:1 and the 1200×628 / 976×510 / 900×471 files as 1.91:1 with no crop prompt. Counter read "Images for your campaign (16/20)"; picker Save → form showed 5 thumbnails "+11"; form **Save** → no "Confirm it's you", no error → back on Assets with **"1 - 27 of 27"** (11 existing sitelinks/callouts/call + 16). Image rows read back: **Image · NEJ Sellers - Search · Campaign · Pending · Under review · Advertiser · Sep 24, 2026, 8:38 AM**. The "Add images to your ads" recommendation card and the "Dynamic Image Assets" card were NOT used (manual assets only; the card stays declined).
- What Google will do: policy review of each image (usually within a business day), then serve them on top-of-page mobile placements alongside the RSAs. No learning reset, no ad edit.
- Nothing else changed: budget $19/day, Max Clicks $6, 3 locations, 77 keywords, 90 negatives, 5 ads, 6 sitelinks, 4 callouts, call asset.

**Follow-ups (`TASKS.md`):** read the 16 statuses on 09-25 (expect Eligible; a disapproval is fixed by swapping the file, never by editing an ad); the 09-27 report adds Assets → Image performance (impressions, clicks, Google's Best/Good/Low rating once it has data); the owner re-shoots 02 storefront when the new sign is up → swap that one asset. Source files kept at `C:\Users\rcman\OneDrive\Pictures\nej-google-ads-images\`.

**Driving notes:** `/aw/assets` 404s — the assets page is `/aw/assetreport/associations`; the Create-asset "+" sits under the recommendation banner (y shifts; re-read before clicking); the Image form URL is `/aw/adextensions/new?…placeholderType=48&assetFieldType=59`; the picker dialog is a right-hand panel whose tab/button coordinates read straight off a full-size screenshot (the CSS-scaled JS coordinates were wrong for it); `file_upload` by `find` ref works inside `browser_batch` and can be repeated on the same input to add files; screenshots still time out intermittently — read the DOM.

## 2026-09-24 (4) — Google Ads image assets: recommendation + owner-approved set of six prepared (files only; NOTHING uploaded — owner: "dont upload yet")

Owner saw Google's "add images to improve CTR" card and asked whether to. **Recommendation: yes** — image assets show only on top-of-page mobile placements, which is where 26 of 29 clicks came from; no extra cost; does not restart learning — with two conditions: **manual image assets only** (the card sits beside "Dynamic Image Assets", declined like every auto option) and **the owner's own photos, no text or logos**. Owner: *"pick from the site and show me the set… /pictures or /downloads should have some images."*

**Sourcing:** contact sheets of the site's `public/assets/images/pages`, OneDrive Pictures, Downloads and the live Supabase product photos (public bucket, anon key, read-only). Rejected: the site's stock/placeholder shots (gold in hand, bullion, PAMP bar, scrap, solitaire, jeweler bench, evaluation desk, dental), anything with text (OG banner, business cards), screenshots, ChatGPT renders, unrelated downloads; Judith Lam's flatware review photo (hers). Owner then added 8 phone photos to OneDrive Pictures (chains trays, rings tray, hand of rings, cameo, enamel brooch, watch) and pasted the Waterford flatware chest photo (976×953) into chat.

**Iterations (owner-driven):** shop bracelets → tray of chains + tray of rings; silver hoard → flatware; sterling gallery tray dropped ("weakest; hollowware is the antiques site's, reads 'we sell'") → coral cameo; tray of rings → hand of rings; crops on 3/5/6 moved lower, then 5/6 split to the midpoint; Chris landscape: whole photo with **blurred, darkened sides** instead of a tight crop (solid off-white sides rejected as Google's "excessive empty space"); cameo landscape same treatment from a 3:4 window around the brooch; squares stay straight crops.

**Final six** (12 files, `C:\Users\rcman\OneDrive\Pictures\nej-google-ads-images\`): 01 Chris, arms crossed at the counter — the owner swapped the smiling/testing shot for the Yelp portrait (1302² source; 1200² straight / 1200×628 whole photo with blurred sides) · 02 showroom door (1200² / 1200×628) · 03 Waterford flatware (800² lower window above the warranty card / 976×510) · 04 tray of gold chains (1200² / 1200×628) · 05 hand of gold rings (900² / 900×471) · 06 coral cameo (900² / 1200×628 padded from a 3:4 window). Three are below Google's 1200 px recommendation but above its minimums (600×314 / 300²).

**Added later the same morning (owner's photos, 08:18 + 08:20):** 07 assorted sterling serving pieces on the counter (1600×1400 → 1200² / 1200×628) — the owner had asked for a collage of the site's silver images; declined because Google's image guidelines list collages with overlaid text and logo-only images, and one real photo of many pieces does the same job; 08 Patek Philippe watch in hand (900×1600 → 900² / 1200×628 padded from a 3:4 window) — watch searches exist in the search terms with zero clicks, and the set had no watch. Owner also asked whether images can be changed later (yes: per-asset add/remove, no ad edit, no learning reset; history stays in the Assets report) because the storefront photo will be re-shot once the new sign is up. Set is now **8 images / 16 files**, still NOT uploaded.

**Method notes:** PIL crops with a vertical focus fraction per shape; padding = `ImageOps.contain` foreground over an `ImageOps.fit` copy blurred (Gaussian 40) and darkened to 72%; every version checked visually before it was shown. Proposal sheets went to the owner as rendered HTML with the exact crop files embedded. Upload is the next step, on the owner's word only (`TASKS.md`).

## 2026-09-24 (3) — `/card` + `/kittcard`: readable email line under the phone hours (mockup Option B); storefront thumbnail 16:9 → 2:1 so the page did not get taller — BUILT + gate green + dev-measured, STAGED with the Etsy/eBay batch (no SQL, no env vars)

Owner: *"mockup an adjustment to the /card page and /kittcard page… change the long 'text chris' button into a half length button so we can fit a matching 'email' button next to it.. also mockup a version where the 'text chris' button is kept how it is, and the e-mail address is displayed somewhere on the card.. keep the page as vertically compact as much as we can"* → mockup (current / Option A half pills / Option B readable line, three phones at 375px, label widths measured with the vendored `HankenGrotesk-SemiBold.ttf` +3%: "Text Chris" 82px, "Text Kitt" 72px, "Email" 42px vs a 90px half-pill budget; "Mensaje de Texto" 140px would NOT fit a half) → owner: *"do option b, and crop or shorten the store photo at the bottom a bit so that the 22pt line does not add height to the entire page."*

**Built (one component, both cards):**
- `lib/card-holders.ts`: `email` joins the per-holder values (`info@naplesestatejewelry.com` for both cards until Kitt has his own inbox).
- `components/card/CardLanding.tsx`: a tappable `mailto:` line directly under the "Calls answered…" line — same 0.78rem muted size, gold `mail` glyph, the address underlined in a 45% gold — with a prefilled subject *"Your card — Naples Estate Jewelry"* / *"Su tarjeta — Naples Estate Jewelry"* (same reason the text is prefilled: the site has no scan analytics). Header comment updated.
- `components/StorefrontPhoto.tsx`: new `2:1` aspect; the card thumbnail is `aspect="2:1" className="mt-2"` (was `16:9`, `mt-3`). The crop keeps the bottom of the frame (existing `objectPosition 50% 65%`), so the door and the curb number stay visible.
- Tests: `card-page.test.ts` + 1 case (email comes from the holder, never typed into the page; subject strings; photo `2:1` + `mt-2`; Kitt's email = Chris's); `storefront-photo.test.ts` card surface → `2:1`.

**Measured on dev at 375px (`/card`, `/es/card`, `/kittcard`):** inner width 327px; email line 18.7px + 4px margin = **+22.7px**; photo 183.9 → 163.5px (−20.4) and margin 12 → 8 (−4) = **−24.4px**; net **−1.7px**. Page height 1016px on all three URLs; the Spanish subject decodes correctly; the door is in the crop (screenshot). At the 448px max width the photo gives up 29px, so wider phones end 6px shorter.

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 errors (3 known `<img>` warnings) · `npx vitest run` **1549 / 1549 (154 files)** · `npm run build` exit 0, no `.next/cache/turbopack/`. ⚠️ Another agent's Etsy/eBay manual-hold batch ((1) + (2) above) was already staged this morning; this change rides in the same push. Not production-checked (not deployed yet).

## 2026-09-24 (1) — Etsy: 33 listings with melt value > $300 DEACTIVATED from the admin; 🔴 the reconcile sweep would have re-activated every one → manual-hold rule BUILT + verified, STAGED; auto-delist toggle PAUSED until deployed

Owner: *"Etsy is too risky for selling high dollar items"* — first "listings over $300", then corrected to **"any listings with a melt value over $300"**, then *"go to my site and do it from there"* (not Etsy's Shop Manager). Everything below was driven in the owner's Chrome against the production admin; **no SQL, no Etsy-side edits**.

**Dry run first (destructive-op rule).** Admin product table with the Available filter cleared (133 / 133 rows; 68 ACTIVE Etsy chips = the 68 `sync_state: active` rows in `/api/admin/etsy/listings`; none on sold products). MELT column read per row → **33 active listings > $300 melt**, listed for the owner with inventory #, melt and site price, plus the two on the line (#29 $301, #43 $304 — spot-dependent, included) and the four left live just under (#71 $284, #135 $276, #94 $233, #106 $231). Owner: *"Confirm"*.

**Applied.** Product slugs taken from each table row's React key (the table exposes no product id in the DOM), each cross-checked against the listing map (33/33 present, all `active`), then `POST /api/admin/etsy/delist` per product — the same call the drawer's "Deactivate on Etsy" button makes (`EtsyProductPanel.tsx:255`) — in four chunks under the 45 s JS ceiling. **33 / 33 → `delisted` / `inactive`, 0 failures.** Verified three ways: listing map 68 → **35 active**; Etsy's own page for #83 (listing 4539108880) reads "This item is unavailable" while an untouched control (#64, 4534659443) still renders with its title; admin table after reload 35 ACTIVE / 33 DELISTED (#83 DELISTED, #64 ACTIVE). Inventory: 2, 3, 4, 7, 10, 13, 17, 22, 23, 26, 28, 29, 31, 33, 34, 36, 40, 41, 42, 43, 45, 54, 59, 60, 82, 83, 84, 117, 118, 134, 136, 137, 138. Etsy `curl` is 403 (bot wall) — the Etsy-side check has to go through Chrome.

🔴 **Then the trap.** `detectEtsyStatusDrift` (`lib/etsy/sync.ts`) classifies *product available + listing delisted* as `'restore'`, and both the 30-minute reconcile sweep and the status-change hook act on it via `runReactivate` — the sweep would have put all 33 straight back on Etsy at ~6:56 ET. The same latent bug applied to any single "Deactivate on Etsy" click on an available product since the sweep shipped 2026-08-21. **Stopgap, applied at ~6:52 ET with the listing map still at 35:** Admin → Settings → Etsy Sync → *Auto-delist when sold/archived on the site* switched **OFF** (the only gate that stops the sweep; `policy.autoDelistOnSold: false` read back from `/api/admin/etsy/status`, checkbox read back unchecked). Cost while paused: a website sale of one of the 35 still-listed items (all ≤ $300 melt) is not auto-delisted from Etsy — the auto-mark-sold order sweep (the other 30-minute check) is a separate toggle and stays ON. Read back after the 6:56 slot: still 35 active.

**Proper fix (code, verified, STAGED — needs the owner's push, then the toggle back ON):**
- `runDelist(productId, source: 'manual' | 'auto' = 'manual')` now writes the source into the delist log row's message (`ETSY_DELIST_MESSAGE`); the admin route keeps the default (`manual`), `applyEtsyProductStatus` passes `auto`.
- `detectEtsyStatusDrift(row, product, manualHold = false)`: with the hold set, the `restore` branch returns `null`. The `delist` branch is untouched — a sold product's listing always comes down.
- `isEtsyManualHold(latestDelistMessage)` (pure, exported): the hold is released **only** by a message starting `auto:`. No delist row at all (deactivated on Etsy's side, or delisted before this rule) and every `manual:` row hold the listing off Etsy — so today's 33 rows, whose message is null, stay held.
- `getLatestDelistMessages(service, productIds)` (`lib/etsy/store.ts`): newest successful `delist` message per product in one query. The sweep reads it only for restore candidates (delisted rows on available products); the hook and the repair's after-check read it per product.
- Tests: `marketplace-status-reconcile.test.ts` + 2 cases (hold suppresses restore but never a delist; the message rule incl. null / undefined / empty / pre-rule rows).

**Verification:** `npx tsc --noEmit` 0 · `npx vitest run` **1546 / 1546 (154 files)** · `npm run lint` 0 errors (3 pre-existing `<img>` warnings) · `npm run build` 0 · no `.next/cache/turbopack/` (fetch-cache + images only). Staging sync recorded in `TASKS.md`.

⚠️ **What this leaves the owner:** push the staged batch (Netlify deploy), then switch *Auto-delist when sold/archived* back **ON** in Admin → Settings. Until both happen the 33 stay off Etsy only because the sweep is paused. ⛔ Do not re-enable the toggle before the deploy — the old code would restore all 33 within 30 minutes.

## 2026-09-24 (6) — DEPLOYED (`main@9d29dae` "sweep rule", Netlify Published 9:36 AM ET); Etsy auto-delist toggle back ON; first armed sweep VERIFIED; GSC read-only pass — nothing owed, both Shopping validations PASSED

Owner: *"pushed and deployed, turn the etsy toggle back on, and if any GSC updates need to be done, do them.. be sure not to change anything that could affect rankings."* (Numbered (6) because a parallel session took (3)–(5) for the `/card` email line and the Google Ads image assets while this was being written; this entry sits below (1)–(2) that it closes.)

- ✅ **First armed sweep — 10:00:04 AM ET:** `reconcile_status` ok, *"131 scanned, 0 drifted, 0 repaired, 0 reconciled, 0 failed, 0 deferred"*; listing map at 10:02 **35 active / 96 delisted**, toggle `true`. The 33 manual deactivations survived the first live run of the deployed rule.

- **Deploy confirmed before touching anything:** Netlify Deploys → Production `main@9d29dae` **Published**, message "sweep rule", *Today at 9:36 AM*, deployed in 1m 10s (previous production was `585ab40` from Sep 21). Listing map still 35 active / 96 delisted at 9:44 AM; every reconcile slot while paused logged "skipped because auto-delist on sold is disabled" (8:00, 8:30, 9:00, 9:30 ET rows read in Admin → Settings → Recent Etsy activity).
- **Toggle:** Admin → Settings → Etsy Sync → *Auto-delist when sold/archived on the site* switched **ON** at ~9:45 AM ET (coordinate click; the ref click does nothing on this checkbox — same as this morning). Read back from `/api/admin/etsy/status`: `autoDelistOnSold: true`, `autoActivate` / `autoMarkSold` / `pricePushEnabled` unchanged `true`. First armed sweep = the 10:00 AM ET slot — result recorded in `TASKS.md`.
- ℹ️ The 7:15 AM daily price push ran on the reduced set: **14 pushed, 21 unchanged, 0 blocked** = the 35 live listings; the delisted 33 are outside the push (as documented).

**GSC pass (URL-prefix `.com` property, read-only; ⛔ nothing changed — no validations started, no indexing requests, no removals, no sitemap resubmits):**
- **Pages:** Indexed **270** (241 on 09-07 → 270), Not indexed 232 — reasons unchanged in kind: Page with redirect 53 *Failed* (the by-design 308s; ⛔ never re-validate), Alternate canonical 147 (`/contact?item=` — no action), noindex 14 (legal pages), **Not found (404) 10**, Crawled-not-indexed 6, Blocked by robots.txt 2 (validation still *Started* since 9/6 — leave it), Discovered-not-indexed 0.
  - 404 drilldown (`item_key=CAMYDSAC`): product pages **#86, #89, #90** (William Henry / Scott Kay men's silver — deleted products; live `curl` 404 ✓ correct), `/es/shop/…-90`, `/en/shop/…-48` (live **308** → the real slug ✓, a stale crawl), `/assets/images/pages/gold-marks` (the `GOLD_MARKS_DIR` directory string Googlebot lifted from the bundle — a directory, 404 correct), a `woff2`, and the known `/oz`, `/$`, `/&`. **None is a defect; no redirect added** — a 301 for deleted products would be the only candidate and it is neither needed nor risk-free for rankings.
  - Crawled-not-indexed drilldown (`CAMYFyAC`): `/_next/image?…`, favicon ×2, woff2 ×2, `/shipping` (noindex by design). Noise.
- **Sitemaps:** `/sitemap.xml` Success, last read **Sep 24, 2026** (today), 202 discovered.
- **Shopping → Product snippets:** Invalid **0**, Valid 14; the 09-16 issue *"Either price or priceSpecification.price…"* → **Validation Passed** (0 items). **Merchant listings:** Invalid **0**, Valid 14; *"Missing field price"* → **Passed**. The sold-page schema-price fix (2026-09-16) is confirmed closed — the ~09-30 read-back in `TASKS.md` is done early. Remaining rows are "Improve item appearance" *warnings* only (aggregateRating / review / hasMerchantReturnPolicy / shippingDetails / brand type / validFrom) — optional schema additions, ⛔ not touched (new schema = a rankings-adjacent change the owner did not ask for).
- **Enhancements → Breadcrumbs:** Invalid 0, **Valid 36**, "No issues detected in the last 90 days" (last update 9/22). The mid-Sept read-back is done: the BreadcrumbList schema is being picked up; 36 of the 55 tagged pages recognised so far.
- **Manual actions / Security issues:** No issues detected.
- **Messages (17 unread):** the bell opens nothing readable through the accessibility tree or `innerText` today (the `messages` deep URL 404s); skipped — every report above shows the current state directly.

**Net:** no GSC update was needed; nothing that could affect rankings was changed. Three dated look-backs in `TASKS.md` (validations ~09-20, Shopping ~09-30, Breadcrumbs mid-Sept) are settled by this read.

## 2026-09-24 (2) — Same manual-hold rule on eBay (owner ruling: "if I manually delist something on eBay or on the site from eBay, I don't want it automatically relisted during one of those sweeps"); STAGED with (1)

Owner asked whether the sweeps *"leave alone anything not currently listed on Etsy or eBay, including things I delist manually"*. Honest read of the eBay twin before answering: **Withdraw / End** (drawer button or done on eBay itself → `ended`) was already never auto-restored; **Hide (quantity 0)** from the drawer, or quantity zeroed on eBay itself (the status check maps `OUT_OF_STOCK` → `hidden_oos`), **was** restored by the sweep and the hook whenever the product was available with quantity > 0 — the same hole as Etsy, one state narrower.

**Fix (`lib/ebay/sync.ts`, `lib/ebay/store.ts`), mirror of (1):** `hideListingQuantityZero(…, source: 'manual' | 'auto' = 'manual')` writes `EBAY_HIDE_MESSAGE[source]` into the `hide_oos` log row; the drawer's Hide keeps the default, `applyEbayProductStatus` (sold-handling = quantity_zero) passes `auto`. `detectEbayStatusDrift(listing, product, manualHold = false)` returns `null` instead of `restore` under a hold; the `delist` branches (sold / archived / draft) are untouched. `isEbayManualHold(latestHideMessage)` releases the hold only for an `auto:` message — no row (zeroed on eBay's side, or before this rule) and every `manual:` row hold. `getLatestHideMessages` (store) feeds the sweep in one query for restore candidates only (hidden rows on available, in-stock products); the hook's restore branch and the repair after-check read per product. Write-blocked quarantine unchanged. Tests +2 (hold suppresses restore, never a delist; the message rule).

**Verification:** `npx tsc --noEmit` 0 · `npx vitest run` **1548 / 1548 (154 files)** · `npm run lint` 0 errors (3 pre-existing `<img>` warnings) · `npm run build` — see the TASKS staging line for the result. No eBay setting was touched (its sweep has no owner toggle; it only gates on "connected"), and no eBay listing was changed today — this entry is code only.

**What "leave alone" now means, both marketplaces, once deployed:** never synced (no listing row) → ignored; ended/withdrawn → ignored; deactivated (Etsy) / hidden (eBay) by hand, from the site or on the marketplace → held; only a delist/hide that automation performed because the product sold or went out of stock is undone when the product is available again. Sold and archived products always come down.

## 2026-09-23 (13) — Proposal A, C and D-columns APPLIED in Google Ads on the owner's approval; B dropped and the manual log dropped on the owner's rulings (no code, no deploy)

Owner: *"approve A, B, C and D, go ahead and apply them"* → then, before anything was saved: *"adjust.. skip b. i want to show up next to gold center searches.. and also, for D: i dont want to manually keep a manual daily seller contact log … i dont have time for that."* Two new standing rulings recorded in `DECISIONS.md` (owner rulings section) and Claude memory `no-manual-logs-show-beside-competitors`: ⛔ never negative a competitor's name; ⛔ never propose a hand-kept log.

**Applied, each read back (account 321-137-8976, campaign "NEJ Sellers - Search"; campaign still Enabled / Eligible (Learning), $19.00/day untouched):**
- **A.** Campaign negatives: ADDED phrase `"gramo de oro"` `"el gramo"` `"como esta el oro"` `"cómo está el oro"` `"cuanto esta el oro"` `"cuánto está el oro"` (82 → 88, all six read back as Campaign / Phrase match); REMOVED broad `gramo` and `kilates` (bulk Edit → Remove with exactly those two rows ticked; toast "2 negative keywords were removed"; 88 → 86).
- **C.** Ad-group negatives: Coins and Bullion + `"silver to sell"` `"take silver"` (86 → 88); Silver and Flatware + `"silver coins"` `"silver bars"` (88 → **90**). All four read back as Ad group / Phrase match under the right group.
- **D (columns only).** Campaigns table → Columns → Modify columns → Call details: **Phone calls, Phone impr., PTR** added and applied (headers verified). First read, all time: **Phone impr. 14 · Phone calls 0 · PTR 0.00%** — the call button has shown 14 times and produced no call yet. This is a per-user display setting, not tracking.
- **Not applied:** B (`empeño`, `"gold center"`) — dropped entirely; the owner's log — dropped. Campaign total at the time of the read: 354 impr / 30 clicks / 8.47% / $65.29 (Wed still filling); Top 99 / 26 clicks, Other 255 / 4.

**Final negative set: 90** = 84 campaign (incl. the six new Spanish phrase rows; `precio` `precios` `cotización` stay broad) + 6 ad-group (Coins: `"sell silver near me"` `"selling silver"` `"silver buyers"` `"where to sell silver"` `"silver to sell"` `"take silver"`; Silver: `"silver coins"` `"silver bars"`). ⚠️ Wait — Coins has 6 and Silver 2 = 8 ad-group rows; campaign rows = 82. (Arithmetic: 82 before tonight = 78 campaign + 4 Coins; +6 −2 campaign = 82 campaign; +2 Coins +2 Silver = 8 ad-group; total 90.)

**Driving notes (this session):** ⛔ never take `scale:`-reduced screenshots on Google Ads in Chrome — each one shrank the CSS viewport (2560 → 1568 → 784 px) and every coordinate drifted; full-size screenshots are safe. Recompute `1568 / innerWidth` before every coordinate click anyway. Checkbox and menu clicks must hit the control itself (a label click does nothing); menu items and the "+" FAB often need a second click after a save; the bulk bar's "Edit ▾" opens only from a real click on a freshly rendered page — its items live at fixed offsets (Remove ≈ 25 px below). The add-negatives drawer: "+" → "Add to" dropdown → Ad group → "Select an ad group ✎" → picker → group; the textarea accepts the native value setter + `input` event; Save works at once, no "Confirm it's you". `aria-checked` reads can lag a second behind the visual state — re-read before acting.

## 2026-09-23 (12) — Independent Google Ads audit reconciled against the live account (read-only in Chrome, ~9:50 PM ET); proposal A–D published, NOTHING applied (no code, no deploy)

Owner pasted an independent audit of "NEJ Sellers - Search" (Mon 72/9/12.5% · Tue 97/11/11.3% · Wed 174/7/4.0% partial; five recommendations) and asked for a reconciliation + a focused plan, **no Google Ads changes without approval**. Read live: keywords (77, match types), negatives (82, match types + level), search terms Sep 20–23 ("All time" preset; 94 visible terms, 15 visible clicks, 14 hidden), ad groups × Day, ad groups × Top-vs-Other, targeted locations, matched locations narrowed to Counties. Auction insights has no data yet. Proposal page: `https://claude.ai/artifact/HnMfKo2BUqjW738nfgzFci`.

**Refreshed numbers (Wed still partial):** Sun 4/2/$3.68 (live from ~7 PM) · Mon 72/9/$15.16 · Tue 97/11/$25.65 · Wed **176/7/$18.12** · all time **349 impr / 29 clicks / 8.31% / $62.61 / $2.16 CPC**. Per group (impr/clicks Mon·Tue·Wed): Silver 11/3 · 13/5 · 11/1 (35/9) · Coins 22/2 · 28/4 · 53/2 (103/8) · Estate 15/0 · 22/2 · 46/3 (84/7, +Sun 1/2) · Gold 22/4 · 34/0 · 32/1 (91/5) · Spanish 2/0 · 0 · 34/0 (36/0). Every ad-group figure in the audit matched the account.

**Three findings the audit could not see:**
1. **Top vs Other (all time): Top 99 impr → 26 clicks (26%); Other 249 impr → 3 clicks (1.2%).** Silver top 14/9, other 21/0 · Coins top 28/8, other 74/0 · Gold top 24/5, other 67/0 · Estate top 20/4, other 64/3 · Spanish top 13/0, other 23/0. Blended CTR is mostly a placement-mix number; bottom-of-page impressions cost nothing and never click. Wednesday's Top impressions rose (audit: 22 → 29 → 46) while Top CTR fell (41% → 31% → 13%) — the new keywords reached the top of the page and still did not click → relevance, not position; confirms (9).
2. **"Lee County 65 impressions" in the audit includes Bonita Springs and Estero** (both inside Lee County, both targeted on purpose). Matched by county all time: Collier 233/24 · **Palm Beach 21/4 (19% CTR, $7.94)** · Lee 95/1 = Bonita 32/0 + Estero 28/1 + ~35/0 from the hours Lee County itself was targeted. Bonita Springs (32/0) is the weak location — note for 10-04, not now.
3. **Palm Beach is not a leak.** Targeted Collier row 254/28 vs matched-county Collier 233/24 — the 21/4 difference IS the Palm Beach row: presence = "in or regularly in", so these are Collier regulars physically in Palm Beach County when they searched (seasonal residents / commuters). Best-CTR slice in the account; ⛔ do not exclude.

**Recommendation verdicts:** (1) Spanish negatives — MODIFY: `kilates` `gramo` `precio` `precios` `cotización` are all BROAD negatives (confirmed), so "vender oro 14 kilates" would be blocked; in 4 days every kilates/gramo search was a price check (5 impr) and Spanish sellers were 10 impr / 0 clicks, so nothing provably lost, but the risk is real → proposal A. (2) Silver/Coins — DISAGREE on exact-match additions (all four audit queries already match Silver phrase keywords and all four clicked: "sell sterling silver" / "sell silver flatware" / "sell silverware" / exact "silver buyers near me"; Max Clicks ignores per-keyword bids), AGREE on routing (the 4 Coins-only phrase negatives do not appear inside "sell silver coins" / "sell silver dollars" / [sell silver bars]; two leaks remain each way → proposal C). (3) Geography — AGREE (see findings 2–3). (4) No budget/bid/strategy change, no simultaneous changes — AGREE ($19 never a constraint; a raise buys top-of-page for the searches that reached the top Wed and didn't click). (5) Measurement — AGREE with method: call columns from the call asset's forwarding number (display setting, not tracking), Admin Inquiries/Messages, and a one-line daily owner log (arrival · category · "said Google/ad" · real seller); no site tag, per the standing decision.

**Proposal (awaiting owner yes, nothing applied):** **A** remove broad `kilates` `gramo`; add phrase `"gramo de oro"` `"el gramo"` `"como esta el oro"` `"cómo está el oro"` `"cuanto esta el oro"` `"cuánto está el oro"` (82 → 86). **B** campaign negatives broad `empeño` (pawn; "joyeria de empeño near me" 2/0) + phrase `"gold center"` (competitor; 7 impr / 0 clicks — owner said "no hurry" 09-21; B2 optional). **C** Coins ad group + `"silver to sell"` `"take silver"`; Silver ad group + `"silver coins"` `"silver bars"` (routes "where to sell silver coins" 3/0 and "who buys silver bars" 1/0 to the Coins ad). **D** add Calls columns to the campaign table; owner starts the daily seller-contact log. **Not proposed:** budget, cap, strategy, schedule, Lee, Palm Beach exclusion, Bonita, exact-match duplicates, keyword expansion, ad rewrites, diamond/watch decisions ("sell diamond ring naples" etc. 9 impr / 0 clicks — later report), any site code.

**Window + criteria:** two complete days (Thu 09-24 + Fri 09-25) under stable settings, read Sat morning; 09-27 report stands. Judge on seller contacts by day/category beside clicks by day/ad group; Top-placement CTR ≥ 20% (26% all time, 13% Wed); ≥ 9 of 10 clicked terms seller-intent; 8–12 clicks/day at $1.70–2.50, spend ≤ $19; impressions falling to ~90–110/day is expected. 10-04 watch list: Spanish still 0 clicks → reconsider the group; Bonita still 0 → reconsider the location; appraisal keywords' first CTR; Estate ad strength.

**Other search-term facts recorded for later:** `naples jewelry buyers` 15/0 + `jewelry buyer` 6/0 (keep, owner ruling); consignment 3 impr (wanted); Spanish price checks 19 impr (now blocked); "where can i buy gold coins near me" 1 (blocked by tonight's `"where can i buy"`); "who grades coins near me" 1 (`grading` negative doesn't cover `grades` — not worth a row yet); Coins "dealer/shop/store near me" cluster ≈ 30 impr / 2 clicks (mixed intent, kept). Search-terms "Last 30 days" preset ends yesterday — use "All time" or a custom range to include today.

**Driving notes:** Google Ads tables are DOM (`[role="row"]` inside `ess-particle-table`) but virtualized — scroll + grab into a `window` Map, return in ≤1 KB chunks (the JS tool truncates). Date presets: click the range button, then "All time" by coordinate — it applies at once (no Apply button). The Chrome page zoom flipped between 100% and 163% mid-session: always recompute the click scale as `1568 / innerWidth`. `/aw/insights/whenandwhere` and `/aw/auctioninsights` 404 — use the left-nav links (`/aw/devices` → tabs Devices / When ads showed / Where ads showed (= placements, not geo) / Matched locations; `/aw/insights/auctioninsights`). Matched locations drill down via click on the row → "Narrow by" → Counties. Screenshots time out (30 s) intermittently while JS still works — read the DOM instead.

No Google Ads setting, site file, or Yelp setting was changed. Docs updated: TASKS (proposal block), CURRENT_STATUS (Start Here line), DECISIONS (placement + geography reading rules), this entry; Claude memory `google-ads-lean-2026-09` updated.

## 2026-09-23 (11) — Codex project orientation and folder-rename review (documentation only)

Reviewed the project rules, overview, full current-status history, current task
handoff, relevant decisions, architecture/integrity map and 17 feature runbooks.
The ten core memory documents are present. The September 21 entry already
records the 69-file Claude memory migration; no external memory store or staging
folder was accessed or changed during this review.

- The NEJ launch configurations use relative `next-app` paths. No old-folder
  dependency was found in the active launch/package/Next/TypeScript configuration
  or agent entrypoints. Intentional `.co` domain redirects remain necessary.
- Inspected only path fields from `.next/required-server-files.json`: `appDir`,
  `config.outputFileTracingRoot` and `config.turbopack.root` still reference the
  old `.co` directory. This is ignored build output; regeneration and path
  verification belong to the next required build. No runtime failure was tested
  or established here.
- Read the discarded worktree's pointer and checked its target with `Test-Path`:
  target absent. The worktree remains ignored and untouched; its existing
  optional cleanup task remains open.
- Corrected `PROJECT_OVERVIEW.md`'s stale pending-NEJ-deployment statement using
  the September 21 deployment verification and September 23 handoff. Added the
  remaining documentation discrepancies and build-path check to `TASKS.md`,
  clarified review/staging scope in `CURRENT_STATUS.md`, and recorded the
  folder-path versus legacy-domain distinction in `DECISIONS.md`.
- Verification commands: `rg --files project-docs` (core docs and feature
  runbooks present); `rg -n --pcre2 'NaplesEstateJewelry\.co(?!m)' .claude/launch.json next-app/package.json next-app/next.config.ts next-app/tsconfig.json AGENTS.md CLAUDE.md next-app/AGENTS.md next-app/CLAUDE.md`
  (no matches; ripgrep exit 1 means none);
  `rg -n '\$src=|robocopy "C:' project-docs/TASKS.md` (source recipes use `.com`).
  JSON launch parsing and explicit existence/path-field checks also completed.
- `npm test -- --maxWorkers=4`, `npx tsc --noEmit`, `npm run lint`,
  `npm run build` and live smoke tests were not run: no application, route,
  schema or configuration changed. The last recorded baseline remains the
  September 21 result: 1544/1544 tests, TypeScript/lint/build exit 0 (three known
  image lint warnings). No Git commands, file deletions, production changes or
  new scratch files. External staging now lacks these documentation edits until
  the owner's next handoff; no new app deployment is required by this review.

## 2026-09-23 (10) — Corrected Google Ads plan APPLIED: Mon/Tue conditions restored on Maximize Clicks — Spanish price negatives, Coins/Silver routing fixed, consignment unblocked, four appraisal keywords added, Lee County paused, Estate ad re-headlined (no site code, no deploy)

Owner: *"do what we need to bring it back to monday / tuesdays results... increase spending if needed, and increase bids on high intent searches if you recommend it."* Two mid-task owner messages folded in: **(a)** *"double check that 'jewelry appraisal' and other variations of that are search terms, not just estate jewelry appraisal"* — correct: the (2) keyword `"estate jewelry appraisal"` is phrase match and never fires on plain "jewelry appraisal near me"; broader coverage added (below). **(b)** *"why did you remove sell silver bars keywords?"* — answered: it was a routing hazard in the Coins group, not a bad query; **re-added as exact match `[sell silver bars]`** in Coins so bars/bullion searchers still reach the Coins ad while exact match cannot swallow "selling silver near me".

**Decisions on the two levers the owner offered:** budget **stays $19/day** (Mon/Tue spent $15–26 and the campaign could not spend more even then — $19 is headroom, not a constraint); **no bid changes** — Maximize Clicks ignores per-keyword bids, and switching strategy is what (9) argued against. The cleanup IS the bid increase in effect: with the junk gone, Max Clicks reallocates to what clicks.

**Applied, in order, each read back after saving (account 321-137-8976, campaign "NEJ Sellers - Search"):**
1. **Campaign negatives 74 → 78:** ADDED `precio` `precios` `gramo` `kilates` `cotización` `"where can i buy"` (6; `"where to buy"` was already on the list from 09-20 — Google skipped the duplicate); REMOVED `consignment` `consign` (owner wants those searchers; 3 impressions all week). Verified 78 of 78, 0 consign rows. ⚠️ A `find` surfaced a "Want to remove this account? … Remove it" button — a DORMANT hidden template in the Ads DOM (`visible=false`), not a keyword confirmation; never clicked.
2. **Keywords 74 → 72 → 77:** REMOVED `"cuanto vale mi oro"` (Spanish; **21 impr / 0 clicks** — the price-checker magnet) and `"sell silver bars"` (Coins; the routing hazard). ADDED `"jewelry appraisal"` → Estate and Inherited Jewelry, `"gold appraisal"` → Gold, `"silver appraisal"` → Silver and Flatware, `"coin appraisal"` (phrase) + `[sell silver bars]` (exact) → Coins and Bullion. Read back: 77 of 77, each in the right group with the right match type; the four appraisal terms "Pending / Under review" (normal for new keywords). The `"insurance appraisal"` / `"written appraisal"` negatives from (2) remain the guard against insurance-appraisal intent.
3. **Coins ad-group negatives (NEW level) 78 → 82:** `"sell silver near me"` `"silver buyers"` `"where to sell silver"` `"selling silver"` — Level = Ad group / Coins and Bullion on all four — so general silver searches can only reach the Silver ad (33% CTR), never the Coins ad.
4. **Lee County PAUSED:** removed from targeting via the location editor; Locations read back **3 of 3 — Collier County, Estero, Bonita Springs**. Presence-only untouched. Re-add only with a Lee County ad group and Fort Myers copy (`TASKS.md`).
5. **Estate ad re-headlined in place (stays 15/15):** `Sell Inherited Jewelry` (20 impr / 0) → **`Jewelry Buyers in Naples, FL`** (28 — the exact phrase for the "naples jewelry buyers" query the owner wants WON, not negated); `6240 Shirley St, Naples` (10 / 0) → **`We Buy Jewelry in Naples, FL`** (28); `One Piece or a Whole Estate` (never served) → **`Local Naples Jewelry Buyer`** (26). Written with the native value setter after a guard confirmed the editor's Final URL input = `/estate-jewelry` and all three targets present (the first attempt was correctly refused by its own guard — the URL check read page text instead of the input value; rewritten, nothing had been changed). Saved: no "Confirm it's you", no "failed to save"; Ads table row now reads *"Naples Estate Jewelry Buyer | Jewelry Buyers in Naples, FL | Local Naples Jewelry Buyer +12 more"*, status **Eligible**, strength **Pending** (recalculating — read it at the 09-27 report).

**Unchanged on purpose:** bid strategy (Maximize Clicks, $6.00 cap), budget $19.00/day, presence-only, Search-only, 24/7 schedule, the other four ads, every site page.

**State at close:** campaign 345 impr / 26 clicks / $54.65 all time (reporting still filling for 09-23). Expected from here: impressions back to ~90–110/day, CTR climbing toward 8–12%, 8–12 clicks/day, ~$15–22/day. ⚠️ The new keywords and the edited ad both restart their review/learning clocks — judge on **09-25 onward**, not 09-24.

**Driving notes for next time:** the Add-keywords "+" and the Locations pencil open reliably by `find` ref on a freshly rendered page, but the SAME ref is silently ignored after a save re-render — re-`find` or click by fresh coordinates; a mis-aimed coordinate click on the keywords table ticks a row and the blue bulk bar then hides the "+" (clear it with the bar's ✕, not by JS); the RSA editor's Final URL is an input VALUE, not page text; Google Ads pages needed 40–70 s to render all night.

## 2026-09-23 (9) — Plan re-audited at the owner's request: the Target-Impression-Share recommendation in (8) was WRONG for the goal — withdrawn; corrected plan = restore the Mon/Tue conditions on Maximize Clicks (docs only, nothing applied)

Owner: *"re-audit the plan once more to make sure your recommendations are the right move to mirror what happened on those first two days."*

- **What the hot days were:** 31 tight phrase keywords, Collier + Bonita + Estero, **Maximize Clicks** in learning — nearly every impression a genuine seller query, so ~1 in 9 clicked. The thing to mirror is the high-intent impression MIX on the SAME bid strategy, not a new bid strategy.
- **The "position dropped" claim in (8) does not survive scrutiny.** It rested on `sell gold` 4 / `gold buyers near me` 3 / `best place to sell gold` 3 = 10 impressions with 0 clicks, in a Gold group whose all-time CTR is 6.8% (expected 0.7 clicks). Noise, not evidence. No top-vs-other measurement was ever obtained.
- **Decomposition of today's ~170 impressions:** Lee + Bonita + Estero 63 / 0 · Spanish price-checkers ~20 / 0 · silver queries routed to the COINS ad ~15 / 0 (`"sell silver bars"` / `"sell silver dollars"` added to Coins in (2) pull `selling silver near me`, `silver buyers`, `where to sell silver` into a Coins ad instead of the 33%-CTR Silver ad — a routing error Claude created) · diamonds/watches 9 / 0 · `naples jewelry buyers` 7 / 0 · buyer-intent ~3 / 0 · **genuine Collier seller queries ~35–40 / 3 ≈ 8–9% CTR, i.e. Monday's rate.** The good impressions still click; they are now a quarter of the total. **Dilution, not lost rank.**
- **Why Target IS would have made it worse:** it buys top-of-page for EVERY matched query, price-checkers included; resets ~1 week of learning; abandons the strategy that produced the hot days; and cannot take a Lee County bid adjustment. Withdrawn. ⛔ Do not switch the bid strategy.
- **Corrected plan (awaiting the owner's go; full list in `TASKS.md` item 3):** keep Maximize Clicks / $6 cap / $19 · Spanish price negatives + drop `"cuanto vale mi oro"` · fix the Coins/Silver routing (move the two silver keywords out of Coins, ad-group negatives on Coins for the silver phrases) · `"where can i buy"` / `"where to buy"` negatives · remove `consignment` / `consign` · Estate ad: add `Jewelry Buyers in Naples, FL`, retire the three dead assets · **PAUSE Lee County** (re-add only with a Lee County ad group + Fort Myers copy). Keep the ~30 seller-intent keywords, the 19 protective negatives and the $19 budget. Expected: ~90–110 impr/day, 8–12% CTR, 8–12 clicks/day, ~$15–22/day.
- **Still unmeasured:** the hidden "other search terms" bucket fell from 16% to 2.9% CTR today — the one place a real position loss could hide. Top-vs-Other segment (date = Today) settles it; the segment menu would not apply tonight.
- **Lesson recorded for future sessions:** when a metric collapses right after a reach change, decompose the impressions by source BEFORE reaching for a bidding lever. "More aggressive bids" is the wrong fix for a dilution problem, and it is expensive to be wrong about.

## 2026-09-23 (8) — Google Ads RE-AUDIT after the reach expansion: impressions up 2×, clicks down 4×, CTR 11–12% → 1.8% — the expansion is running ahead of the copy and the bids (read-only; two view settings changed and restored)

Owner: *"re-audit… we need to get our ads performing like they did on the first two days… whatever it takes… can we set our bids to be more aggressive?"* Two owner rulings that override earlier Claude advice: **(a) do NOT negative `naples jewelry buyers`** — a generic town-item-verb phrase, not necessarily a search for the competitor (conceded: 0/14 more likely means the competitor's 49-review Knowledge Panel beside our ad wins the click; the query is one to WIN, not surrender); **(b) consignment searchers are WANTED** — the owner will convert them to selling, so the `consignment` / `consign` negatives from (2) must come OUT (they had blocked 3 impressions).

**Per day (campaign, Day segment):** Sun 20 (from 4:19 PM) 4 impr / 2 clicks / $3.68 · Mon 21 **72 / 9 / 12.50% / $15.16** · Tue 22 **97 / 11 / 11.34% / $25.65** · **Wed 23: 166–171 impr / 3 clicks / 1.8% / $7.44** (reporting still filling). The "hot days" were not high-impression days; they were high-CTR days. Today is the highest-impression day yet and click-through fell ~6×.

**Today by ad group:** Silver and Flatware 11 impr / 1 click (9.1%) · Gold 32 / 1 (3.1%) · Estate and Inherited 46 / 1 (2.2%) · **Coins and Bullion 47 / 0** · **Spanish - Vender Oro 34 / 0**. Coins + Spanish = 81 of 170 impressions (48%) with zero clicks; Silver, the proven group, got 11. Maximize Clicks moved delivery onto the new keyword groups, which have no Quality-Score history.

**Today by location:** Collier County 107 / 3 / **2.80%** · Bonita Springs 18 / 0 · Estero 11 / 0 · **Lee County 34 / 0**. Lee + Bonita + Estero = 63 impressions (37%), zero clicks, every headline says "Naples". But Collier itself fell from 11–12% to 2.8%, so geography is a contributor, not the cause.

**Today's search terms (named 98 impr / 1 click; Google's hidden "other" 68 / 2):** biggest leak = **Spanish gold-PRICE checkers** — `precio del oro` (6), `precio del oro hoy`, `precio oro hoy`, `a como esta el gramo de oro 10 en usa`, `cómo está el oro 18 kilates`, `donde compran oro y plata cerca de mi` (3), `precio del gramo de oro en usa`, `precio del oro hoy en usa`, `que precio tiene el oro de 14 kilates` ≈ 20 impressions, 0 clicks. The English price negatives (`price`, `spot`, `per gram`) do not cover Spanish, and the keyword `"cuanto vale mi oro"` (added in (2)) invites exactly this. Also `where can i buy gold coins near me` (BUYER intent via `coin dealer near me`). And the same good English seller terms that clicked on 21–22 (`sell gold` 4, `gold buyers near me` 3, `best place to sell gold` 3) served today with **0 clicks** — same query, same ad, no click = lower position.

**Device (all time):** mobile phones 277 of 331 impressions (84%), 20 of 25 clicks; computers 37 / 3; tablets 17 / 2. A phone campaign.

**Estate ad, asset-level ("View assets details", earlier the same evening):** `Naples Estate Jewelry Buyer` 30 impr / **5 clicks** (every click the group has) · `Estate Jewelry Buyers Naples` 21 / 2 · **`Sell Inherited Jewelry` 20 / 0** · `Sell Antique Jewelry in Naples` 18 / 2 · `Paid the Same Day` 16 / 2 · `No Appointment Needed` 13 / 0 · `Walk-Ins Welcome` 11 / 2 · `Where to Sell Jewelry Locally` 11 / 2 · `Sell Estate Jewelry in Naples` 10 / 1 · **`6240 Shirley St, Naples` 10 / 0** · `Weighed in Front of You` 3 / 0 · `15+ Years Buying in Naples` 3 / 0 · `Free Evaluation, No Pressure` 2 / 0 · `Deal Directly With the Owner` 2 / 0 · **`One Piece or a Whole Estate` 0 impressions** (never served; its description twin 1). Workhorse description *"No appointment needed during open hours. Inside Sharon Lynch Collections on Shirley St."* 67 / 5. Pattern: identity-plus-place wins; bare category labels lose.

**Keyword Planner, Collier County only:** `jewelry appraisal near me` 20/mo (Medium, $2.31–$4.89) · `jewelry appraisal` 10 · **`inherited jewelry` 10, −100% YoY** · `diamond / ring / engagement ring appraisal` 10 each, High competition = insurance-appraisal intent we do not serve · `gemologist near me` 10. → the appraisals ad group floated in the earlier audit is **dropped**: tiny volume, wrong intent; the two appraisal clicks earned so far were both COIN appraisal. "Inherited jewelry" is a phrase people recognise on the page, not one they type into Google.

**Diagnosis:** the 43 keywords + Lee County ((2)–(3) this afternoon) opened ~2× the auctions, but (1) a third are wrong-intent (Spanish price, buyer-intent coins) and (2) the right-intent ones now serve lower on the page — new keywords have no Quality-Score history, Maximize Clicks sees falling predicted CTR and bids down, and the loop feeds itself. Reach without rank.

**Plan proposed (NOT applied — awaiting the owner's go):** (A) relevance first — Spanish price negatives (`precio`, `precios`, `gramo`, `kilates`, `cotización`), drop the `"cuanto vale mi oro"` keyword, add `"where can i buy"` / `"where to buy"` phrase negatives, remove `consignment` / `consign`, add the exact headline `Jewelry Buyers in Naples, FL` to the Estate ad and retire `Sell Inherited Jewelry` / `6240 Shirley St, Naples` / `One Piece or a Whole Estate`; (B) bids — **Maximize Clicks → Target Impression Share** (top of page, ~65–70%, max CPC $8, budget unchanged at $19/day) to buy position back directly, accepting CPC ~$2 → ~$3–4 and a fresh ~1-week learning phase; milder alternative: raise the Max-Clicks cap $6 → $10; (C) Lee County — keep; note Target IS ignores location bid adjustments, so a −20% Lee adjustment is only possible on Max Clicks.

**View settings changed and RESTORED:** campaigns-page Segment (set to Day, then landed on Device by a shifted coordinate click; confirmed back to None — no sub-rows under the campaign) and the account date range (set to Today for the per-day reads; confirmed back to All time — campaign row 331 / 25 / $51.93, picker "Sep 20 – 23, 2026"). ⚠️ A date-picker preset does NOT apply from a ref click in this UI — click the preset's on-screen text by coordinate (an "Apply" button also exists). ⚠️ The Segment menu's items shift between opens — verify the sub-row labels after every change. ⚠️ Google Ads pages took 40–70 s to render tonight; reads at 28 s came back empty.

## 2026-09-23 (6) — Satellite brand lockup flipped to lead with Naples Estate Jewelry (Option A), + dead schema logo fixed — BUILT + STAGED in the `NaplesJewelryBuyers` project, awaiting the owner's drag-and-push

⚠️ **These edits are OUTSIDE this project folder.** Owner 2026-09-23: *"Mockup looks good. Do what you need to. You can access that project if possible"* — explicit permission for `C:\Users\rcman\OneDrive\Documents\NaplesJewelryBuyers\` (a separate static-HTML site with its own `staging/` → GitHub-Desktop drag-and-push flow; it has no `project-docs`, so the full reasoning lives in its `staging/README-DEPLOY.md`). Nothing in the NEJ app was touched.

Fixes the leak found in (5) below: a competitor owns the exact-match "Naples Jewelry Buyers" GBP, so the satellite was teaching a name that resolves to them. Mockup (3 artboards, real fonts/colors/artwork): `https://claude.ai/artifact/VhYk8xe9SGQoCoWGPe74AG` — owner picked **Option A (light touch)** over Option B (full crest replacement, which needs a gold wordmark drawn and stays available).

- **`index.html`:** nav lockup → new `nej-mark.webp` (the NEJ octopus, copied from `naplesestatejewelry.com/assets/images/branding/nav-logo.webp`) + "Naples **Estate Jewelry**" with a `.nav-logo-sub` "Jewelry Buyers" descriptor; hero gains `.hero-eyebrow` "from Naples Estate Jewelry" under the crest (**crest itself unchanged** — no new artwork); trust pill "★ 5.0 on Google" → "★ 5.0 — Naples Estate Jewelry on Google" (same `cid=17050430560749692864` link); footer logo flipped with a `.footer-sub` descriptor. New CSS for `.nav-mark` / `.nav-logo-text` / `.nav-logo-name` / `.nav-logo-sub` / `.hero-eyebrow` / `.footer-sub` incl. the ≤1024px block.
- 🔴 **Dead schema logo fixed:** `"logo"` pointed at `…/branding/logo.webp`, **confirmed HTTP 404** (that file was deleted from the main site 2026-09-01). Now `…/branding/nav-logo.webp` (confirmed 200).
- **All 10 sub-pages** (7 service + privacy/terms/accessibility): footer "Naples Jewelry Buyers · a service of [NEJ]" → "[NEJ] · Naples Jewelry Buyers". 4 are pretty-printed, 6 minified — both shapes handled; 0 occurrences of the old order remain.
- ⛔ **Untouched on purpose** (they hold the #1 organic ranking for "naples jewelry buyers"): domain, every `<title>`, H1, body copy, URLs, canonicals, and the schema `name`/`alternateName` (already correct).
- **Verification:** all 8 new strings present exactly once, all 3 old strings at 0, `nej-mark.webp` present (16,174 bytes), `index.html` parses clean (396 start tags), staging mirrors root on every changed file (6 of 6 `cmp` MATCH), root-vs-staging inventory differs only by the 2 intentionally-undeployed dev files + `staging/` itself. `staging/README-DEPLOY.md` updated: file count 10 → 11 with a ⚠️ on the new asset, new commit message, the reasoning, and post-deploy checks.
- (Superseded by (7) below: the hero eyebrow was replaced by a typeset wordmark the same session, and everything WAS then verified in a browser.)

## 2026-09-23 (7) — Option B done too: the hero crest is now a TYPESET wordmark (Cinzel), not an image — rendered and measured

Owner: *"Do the design Job. Or use a good font instead of generating an image"* → the font route, which is strictly better here: sharp at any size, no image to generate or maintain, and **zero extra payload** because `index.html:146` was already downloading **Cinzel 400/700/900 and using it nowhere**. (Cinzel is Roman inscriptional capitals — the conventional face for engraved/jewelry wordmarks, and close in spirit to the old crest's lettering.)

- **Hero:** the 162 KB gold "NAPLES JEWELRY BUYERS" crest image is gone from the page. In its place: the octopus mark, **"NAPLES" in Cinzel 900** with a metallic gold gradient (`background: linear-gradient(...)` + `background-clip: text`, wrapped in `@supports` with a flat `--gold-light` fallback + `text-shadow` for engines without it), then a hairline gradient rule flanking letterspaced **"ESTATE JEWELRY"**. All sizes `clamp()`-based. The 09-23 (6) `.hero-eyebrow` was removed as redundant (the wordmark now says it).
- **Two pre-existing dead CSS rules fixed in passing:** `@media (max-width:380px) .nav-logo { font-size }` no longer matched anything after the (6) nav restructure (now `.nav-logo-name`), and `@media (max-width:600px) .hero-logo { width }` targeted an element that no longer exists (now `.hero-wordmark-mark`).
- 🔴 **Caught by measuring, not by looking:** both `nej-mark.webp` tags declared a square `width`/`height` (30×30 and 128×128) against an intrinsic **157×120** — a wrong aspect-ratio hint, i.e. layout shift on every load. Both corrected to 157×120.
- **Verified in the browser pane** (served over `http://localhost` from a scratch copy — `file://` will not render in either browser): **1243 px**, **375 px** and **320 px** — `scrollWidth === clientWidth` at all three (no horizontal overflow), **0 console errors**, `font-family: Cinzel` and `-webkit-text-fill-color: rgba(0,0,0,0)` confirming the gradient is live (78 px desktop / 36 px phone), nav lockup ends x=175 vs the phone icon at x=286–341 (no collision), the longer trust pill 238 px fits inside 320. The ≤380 px rule tightening the tracking keeps the flanking rules readable.
- `logo.webp` is now referenced by **nothing** (confirmed: the only `logo.webp` hit left in the file is the schema's `branding/nav-logo.webp`). Left in the repo on purpose — no page loads it, it costs nothing, and it is the only copy of that artwork; deleting it is the owner's call. Recorded in the deploy README.
- `staging/README-DEPLOY.md` updated again: the hero change, the Cinzel rationale, the `logo.webp` note, and post-deploy checks (gradient renders on Chrome/Safari/Firefox; `/logo.webp` still 200 but unrequested is expected).
- Mockup artboard "Option B" rewritten to show what actually shipped: `https://claude.ai/artifact/VhYk8xe9SGQoCoWGPe74AG`.
- Temp preview server (port 8931) and its scratch copy removed; both project folders left clean.

## 2026-09-23 (5) — Brand-name leak audit: a competitor owns "Naples Jewelry Buyers" on Google Maps (read-only, nothing changed anywhere)

Owner asked whether someone who finds the `naplesjewelrybuyers.com` satellite could then search the name on Maps and land on a competitor. **They can, and on that path they always will.** Full findings + evidence: `SEO_LEAD_AUDIT.md` → *"Brand-name leak audit"*. Headlines: an exact-name GBP **"Naples Jewelry Buyers"** (5.0 ★ / **49 reviews**, 11542 Tamiami Trl E — Hitching Post Plaza, (239) 420-1918, `naplesjewelrybuyersllc.com`, owner post Jul 31 2026) takes the whole query — Maps returns their place page directly, with no list and no NEJ. On web search our satellite is **#1 organic** but their Knowledge Panel owns the right rail with Call + Directions. Mitigations already in place and verified: the satellite says *"a service of Naples Estate Jewelry"* and **all six** of its Google/Maps links point at `cid=17050430560749692864` = NEJ's real GBP; and for the category query (`jewelry buyer naples fl`) NEJ is **#1 organic in Maps** plus a sponsored result. `naplesgoldbuyers.com` (also ours) has no equivalent exposure. Owner decision open in `TASKS.md` item 5 (three options; a same-name GBP is ⛔ not one of them). GSC inline: satellite = 19 clicks / 465 impr / position 2.3 over 90 days.

## 2026-09-23 (4) — Owner decisions: Yelp left alone for now; the Instagram token-refresh check is DROPPED, not deferred (docs only)

- **Yelp: no change.** Budget stays $15/day average after the bonus-credit finding in (3) below. Revisit 09-27 with a full week of Google data.
- **Instagram `token_refresh`: dropped.** Owner 2026-09-23: ignore it. The 09-21 log row was never read and will not be. Accepted consequence, written down so nobody re-opens it: the automatic refresh runs again **09-28** (pg_cron) and the current token expires **09-30**; if 09-28 succeeds this was noise, and if it fails Instagram auto-posting stops after 09-30 with the fix being a manual **Reconnect Instagram** in Admin — no data loss, nothing else depends on it. ⛔ The trigger to act is "Instagram posts stopped going out", not a log row. `TASKS.md` item 8 marked ⏭️ DROPPED rather than deleted, so the reasoning survives.

## 2026-09-23 (3) — Lee County added (reach ~4×), Google budget raised $13 → $19/day on the owner's decision, and the Yelp bonus-credit terms read: a Yelp downgrade FORFEITS the unused bonus

Owner: "add lee county too if it'll help… i want to do anything we can to bring our exposure up to what it was on those first two days", then "im willing to raise budget.. i'd just reduce yelp if we did raise google budget".

- **Lee County, Florida added** to campaign targeting (now 4 locations). Google's own reach figures: Collier County 727,000 · **Lee County 2,930,000** · Estero 248,000 · Bonita Springs 216,000 — roughly **4× the previous auction pool**. Bonita Springs and Estero are deliberately KEPT as separate targets even though both sit inside Lee County: Google attributes to the most specific target, so they keep their own reporting lines.
- ⛔ **Marco Island was asked about and rejected on a fact:** it is inside Collier County, already targeted. Adding it buys zero reach, only a separate reporting row.
- **Presence-only verified INTACT after the save** — the campaign settings radio group reads `radio_button_checked` on *"Presence: People in or regularly in your included locations"*, with *"Presence or interest… (recommended)"* unchecked. Also re-verified unchanged in the same pass: Search network only, English + Spanish, AI Max **off**, asset optimization *"Text customization and Final URL expansion turned off"*, automatically-created assets **off**, broad match keywords **off**, no end date, ads untouched.
- **Budget $13.00 → $19.00/day** (= **$577.60/month**, ABOVE the $300–500/month the owner approved 09-20). Claude recommended $16/day and flagged the overage twice; the owner chose $19 knowingly. 🔴 **Google fired "Confirm it's you" on the save** — ⛔ Claude does not click it (owner's identity check); the page was left with `$19.00` in the field and the dialog up, the owner clicked Confirm, and the value read back **$19.00/day on the campaign row AND Total: Account**. ⚠️ On the first read after the save the campaign row said $19.00 while the Total-Account row still said $13.00 — that aggregate row lags a render; re-read before believing a mismatch.
- 🔴 **Yelp bonus credit — the deciding term, verbatim from the dashboard tooltip:** *"You are getting up to $135.39 of bonus ad budget through Feb 17, 2027 while you maintain a minimum ad spend. **You lose any unfulfilled bonus ad budget if you downgrade or cancel early.** Subject to available ad inventory."* Yelp does not publish the minimum dollar figure; the operative word is **downgrade**. Current state: **$30.83 used, $104.56 unused**. Reducing the Yelp budget forfeits that $104.56. Decision therefore HELD to the 09-27 report.
- Yelp figures refreshed the same session (last 30 days): 10.6k ad impressions · 92 ad clicks · 23 leads (100% from ads) · spend **$333.86** Sep 1–22 · avg CPC $4.77 · avg cost-per-lead $17.57; 12-month leads 28 (ads 25 = 89%, organic 3 = 11%). ⚠️ The Yelp session had expired mid-task and needed the owner to sign back in — Claude never enters passwords.
- Google state at close: $19.00/day, Eligible (Learning), 248 impr / 24 clicks / $49.25. No app code, no site copy, no deploy.

## 2026-09-23 (2) — Google Ads reach expansion IMPLEMENTED: +43 phrase keywords (31 → 74) and +19 campaign negatives (55 → 74); budget and geography deliberately unchanged (no site code, no deploy)

Owner approved the proposal (doc `https://claude.ai/code/artifact/0f869c91-cb79-475a-bf74-de8e24009869`) with "do the recommendations". Driven in the owner's Chrome, account 321-137-8976 / campaign "NEJ Sellers - Search".

- **Negatives first (protection before the net widens): 55 → 74.** Added `consignment`, `consign`, `auction`, `auctioneer`, `ebay`, `etsy`, `poshmark`, `mercari`, `thrift`, `wholesale`, `replica`, `cz`, `"cubic zirconia"`, `collector`, `collectors`, `grading`, `"insurance appraisal"`, `"written appraisal"`, `certification`. ⛔ `worth` and `appraisal` deliberately NOT blocked — "what is my gold worth" is a seller query that matches the gold-worth guide, and `coin appraisal near me open now` already produced a click. Campaign level, not a shared list ("Save to new or existing list" left unticked).
- **Keywords 31 → 74, all Phrase match**, per ad group: Gold 10 → 20, Estate and Inherited Jewelry 7 → 15, Silver and Flatware 5 → 14, Coins and Bullion 4 → 13, Spanish - Vender Oro 5 → 12. Read back after saving: 74/74 Phrase match, group counts exact, no keyword landed on broad or exact.
- **Two keywords returned "Low search volume"** and will not serve until Google sees demand: `"jewelry buyer naples"`, `"vender oro naples"` (both city-qualified variants; they activate on their own — nothing to fix).
- **Deliberately unchanged:** budget $13.00/day, three locations (Collier County + Bonita Springs + Estero, presence-only), Search-only networks, 24/7 schedule, Maximize clicks $6.00 cap, all five ads, every asset. Campaign read back after the work: $13.00/day, Eligible (Learning), 239 impr / 24 clicks / $49.25 / CTR 10.04%.
- ⚠️ **Mid-session slip, caught and reverted with no damage:** a mis-aimed click opened the match-type dropdown on `"sell silver bars"` and ticked its row checkbox. Escape closed the dropdown without selecting; the keyword read back as Phrase match and 0 checkboxes remained checked. Lesson for next time: after each save the page layout shifts, so re-locate the Create-keywords `+` from a fresh screenshot (or reload the page) instead of reusing coordinates.
- **Still open (owner decisions):** Lee County (Fort Myers / Cape Coral) NOT added; budget NOT raised; Step 2 (broad match on eight proven terms) held for a few days. Search terms to be read daily for three days.
- ⛔ **Marco Island was considered and rejected on a fact:** it is inside Collier County, which is already targeted — adding it buys zero reach, only a separate reporting line.
- No app code, no site copy, no `CONTENT_LAST_MODIFIED` bump, no tracking tag, no deploy.

## 2026-09-23 — Google Ads vs Yelp Ads performance audit + budget-utilisation read (read-only, nothing changed in either account)

Owner: "audit our yelp ads vs google ads performance", then "see if we are maxing out our budget yet". Both read in the owner's Chrome.

- **Google Ads (Sep 20 4:19 PM → Sep 22, ~1.8 days):** $43.36 · 171 impr · 21 clicks · CTR 12.28% · avg CPC $2.06 · 0 conversions (no tag, by design). Call asset 9 impressions / **0 clicks = 0 calls**. By ad group: Silver and Flatware 24/8/$17.84 (CTR 33.3%), Coins and Bullion 49/6/$13.04, Gold 59/4/$7.71, Estate 37/3/$4.77, Spanish 2/0/$0. Search terms: 50 terms, all genuine seller intent; named terms 102 impr/10 clicks/$18.76, Google's hidden "other search terms" 69 impr/11 clicks/**$24.60 = 57% of spend**.
- **Yelp Ads (last 30 days; spend Sep 1–21):** $305.20 · 10.5k impr · 87 clicks · CTR 0.83% · avg CPC $4.70 · 21 leads @ $17.95. Lead mix: directions & map views 10, website visits 8, **calls 3**, CTA clicks 0. Budget $15/day average, 15-mile radius, audience reads **"Limited"** (Yelp warns control features raise CPC — the price of the 09-10 buyer-first work). Bonus credit $135.39 through Feb 17 2027: only $15.32 used, **$120.07 unspent**. 12-month leads 26 total (ads 23 / organic 3), concentrated in Aug (9) and Sep (17).
- **Per $100:** Google ≈ 48 sessions on our own site, 0 calls. Yelp ≈ 29 clicks to our *Yelp page*, of which ~2.6 reach our website, ~1 phone call (≈ $102/call), ~3 map views. Caveat stated to the owner: 1.8 days vs 30 days, learning phase, and with no conversion tracking the outcome side is unmeasurable — the comparison is on traffic cost and intent quality only.
- **Budget utilisation (the second question):** **NOT maxing out.** Google's own Budget pacing insight: *"Projected to spend 67% of budget this month"* — cost to date $46.86, monthly cost forecast $95.34, monthly spending limit $143.00 (11 days × $13 since the 09-20 launch). Status is "Eligible (Learning)", **not** "Limited by budget", and the Recommendations page offers **no** raise-your-budget card (cards are: conversion tracking +10%, advertiser verification +3.7%, dynamic images +2.7%, Customer Match +2.3%, improve RSAs +0.1%; optimization score 81.2%). The binding constraint is reach: *"Your campaign was eligible to show ads 32% of the time"*, impression share **39.05%**, top-of-page rate 81.82%, abs. top 33.33%, avg CPC $2.04 against a $6.00 cap — so neither budget nor bids are binding.
- **Locations:** Collier County 185 impr / 22 clicks / **$45.00 = 96% of spend**; Estero 20/1/$1.88; Bonita Springs 22/0/$0.00. Ad schedule confirmed unrestricted ("eligible to show all days of the week, at all times of the day").
- **Auction insights — who we actually bid against:** diamonddistrictusa.com 15.98% IS, sellyourgold.com 13.02%, cashforgoldusa.com 11.24%, then worthy.com / apmex / sothebys / kitco / circajewels / expressgoldcash / diamondbanc / thealloymarket / covenantbuyers — **national mail-in buyers, not Naples shops**. The only local name is thegoldcenter.com (<10% IS, 13% overlap). Supports the existing "local, walk in, paid same day" ad angle.
- Billing: balance $36.86, last payment Sep 21 $10.00 (threshold charge), next automatic Oct 1 or at $50.
- ⚠️ Method note: a bare `ads.google.com/aw/campaigns` can resolve to a different `authuser`; the `ocid=8552080464` parameter still loads the right account (header reads 321-137-8976 / info@naplesestatejewelry.com — verify it before trusting any figure). `/aw/assets` 404s; the asset report is `/aw/adextensions`. Asset-report "clicks" are clicks on the ad while that asset showed, not clicks on the asset — they sum past the campaign total; don't read them as asset clicks.

## 2026-09-21 (5) — Source folder renamed `NaplesEstateJewelry.co` → `NaplesEstateJewelry.com`; stale folder-name references fixed; Claude memory migrated; project chip repointed (docs + local metadata only, no app code, no deploy)

Owner renamed this source-of-truth folder to match the domain and the renamed GitHub repo. Consequences handled this session:

- **Claude's per-project memory is keyed by folder path**, so the new path started with an EMPTY memory directory. All 69 memory files were COPIED from the old `…-NaplesEstateJewelry-co` key to the new `…-com` key (originals left in place); index title updated. Older keys (`-NaplesAntiquesLLC`, `-NaplesGoldBuyers`, `-NaplesJewelryBuyers`) belong to the sister-site sessions and were not touched.
- **Stale folder-name references replaced** (folder name only — every legacy `.co` *domain* mention is untouched): `STRUCTURE.md` + `ARCHITECTURE.md` directory maps; the robocopy staging recipe's `$src` path in `TASKS.md` (two places — the sync would have failed on the old path); 45 `file:line` evidence links in `SEO_LEAD_AUDIT.md`. `CHANGELOG.md` history left as written. `next-app/.next/required-server-files.json` still carries the old path but is gitignored build output, regenerated on the next build.
- **Project chip read `NaplesAntiquesLLC.com`** because this folder's incidental `.git/config` still had `origin = …/NaplesAntiquesLLC.com.git` (the GitHub rename on 09-21 updated only the GitHub Desktop clone). The Claude auto-mode classifier refused to let Claude edit a git remote in any form, so the **owner ran the one-line PowerShell replace** (`Get-Content … -replace … | Set-Content`); verified: line 11 now `…/NaplesEstateJewelry.com.git`, 0 old-name hits. Purely a label — nothing pushes from this folder.
- Found, not changed: `.claude/worktrees/priceless-margulis-2de730/` (22 MB, gitignored, excluded from staging by `/XD`) has a `.git` pointer to the old `…NaplesEstateJewelry.co/.git/worktrees/…` path, which no longer exists — a dangling throwaway; deletion is the owner's call (`TASKS.md`).
- Verification: `grep` for `NaplesEstateJewelry.co\b` across `*.md/*.json/*.toml/*.ts/*.mjs` (excluding `node_modules`, `.next`, worktrees, `CHANGELOG.md`) = 0 hits; `.git/config` `url =` line read back. No build needed (no app code touched).

## 2026-09-21 (4) — GitHub repo renamed NaplesAntiquesLLC.com → NaplesEstateJewelry.com (owner request, via Chrome)

- GitHub → DarkMatter-WebDev → Settings → Repository name: `NaplesEstateJewelry.com` (was free). Verified: new URL 200, API 200, old URL 301 → new. ⛔ Never create a repo named `NaplesAntiquesLLC.com` in the org — that would end GitHub's redirect.
- Netlify (project `naplesestatejewelry`) still listed `github.com/DarkMatter-WebDev/NaplesAntiquesLLC.com` as its repo. Pre-relink build settings recorded: base `next-app`, command `npm run build`, publish `next-app/.next`, functions `next-app/netlify/functions`, production branch `main`, branch deploys production only, builds Active (`netlify.toml` [build] sets base/command/publish and overrides the UI). Relink wizard opened (GitHub → DarkMatter-WebDev → NaplesEstateJewelry.com, base `next-app` entered); its final button is "Deploy NaplesEstateJewelry.com" = a production redeploy of GitHub `main` (`6a84b69`, identical to the live deploy `main@6a84b69`) — held for the owner's go.
- GitHub Desktop: no re-clone needed — update the remote URL (Repository settings → Remote); optional local folder rename + "Locate". ✅ Owner did both (local folder now `Documents\GitHub\NaplesEstateJewelry.com`, remote `…/NaplesEstateJewelry.com.git`, read from `.git/config`).
- **DEPLOYED 09-21 ~8:42 PM ET:** owner pushed `main@585ab40` "deploy, name changes" (= batch (3)); Netlify built it through the OLD link on its own (published 1m 21s) — the connection survived the rename. Then the relink "Deploy" was clicked: `main@585ab40` rebuilt (8:44 PM, 1m 7s, published). Netlify now shows `github.com/DarkMatter-WebDev/NaplesEstateJewelry.com`; build settings read back identical (base `next-app`, `npm run build`, publish `next-app/.next`, functions `next-app/netlify/functions`, branch `main`, production-only, Active).
- **Live-verified:** all 80 prerendered EN/ES pages — title, description, robots, canonical, hreflang, H1, JSON-LD identical to the pre-push verified build; the sister-shop sentence + link live on `/estate-services` and `/es/estate-services`; `.co/shop`, `www.co/es/gold-services`, `http://.com`, `www.com` → single 301 to the `.com` path; `.co/api/*` still rewritten (404 for a non-existent endpoint, no redirect); naplesantiquesllc.com still serves the antiques site; robots.txt 200, sitemap 200 with 202 URLs.

## 2026-09-21 (3) — /estate-services links to the sister antiques site + dead naplesantiquesllc code removed — BUILT + STAGED, awaiting push (no SQL, no env vars)

Owner: the antiques agent finished and deployed; "proceed with your recommendations". **Live antiques site verified first (curl, 09-21):** 10 sampled NEJ legacy paths 301 in one hop to the same `.com` path; its 7 own pages 200; 43/43 pages carry (239) 304-6229 and 0 carry 404-8505; JSON-LD first node `Organization` with no address/hours/geo; no "same phone" copy; `/sell/sterling-silver/` retitled "Antique Silver Tea Sets & Hollowware in Naples, FL"; NEJ links now deep (/estate-jewelry, /gold-services, /watch-buyers, /silver-services).
- **A.** `app/[locale]/estate-services/page.tsx`: one centred sentence under the guide line — EN "Clearing the whole house — furniture, art, porcelain, antique silver? Our sister shop, Naples Antiques and Estate Services, handles full estate contents." / ES equivalent + "(sitio en inglés)"; link `https://naplesantiquesllc.com/estate-services/` (new tab, followed). Title, meta, H1, JSON-LD, sitemap lastmod untouched.
- **B.** `netlify.toml`: the four naplesantiquesllc.com 301 rules + their comment block deleted; the DNS comment corrected (www = A 75.2.60.5, project renamed). `proxy.ts`: naplesantiquesllc.com hosts removed from `LEGACY_HOSTS` (`.co` kept).
- Docs: `DECISIONS.md` new top entry (sister-site separation rules); `CLIENTS.md`, `ARCHITECTURE.md`, the 08-01 `DECISIONS.md` domain entry updated.
- **Gate:** tsc 0 · lint 0 (3 known `<img>` warnings) · vitest 1544/1544 (154 files) · build 0 from a deleted `.next` (no Turbopack build cache). **Built-HTML diff, 80 non-product pages before vs after:** only `/estate-services` + `/es/estate-services` changed by the new `<p>`; gold-services / silver-services / spot-prices differ only in build-time live spot numbers (price feed unanswered during the second build) — not this change; every other page identical.
- After the push: curl `/estate-services` (sentence present), `.co` + `www` still one-hop 301, naplesantiquesllc.com still serves the antiques site.
- **Pre-push searchability sweep (owner: "10000% sure", 09-21 evening):** local `next start` of the staged build vs live production for ALL 204 sitemap URLs — title, meta description, meta robots, X-Robots-Tag, canonical, hreflang, H1, JSON-LD (prices/dates masked) and og:url IDENTICAL on 204/204; only difference = the new sentence + outbound link on `/estate-services` + `/es/estate-services`; gold/silver/spot-prices differ only by live spot numbers (feed unanswered during the local build; `spot-price.ts` revalidates every 300 s). robots.txt identical. Sitemap: production 204 vs new 202 = sold product #55 (Bill Tompkins coffee pot, SoldOut) correctly dropping out (`sitemap.ts:150` lists available only; live sitemap was a cached 03:12Z copy) — not this change. Proxy: `.co` + `www.co` × 4 paths (incl. query string) → one 301 to the same `.com` path. `netlify.toml` parses (tomllib), 38 redirects = 42 − the 4 removed; `.co/api/*` 200 carve-out still first. Antiques side: 202 NEJ legacy paths (+ trailing-slash variants + a sold product) each ONE 301 to a 200 NEJ page; its 43 pages self-canonical, no noindex, no hreflang to NEJ, 0 sentences copied from NEJ home/about; anodyneantiques.com still 301s. GSC: Manual actions "No issues detected" on both NEJ properties, Security issues "No issues detected".

## 2026-09-21 (2) — Sister-site risk audit: naplesantiquesllc.com (Naples Antiques and Estate Services) vs NEJ + dated baseline (read-only, nothing changed anywhere)

Owner asked for the antiques-site agent's audit before adding `naplesantiquesllc.com` to Search Console / a Change of Address from anodyneantiques.com / an eventual GBP. Full findings, evidence and baseline: `SEO_LEAD_AUDIT.md` → *"Sister-site … risk audit + baseline — 2026-09-21"*. Verdict **safe with changes**: NEJ is the only GBP/Maps listing for the phone and address; `naplesantiquesllc.com` was never a GSC property (only `.co` → `.com` Change of Address exists); but the antiques domain was NEJ's original domain — 89 of NEJ's 301 GSC-counted external links came through it and 58 NEJ paths + all `/shop/<product>` URLs now 404 there (redirect them back to NEJ from the antiques site); its `/sell/sterling-silver/` targets NEJ's best non-brand query (`/silver-services`, pos 8.9); no second GBP while the phone/suite are shared. Side findings: `naplesjewelrybuyers.com` (same phone, gold/jewelry territory, calls itself "Naples Estate Jewelry" in a snippet) ranked #3 for "sell gold naples fl" where NEJ was not on page 1 (one snapshot); GBP has an unrelated pending Google update (WhatsApp chat link); `naplesantiques.netlify.app` now 404s and nothing depends on it; NEJ cert valid on all four hosts to 2026-12-19. Dead code left for an approved cleanup: `netlify.toml` naplesantiquesllc host redirects + stale CNAME comment, `proxy.ts` `LEGACY_HOSTS` entries.

## 2026-09-21 — Google Ads first-morning read (read-only, no change in the account, no code change)

Owner: "a few hours since we started… I already see some clicks… use Chrome to check the status." Read in Chrome as info@naplesestatejewelry.com (authuser 4 → account 321-137-8976; ⚠️ a bare `ads.google.com/aw/campaigns` opens authuser 0 = the abandoned Smart-funnel shell 238-352-7909 — go through `nav/selectaccount?authuser=info@naplesestatejewelry.com`). Figures = all time up to ~09:30 ET 09-21; Google reporting lags a few hours.

- **Campaign** "NEJ Sellers - Search": $13.00/day, **Eligible (Learning)**. Totals: **17 impressions · 5 clicks · CTR 29.4% · avg CPC $1.82 · cost $9.08**. Conversions 0 (no tag by design; the "Get directions" goal is the empty placeholder).
- **Ad groups:** Estate and Inherited 5 impr / 2 clicks / $3.68 · Gold 6 / 1 / $1.84 · Coins and Bullion 4 / 1 / $1.80 · Silver and Flatware 2 / 1 / $1.76 · Spanish 0 / 0.
- **Review status — all passed:** 5 of 5 ads Eligible, strength Good; 6 of 6 sitelinks Eligible (Sell Estate Jewelry 7 impr / 2 clicks, Free Appraisal 6 / 1, Sell Silver 5 / 1, Read Our Reviews 4 / 0, Coins and Bullion, Sell Gold); 4 of 4 callouts Eligible (Local Naples Buyer, Paid Same Day, No Appointment Needed, Free Evaluation); call asset (239) 404-8505 Eligible, 0 phone impressions so far (it only shows 9–6); location asset = **6240 Shirley St Ste 104** via Business Manager, 9 impr / 1 click.
- **Search terms (all relevant sellers):** "where can i take old coins to be valued" (click), "where to sell gold near me" (click), "places to sell old coins" (2 impr), "coin verification near me", "sell gold naples fl" (2 impr), "the gold center naples" (1 impr, no click — a competitor's name; negative only on the owner's say), "best places to sell jewelry"; 3 clicks fall under Google's hidden "other search terms".
- Closes the TASKS "Claude, 09-21 or 09-22" items (ads out of review, first impressions, showroom location, sitelinks/callouts/call asset out of review).

## 2026-09-20 (15) — Lead forms: the confirmation now lands IN VIEW, says "Success!" with a check mark, and offers "Send another" + a call/text line; friendlier message at the rate limit — BUILT + dev-tested + STAGED, awaiting push (no SQL, no env vars)

Owner (after confirming the two iPhone checks — no-zoom and the 10-photo cap — both pass): "once it's successfully sent, they are brought down the page… the 'submission received' text is out of view… instead of 'Ok'… write something like thank you, or success!… give the users a button to make another submission… apply these fixes to all forms.. mock up changes first." Mockup (two options, real fonts + gold) shown in chat; owner chose **option B "Success!" + option A's "Need us sooner?" line**.

**Cause of the scroll problem.** A sent form is swapped for a panel a fraction of its height; the page collapses and the browser keeps its scroll offset, so the viewport ends up BELOW the panel. Reproduced on dev at 375 px: panel at −378…−89 px (above the screen), `scrollY` unchanged.

**Fix — one shared panel, three forms.** NEW `src/components/contact/FormSuccessPanel.tsx`, used by `EvalForm` (`/free-evaluation`), `MessageUsForm` (`/contact`) and `InquiryForm` (`/contact?item=…`). The Join the List window is untouched (own popup, own "You're on the list", no scroll problem).
- **Lands in view:** on mount `scrollIntoView({ block: 'center', behavior: 'auto' })` (centre also clears the sticky header), takes focus (`role="status"`, `tabIndex=-1`) so screen readers announce it, and re-checks ONCE after 450 ms — only moving if the panel is cut off — because a closing phone keyboard changes the visible area. ⛔ Deliberately NOT `smooth` and no `requestAnimationFrame`: the first version used a smooth scroll and did not move at all in a hidden preview pane (frames frozen) — the same class of failure a closing iOS keyboard causes by cancelling an animated scroll.
- **Looks:** gold check mark (`AppIcon check`) instead of the "OK" badge; heading **Success!** / ¡Listo!; small line "Submission received" / "Message sent" (Envío recibido / Mensaje enviado); each form keeps its own one-sentence body.
- **"Send another" / "Enviar otro"** (`outline-button`, `sync` icon): each form's `sendAnother()` clears its state and `scrollToFormStart` puts the top of the fresh form on screen (`scroll-mt-28` = 112 px, clear of the header). Eval + contact forms unmount their fields while the panel shows, so they return empty (photos too); the inquiry form's fields are controlled, so each is reset and the message goes back to "I'm interested in: <item>." Rate limits unchanged.
- **"Need us sooner? Call or text (239) 404-8505"** — Call → `TEL_HREF`, text → `smsHref()`, number → `TEL_HREF`, all from `contact-links.ts` (never the text-deals number). ES: "¿Nos necesita antes? Llame o envíe un texto al …".
- **Rate-limit message.** Testing hit the routes' limit (five 200s then HTTP 429) — proof "Send another" cannot be used to flood, and a gap: the forms answered 429 with "Failed to send. Please try again." NEW `src/lib/lead-form-errors.ts` (`LeadSendError`, `leadSendErrorMessage`): at 429 the form says "You've sent several in a short time. Please wait a few minutes, or call or text (239) 404-8505." (EN/ES); every other failure keeps its old wording.

**Dev check (preview pane; honeypot filled, so no lead was created):**

| Form | Width | Panel after send | "Send another" |
|---|---|---|---|
| `/free-evaluation` | 375×812 | 261–550 px, fully in view, focused (scrollY 10287 → 9648) | form top at 112 px; name, description, photos empty |
| `/es/contact` message | 375×812 | 262–550 px, fully in view; Spanish copy correct; no horizontal scroll | form top 112 px; fields + photos empty |
| `/contact?item=Test Gold Ring` | 375×812 | 282–531 px, fully in view, "MESSAGE SENT" | section top 112 px; name/phone empty, radio cleared, message back to "I'm interested in: Test Gold Ring. " |
| `/contact` message | 1280×800 | 276–525 px, fully in view | form top 112 px |

Screenshot of the real panel at 375 px matches the approved mockup. ⚠️ A desktop run WITHOUT an explicit size measured a 0×0 window (hidden pane) — discarded; always emulate a size.

**Tests:** NEW `lib/__tests__/form-success-panel.test.ts` (9): instant scroll + re-check and no `smooth`/rAF, status role + focus, Success + check and no "OK" badge in any form, Send another + call/text links from `contact-links`, each form's reset list, `scroll-mt-28`, and the 429 wording + wiring.

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>` warnings) · `npx vitest run` **1544/1544 (154 files)** · `npm run build` exit 0 from a deleted `.next`, no `.next/cache/turbopack/`.

**Also recorded:** owner confirmed on the iPhone — no auto-zoom on any field, and the 10-photo cap + red warning work on both forms (batch (9)+(10), live).

**After the push (owner, iPhone — the keyboard-closing case only a phone shows):** send each form → "Success!" is on screen without scrolling; "Send another" → empty form at the top of the screen.

**🟢 PUSHED 2026-09-20 late night** — owner: "pushed successfully, update docs and end session." Not production-checked by Claude (not asked — owner's standing rule). The iPhone check above stays open.

**Session close, 2026-09-20.** One long session: Apple + BBB citation checks → Google Ads planned lean (no site tag), account created through Business Manager, campaign "NEJ Sellers - Search" built, passkey blocker found, LIVE at $13.00/day ~4:19 PM, ads approved ~7 PM, all five ads raised to 15 headlines / strength Good, six sitelinks, auto-tagging off, schedule 24/7 → site: lead-form photo shrink + WebP (proven on production), phone contact bar (+ the desktop-visibility bug found and fixed the same day), Text links, `/bullion` buttons, 10-photo cap on both forms, sitewide iOS no-zoom rule, shared form success panel. Everything built today is pushed; entries (1)–(15) above are the record. Next dated work is in `TASKS.md` (ads check 09-21/22, first weekly report 09-27).

## 2026-09-20 (14) — Google Ads: ad schedule 7 AM–9 PM → 7 AM–midnight → **24/7** (two owner questions, minutes apart); status check; stale "improve your responsive search ads" card explained (no code change)

- **Status 10:07 PM ET:** campaign Enabled · "Eligible (Learning)"; all five ads **Eligible** (the evening's headline edits re-approved); 0 impressions / 0 clicks / $0.00 — expected: the ads cleared review ~7 PM, the schedule ended at 9 PM, it was a Sunday evening, and these keywords see 10–100 local searches a month. No billing or policy banner. Sitelinks (6), callouts (4) and the call asset still "Pending — under review" (assets are reviewed separately from ads; up to a business day) — until then ads can serve without them.
- **Owner's screenshot of the "Improve your responsive search ads … and by adding sitelinks" card:** stale. Opening it names only the Gold ad and shows that ad as **Good** with "Add more sitelinks" ticked; six sitelinks already exist (Google's form asks for six). Recommendation cards refresh about daily. Nothing to add.
- **Schedule change.** Owner: "i feel like a lot of people may be searching in the evening, up till about midnight?.. do you agree or disagree?" Agreed, and changed: Ad schedule → pencil → "All days 7:00 AM to **12:00 AM**" → Save; read back: Mondays … Sundays each "7:00 AM - 12:00 AM". Why: couch-time phone searches (many estate sellers are working-age children of residents); the 9 PM cutoff was designed around phone calls, but the goal is any contact and the form + Text link work at any hour; the **call asset keeps its own 9 AM–6 PM schedule**, so no late calls to voicemail; the $13.00/day cap is unchanged — with keywords this small the campaign is limited by search volume, not budget, so more hours = more chances, not more spend. Caveat: without site tracking only clicks-by-hour are visible, not which hours produce sellers; reversible in one click if late-night search terms look poor. (Google's note on the editor: saving replaces the schedule rows and resets their per-row stats — all zero anyway.)
- **Then 24/7, ~10:25 PM.** Owner: "we pay per click? why not just run 24/7?" Correct — cost is per click only, and the $13.00/day cap holds whatever the hours. The usual reasons to cut overnight do not bite here: the call asset has its own 9–6 schedule; "overnight steals daytime budget" only matters when the budget runs out, and this campaign is limited by search volume; the ads only reach people physically in Collier / Bonita Springs / Estero typing seller phrases, so a 1 AM searcher is still a local with something to sell, and the form + Text link work at any hour. Changed: Ad schedule → pencil → "All days **12:00 AM to 12:00 AM**" → Save; read back: **"Your ads are eligible to show all the time"**, grid filled for every hour, no schedule rows (= no restriction). ⚠️ To watch in the weekly reports: Maximize clicks prefers cheap clicks and overnight clicks are cheap — if spend drifts into the small hours (Segment → Hour of day) or late search terms look poor, trim back to 7 AM–midnight.

## 2026-09-20 (13) — Google Ads: the other four ads get four keyword headlines each — all five ads now 15 headlines, ad strength Average → Good (no code change)

Owner: "should we update the average ones? do what you recommend to strengthen all more."

Same treatment as the Gold ad in (12): each ad's editor lists its ad group's keywords; four headlines containing those phrases were added to the four free slots (11 → 15). Every one is a plain statement of what the business does, in Naples; nothing else in any ad was changed, and Google's own "Apply all" suggestions were not used. Editor read **Ad strength: Good** on each before saving; each save passed the policy check and returned to the Ads table.

| Ad group | Its keywords (from the editor) | Headlines added |
|---|---|---|
| Estate and Inherited Jewelry | sell jewelry · where to sell jewelry · sell estate jewelry · sell antique jewelry · jewelry buyers near me · estate jewelry buyers · sell inherited jewelry | Sell Estate Jewelry in Naples · Estate Jewelry Buyers Naples · Where to Sell Jewelry Locally · Sell Antique Jewelry in Naples |
| Coins and Bullion | sell gold coins · sell silver coins · sell bullion · coin buyers near me | Sell Gold Coins in Naples · Sell Silver Coins in Naples · Coin Buyers in Naples, FL · Sell Bullion in Naples |
| Silver and Flatware | sell silver · sell sterling silver · sell silver flatware · silver buyers near me · sterling silver buyers | Sell Silver Flatware in Naples · Sterling Silver Buyers Naples · Silver Buyers in Naples, FL · We Buy Sterling Silver |
| Spanish - Vender Oro | vender oro · compro oro · donde vender oro · vender joyas · compra de oro cerca de mi | Dónde Vender Oro en Naples · Vender Joyas en Naples · Compra de Oro en Naples · Compro Oro en Naples |

**Read back from the Ads table afterwards:** campaign Enabled · "Eligible (Learning)"; all five rows "+12 more" (15 headlines) and **Eligible**; strength **Good** on Estate, Coins, Gold and Silver, "Pending" (recalculating; Good in the editor) on Spanish. "Excellent" would need Google's own suggested wording and pinning changes — not worth chasing; ad strength is Google's diagnostic, not what decides whether an ad shows.

Method (repeatable): Ads → hover the row → `find` the "Edit this Ad … finalUrls: <page>" pencil → click its ref. The editor already shows some empty headline slots; click "+ Headline" only until four empty inputs whose NEAREST counter reads "/ 30" exist; fill exactly those with the native value setter + `input`/`change`; wait ~5 s and read the strength label; confirm no value landed in a counter-less input; `find` "Save ad" → click → ~16 s for the policy check and the return to the table. Row positions from `getBoundingClientRect` must be multiplied by 0.6125 on this 2560 px screen to get click coordinates.

## 2026-09-20 (12) — Owner PUSHED + deployed batch (9)+(10) (photo cap 10 + sitewide no-zoom); Gold ad gains four keyword headlines → ad strength Average → Good (no code change)

Owner: "pushed and deployed latest batch... did you update the gold ad?" — it had NOT been updated (the four headlines were only proposed in entry (11), waiting for a yes); the question was taken as the yes and the edit made at once.

- **Gold ad (ad group Gold, account 321-137-8976):** headlines 11 → **15**. Added: **We Buy Gold in Naples · Gold Buyers in Naples, FL · Where to Sell Gold in Naples · Sell Gold Jewelry in Naples.** The last one differs from the proposal ("Sell Your Gold Jewelry Today") on purpose: the editor lists the group's keywords — "gold buyer", "sell gold", "we buy gold", "sell gold jewelry", "cash for gold", "where to sell gold", "sell scrap gold" + 3 — and the new wording contains "sell gold jewelry" exactly. Editor read **Ad strength: Good** ("include popular keywords" ticked) before saving; after "Save ad" → policy check → Ads table: Gold row "+12 more", status **Eligible**, strength "Pending" (recalculating). Google's own "Apply all" suggestions (remove "Sell Gold in Naples, FL", add "We Buy Gold Near You" etc.) were NOT used. Nothing else in the ad changed (4 descriptions, paths, final URL).
- **Seen on the Ads table:** all five ads are **Eligible** (approved), and all five were rated "Average" — the recommendation card had only named Gold. Offered to the owner: the same four-keyword-headline treatment for Silver and Flatware, Estate and Inherited Jewelry, Coins and Bullion and the Spanish ad (each has 11 of 15 headlines).
- Method: Ads → hover the row → pencil; "+ Headline" ×4; the new slots are the EMPTY inputs whose nearest counter reads "/ 30" (inputs 15–18 here) — five more empty inputs below them have no counter (URL options) and must not be filled; native value setter + `input`/`change`; read `Headlines n/15`-style counters and the strength label before saving.
- **Site:** owner reports batch (9)+(10) pushed and deployed. Not production-checked by Claude (not asked). Open: the owner's iPhone checks in `TASKS.md`.

## 2026-09-20 (11) — Google Ads: ads APPROVED (campaign "Eligible (Learning)"); optimization score 96.7% explained; three spend-expanding recommendations dismissed; tracking options priced for the owner (no code change)

Owner: "it says we have an optimization score of 96.7%.. anything to improve that? also how hard / disruptive would it be to add tracking?"

- **Status ~7 PM ET:** campaign row reads **"Eligible (Learning) — Bid strategy learning"** — the ads left review about 2.5 hours after go-live. 0 impressions yet.
- **Recommendations page had four cards.** Three were DISMISSED as "not relevant for my business" because each undoes a deliberate setting: *Create a Performance Max campaign*, *Use Display Expansion*, *Opt in to Google Search Partner Network*. ⛔ Their cards carry a one-click **Apply** — never click it. Verified afterwards: Networks = "Google Search Network" only; change history's newest entry is still the 6:41 PM sitelinks. The score stayed 96.7%, so those three were worth nothing to it.
- **The whole 3.3% is one item:** the **Gold** ad's strength is "Average" (the other four are not flagged) — Google's only unticked box is "include popular keywords in your headlines": of its 11 headlines only "Sell Gold in Naples, FL" contains a searched phrase. Proposed to the owner (4 of the 4 free headline slots, each a keyword the ad group already targets, each true of the business): **We Buy Gold in Naples · Gold Buyers in Naples, FL · Where to Sell Gold in Naples · Sell Your Gold Jewelry Today**. Not applied — ad wording is the owner's approval. The score is Google's own to-do list, not a quality grade; 100% is not a goal.
- **Tracking, as answered:** (A) today, no site code: clicks, cost, search terms, calls from the ad's call button, directions taps. (B) **Lead-source label, first-party** — a `src` tag on the ads' landing URLs, remembered for the visit in `sessionStorage` and sent with the form, so the lead email / Admin → Inquiries says "came from a Google ad": no Google script, no cookie, no banner change, no CSP/privacy edits, ranking pages untouched (canonical already handles a query string); ~1–2 hours + one push; tells the OWNER which form leads came from ads, tells Google nothing. (C) **Full Google tag** with conversions (form sent, call / text / directions taps): third-party script (PageSpeed mobile is already ~79), the one-button cookie notice must become a real accept / decline, CSP + privacy + cookie-page edits, auto-tagging back on; about a day + careful testing; SEO-neutral but the most visible change, and at $13/day Google's bidding has too little data to use it. Walk-ins — the strongest channel — are untrackable by any of them except asking "how did you find us?". Recommendation: nothing now; read two to four weeks of data first; if any, (B).

## 2026-09-20 (10) — iOS no longer auto-zooms when a field is tapped — ANYWHERE on the site: one sitewide 16px rule for touch screens — BUILT + dev-tested + STAGED with (9), awaiting push (no SQL, no env vars)

Owner: "we applied a fix to the 'join the list' modal… that stopped iOS from auto-zooming… let's apply that fix on mobile everywhere there's an input field."

**What the earlier fix was.** iOS Safari zooms the page when a focused field's text is under 16px and never zooms back. `.form-field` is 14px. The 09-02 (admin listing editor) and 09-15 (Join the List) fixes were each a scoped `@media (hover: none) { … font-size: 1rem }` rule in `globals.css`.

**Now one sitewide rule** (`globals.css`, directly above those two, which are kept — harmless and documented where they were needed):
`@media (hover: none) { :is(input, select, textarea):not([type='checkbox'], [type='radio'], [type='range'], [type='file'], [type='hidden']) { font-size: 1rem !important; } }`
- `hover: none` = phones and tablets; **desktop keeps the 14px look** (measured: 14px at 1024 px).
- Unlayered so Tailwind `text-xs`/`text-sm` cannot win; `!important` because a plain element rule loses to `.form-field` (specificity) and to inline `style={{ fontSize }}` — the checkout discount-code box is 13px inline. One property, and the only way a single rule also covers fields written later (public AND admin).
- ⛔ Not done with `maximum-scale` / `user-scalable=no` — iOS ignores it for this and it breaks pinch-zoom accessibility (`DECISIONS.md`, "Accidental zoom").

**Measured on dev, phone emulation 375 px (`(hover: none)` matched), every field before → after, by deleting the rule through the CSSOM and re-measuring:** `/contact` name / email / phone / location / message 14 → 16 · `/free-evaluation` description / name / phone / email / location 14 → 16 · `/shop` search 14.4 → 16, sort 12.48 → 16, per-page 13.12 → 16, the seven filter-drawer selects 13 → 16, the two price boxes 13.12 → 16 · `/order-lookup` both 14 → 16 · `/unsubscribe` 14 → 16 · homepage Join the List text + tel 16 (already). **No field anywhere was above 16px, so nothing was shrunk; no page gained horizontal scroll; the shop toolbar and filter drawer still fit** (selects 309 px wide, right edge 342 of 375). The blank band in the filter-drawer screenshot is the year/era strip not yet painted in the preview pane — 186 px with AND without the rule, not caused by it. Account sign-in / sign-up were not opened in the pane (real Turnstile crashes it) and checkout needs a cart — both are covered by the rule being global, and the rule was confirmed in the production CSS build: `:is(input,select,textarea):not([type=checkbox],…){font-size:1rem!important}`.
- Cosmetic note: on a phone the shop's "Inventory order" sort label and the field text now read a little larger than before. That is the fix itself (16px is the threshold).

**Tests:** NEW `lib/__tests__/ios-input-zoom.test.ts` (5): one sitewide rule under `(hover: none)`, `!important`, the five no-text input types excluded, brace depth 0 (not inside `@layer`), and no `userScalable`/`maximumScale` in either layout.

**Gate (covers (9) + (10)):** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>` warnings) · `npx vitest run` **1536/1536 (153 files)** · `npm run build` exit 0 from a deleted `.next`, no `.next/cache/turbopack/`.

**After the push (owner, iPhone — the only real proof; desktop Chrome cannot reproduce iOS's zoom):** tap into a field on `/contact`, `/free-evaluation`, the shop search and a filter, checkout's discount code, and an admin form — the page must not zoom.

## 2026-09-20 (9) — Lead forms: ONE photo cap (10) on both forms, stated up front, red warning when more are picked — BUILT + dev-tested + STAGED, awaiting push (no SQL, no env vars)

Owner's phone test of the pushed photo fix: "when i tried to send 11 photos from the contact page only 6 came through, and from the free appraisal page only 10 of the 12 came through… allow 10 from both but notify the customer of that cap, and alert them in red that only the first 10 will send." Then: "check all forms if we have more."

**Cause (exactly matches the numbers).** The two routes each carried their own cap and applied it silently: `api/contact-message/route.ts` `MAX_FILES = 6`, `api/inquire/route.ts` `MAX_FILES = 10`, both `.slice(0, MAX_FILES)`; neither form mentioned a limit. The 09-20 shrink fix made large sets arrive at all, which is what exposed the silent trim. (The photo fix itself worked on the phone: 10 camera photos went through in one request.)

**All public forms checked:** only two take files — `EvalForm` (`/free-evaluation` → `/api/inquire`) and `MessageUsForm` (`/contact` → `/api/contact-message`). `InquiryForm` (product inquiry) posts text only; the only API routes that read uploads outside admin are those two.

**Fix.**
- NEW `src/lib/lead-photo-limits.ts` — `LEAD_PHOTO_MAX = 10`, `capLeadPhotos`, `isOverLeadPhotoCap`, `leadPhotoCapHint`, `leadPhotoCountLabel`, `leadPhotoOverCapMessage` (EN/ES). No browser or server APIs, so forms AND routes import the same number; both routes now read `const MAX_FILES = LEAD_PHOTO_MAX`.
- NEW `src/components/contact/LeadPhotoCount.tsx` — the line under the picker, shared by both forms: "3 photos selected", or in red with `role="alert"`: **"You selected 12 photos. Only the first 10 will be sent."** / "Seleccionó 12 fotos. Solo se enviarán las primeras 10." Replaces the two hand-written count lines.
- Both forms state the cap before anything is picked: the helper line gains "— up to 10 photos" / "— hasta 10 fotos". (That is the only visible-text change on `/free-evaluation`; title, H1, copy, JSON-LD untouched.)
- `lib/lead-photo-prep.ts` — `prepareLeadPhotos` keeps only the first 10 images before shrinking, so a phone does not encode and upload photos the server would discard, and the size tiers work on the real count.

**Dev check (preview pane, 375 px):** `/free-evaluation` — hint shown; 3 picked → "3 photos selected"; 12 picked → red warning (`rgb(186, 26, 26)`, `role=alert`), no horizontal scroll; submit (honeypot filled, so no lead) posted **10 files, pick-1 … pick-10, 1.61 MB, HTTP 200**. `/contact` — hint shown; 11 picked → red warning; posted **10 files, last = pick-10, HTTP 200**. The server-side cap is not exercised by a honeypot submit — it is pinned by the unit test.

**Tests:** NEW `lib/__tests__/lead-photo-limits.test.ts` (9): the number, first-ten-in-order, both languages, both routes import the constant and hold no number of their own, both forms state the cap and use the shared line, red + `role=alert`, prep caps before shrinking.

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>` warnings) · `npx vitest run` **1531/1531 (152 files)** · `npm run build` exit 0 from a deleted `.next`, no `.next/cache/turbopack/`.

**After the push (owner, phone):** pick 11+ photos on `/contact` → red line, 10 arrive; same on `/free-evaluation`.

## 2026-09-20 (8) — Google Ads: auto-tagging OFF (owner's yes), two more sitelinks (six total); Google's "sitelinks are missing" tip explained; 🔴 owner must accept Google's new Call and Messaging Ads Terms (no code change)

Owner: "yes turn auto-tagging off, if you recommend it… also google is saying sitelinks are missing from this campaign.. should we add them?"

- **Auto-tagging → No** (Admin → Account settings; read back "No"). Recommended because the site carries no Google tag, so the `gclid` parameter did nothing except make every ad click a unique URL — which misses the CDN's cached copy of the page (slower first load for exactly the visitors being paid for) and puts a tracking parameter on a site whose owner does not want ad tracking. Google Ads' own reporting (clicks, cost, calls from the ad, directions, search terms) is unaffected. Reversible in one click if conversion tracking is ever wanted.
- **"Sitelinks are missing from this campaign"** — the four sitelinks from entry (5) ARE attached at campaign level; they read "Pending — under review", and Google's recommendation only counts approved ones, so the tip is stale and clears on approval. Google's form does say "to maximize performance, add 6 or more", so two were added, both to existing pages used as they are: **Sell Estate Jewelry** → `/estate-jewelry` ("One piece or a whole estate" / "Free evaluation, no pressure") and **Coins and Bullion** → `/bullion` ("Gold and silver coins and bars" / "Free evaluation while you wait"). Six sitelinks, all pending review. Watches and diamonds stay held back, as in the approved proposal.
- 🔴 **Owner action:** a new account-wide banner — "New Call and Messaging Ads Terms … You will need to review and accept these terms in order to create and edit call ads and call assets" (Account settings also shows "Click-to-Call terms: Not accepted yet"). The call asset (239) 404-8505 already exists, but it cannot be edited — and may stop being eligible — until the terms are accepted. Accepting legal terms is the owner's click: the orange **Fix it** button on the banner. Claude did not click it.
- **Later 09-20 — owner accepted; nothing left to do.** Account settings now read "Click-to-Call terms: **Accepted**" (row opened: "Terms of Service have been accepted"), "Lead form ads terms: Accepted", and "Data protection contacts: christopher surette". The orange banner is STILL shown, but it is an announcement ("the new terms will go into effect soon"): its "Fix it" only opens Account settings, where everything acceptable is accepted, and the bell holds nothing but a Performance Max upsell. If Google publishes the new terms later it will ask again — owner's click then. Owner also approved the two new sitelinks' wording. Assets page: 6 sitelinks · 4 callouts · call asset all "Pending — under review"; the "sitelinks are missing" tip is gone.

## 2026-09-20 (7) — Lead-form photo fix PROVEN on production (5 photos, 9.58 MB → 0.80 MB → five `.webp` objects); 🔴 phone contact bar was showing on DESKTOP — fixed + dev-verified + STAGED, needs a push (no SQL, no env vars)

Owner: "do the test form 5 photos for me, there are random pics to use in /pictures on the computer."

**Photo test (production, owner's Chrome, `naplesestatejewelry.com/free-evaluation`).** Five rack-card PNGs from the owner's Pictures folder, 1.84–2.02 MB each, **9.58 MB total — well over Netlify's 6 MB request cap**, i.e. a submission that would have failed before the fix. (The upload tool cannot read the Pictures folder, so the five files were copied to the session scratch folder, used, and deleted.) Form filled as an obvious test ("TEST Photo Upload (Claude)", "TEST — please ignore…", the business's own phone and email, Naples, contact by email). A `window.fetch` wrapper recorded what the page actually posted to `/api/inquire`: **five `image/jpeg` files, 125–183 KB each, 800,299 bytes total** → **HTTP 200 in 5.5 s** → "Submission received!". Storage (read-only list of `product-images/inquiries/`, service key, no values printed): five new objects at 20:29:01–04Z, all **`.webp` / `image/webp`, 85–130 KB, `max-age=31536000`**; the previous objects in that folder (09-07) are `.jpeg` — the server-side WebP step is new and working. One real test lead now sits in Admin → Inquiries and one notification + one confirmation email went out (only the owner can delete the lead). The owner's own iPhone test is still worth doing once — WebKit's canvas path is the one a desktop Chrome cannot exercise.

**🔴 Bug found during that test: the phone contact bar rendered on desktop.** Live page at 2560 px: `[data-mobile-contact-bar]` computed `display: flex`, 57 px tall, although the element carried `md:hidden`. Cause: `.mobile-contact-bar { display: flex }` in `globals.css` is an unlayered rule, and unlayered CSS always beats Tailwind's layered utilities. It shipped because the bar was only ever checked at phone widths — Claude's miss. Effect while live: a Call · Text · Directions strip along the bottom of the ten seller sections on desktop (links work; nothing is covered except the last 57 px of the footer, since the body padding is phone-only). No SEO effect (same HTML either way).
- Fix: `globals.css` — the base rule is now `display: none`, and `display: flex` moved inside the existing `@media (max-width: 767.98px)` block. `MobileContactBar.tsx` — the useless `md:hidden` class removed, header comment says why. `mobile-contact-bar.test.ts` — no longer trusts the utility: asserts the base rule is `display: none`, that no base `display: flex` exists, and that the phone query turns it on.
- Dev check (preview pane, `/gold-services`): 1024 px → `display: none`, body padding 0 · 375 px → `flex`, 57 px, flush to the bottom, body padding 56 px, CALL · TEXT · DIRECTIONS · 768 px → `none`.
- **Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>` warnings) · `npx vitest run` **1522/1522 (151 files)** · `npm run build` exit 0 from a deleted `.next`, no `.next/cache/turbopack/`.

**🟢 DEPLOYED + production-verified the same evening (owner: "pushed and confirmed it's fixed, but double check all affected production pages").** Owner's Chrome, 2560 px, `naplesestatejewelry.com`:
- **Every page that carries the bar — all 46 sitemap URLs in the ten seller sections (EN + ES, incl. the guides and the `/sell/[city]` pages):** HTTP 200, bar present in the HTML, class is exactly `mobile-contact-bar` (the new build — no `md:hidden`). **11 pages that must NOT carry it** (`/`, `/es`, `/shop`, `/es/shop`, `/card`, `/kittcard`, `/contact`, `/es/contact`, `/reviews`, `/about`, `/spot-prices`): bar absent. 57 of 57 as expected.
- **The one live stylesheet that mentions the bar** (`1_p3a3-i6xamt.css`): base rule `display:none`; the only `display:flex` for it sits inside `@media (max-width:767.98px)`.
- **Rendered result on 15 real page loads at 2560 px** (ten section roots + `/es/gold-services`, `/es/bullion`, `/sell/naples`, `/gold-services/gold-marks`, `/es/estate-services/selling-inherited-jewelry`): computed `display: none` on every one; ES labels Llamar · Texto · Llegar. (Two first read "absent" — the check ran before the DOM was parsed; re-read after load: present, `none`.) Homepage: no bar, body padding 0.
- Phone width could not be emulated in the owner's maximized Chrome (site iframes are refused by its own frame headers; the window would not shrink) — phone side rests on the stylesheet rule above, the dev check at 375 px, and the owner's own phone confirmation.
- Rest of the batch, same pass: `/bullion` + `/es/bullion` hero shows FREE APPRAISAL / TASACIÓN GRATUITA + CALL / LLAMAR (239) 404-8505, no horizontal scroll; one `sms:2394048505` link outside the bar on `/sell/naples`, `/es/sell/naples`, `/free-evaluation`, `/es/free-evaluation`, `/`, `/es`; no toll-free number in any `tel:`/`sms:` href; titles unchanged and no robots meta on the eleven pages read.

## 2026-09-20 (6) — Google Ads campaign "NEJ Sellers - Search" is LIVE at $13.00/day on the owner's word (no code change)

Owner: "billing added, go."

Before the switch: the red "Your account cannot show ads — enter your billing information" banner was gone (the owner added the payment method; Claude never saw or touched billing). **2026-09-20 ~4:19 PM ET** Claude set campaign 24265714239 (account 321-137-8976) from Paused to **Enabled** — the single change made. Read back afterwards: campaign row green · "Pending" (ads still in Google's review — normal; serving starts when they are approved) · budget $13.00/day · "Total: Account $13.00/day". Ad groups: Gold, Silver and Flatware, Estate and Inherited Jewelry, Spanish - Vender Oro = "Pending — all ads under review"; **Coins and Bullion still "Paused"** (its own switch — stays off until the site push gives `/bullion` its hero buttons). Every other setting is as recorded in entry (5); nothing else was edited. The Campaigns page still lists "Drafts in progress: 1" — a leftover of the wizard; a draft cannot serve or spend, left alone.

**Later 09-20 — Coins and Bullion ad group ENABLED.** Owner: "pushed the site batch, enable coins and bullion." (The batch = photo fix + phone contact bar + Text links + `/bullion` hero buttons; per the owner's standing rule Claude did not check production.) Ad group set from Paused to Enabled — the only change; row reads "Pending" like the other four. All five ad groups are now on; the budget is still the single shared $13.00/day.

**What to expect:** $13.00/day is an average — Google may spend up to 2× on a single day but not more than ~$395 in a month (30.4 × $13). Max $6.00 a click. First impressions only after ad approval (usually within one business day).

**Weekly reports (owner's rule, first month):** 09-27 · 10-04 · 10-11 · 10-18 (week 4 = keep, adjust or stop). Each: spend, clicks, calls from the ad, directions taps, search-terms sweep → new negatives. Dates in `TASKS.md`.

## 2026-09-20 (5) — Google Ads campaign "NEJ Sellers - Search" fully BUILT and left PAUSED (owner approved $13/day, the wording, Spanish); passkey was the blocker; nothing can spend — no payment method, campaign paused (no code change)

Owner: "go with $13, wording is good, include spanish."

**The blocker and its cause.** Budget, keyword and ad saves kept raising "Confirm it's you" and were rejected even after the owner confirmed (four passes; the batch mutate call answered HTTP 200 but nothing persisted, and no Publish button rendered while "Changes failed to save" showed). Root cause: Google Ads → Admin → Access and security → Security tasks → **"Create a passkey to authorize sensitive actions"** — the info@ login had none. The owner created the passkey and clicked "Update allowed domains" (naplesestatejewelry.com kept as Allow); saves went through at once, without the "1 to 2 days to pair" wait Google warns about. The ad blocker was NOT the cause. ⛔ Claude never clicked "Confirm it's you", never touched the passkey, the extension or pop-up settings — all owner actions.

**What exists now (account 321-137-8976, campaign ID 24265714239), every line read back from the saved campaign after the build:**
- Status **Paused** · Search campaign · **Google Search Network only** (Search Partners and Display unticked) · budget **$13.00/day** · bidding **Maximize clicks, max CPC $6.00**.
- Locations: **Collier County + Bonita Springs + Estero**, location option **"Presence: people in or regularly in"** (not the "presence or interest" default). Languages **English and Spanish**. Ad schedule **all seven days 7:00 AM – 9:00 PM**.
- **AI Max off · text customization and final URL expansion off · automatically created assets off · broad match keywords off** · no Dynamic Search Ads set up · no brand lists · start date 09-20, no end date.
- Conversion goal "Get directions" = an empty placeholder Google's wizard forces (chosen "set up manually using code after"; no code exists and none goes on the site). Enhanced conversions unticked. Google's post-publish "Set up with a Google Tag" page skipped.
- **55 campaign-level negative keywords** (the proposal's list: price / spot / chart · buy / for sale · IRA / invest · jobs · pawn / loan · plated / costume · repair / sizing · scrap yard / refinery · competitor names · Italy).
- **Five ad groups, phrase match, one responsive search ad each (11 headlines, 4 descriptions, wording from the approved proposal, claims only from existing site copy, no phone number in ad text):** Gold → `/gold-services` (created as "Ad group 1", renamed) · Silver and Flatware → `/silver-services` · Estate and Inherited Jewelry → `/estate-jewelry` · **Coins and Bullion → `/bullion` — ad group PAUSED on its own** (so it stays off when the campaign is enabled; enable it only after the site push that gives `/bullion` its hero buttons) · Spanish - Vender Oro → `/es/gold-services`. Google pre-filled AI keywords, headlines and sitelinks in every new ad group; all were replaced / removed.
- **Campaign-level assets:** sitelinks Free Appraisal → `/free-evaluation` · Sell Gold → `/gold-services` · Sell Silver → `/silver-services` · Read Our Reviews → `/reviews` (two description lines each); callouts Free Evaluation · No Appointment Needed · Paid Same Day · Local Naples Buyer; **call asset (239) 404-8505, all days 9:00 AM – 6:00 PM**, call reporting on (Google shows a forwarding number in the ad; the site and Business Profile number are untouched), conversion action = account default. All "Pending — under review" (normal). **Location asset** = account-level "Business Manager: Naples Estate Jewelry — all locations"; the per-location list under it was still empty on the day the link was made → re-check.
- Every final URL is an existing page, used exactly as it is. No site file was touched for the ads.

**Method notes for next time.** Open a draft from Campaigns → Drafts → Finish (a hand-built draft URL gives "Something went wrong"; a hand-built `/aw/adgroups/new` URL gives 404 — use the "+" on the Ad groups page). Asset forms DO open by URL: `/aw/adextensions/new?campaignId=…&placeholderType=1` (sitelink) · `17` (callout) · `2` (call). Inputs: JS native value setter + `input`/`change` events (the counters confirm); in a NEW ad group wait ~25 s for Google's AI pre-fill to finish, or it overwrites the fill and leaves a stray value in an unlabeled input. Time pickers: click the field, then `find` the option and click its ref. There is no "create paused": publish, then pause within the minute (no payment method = it could not have served anyway). Reading the settings page: the text loads lazily — scroll first.

**Owner next:** add the payment method (Billing → Settings; look at Billing → Promotions for the "$500 after $500 spend" credit — owner's call, never a reason to raise the budget). Say "go" → Claude enables the campaign at $13.00/day. Optional: auto-tagging off. Push the staged site batch → then the Coins and Bullion ad group can be enabled. Weekly report for the first month once live.

## 2026-09-20 (4) — Google Ads account CREATED via Business Manager (321-137-8976, under info@naplesestatejewelry.com); settings verified, Business Profile auto-linked, local keyword research + organic check done, PROPOSAL delivered for approval — nothing built, nothing can spend (no code change)

**How the account came to exist.** The owner wanted ads and the Business Profile under ONE login, info@naplesestatejewelry.com. The Business Profile Owner invite to that address never reached its inbox (twice; pending entries offer only "Cancel invitation"). The profile turned out to live inside a Google **Business Manager** organization "Naples Estate Jewelry" (om-6664439942685358256). On the owner's word ("go into the organization and add it there.. i own both emails") Claude sent a super-admin invitation from info@surettesystems.com; that email ("Invite to manage apps for Naples Estate Jewelry", businessmanager-noreply@google.com) arrived in under a minute and the owner accepted it. As info@: Business Manager → Apps and services → **Add service → Google Ads → New account** ("automatically linked to Business Manager"; name / country / time zone / currency only) — the owner completed that form. No Smart-campaign funnel, no billing screen, no 404. The half-made shell 238-352-7909 under info@surettesystems.com is abandoned (cannot spend).

**Verified in the new account (read-only; NO setting was changed):** Campaigns (0), Expert Mode UI; Admin → Account settings: Account **Active**, Time zone **(GMT-04:00) Eastern Time**, Auto-tagging Yes, **Call reporting on**, **Auto-apply turned off**; Tools → Data manager: Business Manager ✓ 1 linked, **Google Business Profile ✓ 1 linked** ("Business Manager: Naples Estate Jewelry · 1 location · Used in location asset · Linked"), Google Merchant Center ✓ 1 linked. No payment method.

**Keyword Planner** (plan "Plan from Sep 20, 2026"; locations Collier County + Naples + Bonita Springs + Estero; Sep 2025 – Aug 2026; ranges only, because the account has no spend): every seller keyword 10–100 searches/month locally ("sell broken gold", "sell inherited jewelry" 0–10). Top-of-page bids low–high: sell gold $3.98–$16.71 · gold buyers near me $3.50–$13.30 · sell gold near me $1.65–$10.24 · where to sell gold $2.90–$9.76 · we buy gold $6.30–$24.23 · jewelry buyers near me $3.49–$11.47 · silver buyers near me $2.27–$5.44 · coin buyers near me $1.22–$4.15 · sell rolex $4.67–$42.07. No bid data (nobody advertising locally) on sell silver flatware / sell sterling silver / sterling silver buyers / sell estate jewelry / sell inherited jewelry / sell gold coins / sell bullion. Controls: gold price 1K–10K, pawn shop 100–1K → negatives. ⚠️ The planner's Forecast tab silently resets its location to United States and includes every saved keyword — its "$0.14 CPC" was driven by "gold price" and was discarded.

**Organic check (GSC `.com` URL-prefix property, 3 months, US, 655 queries read from the DOM):** 330 seller-intent queries → top 3: 30 queries / 38 impressions / 4 clicks; page 1: 100 / 225 / 1; page 2: 41 / 124 / 1; deeper: 159 / 1,063 / 0. "sell gold near me" 7.4, "gold buyers near me" 7.7, "sell gold" 9.0, "sell silver near me" 9.4, "sell my silver" 63.1, "sell bullion" 43.8, "estate jewelry buyers" 72.3 (219 impressions, 0 clicks). Brand "naples estate jewelry" position 2.0, 39 clicks. Reading: the web listing earns almost nothing on seller queries; visibility comes from the Business Profile map pack, and an ad sits above the pack — so the "don't pay for what we already get" rule bites only on the BRAND name (not bid). Caveat: GSC positions are US-wide averages; a Naples searcher sees better "near me" positions.

**Proposal (artifact, private):** https://claude.ai/artifact/J7KQwYDbLyiEu8X8opQM4t — one Search campaign (no Display / Partners / PMax), presence-only geo (Collier County + Bonita Springs + Estero), EN + ES, ads 7 AM–9 PM with the call asset 9–6, Maximize Clicks with a $6 CPC ceiling, phrase + exact only; ad groups Gold → `/gold-services`, Silver & flatware → `/silver-services`, Estate & inherited → `/estate-jewelry`, Coins & bullion → `/bullion` (enable only after the push that gives that page its hero buttons), optional Spanish → `/es/gold-services`; held back: diamonds, watches, the brand name; negative list; location + call assets, sitelinks, callouts; RSA headlines/descriptions built only from existing site copy. ⛔ The handoff's "we only buy" angle was DROPPED — untrue, the site sells estate jewelry. ⛔ No phone number in ad text (Google policy) — the call asset carries it. Budget choices $10 / **$13 (recommended)** / $16 a day; expected ~$3–5 a click → ~80–130 clicks a month at $13. Optional: turn auto-tagging off (no site tag → `gclid` does nothing; clean cached URL for ad visitors).

**Owner next:** pick the daily number, approve/edit the ad wording, Spanish yes/no, add the payment method (Billing → Settings; check Billing → Promotions for the $500 credit). Then Claude builds the campaign PAUSED; live only on the owner's go.

## 2026-09-20 (3) — Real Text links where the site says "call or text" + the `/bullion` hero button pair — BUILT + dev-verified + STAGED with the (2) batch, awaiting push; Google Ads account state read (no SQL, no env vars)

Owner: "yes on the other two changes, and then use chrome to start the ads setup for me."

**Text links.** NEW `src/components/cta/TextUsLink.tsx` (plain anchor, no client directive; number from `contact-links.ts`; `opening="seller"` prefills the seller line, default is an empty message). Existing wording and the existing call links are untouched; the text link is added beside them:
- `sell/[city]/page.tsx` showroom block — third pill "TEXT US" / "ENVIAR TEXTO" (seller opening).
- `free-evaluation/page.tsx` "You'll Deal Directly With Chris" — outline pill "Text Chris" / "Texto a Chris" (seller opening).
- `(home)/page.tsx` owner block (far below the hero; hero untouched) — text link "Send a text →" / "Enviar un texto →" (empty message: mixed audience).
- `components/shop/ProductTrustSections.tsx` Payment Options — the word "text" / "envíe un mensaje" becomes the link; the sentence reads exactly as before (empty message: shoppers, never the seller line).
- `components/layout/SiteHeader.tsx` phone MENU panel — two rows after the language link: "Call (239) 404-8505" and "Text Us" (`TEL_HREF`, `smsHref()`), both close the panel. The pixel-budgeted header ROW is untouched.

**`/bullion` hero.** The standard pair (`DECISIONS.md` → *"Hero buttons on the buy-side landers include the phone"*): FREE APPRAISAL → `/free-evaluation` + CALL (239) 404-8505 in the on-dark outline style + `phoneHoursLabel`. Eyebrow, H1 and paragraph untouched.

**Organic-safety proof (built HTML vs the (2) build, EN + ES, 16 files):** `/gold-services`, `/silver-services`, `/estate-jewelry`, `/sell`, `/sell/fort-myers` — head, H1, JSON-LD, hreflang and visible text IDENTICAL, nothing added. Nothing was REMOVED on any page. Added visible text only: `/sell/naples` "TEXT US" / "ENVIAR TEXTO"; `/bullion` "FREE APPRAISAL CALL (239) 404-8505 Calls answered 9 AM – 6 PM, every day" (+ ES); homepage "Send a text" / "Enviar un texto". (The menu rows render only when the menu is open, so they are not in the static HTML.)

**Dev check (preview pane, 375×812):** `/bullion` buttons 153 px + 202 px, centred, no clipping, no horizontal scroll, hours line below; `/es/sell/naples` row = CÓMO LLEGAR · LLAMAR O TEXTO (239) 404-8505 · ENVIAR TEXTO with `sms:2394048505?&body=Hola, tengo algo que quisiera vender. Le envío fotos: `; menu rows "LLAMAR (239) 404-8505" → `tel:2394048505` and "ENVIAR TEXTO" → `sms:2394048505`, 343 px, no clipping.

**Tests:** NEW `lib/__tests__/text-us-links.test.ts` (8): number source, no client directive, each spot keeps its wording + its `tel:` link and gains the text link, shoppers never get the seller line, menu rows present and no new header-row button, `/bullion` pair + untouched headlines. `phone-hours.test.ts` (exactly 2 `tel:` on gold/silver) still green — those pages were not touched.

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>` warnings) · `npx vitest run` **1522/1522 (151 files)** · `npm run build` exit 0 from a deleted `.next`, no Turbopack build cache.

**Google Ads (read-only, owner's Chrome):** a Google Ads account shell ALREADY exists — **238-352-7909, "Setup in progress", under the Google login info@surettesystems.com** (the only account on that login). It was opened from the Business Profile panel (`subid … gmb_aw_map_rec`) and is parked inside the **Smart campaign sign-up funnel** at "Where should people go after clicking your ad?" — that step has NO "Switch to Expert Mode" link, and `/aw/signup/expert` redirects straight back to it. Finishing that funnel creates a Smart campaign and asks for billing — the path the plan avoids. Google also shows "Turn off ad blockers" on that browser. Nothing was clicked or submitted. Account creation and billing are the owner's; options in `TASKS.md` top.

**Later the same day — the owner hit a 404 creating a new account; reproduced and explained (no fix on our side).** Account picker → "New Google Ads Account" opens a dialog ("Finish setting up your account? … 40 days ago" / "Create a new account"); "Create a new account" requests `https://ads.google.com/signup?fna=true&sf=AWN_MULTI_ACCOUNT_SELECTOR&ecl=…` → HTTP 200 → client redirect to `https://ads.google.com/404`; the bare `/signup?fna=true` does the same. (The 503s seen in the same trace are the 404 page's own stale `picturefill` script, not the cause; an ad-blocker extension is active in that Chrome but was not shown to be the cause.) Google's community Product Experts describe this 404 as a deliberate block on new-account creation tied to the PERSON signing up — an existing/unfinished ads account on the login, a Workspace login, VPN, prior manager-account association ([thread](https://support.google.com/google-ads/thread/378627049)). Both apply here: info@surettesystems.com is a Workspace login and already holds the unfinished shell. Nothing was filled in or submitted. Two ways forward recorded in `TASKS.md` (a never-used plain Gmail, or finish the shell then pause + Expert Mode at once).

## 2026-09-20 (2) — Lead-form photos are shrunk in the browser so they fit Netlify's 6 MB request cap (+ WebP on the server), and the phone contact bar (Call · Text · Directions) on seller pages — BUILT + tested on dev + STAGED, awaiting push (no SQL, no env vars)

Owner: "go with c and also test to be sure it works, and version b on the bar."

**1. Photo uploads (the fix for the 09-20 finding).** The cap is confirmed by the project's own code — `lib/product-image-encode.ts:19` already documents "Netlify cuts a synchronous function request body at 6 MB" for the admin uploader; the public lead forms never got the same treatment.
- NEW `src/lib/lead-photo-prep.ts` (browser): `shrinkFormPhotos(fd)` replaces the form's `photos` with downsized copies before the POST. Budget `LEAD_PHOTO_BUDGET_BYTES` = 3.8 MB for the whole set (6 MB cap → ~4.5 MB of binary after base64). Size tiers 2048 / 1600 / 1280 / 1024 px, starting lower the more photos there are (`startTierIndex`: ≤2 → 2048, ≤4 → 1600, ≤7 → 1280, else 1024) and stepping down until the set fits. JPEG is requested directly — on WebKit a WebP request silently yields a slow PNG that is then discarded (measured: ten 12 MP photos 23 s with the WebP attempt, 12 s without); `blob.type` is still checked. A photo the browser cannot decode is kept as it is; a copy that would be larger than the original is discarded. If the set still cannot fit, nothing is posted and the form says: "Those photos are too large to send together. Please send fewer photos, or text them to (239) 404-8505." (EN/ES).
- NEW `src/lib/lead-photo-encode.ts` (server): `encodeLeadPhoto(file)` → WebP via the existing `encodeProductImageToWebp` (2048 px cap, EXIF rotation, owned buffer for Netlify); bytes sharp cannot read are stored unchanged under their own type, so a lead's photo is never lost to an encoding problem.
- Wired into `components/free-evaluation/EvalForm.tsx`, `components/contact/MessageUsForm.tsx`, `api/inquire/route.ts`, `api/contact-message/route.ts`. Fields, copy, success panel, honeypot, rate limits, Storage paths (`inquiries/`, `messages/`) and the GC reference set are unchanged; new objects are `.webp` with `cacheControl 31536000`.
- **Tested on dev in the owner's Chrome, honeypot filled so the server parsed and dropped each request (no upload, no row, no email):** `/free-evaluation` 4 × 12 MP photos **24.5 MB → 0.79 MB**, HTTP 200, success panel, 2.9 s · `/es/free-evaluation` with WebKit emulated (WebP refused) and the maximum **10 photos 61.5 MB → 0.56 MB JPEG**, 200, "¡Enviado!", 12 s · `/contact` 3 photos **18.4 MB → 0.62 MB**, 200, 4.6 s · an undecodable 5 MB "HEIC" → **nothing posted**, the too-large message shown, button still usable. NOT tested: a real upload into Storage (it would create a lead and email the owner) — covered by the sharp round-trip unit test; and the 6 MB cap itself does not exist on a dev server. **Owner's iPhone test after the push is the production proof.**
- Tests: NEW `lib/__tests__/lead-photo.test.ts` (12): budget vs the cap, tiers, start tier, rename, message carries the cell, both forms shrink BEFORE the fetch and keep `accept="image/*"` without `capture`, both routes store `encodeLeadPhoto` output, a 4032×3024 JPEG → 2048 px WebP on a plain ArrayBuffer, junk bytes kept verbatim.

**2. Phone contact bar (mockup version B).** NEW `src/components/cta/MobileContactBar.tsx` (client; `usePathname`, not `useSearchParams`, so static pages stay static) mounted ONCE in `[locale]/layout.tsx`; pages decided by NEW `src/lib/contact-bar-paths.ts` (`CONTACT_BAR_SECTIONS`: gold-services, silver-services, estate-jewelry, estate-services, bullion, sell, free-evaluation, diamond-buyers, watch-buyers, jewelry-appraisal — each covers its guides; `/en`/`/es` stripped so prerender and browser agree). No seller page file was edited. Links from `contact-links.ts` (Call `tel:2394048505` · Text `sms:2394048505?&body=…` with the seller opening line · Directions `mapsUrl()`); Spanish "Llamar · Texto · Llegar". CSS in `globals.css` (`.mobile-contact-bar`): fixed, z-30 (below header/drawers 40–50 and the cookie notice 70), `md:hidden`, safe-area padding; `body:has([data-mobile-contact-bar])` adds 3.5 rem bottom padding and lifts the cookie notice above the bar on phones. ⚠️ Differs from the mockup in one way: on a first visit the bar sits at the very bottom and the cookie notice above it (the mockup drew them the other way round) — the real notice is 175 px tall, and a bar that jumps when "Okay" is tapped would be worse.
- Measured on dev (preview pane, DOM): 375×812 `/gold-services` bar 57 px at the bottom, cells 133 / 107 / 107, no clipping, no horizontal scroll, cookie notice bottom 744 < bar top 755, after Okay the footer's last line ("Website built by…") ends at 744 — clear of the bar; 320×568 `/es/sell/naples` cells 112 / 90 / 90, no clipping. Present in the HTML of `/free-evaluation`, `/bullion`, `/watch-buyers`, `/es/gold-services/gold-marks`; absent from `/`, `/es`, `/shop`, `/contact`, `/card`, `/reviews`, `/spot-prices`.
- Tests: NEW `lib/__tests__/mobile-contact-bar.test.ts` (40).

**Organic-safety proof:** built HTML before vs after for `/gold-services`, `/silver-services`, `/estate-jewelry`, `/sell`, `/sell/naples`, `/bullion` and the homepage, EN + ES (14 files): `<title>`, meta description, canonical, robots (none, before and after), `<h1>`, every JSON-LD block, hreflang alternates and the visible text are IDENTICAL; the only addition is the bar's `<nav>` ("Call Text Directions") on the six seller pages, nothing on the homepage.

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>` warnings) · `npx vitest run` **1514/1514 (150 files)** · `npm run build` exit 0 from a deleted `.next`, no Turbopack build cache.

## 2026-09-20 — Google Ads plan approved (lean: NO tracking tag, no site changes for ads) + four seller-contact helpers started: photo-upload size finding, `contact-links.ts`, mockups for approval (no SQL, no env vars; nothing to deploy yet)

**Why:** a handoff from another Claude session scoped a Google Ads launch ($300–500/month, sellers of gold/silver/estate jewelry) and asked for a photo form, thank-you URLs, a Google tag and call tracking. Checked against the code and the owner, most of it changed.

**Owner decisions (2026-09-19/20, recorded in `DECISIONS.md`):**
- "we are now getting seen on google organically, and we dont want to do anything to the code that changes that"; "free evaluations brings us business, the gold buying side bring business… we dont want to mess that up" → the ranking pages are never edited for ads.
- "i truly dont care about tracking the ads… i would naturally notice more business" → **no Google tag, no two-button cookie notice, no CSP/privacy edits, no thank-you page, no lead-source capture.** The cookie-banner rule (`DECISIONS.md` → *"Cookie banner: one 'Okay' button"*) therefore still stands untouched.
- The goal is ANY seller contact, not calls alone: "more success with straight walk-ins recently", plus the contact form and calls.
- "dont worry about netlify deploys.. i dont mind" → small isolated deploys are fine (relaxes the 09-02 bundling rule).
- Four site helpers approved (each ships alone; mockup first for the visual ones): test the photo upload · real Text links · `/bullion` hero buttons · phone contact bar.

**What the handoff got wrong (verified):** the site already has two photo forms (`components/free-evaluation/EvalForm.tsx` up to 10 photos, `components/contact/MessageUsForm.tsx` up to 6; plain `accept="image/*" multiple`, so the iOS camera roll works) and `/sell` is an existing ranking page — no new form. Nothing is installed for analytics (no GA4/GTM/Ads tag/pixel/call tracking anywhere in `src/`, `public/`, `next.config.ts`, `netlify.toml`). Every seller lander hero already has a Call button except `/bullion`. The mobile header row is width-budgeted (`SiteHeader.tsx:132-223`), so a Text icon there was rejected in favour of the menu panel + bar.

**Research (Google Ads Help):** real *store visit* conversions need ad and foot-traffic volume a single shop at this budget will not reach; Performance Max for store goals needs the same data. A Search campaign with the Business Profile linked as a **location asset** reports **local actions** (Directions, Clicks to call) automatically, with no site code, and the call asset's free Google forwarding number reports calls from the ad — the site and the Business Profile keep (239) 404-8505. Paid ads neither help nor hurt organic rankings.

**S1 — photo upload size (finding, read-only; NOT yet confirmed on production):**
- Code: `EvalForm.tsx:26,54` posts every photo raw in ONE multipart request; the server allows 10 × 15 MB (`api/inquire/route.ts:99-100`); no browser downscale (contrary to the AGENTS.md upload rule). `MessageUsForm.tsx` → `/api/contact-message` is the same shape (6 photos).
- Platform: Netlify synchronous functions cap the request at **6 MB**, and binary bodies are base64-encoded on the way in (~30% overhead) → about **4.5 MB of photos** in practice (Netlify support forum + docs). A typical iPhone JPEG is 2–4 MB, so two or three photos should fail with the form's "Failed to send. Please try again."
- Production history (service-key read of Storage + `inquiries`, no customer data printed): 7 objects under `inquiries/`, 1 under `messages/`; per photo min 0.07 / median 0.26 / max 1.44 MB; the only three photo submissions ever totalled **1.44 MB (1 photo, 06-26), 0.55 MB (2, 09-01), 0.35 MB (4, 09-07)**. No submission above 1.5 MB has ever succeeded — consistent with the cap, but three rows cannot prove it.
- Netlify Observability (owner's Chrome): plan shows 24 hours only; 0 requests to `api/inquire` in that window → inconclusive.
- A harmless production probe (honeypot-filled multipart at 1/4/5/7 MB — `handleLeadForm` parses the body, then drops it before any upload, DB write or email, `route.ts:312-324`) was written but **blocked by the session's safety classifier and not run**. Owner's call: allow it, test from the iPhone, or go straight to the fix (browser downscale to 2048 px + server WebP — what the upload rule requires anyway).

**S2 foundation (built, not yet used by any page):** `src/lib/contact-links.ts` — `CONTACT_PHONE_DIGITS`, `CONTACT_PHONE_DISPLAY`, `TEL_HREF`, `smsHref(body?)` (the `sms:2394048505?&body=` form both iOS and Android honour, same as `CardLanding.tsx:131`), `sellerTextBody(isEs)`, `directionsHref()` (= `mapsUrl()`). ⛔ The cell only — never the 888 text-deals number. Tests: new `lib/__tests__/contact-links.test.ts` (5), plus an `sms:` case in `route-progress-bar.test.ts` (the bar already ignores every non-http protocol).

**Mockups for approval (nothing visual built):** https://claude.ai/artifact/YTKAs3Se2wzvUiPZV928TG — phone contact bar in two versions (Call · Text / Call · Text · Directions, plus Spanish with the cookie notice), the `/bullion` hero pair, and the five Text-link placements (`sell/[city]` showroom block, `/free-evaluation` Chris block, homepage owner block, product Payment Options, phone menu rows).

**Ads next steps (no site code):** owner creates the Google Ads account in Expert Mode with no campaign (billing theirs; the "$500 after $500" credit is their call, declined on purpose before) → link the Business Profile, call reporting on, auto-apply off → Keyword Planner + per-keyword organic check (bid where we do NOT rank; "sell gold naples fl" is #1 organic with only Gold Silver Naples' ad above — defending it is a separate decision) → proposal with an exact daily number → campaign built PAUSED → live only on approval → weekly report for a month. Full plan: `C:\Users\rcman\.claude\plans\wondrous-twirling-bunny.md`.

**Verification:** `npx vitest run src/lib/__tests__/contact-links.test.ts src/lib/__tests__/route-progress-bar.test.ts` → 24/24; full gate below in `TASKS.md`.

## 2026-09-19 — Citation look-back: Apple Maps place card and BBB profile both live and correct (read-only; no code, no SQL, no env vars)

The two ~09-18 rechecks from the 09-11 citation campaign, run in the owner's Chrome against public pages only (no sign-in, nothing edited).

- **Apple Maps** (`maps.apple.com`, place-id `I95C41DC67BC88431`): the 09-11 Apple Business edits left "In Review" and are **published**. Hours (expanded): Sunday Closed · Mon – Fri 11:00AM – 3:00PM · Saturday 11:00AM – 4:00PM (was Tue–Sat 12–3). About = the buyer-first text ending "…Calls answered daily, 9 AM–6 PM. Visit our Shirley Street showroom during posted hours, or arrange an appointment or home visit." Good to Know, expanded via "More": 0 occurrences of Delivery / Curbside / Appointment / No-Contact / Same-Day; In-Store Pickup and Walk-Ins Welcome kept. NAP: 6240 Shirley St · Ste 104 · Naples, FL 34109 · +1 (239) 404-8505 · naplesestatejewelry.com. Category "Gold Buyer · Collier County, FL"; Yelp 5.0 (2).
- **BBB**: the free profile the owner submitted 09-11 is **published** — https://www.bbb.org/us/fl/naples/profile/gold-buyers/naples-estate-jewelry-0653-90465534, first result for "Naples Estate Jewelry" near Naples, FL. Naples Estate Jewelry · 6240 Shirley St Ste 104 · Naples, FL 34109-6254 · (239) 404-8505 · "Visit Website" → `https://naplesestatejewelry.com/`. Alternate Names: Naples Antiques LLC; Christopher Surette, Owner; Local BBB: BBB of West Florida; File Opened 9/11/2026; not accredited (never sought). Notes, not errors: only **Gold Buyers** is shown (Estate Jewelry and Silver Buyers were on the submission), no hours are shown, and the rating is **"Not Rated … in business less than 6 months"** — BBB dates the business from its file, the same "since 2010" vs "opened Sept 2026" wording question already on the owner's list. The "Own this business?" claim link (a BBB account) is the owner's, optional.

Both match the owner-confirmed citation standard (`TASKS.md` 09-11 citation block). Method note: the Apple card's "More" and "Toggle hours" controls are not `<button>` text matches — locate them with the find tool and click by ref; read the result from `document.body.innerText`.

## 2026-09-18 (3) — Text-message brand picture = the wordmark + "DEALS" — v5 DEPLOYED + owner-approved on the phone (no SQL, no env vars)

**Why:** the square octopus logo showed cropped in the message bubble; the owner sent the gold "NAPLES / ESTATE JEWELRY" wordmark on navy ("hopefully it renders fully on the text"). A wide banner is shown whole.

**What:** `public/assets/images/branding/text-brand-wordmark-v5.jpg` (800×400, JPEG q88, 21.8 KB — the 569×146 source, outer 3 px trimmed (crop artifacts), with its JPEG noise flattened to one navy, scaled to 600 wide, plus **"DEALS" as a third line** in gold sampled from the wordmark (Georgia 58 px, 16 px tracking — mockup C of three, owner: "go with c"); artwork bbox x 107–690, inside the crop-safe 100–700 band); `text-brand.jpg` (octopus) deleted. **Three rounds on the owner's phone (each a new file name):** v1 800×300 banner (deployed 03:0xZ, YES → delivered) showed with its N and S cropped — the iPhone bubble shows a picture at its own ratio only up to roughly 16:9 and crops wider ones; v2 800×600 (4:3, deployed 03:3xZ) showed whole but was "too tall"; v3 5:3 (800×480, built, not deployed) → owner: "remove even more vertically" → v4 2:1 (800×400) DEPLOYED 03:4xZ, YES → whole wordmark in a short bubble, owner: "looks good" → then "add DEALS under the logo so it reads Naples Estate Jewelry Deals", three mockups (A Hanken third line / B with rules / C serif, larger) → C → v5 = v4 canvas + DEALS. v1–v4 files deleted. ⛔ New file NAME on purpose: `/assets/*` is `immutable, max-age=1y` (netlify.toml) and Twilio caches media by URL, so the same path would keep sending the old bytes. `lib/text-alerts/config.ts` `brandMediaUrl()` + the existence guard in `lib/__tests__/text-alerts.test.ts` repointed; `DECISIONS.md` rule corrected ("a changed picture needs a NEW file name"). Deals keep their own card — unaffected.

**Verified 04:1xZ:** v5 live (`curl -sI …/text-brand-wordmark-v5.jpg` → 200, `Content-Length: 21827`, SHA-256 = local file; v1–v4 URLs 404); owner texted YES → "You're in" reply showing NAPLES / ESTATE JEWELRY / DEALS whole in the short bubble — **"looks good"**. For a future check: then text YES from the personal cell (already confirmed → re-confirm reply with the picture; ⚠️ the sold auto-reply is once per number per deal, so a second late reply to TEST 3 gets nothing — that is by design, `inbound.ts` line 144).

**Verification:** `vitest run src/lib/__tests__/text-alerts.test.ts` 20/20; `npx tsc --noEmit` + `npm run lint` clean (see below).

## 2026-09-18 (2) — Text Deals admin: "Reopen — edit & resend" for a sale that falls through, a real "Choose photo" button, and "Delete deal" — DEPLOYED + live-verified (no SQL, no env vars)

**DEPLOYED + live-verified 02:47–02:55Z** (owner pushed; Claude drove Admin → Text Deals): "TEST 3 · 14K gold pendant" $1,240 — photo uploaded through the new **Choose photo** button ("Change photo · Photo saved"), Preview, Send to 1 (02:47Z); owner replied "I want it" (02:51Z, forwarded `1ST`); **Mark sold → notice "Marked sold. The buyer got a confirmation text. 0 others told it's taken."** and `text_system_messages` id 4 kind `deal_winner`, MMS SID `MM5eba…`, **delivered**; **Reopen — edit & resend** filled the composer (heading "Reopened deal — edit & resend", same photo + $1,240 + the back-available message, new DRAFT in the list); **Delete deal** removed the reopened draft, then the old "TEST · 14K rope chain" and "TEST 2" ("Deal deleted." ×3) — TEST 3's photo and picture survived the shared-photo delete (both 200), only its folder remains under `text-deals/`, and the old replies kept their rows with `deal_id` cleared. Late reply verified 02:58Z: "Still available?" attached to TEST 3, `auto_reply_sent_at` + `forwarded_at` stamped the same second, owner got the "spoken for" picture in the one thread. **Batch fully verified; nothing pending.**

Owner: (1) "add a button to reopen after an item has been marked sold… allow
admin to alter the message and re-send if the sale falls thru"; (2) "the
button to choose file doesn't look like a button"; (3) "add a button to
delete past text deals".

- **Reopen — edit & resend** (gold button beside *Mark still available* on
  a sold deal): `POST /api/admin/text-deals/[id]/reopen` →
  `reopenDealAsDraft()` clones the title, price and photo (same stored
  object) into a NEW draft with `REOPEN_MESSAGE` ("Back available - the
  earlier sale fell through. First reply takes it. Pickup at our Naples
  showroom or we ship."), loads it into the composer (heading "Reopened
  deal — edit & resend"), the owner edits, Previews (new picture) and
  Sends. A new row, not a status flip: sends are once-per-phone-per-deal,
  replies attach to a subscriber's LAST deal, and the sold deal keeps its
  history. *Mark still available* (status flip, no texts) stays for the
  "I marked it sold by mistake" case.
- **Choose photo**: the native file input is now `sr-only` inside an
  `outline-button` label ("Choose photo" / "Change photo" / "Uploading…")
  with a "Photo saved / No photo yet" line beside it. Same handler.
- **Delete deal** (red outline, bottom of the deal panel, any status but
  *sending*): `DELETE /api/admin/text-deals/[id]` → `deleteDeal()` — refuses
  mid-send (409), deletes the row (send rows cascade; replies and system
  messages keep their rows with `deal_id` set null), and removes the stored
  photo/picture ONLY when no other deal still points at them (a reopened
  copy shares the photo), so the storage GC reference set stays honest.
  Confirm dialog names the deal.
- Tests: `text-alerts.test.ts` +1 (clone shape, mid-send refusal, shared-
  object guard, DELETE + reopen routes, the sr-only picker, the buttons).

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>`
warnings) · `npx vitest run` **1457/1457 (148 files)** · `npm run build`
exit 0 from a deleted `.next`, no Turbopack build cache. Admin UI
unverified in a browser until the push.

## 2026-09-18 — Mark sold now texts the buyer ("It's yours") and everyone else who got the deal ("spoken for") — DEPLOYED + live-verified (buyer MMS delivered on TEST 3)

Owner, mid re-test of the logo flow: "when we mark it sold, it sends a
confirmation text to the winner / buyer… also send a 'sold' type text to
all people that got a message and didn't buy it, so they know it's been
taken."

- `messages.ts`: `winnerText({title, price})` → "Naples Estate Jewelry:
  It's yours - <line> - <price>. We'll text you shortly to arrange pickup at
  our Naples showroom or shipping. Thank you! Reply STOP to opt out.";
  `soldNoticeText(deal.sold_reply_text)` → the deal's own late-reply line
  (default "Sorry, that one is spoken for. Next one soon.") + STOP once
  (`withStopLine`), so the broadcast and the auto-reply never disagree.
- `deals.ts` → `notifyDealSold(dealId)`: after the row is `sold`, sends the
  winner text to `sold_to_phone` and the notice to every `text_deal_sends`
  phone with status sent/delivered except the buyer, in batches of 10, all
  as picture messages (`brandMediaUrl()`). Idempotent per phone via
  `text_system_messages` kinds `deal_winner` / `deal_sold` (Mark sold twice,
  or Mark available → Mark sold again, never re-texts). Best-effort: a
  failed send is logged with `status failed` and never fails the click.
- `PATCH /api/admin/text-deals/[id]` `{ action: 'sold' }` calls it and
  returns `{ deal, notified }`; the admin notice now reads e.g. "Marked
  sold. The buyer got a confirmation text. 3 others told it's taken. Late
  replies get the auto-reply." (a failed buyer text turns the notice red:
  "text them yourself").
- Tests: `text-alerts.test.ts` +1 (both texts, STOP once, route + module
  guards).

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>`
warnings) · `npx vitest run` **1456/1456 (148 files)** · `npm run build`
exit 0 from a deleted `.next`, no Turbopack build cache. **Live test after
the push:** a new TEST deal → the owner replies from the personal cell →
Mark sold → the personal cell gets "It's yours…" as a picture. With one
subscriber there is nobody else to notify; the "others" path uses the same
send/log function and is covered by the unit guard.

**Re-test of the logo flow, same night, all PASSED:** personal cell
deleted from Subscribers (admin UI, "Subscriber deleted."), re-joined from
the live homepage (Claude drove the window; ⚠️ `form_input` on the consent
checkbox sets the DOM but not React — click it by coordinate), confirmation
delivered as an **MMS** (`text_system_messages` id 3, SID `MM9b66…`, vs the
`SM` of the 17th), YES → `confirmed` 02:14Z, deal "TEST 2 · 14K gold
bracelet" sent 02:15Z, reply "I want it" forwarded `1ST` 02:16Z, Mark sold
by Claude. The late-reply auto-reply picture and the one-thread result are
the owner's phone check.

## 2026-09-17 (night) — Guest order lookup `/order-lookup` (order number + the email or phone on the order, no account) + order emails now point there, with the brand-cased domain — DEPLOYED + live-verified (no SQL, no env vars)

**DEPLOYED + live-verified** (owner pushed the five-item batch; "verify it live"): `/order-lookup`, `?order=…`, `/es/order-lookup` 200 + `noindex, nofollow`; API: wrong contact → 404, Arthur's number + email → 200 (`deliveryKind priority`, street present in the address, tracking link); `sitemap.xml` 0 `order-lookup`; footer link `/order-lookup` on `/`. Same pass: `text-brand.jpg` 200 image/jpeg 113 KB; `/logo2.png` → 301 `nav-logo.webp`, old `logo2.webp` → 404; Arthur's admin order Summary reads **"Shipping: Insured Shipping (Standard) — USPS Priority Mail — small flat-rate box, USPS insurance, signature required. No delivery date was promised."** Left for the owner's phone: a late reply to the TEST deal → the auto-reply as a picture in one thread.

Owner, looking at Arthur's shipping email: "most people never make an
account… a sort of order lookup with just their order number… also update
the website url at the bottom from naplesestatejewelry.com to
NaplesEstateJewelry.com."

**Two facts, not one (deliberate deviation from "just the order number"):**
an order number travels in subject lines and receipts, and the order page
shows a name, a home address and what was bought. The lookup needs the
order number PLUS the email or phone on the order — both are on the
customer's own receipt, so nothing is harder for them, and a guessed or
forwarded number alone shows nothing. Recorded in `DECISIONS.md`.

- `src/lib/order-lookup.ts` (pure): `normalizeOrderNumber` (any casing /
  spacing / missing dashes → `NEJ-YYYYMMDD-XXXXX`), `contactMatches` (email
  case-insensitive, or phone in any format via `normalizeUsPhone`),
  `trackingUrl` (USPS / UPS / FedEx / DHL), `toPublicOrderView` — the ONLY
  shape the route returns: number, date, first name, statuses, delivery
  kind (from `describeShippingService`), items, totals, shipping address
  (never for pickup), carrier + tracking + link, customer notes. No internal
  notes, payment references, ids, user id or email.
- `POST /api/orders/lookup` — rate-limited per IP (20/h) AND per order
  number (10/h, so a list of numbers cannot be walked); one generic
  not-found for "no such order", "wrong contact" and "recycled order"
  (`deleted_at` set) alike; `Cache-Control: no-store`.
- `/[locale]/order-lookup` (EN "Order Lookup", ES "Consultar mi pedido"):
  noindex, off the sitemap, `?order=` prefills the number;
  `components/orders/OrderLookupForm.tsx` renders the form and the order in
  place (statuses, a highlighted Shipped/tracking box with a carrier link,
  items with photos, totals with the delivery service named, address or the
  pickup line, the phone). Footer link "Order Lookup" / "Consultar mi pedido"
  under My Account.
- **Order emails** (`order-email-branding.ts`): the footer line is now "View
  this order anytime at NaplesEstateJewelry.com/order-lookup — enter your
  order number and the email or phone on the order. No account needed."
  linking to `/order-lookup?order=<number>` (both email builders pass the
  number; the invoice HTML builder uses its own `orderNumber` param);
  `SITE_DOMAIN_LABEL` is now **`NaplesEstateJewelry.com`** (owner's casing)
  on the domain line too. The `/account` line is gone from the emails —
  account holders still see orders under My Account.
- Tests: `order-lookup.test.ts` (12): normalisation, the second factor
  (phones in any format; ⚠️ fixtures must avoid the 555-01XX fiction block
  the normaliser rejects), the public view never leaks internal fields,
  tracking links, the email footer, the page/route guards.

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>`
warnings) · `npx vitest run` **1455/1455 (148 files)** · `npm run build`
exit 0 from a deleted `.next`, no Turbopack build cache. **Dev-verified:**
`/order-lookup`, `?order=…`, `/es/order-lookup` all 200 with `noindex,
nofollow`; API: bad number → 400, wrong contact → 404, the recycled $1 test
order → 404, Arthur's number + his email → 200 with exactly the public
keys (`deliveryKind priority`, 1 item, total 599, `shipped`, tracking
present). **Two fixes found while reviewing the result on dev:** (1) the
shipping address showed no street — `formatOrderAddress` (`types/sales.ts`)
read only `address_line1`/`address_line2`, but checkout stores the street as
`line1`/`line2` (`buildAddressObject`), so every checkout order's street was
missing on the account page too; it now reads either key (guarded in
`order-lookup.test.ts`); (2) purity showed "14" — the lookup now formats it
with `formatPublicPurity` ("14K") like the account page. ⚠️ After the push: `curl -I …/order-lookup` 200, then open
`/order-lookup?order=NEJ-20260917-ZIZCI` with Arthur's email to see the
live page; the next receipt/shipping email shows the new footer.

## 2026-09-17 (evening, 3) — Admin order page now names the shipping SERVICE bought (Priority vs Express vs Registered), derived from the fee — DEPLOYED + live-verified (Arthur's order reads Insured Shipping (Standard))

Owner, fulfilling Arthur Anderson's NEJ-20260917-ZIZCI ($570 brooch to NH):
"what speed shipping did we promise him?" The order page said only
"Shipping: Shipping" — `orders.shipping_method` stores `pickup` /
`shipping` / `local_delivery`, so the checkout's two paid services (Insured
Shipping = USPS Priority Mail, Express Overnight Insured = Priority Mail
Express) are indistinguishable there. The fee is the fingerprint: no
subtotal band has the same fee for both services (standard 19–165 vs
express 55/79/119), so fee + merchandise subtotal identifies the service for
every order since the tiers went live 2026-07-30.

- NEW `src/lib/shipping-service.ts` — `describeShippingService(order)` →
  `{ kind, label, detail }`: pickup · local delivery · **Express Overnight
  Insured** (Priority Mail Express, padded envelope, ship same/next business
  day) · **Insured Shipping (Standard)** (Priority Mail small flat-rate box,
  insurance, signature; no delivery date promised) · **Insured Shipping
  (Registered Mail)** at $5,000+ (2–10 business days was promised) · unknown
  (fee matches no tier — manual or pre-tier order — "check the receipt").
- `OrderDetailPanel.tsx` Summary: the "Shipping:" line is now a boxed label +
  the postage instruction; the box turns red for Express so an overnight
  order cannot be missed. `PrintOrderClient.tsx` shows the same label +
  detail. Nothing changes in the DB or the checkout.
- Tests: `shipping-service.test.ts` (7): Arthur's order → Standard; same
  subtotal with $55 → Express; $5,000+ → Registered; pickup/local; unknown
  fee reported honestly; the fee fingerprint is unique in every band; both
  admin views call the helper.

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>`
warnings) · `npx vitest run` **1443/1443 (147 files)** · `npm run build`
exit 0 from a deleted `.next`, no Turbopack build cache. Admin view
unverified in a browser until the push (owner login). Arthur's order reads
**Insured Shipping (Standard)** = USPS Priority Mail; Express would have
been $55.

## 2026-09-17 (evening, 2) — Retired "Naples Antiques & Estate Jewelry" wordmark deleted; its legacy redirect repointed to the octopus mark — DEPLOYED + live-verified (301 → nav-logo, old file 404)

Owner asked what the "Naples Antiques" wordmark was and whether the site
used it. `public/assets/images/branding/logo2.webp` (1065×418, June 2) was
referenced by NO page, component, stylesheet or message file — only the
legacy redirect `/logo2.png → logo2.webp` in `netlify.toml` still served it
(HTTP 200 on production), the sibling of the "Naples Jewelry Buyers"
artwork removed 09-01. Owner: "delete it and repoint the redirect." Done:
file deleted; `/logo2.png` now 301s to `nav-logo.webp` like `/logo.png`.
Gate: `npx vitest run` 1436/1436 (no TS change; tsc/lint/build unaffected —
the last build on this tree is the logo-swap build above). After the push:
`curl -I https://naplesestatejewelry.com/logo2.png` → 301 to
`/assets/images/branding/nav-logo.webp`; the old `.webp` URL → 404.

## 2026-09-17 (evening) — Every customer-facing text is now a picture message, so the whole conversation stays in ONE thread on the phone — DEPLOYED (image live; the owner's late-reply phone test still to run)

Owner, after the live test: "the texts are coming from two separate
numbers… +1 (888) 423-7522 and 8884237522… any way to make them the same?"
Cause: the iPhone threads a plain SMS and an MMS from the same toll-free
number separately (and shows the MMS sender as bare digits). Owner chose
option 1: make every customer text an MMS.

- `lib/text-alerts/config.ts` → `brandMediaUrl()` =
  `<SITE_URL>/assets/images/branding/text-brand.jpg`.
- `messages.ts` → `twiml(message, mediaUrl?)` emits `<Message><Body>…</Body>
  <Media>…</Media></Message>` when a media URL is given (XML-escaped both).
- Attached to the three non-deal customer texts: the sign-up confirmation
  (`confirmations.ts`, `sendTwilioMessage` with `mediaUrl`), the YES reply
  and the sold auto-reply (`inbound.ts`, TwiML). Deals were already MMS.
  **The forwards to the owner's cell stay plain SMS** (their own phone; a
  logo on every forward would be noise). HELP/STOP are Twilio's own replies
  and untouched.
- Image: `public/assets/images/branding/text-brand.jpg` — 800×440 PNG,
  ~90 KB, octopus + "NAPLES ESTATE JEWELRY" + the buyers line, rendered
  from `nav-logo.webp` and the vendored Caslon/Hanken fonts (Pillow). ⚠️
  The old `logo2.webp` says "Naples Antiques & Estate Jewelry" — the retired
  name — and was deliberately NOT used. The owner then supplied a clean
  navy/gold octopus logo in chat; it is swapped in as soon as the file is
  on disk, downscaled to ≤ 800 px and kept under ~150 KB for carriers.
  **Done the same evening:** the owner's file (`OneDrive/Pictures/ChatGPT
  Image Jul 8, 2026, 03_55_46 PM.png`, 1254 px, 1.7 MB) → 800 px JPEG
  q85 = 113 KB (a 256-colour PNG was 346 KB; JPEG wins on this gradient
  illustration), saved as `text-brand.jpg`; the generated PNG deleted; URL,
  test guard and docs switched to `.jpg`.
- Cost: MMS ≈ 2¢ vs SMS ≈ 0.8¢ per message on the three texts — pennies.
- Tests: `text-alerts.test.ts` +1 (TwiML with media, escaping, empty
  response ignores media; source guard: the three texts carry
  `brandMediaUrl()`, the forward does not, the PNG exists).

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>`
warnings) · `npx vitest run` **1436/1436 (145 files)** · `npm run build`
exit 0 from a deleted `.next`, no Turbopack build cache. **Verify after the
push:** a late reply to the sold TEST deal from the personal cell → the
auto-reply arrives as a picture message in the same thread as the deal;
`curl -I …/text-brand.jpg` 200 `image/png`.

## 2026-09-17 — Twilio verification email arrived; before the first text: the four text-alert tables had NO service-role grant (found by probing) → `supabase/text-alerts-service-role-grant-2026-09.sql` (owner runs once)

Owner: "I got the Twilio verification email we were waiting for." Before
touching the test plan I probed the live tables the text code writes, with
the service key (read-only): `text_deals`, `text_deal_sends`, `text_inbound`
and `text_system_messages` all answer **"permission denied for table …"**
for `service_role`; `homepage_subscribers` is fine. Cause:
`text-deals-2026-09.sql` created them with RLS on and `revoke all … from
anon, authenticated` (right) but never granted `service_role`, and the
service role bypasses RLS, not privileges — the same gap the invoices table
had (2026-09-16). Effect if left: the sweep's confirmation SEND would reach
Twilio but its log insert fails; creating a draft in Admin → Text Deals
would 500; a deal send and both Twilio webhooks (YES / replies / STOP) would
fail on their first insert. Nothing had failed yet only because the number
was unverified until today. Fix: **`supabase/text-alerts-service-role-grant-2026-09.sql`**
(select/insert/update/delete on the four tables + usage on the
`text_system_messages_id_seq` sequence; a harmless re-grant on
`homepage_subscribers`). Live gates re-checked the same minute: inbound and
status webhooks 403 unsigned, sweep 401 without the secret. The Twilio
console session in the owner's Chrome had expired; once the owner signed
in: Trust Hub → Toll-free → HH `eab4c178…` **Approved**, last updated Sep
17, 2026 (submitted 09-15 late evening = ~1.5 business days). Both phone
rows (`+1 239 404 8505` owner, `+1 239 304 6229` personal) sit `pending`
with `sms_confirmation_sent_at` already stamped from 09-16 (Twilio
accepted the API call, the carrier then refused the unverified number), so
the sweep will NOT resend them — the owner uses **Resend YES** (force) in
Admin → Subscribers after the grant. **Owner ran the grant SQL the same
hour; re-probe: `text_deals`, `text_deal_sends`, `text_inbound`,
`text_system_messages` all 200 (empty) with the service key.** The sequence
grant is proven by the first confirmation insert.

**First live text round-trip — PASSED (22:44–22:45Z):** the owner deleted
both old phone rows, re-joined from the live site with the personal cell
(`+1 239 304 6229`, source `homepage_hero`), the confirmation went out on
the sign-up request itself (`text_system_messages` id 1, kind
`confirmation`, SID `SM84c8…`, **status `delivered`** — so the status
webhook wrote back too), the YES reply landed 34 s later and the row is
**`sms_status = confirmed`**. `text_inbound` is empty as designed (YES is a
confirmation, not a deal reply).

**Deal test, run by Claude in the owner's Chrome (owner: "do the deal test
for me"):** Admin → Text Deals — price 1460, line "TEST · 14K rope chain ·
22 in · 18.4 g", photo `pages/gold.webp` (uploaded with the Chrome
`file_upload` tool; the composer read it, the input then reports 0 files —
normal), Preview rendered the picture (form submitted via
`requestSubmit()`), **"Send a test to (239) 404-8505" → "Test sent"**
(`text_system_messages` kind `deal_test`). **"Send to 1" FAILED:**
"permission denied for sequence text_deal_sends_id_seq" — the grant SQL
rev 1 only granted the `text_system_messages` sequence; `text_deal_sends`
and `text_inbound` are bigserial too (so a deal reply's insert would have
failed the same way). **Rev 2 of
`supabase/text-alerts-service-role-grant-2026-09.sql`** grants every
sequence owned by the four tables via a `pg_depend` loop; owner re-runs it,
then "Send to 1" again (the deal is still a draft, nothing queued).
**Owner re-ran rev 2 → "Send to 1" → "Sent to 1." (22:53:00Z):**
`text_deal_sends` id 1, `status sent`, MMS SID `MM76b5…`, `updated_at`
22:53:17 (the status callback wrote back); the deal reads *Sent · Sep 17,
6:53 PM · 1 sent* with the Replies panel ("first one flagged") open.
Remaining hops need the owner's phone: reply → forward `[1st]` → Mark sold
→ late-reply auto-reply.

**Full loop PASSED (23:01–23:08Z).** First the owner replied from the
BUSINESS cell by mistake: `text_inbound` id 1 from `+1 239 404 8505`,
`subscriber_id null`, `deal_id null`, forwarded to itself — correctly NOT
attached to the deal ("No replies yet"), which is exactly why that number
must never be a subscriber. Then from the PERSONAL cell: id 2 "I'll take
it" attached to the subscriber + deal, forwarded (SID `SM818f…`), shown
under Replies as *chris · 1ST*; **Mark sold to Chris** clicked by Claude →
"Marked sold. Late replies get the auto-reply.", deal *Sold · 1 delivered*;
second reply "Hi" (id 3) → `auto_reply_sent_at` 23:07:53 and forwarded.
Every Step 2 path is now live-proven: sign-up confirmation, YES, deal MMS,
status callback, reply forward, Mark sold, late-reply auto-reply.
**Owner observation:** on the iPhone the texts arrive in TWO threads —
"+1 (888) 423-7522" (the SMS: confirmation, auto-reply) and "8884237522"
(the MMS deal). Known iPhone/carrier behaviour: SMS and MMS from the same
toll-free number can be threaded separately. Options recorded in TASKS.
⚠️ Chrome-driving notes: screenshots of this tab time out (background
window); drive with `javascript_tool` (`button.click()`, override
`window.confirm` for the send) and read `[role=status]`.

## 2026-09-16 (late night, 3) — Orders Recycle Bin: checkbox per row, select-all in the header, one "Delete … Forever" button for the selection — DEPLOYED + live-verified (no SQL, no env vars)

**Later — DEPLOYED + live-verified** in the owner's Chrome (`/admin/orders?view=trash`, 20 orders): the checkbox column, the header "Select all shown" box and the red "Delete Selected Forever" button (greyed at 0) all render; ticking the $1 test order's box flips the button to "Delete 1 Forever" and enables it (then unticked — the permanent delete stays the owner's click). Single-row Restore / Delete Forever links unchanged.

Owner: "add a checkbox to each listing in the recycle bin, including one to
select all at the top of the column, and then a button to delete from the
recycle bin, if all are selected it should delete all." (Asked after I
declined to empty the bin myself — permanent deletion stays the owner's
click.) Built straight from that spec, no mockup: an extra column and one
button in the existing panel.

- `src/lib/trash-selection.ts` (pure): `selectionState(visibleIds,
  selected)` (count / all / some against the rows CURRENTLY SHOWN — search
  and filters applied — never off-screen rows), `toggleId`, `toggleAll`
  (partial or empty → select all shown; all → clear; hidden ids untouched),
  `bulkDeleteLabel` ("Delete Selected Forever" / "Delete 3 Forever" /
  "Delete All 20 Forever"), `bulkDeleteConfirmText`.
- `OrdersPanel.tsx` (trash view only): desktop table gets a first column
  with a checkbox per row and a select-all box in the header
  (`indeterminate` when partial); phone cards get a checkbox beside the
  order number and the count line becomes the select-all box ("3
  selected"); a red outline **Delete … Forever** button sits beside "Back to
  Orders", disabled at 0, always `window.confirm`s ("Permanently delete 20
  orders — everything in the Recycle Bin that is shown? This cannot be
  undone."), then ONE `delete().in('id', ids)`; single Restore / Delete
  Forever drop the row from the selection. Nothing changes in the normal
  Orders view.
- Tests: `lib/__tests__/trash-selection.test.ts` (5: visible-only counting,
  toggle, header semantics, labels + confirm text, panel wiring).

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>`
warnings) · `npx vitest run` **1435/1435 (145 files)** · `npm run build`
exit 0 from a deleted `.next`, no Turbopack build cache. **Not verified in
a browser** (admin login) — the owner's first use on the 20-order bin is the
test; the delete query is the same one the existing single Delete Forever
uses, with `.in()` instead of `.eq()`.

## 2026-09-16 (late night, 2) — `/kittcard`: a second business-card landing page for the new employee, identical to `/card` today — ONE shared component, per-person values in one file — DEPLOYED + live-verified (no SQL, no env vars)

**Later the same night — DEPLOYED + live-verified** (owner pushed; "verify it live"): `/card`, `/kittcard`, `/es/card`, `/es/kittcard` all 200 on production; the markup diff EN and ES shows only the page's own URL (canonical, hreflang, og:url) and the two language-toggle links; all four `noindex, nofollow`, canonical = own URL, `tel:2394048505`, "Hi Chris" prefill; `sitemap.xml` has 0 card entries (216 URLs). ⚠️ The very first fetch of `/kittcard` and `/es/kittcard` returned 404 while `/card` was 200 — the deploy was still rolling out (Netlify edge served the previous build for ~1 minute); the next fetch was 200 with `Cache-Status: fwd=uri-miss; stored`. Not a routing issue — re-check before diagnosing a fresh route's 404. **QR codes** for `/es/card` and `/es/kittcard` generated (segno, error level H, SVG + PNG) and handed to the owner; nothing stored in the repo.
**Branded (octopus) QR, same night:** owner asked for a code that "looks like the octopus logo". Built in the scratchpad (segno matrix → hand-drawn SVG/PNG): rounded navy or gold modules, mildly rounded finder eyes, the `nav-logo` octopus on a white disc = 22% of the code width, error level H. Verified with OpenCV's decoder at full size, 500, 300 and 220 px — all decode. Learned: **rounded finder eyes break decoding** (corner radius ≥ 0.8 module fails; 0.5 is safe) — the first draft failed every size for that reason, not the logo; the logo disc alone up to 26% was fine. A code whose whole shape IS the octopus (art-QR / halftone) was not attempted: unreliable on a business-card-sized print. Files (SVG + PNG for `/es/card` navy + gold, `/es/kittcard` navy) handed over in chat; the octopus is raster (157 px `nav-logo.webp`) — fine at card size, a vector octopus from the designer would make it all-vector.

Owner: a second employee (Kitt) is getting business cards; his QR should
land on the same page customers see today, but be switchable to his own
name and number later "without re-printing the cards". Plan repeated back
and confirmed ("go, build it"); no mockup — the page is `/card` pixel for
pixel.

**Built:**
- `src/components/card/CardLanding.tsx` — the whole card page (moved
  verbatim from `[locale]/card/page.tsx`, only the three person-specific
  values became props: the Call label, the `tel:`/`sms:` number and the
  "Hi <name>, I have your card…" prefill; the language toggle links to the
  holder's own path). Exports `cardMetadata(holder, locale)`.
- `src/lib/card-holders.ts` — `CARD_HOLDERS`: `card` (Chris, (239)
  404-8505) and `kittcard` (**deliberately Chris's name and number for
  now**). Switching Kitt over later = editing that one entry.
- `[locale]/card/page.tsx` and NEW `[locale]/kittcard/page.tsx` — two-line
  wrappers (`generateMetadata` → `cardMetadata`, page → `<CardLanding
  holder=…>`). `/es/kittcard` comes with the locale segment.
- Guards: `card-page.test.ts` now checks EVERY holder path is absent from
  the sitemap, both routes are thin wrappers over the shared component, the
  component carries no name/number of its own, and Kitt's entry equals
  Chris's until changed. `phone-hours`, `reviews-page`, `storefront-photo`
  tests read the component instead of the route file.

**Verified on dev:** `/card`, `/kittcard`, `/es/card`, `/es/kittcard` all
200; a markup diff of `/card` vs `/kittcard` shows ONLY the page's own URL
(canonical, hreflang alternates, og:url) and the two language-toggle links —
same buttons, same number, same "Hi Chris" prefill; both `robots: noindex,
nofollow`; neither in the sitemap. **Search Console impact: none** — both
pages are noindex/nofollow and off the sitemap, so nothing changes in any
GSC report; no redirects, no proxy-matcher change, no SQL, no env vars.

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>`
warnings) · `npx vitest run` **1430/1430 (144 files)** · `npm run build`
exit 0 from a deleted `.next` (both card routes listed), no Turbopack
build cache.

## 2026-09-16 (late night) — In-Store Sale: first live test PASSED (order recorded, receipt sent, order recycled); one label fix STAGED; a pre-existing gap found — automatic invoices have never been written (service_role has no grant on `invoices`) → `supabase/invoices-service-role-grant-2026-09.sql`

Owner: "do the test sale for me and then delete it once confirmed." Run in
the owner's signed-in Chrome on production:
- **Recorded:** Not listed · "Test sale" · Other · $1 · Chris Surette ·
  (239) 404-8505 · info@naplesestatejewelry.com · Cash → "Sale recorded ·
  Order NEJ-20260917-MFK96 · $1.06". Database (service read): `payment_status
  paid`, `order_status completed`, `fulfillment_status picked_up`,
  `payment_method in_store_cash`, `payment_reference "In store · Cash"`,
  `paypal_capture_id null`, subtotal 1.00 / tax 0.06 / total 1.06, the line
  `product_id null`, `inventory_number null`, `title_snapshot "Test sale"`;
  `order_emails` has the automatic receipt row (to info@, "Receipt for order
  NEJ-20260917-MFK96…", sent_by null). The order page showed "Payment
  method: In store · Cash" and the receipt under Email History.
- **Deleted:** Delete order → "Yes, move to Recycle Bin" (no inventory
  choice — nothing to return); `deleted_at` set 01:36Z, gone from the
  active list. The owner may empty the Recycle Bin whenever.
- **Bug found + fixed (STAGED):** the panel said "Receipt: Not emailed"
  although the receipt HAD gone out. `receiptEmailed` was derived from
  `finalizePaidOrder`'s overall flag, which also covers the invoice upsert —
  and that upsert fails. The route now reports the actual `order_emails`
  receipt row. Gate: tsc 0 · lint 0 (3 known warnings) · 1428/1428 · build
  exit 0, no Turbopack build cache.
- **Pre-existing gap, not new:** `public.invoices` is granted to
  `authenticated` only (`sales-workflow.sql:308`), so every AUTOMATIC
  invoice upsert made with the service role — after every PayPal capture
  (capture-order + webhook via `lib/order-finalize.ts`) and at PayPal order
  creation (`create-order` line ~405) — has failed with "permission denied
  for table invoices" and was only logged. Receipts still went out (the
  `order_emails` grant exists), so it was invisible; the order page just
  reads "No invoice generated yet" until an admin clicks Generate invoice.
  Fix = **`supabase/invoices-service-role-grant-2026-09.sql`** (grant
  select/insert/update to service_role + any owned sequence; owner runs it
  once). Recorded as the standing gotcha "service_role bypasses RLS, not
  privileges".

## 2026-09-16 (night) — Admin → In-Store Sale: a one-screen sale recorder for showroom sales (card taken on PayPal Zettle) — DEPLOYED (no SQL, no env vars)

**Later the same night — DEPLOYED + live-verified** (owner set up Zettle, pushed, "verify it live"): `/admin/in-store-sale` 307 → sign-in and `POST /api/admin/in-store-sales` → 401 signed out on production. The owner's $1 test (TASKS step 3) is still to come.

Owner: "best way to take a credit card in the store while we're standing
together … currently the best way is to create an item quickly and then
checkout and it's time consuming." Recommendation given and accepted: take
the card on **PayPal Zettle** (Tap to Pay on the iPhone; card-present ≈ 2.3%
+ 9¢ vs ≈ 3.5% + 49¢ for a card typed into the PayPal button, chip/tap fraud
liability shifts to the issuer, no PayPal risk flags from many cards keyed on
one device), and let the site only RECORD the sale. Owner: "go ahead with
the mockup, zettle, no need for paypal fallback"; mockup approved
(https://claude.ai/artifact/5o6VdpQjChYp11JJPCqS8X — after a brief "scrap
the listed-item screen … actually wait … yes, build it"; both item modes
built).

**What it is:** `/admin/in-store-sale` (nav entry "In-Store Sale" after
Orders). One form: (1) Item — *Listed item* (search by inventory # or title
among available products, the match highlighted with its live price, "Price
sold" editable) or *Not listed* (what sold, Gold/Silver/Other, price,
optional weight + purity); (2) Customer — first/last name, cell, email
optional; (3) Paid by — Card · Zettle / Cash / Zelle / Check + a note. The
Total card shows item, 6% FL tax, total and "Collect $X on Zettle before
recording"; **Record sale** → a "Sale recorded" panel (order number, item,
customer, paid by, total, receipt emailed / not) with New sale + Open order.

**How it records (no new SQL):** `POST /api/admin/in-store-sales`
(`requireAdmin`) → `create_paypal_order` (order + line, `payment_method
in_store_<method>`, shipping `pickup`) → `capture_paypal_order` (marks paid,
flips a listed product to sold with `sold_price` = price sold, row-locked
like a web sale; `item_conflict` = "just sold online", nothing recorded) →
one stamp update (payment_method back to in-store — the capture RPC writes
`paypal` — no PayPal capture id, reference "In store · …",
`fulfillment_status picked_up`) → `revalidateTag('shop-catalog')` +
`scheduleProductStatusHooks` for a listed item (eBay/Etsy end, Deep Field)
→ `finalizePaidOrder` (invoice row, customer receipt when an email was
given, owner new-order email). **Unlisted items create NO product row**
(order line with `product_id null`, `inventory_number null`, the metal /
purity / weight as snapshots) — nothing can leak into the shop, the feed or
the marketplaces. Deviation from the mockup, recorded in `DECISIONS.md` →
*"In-store sales: Zettle takes the card…"*; the mockup's "hidden inventory
record with the next number" was dropped for that reason. The mockup's
Gold/Silver/Diamonds/Watches "Category" became **Metal: Gold / Silver /
Other** because `products.category` is Gold | Silver and an unlisted line
only needs a metal snapshot.

**Files:** `src/lib/in-store-sale.ts` (pure: price parsing, totals via
`calculateFlSalesTax`, `normalizeInStoreSaleInput`, payment-method values +
`paymentMethodLabel`), `src/lib/__tests__/in-store-sale.test.ts` (7),
`src/app/api/admin/in-store-sales/route.ts`,
`src/app/[locale]/admin/in-store-sale/page.tsx`,
`src/components/admin/InStoreSaleForm.tsx`; `AdminHeader.tsx` (section +
nav); `OrderDetailPanel.tsx` + `PrintOrderClient.tsx` now print the payment
method through `paymentMethodLabel` ("In store · Card · Zettle", "PayPal",
"Manual") instead of the raw value.

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (3 known `<img>`
warnings) · `npx vitest run` **1428/1428 (144 files)** · `npm run build`
exit 0 from a deleted `.next` (both new routes listed), no Turbopack build
cache · dev: `/admin/in-store-sale` and `/es/admin/in-store-sale` 307 →
sign-in signed out, `POST /api/admin/in-store-sales` → 401 signed out.
**Not verified in a browser** (admin needs the owner's login) — first real
use is the test in `TASKS.md`.

## 2026-09-16 (evening) — Product schema reads the canonical price, so SOLD pages carry a price: the 2 Search Console "Missing field price" errors fixed for good — DEPLOYED + validations started (no SQL, no env vars)

**Later the same night — DEPLOYED + live-verified:** #77 → `price "237"` SoldOut, #53 → `"1026"` SoldOut (EN + ES), the in-stock cuban chain unchanged (`"1018"`, priceValidUntil 2026-09-19, InStock — live spot moved it from 1009). **Validate fix clicked on BOTH reports** in the owner's Chrome: Product snippets → "Validation started · 9/16/26" (quick initial validation passed), Merchant listings → "Validation started · 9/16/26". Google's full pass takes days to ~2 weeks and emails the result. ⚠️ GSC ref clicks on VALIDATE FIX do nothing — click by coordinate (`memory: gsc-page-indexing-2026-09-07`).

Owner: "go with option 1, and is there a way to fix this for good? I don't
want issues every time an item sells." Root cause and the durable rule:
- The Product JSON-LD on `shop/[id]/page.tsx` copied the STOREFRONT LABEL
  into `offers.price` and only when it was numeric. With the admin "hide
  sold item prices" setting on, a sold item's label is "Sold", so every sold
  page emitted an Offer with `availability: SoldOut` and no `price` — which
  Google rejects ("Missing field price"), and which would recur on every
  future sale.
- **Now the schema reads the canonical price VALUE** (`getProductPriceValue`:
  the recorded `sold_price` lock → manual amount → spot price) through a new
  pure helper `src/lib/product-ld.ts` (`productOfferLd`). A sold page emits
  `price` + `SoldOut` and drops `priceValidUntil` (a sale is history, not an
  offer with a shelf life); an in-stock page is byte-for-byte what it was.
  The visible page still says "Sold" / "Vendido" — only the machine-readable
  schema carries the number.
- **No numeric price at all** (a manual "Contact for price" label) → the page
  emits NO Product schema (breadcrumb + store schema stay). Google rejects
  both an Offer without a price and a Product without offers/review/rating,
  so an honest plain page beats an invalid rich result. `DECISIONS.md` →
  *"Product schema: the Offer price is the canonical value…"*.
- Tests: `src/lib/__tests__/product-ld.test.ts` (sold → price + SoldOut, no
  validity window; in-stock → price + InStock + priceValidUntil; null/NaN/
  negative → null; the recorded sale price wins, else the last asking price).

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 (the 3 known `<img>`
warnings in the Text Deals composer) · `npx vitest run` **1421/1421 (143
files)** · `npm run build` exit 0 from a deleted `.next`, no Turbopack build
cache. **Verified on `next start` (port 3003):** `/shop/…-crossed-keys-77`
→ `price: "237"` + SoldOut, visible "Sold"; `/shop/tiffany-co-…-1895-53` →
`price: "1026"` + SoldOut; `/es/shop/…-53` → same with "Vendido";
`/shop/14k-gold-semi-solid-cuban-link-chain-necklace` (in stock) unchanged:
`price: "1009"`, `priceValidUntil`, InStock.

**After the owner pushes:** I click **Validate fix** on BOTH Search Console
reports (Product snippets and Merchant listings read the same two pages),
then confirm the live JSON-LD with curl. Merchant Center context (owner
asked): nothing is sold through Merchant Center; the feed lists AVAILABLE
items only and this schema is what Google reads for free product listings
and "automatic item updates" — keeping it valid on sold pages just stops
the errors, it does not list sold items anywhere.

## 2026-09-16 — Search Console "Some fixes failed" email decoded: the redirect validation was doomed by design (noise); the one real item is 2 SOLD product pages with a price-less Offer (no code change yet)

Owner: "I got an email from Google Search Console today saying some of my
pages had issues." Read in the owner's Chrome (URL-prefix `.com` property,
data stamped 9/13–9/15):
- **The email (GSC Messages, Sep 16: "Some fixes failed for Page indexing
  issues") is the 09-06 *Page with redirect* validation — Failed 9/15, 18
  failed / 35 pending of 53 URLs.** Every listed URL re-checked live with
  curl and every one is a correct 308 to its real page (`/en/...` → `/...`,
  `/es/` → `/es`, `/index.html` → `/`, `/auctions` → `/shop`,
  `/shop/new-listing-06` → the slug). GSC only counts a URL as "fixed" once
  it is indexed, and a redirect never is, so that validation could never
  pass. Nothing to fix; ⛔ do not "Start new validation" on the redirect
  reason again (`memory: gsc-page-indexing-2026-09-07`).
- Page indexing otherwise: *Discovered – currently not indexed* **0** (was 5),
  canonical `/contact?item=` rows 146 (by design), noindex 12 (legal pages),
  404s 9, crawled-not-indexed 5, robots.txt validation still *Started*.
  Indexed count ~7 more than 09-07.
- **Real item — Product snippets AND Merchant listings: 13 valid / 2 invalid,
  "Missing field price (in offers)", first detected 8/30.** The two items are
  the two SOLD product pages: `/shop/…-crossed-keys-77` (charm bracelet) and
  `/shop/tiffany-co-…-1895-53` (ladle). Live JSON-LD confirms: the Offer
  carries `availability: SoldOut`, `priceCurrency: USD` and no `price`,
  because the admin "hide sold item prices" setting turns the label into
  "Sold" and `shop/[id]/page.tsx` only emits `price` when the label is
  numeric (`isNumericPrice`). Google requires a price on every Offer, sold
  out or not. Effect: those two pages lose rich-result eligibility (the
  other 13 are fine). Options for the owner, recorded in `TASKS.md`:
  emit the recorded `sold_price` as the Offer price (keeps `SoldOut`, keeps
  the availability audit rule in `DECISIONS.md`), or leave it — sold pages
  do not need a merchant listing. Warnings (aggregateRating / review /
  shippingDetails / hasMerchantReturnPolicy / brand type / validFrom) are
  "improve appearance" only, unchanged since August.
- Breadcrumbs 37 valid / 0 invalid; HTTPS 41/0; Core Web Vitals "no data".
No app files touched.

## 2026-09-16 — Twilio toll-free verification: checked in the console, still *In review*, nothing pending on our side (no code change)

Owner: "I still haven't gotten the email we were waiting for." Checked in
the owner's Chrome (Twilio One Console → Trust Hub → Registrations →
Toll-free → `HHeab4c17886ac478baebb3b5177140102`):
- Status **In review**, last updated Sep 15, 2026 (submitted 09-15 late
  evening, so one business day so far). Twilio's own help article ("Toll-Free
  Message Verification for US/Canada") says to **allow approximately 3–5
  business days** — that puts a decision around **Thu 09-18 to Tue 09-22**.
- *In review* is the API's `IN_REVIEW` state = received and being processed.
  A problem would show as **Rejected** with a reason code; there is no
  "action required" state, no notification in the console bell, and every
  submitted field re-read as intended (Marketing, 100/mo, web-form opt-in,
  both proof PNG URLs, terms + privacy URLs, notification email
  `info@naplesestatejewelry.com`, compliance profile Naples antiques llc at
  6240 Shirley Street ste 104).
- Nothing to fix or resubmit. Until approval every send from the number
  returns Twilio error 30032 (blocked, unverified) — Step 2 already treats
  30032/30034 as "not yet", so pending sign-ups are safe.
- ⚠️ The decision email goes to **info@** (Google Workspace, the .com
  mailbox) — check that inbox (and its spam folder), not the Gmail account.
- Unrelated notice seen on the number's Voice tab: "assigned emergency
  address but the terms and conditions have not been accepted" — voice
  only, irrelevant to messaging, left alone.
Dev preview started on port 3007 at the owner's request; no app files
touched.

## 2026-09-15 (late night, 3) — /card: "Join the List" tile + a tighter card page — DEPLOYED (owner pushed + checked production; no SQL, no env vars)

Owner: mockup of three placements
(https://claude.ai/artifact/ApjXkZzv87eLAcwUVeaZoM) → **Option C**, a
full-width tile under the What We Buy / Shop / Instagram / Facebook grid,
tinted like the window's "Text-only deals" box (`#fffbe8` / `#e9c349`), bell
icon, "Join the List · email or text deals" / "Unirse a la Lista · correo o
texto". New `components/card/CardJoinListButton.tsx` (the page's only client
piece; loads `HomeSubscribeModal` on the first tap exactly like the homepage
launcher) — the card and the site grow ONE list with one consent record.
Not gold: the review ask stays the card's one filled button.

**Compacting (owner ask, kept when the option changed A → C):** language bar
`py-2.5` → `py-1.5` (39 → 31px), pills `minHeight` 2.9 → 2.6rem (46 → 42px)
with `gap-1.5`, stack `mt-3`, logo `h-11` → `h-10`, tiles `py-3` → `py-2.5`,
the two bottom outline buttons 2.75 → 2.6rem. Measured at 375×812: tiles +
the new Join tile end at **625px, the same line the four-tile grid ended on
before** (624.5). The Join tile is one line in both languages: Spanish
content is 231px in a 296px tile at 360 wide; the hint `truncate`s rather
than wrapping on anything narrower (owner, 2026-09-15: never two lines).
Preview-verified EN + ES at 320 / 360 / 375: tap → the window opens with
Text preselected, Escape closes it. Guard in `card-page.test.ts` (8/8). tsc
0 · lint 0 errors · 1415/1415 · build 0.

## 2026-09-15 (late night, 2) — Join the List window: "monthly-ish" + roomier on desktop — DEPLOYED with (3) (no SQL, no env vars)

Owner asks, same night: the Email option's hint "weekly-ish" → **"monthly-ish"**
("mensual, más o menos"); on desktop, bigger option subtext and a window that
"spreads out a bit more"; **phones unchanged**. `HomeSubscribeModal.tsx`, all
desktop changes behind Tailwind `md:` (≥768px): panel 480 → 580px, header /
form / success padding 20 → 32px sides, form gap 14 → 20px, option row py 8 →
12px, option labels 9.9 → 12.2px and hints 8.8 → 11.5px, title 24 → 28px,
intro 14 → 15.2px, yellow box padding + consent statement 10.6 → 11.5px.
Measured in the preview: desktop 1280 = the numbers above; phone 375 = width
351, labels 9.92 / hints 8.8, gap 14px, padding 20px, fields 16px — identical
to before. Guard test now pins the two hints (11/11). Lint 0 errors (3
pre-existing `<img>` warnings in TextDealsManager), build 0.

## 2026-09-15 (late night) — Join the List window: no iOS focus zoom — DEPLOYED with (3) (one CSS rule, no SQL, no env vars)

Owner, on the phone: tapping a field in the window "zooms in a bit" and the
page has to be zoomed back out afterwards. Cause: iOS Safari zooms the page
whenever a focused field's text is under 16px, and the window's fields are
the site's 14px `.form-field`. Fix (`globals.css`, next to the identical
admin-editor rule from 09-02): `@media (hover: none) { .home-subscribe-modal
:is(input, textarea) { font-size: 1rem } }` — touch screens only, desktop
unchanged. Guard added to `home-subscribe-modal.test.ts` (10/10). Build 0.
⛔ Chromium cannot reproduce the zoom; the owner checks it on the phone
after the next push (memory: phone-editor-safari-measure-first).

## 2026-09-15 (night) — Step 2 BUILT + STAGED: Twilio sending, reply-YES confirmation, STOP/HELP, Text Deals (photo + price overlay → picture message), replies forwarded to the owner's cell, Mark sold auto-reply, 15-minute sweep (⚠️ owner SQL + 2 secret env vars + the number's webhook, then push)

Owner: "build step 2" (and, mid-build, "do the netlify variable work for me
too"). Design = mockup v2 sections 3b/3c + the 09-15 decisions; rules in
`DECISIONS.md` → *"Text deals: reply is the claim…"*.

**New `lib/text-alerts/`** (server unless noted):
- `config.ts` — env (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`,
  `TWILIO_FROM_NUMBER`, `TWILIO_FORWARD_TO` default +12394048505,
  `TEXT_ALERTS_CRON_SECRET`), `twilioConfigured()`, the two webhook URLs from
  `SITE_URL`. **Nothing sends while the three TWILIO_* are missing** — every
  sender returns "not configured", so the batch is safe to deploy before
  Twilio approves the number.
- `twilio.ts` — Messages API over plain `fetch` (no SDK), 15 s timeout, typed
  `TwilioError`, StatusCallback on every send (so delivery results need no
  console setup).
- `signature.ts` (pure) — `X-Twilio-Signature` HMAC-SHA1 check + form-body
  parse; test uses Twilio's documented vector.
- `messages.ts` (pure) — the words on file with Twilio (confirmation, opt-in
  reply, HELP), `dealText()` (brand + line + price + owner's message + STOP
  line once, ≤ 600 chars), `forwardText()` (who, which deal, `[1st]`),
  `classifyInbound()` (yes/y/yeah/start/si… in any case with punctuation →
  confirm; stop/unsubscribe/cancel/end/quit → stop; help/info → help; a
  sentence containing "yes" → reply), `twiml()`.
- `deal-input.ts` (pure) — form → row (`$1,460` formatting, default message).
- `card.ts` — the picture: photo fitted inside 1080×1350 (never enlarged),
  dark band, price in Caslon Bold, line in Hanken, brand mark, "FIRST REPLY
  WINS" pill; JPEG ≤ ~600 KB (re-encode at 70, then 0.8×); `toOwnedBuffer`
  before Storage (the SAB trap). Fonts traced into
  `/api/admin/text-deals/**` + `/api/admin/text-alerts/**` in next.config.
- `confirmations.ts` — `sendConfirmation(phone)`: attempt recorded on the row
  BEFORE the send (`sms_confirmation_attempts`, `_attempted_at`,
  `_sent_at`), ≤ 5 attempts, logged in `text_system_messages`; never throws.
  Twilio errors 30032 / 30034 ("our number is not verified / registered
  yet") do NOT count toward the cap, so everyone who joins while Twilio is
  still reviewing the number is confirmed by the first sweep after approval
  (added after the SQL was run, before the push).
- `deals.ts` — `storeDealPhoto` (WebP under `text-deals/<id>/`),
  `buildDealCard`, `startDealSend` (queue one `text_deal_sends` row per
  CONFIRMED number FIRST, then a pass), `runDealSendPass` (claims each row
  `queued → sending` before the Twilio call, 40 per request, marks the deal
  `sent` when none remain), `sendDealTest`, `markDealSold` /
  `markDealAvailable`.
- `inbound.ts` — YES → confirmed + TwiML opt-in reply; STOP → stopped, no
  reply (Twilio answers STOP itself on US numbers); HELP → recorded only
  (same reason); anything else → stored in `text_inbound` keyed by
  MessageSid (retries inert), tied to the number's last deal, forwarded to
  the owner's cell with `[1st]`, and answered with the sold line once per
  number when the deal is already sold. Unknown numbers are forwarded too.
- `sweep.ts` — confirmations missed by the sign-up (25/run, 6 h between
  retries, 5 max) + another send pass for deals still `sending`.

**Routes:** `POST /api/webhooks/twilio/inbound` (signed; TwiML) ·
`POST /api/webhooks/twilio/status` (signed; updates the send / system row by
SID) · `POST /api/admin/text-alerts/sweep` (`x-cron-secret`) ·
`/api/admin/text-deals` GET list + POST draft · `photo` (raw body,
`?dealId=`) · `preview` (renders + stores, returns URL + bytes) ·
`[id]` GET (tally + replies with `first`) / PATCH (edit draft | `sold` |
`available`) · `[id]/send` (`{}` = everyone confirmed, `{ test: true }` =
the owner's cell only) · `POST /api/admin/subscribers/resend-confirmation`.
`/api/subscribe` now `await`s `sendConfirmation` inside try/catch (never
fails the sign-up; guarded by test + source guard).

**Admin:** new **Text Deals** page (`[locale]/admin/text-deals`,
`components/admin/TextDealsManager.tsx`): photo → price → one line →
message (live "text as it will read") → Preview (server render) → "Send a
test to (239) 404-8505" → "Send to N" (confirm dialog); deals list; a
selected deal shows the tally and the replies in clock order with the first
flagged, an editable late-reply line, **Mark sold to <first>** / Mark still
available. Nav entry after Subscribers. Subscribers table: **Resend YES** on
pending rows. Storage GC now keeps `text_deals.photo_path / card_path`.

**SQL `supabase/text-deals-2026-09.sql`** (⚠️ owner runs BEFORE the push):
subscriber columns (`sms_confirmation_*`, `sms_last_deal_id`), tables
`text_deals`, `text_deal_sends` (unique deal+phone), `text_inbound`
(unique MessageSid), `text_system_messages` — all service-role only;
pg_cron `nej-text-alerts-sweep` every 15 min reading
`TEXT_ALERTS_CRON_SECRET` from Vault.

**Netlify (in the owner's Chrome):** `TWILIO_ACCOUNT_SID` (from the console
URL), `TWILIO_FROM_NUMBER` +18884237522, `TWILIO_FORWARD_TO` +12394048505
created (all scopes, same value everywhere; the SID saved "without marking
as secret"). `TWILIO_AUTH_TOKEN` and `TEXT_ALERTS_CRON_SECRET` are the
owner's to paste (secret-marked) — this agent never handles token values.

**Tests:** `lib/__tests__/text-alerts.test.ts` (16: keywords, the words,
deal text cap + single STOP line, forward text, TwiML escaping, Twilio's
signature vector, form-body parse, price formatting, form validation, source
guards: both webhooks check the signature, the sign-up wraps the
confirmation in try/catch, sends are queued before sending and only to
confirmed numbers, GC keeps deal paths, fonts traced);
`app/api/subscribe/route.test.ts` +1 (email-only never texts; a failed
confirmation cannot fail the sign-up). **1411/1411 (142 files)** · tsc 0 ·
eslint 0 errors (3 `<img>` warnings in the admin composer, same as the
social panels) · build + full lint: see the staging line in `TASKS.md`.

**Not verified in a browser:** the admin page needs the owner's login, and
no message can be sent until the number is verified. Verification plan in
`TASKS.md` (the first real test = the owner's own cell).

**Later the same night — DEPLOYED.** Owner ran the SQL (verified from the
editor: 4 tables, `nej-text-alerts-sweep` active `*/15`, Vault secret
present), pasted the two secrets in Netlify, pushed. Live: unsigned POSTs to
both webhooks → 403 (so the Twilio variables are loaded), sweep without the
secret → 401, admin API signed-out → 401, homepage intact. The cron tick
before the deploy logged one 404. **Inbound webhook saved** on the third
try, once the owner fronted the tab: Twilio's "Edit messaging
configuration" drawer refuses to save while the BACKUP webhook URL is
empty, and says so only in small grey text under that field — the first
two saves silently did nothing. Both slots now carry
`…/api/webhooks/twilio/inbound`, HTTP POST, confirmed on the summary.
Step 2 is fully deployed; the only wait is Twilio's toll-free verification.

## 2026-09-15 (evening) — Join the List batch DEPLOYED + live-verified; Twilio account, toll-free number and registration form done to the review screen; follow-up STAGED (window copy + the two opt-in proof screenshots the registration links to)

**Deployed and live-verified** (owner ran the SQL and pushed; "verify it
live"): `/` and `/es` carry the button (curl + Chrome); `/terms`, `/es/terms`
have `id="text-messages"` + the section; `/privacy` the bullet; `POST
/api/subscribe` with a fiction-block number → 400; a real **Text** sign-up
from the live window with the owner's cell → "You're on the list. One more
step for texts" (so `subscribe_homepage_v2` exists in production); Admin →
Subscribers shows the row as *Text · Pending YES* with the three tiles.

**Twilio, driven in the owner's Chrome (`memory: hero-join-list-text-alerts`):**
- Account created by the owner (sign-up, plan, card = theirs). Onboarding:
  Messaging, with code; Pay as you go; balance $50.
- Primary compliance profile **Approved** the same hour (friendly name Naples
  Estate Jewelry, legal name "Naples antiques llc" — matches the EIN's
  entity; the owner did the photo-ID / selfie step on their phone; the
  "business website" field there wanted the bare `https://` URL).
- **Toll-free number bought: +1 (888) 423-7522** (SMS + MMS + Voice, $2.15
  now and monthly; owner said "buy it"). Nine numbers containing 4653 (GOLD)
  existed, none at a clean word break.
- ⛔ The owner's cell (239) 404-8505 cannot be the sending number: Twilio only
  sends from numbers it hosts, and hosted-SMS is landline/toll-free only.
  Deals go out from the 888 number; replies are forwarded to the cell.
- **Toll-free registration filled to "Review and submit"** (not submitted):
  legal name Naples Antiques LLC · DBA Naples Estate Jewelry · Private
  profit · US EIN (owner typed it) · website · volume 1,000/mo · use case
  Marketing · description (≤500 chars: what we text, web-form opt-in with an
  unchecked box beside the full disclosure, YES confirmation, only confirmed
  numbers, STOP in every message) · sample message ("Naples Estate Jewelry:
  Just in - 14K gold rope chain, 22 in, 18.4 g, $1,460. Not on the website.
  First reply takes it. Pickup at our Naples showroom or we ship. Reply STOP
  to opt out.") · opt-in type Web form · **opt-in proof = two hosted
  screenshot URLs** (`/assets/images/compliance/sms-optin-phone.png` and
  `-desktop.png`, see below) · terms `/terms` · privacy `/privacy` · keywords
  YES, START · opt-in auto-reply · HELP auto-reply · not age-gated ·
  additional-info paragraph · notification email info@. Twilio takes URLs
  only (no upload) for the proof, hence the screenshots ship on the site.
- Status callback / webhook URL fields left blank (Step 2 sets them).

**Late evening — follow-up DEPLOYED, registration SUBMITTED.** After the
owner's push: both proof PNGs live (200, `image/png`, 235,911 B and 659,413 B
= the staged bytes); the Twilio review re-checked (volume 100, Marketing,
both proof links, terms + privacy) and **Submit registration** clicked at the
owner's word → "Thanks for submitting your toll-free registration! Your
toll-free registration is being reviewed." Number stays *Messaging disabled*
until Twilio approves (email to info@). ⚠️ Chrome-driving note: a background
tab stops repainting — five identical screenshots and a capture timeout —
so the submit waited until the owner fronted the tab ("front").

**Follow-up batch (DEPLOYED with the above; no SQL, no env vars):**
- `HomeSubscribeModal.tsx` pitch (owner, two asks): "We text a quick photo
  with the details (metal, weight, size) and the price. These often go at
  scrap price or just above, never full price, and the first person to reply
  takes it." (EN + ES; the owner's own pricing statement, not a site claim
  invented here).
- `public/assets/images/compliance/sms-optin-phone.png` (780×1688, 236 KB)
  and `sms-optin-desktop.png` (1600×1125, 659 KB): the live window on Text,
  captured headless (`Page.captureScreenshot`, deviceScaleFactor 2 for the
  phone) — PNG on purpose, a compliance screenshot a reviewer opens, not a
  site image (the WebP rule is for site media). They are the URLs the
  registration links to; the registration is submitted only after this is
  live.
- Gate: `home-subscribe-modal.test.ts` 9/9 · tsc 0 · eslint 0 on the file ·
  `npm run build` exit 0 (below).

## 2026-09-15 — hero email form → ONE "Join the List" button + Email / Text / Both window; text-alert phone list (Step 1) BUILT, dev-verified, STAGED (⚠️ needs owner SQL before deploy; no env vars)

**Owner asks, in order.** (1) "convert the email subscriber sign up fields on
the homepage hero into a button that opens up a new modal … give the option
for the user to add their phone number for subscriber text messages … allow
the admin to grow a phone number or text message mailing list where I can
text out deals and people can respond quickly to claim them, mock it up and
plan it and show it to me before implementation." (2) "fold the input fields
into a single button that opens the modal and allowed users to choose either
email signup only or text message, etc." (3) On mockup v1's seven questions:
"1B, 2text, 3 use stores phrasing, 4 go with recommended, 5 txts will be for
pieces never listed on the site, informal photos with price overlay if we can
do that from within admin, 6 twilio free, 7 explain better." (4) On v2's two
open questions: "yes to both". Mockup (v1 → v2, same URL):
https://claude.ai/artifact/Wnst13mirihcKMmoSgfT7B. Rules recorded in
`DECISIONS.md` → *"The hero sign-up is one button…"* and *"The hero's compact
limits were re-measured…"*.

**Built — Step 1 (this batch, no texting provider needed):**
- `components/home/HomeSubscriberForm.tsx` (name kept): today's caption over
  ONE gold **Join the List** button (Option B). The window is
  `components/home/HomeSubscribeModal.tsx` (NEW), loaded on the tap via
  `next/dynamic` `ssr: false`, portalled into `<body>` (the overlay lives inside
  transformed panes), `role="dialog"`, focus moved in/out, Tab trapped, Escape
  and backdrop close, page scroll locked while open. Email / Text / Both
  radiogroup, **Text preselected**; Name (optional); Email (email/both); Cell
  number with `+1` (text/both) + the "Text-only deals" box: pitch, the
  store-voice checkbox ("Text me the moment a good deal drops. Pieces move
  fast; first reply takes it."), the carrier statement with Privacy Policy +
  Text Message Terms links. Consent box NEVER pre-ticked. Success: email-only
  "You're on the list."; text: "Before any deal goes out, you'll get one text
  asking you to reply YES. Nothing is sent until you do." (true now and after
  the texting batch). EN + ES throughout.
- `lib/subscriber-phone.ts` (NEW, pure): `normalizeUsPhone` (US only, E.164,
  rejects non-dialable / fiction-block numbers), `formatUsPhone`, channel
  parsing, `SMS_CONSENT_TEXT` en/es + `SMS_CONSENT_VERSION` = 1,
  `SMS_CONSENT_LINKS`, admin labels.
- `app/api/subscribe/route.ts`: `{ channel, fullName, email?, phone?,
  smsConsent?, locale }` → per-channel validation (email required for
  email/both; dialable number AND ticked box for text/both) → RPC
  `subscribe_homepage_v2` with the SERVER's copy of the consent statement +
  version (never text from the browser). Returns `{ success, channel,
  smsStatus }`.
- `supabase/text-subscribers-2026-09.sql` (NEW, ⚠️ owner runs BEFORE deploy):
  `homepage_subscribers.email` nullable; `phone_e164` (unique partial index,
  format check), `sms_status` (pending / confirmed / stopped),
  `sms_consent_at`, `sms_consent_text`, `sms_consent_version`,
  `sms_confirmed_at`, `sms_stopped_at`; check "email or phone";
  `subscribe_homepage_v2(...)` (security definer, service_role only): match by
  email then phone, merge, a phone already on another row stays there, fresh
  tick → `pending` unless already confirmed on the same number. The old
  `subscribe_homepage` is left in place.
- Admin → Subscribers: `lib/marketing.ts` `buildSubscriberDirectory` (email
  audience + every phone row; a phone-only or unsubscribed-email row appears
  with an empty email; tolerates the migration not being run yet — code
  `42703` → email audience alone); `lib/subscriber-sort.ts` + `SubscriberRow`
  gain `phone` / `smsStatus`, sort keys `phone` / `alerts`,
  `subscriberAlertsLabel`, `subscriberRowKey`; `SubscribersManager.tsx`:
  Phone + Alerts columns (channel pill + status pill), "N reachable by email ·
  M on the text list", "Show: text list only", "Copy Confirmed Numbers"
  (YES-confirmed only), Delete by number for text-only rows;
  `admin/subscribers/page.tsx`: three tiles (reachable by email · confirmed for
  texts · text pending YES); `api/admin/subscribers` DELETE accepts `{ phone }`.
- Legal: `LegalSection.id` (anchor, `scroll-mt-28`); Terms → **"Text Message
  Program"** section (`#text-messages`, EN in the page, ES in
  `lib/spanish-legal-copy.ts`: recurring automated marketing texts, not a
  condition of purchase, frequency, rates, the YES step, STOP / HELP, carriers
  not liable, numbers never shared with third parties); Privacy → one bullet
  (STOP; "We do not share mobile numbers or text-message consent with third
  parties or affiliates for their marketing purposes.").
- Hero compact mode (`HomeHeroOverlay.tsx`): the compact rule bodies dropped
  the `-fields` / `-input` / `-privacy` hooks; **every band limit
  re-measured** (table in `DECISIONS.md`; seven limits: 393 / 373 / 353 / 318 /
  328 / 388 / 392, per language below 640, shared from 640 up).
- Tests: `lib/__tests__/subscriber-phone.test.ts` (NEW, 10),
  `home-subscribe-modal.test.ts` (NEW, 9 source guards: Text preselected,
  never pre-ticked, store wording, statement + links, dialog + portal, no
  "we just sent", terms anchor EN+ES, privacy sentence),
  `subscriber-sort.test.ts` (+4), `app/api/subscribe/route.test.ts` (+3; the
  old RPC expectation → v2), `hero-short-screens.test.ts` (hooks + the seven
  limits, rejects the nine old ones, pins the on-tap dynamic import).
- Docs: `features/lead-capture.md`, `STRUCTURE.md`, `DECISIONS.md` (two
  entries), this file, `CURRENT_STATUS.md`, `TASKS.md`.

**Hero re-measure (the sign-up block is ~80px shorter, so the 09-13 limits
would have compacted screens that now fit).** Headless Chrome over CDP
(`chrome.exe --headless=new --remote-debugging-port`, a ~120-line node script
in the session scratchpad, not kept): per locale × width, load `/` or `/es`,
wait for `.home-hero-overlay.is-ready` AND for `document.getAnimations()` to
settle, then per height `Emulation.setDeviceMetricsOverride` + write
`--app-vh` = `innerHeight` (exactly what a fresh load does) + two rAF, and
measure the headline / sign-up block / buttons / New Arrivals rects.
- ⚠️ **Trap found and fixed:** the first pass measured the low heights while
  the bottom block was still sliding up (720ms after a 500ms delay, 18px), which
  shifted the block 9–17px between runs, produced 19 phantom "overlaps"
  (in cells where compact was not even active) and a phantom non-monotonic
  column at 349px. Waiting for the animations made every column monotonic.
- Compact OFF (temporary `return ''` in `compactBandCss`, removed): EN + ES,
  84 widths 320–1920 × 15 heights 340–620 = 2,520 cells. Tallest tight/
  overlapping window per width → the limits in `DECISIONS.md`; each also sits
  below every width's 16px ceiling in its band, so no fitting window is
  compacted.
- Compact ON (final code), same 84 widths × 40 heights 320–1100 = 6,720
  cells (EN + ES): **0 sizes that fit without compact changed** (1,402 cells
  identical to the compact-off pass; every changed cell was compact or did
  not fit), **0 buttons or New Arrivals past the hero bottom, 0 sideways
  scroll, 0 headline above the hero top.** The one leftover was a row at
  exactly the 308 limit (614–639 × 400, −3.4px: the hero measures a hair over
  308 so the band never engaged) → limit raised to 318 (ceiling 327) and the
  610–640 strip re-swept at 7 heights: **0 overlaps**; 17 tight cells sit just
  above each limit (6.6–6.7px at 614–639 × 410 and 640 × 420), never
  overlapping — the accepted "tight just past the switch" edge the 09-13
  entry also carries.

**Verification (from `next-app/`):** `npx tsc --noEmit` exit 0 · `npm run
lint` exit 0 · `npx vitest run` **1394/1394 (141 files)** · dev: `/` and `/es`
render the caption + button; the window opens on Text, Email shows only the
email field, Both shows both, empty number → "Please enter a valid US mobile
number.", number without the box → "Please tick the box to receive text
alerts.", number + box → `POST /api/subscribe` reaches the RPC (500 "Could not
save subscription." because `subscribe_homepage_v2` does not exist in Supabase
yet — the SQL is the owner's step; nothing was written); Escape closes;
`/terms`, `/es/terms` carry `id="text-messages"` + the section, `/privacy`,
`/es/privacy` the new bullet (curl). Admin page NOT opened in a browser (needs
the owner's login); it type-checks and its data path is unit-tested.
`npm run build` exit 0 (dev server left running; `.next/cache/` holds only
`fetch-cache` + `images` — no Turbopack build cache). Compact-ON sweep: the
re-measure block above.

**Twilio (Step 2 prerequisite), same session:** the owner created the account
in Chrome (email + password + verification are theirs; this agent only opened
the pages). Stopped at "Select a plan": Pay as you go is preselected and the
next step is the card — the owner's. Account SID visible in the console URL
(`ACf0213b…`); nothing bought, no number yet.

## 2026-09-14 (night, deployed) — site-name entity live-verified; homepage re-crawl requested in GSC

- **Live check** (Googlebot user agent):
  - `/` and `/es` each carry exactly ONE `WebSite` node:
    `{"@id":"https://naplesestatejewelry.com/#website","name":"Naples Estate Jewelry","alternateName":["NaplesEstateJewelry.com"],"url":"https://naplesestatejewelry.com/","publisher":{"@id":"https://naplesestatejewelry.com/#business"}}`.
  - The JewelryStore `@id` is `…/#business` (the publisher link resolves).
    `og:site_name` is "Naples Estate Jewelry".
  - `/about` has no `WebSite` node, as intended.
- **GSC** (`.com` URL-prefix property): URL Inspection for
  `https://naplesestatejewelry.com/` read "URL is on Google · Page is indexed".
  Request indexing was used anyway so Google re-reads the new entity sooner:
  "Indexing requested — URL was added to a priority crawl queue."
- **Next:** recheck the brand SERP site-name line every ~2 weeks. It should
  become "Naples Estate Jewelry" or "NaplesEstateJewelry.com"; expect days to weeks.

## 2026-09-14 (evening, late) — `main@beaf772` live; Google site-name entity tightened (STAGED)

**Deploy check.** Netlify deploy `6aa837ea521019000956e91c` (`main@beaf772`)
published at 2:07 PM ET; the homepage returns 200. The Instagram 14-day window
is server-side and can't be observed from outside. The first real proof is the
`instagram_sync_log` `token_refresh` row after Mon 09-21 12:15Z (expected
"refreshed", 9 days before expiry).

**Site name investigation (owner: "falling back to the bare domain … because
it has no website JSON-LD").**
- **The premise was wrong.** The live `/` and `/es` HTML already carry `WebSite`
  JSON-LD (`name` "Naples Estate Jewelry", `url` https://naplesestatejewelry.com),
  shipped 2026-08-15. `og:site_name` is present and the title is brand-first.
- The Google SERP for "naples estate jewelry" (09-14) still shows
  `naplesestatejewelry.com` as the site name.
- **Google's site-name doc** (developers.google.com/search/docs/appearance/site-names):
  - `url` should be the canonical home page "https://example.com/".
  - The name should be "a concise, commonly-recognized name".
  - "Avoid using a generic name", e.g. "Best Dentists In Iowa".
  - When not confident, Google falls back to the domain.
  - `alternateName` fallbacks are its recovery lever.
- **Diagnosis:** a descriptive-sounding name on a young `.com` (Change of
  Address Aug 2), not missing markup.
- **Options explained to the owner:**
  - A slogan name ("#1 Jewelry Buyers") rejected: against the guideline, and
    inconsistent with the GBP name.
  - `alternateName` "NaplesEstateJewelry.com" kept as last resort only.

**Built (option 1, owner-approved, STAGED).**
- New `src/lib/site-ld.ts`: `SITE_HOME_URL` (trailing slash),
  `BUSINESS_ENTITY_ID`, `WEBSITE_ENTITY_ID`, `buildWebSiteJsonLd()`. The
  `WebSite` entity now has `@id` `…/#website`, the slash `url`, and `publisher`
  → `…/#business`.
- `(home)/page.tsx` uses the builder (homepage only).
- `[locale]/layout.tsx` JewelryStore `@id` imports `BUSINESS_ENTITY_ID`, so the
  link can't drift.
- **Follow-up the same evening (owner agreed): `alternateName:
  ["NaplesEstateJewelry.com"]` added now instead of waiting for October.**
  - It's the logo/splash wordmark, mixed case, used only when Google isn't
    confident in "Naples Estate Jewelry".
  - The worst case replaces the lowercase bare domain with the wordmark.
  - The JewelryStore entity still has no alternateName.
- Tests: `lib/__tests__/site-ld.test.ts` (3) cover the slash url, the brand
  name plus the wordmark as the only fallback (no slogan), and the `@id` link.
- **Gate:** tsc 0 · lint 0 · vitest 1368/1368 (139 files) · build 0 (no
  `.next/cache/turbopack`). Built `en.html`/`es.html` checked (see TASKS for
  the post-deploy steps).

## 2026-09-14 (night, later) — Yelp: sterling flatware photo added as slideshow #3 (owner-requested)

- **Source.** A customer photo from Judith Lam's Google review: a Waterford
  sterling silver flatware set in its chest. **The owner confirmed Judith gave
  permission to reuse it.**
  - The owner saved it as `OneDrive\Pictures\2026-09-14 13_34_30-Sterling
    silver flatware set - Google Maps.png`.
  - It was cropped of its black screenshot edge (976×953 → 918×953) and
    uploaded as `sterling-flatware-set.jpg`, 219 KB.
- **Google Business Profile.** Read only; nothing changed.
  - Maps would not load past ~10 of the 21 reviews.
  - The review manager scrolls only by dragging its scrollbar.
  - Of those 17 reviews, only Cristian Reatiga (gold chain), Ryan Smith
    (gold/watch) and Yisel Perez (gold jewelry) had photos, none of silver.
    Judith's review was among the 4 not reached.
  - None of the listing photos that loaded (logo, portrait, showroom,
    storefront) show silver.
- **Yelp Photos.**
  - Uploaded with the caption "Sterling silver flatware set — we buy sterling
    silver flatware and silver jewelry in Naples". Yelp confirmed "Your photo
    has been uploaded."
  - The first attempt was lost because the page reloaded before Yelp
    confirmed; nothing was posted twice.
  - Pinned and dragged to 3rd in the featured slideshow. Yelp confirmed "Your
    slideshow has been updated."
  - **Order after reload:** 1 owner arms-crossed, 2 gold-testing, 3 sterling
    flatware, 4 jewelry pile, 5 SpotCalc tray, 6 bin, 7 ring in hand, 8 logo,
    9 brooches. 11 photos total; nothing deleted.

## 2026-09-14 (night) — Yelp: owner photo added, slideshow reordered (owner-requested, done in the owner's Chrome)

- **Photo:** `WhatsApp Image 2026-09-13 at 10.05.44 AM.jpeg`, the arms-crossed
  showroom-table photo (the site uses the same one as `chris-owner.webp`).
  Uploaded as the original JPEG, 327 KB.
- **Meet the Business Owner:** the section had no photo (blank avatar). Now it
  shows this photo. Name "Chris S.", role Business Owner and the bio are
  unchanged. Yelp confirmed "Your business bio has been updated."; the photo is
  served at `s3-media0.fl.yelpcdn.com/buphoto/BsoDNAFiViqWtZOaKx9LVQ/o.jpg`
  (HTTP 200, 184 KB).
- **Photos:** the same photo was added with the caption "Chris, owner of Naples
  Estate Jewelry, at the Shirley St showroom — free gold, silver and jewelry
  evaluations". It was pinned and dragged to first place in the featured
  slideshow. The gold-testing photo moves from #1 to #2; the other six keep
  their order. Yelp confirmed "Your slideshow has been updated." After a
  reload the saved order reads 1 arms-crossed, 2 gold-testing.
- Nothing deleted; 10 photos total.

## 2026-09-14 (evening) — Instagram refresh window 14 days (STAGED); owner decisions; Yelp category check

**Instagram keep-warm window 7 → 14 days (owner request).**
- The weekly pg_cron job (Mon 12:15Z) plus a 7-day window gave ONE refresh
  attempt before expiry. For the current token (expires 2026-09-30 13:17Z)
  that attempt is 09-28 only.
- `INSTAGRAM_REFRESH_WINDOW_MS` is now 14 days (`lib/instagram/auth.ts:26`,
  comment explains the two-Mondays guarantee).
- New test in `lib/instagram/__tests__/auth.test.ts` pins 14 days: 9 days left →
  refresh, 15 days left → not_due.
- **After this is pushed**, 09-21 12:15Z (9 days left) refreshes, and 09-28 is
  the backup. If it is not pushed by then, 09-28 still refreshes under either
  window.
- Gate: tsc 0 · `npm run lint` 0 · vitest 1365/1365 (138 files) · build 0 (no
  `.next/cache/turbopack`).

**Owner decisions.**
- GBP "Delivery" attribute: **keep**.
- #132, #136, #137 not on eBay: **the owner handles them**. Removed from the
  Claude list.

**Yelp categories (read-only check in the owner's Chrome, nothing saved).**
- Current: Shopping › Gold Buyers, Jewelry, Watches.
- The Business Information page shows exactly three category rows, each with
  Edit, and no "Add category" control.
- The category picker's "buyers" search offers only **Gold Buyers**, **Diamond
  Buyers** (both Shopping) and Car Buyers.
- "silver" returns "The categories entered are invalid": Yelp has no Silver
  Buyers category and no Jewelry Buyers category.
- The edit dialog was cancelled and re-read: still Gold Buyers / Jewelry /
  Watches.
- **Owner decision:** keep Watches over Diamond Buyers ("I'd rather buy watches
  than diamonds"). The owner first approved swapping Watches for Diamond
  Buyers, then reversed it before any change was made. Yelp is unchanged.

## 2026-09-14 (due checks) — log retention first run, Instagram token keep-warm on pg_cron; `/shop` loading screen kept

Read-only, service key (the TASKS time-gated items due today).

**`/shop` loading screen:** owner decision "leave it" (entry below).

**`nej-log-retention` first run (07:20Z) worked.**

| | 09-13 20:46Z (before) | 09-14 14:40Z |
|---|---|---|
| `webhook_events` rows | 117,178 | 55,533 |
| `ebay_sync_log` rows | 120,563 | 15,395 |
| eBay receipts > 30 days | ~62,298 | 526 |
| `account_deletion` rows > 7 days | ~104,767 | 653 |
| any sync log > 90 days | 0 | 0 |
| `cloudflare_stream_webhook_events` > 30 days | 0 | 0 (table empty) |
| eBay receipts still holding deleted-user data | 22,552 | **0** |

The 526 / 653 leftovers are rows that aged past their window after 07:20Z
(~1,760 notices/day). The next run takes them. Oldest eBay receipt is now
2026-08-15; PayPal receipts are untouched (50). The `cron.job_run_details` row
isn't readable over REST and wasn't opened in the SQL editor. The counts are
the evidence.

**Instagram token keep-warm on pg_cron.** It ran Mon 12:15:01Z, ok: "no action
needed (not_due)". That's the first run on pg_cron; earlier rows came from the
old schedulers at irregular times.
- The connection is `connected`; the token expires 2026-09-30 13:17Z and was
  last refreshed 08-01.
- The refresh window is 7 days (`lib/instagram/auth.ts:26`), so 09-21 will
  skip and **09-28 12:15Z is the only scheduled refresh attempt before
  expiry**. A transient failure there would expire the token before 10-05.
- Flagged in TASKS; widening the window to 14 days is the owner's call.

## 2026-09-14 (later still) — `/shop` loading screen measured (no change)

**Why.** Owner: "measure /shop's loading screen the same way". Measurement
only; nothing was changed.

**Structure (live HTML, 548 KB decoded).**
- `shop/(list)/loading.tsx` wraps the page in B:0: the grey skeleton comes
  first, and the whole page sits in `<div hidden id="S:0">` until
  `$RC("B:0","S:0")` at char ~330K.
- Four inner boundaries (B:1–B:4) reveal at 345K–404K.
- The skeleton has no text, so first paint is the cookie-banner paragraph.

**Server streaming (6 timed fetches).** The skeleton, the S:0 content and the
`<h1>` all arrive in the FIRST chunk at TTFB (234–710 ms). The `$RC("B:0")`
swap follows 1–58 ms later, and `</html>` arrives within ~60 ms. The server
renders the page before sending anything, so the skeleton gives no streaming
benefit on a first visit.

**Cold load, live /shop.**
- Phone profile (4× CPU, 9 Mbps, 150 ms), 5 runs: first paint 2252 / 2152 / 1652 /
  1360 / 1248 ms (median 1652; TTFB 420–1341 ms varies).
- Filmstrip: first frame 1,403 ms, showing the skeleton.
- Desktop, 3 runs: 892 / 1488 / 1056 ms.

**Replay A/B.** The live HTML was served from a local proxy
(`fp-replay-shop.mjs`): as served, versus S:0 inlined in place of the skeleton,
with B:1–B:4 kept.
- **Phone, 5 runs:** first paint median **832 → 428 ms**. Filmstrip first
  frame 853 → 419 ms. Hero-photo LCP 1860 → 1456 ms.
- **Desktop, 3 runs:** 584 vs 620 ms, no change.

**The trade-off (live soft navigation, `/about` → click Shop, 4 runs each).**
- **With the skeleton:** it appears 15–20 ms after the click (desktop) and
  99–116 ms (phone).
- **Real shop content:** 445–1,094 ms (desktop) and 1,375–1,469 ms (phone). Without the
  skeleton, the About page would stay up (with the progress bar) until then.
- **Filters, sort and paging:** they go through `ShopNavigationProgress`
  (`startTransition` + overlay spinner), which keeps the old grid, so they are
  not the skeleton's audience.

**Owner decision (09-14): leave it**, as recommended. Removing it saves ~0.4 s on a cold phone visit
to `/shop` but costs ~1 s+ of click feedback for in-site shoppers. Search and
Merchant traffic lands mostly on `/shop/[id]`, which has no loading boundary.
Revisit if GSC shows `/shop` as a common landing page. Report:
`report-shop-loading.html` (scratchpad, sent to the owner).

## 2026-09-14 (deployed) — 09-14 batch live-verified: `main@ee231dc`, published 9:19 AM ET

Owner: "pushed and deployed, verify all the changes live". Netlify deploy
`6aa7f4179a4c4600089580aa` (build 9:18:17 → published 9:19:31 AM ET).

- **Node 22:** the deploy log reads "Now using node v22.23.2 (npm v10.9.8)".
- **Homepage loading screen removed.**
  - Live `/` and `/es` HTML (200): no `<div hidden id="S:0">`, no `$RC("B:0",…)`,
    no `main.site-loading-screen`, exactly one `<h1>`; the splash comes before the
    hero (@13.7K vs @31.4K).
  - **Cold first paint on production** (headless Chrome, fresh profile).
    - **Phone profile** (4× CPU, 9 Mbps, 150 ms latency), 5 runs: **908 / 844 / 860 / 1020 / 856 ms**,
      median 860. Before the change: 1,064 / 1,104 / 1,868 ms (parse probe) and filmstrip
      frames at 1,106 / 1,112 ms.
    - **Phone filmstrip:** first frame **808 ms** (was 1,106 ms) and it is the
      homepage's own splash; the LCP candidate at first paint is the splash title.
    - **Desktop**, 3 runs: 856 / 916 / 844 ms. The earlier desktop runs were too
      noisy to compare (568–1,116 ms).
- **"30-minute checks" card** (owner's Chrome, `/admin/settings`):
  - Etsy: "Last check 22 min ago (9:00 AM ET): 134 listings checked, 0 sales,
    nothing to fix."
  - eBay: "Last check 22 min ago (9:00 AM ET): 128 listings checked, 0 sales,
    nothing to fix."
  - Both are green and sit directly above "Daily price automation".
- **Price push:** today's scheduled runs logged once per channel.
  - Etsy 11:15:18Z: 48 pushed, 27 unchanged, 0 failed.
  - eBay 11:45:14Z: 46 pushed, 25 unchanged, 0 failed.
  - Both cards are green, so the reworded fault copy only shows when a run is missed.
- **Etsy/eBay request timeouts:** the first 30-minute run on the new code (13:30Z)
  was clean on both channels.
  - Sales sweep: 0 orders, 0 failed.
  - Reconcile: 134 / 128 scanned, 0 drifted.
  - 0 error rows and 0 "timed out" rows since the deploy.
- **Deep Field pin:** test-only, nothing to see live.

## 2026-09-14 (build) — Homepage loading screen deleted: first paint no longer waits on React's swap (STAGED)

**Why.** Owner approved the first-paint proposal (decisions 1 and 2: delete it
and fold it into the staged 09-14 batch). The investigation and replay A/B are in the
entry below.

**What.**
- Deleted `src/app/[locale]/(home)/loading.tsx` (covers `/` and `/es`).
- Deleted `src/components/layout/SiteLoadingScreen.tsx`, which is now unused.
  `/shop` keeps its own `(list)/loading.tsx` skeleton, which never imported it.
- Comments updated in `HomeBootSplash.tsx` (now carries the ⛔ do-not-re-add
  note with the measurement) and `globals.css`. DECISIONS "The homepage renders
  TWICE" is marked superseded.

**Verified locally (production build, `next start` on :3003).**
- Built `en.html` / `es.html`:
  - no `<div hidden id="S:0">`
  - no `$RC("B:0","S:0")`
  - exactly one `<h1>`
  - the splash markup comes before the hero (@13.7K vs @31.4K)
- Cold phone profile (4× CPU), 5 runs: first paint 584 / 628 / 1616 / 484 / 628 ms.
  The splash is parsed at 121–291 ms and nothing waits on a reveal any more. This
  is not directly comparable to the replay: local assets, no brotli. Desktop,
  3 runs: 664 / 608 / 468 ms.
- Soft navigation: clicking Home from `/about` loads the homepage client-side
  (hero present, one `<h1>`, no loading screen, no holder), with 0 console errors.

**After deploy.** Run a cold filmstrip of production (`fp-film.mjs` method in the
memory note). Expected: no blank frames until the first frame. The live phone
baseline is 1.06–1.12 s.

```
npx tsc --noEmit   0
npm run lint       0
npx vitest run     1364/1364 (138 files)
npm run build      0 (no .next/cache/turbopack)
```

## 2026-09-14 (later) — "30-minute checks" card built (STAGED); homepage first paint investigated, fix proposed

### "30-minute checks" card (item #5, owner-approved mockup)

**Why.** The Etsy/eBay settings panels only said when sales watching *started*,
so a stalled scheduler looked exactly like a quiet day. Owner approved the
mockup: same card style, directly above "Daily price automation", red after
60 minutes without a check (two missed runs), and keep the counts.

**What.**
- New `lib/marketplace-status-checks.ts` (pure, shared):
  `resolveStatusCheckHealth` (`never_run` / `stalled` / `ok`,
  `STATUS_CHECK_STALE_MINUTES = 60`), `formatElapsed`,
  `formatStatusCheckTime` (owner's Eastern time), `pairedSalesRow` (a sales row
  counts only if written ≤ 5 min before the reconcile row), `summarizeStatusCheck`,
  `describeStatusChecks`. Stalled/never-run copy reuses
  `PRICE_PUSH_RUN_HISTORY_HINT` (Supabase → Integrations → Cron).
- `lib/etsy/store.ts` + `lib/ebay/store.ts`: `getLastStatusCheck` (newest
  `reconcile_status` row with `product_id IS NULL` — the run summary or a
  whole-run failure; per-listing rows carry a product) and `getLastSalesCheck`
  (newest `marketplace_sales` row).
- `api/admin/{etsy,ebay}/status`: new `statusChecks: { lastCheck, lastSales }`.
- `EtsySettingsPanel.tsx` / `EbaySettingsPanel.tsx`: the card.
- Example copy: "Last check 11 min ago (10:00 PM ET): 134 listings checked,
  0 sales, nothing to fix." · stalled: "Last check 2 h 14 min ago (7:58 PM ET)
  — sold items may stay live on the other marketplace until it runs again.
  Check the job's run history in Supabase → Integrations → Cron."
- Tests: `lib/__tests__/marketplace-status-checks.test.ts` (14).
- ⚠️ Not seen in a signed-in admin browser (admin login is the owner's).

### Homepage first paint (TASKS "re-measure first paint")

**Correction.** The 09-14 triage line "the 08-14 fix did not land" was wrong.
Production emits slot 0 `high`, slot 1 `auto`, slots 2–7 `low`; the stylesheet
request starts the moment the HTML head is read. `fetchpriority=low` lowers
priority, it does not delay the request start, so "requests before FCP" was the
wrong success test.

**Real cause (measured on production, headless Chrome, cold profile).**
- The white screen lasts until ~1.06–1.12 s on a phone profile (4× CPU, 9 Mbps,
  150 ms) and ~0.75–1.1 s on desktop. Filmstrip: blank until the first frame, which
  shows "Preparing your visit".
- `src/app/[locale]/(home)/loading.tsx` wraps the page in a Suspense boundary.
  The served HTML (353 KB decoded / 42 KB brotli) sends the loading screen
  first, the entire page inside `<div hidden id="S:0">`, and reveals it with
  React's `$RC("B:0","S:0")` at char ~189K.
- Across 6 cold runs, first paint never came before that reveal, although the
  fallback was parsed right after the CSS arrived. The 07-07 note ("loading.tsx
  only shows on soft navigations, the homepage is static") does not hold:
  the fallback is in every cold load.

**Replay A/B.** The live HTML was served from a local proxy (all assets proxied
from production), once as served and once with the page inlined where the
fallback sits and no `S:0`/`$RC`. That is what deleting the file produces.
- **Phone (4× CPU), 5 runs each:** first paint median **732 → 472 ms**. Filmstrip first
  frame **951 → 576 ms**.
- **Desktop, 3 runs:** 560 vs 616 ms, no real change.

**Proposed (not built, awaiting the owner):** delete `(home)/loading.tsx`.
- The homepage's own `HomeBootSplash` looks identical and paints first.
- Clicking Home from another page shows the progress bar instead of the loading
  screen (the page is prerendered and prefetched).
- The hidden duplicate DOM goes away. The 08-16 DECISIONS note said to revisit it
  "if the first-paint/DOM-size work is ever resumed".
- `/shop` has the same pattern and should be measured separately.

Mockup: `mockup-first-paint.html` (scratchpad, sent to the owner).

### Verification

```
npx vitest run     1364/1364 (138 files)
npm run lint       0
npx tsc --noEmit   0
npm run build      0 (dev server stopped first; no .next/cache/turbopack)
```

## 2026-09-14 — Triage items worked: search/listing read-outs, database hygiene, Etsy/eBay request timeouts, price-push warning, Deep Field pin, Node 22, first-paint re-measure (code STAGED)

**Why.** Owner: "work through 1-10 except skip #7, on #8 the two watches are
purposely not listed to ebay, and skip #9, skip #10 marketing emails, and skip
#10 when it comes to notify search engines when an item sells".

### Read-outs (read-only, owner's Chrome and service key, 09-14)

**Google Search Console** (`.com` URL-prefix property, last 28 days to 09-11).
- **Totals:** 102 clicks · 3.64K impressions · CTR 2.8% · average position 29.9.
- **Pages report:** 241 indexed / 206 not.
  - 129 alternate canonical
  - 46 page with redirect (validation started)
  - 13 noindex
  - 6 crawled, not indexed
  - 5 discovered, not indexed
  - 5 404
  - 2 blocked by robots.txt (validation started)
- **Breadcrumbs:** 37 valid, 0 invalid.
- **URL Inspection:** `/reviews` and all six guide URLs (gold-worth, hallmarks,
  inherited; EN + ES) read "URL is on Google · Page is indexed". No requests
  were spent.
- **Page baseline (28 days):**

  | Page | Impressions | Clicks | CTR | Position |
  |---|---|---|---|---|
  | `/sell/naples` | 548 | 1 | 0.2% | 42.7 |
  | `/silver-services` | 185 | 1 | 0.5% | 7.8 |
  | `/gold-services` | 174 | 0 | 0% | 20.8 |
  | `/free-evaluation` | 162 | 0 | 0% | 12.0 |
  | `/jewelry-appraisal` | 132 | 2 | 1.5% | 43.4 |
  | `/reviews` | 15 | 1 | 6.7% | 6.9 |

- **Queries:**
  - The brand query "naples estate jewelry" has 22 clicks at position 1.6.
  - Buyer-intent queries mostly sit at positions 40-80: "estate jewelry buyers"
    138 impressions at 78.1, "jewelry buyers naples" 32.9, "where can i get
    jewelry appraised for free" 56.5, "jewelry appraisal naples fl" 64.8.
  - "sell gold near me" is at 8.4 and "jewelry buyers" at 9.2.

**Google Business Profile (public Maps).**
- 5.0 rating from 21 reviews.
- The 09-11 free-appraisal post is still live ("2 days ago").
- The listing shows a **"Delivery"** attribute, which looks wrong for a buying
  business (owner check).
- The description and the four services can't be read from the public page
  (the About tab did not switch), so that check needs the owner's profile
  manager.

**Bing.**
- **Bing Places is PUBLISHED.** Bing Maps shows "Naples Estate Jewelry · Gold
  buyer in Naples, FL", 6240 Shirley St Suite 104, (239) 404-8505, with hours.
- **Bing Webmaster URL Inspection:** all six (`/sell/naples`,
  `/sell/marco-island`, `/jewelry-appraisal`, `/diamond-buyers`, gold-worth
  guide, hallmarks guide) still read "URL cannot appear on Bing · Indexing
  allowed? No". The last crawl attempts run 08-20 → 09-03, so Bing hasn't
  re-crawled since the 09-03 requests. Per `DECISIONS.md` this is not a code
  issue, and nothing was requested.

**Yelp (public page).**
- Categories are now **Gold Buyers, Jewelry, Watches**.
- Diamond Buyers is no longer listed, and Estate Liquidation never appeared.
- "Established" isn't shown in the owner view.

**Database hygiene (service key, read-only; the two Rolex watches #83/#84 are off eBay on purpose).**
- The four 07-03/07-09 test orders are gone.
- 0 duplicate inventory numbers (#21 resolved).
- **Inquiries since 08-23: only 3, none of them spam.**
  - The 08-22 probe `a317891f` ("Test Chain", a@b.com) is still present; its
    notification is already in the recycle bin.
  - "Zach" on 09-01, with no email.
  - "Hieu Vuong" on 09-07, with a mistyped email.
- Two June test inquiries remain: `04cca1ca` "TEST - please delete" and
  `aa00e2bf` "TEST 2 - please delete". The service role can't delete
  inquiries, so removing them is the owner's call.
- Available products with no eBay listing yet: **#132, #136, #137**.

**First paint on production.** Three cold-cache headless Chrome runs with fresh
profiles, 1366×900, this connection.
- **Median:** FCP 992 ms (924 / 992 / 1336).
- **Before first paint:** 30 requests / 536 KB, including 9 images / 158 KB and
  267 KB of scripts. The first stylesheet starts at 440 ms.
- **Baseline 08-14:** 30 requests / 533 KB, carousel images 157 KB, stylesheet
  at 336 ms.
- 🔴 **The expected improvement did not land: the carousel images still load
  before first paint.** The FCP milliseconds are not comparable (different
  connection); the byte and request counts are.

### Built (STAGED, no SQL)

- **Price-push fault copy** (`lib/marketplace-price-push-health.ts`).
  - `never_run` and `overdue` now end with "Check the job's run history in
    Supabase → Integrations → Cron." (`PRICE_PUSH_RUN_HISTORY_HINT`).
  - The stale Netlify comments are fixed.
  - The test asserts the Supabase hint and "never Netlify".
  - The "last 30-minute check" line is a mockup only
    (`mockup-last-check.html`, sent to the owner) and waits for approval.
- **Etsy/eBay request timeouts** (`lib/marketplace-timeout.ts`: api 15 s, upload
  30 s, token 10 s, per attempt, not retried).
  - `fetchWithEtsyTimeout` / `fetchWithEbayTimeout` wrap:
    - `etsyFetch`, including body reads
    - both Etsy taxonomy reads
    - both OAuth token endpoints
    - `ebayFetch`, including body reads
    - Trading GetItem
    - the eBay application token
  - The own-photo fetch before an Etsy upload also has the limit.
  - Timeouts raise typed `etsy_timeout` / `ebay_timeout` errors.
  - Tests: `marketplace-timeout.test.ts` (8). Rule: `DECISIONS.md` → *"Every
    Etsy and eBay request has a time limit"*.
- **Deep Field:** `deepfield-batching.test.ts` pins `IMAGE_BUDGET_PER_REQUEST`
  30 and `MAX_PRODUCTS_PER_REQUEST` 3.
- **Netlify** `NODE_VERSION` 20 → 22. The Next.js plugin already refused 20 and
  ran on 22.

### Verification

- tsc 0 · eslint 0 · `npm run lint` 0 · **vitest 1350/1350 (137 files)** ·
  `npm run build` 0 · no Turbopack build cache.
- Node 22 can only be proven by the next Netlify build log.

## 2026-09-14 (early) — Docs reconciled: owner-confirmed 09-13 steps, TASKS triage, stale STAGED labels fixed

**Why.** Owner: "ran them successfully.. update docs and then see if there's
anything left in tasks for us to do".

**Recorded.** The owner ran every post-deploy step successfully:
- Etsy #33 reset → new listing.
- #82 re-synced.
- A real pencil Save.
- The review window.

No production check was run (owner-confirmed).

**Triage.** A read-only sweep of `TASKS.md` checked every open-looking item
against this changelog and `CURRENT_STATUS.md`.
- **Result:** nothing is staged, and many older headers were stale. The real
  open list is now the top block of `TASKS.md` ("What's actually left").
- **Spot-checked in code:**
  - The overdue price-push warning still says "check the function log in
    Netlify" (`lib/marketplace-price-push-health.ts:141,148`), which has been
    dead since pg_cron.
  - The Free Appraisal hero is still the generated placeholder
    (`free-evaluation/page.tsx:257`).
- **Fixed labels:**
  - The 09-12 batch was deployed 2026-09-12 23:14 ET (`main@a985175`) but was
    still marked "DEPLOY"/"awaiting push".
  - `CURRENT_STATUS.md`'s 09-13 blocks were relabelled DEPLOYED (71a77d8 /
    12d76cb).
- Older sections were not edited line by line; the new top block says to treat
  them as history.

## 2026-09-13 (night, 21:37 ET) — DEPLOYED + live-verified: pencil edits everywhere, Etsy photo sync fix, Instagram/Facebook Refresh Preview

**Deploy.** Netlify `main@12d76cb` "photos fix, socials fix", published 9:37 PM
ET (01:37Z 09-14). Owner: "pushed and deployed, verify all the changes live".

**Verified on production** (owner's Chrome, signed-in admin, item #135,
read-only — nothing saved, no marketplace writes):
- **Manage eBay:** 10 pencils (Quantity + 9 aspects). The Item Weight editor
  opened prefilled `3.46` and Cancel closed it.
- **Manage Etsy:** 5 pencils (Quantity, Materials, When made, Length, category).
  The category pencil opened the grouped Jewelry list and cancelled.
- **Manage Instagram / Manage Facebook:** Refresh Preview → "Preview refreshed."
  and the button re-enabled.
- **Listing editor** (Products → Actions → Edit): Etsy accordion 5 pencils,
  eBay 10, a Refresh Preview button in each of Etsy / eBay / Instagram /
  Facebook.
- **Etsy background sweeps:** healthy through the deploy (01:30Z ok).

**Not verifiable read-only:**
- The Etsy photo fix only runs when a sync writes to Etsy. Owner steps for
  #33 ("Sync Updates" → reset → "Sync to Etsy") and #82 ("Sync Updates") are in
  TASKS.
- A real pencil Save and the refactored "Review before submitting" window
  (owner check).

**Owner follow-up, same night.** The owner ran the post-deploy steps and
reported them successful ("ran them successfully"):
- Etsy #33 re-synced (reset → new listing).
- Etsy #82 re-synced.
- A real pencil Save.
- The review window.

Recorded as owner-confirmed; no production check was run.

**First Etsy sweeps on the new code** (read-only, service key): 02:00:02Z
`marketplace_sales` ok and 02:00:04Z `reconcile_status` ok (134 scanned, 0
drifted / repaired / failed — one more listing than 01:30's 133, consistent
with #33's re-created listing).

## 2026-09-13 (late night, STAGED) — "Refresh Preview" on the Instagram and Facebook panels

**Why.** Owner: the Instagram and Facebook sync panels had no refresh like
Etsy/eBay "Refresh Preview". A photo added and saved in the listing editor
didn't appear in the panel until they left the form and came back.

**Cause.** `InstagramProductPanel` / `FacebookProductPanel` call their
preview route once on open (`load()` in the mount effect). The only manual
button was "Refresh Instagram/Facebook status", which checks a published
post's remote status, is shown only once published, and doesn't re-read photos.

**Built.** A **Refresh Preview** button in each panel's header, next to the
status chip, visible at every workflow step (the bottom action rows change per
step). It re-runs `load({ preserveCaptionDraft: true })`:
- It shows "Refreshing…", then the "Preview refreshed." notice (errors use the
  existing load notice).
- Unsaved lineup, crop, card and caption edits are kept.
- Newly saved photos appear under "not included" to add; with no saved lineup
  they flow straight into it.
- It's disabled while loading, busy, saving the lineup or generating an
  opening.
- The same panels render in the listing editor's accordions and on the Manage
  Instagram / Manage Facebook pages.

**Verification.**
- Checks: tsc 0 · eslint 0 · `npm run lint` 0 · vitest 1341/1341 · `npm run build` 0.
- Dev check on :3007 in the owner's Chrome, item #135: both Manage pages show
  the button. A click shows "Refreshing…", then "Preview refreshed.", and the
  button re-enables.

## 2026-09-13 (late night, STAGED) — Etsy photo sync: new photos silently never uploaded (inv #33, #82) + deleted listings stuck in "error"

**Why.** The owner replaced photos on inv #33 (09-11). "Push to Etsy" never
showed the new photos, several retries did nothing, and after they deleted the
Etsy listing, re-syncing failed too. Owner: "investigate this", then "build
the fix and fold it into this deploy".

**Root cause 1 — photo adoption.** `reconcileMissingImageRows` exists to
recover an upload that reached Etsy but crashed before its checkpoint row was
written. It adopted ANY live Etsy image at a planned upload's rank.
- The new photos went to ranks 1, 2, 5, 6 and 7, which still held the OLD
  photos, so the step recorded those old Etsy image ids as the new uploads
  (rows with `bytes_sha256` null).
- The same pass then deleted the old photos, i.e. the images it had just adopted.
- Result: Etsy kept 2 of 7 photos while our rows said all 7 were uploaded, so
  every later sync planned nothing.
- Evidence (read-only API + 8×8 image fingerprints, 09-13): #33's 5 adopted ids
  were not on Etsy. #82 had the same pattern from 07-10: 7 of 10 photos live,
  ranks 8–10 adopted and missing. Those were the only 2 of 1,035 photo rows.
  The Etsy connection was healthy throughout (sweeps ok at 00:00/00:30Z).

**Root cause 2 — deleted listing.** The update/price-only path GETs the
listing first. A 404 (deleted on etsy.com) threw, set `error` and kept the
dead listing id, so every retry 404'd again. Only "Check Etsy Status" knew how
to reset it.

**Fix (`lib/etsy/images.ts`, `lib/etsy/sync.ts`).**
- `planImageAdoptions`: adopt only an image NO checkpoint row tracks.
- `partitionRowsByLiveImages` ("trust but verify"): every photo pass reads the
  listing's live images and drops checkpoint rows whose image Etsy doesn't
  have, so those photos upload again. This self-heals #82 and photos deleted
  on etsy.com. An empty live answer drops nothing, so there's no mass duplicate
  re-upload. A repair logs an `image_repair` warning row.
- `planImageDiff` runs deletes before uploads, so uploads land at their rank
  and stay under the photo cap.
- A 404 in the sync path runs the shared `resetDeletedEtsyListing` (also now
  used by both "Check Etsy Status" paths), returns `listing_deleted`, and asks
  for "Sync to Etsy". It never re-creates the listing itself, because price
  pushes use this path.

**Verification.**
- Checks: tsc 0 · eslint 0 · `npm run lint` 0 · **vitest 1341/1341 (136 files;
  new `photo-sync-repair.test.ts`: the #33 and #82 scenarios, orphan adoption,
  empty-live guard, reset patch)** · `npm run build` 0 · no Turbopack cache.
- Read-only dry run of the fixed planners on live data:
  - #82 → drop rows 8–10, upload r8/r9/r10, 0 adoptions.
  - #33 → 5 uploads, 0 adoptions.
  - Replay of the 09-11 change → 0 adoptions (was 5), 5 uploads, deletes first.
- **Not run against Etsy** (it writes the live shop): owner steps after the
  push are in TASKS.

## 2026-09-13 (late night, STAGED) — Pencil edits on every Etsy/eBay preflight: listing-editor accordions + Manage Etsy/eBay pages

**Why.** Owner: the pencil-edit preflight rows existed only in "Review
before submitting to Etsy/eBay". They asked for pencils "on every form that
submits to eBay and Etsy", especially the add/edit item form's Etsy and eBay
accordions, and a scan for any other preflight surface.

**Scan: every place a per-item Etsy/eBay preflight is shown.**
- `SelectedMarketplaceReviewFlow` (the "review selected" window from
  `EtsyBulkSyncModal`/`EbayBulkSyncModal`) already had pencils.
- `EtsyProductPanel` / `EbayProductPanel` had none. They render in two places:
  the listing editor drawer's Etsy/eBay accordions (`AdminShell`) and the
  Manage Etsy / Manage eBay pages (`ProductMarketplaceManagerPage`).
- The bulk sync/publish/repair modals show only counts and an "ineligible"
  sample list, with no per-item rows, so there is nothing to edit.
- A brand-new item shows "Save this listing first" until its first save.
  The accordions, and now the pencils, appear right after it.

**Built.**
- New shared `components/admin/ProductFieldInlineEditor.tsx`:
  - `useProductFieldEditor`: the pencil and inline editors, one open at a time.
  - `PencilButton`, `EbayAspectRows`, `FIELD_LABEL`, `lengthLabel` and `lengthDisplay`.
  - All moved unchanged from the review window, which now uses them. Its only
    change is that the tag-save error has its own state.
- **Etsy panel.**
  - Pencils on Quantity (a new row), Materials (metal and purity), When made
    and Length / Ring size.
  - The category pencil opens the grouped `EtsyCategoryDropdown`, replacing
    the flat "Choose exact category…" search.
- **eBay panel.**
  - A Quantity pencil.
  - The aspects list with pencils: Metal, Metal Purity, Type, Brand, Year,
    Weight, Main Stone, Chain Type and Chain Length / Ring Size, including
    empty ones.
  - A note that changing Type moves the category.
- **Saving.** Every pencil saves through the same
  `PUT /api/admin/products/fields`, then the preview re-runs. Pencils wait
  while a sync, price push or other save runs, and Sync waits for a pencil save.
- **Drawer safety** (`AdminShell.applyDrawerFieldEdit` +
  `applyFieldPatchToEditorState` in `lib/product-field-edits.ts`).
  - The drawer's Save writes every field, and takes type, chain type and length
    from their own inputs.
  - So a pencil save is copied into the open form, those three inputs,
    `originalRef` and every undo step. The next Save or Undo cannot restore the
    old value.
  - Other unsaved form edits and the visible tags are untouched, and the table
    row merges the change too.
- Manage pages call `router.refresh()`, so the header quantity updates.

**Verification.**
- Checks: tsc 0, eslint on the changed files 0, `npm run lint` 0,
  **vitest 1334/1334 (135 files, including 5 new `applyFieldPatchToEditorState`
  tests)**, `npm run build` 0, no Turbopack build cache.
- Dev check on :3007 in the owner's Chrome, item #135, read-only (nothing saved):
  - Manage eBay shows 10 pencils (Quantity and 9 aspects).
  - Manage Etsy shows 5 (Quantity, Materials, When made, Length, category).
  - The Materials editor prefilled `yellow_gold` / `14`, and Cancel closed it.
  - The category pencil opened the grouped Jewelry list and cancelled.
  - The Chain Length editor opened prefilled with 18.5 and was left unsaved.
  - The listing editor drawer's Etsy and eBay accordions show the same 5 and
    10 pencils.
  - The dev server logged no errors.
- **Not exercised:** a real pencil Save, because it writes the live product
  (owner check in TASKS). The refactored review window was checked by types and
  build only.

## 2026-09-13 (night) — DEPLOYED + live-verified: webhook one-write, owner photo, one scheduler, hero short screens

**Deploy.** Netlify `main@71a77d8` "schedule, pics, formats", published
17:28 ET (21:28Z). Owner: "pushed and deployed, verify it live".

**Verified live (21:36Z):**
- **Photo:**
  - `/`, `/es`, `/about`, `/es/about`, `/free-evaluation` and
    `/es/free-evaluation` all 200 with `chris-owner.webp` (12/12/4/4/4/4
    references) and 0 old `chris.webp` references.
  - `/assets/images/pages/chris.webp` and `/chris.png` → 301 to `chris-owner.webp`.
  - The file is 200 `image/webp` 143,768 bytes; `/_next/image` w=640 is 200 webp 47,130 bytes.
- **Hero:** `/` has `container-name: hero-overlay`, 7 compact `@container`
  bands (the EN table) and `--hero-min-vh`. `/es` has 9 bands (the ES table).
- **eBay webhook:**
  - The last `account_deletion` sync-log row is 21:29:00.87Z (the old code's
    last run).
  - Every receipt since then is `processed` with `processed_at` (13 in 15 min,
    0 not processed).
  - GET without a code → 400; unsigned POST → 412.
- **One scheduler:**
  - Netlify Functions lists 1 function, "Next.js Server Handler" (created 5:30 PM).
  - The GitHub `scheduled-jobs.yml` on `main` has only `workflow_dispatch`.
  - The newest scheduled GitHub run is 21:18:06Z, before the push.
  - The first post-deploy half-hour (21:30Z) logged exactly one reconcile and
    one sales row per channel.
  - Before the deploy, hour 21 still showed the triple drip: 21:00:02 pg_cron,
    21:00:38 Netlify, 21:18:10 GitHub.
- **Not checkable without side effects:**
  - The Etsy Reconnect redirect (it would start an OAuth flow).
  - A real iPhone in Safari (owner).

## 2026-09-13 (late night, STAGED) — eBay account-deletion webhook: one write per notice instead of three

**Why.** Owner: "build it and fold it into this deploy". The log retention
audit (entry below) found ~1,760 eBay account-deletion notices a day. Each one
cost three writes: a `webhook_events` insert (`received`), an `ebay_sync_log`
`account_deletion` row that nothing reads, and an update to `processed`.

**Built (`app/api/webhooks/ebay-account-deletion/route.ts`):**
- The receipt is inserted already `status: 'processed'` with `processed_at`.
- The `insertSyncLog` call, its import and the follow-up update are removed.
- Signature check, sanitizing, duplicate response (`23505` → 200
  `duplicate: true`), 500 on a failed write (so eBay retries) and the GET
  challenge are unchanged.
- The comment says never to add the sync-log write back.

**New guard: `__tests__/post-success.test.ts`.** It covers the signed happy path
through the REAL signature check: a throwaway P-256 key signs with SHA1, and
the key endpoint and Supabase client are stubbed. Three cases:
1. 200 with exactly one `webhook_events` insert, `processed`, no identifiers,
   no `ebay_sync_log` write.
2. A redelivery gets `duplicate: true` with one write.
3. A failed write returns 500.

**Safety checks:**
- The only `account_deletion` reader is the admin exclude filter, which stays
  for the old rows.
- No code reads eBay receipt `status`.
- The existing route tests cover GET and the signature-failure paths only.

**Verification:**
- Webhook tests 13/13 (3 files).
- `npx tsc --noEmit` 0, `npm run lint` 0.
- **vitest 1329/1329 (135 files)**.
- `npm run build` 0 with the dev server stopped and restarted after.
- No `.next/cache/turbopack/`.

Docs: `features/ebay-sync.md`.

## 2026-09-13 (late night) — Log retention audit of an outside billing report; retention SQL drafted, NOT run

**Why.** Owner asked to check an outside agent's billing report before deploying
("it may not be accurate"). Read-only queries in the Supabase SQL editor
(owner's Chrome, 20:46Z) plus a code sweep of every reader/writer.

**What the report got right:** counts (`ebay_sync_log` 120,563, `webhook_events`
117,178); 8 pg_cron jobs, 127 runs in 24h, 0 failures; job 8 only prunes
`cron.job_run_details`; growth is years from the 8 GB ceiling (DB 156 MB).

**What it got wrong:**
- **Cause.** Not "~50 listings × 2 reconcile runs/hour". All but 50
  `webhook_events` rows and 117,136 `ebay_sync_log` rows are eBay
  `MARKETPLACE_ACCOUNT_DELETION` broadcasts (~1,760/day, every day since 07-10),
  written twice per notice by `ebay-account-deletion/route.ts:247-283`.
  Reconcile adds ~55 eBay rows/day.
- **"Nothing ever deletes old rows."** The four sync logs already prune at 90
  days in app code (`lib/ebay/store.ts:360`, etsy/facebook/instagram stores) —
  just never triggered yet (oldest eBay row 65 days; first eBay deletions
  ~10-08). `rate_limits` self-cleans after 1 day. Only `webhook_events` grows
  forever.
- `product_sync_events` does not exist. Dates: oldest row 06-30, not 05-30.
  Growth ≈ 2 MB/day, not 1. The reconcile jobs ARE sub-hourly (`*/30`).
- The "236k-row backfill" — the windows below remove ~167k.

**Also found.**
- 22,552 eBay webhook rows (07-10 → 07-23) still hold deleted eBay users'
  identifiers. That's the scrub still owed from `features/ebay-sync.md:305-308`.
- 4 PayPal `PAYMENT.CAPTURE.COMPLETED` rows have status `error` (08-12 → 09-12).
  Not investigated (out of scope).
- `getLastScheduledPricePush`/`logSkipOnce` filter on `action` with no index.

**Per table (size · 24h · oldest · readers → decision):**
- `webhook_events` (92 MB · 1,757 · 06-30): dedupe only on `(provider,event_id)`;
  eBay redelivers ≤4× within 0.2h; PayPal rows feed refund/dispute handling →
  eBay receipts **30 days**, PayPal **keep all** (50 rows).
- `ebay_sync_log` (43 MB · 1,861 · 07-10): admin shows newest 25 excluding
  `account_deletion`; last-run lookups need only the newest row →
  `account_deletion` **7 days**, rest **90 days** (unchanged rule).
- `etsy_sync_log` (1 MB · 119 · 07-08), `facebook_sync_log`/`instagram_sync_log`
  (176 kB · ~32 · 08-01): admin last-25 + social-queues last drip → **90 days**
  (same as the app prune, now cron-backed).
- `cloudflare_stream_webhook_events` (0 rows): 5-minute replay window →
  **30 days**.
- Not touched (unsafe or pointless): `admin_notifications` (inbox, refund-alert
  dedupe, Storage GC reference set), `marketplace_sale_events` (once-only sale
  guard, unbounded look-back, 0 rows), `email_campaign_events` (campaign stats,
  0 rows), `rate_limits` (self-cleans), `order_emails`/`paypal_refunds`/
  `discount_code_redemptions`.

**Drafted:** `supabase/log-retention-2026-09.sql`:
- Six `CREATE INDEX CONCURRENTLY`.
- Procedure `nej_log_retention` deleting 5,000 at a time with a COMMIT per
  batch. A DO block would be one transaction.
- EXECUTE revoked from API roles.
- One-batch smoke test.
- Job `nej-log-retention` at `20 7 * * *`.
- Verification and rollback steps.

Backups: daily physical backups 06 → 13 Sep; point-in-time recovery is OFF
(add-on not enabled), so a restore is whole-project to the last daily backup.
pg_cron 1.6.4, PG 17.6. Nothing run; no deletes.

**Double-check (owner: "it won't break anything?"):**
- Found and fixed a draft bug: the procedure had `set search_path = public`.
  Postgres forbids COMMIT in a procedure with a SET clause, so every run would
  have failed and deleted nothing. Removed; tables are already written
  `public.%I`.
- Verified read-only: `cron.use_background_workers = off` (COMMIT allowed in
  jobs); the SQL editor accepts `do $$ begin commit; end $$`; no
  triggers/rules/publications on the tables; jobs run as `postgres`.
- Code: sales "armed" state is the `sales_cursor`/`orders_cursor` columns, not
  log rows. `logSkipOnce` just logs once more when no row exists. PayPal dedupe
  filters `provider = 'paypal'`. The only `account_deletion` reader is the
  admin exclude filter.
- Duplicate-row code fix (not built, awaiting a yes): drop the `insertSyncLog`
  call at `ebay-account-deletion/route.ts:268-277` and insert the receipt as
  `processed` directly. Route tests cover only GET and the signature-failure
  POST paths, so none change.

## 2026-09-13 (late night, STAGED) — Owner photo replaced sitewide with the showroom-table photo

**Why.** Owner: "Anywhere this photo is used, replace it with the WhatsApp photo
of me with my arms crossed sitting at the white table. Convert / compress to
Webp as you recommend."

**Where the old photo was used (full search + content-hash scan of all 302
images in `public/`; no copies under other names, not in OG/schema/emails):**
About "Meet Chris", homepage "Meet the owner", `/free-evaluation` "You'll Deal
Directly With Chris" (EN + ES each), plus the legacy `/chris.png` redirect.

**Built:**
- New file `public/assets/images/pages/chris-owner.webp` from
  `Pictures/WhatsApp Image 2026-09-13 at 10.05.44 AM.jpeg` (1302×1302 JPEG,
  327 KB) via the app's sharp: native size kept (under the 2048px cap), WebP
  q80 effort 6, metadata stripped → 140 KB (q75 115 KB / q85 170 KB tried).
  Encode verified: sharp reads `webp 1302x1302`, file magic `RIFF/WEBP`.
- New file name on purpose (long image CDN cache). `src` swapped in
  `app/[locale]/about/page.tsx:98`, `app/[locale]/(home)/page.tsx:392`,
  `app/[locale]/free-evaluation/page.tsx:664`. No layout or crop changes.
- `netlify.toml`: `/chris.png` now → `chris-owner.webp`; new 301
  `/assets/images/pages/chris.webp` → `chris-owner.webp` for outside links.
- Old `pages/chris.webp` deleted (owner asked for replacement; backup kept in
  the session scratchpad, hash-verified before delete).

**Verification (dev :3007, owner's Chrome):** all three pages render the new
photo (About square card, homepage 4:5 crop with face and arms in frame,
Free Appraisal 12rem circle); `/_next/image` for the new file 200 at w=640 and
1080; homepage SSR HTML 12 `chris-owner` references, 0 old. Note: Chrome's
background tab did not start the lazy homepage image until forced eager —
debug-only, not a code change.

## 2026-09-13 (night, STAGED) — Last hero overlaps closed with per-language compact limits; overflow, tiny-height and mid-scroll-resize checks all clean

**Why.** After the short-screen work, English had 5 tight windows (340–349 wide
× 620–660 tall) and Spanish had 2 overlaps (349–350 × 620, −13px) plus 6 tight.
They survived because the narrow-phone bands were shared: fixing one language
would have changed a size that fits in the other (owner rule: anything that
fits today stays the same). Owner: "let's go back to fix the overlap formatting
issues", including the checks shelved earlier.

**Measured first:** a fine sweep of the staged layout at 320, 325, 330, 335,
339, 340, 344, 348, 349, 350, 352, 355, 359, 360, 362, 365, 368, 370, 372 and
375px wide, EN + ES, every height. It located exactly where each language
stops fitting (e.g. English 340–348 tight only at 660; Spanish 352–368 tight
only at 620; English 349 fails at 620 and 660 but fits at 640).

**Built (`components/home/HomeHeroOverlay.tsx`):** the compact bands are now
data — `COMPACT_BANDS_EN`, `COMPACT_BANDS_ES` (narrow phones) over
`COMPACT_BANDS_SHARED` (431px up), written out by `compactBandCss()`; each page
renders only its own language's table, so no CSS language selectors are
needed. English: ≤348 → 580px, 349 → 540px, 350–430 → 520px. Spanish: ≤335 →
600px, 336–339 → 580px, 340–350 → 560px, 351–368 → 540px, 369–430 → 520px. The
guard test now checks the table values and the generated container query.

**Verification:**
- Fine re-sweep against the staged layout: **0 changed** among the sizes that
  fit without compact mode (474 EN / 464 ES). Fixed: English 340–348 × 660 and
  349 × 620; Spanish 320–335 × 680, 349–350 × 620 and 640 (both overlaps),
  352–368 × 620. Left: English 349 × 660 tight (12px) — by design, since its
  640 fits.
- New check script, EN + ES, 23 widths (320–1920) × 12 heights (240–1000):
  **0** page sideways scroll, **0** hero elements past either screen edge,
  **0** clipped text in buttons / Join / labels / headline, **0** overlaps, cut-off
  buttons or headlines under the promo bar, **0** tight windows, New Arrivals
  never within 4px of the buttons. Under 320px tall every size clears the form
  (16–62px), the page scrolls 18–127px to the buttons and runway travel is 0.
- Mid-scroll resize, English, desktop pointer, no manual token writes: loaded
  1366×900, scrolled to 900px (pane A −74.5%, B 7.7%, C 94.6%, A opacity 0.27);
  shrunk to 1366×380 → `--app-vh` 380px, runway travel 0, every pane transform
  and opacity cleared, 19px clear; scrolled while short → still clear; grown
  back to 1366×900 and scrolled to 900 → the identical crossing restored.
- `npx tsc --noEmit` exit 0 · `npx eslint` (overlay + guard test) exit 0 ·
  `npm run lint` exit 0 · `npx vitest run` **1326/1326 (134 files)** ·
  `npm run build` exit 0 (dev server stopped first, restarted after).

Still not verifiable from here: a real iPhone in Safari (owner check after the
push). No SQL, no env vars.

## 2026-09-13 (late, STAGED) — One scheduler: GitHub `schedule:` removed, Netlify scheduled functions deleted (every job was firing three times)

**Trigger.** Owner sent GitHub Actions run **#606** from the mobile app:
"Triggered via pull request", `facebook-drip` failed after 5s with `HTTP 502`
and Netlify's `{"errorType":"Error","errorMessage":"An unknown error…"}`.

**Investigation (read-only):**
- GitHub public API: run #606 is `event=schedule`, created 18:40:04Z — the
  hourly drip schedule arriving 40 minutes late; the mobile app mislabels
  scheduled runs (already recorded in `DECISIONS.md`). `main` head `a985175`
  is from 03:14Z, so no push or deploy was involved. **1 failure in 400 runs**
  since 2026-08-23.
- Sync logs: 149 `facebook_sync_log` drip rows in 7 days, 0 non-ok; the 18:00
  and 19:00 runs were ok; NO row at 18:40 (Instagram logged 18:40:10Z for the
  same run) — the request died before the handler ran. Netlify's server-handler
  log search ("drip", "error", custom range) returned nothing, so the exact
  platform error is unknown; it fits a one-off function crash on start.
- **Found:** a second trigger ~40s after pg_cron on every hourly drip since the
  first window after the 2026-09-11 03:13Z deploy, and ~15s after pg_cron on
  both daily price pushes since 2026-09-12 (e.g. 11:15:03 + 11:15:18Z). Those
  are the five `next-app/netlify/functions/*.mts` finally executing. With
  GitHub's late runs, every job fired three times. All "ok" (queues empty), but
  `runScheduledDrip` publishes due rows without claiming them, so overlapping
  triggers could double-post a queued item.

**Owner: "Yes, do the cleanup as you recommend."**

**Changed:**
- `.github/workflows/scheduled-jobs.yml` — `schedule:` block removed; manual
  `workflow_dispatch` kept; job `if:` conditions and the concurrency group now
  read only the chosen job; header rewritten with the history and the
  one-scheduler rule.
- `next-app/netlify/functions/` — the five scheduled functions deleted
  (`ebay-price-push`, `etsy-price-push`, `facebook-drip`, `instagram-drip`,
  `instagram-token-refresh`), backed up to the session scratchpad first
  (hashes matched); the empty folder removed; `edge-functions/` untouched.
- Comments repointed at pg_cron: `api/admin/{etsy,ebay}/status/route.ts`,
  `api/admin/ebay/reconcile-status/route.ts` (cron secrets now live in four
  places incl. Supabase Vault); the closing note of
  `supabase/scheduled-jobs-pg-cron-2026-09.sql` marks the cleanup done.
- Docs: `ARCHITECTURE.md`, `DECISIONS.md` (scheduling entry), `STRUCTURE.md`,
  `features/{etsy-sync,ebay-sync,facebook-posting}.md`.

**Verification:** workflow parses as YAML with `workflow_dispatch` as the only
trigger and all 7 jobs · no remaining code/config reference to the deleted
functions (only dated history notes and `tsconfig.json`'s general `**/*.mts`
include) · `npx tsc --noEmit` exit 0 · `npx eslint` on the three routes exit 0
· `npm run lint` exit 0 · `npx vitest run` **1326/1326 (134 files)** ·
`npm run build` exit 0 (dev server stopped first, restarted after). No SQL, no
env vars; nothing to change in Netlify or GitHub settings.

## 2026-09-13 (evening, STAGED) — The last short screens: smaller controls and a higher phone headline in compact mode, a minimum hero height on the tiniest windows

**Why.** After compact mode, the headline still met the form on phones upright
≤ ~540 tall, sideways phones (buttons past the hero bottom ≤ ~420), 320-wide
phones up to ~660 and desktop windows ≤ ~420 (map:
https://claude.ai/code/artifact/a7a0f0e6-5e08-4a87-9417-3485da8e3ac3, updated
in place). The owner also sent a screenshot of a tiny window where the stacked
fields and buttons filled the screen: "greatly shrink the size of the text
input fields and buttons".

**Mockup:** https://claude.ai/code/artifact/6c60b170-a44f-47c5-ac60-c38f005f6cbc
(option 1 + smaller controls + option 2, screenshots, three-step map). Owner:
"approve all three, smaller controls on all small phones", then **"keep
anything that fits today, the same"** — confirmed by question: smaller
controls **only where the hero does not fit** (compact mode).

**Built:**
- `HomeHeroOverlay.tsx`: compact bands now built from four shared constants
  (`COMPACT_PHONE_ROOM`, `COMPACT_PHONE_CONTROLS`, `COMPACT_DESKTOP_ROOM`,
  `COMPACT_DESKTOP_CONTROLS`). Phones: headline `top: 1.5rem`; Name / Email /
  Join on one 1.9rem row; Buy / Sell / Visit Us on one row. Laptops: 2.25rem
  fields, slimmer buttons. New narrow bands: ≤339 wide at hero ≤580px, 340–348
  at ≤560px, 349–430 at ≤520px.
- `HomeSubscriberForm.tsx`: class hooks `home-subscriber-label`, `-fields`,
  `-input`, `-join`, `-privacy` (no styles of their own).
- `HomeHeroStack.tsx`: `--hero-min-vh` per width band (400 / 360 / 320 / 400 /
  420px), `--app-vh: max(var(--app-vh-page), var(--hero-min-vh))` for the hero
  subtree, both runway heights behind a CSS 0-or-1 switch (no travel below the
  minimum), and `settleOnPaneA()` shared by reduced motion and a zero-travel
  runway.
- `globals.css`: `--app-vh-page: var(--app-vh)` on `:root`.
- New guard `lib/__tests__/hero-short-screens.test.ts` (7 tests).

**Band edges were measured, not guessed:** the first cut (≤359 wide at 580px)
would have compacted English 350–359px windows that fit at 620–680 tall. Two
sweeps of the previous layout at 320, 330, 340, 341, 344, 346, 348, 349, 350,
359 and 360 wide set the 339/340 and 348/349 splits (340–348 Spanish fits at a
660px window; 349 English fits at 640).

**Verification:**
- Live sweep of the built code, headless Chrome over CDP, EN + ES, 34 widths ×
  40 heights + 13 devices: of the sizes that fit before **without** compact mode
  (870 EN / 867 ES) **0 changed**; every changed size was already compact (473)
  or did not fit (12); **364 compact / minimum-height sizes identical to the
  approved mockup**; runway travel 0 below each minimum and 2.1 × window height
  elsewhere, **0 errors**.
- Left: English **0 overlaps**, 5 tight (340–349 wide × 620–660 tall); Spanish
  2 overlaps at 349–350 × 620 (unchanged from before) and 6 tight; buttons cut
  off nowhere; headline under the promo bar nowhere. Scroll to reach the
  buttons on a minimum-height hero: at most 47px.
- Devices: iPhone SE Safari +1 → +191px; iPhone sideways −49 → +16px (buttons
  7px below the first screen, runway travel 0); common iPhone, Galaxy, Pixel,
  iPad both ways and all laptops unchanged.
- `npx tsc --noEmit` exit 0 · `npx eslint` on the four changed files exit 0 ·
  `npm run lint` exit 0 · `npx vitest run` **1326/1326 (134 files)** ·
  `npm run build` exit 0 (dev server stopped first, restarted after).

No SQL, no env vars.

## 2026-09-13 (afternoon, STAGED) — Compact hero on windows too short to fit ("Choice A"): eyebrow hidden, sign-up block tightened; screens that already fit untouched

**Why.** After the headline fit, a full sweep of the live dev homepage in
headless Chrome (EN + ES, 24 widths 320–1920 × 40 heights 320–1100, plus 13
everyday device page sizes) found the headline still meeting the form on 300
of 960 sizes: every width at ≤ ~540px tall (phones ≤ ~580), plus sideways
phones with the buttons past the hero bottom (≤ ~420). Two of 13 devices
affected: iPhone SE in Safari (−34px) and iPhone sideways (−95px). Overlap
map: https://claude.ai/code/artifact/a7a0f0e6-5e08-4a87-9417-3485da8e3ac3.

**Mockup** (options 1 + 2 + 3, two switch-on thresholds, screenshots + map):
https://claude.ai/code/artifact/7c2e5401-5bc4-4c22-8bd5-28234b89e3a6.
**Owner: "choice a, leave screens that already fit the way they are (ex.
common laptop)".**

**Built (`components/home/HomeHeroOverlay.tsx`, CSS only):** the overlay is
named `hero-overlay`; five `@media` width bands each wrap an
`@container hero-overlay (max-height: …)` block that hides the eyebrow, sets
the fit room without it, tightens the sign-up block (gap 0.75rem laptops /
0.5rem phones; laptop bottom margin 1.5rem) and eases New Arrivals' margin.
Hero-height limits: ≤430 wide 520 · 431–614 498 · 615–639 478 · exactly 640
398 · 641+ 460 (table + reasons in `DECISIONS.md`).

**Getting the limits right took three passes, all measured:** (1) the
approved ≤560 / ≤600 window heights, converted to hero heights from the
sweep (hero = window − 108px desktop, − ~88–92px phones); (2) the first live
check found 640-wide windows at 500–580 tall compacted although they already
fit (the form's `sm` breakpoint makes the block shorter there); (3) a
"compact off" stylesheet reproduced the previous phone layout exactly (0 of 80
cells differed at 600 and 640) and a fine sweep of 600–640 set the separate
615–639 and 640 limits.

**Verification:**
- Live sweep of the final code, EN + ES, 33 widths × 40 heights: **879 sizes
  above the limits identical to before, 0 sizes that already fit changed,
  321 compact sizes identical to the mockup**, eyebrow hidden in all of them,
  headline never under the promo bar, New Arrivals never within 4px of the
  buttons.
- Devices: iPhone SE Safari −34 → +1px (tight), iPhone sideways −95 → −49px
  (still overlaps); the other 11 identical to before (1280×720, 1366×768,
  1440×900, 1536×864, 1920×1080, iPad both ways, four newer phones).
- `npx tsc --noEmit` exit 0 · `npx eslint src/components/home/HomeHeroOverlay.tsx`
  exit 0 · `npm run lint` exit 0 · `npx vitest run` **1319/1319 (133 files)** ·
  `npm run build` exit 0 (dev server stopped first, restarted after).
- Sweep tooling lives in the session scratchpad only (headless Chrome over
  CDP from Node 24): per-size `Emulation.setDeviceMetricsOverride`, set
  `--app-vh` by hand, measure headline bottom → form top, eyebrow/headline top
  vs the overlay, buttons vs the hero bottom.

**Left for the owner's re-assessment:** phones upright ≤ ~540 tall, phones
sideways (overlap; buttons cut off ≤ ~420), 320-wide phones up to ~660 tall,
desktop windows ≤ ~420 tall. No SQL, no env vars.

## 2026-09-13 (day, STAGED) — Homepage headline shrinks on a short window so it never runs into the sign-up form ("Option A")

Owner, looking at the preview pane: at which width does the hero text run into
the newsletter form? **Measured: it is the window HEIGHT, not the width.** At
609px tall every width from 320 to 1440 collided; at 812 none did. Crossover
heights (loading the page at each size): 320 wide ~670 · 375 ~651 · 800 ~710 ·
1024 ~762 · 1200 ~792 (worst: 3 lines at nearly full size) · 1366/1440 ~704.
Real laptops hit it — 1366×657 overlapped by 28px, 1024×609 by 92px (the
third line, "Buyers", under the form; the eyebrow hidden under the promo bar).

**Mockup** (headless-Chrome screenshots of the real page, now / A / B at
1024×609, 1366×657, 390×664, 1920×1080, plus a 14-size table):
https://claude.ai/code/artifact/510369b1-5f31-437c-a48f-d190ca776460 —
A = shrink the headline only; B (recommended) = move it up into the empty
space, then fit. **Owner: "i like option a better".**

**Built (one file, `components/home/HomeHeroOverlay.tsx`; no copy, no JS):**
- `.home-hero-overlay` became a size container and a two-row grid; the headline
  is wrapped in a new `.home-hero-top-zone` (row 1, size container,
  `z-index: 5`, registered `--hero-quarter: 25cqh`); the sign-up block moved
  into row 2 in flow, held off the bottom by `margin-bottom` with the same
  clamps its `bottom:` offsets used.
- `.home-hero-top h1` font = largest of a 1-, 2- and 3-line fit inside a band
  centered where the headline already sits, stopping 1.5rem (phones 1rem)
  above the sign-up block, each capped by the width that line count needs
  (23.5 / 12.6, from the measured 22.4em EN / 22.1em ES unwrapped width), then
  the old 8vw / 5.75rem (phones 7vw / 2.5rem) caps, floor 1.5rem. Inside
  `@supports (height: 1cqh)`.
- A comment on the headline copy now warns that the ratios are this wording's.

**Found on the way:** (1) the overlay is shorter than
`--app-vh - --site-header-height` by the promo bar (792 vs 828 at 1366×900;
~33px on phones), so the fit reads real heights with container units;
(2) size containment made the zone a stacking context — `z-index: 5` on the
zone keeps the text above the halo layers; (3) the first build left the phone
rule's `bottom:` offset in place, which stacked with the desktop margin and
moved the form up **99px at 390×664** — replaced with a phone `margin-bottom`
and re-measured; (4) `--app-vh` ignores height-only resizes under 160px, so
every measurement set the token by hand (memory `dev-server-gotchas`).

**Measured after, live dev server (gap = headline bottom → form top; form
top/bottom/left identical to before at every size):**

| Window | Before | After |
|---|---|---|
| 1920×1080 | 92px, gap 228 | identical (h1 top 263, form 703/919/617) |
| 1440×900 | 92px, gap 118 | identical (h1 top 218, form 548/764/377) |
| 1536×730 | 92px, gap 16 | 85px, 2 lines, gap 24 |
| 1366×657 | 92px, −28 | 47.7px, 1 line, gap 51 |
| 1200×700 | 92px, −55 | 69.4px, 2 lines, gap 24 |
| 1024×768 | 81.9px, gap 4 | 72.2px, 2 lines, gap 62 |
| 1024×700 | 81.9px, −37 | 69.4px, 2 lines, gap 24 |
| 1024×609 | 81.9px, −92 | 38.7px, 1 line, gap 27 |
| 800×609 | 64px, −61 | 30px, 1 line, gap 32 |
| 641×700 | — | 51.3px, 3 lines, gap 28 |
| 390×664 | 30.4px, gap 11 | 27.3px, 3 lines, gap 22 (form 304/643/24) |
| 375×667 | 30.4px, gap 14 | 26.3px, 3 lines, gap 29 (form 307/646/23) |
| 375×552 | 30.4px, −85 | 24px floor, **−35 — still overlaps** |
| 320×568 | 30.4px, −87 | 24px floor, **−65 — still overlaps** |
| ES 1024×609 | 81.9px, −92 | 38.7px, 1 line (858px in a 910px box), gap 27 |
| ES 390×664 | — | 27.3px, 2 lines, gap 53 |

**Verification (from `next-app/`):** `npx tsc --noEmit` exit 0 ·
`npx eslint src/components/home/HomeHeroOverlay.tsx` exit 0 (before and after
the phone fix) · `npm run lint` exit 0 · `npx vitest run` **1319/1319 (133
files)** · `npm run build` exit 0 (dev server stopped first, restarted after).
No SQL, no env vars. Rule: `DECISIONS.md` → *"The homepage headline shrinks in
place on a short window"*.

## 2026-09-13 (~04:00Z) — SQL run, deployed, BOTH marketplaces reconnected with the order scopes; production's "Reconnect Etsy" sent the owner to localhost:3002 — root cause + fix

Owner ran `supabase/marketplace-sales-2026-09.sql`, pushed and deployed, then
clicked **Reconnect Etsy on production** and landed on
`http://localhost:3002/api/admin/etsy/callback?code=…` ("This site can't be
reached"). Diagnosis from the shared DB + Netlify: the July connections were
made from a LOCAL dev server on port 3002 writing tokens into the shared
Supabase, and Netlify's `ETSY_REDIRECT_URI` had simply been copied from
`.env.local` (`http://localhost:3002/…`). Production therefore asked Etsy to
send the browser back to the developer machine. (The Etsy app already had
all three callbacks registered: `localhost:3002`, `.co`, `.com`.)

**Reconnect done the way July was done** (no deploy): checked first that the
local `ETSY_TOKEN_ENC_KEY` / `EBAY_TOKEN_ENC_KEY` decrypt the tokens
production wrote minutes earlier (both yes — so tokens written locally are
readable by production), added a `.claude/launch.json` entry
"Next.js Dev (port 3002 — marketplace OAuth callbacks)", ran it, and the owner
clicked Reconnect Etsy then Reconnect eBay at `localhost:3002/admin/settings`
(signed-in cookie carried over — cookies ignore the port). Verified in the DB:
Etsy scopes now include `transactions_r` (connected 03:50:46Z), eBay scopes
include `sell.fulfillment.readonly` (03:51:10Z). The Etsy row's shop name
changed from "RugsAnonymous" to "NaplesEstateJewelryy" — the shop was renamed
since July; **shop_id 11326431 is unchanged** and Etsy's public API confirms
it owns the synced listings (three checked). The 03:30Z sweeps had already
logged "waiting for order permission" on both channels, proving the deployed
code runs; the 04:00Z sweeps arm the cursors.

**Proper fix so production's own button works next time:**
- ✅ Netlify `ETSY_REDIRECT_URI` (Production context) →
  `https://naplesestatejewelry.com/api/admin/etsy/callback` — set 2026-09-12
  23:56 ET in the owner's Chrome. Other contexts untouched (the Netlify CLI
  "local development" value stays localhost). **Takes effect on the next
  deploy** — Netlify bakes env values into the functions bundle.
- ✅ eBay needed nothing (corrected after the owner signed in to
  developer.ebay.com, 04:10Z): the production RuName
  `Christopher_Sur-Christop-PostnS-ubfab` already accepts at
  `https://naplesestatejewelry.com/api/admin/ebay/callback` (declined →
  `/admin/settings?ebay=declined`). An eBay reconnect started from the
  local 3002 server therefore completes on PRODUCTION's callback — which is
  what happened tonight. The earlier assumption that it accepted at
  localhost was wrong; nothing was changed on eBay.
- The local 3002 route stays valid as the Etsy fallback (its callback is
  registered in the Etsy app); for eBay the production button was always right.

## 2026-09-12 (night, STAGED — needs SQL + two reconnects) — A sale on Etsy or eBay marks the product sold on the site, which ends it on the other marketplace

Owner: "if an item sells on Etsy, automatically mark it sold on our site,
which in turn would end it on eBay, and the same for eBay"; skip the
detect-only stage ("I already get an email"); "only act on sales from the
moment we enable it, I've covered all previous sales". Stage 2 of the 09-07
proposal, built directly.

**How it runs.** The two existing 30-minute pg_cron sweeps
(`nej-etsy-reconcile-status`, `nej-ebay-reconcile-status`) now start with a
sales pass (`lib/marketplace-sales-sweep.ts`, called first from both
`reconcile-status` routes; the drift reconcile follows unchanged):
1. Read paid orders since the cursor minus a 10-minute overlap — Etsy
   `getShopReceipts` (`was_paid`, oldest first, ≤500), eBay Sell Fulfillment
   `getOrders` (`creationdate` filter, follows `next`, ≤1000).
2. Map lines to products — Etsy by `listing_id` → `etsy_listings`, eBay by
   `sku` → `ebay_listings.ebay_sku`, else `legacyItemId` → `ebay_listing_id`.
   Cancelled / fully refunded / unpaid orders are skipped; a partial refund
   still counts as sold. Lines for items we never synced are logged as
   "not ours" and left alone. (`lib/marketplace-sales.ts`, pure, 12 tests.)
3. Apply each line through the new SQL function `apply_marketplace_sale()`
   — the checkout rule from `capture_paypal_order`: quantity down by what
   sold; at 0 the product is `sold` and `sold_price` = the marketplace unit
   price. It never touches a product that is not `available` (already sold
   by hand → "no change" log line) and records every line once in
   `marketplace_sale_events` (unique per channel + order + line), so the
   overlap re-read is inert.
4. A product that became sold: its own listing row on the selling channel is
   marked terminal here (Etsy `delisted`, eBay `hidden_oos` — the
   marketplace already zeroed it; asking again would only log a refusal),
   then the OTHER channel's `handleProductStatusChange` runs — the same call
   a manual Mark Sold fires — plus Deep Field sync and the shop-cache
   revalidate. A quantity that merely dropped re-hashes both channels so the
   new count pushes on the next update. All awaited (cron, not the payment
   path). Budget 15 s; anything unapplied is picked up next run.
5. Log rows in each channel's activity log: `marketplace_sale` per line
   ("Sold on Etsy — marked sold on the site at $454.25 (Etsy order …)") and
   a `marketplace_sales` summary per run ("Etsy sales: N orders read, S
   marked sold, D quantity reduced, A already handled, U not ours, F
   failed"). A skip reason (off / no scope / migration missing) is logged
   only when it changes, so it cannot bury the log.

**Arming ("only from the moment we enable it").** The first run with the
switch on and the scope granted stores the cursor = now
(`etsy_connection.sales_cursor` NEW, `ebay_connection.orders_cursor` —
existed since the eBay build, never used) and reads nothing; every later run
reads from the cursor and advances it only after a successful read.

**Scopes.** Reading orders needs `transactions_r` (Etsy) and
`sell.fulfillment.readonly` (eBay). Both are added to the OAuth scope
constants; a connection made before this lacks them, so the sweep stays
inert and the Settings panels show "Marking items sold needs permission to
read Etsy/eBay orders — Reconnect once" with the existing connect link.
`/api/admin/{etsy,ebay}/status` now return `policy.autoMarkSold` and
`salesSync: { scopeGranted, watchingSince }`; the settings routes accept
`autoMarkSold`. Each panel gains the switch "Mark sold on the site when it
sells on Etsy/eBay (checked every 30 min)" and a "Watching … sales since
<time> ET" line once armed.

**SQL — owner runs `supabase/marketplace-sales-2026-09.sql`** (idempotent):
`etsy_connection.auto_mark_sold` + `sales_cursor`,
`ebay_connection.auto_mark_sold`, table `marketplace_sale_events` (RLS on,
service-role only), function `apply_marketplace_sale(...)` (security
definer, `service_role` only). Until it is run the sweep logs "waiting for
the database migration" once and the drift reconcile still runs.

Files: `supabase/marketplace-sales-2026-09.sql` (NEW),
`lib/marketplace-sales.ts` (NEW), `lib/marketplace-sales-sweep.ts` (NEW),
`lib/__tests__/marketplace-sales.test.ts` (NEW), `lib/etsy/{auth,client,store}.ts`,
`lib/ebay/{auth,client,store}.ts`, `api/admin/{etsy,ebay}/{reconcile-status,status,settings}/route.ts`,
`components/admin/{Etsy,Ebay}SettingsPanel.tsx`. No env vars; no new cron job.

**Gate:** tsc 0 · lint 0 · `npx vitest run` **1319/1319 (133 files)** ·
`npm run build` exit 0 (dev server stopped first — see the 09-12 memory on
Turbopack). ⚠️ Not exercised against Etsy or eBay: the API shapes follow the
published v3 / Sell Fulfillment contracts and are parsed defensively (an
unexpected shape reads as "0 orders", never as a sale). The first real sale
after the reconnects is the proof — read the `marketplace_sale` log row and
the product's status, and check the other marketplace ended it.

## 2026-09-12 (later, STAGED) — Admin → Subscribers: sortable column headers, default Subscribed newest-first

Owner: "on the subscribers table, let's allow admin to sort it by a
particular column by clicking the column header; default should sort by
date subscribed, newest first." Rides with the review-window batch below.

- `lib/subscriber-sort.ts` (NEW, pure): `SubscriberRow` now lives here
  (re-exported from the component so the page import is unchanged),
  `DEFAULT_SUBSCRIBER_SORT = { key: 'subscribed', direction: 'desc' }`,
  `nextSubscriberSort()` (same header flips; a new header opens A→Z, the
  date header opens newest first), `sortSubscriberRows()` and
  `subscriberSourceLabel()` (moved from the component so Source sorts by
  the label the table shows). The Subscribed sort uses the date the column
  prints — the newsletter row, else the account creation. Blank names and
  undated rows stay at the BOTTOM in both directions; email breaks ties so
  the order is stable. Case-insensitive, numeric-aware collation.
- `components/admin/SubscribersManager.tsx`: Name / Email / Source /
  Subscribed headers are buttons with the same ▲ ▼ ↕ marks and `aria-sort`
  as the products table (`AdminShell.tsx`); Actions is not sortable. "Copy
  All Emails" follows the visible order. Sort state is client-side and
  resets on reload (the list is one page, no persistence needed).
- Tests: `lib/__tests__/subscriber-sort.test.ts` (7). Gate: tsc 0 · lint 0
  · `npx vitest run` **1308/1308 (132 files)** · `npm run build` exit 0, no
  Turbopack cache dir. Behind admin login — owner reviews on the dev server
  (`/admin/subscribers`), which was restarted for that.

## 2026-09-12 (STAGED) — Marketplace review window edits fields in place; Etsy category dropdown; length understands mm/cm; "Purity: 14K"

Owner: "on the post to Etsy / eBay flow … let's allow them to be editable
right there in the window" — they had posted an item whose length was wrong
and could only fix it on Etsy afterwards; then "length fills in in inches …
but we had the item measured in MM"; then "normalize purity to 14k, 10k
instead of just 14". Mockup approved (artifact `3d41dd37…`), three points
confirmed: edits write to the product, the field list, mm → inches.

**Inline editing in `Review before submitting to Etsy/eBay`**
(`components/admin/SelectedMarketplaceReviewFlow.tsx`, rewritten):
- A pencil on every row backed by a product column opens a small editor in
  place: Quantity, Length / Ring size / Height, Brand, Year (Etsy "When
  made"), Weight, Main stone, Chain type, Purity, Metal colour, Type. Etsy's
  Materials row edits metal + purity together. eBay's Aspects line is now a
  list, one aspect per line with its own pencil; aspects the mapper skipped
  because the field is empty (Year, Weight, Chain Type, Chain Length / Ring
  Size) still get a row with "—" so they can be filled.
- Save → `PUT /api/admin/products/fields` → "Length saved · preflight
  refreshed." and the preflight re-runs. Enter saves, Escape cancels; every
  button in the window is disabled while a save is in flight.
- Derived rows stay read-only and say why: Price ("Site price $X + N% Etsy
  markup · change the price in the listing editor" — `priceBeforeMarkup` and
  the new `priceMarkupPct` from the preview routes), Photos, eBay Condition
  (one fixed sentence), Shipping (tier by price), Style ("fixed"), eBay
  Category ("pinned from Type and metal").
- Etsy "Additional tags" moved into the window too (same
  `/api/admin/etsy/tags` route as the drawer); your tags are gold-outlined
  among the generated ones.
- The length editor shows the conversion live ("470 mm = **18.5 in** ·
  stored in inches; Etsy and eBay push inches").

**New route `PUT /api/admin/products/fields`** (`{ productId, fields }`,
admin-gated, service role) over the pure `lib/product-field-edits.ts`:
allow-list of ten fields, the listing editor's own normalizers, purity
checked against the metal family (karat ≤ 24 for gold, 100–1000 for silver),
metal colour limited to the product's family, `weight_grams` mirrored into
`gram_weight`, `product_type` mirrored into `jewelry_type` and a Type without
chains clears `chain_type`, and the internal `jt:`/`ct:`/`len:` filter tags
rebuilt exactly as the editor rebuilds them. After the write: the same
`shop-catalog` tag purge + product-path revalidate + `scheduleProductStatusHooks`
(`scanOutOfDate`) as any admin save. Both preview routes now return
`productFields` (the stored values behind the rows) and `priceMarkupPct`.
The admin table merges the saved patch (`mergeReviewEdit` in `AdminShell`)
so the row does not show the old value; the drawer already reloads the full
row on open.

**Etsy category dropdown** (`components/admin/EtsyCategoryDropdown.tsx`,
replaces the "Choose exact category" button + bare combobox in the review
window): Jewelry's 82 categories first, grouped by Etsy's own branches
(Necklaces 15, Rings 16, Earrings 15, Bracelets 11, Watches 7 …) when the
search is empty; typing searches all 2,503 seller categories with leaf-name
hits ranked first; the parent path is always shown; groups under
`Craft Supplies & Tools` are labelled "jewelry-making supplies, not
finished jewelry". Data is the existing `/api/admin/etsy/taxonomy` (Etsy's
seller-taxonomy API, cached a day) — no scraping was needed. **Finding:**
Etsy has NO finished-jewelry "Pendants" leaf; the two "Pendants" entries
are both craft-supply components (`Beads, Gems & Cabochons > Charms &
Pendants > Pendants`, `Blanks > Jewelry > Pendants`). The Etsy editor's
search box hides the parent path, which is why "Pendants" looked right. The
automatic `Pendant → Jewelry > Necklaces > Pendant Necklaces` (1229) stays.

**Length understands millimetres and centimetres** — one shared parser,
`parseLengthInches()` in `types/product.ts`: `470 mm` / `47 cm` / `40
millimeters` → inches, 2 decimals; a bare number is inches as before.
Used by `normalizeProductLengthSizeValue` (editor save, AI autofill, the
new route), `productLengthSizeDisplay` (product page), Etsy's
`parseWearableLengthInches` and eBay's `parseWearableLengthInchesValue`, so
an old row holding `470 mm` also pushes 18.5 in now (it previously pushed
NOTHING to Etsy and the raw text to eBay, and the product page printed
"470 in"). Editor label is now "Length (in)" / "Height (in)" with the
placeholder "inches, or add mm: 22, 7.5, 470 mm…". The Smart Listing
Assistant's field contract (`ai-product-provider.ts`) used to demand "one
bare canonical numeric string with no unit text" — the real reason a
millimetre measurement was stored as inches; it now keeps a metric unit on
the value and `cleanLength` in `ai-product-schema.ts` accepts mm/cm. The
legacy Quick Fill prompt gains a "Length unit rules" addendum
(`admin-settings.ts`, appended to saved custom prompts by marker like the
brand rules).

**Purity in the marketplace description spec block** now prints `14K` /
`10K` for gold and `925` for silver (`formatProductPurityLabel()`), on Etsy
and eBay; Etsy's `Length/Size:` line now prints the product page's words
("18.5 in", "Size: 7") instead of the raw column.

Files: `types/product.ts`, `lib/product-field-edits.ts` (NEW),
`app/api/admin/products/fields/route.ts` (NEW),
`components/admin/EtsyCategoryDropdown.tsx` (NEW),
`components/admin/SelectedMarketplaceReviewFlow.tsx`,
`EtsyBulkSyncModal.tsx`, `EbayBulkSyncModal.tsx`, `AdminShell.tsx`,
`api/admin/etsy/preview/route.ts`, `api/admin/ebay/preview/route.ts`,
`lib/etsy/mapping.ts`, `lib/etsy/length-experiment.ts`, `lib/ebay/mapping.ts`,
`lib/ai-product-provider.ts`, `lib/ai-product-schema.ts`, `lib/admin-settings.ts`;
tests `lib/__tests__/product-field-edits.test.ts` (NEW), `types/__tests__/product.test.ts`,
`lib/ebay/__tests__/mapping.test.ts`, `lib/etsy/__tests__/length-experiment.test.ts`,
`lib/__tests__/ai-product-schema.test.ts`. No SQL, no env vars.

**Gate:** `npx tsc --noEmit` 0 · `npm run lint` 0 · `npx vitest run`
**1301/1301 (131 files)** · `npm run build` exit 0, no `.next/cache/turbopack/`.
The admin sits behind login and its sign-in page crashes the Browser pane,
so the window itself is **unverified in a browser until the owner opens
Products → select → Sync → Review** (checklist in `TASKS.md`).

## 2026-09-11 (night) — GSC: recrawl requested for both free-appraisal pages; no other Search Console change needed

Owner asked whether GSC needed anything after the deploy. Nothing to
configure: the sitemap is submitted and its `CONTENT_LAST_MODIFIED` moved to
2026-09-11, and `/process.html` needs no GSC action now that it 308s. Both
appraisal pages inspected in the `.com` URL-prefix property — each reported
"URL is on Google · Page is indexed · Breadcrumbs 1 valid item" — and
**Indexing requested** for `/free-evaluation` and `/es/free-evaluation` so
Google re-reads the new titles and copy (2 of the day's 10 requests).
⛔ Did not touch REQUEST AGAIN afterwards (the focus trap that burned quota
in August). Still pending from earlier: the two validations started 09-06/07
(read ~09-20) and the Breadcrumbs report (mid-Sept).

## 2026-09-11 (night) — Yelp Connect post live: "Inherited jewelry? Free appraisal, no pressure" (Call now)

Owner asked for a Yelp post on the buying side (collections + inheritance)
using the same testing photo, then published it. Yelp Connect composer:
headline 50 chars, description 300, one photo/video, a Button dropdown
(View business · View more photos · Get directions · Call now · Message
business · Visit website · Custom URL) and a schedule (90 days default).
Used **Call now** with (239) 404-8505 — Yelp appends the number to the post
text itself, which is allowed there (unlike GBP). Runs Sep 11 – Dec 9. It
sits beside the 08-21 "Selling gold, silver or jewelry?" post (to Nov 19).

**How a Yelp post photo renders (checked on the live public page).** Yelp
asks for a 9:16 "Fullscreen" crop. Opening the post shows the WHOLE 9:16
image, letterboxed, nothing cut. The tiles crop from the centre: the public
page tile is a **130 px square** (Yelp generates an 800×800 `ms.jpg`) and
the biz-dashboard card is landscape. A tall photo whose subject sits near
the top therefore loses the head in both tiles while the opened post looks
right. Rule for future photos: **centre the subject vertically** if the tile
matters (the rings photo on the other post tiles well because it is
centred). **Owner asked to fix it anyway, so the photo was rebuilt and
swapped into the live post** (Yelp Connect posts stay editable: ⋯ → Edit
post → Remove photo → upload → Fullscreen → Save & publish). Final image:
the whole photo scaled to 1060×1302 and centred inside a 1302×2315 (9:16)
canvas, blurred and dimmed fill around it, so the photo sits ENTIRELY inside
the middle square the tile crops. Verified on the live public page: the tile
now shows face, scale, acid kit, touchstone, calipers and the jewelry tray,
nothing cut. The wide dashboard card still trims a little hair — that view
is owner-only.

## 2026-09-11 (night) — GBP description now says the appraisal is FREE and names the home-visit cities (owner asked; pending Google review)

Owner: "add the gbp description lines for me" → "check to make sure i didnt
do it yet". Checked first: the phone-hours line was ALREADY there ("Calls
answered daily, 9 AM–6 PM" — the 09-08 Option C paste, done by the owner).
The home-visit half was weak: "arrange an appointment or home visit", with
no "free" and no cities, and the description still said "We evaluate".
Edited in Business Profile Manager → About → Description (635/750 chars):
"We evaluate" → "We appraise"; the showroom sentence now reads "Appraisals
are free. Visit our Shirley Street showroom during posted hours, or ask for
a free in-home appraisal in Naples, Marco Island, Bonita Springs, Estero,
Fort Myers and Cape Coral." Everything else kept, including no phone number
in the description text. Saved → "Your edit is pending. It usually takes up
to 60 minutes to be reviewed." ◻ Confirm it published (~09-12). Note the
description still says "since 2010" while the opening date is Sept 1, 2026 —
the same inconsistency the owner owes a decision on (Yelp says 2010 too).

## 2026-09-11 (night) — free-appraisal batch DEPLOYED + production-verified; IndexNow 200 ×220; GBP post live with the owner's testing photo

Owner: "pushed and deployed, run indexnow". Verified over HTTP right after:
`/process.html` now answers **308 → /free-evaluation** (it 404'd before),
`/free-evaluation` title is "Free Estate Jewelry Appraisal — Home or
Showroom", `/es/free-evaluation` is "Tasación Gratuita de Joyas de Herencia
— Casa o Salón", and the "Come to Us, or We Come to You" section is on the
live page. `npm run indexnow` from `next-app`: **IndexNow 200 OK for 220
URLs** on naplesestatejewelry.com (exit 0).

Also live: the GBP update post "Free estate jewelry appraisals, at our
Naples showroom or in your home" with the Call now button and the photo of
Chris testing at the counter (owner-supplied, placed uncropped on a wide
blurred canvas). The owner added that same photo to the GBP photo gallery,
which closes part of the long-standing "buying photos" item — gold testing
with scales, touchstone and acid kit is now on the profile.

**GBP photo captions — answered, nothing to fix.** The owner typed a caption
while uploading the photo and it did not apply. Checked read-only: opening
an owner photo in Business Profile Manager offers only "Delete photo", the
live Maps profile shows an owner photo as just "Photo · <month year>" with
no caption line in the layout, and Google's current help page for managing
Business Profile photos documents no caption feature. Conclusion: put the
words in a post, not a caption. Rule in `DECISIONS.md` → "GBP operational
facts". New photos also take 24–48 h to appear publicly.

**Dropped by owner the same night** ("ignore those if they dont affect seo,
only focus on anyhthing that will get us calls"): the `/sell` EN/ES button
wording mismatch and the admin banner link-option label. Do not reopen.

## 2026-09-11 (night) — GBP "free estate jewelry appraisal" post PUBLISHED (owner-requested)

Owner: "use that one and do the post", with a WhatsApp photo of Chris at the
counter (acid kit, scales, touchstone, calipers, estate tray). Checked first
against Google's posts content policy: "we do not allow your post content to
include a phone number" — the rule the 08-30 silver post broke (posting was
turned off for a few days). Post: type Update, 686 characters, no phone,
address, email, URL or digits, no caps/hashtags, every claim from the
`/free-evaluation` page (free, no obligation, whole collections, walk-ins,
home visits in the six cities and farther for larger collections, same-day
cash offer); button **Call now** (profile number). The photo is portrait and
Google's post preview is a wide box that cut the head off, so it went up
uncropped on a 2500×1600 JPG with blurred, dimmed sides; the preview then
showed head to tray. Business Profile Manager → Create post; the composer is
an iframe the Chrome tools cannot target, so it was opened as its own page.
Result: "Post submitted for review", then **Published** within seconds. The
list also shows a buyer-first "Call now" post published ~16 h earlier (no
phone number in its text) and the rejected 08-30 post. Recheck ~09-13: the
08-30 post passed the instant check and was removed ~2 days later.

## 2026-09-11 (night, STAGED) — /free-evaluation rebuilt call/visit-first as the "Free Estate Jewelry Appraisal" page; sitewide "Free Appraisal" labels; small defects fixed

Owner approved the mockup and answered the open questions: free home visits
in the six service cities "and farther for larger collections" (owner:
"yes, minimum", so the page makes no "no minimum" claim); walk-ins fine, appointment recommended
for larger collections; relabel "as you recommend".

- **`/free-evaluation` (URL unchanged):** title "Free Estate Jewelry
  Appraisal — Home or Showroom" / "Tasación Gratuita de Joyas de Herencia —
  Casa o Salón"; both meta descriptions end with the phone (the page is now
  in the lander meta test). Hero leads with Call + Visit the Showroom, a
  phone-hours line and a "Prefer to write?" link. New `#ways` section "Come
  to Us, or We Come to You": showroom card (address, admin hours,
  directions, call-ahead advice) and home-visit card (six cities, farther
  for larger collections, executors/downsizing), plus the honest
  written-appraisal footnote. The form moved to just above the closing CTA as
  "Prefer to Write? Send a Quick Note". Evaluation → appraisal wording on
  the page; step 1's business-card QR claim removed; closing CTA gains Get
  Directions and the phone-hours line.
- **`/process.html` → `/free-evaluation` (308)** added to
  `legacy-redirects.ts`; the English URL 404'd live. Test added.
- **Spanish pages:** 13 bare "CALL (239) 404-8505" buttons now read
  "LLAMAR (239) 404-8505" in Spanish.
- **CTA labels "Free Evaluation" → "Free Appraisal" / "Tasación
  Gratuita"** in the header Sell menu, footer, homepage gold card, 20
  landers/components and the form's submit button. The footer link to
  `/free-evaluation` reads "Free Estate Appraisal" / "Tasación de Herencias
  Gratis" so it is not a near-duplicate of "Free Appraisals"
  (`/jewelry-appraisal`) beside it; the `/services` card heading matches its
  button. Left on purpose: prose headings, FAQs, other pages' meta, email
  subjects, and the admin banner link-option label.
- Sitemap `CONTENT_LAST_MODIFIED` → 2026-09-11.

Gate (from `next-app/`): `npx tsc --noEmit` exit 0 · `npm run lint` exit 0 ·
`npm test -- --maxWorkers=4` 1278/1278 (130 files) · `npm run build` exit 0
(492 static pages). Dev checks: EN + ES SSR content and section order; at
375 px no horizontal overflow and no clipped buttons in either language;
relabeled pages (gold, watch, services, EN + ES) SSR-checked. No SQL, no env
vars. After the deploy: IndexNow (titles changed).

## 2026-09-11 (evening) — free-evaluation investigation (read-only)

Owner recalled that many lost calls were about the free evaluation. Traced
every change to the offer, its pages, forms, CTAs, the homepage banner, both
satellite sites (Netlify deploy history + GitHub compare), satellite Netlify
forms, and the deleted unverified "Naples Gold Buyers" profile. No single
change is proven; the offer, its page, the form, the banner (restored by
08-28, verified live) and the satellites are ruled out or unlikely. Plausible
contributors: the 08-17/19 store-first reframing (in-home → walk-in), the
08-19 GBP hours cut to 11–3, form-first CTAs, and the 08-30 GBP booking link
to the form. Full table: `SEO_LEAD_AUDIT.md` → "Free-evaluation follow-up".
No app, account or settings change.

## 2026-09-11 (latest) — Apple Business listing corrected; GIA listing approved

Owner reported the GIA Retailer Lookup listing approved and signed in to
Apple Business. In it: hours set to Mon–Fri 11–3 / Sat 11–4 / Sun closed
(were Tue–Sat 12–3), About replaced with the buyer-first description used on
GBP and Yelp, and five untrue Good-to-Know attributes (Appointments Only and
four delivery/curbside services) set to not offered. All three edits are "In
Review" at Apple (up to 5 business days). Address and category unchanged.
Report republished. No app code, SQL or env change.

## 2026-09-11 (later) — citation follow-through: GIA submitted, BBB pre-filled, Bing left pending

Owner confirmed GIA eligibility (carries GIA-graded diamonds occasionally)
and asked to finish what could be done in Chrome, stopping at sign-ins. GIA
Retailer Lookup form pre-filled; the owner submitted it (in review). BBB
free-profile form pre-filled (Gold Buyers, Estate Jewelry, Silver Buyers);
the final "Create Profile" creates a BBB account, so it is left to the
owner. Bing: the Sept 1 listing sits under the owner's Microsoft account in
"Pending publish" (ETA ~Sept 13); the Google one-tap offered
info@surettesystems.com, which would open a separate account — not used.
Report republished at the same URL. No app code, SQL or env change.

## 2026-09-11 — Citation (NAP) audit + roadmap delivered; GBP opening date fixed by owner

Owner's 5-step local-citation project. Step 1 baseline (site source +
live HTML + GBP) confirmed by the owner. Owner set the GBP opening date to
Sept 1, 2026 after we found Maps/local pack showing "Opens September" (hours
hidden); verified "Closed · Opens 11 AM" afterwards. Step 2 in the owner's
Chrome: Apple Maps hours wrong, Bing has no listing, BBB has no profile, Yelp
matches (Estate Liquidation + "Established" year still pending — Yelp reverts
the year edit on reload; a Diamond Buyers removal attempt did not register and
the owner then chose to keep it). Steps 3–5 researched (JA, JBT, GIA; Moz
Local vs Yext) and published with outreach emails as a private report:
https://claude.ai/code/artifact/441be9e1-19c3-4627-b4fe-fef5bc7a08ae .
No app code, SQL or env change. Open owner actions: `TASKS.md` top.

## 2026-09-10 (night, Yelp implemented) — Yelp account moved to buyer-first; all 10 items applied, 1 pending Yelp review

Owner approved the full plan ("go ahead with all of it"). Applied in the
owner's Chrome and re-read after reload: 5 retail keywords blocked, Gold +
Antique Jewelry un-boosted, 6 seller terms boosted; the public post rewritten
buy-only; highlights reordered (Free estimates + Walk-ins welcome lead);
CTA "Sell gold & silver · 9 AM–6 PM"; ad photo pinned (smart selection off)
and slideshow ordered buying-first; History (year 2010, required by Yelp) and
a Meet-the-Owner card added; website → `/sell/naples`. Estate Liquidation
category submitted but not visible after reload — Yelp moderation, recheck
~09-12. GBP now says opened September 2026 while Yelp says 2010 — owner to
reconcile. Budget/radius unchanged. Detail: `TASKS.md` top. Session traps:
Yelp's intermittent "This site can't be reached" clears on a direct reload;
the ads settings page reflows while loading (click by fresh screenshot); typed
text into Yelp textareas dropped letters, so fields were set with form_input.

## 2026-09-10 (night, Yelp audit) — read-only Yelp ads audit for a buyer-first shift; plan awaiting owner

Owner asked for a Yelp audit and a plan to lead with buying jewelry, gold and
silver instead of selling. Read in the owner's Chrome, nothing saved. The
Diamond Buyers category removal from earlier today is now confirmed (only
Gold Buyers, Jewelry remain). The goal really is Get more phone calls with
call reporting off; the settings summary row's "Let Yelp help optimize"
wording is generic text, not the saved value. Findings and the proposed
change list: `TASKS.md` top. "ASL proficient" on the public page is marked
No, not claimed. No account, app or budget change.

## 2026-09-10 (night, deployed) — Turbopack build-cache fix + 09-10 SEO/seller batch DEPLOYED

Owner: "pushed and deployed successfully, update docs, no production
verification needed." The redeploy passed Netlify's secrets scan with
`experimental.turbopackFileSystemCacheForBuild: false`, confirming the
diagnosis below. No production probe run, per the owner. IndexNow run
afterward from `next-app/` (PowerShell): **200 OK for 220 URLs**. Docs
flipped to deployed; staging re-synced.

## 2026-09-10 (night) — Netlify "Exposed secrets" deploy failure FIXED: Turbopack build cache disabled

Owner: the 22:45 ET deploy failed with "Exposed secrets detected" after the
prior agent's batch; "all of them are exposed". Diagnosis, all cited: the
staged tree is CLEAN — a value grep of every staged file against `.env.local`
found only public values (Supabase URL, site URL, the PayPal client id,
`EBAY_ENV`, `EMAIL_FROM`, the Facebook app id, the Turnstile site key). The
Netlify log for deploy `6aa36b611af589000823ab7d` (read in the owner's Chrome)
says: `Scanning complete. 11675 file(s) scanned. Secrets scanning found 16
instance(s)` — 16 env vars (FACEBOOK/ETSY cron secrets, EBAY_CLIENT_SECRET,
ETSY_REDIRECT_URI, PAYPAL_CLIENT_SECRET, ETSY_TOKEN_ENC_KEY, ETSY_API_KEY,
RESEND_API_KEY, FACEBOOK_APP_SECRET, RESEND_WEBHOOK_SECRET,
EBAY_VERIFICATION_TOKEN, ETSY_SHARED_SECRET, ANTHROPIC_API_KEY,
PAYPAL_WEBHOOK_ID, FACEBOOK/INSTAGRAM_TOKEN_ENC_KEY), **27 hits, every one in
`.netlify/.next/cache/turbopack/v16.3.4-299180d3/00000001.sst`**, nothing in
repo code. Root cause: the batch upgraded Next 16.2.12 → 16.3.4, and 16.3
defaults `experimental.turbopackFileSystemCacheForBuild: true`
(`node_modules/next/dist/server/config-shared.js:283`); that persistent build
cache stores a snapshot of every `process.env` value, and Netlify publishes
`.next`. Reproduced locally: the 168 MB `.next/cache/turbopack/v16.3.4-…`
directory held every `.env.local` secret.

**Fix (one file):** `next-app/next.config.ts` sets
`experimental.turbopackFileSystemCacheForBuild: false` with the reason in a
comment. Verified: cache dir deleted → `npm run build` exit 0 → no
`.next/cache/turbopack/` recreated → grep of the whole build output
(excluding the dev-only `.next/dev`) for every `.env.local` value: **0 secret
hits**, only the same public values as before. Gate: tsc 0 · lint 0 ·
**1276/1276 (130 files, 14.5 s)** · build exit 0. `INTEGRITY.md` gains the
rule + a checklist line; `DECISIONS.md` → *"The Turbopack build cache stays
off"*.

**Exposure assessment:** nothing was served — Deploying was skipped and the
Netlify log prints names + line numbers, never values. The values existed only
inside Netlify's private build container. Rotation is not required by this
incident; it remains the owner's call. No SQL, no env vars.

## 2026-09-10 (pre-deploy completion) — gold and estate links, seller copy, responsive offer card

Owner authorized the three proposed improvements and deferred reviews/business
mentions. Home gold card gains a contextual gold-page link while retaining Free
evaluation. Inherited-jewelry guide links directly to the estate buyer page.
Estate body welcomes ordinary/broken/unsigned pieces and collections, explains
offers and walk-ins, uses shared wayfinding, separates metal/gem assessment,
and replaces the undefined value guarantee with free/no-obligation wording.
All three files have EN/ES parity. During mobile QA the square estate offer card
clipped its longer text and overlapped directions; removed the square/full-height
constraints and rechecked both languages at 320/768/1024/1920px.
Final tests 1276/130 (18.24s), tsc/lint/build exit 0; manifest86=40EN+40ES+6.
Production audit0; four new localized links navigated correctly, phone controls
reachable, no browser errors. Preview stopped and temporary tab/viewport cleaned.
Combined pending batch14 app sources plus package manifests; no SQL/env or deploy.
Reviews, review recovery and legitimate local mentions are later Tasks; Google
inspection/recrawl and ranking/call measurement follow owner deployment.
At 22:43 ET staging copied 24 files, then four closing docs, without deletions; hash/file-exclusion checks passed. The owner's 22:45 ET SEO deploy subsequently FAILED with Netlify “Exposed secrets detected”; the prior readiness assurance is withdrawn. Read-only investigation did not obtain the exact finding before the owner stopped repair and assigned another agent. No repair/staging rewrite/rotation was performed. Closing docs only were updated and were NOT re-synced. Full incident evidence and limits: SEO_LEAD_AUDIT.md final section; outstanding work: TASKS.md.

## 2026-09-10 (gold-position follow-up) — exact-page ranking and query-mix investigation

Read-only GSC drilldown after owner highlighted gold-page position: exact URL
60→68 impressions, 12.2→20.4 position, zero clicks in both equal ten-day windows.
Only three shared query rows: brand/antique stable; estate jewelry naples fl
10→22.1. Exact query + US + desktop confirms 9.3→22.1 on 6→7 impressions.
Twelve newly exposed queries add 14 low-ranked impressions; detailed rows cover
34→43 of headline 60→68, so they cannot fully decompose the headline decline.
For that estate query, homepage remains clicked and estate page also weakens;
no diamond page in all 15 page rows. No demonstrated diamond replacement/call cause.
Prioritize deploy/verify the existing gold seller copy and consistent query,
country/device and qualified-call measurement above cosmetic homepage work.
Full data, limitations and read-only verification: SEO_LEAD_AUDIT.md, final section.
Only memory updated; no app/account edits, build/test rerun, deployment or Git.
Subsequent pre-deploy review recommends three bounded, still-unimplemented edits:
home gold-card context link; estate ordinary-piece/showroom/process and claims
copy; inherited-guide link to estate buyer page. Existing titles/H1s are ready.
Plan: verify/gate future edits, deploy, inspect Google's crawled copy, then assess
consistent seller queries and qualified calls at two-/four-week review points.

## 2026-09-10 (authorized implementation) — seller acquisition and phone availability; local batch awaits deployment

After the audit and reassessment, the owner authorized implementation, including
removing the Diamond buyer emphasis and following Google's phone-number policy.
`SEO_LEAD_AUDIT.md` holds the exact account copy, verification and remaining limits.

### Website and dependencies

Gold hero changed from “Private Gold Estate Services” to “Sell Gold in Naples, FL”;
silver from “Premier Silver Estate Services & Evaluations” to “Sell Sterling Silver
in Naples.” Estate jewelry also leads with selling; EN/ES copy welcomes ordinary
single pieces and inherited collections. Gold's appointment-only closing claim
is removed; walk-ins use the real showroom hours. The central `phoneHoursLabel()`
appears by gold/silver/estate/Sell/city hero calls, footer, contact-form intro and
visit calls. Estate hero gains a direct call; Sell/city Spanish calls localized.
Diamond's former broad lab-grown/uncertified invitation becomes whole-jewelry
evaluation copy; loose stones should be discussed by phone first. The route
remains, and the historical lab-grown purchase policy is unchanged. Footer
diamond link removed; contextual links and appraisal/city wording adjusted.
The final home/sell/FAQ and gold/silver cross-link pass removes remaining generic
loose-diamond sales pitches while preserving direct gold/sterling/jewelry offers.
Sitemap content date is September 10; submit IndexNow only after deployment.
Next/eslint-config-next 16.2.12→16.3.4; Sharp 0.35.3→0.35.4;
baseline-browser-mapping 2.10.37→2.11.22. Production audit: 0 vulnerabilities.

### Accounts saved and verified by reopening

Yelp: 11 boosted terms, Sell Diamonds boost removed; seven irrelevant exclusions
retained; seller ad copy automatically mirrored into Business Information /
Specialties. Live CTA “Call daily, 9 AM–6 PM / Call for details” has the correct
number visibly confirmed in the reopened editor. Get more phone calls saved,
Free call reporting OFF; no forwarding numbers. Budget $15/day, radius 15 miles.
Diamond Buyers category removal submitted but returned after reload: unconfirmed.
GBP: Jewelry buyer primary retained; secondary Diamond buyer removal accepted.
Description accepted; new number-free Update published with native Call now.
Four service copies/names saved and reloaded but the services banner says Pending
review; do not call them publicly approved yet. Prior rejected post retained.
OpenAI: local seller context text, phone-hours ad description and /sell/naples
landing saved/reloaded; live destination HTTP 200. Still Serving, $25/day and
the same 14 Naples ZIPs; no conversion tracking added or lead lift demonstrated.

### Verification and remaining work

Final complete-batch checkpoint from next-app: npm test -- --maxWorkers=4,
npx tsc --noEmit, npm run lint, npm run build, npm audit --omit=dev — all exit 0.
1276 tests/130 files, 17.08s; manifest 86 = 40 EN + 40 ES + 6; all 13 app files.
Seller responsive checks pass; existing 320px EN/ES home H1/signup overlap deferred.
No new SQL/env, production deployment, staging/copy, calls or Git. Owner handles
the separate deployment workflow. Recheck GBP services and Yelp category request;
satellite source is absent from this project, so its appointment copy remains.

## 2026-09-10 (8:13 PM EDT follow-up) — OpenAI targeting narrowed to Naples; Yelp/GBP proposals prepared

Owner requested Naples-only OpenAI targeting, deeper diamond visibility work,
and phone-hours/Yelp options, then a stop for reassessment. Replaced United
States with 14 Naples ZIPs; save toast, reopened editor and Change History
verified. $25/day and Serving status retained; exact ZIP list in the follow-up
section of `SEO_LEAD_AUDIT.md`. No other account change or code edit.
Yelp editor accepted silver/sterling/flatware seller keyword drafts; previewed
seller-first ad text and custom Call daily, 9 AM–6 PM / Call for details CTA.
Drafts discarded, original live CTA/settings re-read. Get more phone calls
exists but can introduce forwarding numbers; left for reassessment. GBP has
no Phone hours field; researched Update/native call button and truthful hours.
Same GSC query data: previously visible gold queries 29→16 impressions,
silver/sterling/flatware 30→15, despite broader growth. Tiny/privacy-filtered
samples and often better surviving ranks prevent a suppression conclusion.
Diamond content/category additions were additive; broad lab-grown/uncertified
buying copy and gold appointment ambiguity may affect lead mix. No root cause
proved. Updated audit, status, tasks, decisions, README and lead-capture memory.
Verification: account UI save/reopen/history; Yelp draft/discard/re-read; GBP
hours read; official docs; retained GSC DOM-row analysis; rg/bounded source
reads and agent public GET checks. No calls/messages/posts, DB writes, Git,
build/lint/tests, deployment or staging/copy. Local citation check recorded
in the audit. Stop before further account/code changes.

## 2026-09-10 (seller-call audit) — read-only channel investigation; prior causal conclusion corrected

Owner requested a deep audit of the jewelry/gold/sterling call slowdown around
Aug 28–29, with no code changes. Durable report: `SEO_LEAD_AUDIT.md`.
Inspected GSC/GBP/Yelp/OpenAI Ads/Bing/Netlify, public pages, project history,
source and one aggregate-only read of inquiry dates/types. GSC equal windows
33→46 clicks (U.S. 33→45, mobile 21→39); GBP interactions 41→41. OpenAI started
Aug 30, national targeting, no conversions. No single cause established.
Owner clarified: opening date changed today, Google review loss followed the
slowdown, Yelp reviews were always present (filter-change timing unknown).
Withdrew the September 8 “root cause is local-pack eligibility” claim and the
interaction-as-call/spam-as-lead inferences; corrected lead-capture storefront
documentation. Source, configs, database, profiles, ads and deployments unchanged.
Verification: read-only browser report inspections; `rg`/`Get-Content` source
reads; inline Node GET redirect checks (3 expected 301s); Supabase GET selecting
only created_at/item_title/status (13 rows since Aug 1, aggregated). No test
submissions, emails, calls, indexing requests or settings saves. No build/lint/
unit tests: documentation-only work. Citation check: 26 valid, none blank. No Git/copy.

## 2026-09-10 (evening) — "Newest arrivals" sort + hero "New Arrivals →" link DEPLOYED and owner-verified; session closed

Owner: "pushed and deployed successfully, update docs, no live verification
needed." Taken as stated — no production probe was run (memory: *no
unrequested production checks*). Live now: the shop Sort option "Newest
arrivals" / "Novedades" (`?sort=newest`, `created_at` desc, `sort_order`
desc tie-break) and the homepage hero's underlined "New Arrivals →" /
"Novedades →" line under the Buy · Sell · Visit Us trio (0.85rem desktop /
0.78rem phone), opening that sorted view. Five files, no SQL, no env vars.
Gate at push: tsc 0 · lint 0 · 1276/1276 (130 files) · build exit 0 (86 routes = 40 EN + 40 ES + 6). Docs flipped; staging re-synced. **Nothing is in
flight.**

## 2026-09-10 (later still) — homepage hero gets a quiet "New Arrivals" link under the Buy · Sell · Visit Us trio (BUILT + dev-verified + STAGED, rides with the sort batch; no SQL, no env vars)

Owner: "add a button to the homepage hero that brings users to the shop page
sorted by newest arrivals … maybe under or next to the buy sell visit us trio,
or maybe just replace buy … but lets mock it up first." Mocked first
(artifact "Hero New Arrivals Button": today / A replace Buy / B four buttons /
C text link, desktop + phone, real hero tokens). **Owner chose C — "go with
placement and style c, and label it new arrivals."** A four-up row (my
recommendation) and replacing Buy were both declined.

**What changed (one file, `components/home/HomeHeroOverlay.tsx`):**
- `newArrivalsHref = \`${storeHref}?sort=newest\`` beside `storeHref`.
- A `<Link className="home-hero-newest">` rendered AFTER the
  `.home-hero-actions` div (a sibling, never a fourth child — the phone
  grid's "one down" rule keys on `.hero-cta:last-child`), text
  "New Arrivals →" / "Novedades →" (arrow `aria-hidden`), colour
  `var(--hero-btn-color)` so it cross-fades with the light/dark theme like
  the buttons, `pointer-events: auto` because the overlay is
  click-transparent. A Next `<Link>`, not `<a>`: this IS a route change and
  should arm the progress bar (the Visit Us anchor rule is the opposite case).
- CSS: 0.75rem / 600 / 0.06em tracking, underline with a 4px offset and a
  55% `color-mix` underline colour (solid on hover), the hero's
  `text-shadow` halo, `margin-top: -0.6rem` to pull it up against the
  buttons (the column gap is sized for form → buttons); phone: 0.7rem and
  `-0.25rem` because the gap there is 0.85rem.

**Dev verification (localhost:3007, DOM reads in the Browser pane):**
- SSR HTML (curl) carries the link on `/` (`href="/shop?sort=newest"`,
  "New Arrivals →") and `/es` (`href="/es/shop?sort=newest"`, "Novedades →").
- 935px: link 95×18, centred on the trio (0px offset), 14px below the
  buttons, 12px, rgb(122,88,0), underlined.
- 375×812: trio still 2 + 1 (Buy/Sell at y 672, Visit Us at 722, 144px
  each), link at y 770, 10px below Visit Us, centred, 11.2px, single line;
  link bottom sits 24px above the hero's bottom edge (the bottom-anchored
  block grew upward by one line, as designed).
- 320×660: same shape — 141px buttons, link 88px wide, single line, no
  right overflow, 20px above the hero's bottom.
- The pane screenshot at 375 was cropped mid-hero (the known hidden-pane
  capture artifact); the DOM numbers above are the evidence.

**Size bump, same session:** owner — "can we make new arrivals on the
homepage a tiny bit bigger?" → 0.75rem → **0.85rem** desktop (12 → 13.6px,
link 107×20, still 14px under the buttons, centred) and 0.7rem →
**0.78rem** phone (11.2 → 12.48px; at 320×660 the link is 99px wide, single
line, no overflow, 20px clearance to the hero's bottom edge). Re-gated:
tsc 0 · lint 0 · 1276/1276 (130 files) · build exit 0 (86 routes = 40 EN + 40 ES + 6).

**Gate:** tsc 0 · lint 0 · 1276/1276 (130 files) · build exit 0 (86 routes = 40 EN + 40 ES + 6).

## 2026-09-10 (later) — shop gallery gains a "Newest arrivals" sort (BUILT + dev-verified + STAGED, awaiting push; no SQL, no env vars)

Owner (from work, over Remote Control + TeamViewer): "add a sorting option
to the shop gallery page that allows users to sort items by recently listed
/ posted / arrivals (whatever standard terminology is on other ecommerce
sites)."

**Why it was missing:** new listings are appended to the END of inventory
order (`sort_order = max + 1`, `AdminShell.tsx`), so the default gallery
shows the oldest pieces first and a returning shopper has no way to see what
just came in. Nothing on the site ever surfaced `created_at`.

**What changed (four files):**
- `components/shop/ShopSortSelect.tsx` — second option `newest`, label
  **"Newest arrivals"** / **"Novedades"** (Amazon "Newest Arrivals", Etsy
  "Most Recent", Shopify "Date, new to old" — "Newest arrivals" is the
  shopper-facing phrase; "Novedades" is the standard Spanish e-commerce
  label). Placed directly under "Inventory order", ahead of price.
- `lib/shop-filter-state.ts` — `newest` added to `VALID_SORTS` (an unknown
  `?sort=` is still dropped).
- `app/[locale]/shop/(list)/shop-page-renderer.tsx` — `created_at` added to
  `SHOP_PRODUCT_COLUMNS`; the comparator sorts `Date.parse(created_at)`
  descending after the existing purchasable-first split, with the tie-break
  REVERSED to `sort_order` descending (the 2026-06-12 import gave 19 legacy
  rows the same second, and 2026-07-20 has 36 on one day — inside a tie, a
  higher `sort_order` is the later listing). Shared with `/shop-modern`
  through `renderShopPage`.
- `lib/__tests__/shop-filter-state.test.ts` — every offered sort survives
  normalisation; `oldest` / `created-desc` are dropped.

**Timestamp choice:** `created_at` (row creation), because no
published/listed timestamp exists on `products` (checked
`supabase/products.sql` and the tree). A listing drafted long before it is
made available would sort by its draft date; the catalog shows the 09-09/10
listings going live minutes after creation, so this was accepted rather than
adding a `listed_at` column + trigger. Revisit only if the owner starts
staging drafts days ahead. No "oldest first" option — not a standard control.

**Dev verification (localhost:3007, `/shop?sort=newest&perPage=96`):** the
`<option value="newest">Newest arrivals</option>` renders; the page lists
78 available pieces ("78 of 131 pieces"), and matching each card to the
public REST `products` order (`created_at.desc,sort_order.desc`, anon key)
the first 68 of 72 keyed cards are in exact order — inventory #137 (created
2026-09-10 15:47Z) first, then #136 → #133 (09-09), #132 (09-02). The four
"mismatches" and six "missing" are the checker's own slug keying (legacy
slugs without an inventory suffix), not the page. Screenshot in the Browser
pane: Sort = "Newest arrivals", the chair pendant (#137) leads the grid.

**Gate:** tsc 0 · lint 0 · 1276/1276 (130 files) · build exit 0 (86 routes = 40 EN + 40 ES + 6).

## 2026-09-10 — photo-upload hotfix DEPLOYED and owner-verified; session closed

Owner: "fix was successful, deployed successfully and tested, simply update
docs and end session, no live verification needed." Taken as stated — no
production probe was run (memory: *no unrequested production checks*).
Everything from 2026-09-09 is therefore live: the fill-the-form assistant
(50 s abort, success-only rate limit), server-side WebP uploads via
`/api/admin/product-images` (with the owned-buffer copy), and the shrunk AI
image payload. Docs flipped; staging re-synced. **Nothing is in flight.**
The block below is the pre-deploy record.

## 2026-09-09 (night) — HOTFIX: the deployed WebP upload route 502'd on every photo ("SharedArrayBuffer is not allowed") — owned-buffer copy before Storage upload (BUILT + STAGED, needs a re-push)

Owner, after deploying the two batches below: photos picked on the iPhone
showed "uploading" for a few moments, then nothing was added. (The greyed
check mark in the picker is iOS waiting for iCloud originals — unrelated;
the photos did reach the server.)

**Evidence:** the bucket had **0 new objects** after the attempt; a direct
POST to the production route from the owner's signed-in Chrome (two
canvas-made JPEGs, 614 KB and 558 KB) returned **502
`{"error":"Upload failed: ArrayBuffer: SharedArrayBuffer is not allowed."}`**
in 2.6 s and 9.2 s — sharp had encoded, the Storage upload threw. On
Netlify's Node runtime sharp's `toBuffer()` output is backed by a
**SharedArrayBuffer** (libvips worker threads); undici's `Blob`/`fetch`,
which supabase-js's `storage.upload` builds on, rejects SAB-backed views.
Local Node 24 hands back a plain buffer, which is why the dev test passed.
TypeScript confirms the shape: `Buffer<SharedArrayBuffer>` is not a
`BlobPart`.

**Fix:** `toOwnedBuffer()` in `product-image-encode.ts` — `Buffer.alloc` (never
the shared pool) + copy — applied to every encode result, and the result
type is now `Buffer<ArrayBuffer>`. Test: a `Buffer.from(new
SharedArrayBuffer(6))` comes back on a plain ArrayBuffer with the same bytes
and is accepted by `new Blob`; the encode test also asserts the output is
not SAB-backed. Nothing to clean up — no object was ever written.

**Gate:** tsc 0 · lint 0 · **1275/1275 (130 files)** · build exit 0
(86 routes = 40 EN + 40 ES + 6). ⚠️ The verification this needs is on
PRODUCTION only (the failure does not reproduce locally): after the re-push,
one phone photo → `[product-images] stored` in the Netlify log and a new
`.webp` object in the bucket.

## 2026-09-09 (later) — product photos are encoded to WebP on the SERVER (sharp); the assistant's image payload is shrunk (BUILT + dev-verified + STAGED, rides with the batch above; no SQL, no env vars)

Owner: "what can we do to get it to actually encode photos as webp? so far
safari fails and now chrome" → "build option 1 … do the batch conversion too
if it'll improve user experience."

**Why the browser could never do it:** WebKit — Safari and Chrome on iPhone
alike, Chrome being Safari underneath — has never implemented
`canvas.toBlob('image/webp')`. `image-encode.ts` asked for WebP, checked
honestly, and got JPEG: today's 42 phone uploads are 0.7–2 MB `.jpg` at
2048px. Options weighed: (1) server-side sharp — already a dependency running
on Netlify for the Etsy/Instagram pipelines, no CSP change; (2) a WebAssembly
encoder in the browser — needs `'wasm-unsafe-eval'` in both CSPs, ~150 KB
download, 1–3 s per photo on a phone, Turbopack/wasm rough edges; (3) just
lower the JPEG quality. Built (1).

**Built:**
- `src/lib/product-image-encode.ts` — `encodeProductImageToWebp()` (sharp:
  auto-orient, resize inside 2048, WebP q80; throws on non-image bytes) and
  `shrinkImageForAi()` (leave ≤1600px/≤600 KB alone, else WebP at 1600 —
  Anthropic downsamples past ~1568px anyway). Constants: max upload 5 MB
  (Netlify's synchronous body cap is 6 MB).
- `src/app/api/admin/product-images/route.ts` — POST raw image body → admin
  auth → 413 over 5 MB → encode → service-role upload to
  `products/<ts>-<rand>.webp` with `cacheControl: '31536000'` → `{ url, path,
  bytes, width, height, sourceFormat }`; logs `[product-images] stored`.
- `AdminShell.tsx` — `uploadImageBlob` posts the blob to the route instead of
  writing Storage from the browser; the intermediate is encoded at q0.92
  (WebP on desktop Chrome, JPEG on iPhone — it no longer matters); the "this
  browser could not save WebP" flash is gone. Crop uses the same path.
- `ai-product-provider.ts` — `prepareImages` runs `shrinkImageForAi` before
  base64 (a 2 MB JPEG → ~150 KB WebP), falling back to the original bytes if
  sharp cannot read them.
- Tests: `product-image-encode.test.ts` (JPEG 3000×2000 → WebP 2048×1365
  never upscaled, PNG stays 640×480, non-image rejected, upload cap under
  6 MB, AI shrink leaves small alone / shrinks large).

**Dev-verified in the owner's Chrome on `localhost:3007/admin`:** a
canvas-made 460 KB JPEG posted to the route → 200 in **1.9 s** round trip
(server 1.58 s), stored `products/1788999961574-ekovbu8343.webp` = 109 KB,
2048×1365, `image/webp`; Storage object metadata read back
`cacheControl: max-age=31536000`, `mimetype: image/webp`; test object deleted
afterwards (0 orphans left).

**Batch conversion of the existing 46 PNGs + 42 JPEGs: deliberately NOT
done.** Shoppers already receive WebP/AVIF for every `next/image` through the
Netlify Image CDN (`formats: ['image/avif','image/webp']`), so converting
stored originals changes nothing a buyer sees. It would only save Storage
space and the assistant payload — the latter now handled by
`shrinkImageForAi` — while rewriting every product's `images`/`image_urls`,
minting new URLs (cache keys, GC, marketplace/social references). Risk with
no UX gain; parked in `TASKS.md` as optional if Storage cost ever matters.

**Gate:** tsc 0 · lint 0 · **1274/1274 (130 files)** · build exit 0
(86 routes = 40 EN + 40 ES + 6).

## 2026-09-09 — Smart Listing Assistant: "AI generation failed" diagnosed (our own 30 s abort) and the assistant rebuilt to FILL THE FORM — no review layer, short notes, 50 s timeout (BUILT + dev-verified + STAGED, awaiting push; no SQL, no env vars)

Owner: listing new items today, "the first item I listed went up fine, but
then … most of the time it said AI generation failed", on iPhone Chrome and
desktop alike; shortening the description seemed to help, then stopped
helping; both API accounts funded.

**Diagnosis (production evidence, Netlify function log, EDT):** 1:19:25 PM
success at `elapsedMs: 30028`; 1:25:06 / 1:25:41 / 1:31:32 / 1:33:30 PM
failures at 31–32 s, every one `message: 'This operation was aborted'` —
Node's `AbortController` text, i.e. **our own `withTimeout(AI_TIMEOUT_MS ??
30000)` in `ai-product-provider.ts` cancelling the Anthropic call.** Netlify
had no `AI_TIMEOUT_MS` set. The function was still alive and logging at
32.4 s, so the "26 s Netlify ceiling" theory was wrong: current Netlify docs
put **synchronous functions at 60 s** (scheduled 30 s, background 15 min,
none configurable). Reproduced from the workstation with the owner's real
photos: 18.1 s photo-only (849 output tokens, 52 tok/s), 21.5 s with a
444-char transcript (993 tokens) — the transcript adds ~3 s, not the cause.
Production runs were slower (1097 tokens ≈ 39 tok/s ≈ 28–30 s) so they
landed on either side of 30 s at random. The output had grown with the
v15–v18 "confirmation" layer: every field + a confidence per field + a
~700-char assistant message + follow-up questions (16 on the one success)
+ warnings + uncertainties. Secondary: failed attempts counted against the
15/hour rate limit; today's phone uploads are 0.7–2 MB JPEGs (iOS Chrome
cannot encode WebP — the truthful `.jpg` fallback ran).

**Owner decision:** "get rid of the whole accept-edits buttons … and the
huge long explanations; it should simply fill out the form for me, maybe
give me a short note on anything it was not able to fill or not certain
on … I'll clear any field that's not correct and re-input"; explicit
statement overrides a filled field (yes); strip the auto-read checkbox and
the photo-only banner — "only what's necessary".

**Built:**
- `ai-product-schema.ts` — contract is now `{ fields, notes }`
  (`MAX_PRODUCT_AUTOFILL_NOTES = 5`). Deleted: `reviewProductAutofillDraft`,
  `SENSITIVE_REVIEW_FIELDS`, the confidence/review/proposed-change types,
  `addRequiredFollowUpQuestions`, `cleanAssistantMessage`, `cleanConfidence`.
  Added `buildMissingPricingNote()` (the one deterministic note: purity/weight
  on spot mode, a price on manual) and `cleanNotes` (Markdown stripped); legacy
  `warnings`/`uncertainties` from older or custom saved prompts and any seller
  claim stripped from buyer copy fold into `notes`.
- `ai-product-provider.ts` — `PROMPT_VERSION` `product-listing-fill-v19`;
  tool schema `fields` + `notes`; `ITERATIVE_LISTING_CONTRACT` rewritten as
  the three FILL-THE-FORM rules (filled field = correct, fill every empty
  field, an explicit statement wins over a filled field) + the notes shape
  (≤4 lines, never a summary of what was filled); `priorInputs: string[]`
  replaces the role-tagged conversation (only the admin's words travel);
  `DEFAULT_TIMEOUT_MS` 30 000 → **50 000** (exported) and the abort now throws
  `aiTimeoutMessage()` ("took longer than 50 seconds…") instead of the raw
  abort text.
- `api/admin/ai-product-fill/route.ts` — no review call; `priorInputs`
  sanitizer (8 × 1800 chars, 8000 total); rate limit **counts successes
  only** (`recordUsage` after coerce), defaults 15/60 → **30/hr · 100/day**;
  log carries `priorInputCount` + `noteCount`.
- `AdminShell.tsx` — deleted `AiDraftReview` (Accept proposed / Keep
  existing / Accept all / Keep all, confidence + reason chips),
  `AiConversationThread`, the hidden legacy duplicate panel, the auto-read
  checkbox + `localStorage` preference, read-aloud (`readAiMessage`,
  `startDeviceVoice`, `stopAiSpeech`, audio refs), the photo-only banner, the
  accept/keep handlers. Added `AiNotes` (the ≤5 lines + **Undo AI Fill**).
  `generateAiDraft` snapshots, applies EVERY field via
  `applyAiDraftToForm(fields, PRODUCT_AUTOFILL_FIELD_KEYS)`, stores the notes,
  appends the admin's input to `aiPriorInputs`. Panel = blurb, mic, textarea,
  **Generate Listing** → **Update Listing** after the first run, notice
  ("Filled: …"), notes + Undo. Update no longer requires typed input (a
  cleared field alone is a valid correction). `/api/admin/ai-speech` is now
  uncalled (left in place).
- Tests: `ai-product-schema.test.ts` rewritten — guardrails, the three rules
  (and the absence of confidence/follow-up/assistant_message), the fill turn
  with `priorInputs`, the timeout window (40–55 s) + message, notes order /
  legacy folding / cap, the missing-pricing note, width/length coercion.

**Dev-verified in the owner's Chrome on `localhost:3007/admin`, product
#135 (13 photos), NOT saved (DB `updated_at` unchanged afterwards):**
run 1 (no note, fully filled listing) → **11.8 s, 453 output tokens**, 0
notes, every field returned unchanged (rule 1), button flips to Update
Listing + Undo AI Fill; run 2 (weight cleared, note "the weight is 3.46
grams and it is 18K not 14K") → **12.9 s, 493 tokens** (prompt cache hit
5224), weight re-filled 3.46 (rule 2), purity 14 → 18 and the title /
description / public notes re-worded to 18K (rule 3), everything else
preserved; Undo restored purity 14 and the cleared weight and flipped the
button back. The one note the model wrote was a "what I changed" summary —
the contract now forbids that explicitly (added after the run).

**Gate:** tsc 0 · lint 0 · **1270/1270 (129 files)** · build exit 0
(prerender manifest 86 routes = 40 EN + 40 ES + 6). Docs: this entry,
`DECISIONS.md` (new *"The assistant fills the form"* entry; the 26 s rule
corrected), `ARCHITECTURE.md`, `features/shop-listings.md`,
`CURRENT_STATUS.md`, `TASKS.md`. After the push: list one real item on the
phone; expect ~12–18 s and no "aborted"; the Netlify log line should read
`noteCount` / `priorInputCount`.

## 2026-09-08 (late night) — storefront photo + centred Visit Us DEPLOYED and production-verified; session closed

Owner: "pushed and deployed, verify it live and then update docs and end
session." Verified over HTTP minutes later: `/`, `/es`, `/card`,
`/contact`, `/sell/naples`, `/es/sell/naples` → **200**, each carrying the
`showroom-storefront.webp` references and the alt text (EN/ES);
`/sell/fort-myers` → 200 with **0** references (no showroom, no photo);
`/` and `/es` have exactly one `#visit-us` and two square tiles
(`aspect-ratio:1 / 1` — the photo and the map); the asset itself → 200
`image/webp` 359,840 B and the Next/Netlify optimized rendition (w=640)
→ 200 `image/webp`; smoke `/shop`, `/reviews`, `/sitemap.xml` → 200,
`/review` → 302. Docs flipped; staging re-synced. **Nothing is in flight.
Owner-only items and the Search Console / Bing look-back dates are
consolidated at the top of `TASKS.md`.** The block below is the pre-deploy
record.

## 2026-09-08 (late night) — storefront photo on four "come see us" surfaces + homepage Visit Us re-laid out as a centred column with photo/map pair (pre-deploy record)

Owner: "add this storefront pic somewhere in the 'come see us today' areas
… to help guide customers to the right unit"; then, from three mockups:
placements A (homepage Visit Us) + B (contact panel) + C (/sell/naples
showroom band) + D (/card thumbnail), **no caption anywhere**, and for the
homepage "the hours block centered, and the photo and the map side by side
under them" — final pick **V2**: the map stays exactly square, the photo is
cropped square beside it.

- **Asset:** the owner's WhatsApp JPEG (1600×1200, 426KB) →
  `public/assets/images/pages/showroom-storefront.webp` via sharp
  (`rotate()` + `fit: inside 1600` + q74 → **1600×1200, 351KB**; the first
  q82 pass came out LARGER than the JPEG, 462KB, so it was redone leaner).
  Encode verified: RIFF/WEBP header, `sharp().metadata().format === 'webp'`.
  The one-off conversion script lived under `scripts/` for two runs and was
  deleted.
- **`components/StorefrontPhoto.tsx` (NEW)** — one component so file, alt
  text and framing stay identical everywhere: `aspect` `4:3` (natural) /
  `16:9` / `1:1` (crops keep the lower half — the door and the curb number —
  and trim the sky), required `sizes`, `priority` off by default, no
  caption. Alt text carries the cues (orange two-story building, white
  balcony, Suite 104 = centre glass door, 104 painted on the curb) without
  the neighbouring business's name, which was retired from these surfaces
  on 08-23; the door sign in the photo shows it anyway.
- **Homepage Visit Us block re-laid out (V2):** the two-column grid
  (details left, orientation + map right, since 08-23) is now ONE centred
  column — eyebrow with a rule on both sides, heading, address, the
  seven-day table held to `max-w-md` so times stay near days, the
  appointment + phone-hours lines, the feature chips, both buttons, the
  email — then the orientation sentence, then **photo and map as two equal
  squares** (`grid md:grid-cols-2 max-w-4xl`; `ShowroomMap maxWidth="100%"`).
  Measured at 1100px: both tiles 440×440, same top, photo left of map;
  heading and hours table centred on the container; at 375px the pair
  stacks photo-first at 343×343 with no horizontal scroll. ⚠️ This reverses
  the 08-23 two-column decision deliberately — recorded in `DECISIONS.md`.
  `ShowroomMap` itself is untouched (a 4:3 option was added for V1 and
  removed when the owner chose V2; the square is still the rule).
- **Contact `VisitUsPanel`:** photo (4:3, `max-w-[34rem]`) above the map in
  the right column. **`/sell/naples` showroom band:** photo (4:3) above the
  "What to bring" card (the card is now wrapped so both share the right
  cell; other cities have no band and no photo — verified on
  `/sell/fort-myers`). **`/card`:** a 16:9 lazy thumbnail between the
  address and Get Directions (measured 327×184, `loading="lazy"`).
- Guard: `lib/__tests__/storefront-photo.test.ts` (asset is real WebP under
  600KB; each of the four surfaces renders `<StorefrontPhoto>` with the
  agreed aspect and a `sizes`; the map stays square; the component has no
  caption element).

Gate: `npx tsc --noEmit` 0 · `npm run lint` 0 · `npx vitest run`
**1271/1271 (129 files)** · `npm run build` exit 0 (481 static pages, 0
warnings). Dev server: `/`, `/card`, `/contact`, `/sell/naples`,
`/es/sell/naples` render the image with the alt text; `/sell/fort-myers`
does not; `/` has exactly one `#visit-us`. ⚠️ The dev log showed two
transient errors mid-edit (`aspect is not defined` while the map option
was half-applied; a JSX parse error while the city card was half-wrapped)
— both gone in the final source. ⚠️ Pane screenshots failed ("image
omitted", frame collapsing to 800×115) — the hidden-pane trap again — so
the layout was verified from DOM measurements via JS instead.

## 2026-09-09 (02:49Z) — pg_cron price pushes CONFIRMED on the minute; overlap window closed (read-only check)

Owner: "check to see if the price pushes ran properly … don't change any
code, just confirm it ran." Service-key read of the sync logs: 09-08
`scheduled_price_push` Etsy **11:15:04Z** (ok, 1 pushed, 72 unchanged),
eBay **11:45:04Z** (ok, 0 pushed, 70 unchanged) — pg_cron, four seconds
after the minute; GitHub's overlap copies at 15:03:40Z / 15:17:52Z (ok, 0
pushed). `reconcile_status`: 54 of 54 `:00`/`:30` boundaries from 09-08
00:00Z to 09-09 02:30Z on both channels, all ok, plus 8 off-minute GitHub
stragglers. With the two daily pushes and the Monday refresh's shared
secret already proven, all eight `nej-*` jobs have been observed on
schedule; the cleanup batch is next (`TASKS.md`). Nothing changed.


Owner: "pushed and deployed, verify it live." One deploy carried three
staged batches (FAQ + phone parity on gold/silver; the five description
trims; the Option C phone-hours line + hero call buttons). Verified over
HTTP minutes later:

- **FAQ schema:** `/gold-services` + `/silver-services` (EN + ES) → 200
  with 1 FAQPage / 6 Question each; the diamond, watch (5) and appraisal
  (6) pages unchanged.
- **Descriptions, all five landers × EN + ES:** every one ends with the
  phone and runs 141–157 characters (gold 151/155, silver 149/154, diamond
  149/156, watch 152/141, appraisal 157/154).
- **Phone hours:** `/card` and `/es/card` render the line ("Calls answered
  9am–6pm, every day" / "Llamadas 9 a.m. – 6 p.m., todos los días"); `/`
  renders the Visit Us line once, has exactly one `#visit-us`, and its
  JewelryStore schema carries `contactPoint` with opens 09:00 / closes
  18:00; `/spot-prices` renders the call sentence and the hours span.
- **Heroes:** `/gold-services` shows FREE EVALUATION + CALL (239) 404-8505,
  0 "GET AN ESTIMATE"; `/silver-services` shows the call button, the
  "Today's silver spot price →" text link, 0 "Current Silver Rates".
- Smoke: `/`, `/shop`, `/sell`, `/reviews`, `/card` → 200; `/review` → 302.

Docs flipped to deployed; staging re-synced. **Owner-only left (Option
C's other half + the plan's GBP items):** paste "Calls and appointments
answered 9 AM to 6 PM, seven days a week." into the GBP description; ask
gold/silver sellers for reviews that name the metal; buying photos; ask
callers for 30 days where they found us. The block below is the pre-deploy
record.

## 2026-09-08 (night, latest) — phone-hours line (card, Visit Us, spot-prices, schema) + call buttons in the gold/silver heroes (pre-deploy record)

Owner: "change 9am-8pm to 9am-6pm and build them all as you recommend."
Everything in the mockup, with the phone hours 9 AM–6 PM, seven days:

- **One constant, one formatter** — `PHONE_HOURS = { opens: '09:00',
  closes: '18:00' }` in `lib/business-location.ts` with `phoneHours()` (three
  parts so a surface can bold the time), `phoneHoursLabel()` (compact "Calls
  answered 9am–6pm, every day" for the card; long "9 AM – 6 PM" for the
  table surfaces; Spanish "Llamadas 9 a.m. – 6 p.m., todos los días") and
  `phoneContactPointSchema()` (a `ContactPoint` with seven-day
  `hoursAvailable`). Not an admin field (owner's call): edit the constant
  and every surface follows.
- **`/card`:** a third hours line under the segments — phone glyph +
  "Calls answered **9am–6pm**, every day" — same muted size as the hours
  line. **Homepage Visit Us:** the same line (long form) under "or by
  appointment"; deliberately NOT a row in the seven-day table (each row is
  a day). **`/spot-prices`:** one sentence under the three buttons — "Have
  gold or silver to sell? Call (239) 404-8505 and we'll walk you from
  today's spot to a real number for your pieces." + the phone hours in
  muted small type (keeps the page's not-an-offer rule; no margin stated).
  **Site schema:** `contactPoint` on the JewelryStore (distinct from the
  showroom's `openingHoursSpecification`, which must keep matching GBP).
- **`/gold-services` hero:** the second button was a duplicate link to the
  same form ("Free Evaluation" beside "Get an Estimate"); it is now
  CALL (239) 404-8505 in the page's own white-outline style, with the gold
  button relabelled FREE EVALUATION. **`/silver-services` hero:** "Current
  Silver Rates" (→ /bullion) became the call button; the rates survive as a
  text link "Today's silver spot price →" to `/spot-prices` under the
  buttons. Footer left alone (recommended: keep it short).
- Guard: `lib/__tests__/phone-hours.test.ts` (4 tests: the three label
  forms + the constant; the ContactPoint mirrors it; every surface uses the
  helper; each hero has exactly two `tel:` links and the old buttons are
  gone).

Gate: `npx tsc --noEmit` 0 · `npm run lint` 0 · `npx vitest run`
**1265/1265 (128 files)** · `npm run build` exit 0 (481 static pages).
Dev server: `/card` + `/es/card` render the line (EN/ES), `/` renders the
Visit Us line and the schema carries `contactPoint` with opens 09:00 /
closes 18:00, `/spot-prices` + ES render the sentence with the linked
number and the hours span, gold hero shows FREE EVALUATION + CALL, silver
hero SCHEDULE EVALUATION + CALL + the rates text link; pane screenshots
of all five taken. ℹ️ The dev DOM briefly held TWO `#visit-us` sections
(one hidden) after a client navigation — the SSR HTML and the production
build have exactly one; a dev-only artifact, not a source duplicate.

## 2026-09-08 (night, later) — diamond / watch / appraisal descriptions trimmed to the phone-last rule (STAGED); phone-hours + call-CTA mockup sent

Owner: "lets do option C, mock up the website line, also do the call
button change mockup … work through everything we can directly do right
now." Hours decision = **Option C**: GBP main hours stay the showroom's
(11–3 / Sat 11–4 — Google's hours must be customer-facing hours, and a
walk-in at 6 pm would find the door locked); phone availability (owner
answers 9 AM–8 PM, seven days) goes into the GBP description as a sentence
(owner pastes; no phone number in that text) and onto the website as a
line beside the showroom hours.

**Mockup sent (awaiting four answers):** A `/card` hours block gains
"Calls answered 9am–8pm, every day" under the hours line (EN + ES shown);
B homepage Visit Us gets the same line under "or by appointment" (the
seven-day table untouched — a "Phone" row would break "each row is a
day"); C `/gold-services` hero: the duplicate second button (both went to
the form) becomes CALL (239) 404-8505 in the page's own white-outline
style; D `/silver-services` hero: "Current Silver Rates" → the phone, rates
kept as a small text link to `/spot-prices`; E `/spot-prices`: one sentence
under the three buttons ("Have gold or silver to sell? Call … we'll walk
you from today's spot to a real number" + the phone hours), keeping the
page's not-an-offer rules. Questions: wording / "every day"; footer too?;
C + D OK?; phone hours as a constant beside the phone number vs an admin
field.

**Built + staged meanwhile (no design change):** the three older buy-side
descriptions trimmed to the rule recorded earlier tonight — `/diamond-
buyers` 200 → 149 EN / 156 ES, `/watch-buyers` had NO phone → 152 / 141,
`/jewelry-appraisal` ES 172 → 154 (EN 157 unchanged). "Eternity bands"
kept in the diamond EN (a real query in GSC); "certified or not" dropped
instead. `service-landers-faq.test.ts` gained a per-lander check: both
literals end with the phone and are ≤ 160 (5 landers × EN + ES). Gate:
`tsc` 0 · lint 0 · **1261/1261 (127 files)** · build exit 0 (481 static
pages) · dev-server lengths verified by curl.

## 2026-09-08 (night) — gold + silver landers gain FAQ schema + phone-in-description (STAGED, awaiting push); GBP plan items verified read-only

Owner: "build the FAQ schema and phone parity on gold and silver, and work
through all plan items one by one."

**Built (item 3 of the plan):** new `components/FaqSection.tsx` — one
`faqs` list renders BOTH the visible `<details>` accordion and the FAQPage
JSON-LD (Google's rule: markup must describe visible questions), same
markup the diamond page carries inline. `/gold-services` and
`/silver-services` each get six Q&As (EN + ES) placed before their closing
CTA, with the sibling-page cross-links line. Every answer restates copy
already on the page or in the gold-worth guide; the owner's facts are kept
verbatim in spirit: dental gold is SENT OUT for karat testing and the
offer follows the result; plated / gold-filled is never bought as gold;
flatware is priced both ways and paid at the higher, with only the named
small top tier (Tiffany Chrysanthemum, Georg Jensen). Meta descriptions
now end with "Call (239) 404-8505" / "Llame al (239) 404-8505" and were
REWRITTEN to 149–155 characters — the first draft ran 176–192 and Google
truncates around 155–160 on phones, which would have cut off exactly the
phone number the change exists for. Guard:
`lib/__tests__/service-landers-faq.test.ts` (4 tests: one list → two
outputs; phone ×2 per page; six questions each; the owner's facts).

Gate: `npx tsc --noEmit` 0 · `npm run lint` 0 · `npx vitest run`
**1256/1256 (128 files)** · `npm run build` exit 0 (481 static pages) ·
dev server: all four pages 200 with 1 FAQPage / 6 Question / 6 `<details>`
each, phone in every description (lengths 151 / 155 / 149 / 154), pane
screenshots of both accordions (silver shown with the flatware answer
open). ⚠️ The visible FAQ block is a layout addition; it reuses the
diamond page's owner-approved pattern verbatim and the screenshots were
shown for a yes before the push — schema without visible questions is not
an option under Google's guidelines, so this is all-or-nothing.

**Verified read-only in the owner's Chrome (plan items 1 + 4):** Business
Profile Manager → categories: **Jewelry buyer (primary), Coin dealer, Gold
dealer, Diamond buyer, Jewelry store, Estate liquidator, Jewelry
appraiser** — "Gold dealer" and "Coin dealer" are present, nothing to add.
Hours listed: Mon–Fri 11:00 AM–3:00 PM, Sat 11:00 AM–4:00 PM, Sun closed
(item 2 is the owner's decision). Description already names gold, sterling
silver, diamonds, watches, coins, bullion. Website = homepage;
"Menu or services link" = `/sell/naples`. Services: Jewelry buyer → Estate
jewelry buying, Gold jewelry buying, Diamond & engagement ring buying,
Luxury watch buying, Sterling silver buying, Full estate purchases, Free
jewelry evaluations, Home visits by appointment; Coin dealer → Gold &
silver coin buying, Bullion buying; Gold dealer → Scrap gold buying,
Dental gold buying, Gold coin & bullion buying; Jewelry store → Estate
jewelry sales, Gold chains & bracelets, Luxury watches, Trade-in program;
Estate liquidator → Whole-estate jewelry & silver purchases, Executor &
estate settlement support; Jewelry appraiser → Free verbal appraisals,
On-site XRF & acid testing; **Diamond buyer → no services**. Service
DESCRIPTIONS were not opened (each needs a click inside the overlay, which
froze the renderer twice today) — the names carry the gold/silver words
already. ⚠️ Method note: the edit-profile overlay is a same-origin iframe;
read it via JS, never screenshot it or loop clicks (two frozen tabs).

## 2026-09-08 (night) — RESEARCH ADDENDUM: the diamond-calls plan re-checked before building — root cause is the local pack, plan reordered

Owner: "do some deep thinking and extra research to refine and double
check the plan … before we build anything", then: "just in the past few
weeks I've noticed more diamond activity, so it must've been something we
did relatively recently." Read-only; nothing built. Refined plan lives in
`TASKS.md` (top).

**What changed recently:** the GBP rebuild on 08-30 (7 categories incl.
"Diamond buyer", 18 services, booking link; the one post was later
rejected) and, the same day, `/diamond-buyers` + footer "Sell Diamonds".
GBP interactions: Jul 3 → Aug 71.

**Live SERP checks (owner's Chrome, Golden Gate/Naples, personalised —
caveat):** "sell diamond ring naples fl", "jewelry buyer naples fl", "sell
jewelry naples fl", "silver buyers naples fl" → we are IN the 3-pack (#3–4;
the packs are Covenant Jewelry Buyers 5.0/183, Naples Jewelry Buyers
5.0/39, Gold Silver Naples 4.4/80 "Gold dealer", us 5.0/18 — all "Jewelry
buyer" except one). "sell gold naples fl" → pack = Park Shore Coin, The
Gold Center ("Gold dealer", 4.6/63), Covenant; we are absent from the pack
AND the organic top 8 (thegoldcenter, naplesjewelersinc, Reddit,
parkshorecoin, Yelp, leifscoins, goldsilvernaples). "sell sterling silver
naples fl" → NO pack at all; organic #1 naplesjewelrybuyers.com, **#2 us
(the homepage title)**. "gold buyers naples fl" → no pack rendered;
organic all gold/coin dealers. Every pack listing showed us "Closed ·
Opens 11 AM" next to competitors opening 9–10 AM.

**Older Search Console history (`.co` property, 16 months):** 28 clicks /
562 impressions total; gold 0/12, silver 0/5, diamond 0/26 — the same
picture before the domain switch; organic non-brand volume has always
been tiny.

**Web leads (Supabase `inquiries`, last 90 days, read-only):** 16 rows =
3 real free-evaluation requests (all gold: "18k gold chain & earrings
15.7 g", "gold", one blank), 11 product-interest clicks on 08-22 (all gold
items), 2 tests. **Zero diamond web leads.** Social (`instagram_posts` /
`facebook_posts`, 5 each, all 08-01→08-03): 4 gold, 1 gold+diamond — the
social feed is gold, not diamond.

**Reviews:** of the 22 verbatim reviews, 3 mention gold, 4 silver, 0
diamond, 7 "estate". Packs quote review text matching the query, which
is how Covenant surfaces "Brought in a few gold rings…" on gold queries.

**GBP category facts (web research):** primary category is the #1 local
pack factor; proximity #2; keywords in the business name #3; "open at
time of search" #5 (Whitespark 2026 via storerocket.io /
w3marketinghub.com). Category list (daltonluka.com): "Jewelry buyer",
"Diamond buyer", "Diamond dealer", "Coin dealer", "Pawn shop", "Jewelry
appraiser", "Estate liquidator" exist; **no category contains "silver",
"bullion" or "precious metal"**; "Gold dealer" is real (displayed on The
Gold Center and Gold Silver Naples in the packs).

**Conclusion (high confidence):** the diamond calls are the Business
Profile appearing in "Jewelry buyer"-category packs since 08-30 — diamond
and generic jewelry sellers search those terms and tap Call; gold sellers
search "sell gold", whose pack is owned by "Gold dealer"-primary coin and
gold shops; silver rarely gets a pack and is decided organically, where we
already sit #2 with the homepage on thin volume. The website is not the
cause (its own leads are gold) and web CTA changes are the weakest lever
— reordered below GBP work in the plan. Do NOT switch the primary category
to "Gold dealer" (would forfeit the packs we now hold for a contested
one); do NOT put "gold" in the GBP name (policy). Cheap owner levers:
verify "Gold dealer" + "Coin dealer" secondaries, list real extended /
by-appointment hours if genuinely answered, ask gold/silver sellers for
reviews that say what they sold, keyword-rich service descriptions +
buying photos. Website parity (FAQ schema + phone in description on the
gold/silver landers) stays as a small no-mockup item.

## 2026-09-08 (night) — INVESTIGATION: why the calls are about diamonds (GSC + GBP + site) — findings only, nothing built

Owner: "we seem to be getting a lot of calls about diamonds rather than
silver or gold … are we doing something when it comes to diamonds that we
aren't on gold/silver/jewelry searches?" Read-only.

**Search Console (`.com` URL-prefix property, 3-month view; data runs
2026-08-01 → 09-06):** 95 clicks / 2.86K impressions total. 77 of the 95
clicks land on the homepage; 28 are the brand query "naples estate
jewelry" (pos 2.0). Query filters: **contains "diamond" = 0 clicks / 81
impressions**, avg position ~50 (best: "sell diamond eternity bands
naples" 12 imp @ 43.6, "sell diamonds naples" 16 imp @ 58.6); **contains
"gold" = 0 clicks / 123 impressions** ("gold buyers near me" 6 imp @ 7.7,
"sell gold near me" 6 @ 8.0, "18k gold ring mens naples" 10 @ 13.9);
**contains "silver" = 1 click / 103 impressions** ("gorham silver naples"
13 @ 8.2, "silver sterling flatware naples" 18 @ 15.9). Pages:
`/diamond-buyers` **18 impressions, 0 clicks** (not in the top 30 pages);
`/gold-services` 159 imp / 0 clicks @ 24.1; `/silver-services` 171 imp / 1
click @ 9.1 (the closest lander to page 1). **Conclusion: organic web
search is not producing the diamond calls — it produces almost no
non-brand calls of any kind.**

**Google Business Profile (Performance overlay, Apr–Sep 2026):** 641
profile views (529 last month), 84% from Google Search (64% mobile), 16%
Maps; **74 interactions, 71 of them in August** (Jul 3, Sep not yet
reported). The searches breakdown exposes only "estate jewelry naples fl"
(< 15) — GBP hides low-volume terms, so it cannot split diamond vs gold.
Primary category "Jewelry buyer"; "Diamond buyer" is one of the 7
categories added 08-30, with the service "Diamond & engagement ring
buying". **The phone calls come from the profile, not the site** (71 GBP
interactions in one month vs 95 site clicks in three).

**Site-side asymmetries found (what diamonds get that gold/silver do
not):** (1) `/diamond-buyers`, `/watch-buyers` and `/jewelry-appraisal`
carry FAQPage schema and "Call (239) 404-8505" in the meta description;
`/gold-services` and `/silver-services` have **no FAQ schema** and no
phone in the description. (2) The diamond page's CTAs are call-first (2
`tel:` links, "paid on the spot"); the gold and silver heroes send BOTH
buttons to `/free-evaluation` (silver's second to `/bullion`) — a gold or
silver visitor is steered to a form, a diamond visitor to the phone. (3)
**The site pre-answers gold and silver pricing** — `/spot-prices`, the
karat table, the gold-worth guide, the flatware guide — so those sellers
can decide without calling; a diamond has no published number, so the
only way to learn one is to call. (4) Local competition on the brand SERP
is gold-centric (sponsored "Gems of Note — The Gold Center", "Covenant
Jewelry Buyers" in Places; "the gold center naples fl" appears in our
impressions), so gold sellers have obvious alternatives while diamond
sellers have fewer — a "Jewelry buyer / Diamond buyer" profile collects
them. (5) Inventory is not the cause: 74 live shop listings = 39 silver,
33 gold, 13 diamond.

**Not built; proposals parked in `TASKS.md`:** FAQ schema + phone-in-
description parity for `/gold-services` and `/silver-services`; a call CTA
in the gold/silver heroes and on `/spot-prices` ("call for today's offer");
ask callers where they found us for a month; watch the silver lander (pos
9.1) as the nearest page-1 win.

## 2026-09-08 (night) — GSC indexing for `/reviews` + IndexNow SETTLED

Owner: "do the google search console tasks and the indexnow run, chrome is
open." `npm run indexnow` (from `next-app/`) → **200 OK for 212 URLs**
(the sitemap now includes `/reviews` + `/es/reviews`). GSC URL Inspection
on the `.com` URL-prefix property, driven with the method in memory
`gsc-url-inspection-method` (JS value-setter + dispatched Enter, then a
coordinate click on REQUEST INDEXING at (1112, 260) in the 1568-wide
window): `https://naplesestatejewelry.com/reviews` → "URL is not on
Google · Discovered – currently not indexed" (discovered via the sitemap
and the `/es/reviews` referring page) → REQUEST INDEXING → **"Indexing
requested"**; `https://naplesestatejewelry.com/es/reviews` → **"URL is on
Google · Page is indexed"** already, so no request was made (no quota
spent — the Spanish page went in first, as the Spanish pages usually do).
Nothing is owed. The Chrome tab was closed.

## 2026-09-08 (late) — locale-switch fade fix + `/reviews` count removal DEPLOYED and production-verified

Owner: "pushed and deployed, verify it live, if all is good, update docs
and end session." Verified: `/reviews`, `/es/reviews`, `/card`, `/es/card`,
`/about` → **200**; `/review` → 302 unchanged; `/reviews` intro "Google
reviews, quoted word for word", meta description count-free, **0** "22" in
either language's HTML, 22 cards; `/card` still carries "Read Our Reviews"
×2, "View Full Website &amp; Shop", `href="/reviews"`; the deployed reveal
chunk (`0w3ta-goeh_et.js`) contains the locale-exemption code. Behaviour
proof in the owner's Chrome on production (MutationObserver counting
`data-customer-reveal` stamps, `window` marker alive throughout): `/card` →
`/es/card` → `/card` → `/es/card` each **0 `pending` / 0 `visible` / 2
`done`**; the real page change `/es/card` → `/es/reviews` still 26
`pending` → `visible` → `done`. Docs flipped; staging re-synced. **Still
owed: the two GSC indexing requests for `/reviews` + `/es/reviews` and
IndexNow.** The block below is the pre-deploy record.

## 2026-09-08 (late) — language switch no longer plays the entrance fade + `/reviews` loses its count (pre-deploy record)

Owner, minutes after the deploy: "check the /card page, we previously fixed
a flash that occurred when user switches from en to es, it seems the flash
is back" → "even in the preview, I see the page change to Spanish, and then
I see a flash reload" → "the reload I'm seeing might be a result of the
fade in effect the page seems to have." The last reading was right.

**Diagnosis (what it was NOT):** a `window` marker survived every switch in
the pane, in the owner's Chrome and on production (13–18 ms soft
navigations, no `pagehide`); RSC build ids identical across every cached
variant; `/card` has no loading boundary; the cookie notice never shows;
nothing in the code reloads or refreshes after a navigation. **What it
was:** `components/layout/CustomerReveal.tsx` keys its effect on
`usePathname()`, and a locale switch changes the `[locale]` segment, so
React remounts the page DOM (measured: `main nav` and `main > div` are new
nodes). The sweep stamped them `pending` (opacity 0, blur, 18px down) and
faded them in over 620 ms with a stagger — a new page's arrival, played on
a page the visitor was already reading. The 09-04 fix (Next `<Link>`) had
removed the real document reload; this fade was underneath it.

**Fix (`CustomerReveal.tsx`, sitewide — the header's language link on
every page benefits too):** a pathname change that differs only by locale
gets no reveal; the remounted nodes are stamped `done` and never hidden.
Real page changes and first loads are unchanged. Three attempts were
needed, each defeated by a timing trap now written into the file: (1) the
OUTGOING page's MutationObserver fires on the route commit and its frame
runs before React reaches the old effect's cleanup, so the decision is made
inside that sweep from `window.location.pathname`; (2) `CustomerReveal`
itself remounts with the `[locale]` layout, so the "last pathname" lives at
module scope, not in a ref; (3) StrictMode runs the effect twice in dev and
the second run sees its own pathname, so the decision is stored per
pathname and reused. Pure helpers `normalizeRevealPathname` /
`isLocaleOnlyChange` exported + `lib/__tests__/customer-reveal-locale-switch.test.ts`
(NEW, 3 tests).

**`/reviews` count removed** (owner: "just say Google reviews, quoted word
for word"): the intro and the meta description no longer carry
`TESTIMONIALS.length` in either language. `DECISIONS.md` → *"The /reviews
page"* updated.

Gate: `npx tsc --noEmit` 0 · `npm run lint` 0 · `npx vitest run`
**1252/1252 (126 files)** · `npm run build` exit 0 (481 static pages).
Dev proof (MutationObserver counting `data-customer-reveal` stamps, marker
alive throughout): `/card` → `/es/card` → `/card` → `/es/card` each **0
`pending` / 0 `visible` / 2 `done`**; `/es/reviews` → `/reviews` (the
header's language link) 0 / 0 / 26; a real page change `/es/card` →
`/es/reviews` still 26 `pending` → 52 `visible` → 26 `done` (the fade kept);
first load of `/card` still reveals (nav + column `done`). `/reviews` and
`/es/reviews` 200 with the count-free intro and meta, 0 "22" in the HTML.
⚠️ The pane's console kept replaying a transient "count is not defined"
from a mid-edit compile long after curl showed clean pages — the buffer
lies (memory `dev-server-gotchas`).

After the push: on the phone, `/card` → Español → English: the text swaps
with no fade; `/reviews` intro reads "Google reviews, quoted word for
word…" with no number; then the two GSC requests + IndexNow still owed from
the evening batch.

## 2026-09-08 (evening) — `/card` reviews button + `/reviews` page DEPLOYED and production-verified

Owner: "pushed and deployed, verify it live." Verified over HTTP on
production minutes later: `/reviews` and `/es/reviews` → **200** with
titles "Customer Reviews | …" / H1 "Reviews" and "Reseñas", per-locale
canonicals, the intro line, 22 review cards (44 `testimonial-card` = 22 ×
HTML + RSC), 88 "Read on Google" links to the profile, the `/review` anchor
×2, BreadcrumbList present, **0** `aggregateRating`, **0** noindex;
`/card` → 200 with "Read Our Reviews" ×2, "View Full Website &amp; Shop",
`href="/reviews"`, noindex + `data-no-cookie-notice` intact, **0** "Visit
Our Website"; `/es/card` → "Leer Nuestras Reseñas" ×2, "Ver Sitio Web y
Tienda" ×2, `href="/es/reviews"`; `/review` → **302** to the g.page form
(the anchored matcher did not break the carve-out), `/p/1` → 302 to the
product, `/live` → 307 to `/spot-prices`; `/sitemap.xml` **212** URLs
(was 210) carrying `/reviews` + `/es/reviews`, still **0** `/card`;
`/about` HTML carries two `href="/reviews"` (About menu + footer); the
homepage still renders the marquee (88 card markers) through the extracted
`TestimonialCard`; smoke `/about`, `/shop`, `/sell` → 200. Docs flipped to
deployed; staging re-synced. **Owed: GSC indexing requests for `/reviews`
+ `/es/reviews`, then `npm run indexnow`.** The block below is the
pre-deploy record.

## 2026-09-08 (evening) — `/card` reviews button + website label, and the new `/reviews` page (pre-deploy record)

Owner: on `/card`, change "Visit Our Website" to something like "View Full
Website & Shop", add a button beside "Leave a Google Review" that lets
people read the reviews — and, asked whether that should be a page of our
own or a link to Google, chose the page. Recommendation accepted because
the 22 verbatim reviews and their Spanish translations already existed in
`lib/testimonials.ts`, the Google profile link opens the Maps app and shows
Spanish speakers a machine translation, and a page of our own can answer
the brand + "reviews" query. Mockup (both card options, a page sketch, a
Spanish phone) approved: Option A, the measured labels, the speech-bubbles
icon, build the page.

**`/card`** (`[locale]/card/page.tsx`): new outline pill "Read Our Reviews" /
"Leer Nuestras Reseñas" (`<Link prefetch={false}>` to `/reviews`; new
`forum` icon = lucide `MessagesSquare` in `AppIcon`) directly under the gold
review button; bottom button now reads "View Full Website & Shop" / "Ver
Sitio Web y Tienda". Measured on the live page at 375px (canvas
`measureText` with the pill's computed font, 11.84px bold + 1.61px
tracking): the bottom pill has 256px for text — EN 195px; the full Spanish
"Ver Sitio Web Completo y Tienda" 252px, too close to trust on every phone,
so it drops "Completo" in place (owner's shrink-in-place rule) at 172px. A
paired half-width row (Option B) was rejected by the same measurement:
112px per half against "Leave a Review" 115px and "Dejar una Reseña" 137px.

**`/reviews` + `/es/reviews`** (`[locale]/reviews/page.tsx`, NEW): light
centred opener (visible breadcrumb, "What Clients Say", H1 "Reviews", intro
whose count is `TESTIMONIALS.length`), every curated review as the shared
card in a 1 → 2 column grid with the full quote (no clamp), then "Leave a
Review on Google" (gold; the plain `<a href="/review">` the band uses) +
"See All Reviews on Google" (outline; `GOOGLE_REVIEWS_URL`) and an honesty
note (EN: shown exactly as written on Google; ES: the Spanish versions are
our translation). BreadcrumbList through `BreadcrumbJsonLd`; ⛔ no
`aggregateRating` / `Review` schema (existing rule from `/review`). Sitemap
entry at 0.5 monthly, `CONTENT_LAST_MODIFIED` bumped to 2026-09-08. Linked
from the About ▾ menu (`nav.reviews` = "Reviews" / "Reseñas", between About
Us and Live Metal Prices), the footer company column, and `/card`.

**Shared card extracted:** the `card()` function inside
`TestimonialsSection` moved verbatim to `components/home/TestimonialCard.tsx`
(props `review`, `isEs`, `isRepeat`); the homepage marquee and product-page
grid render it exactly as before. `.reviews-grid` in `globals.css`: one
column, two from 640px, the band's 8-line clamp and 12px floor lifted.

**Proxy matcher fix (would have been a 404):** the matcher's `review`
carve-out was an unanchored prefix, so `/reviews` bypassed the locale
rewrite and dev answered 404. Now `review$`. Guarded by the new
`lib/__tests__/reviews-page.test.ts`, which rebuilds the matcher regex from
the source and asserts `/reviews` + `/es/reviews` match while `/review`,
`/p/123` and `/robots.txt` still bypass; the same file guards the sitemap
entry, the three link locations, the card labels and the no-rating-markup
rule.

Gate: `npx tsc --noEmit` 0 · `npm run lint` 0 · `npx vitest run`
**1249/1249 (125 files)** · `npm run build` exit 0 (481 static pages, was
479; `/en/reviews` + `/es/reviews` prerendered). Dev server: `/reviews`,
`/es/reviews`, `/card`, `/es/card` → 200; `/review` → 302 to g.page; `/p/1`
→ 302; `/sitemap.xml` carries both `/reviews` URLs; `/about` HTML carries
two `href="/reviews"` (menu + footer); pane screenshots at 375 (card, page)
and desktop (two-column grid); console 0 errors.

After the push: `curl -sI https://naplesestatejewelry.com/reviews` → 200,
`/es/reviews` → 200, `/review` still 302, `/card` HTML contains "Read Our
Reviews"; then GSC → request indexing for `/reviews` + `/es/reviews`
(URL-inspection method in memory `gsc-url-inspection-method`) and
`npm run indexnow`.

## 2026-09-08 — lead-form fields + Netlify stub deletion DEPLOYED and production-verified

Owner: "pushed and deployed, verify it live." Verified over HTTP on
production: `/free-evaluation`, `/contact`, `/es/free-evaluation`,
`/es/contact` → 200 with `name="location_area"` ×1 and
`name="preferred_contact"` ×3; `/contact?item=…` → 200 with ×0 / ×3 (product
form asks only the preference); the three Spanish labels present in the ES
HTML; `/netlify-forms.html` → 404 (ghost-form stub gone; form detection was
disabled by the owner earlier). API probe: JSON POST with
`preferred_contact: "email"` and an empty email → **400 "Please enter your
email address, or choose Call or Text."** — the new validation is live and
the probe wrote nothing. Staging equals source; nothing in flight.

## 2026-09-08 — lead forms ask "Where are you located?" + "How should we contact you?" — BUILT, dev-verified, STAGED (⚠️ SQL to run before deploy)

Owner: people were submitting free-evaluation requests from outside the
service area, and a submission with both a phone and an email gave no hint
of which to use. Mockup (option A: dropdown + "City & state" reveal + the
out-of-area note; both fields required; Call · Text · Email) approved:
"option A, keep the note, all required, build it". Defaults used for the
two unanswered questions: both fields on Free Evaluation and Message Us,
preferred contact only on the product-inquiry form (a buyer's location does
not change the answer).

**Files (8 app + 1 test + 1 SQL):**
- `supabase/inquiries-location-contact-2026-09.sql` — ⚠️ **RUN BEFORE THE
  DEPLOY**: three nullable columns on `inquiries` (`location_area`,
  `location_detail`, `preferred_contact`) with check constraints. Nullable so
  existing rows and a form loaded before the deploy stay valid.
- `lib/inquiry-fields.ts` (NEW, pure) — the eight area values (six cities,
  `swfl-other`, `outside-swfl`), the three contact values, EN/ES labels
  (Spanish pills kept to one word each so three fit one row at 375px),
  parsers that never guess, `formatLocation`, the message-center lines, the
  subject suffix (`… · prefers Text · Naples`), the out-of-area note, and
  `preferredContactNeedsEmail`. Test: `lib/__tests__/inquiry-fields.test.ts`.
- `components/contact/InquiryPreferenceFields.tsx` (NEW) — `LocationField`
  (select; the two catch-alls reveal the city line + note) and
  `PreferredContactField` (three radio pills; controlled or uncontrolled;
  styles inline on purpose — a new globals.css class can be invisible in
  dev). `tone="eval"` matches EvalForm's inline label/input styling.
- `EvalForm.tsx`, `MessageUsForm.tsx` — both fields after the contact
  details; `InquiryForm.tsx` — preferred contact only (sent in the JSON body).
  All three: choosing Email with an empty email box shows an inline error on
  the email field and does not send.
- `api/inquire/route.ts` — both paths parse the values (lenient on absence,
  strict on values, visible 400 for Email-without-address), a single
  `insertInquiry` helper tries the full row and, if the SQL has not been
  applied, retries WITHOUT the new columns with the facts folded into the
  message text (same pattern as the photo-URL fallback). Owner email gains
  Location + Preferred contact rows and the subject suffix; the message
  center body gains the same two lines under the phone.
- `api/contact-message/route.ts` — same parsing, 400, email rows/suffix,
  message-center lines.
- `admin/inquiries/page.tsx` — full select (photos + the three columns) with
  a two-step fallback if a migration is missing; `InquiriesPanel.tsx` —
  chips at the top of the expanded card: `Prefers · Text` and the location,
  red `Outside SWFL · <city>` for `outside-swfl`. Older rows show no chips.

**Verified:** `tsc` 0 · lint 0 · **1243/1243 (124 files)** · `npm run build`
exit 0 (479 static pages) · dev server SSR: `location_area` ×1 +
`preferred_contact` ×3 on `/free-evaluation`, `/contact`,
`/es/free-evaluation`; ×0 + ×3 on `/contact?item=…` · pane at 375px: select
required with the 9 options in order, "Outside" reveals the city line + note
and "Naples" hides them again, pills switch (inline style gold on the chosen
one — computed colours froze because the hidden pane stalls
`transition-colors`, the documented trap), Email + empty email → inline
"Please enter your email address, or choose Call or Text." and no send;
Spanish labels present in the ES HTML.

**SQL applied + end-to-end test submission VERIFIED (2026-09-08 00:12Z):**
owner ran the migration (verify query returned the 3 columns, all nullable);
one multipart POST from the dev server (name "TEST delete me",
`outside-swfl` / "Sarasota, FL" / `email`) → HTTP 200; the `inquiries` row
carried `location_area = outside-swfl`, `location_detail = Sarasota, FL`,
`preferred_contact = email` in their own columns (no fallback fold); the
`admin_notifications` row's body ended `Phone: … / Location: Outside
Southwest Florida — Sarasota, FL / Preferred contact: Email`. Cleanup: the
notification row deleted via the service key; the inquiry row could NOT be
— the service role has no DELETE grant on `inquiries` (the table only grants
anon INSERT and admin SELECT/UPDATE), so the owner deletes it with one SQL
line (`TASKS.md`). Worth knowing: there is no delete path for an inquiry
anywhere in the app or the service role, only status changes.

## 2026-09-07 (night) — Netlify Forms question answered: not used since June; `public/netlify-forms.html` DELETED (staged); form detection off = owner click

Owner: two free-evaluation submissions arrived but "nothing shows up in
Netlify Forms — do we even use those?" Answer: **no, and not since the June
audit** — every inquiry form posts to `/api/inquire` / `/api/contact-message`
(Supabase `inquiries` + storage photos + Resend email; read under
`/admin/inquiries`). Verified both ends: the two submissions are in
`inquiries` (2026-09-01 21:21Z, 2 photos; 2026-09-07 15:18Z, 4 photos; both
`new`), and the Netlify Forms page (owner's Chrome, project `naplesantiques`)
lists four ghost forms — `free-evaluation-request`, `-es`, `submit-item-es`
"No submissions yet", `submit-item` one submission on Jun 12 from the old
wiring — with form detection enabled.

Why the ghosts existed: `next-app/public/netlify-forms.html` was a hidden
form-definition stub kept "in case Netlify Forms compatibility is needed";
Netlify's deploy scan registered its forms every build. **Deleted** (nothing
in `src/`, `next.config.ts`, `package.json` or `netlify.toml` referenced it;
backed up to the session scratchpad). Rides with the next push — no build
impact (static file, never imported).

Netlify → Forms → **Disable form detection** requires typing the project name
into a confirmation dialog; the automation's typing into that dialog was
blocked by the permission layer (account-settings change), so the owner
completes that click. Effect: no per-build form scan, the four ghost forms
leave the dashboard. Zero effect on real submissions.

## 2026-09-07 (evening) — sweep fix DEPLOYED + production-verified 20:30Z; pg_cron cadence 15/15 and all four Vault secrets proven

Owner: "pushed and deployed, verify it live." Read from the sync logs
(service key, read-only) at 20:38Z:

- **Sweep fix live:** the 20:30:02Z (Etsy) and 20:30:04Z (eBay) summary rows
  read `… 0 drifted, 0 repaired, 0 reconciled, 0 failed, 0 deferred.` — the
  six-number format only the new code writes. The 20:00 / 20:01 rows before
  them are the old four-number format (one pg_cron, one GitHub), so the deploy
  landed between 20:01Z and 20:30Z. Nothing was left to repair; both stale rows
  had been reconciled by the dev run earlier in the day.
- **pg_cron cadence proven:** every `:00`/`:30` boundary from 13:30Z to
  20:30Z fired on both channels — **15 of 15**, each within 2–8 s of the
  minute. The extra rows in the window are GitHub's overlap copies (16:06Z,
  19:43Z drips, 20:01Z) and the two 14:23Z dev-server runs.
- **Instagram + Facebook Vault secrets proven:** `scheduled_drip` rows at
  16:00, 17:00, 18:00, 19:00, 20:00Z on both channels (a 401 writes no row).
  All four `*_CRON_SECRET` values in Vault now verified. Only the Monday
  12:15Z token refresh (same Instagram secret) and tomorrow's 11:15/11:45Z
  price pushes remain to be observed, and neither can fail on the secret.

**Also (evening, later): pg_cron history housekeeping added** — owner ran
`cron.schedule('nej-cron-history-cleanup', '0 3 * * *', …)` (deletes
`cron.job_run_details` rows older than 7 days; Supabase's own recommendation;
returned jobid 8). Appended to `supabase/scheduled-jobs-pg-cron-2026-09.sql`
so the repo copy matches the database; eight `nej-*` jobs now.

Staging equals source; nothing in flight. Open: the pg_cron overlap cleanup
(GitHub `schedule:` block + five Netlify `.mts`, bundle with the next push)
and the inbound marketplace-sale detection proposal — both in `TASKS.md`.

## 2026-09-07 (day, later) — marketplace status sweeps: reconcile-on-refusal + honest repair counts BUILT, dev-verified, STAGED (no SQL, no env vars)

Owner: "build the delist loop fix." Both status-drift sweeps had counted every
repair ATTEMPT as "repaired" — Etsy #19 (sold on Etsy → Etsy state `edit`,
quantity 0) and eBay #75 (eBay `Completed`) were "repaired" every run since
late August while the marketplace refused every write. Correction to the
morning entry: **eBay was never silent** — its hook wrote a
`status_change_hook` error row on every attempt (197 rows for #75 since
08-21, all reading the bare "eBay API error (HTTP 400)."); it was the SWEEP
that counted the failed attempt as a repair. Etsy really was console-only.

**What changed (app code, 4 files + 1 test):**
- New `src/lib/marketplace-drift-repair.ts` (pure, shared by both channels the
  way `marketplace-shipping` is): `classifyDriftRepair` judges an attempt from
  the RE-READ state afterwards — `repaired` (direct write succeeded, drift
  gone) · `reconciled` (write refused, read-only status check found the
  listing already closed and pulled the local row in line) · `failed` (still
  drifted) · `noop`; plus `countDriftRepairs`, `formatDriftRepairSummary`,
  `driftRepairOutcomeLevel`. Test: `src/lib/__tests__/marketplace-drift-repair.test.ts`.
- `lib/etsy/sync.ts`: the hook's per-product body is now `applyEtsyProductStatus`
  (re-reads both rows, uses `detectEtsyStatusDrift`, THROWS on refusal); the
  hook logs a refusal as a `status_change_hook` error row (was `console.error`
  only); new `repairEtsyStatusDrift` = apply → on refusal log it, run
  `checkListingStatus` (maps `edit`/`sold_out` → delisted), re-read, classify,
  and write a `reconcile_status` row per reconciled/failed listing. Summary row
  now `N scanned, D drifted, R repaired, C reconciled, F failed, X deferred`;
  outcome `warning` when anything failed or was deferred. `EtsyReconcileResult`
  gains `reconciled` + `failed`.
- `lib/ebay/sync.ts`: the same shape — `applyEbayProductStatus` (keeps the
  owner's `sold_handling` choice), `logEbayStatusRefusal` (now records
  `{status, code, response}` in `detail`, so the bare "HTTP 400" has its
  redacted body next to it), `repairEbayStatusDrift` (fallback =
  `checkListingStatus`, which never throws). `EbayReconcileResult` gains the
  same two fields. Routes unchanged (they return the result as-is).

**Verified on the dev server against the live database** (the two routes
POSTed once each with the cron secret): Etsy → `128 scanned, 1 drifted, 0
repaired, 1 reconciled, 0 failed`; log rows for #19: `status_change_hook`
error "Etsy refused the status change (HTTP 400): … There was a problem with
/quantity : cannot be empty" → `check_status` ok "listing state: edit" →
`reconcile_status` warning "reconciled to delisted"; `etsy_listings` row now
`delisted` / `inactive`. eBay → `124 scanned, 1 drifted, 0 repaired, 1
reconciled, 0 failed`; #75 → `status_change_hook` error → `verify` ok →
`reconcile_status` warning "reconciled to hidden_oos" (eBay's GetOffer reports
the ended item as out-of-stock; `hidden_oos` is not a drift for a sold
product, so it is a correct end state). **Second run of both sweeps: `0
drifted`.** Gate: `tsc` 0 · lint 0 · **1235/1235 (123 files)** · `npm run
build` exit 0.

**After the push:** the 14:30/15:00 UTC production sweeps should read
`… 0 drifted, 0 repaired, 0 reconciled, 0 failed, 0 deferred.` (the two rows
are already reconciled, so production has nothing left to do); the next time a
marketplace-sold item is marked sold on the site, expect one `status_change_hook`
error + one `reconcile_status` warning for it, then silence. Rule recorded in
`DECISIONS.md` → *"A scheduler is judged by its log rows"* (rule 3).

## 2026-09-07 (day) — scheduled jobs moved to Supabase pg_cron (LIVE, verified 13:30 UTC); GitHub `schedule` found degraded since 08-27; Netlify scheduled functions re-confirmed dead; silent delist-retry loop found on both channels

Owner asked whether a marketplace sale could mark the site product sold
(answer: not built — Phase 3 order ingest was scoped out in July; proposal now
in `TASKS.md`), then whether the Netlify scheduled-function fault had been
fixed. Checking that from the sync logs (service key, read-only) and GitHub's
public runs API found something bigger:

- **Netlify scheduled functions: still dead.** Exactly one
  `scheduled_price_push` row per channel per day for 30 days, none at the cron
  minute (11:15Z / 11:45Z). The overlap design (both the `.mts` files and the
  GitHub workflow deployed) would have shown TWO rows/day had Netlify woken up.
- **GitHub Actions `schedule` degraded on 2026-08-27 and stayed degraded.**
  Workflow runs created per day: 38 · 47 · 48 · 30 (08-23 → 08-26) → 7 · 6 ·
  12 · 13 · 10 · 13 · 13 · 13 · 14 · 16 · 15 (08-27 → 09-06). Every created
  run succeeded (0 failures in 300) — GitHub simply stopped creating most of
  them. Repo public and pushed daily, so not the 60-day auto-disable. Effect:
  the "every 30 min" reconcile sweep ran 2–9×/day per channel (was 32–41;
  gaps of 5 h on 09-07: 00:32 → 05:18 → 10:30), price pushes landed
  13:50–21:31Z instead of ~11:30Z, Instagram drips 12/day → 2–4/day.
- **Decision: Supabase `pg_cron` + `pg_net` now own all seven triggers**
  (owner picked it over cron-job.org: no new vendor, secrets in Vault,
  minute-accurate, run history in the dashboard). New
  `supabase/scheduled-jobs-pg-cron-2026-09.sql` — same routes, UTC schedules
  and secret names as the workflow; **no app code change** (the routes are
  trigger-agnostic). Owner added the four `*_CRON_SECRET` values to Vault and
  ran the script. Verified from the logs: manual `net.http_post` → Etsy
  reconcile row at 13:22:44Z (the route logs only after the secret check, so
  that is a 200); first scheduled fire **13:30:03Z (Etsy) / 13:30:10Z (eBay)**,
  seconds after the boundary — both secrets proven. Instagram / Facebook
  secrets get proven by the first 16:00Z drip rows (check next session).
- **GitHub schedule and the five Netlify `.mts` files are deliberately LEFT IN
  PLACE for a 1–2 day overlap** (every job no-ops when nothing is due);
  cleanup item in `TASKS.md`. Header note added to the workflow file.
- **Found while reading the rows: both sweeps have reported "1 drifted, 1
  repaired" every run since late August while repairing nothing.** Etsy #19
  (David Yurman bangle — sold ON ETSY per the owner, marked sold on the site
  08-25) is still `active` locally; Etsy's real state is `edit`, quantity 0
  (its sold-single-quantity state, documented in `reconcileSyncStateFromEtsy`).
  eBay #75 (Egyptian silver tray; sold; listing `published` locally since
  08-21); eBay's real state is `Completed`. In both cases the marketplace had
  already closed the listing, so the auto-delist's state change is refused,
  the error is swallowed by `handleProductStatusChange`'s catch (Etsy: console
  only, no log row; eBay: a `status_change_hook` error row each time — 197 of
  them for #75 — but no local update either way), and the sweep counts the
  attempt as "repaired". Nothing is for sale that shouldn't be; the local listing rows
  and the sweep's counters are wrong. Fix proposed (NOT built): on a refused
  delist, run the existing read-only status reconcile for that listing
  (already maps `edit`/`sold_out` → delisted and `Completed`/`ENDED` →
  ended), log the refusal with the marketplace's message, and count
  `repaired` only on an actual state change.
- Read-only probes used: `net._http_response` and sync-log queries via the
  service key; the two marketplace states via the app's own clients under
  `vite-node --config vitest.config.ts` (scratchpad script, not kept).

Docs: this entry; `TASKS.md` (verify → cleanup → two owner decisions);
`CURRENT_STATUS.md`; `DECISIONS.md` (pg_cron owns triggers; a scheduler is
judged by its log rows); `ARCHITECTURE.md`; `STRUCTURE.md`; workflow header.
Memory: `github-cron-degraded-2026-08-27`.

## 2026-09-07 (night) — open items worked: six GSC indexing requests settled, ES dont-melt-it found indexed, IndexNow 200 for 6

Owner: "work through all open items you can." Done in the owner's Chrome
(`.com` URL-prefix property) and from PowerShell:

- **GSC Request Indexing — all six owed requests SETTLED**, each returned
  "Indexing requested · URL was added to a priority crawl queue":
  `/silver-services/silver-marks`, `/es/silver-services/silver-marks`,
  `/gold-services/gold-marks`, `/es/gold-services/gold-marks`,
  `/spot-prices`, `/es/spot-prices`. Every one inspected first and read
  "URL is not on Google · URL is unknown to Google" before the request.
  No quota wall (6 of the ~10/day used).
- **`/es/sell/dont-melt-it` (owed since 09-04) needed NO request** —
  inspection read "URL is on Google · Page is indexed"; quota saved.
- **IndexNow (Bing)**: `npm run indexnow -- --urls=<the six>` from
  PowerShell → **200 OK for 6**.
- Not touched (not due or owner-only): the two GSC validations ("Page with
  redirect" 46, "Blocked by robots.txt" 2) — read ~09-20; Bing recheck
  ~09-10; the optional `#item=` contact-link change; GBP "Google updates
  (1)"; the /free-evaluation bench photo; caption read-through.

⚠️ **URL-inspection driving method that WORKS (recorded because three
others silently failed tonight):** `form_input` sets the box but Return
never submits; `type` after a coordinate click is swallowed; `type` after
a ref click is swallowed too. What works: one `javascript_tool` call that
finds the visible `input[role="combobox"]` whose aria-label starts with
"Inspect", sets the value through the native `HTMLInputElement` value
setter, dispatches `input`, then dispatches keydown/keypress/keyup
`Enter` on it — the inspection runs (new `id=` in the tab URL, ~18 s).
Then confirm the inspected URL from the page text, click REQUEST INDEXING
by COORDINATE (the ref click did nothing; at the 1568-wide pane it sits at
(1110, 260) in both the on-Google and not-on-Google layouts), wait ~40 s
for "Testing if live URL can be indexed", read the `[role=dialog]` text
for "Indexing requested" / "Quota exceeded", then click Dismiss by ref.
This dispatches Enter on the input directly, so the REQUEST-AGAIN focus
trap never fires. The direct `inspect?…&id=<url>` deep link 404s — the
`id` is an opaque token, not the URL.

## 2026-09-07 (end of session) — admin timestamps DEPLOYED + owner-verified

Owner: "pushed and deployed, manually verified" (2026-09-07, end of
session) — the owner checked the Subscribed column and the Joined line on
production themselves (admin is behind login, so that is the only
verification possible). Staging equals source; nothing in flight.

## 2026-09-07 (later still) — admin Subscribers table gains a "Subscribed" column; Users phone cards gain a "Joined" line; every admin Created/Updated stamp now reads in Eastern time (deployed the same evening — see above)

Owner: "add a timestamp to the subscribers table and users table so I can
see when a user subscribed to the mailing list, and when a user made their
account." Both stamps already existed in the database
(`homepage_subscribers.subscribed_at`, `profiles.created_at`), and the
Users DESKTOP table already had Created / Updated columns — the phone cards
did not, and the Subscribers table showed no date at all. Display-only
change; **no SQL to run, no env vars.**

- `lib/marketing.ts` — `MarketingRecipient` gains `subscribedAt` (from
  `subscribed_at`, null for account/buyer-only recipients) and
  `accountCreatedAt` (from `profiles.created_at`, null without an account);
  both survive the account and buyer merges; the two column-missing
  fallback selects set them null. Test added in `marketing.test.ts` (fake
  client, four recipient shapes).
- `admin/subscribers/page.tsx` + `SubscribersManager.tsx` — new
  **Subscribed** column between Source and Actions: the subscription
  time, or the account creation time tagged "(account)" when the row is an
  account holder with no newsletter record, else "-". A subscriber added by
  hand shows "now" immediately (the API stamps `subscribed_at = now()`).
- `admin/users/page.tsx` — phone cards show "Joined <date>" under the
  email; the desktop Created / Updated columns are unchanged.
- **Eastern time everywhere.** Both formatters are pinned to
  `America/New_York`. The Users page is a server component and Netlify's
  clock is UTC, so its Created / Updated stamps had been reading four or
  five hours late; the client-side Subscribers table would otherwise
  hydrate against a server render in a different zone. Rule in
  `DECISIONS.md` → *"Admin timestamps display in Eastern time"*.
- `api/admin/marketing/test/route.ts` — the synthetic test recipient
  carries the two new nulls (type completeness only).

Gate: `tsc` 0 · lint 0 · **1229/1229 (122 files)** · `npm run build` exit
0. Admin pages sit behind login and the sign-in page's Turnstile crashes
the Browser pane, so the visual check is the OWNER's:
`http://localhost:3007/admin/subscribers` (Subscribed column) and
`http://localhost:3007/admin/users` on the phone (Joined line) — see
`TASKS.md`.

## 2026-09-07 (later) — `/en/...` 308 DEPLOYED + production-verified; GSC "Page with redirect" validation started

Owner: "pushed and deployed, verify it live." Verified over HTTP on
production (2026-09-07, later): `/en`, `/en/`, `/en/shop`,
`/en/shop?metal=silver` (query kept), `/en/sell/naples`, `/en/bullion`,
`/en/contact`, `/en/account` and a `/en/shop/<product>` URL → **308** to the
bare path (`Location: /shop` etc.), `/en/` resolves in ONE hop; `/english-tea`
404; `/`, `/es`, `/shop`, `/es/shop`, `/sell/naples`, `/spot-prices`, a
product page 200; `/live` 307, `/auctions` + `/index.html` + `/es/` 308,
`/money.jpg` 404 — all unchanged. Then in GSC (URL-prefix property) → "Page
with redirect" → **Validate fix clicked: "Validation started 9/6/26"** (46
affected). Staging equals source; nothing in flight.

## 2026-09-07 — Search Console "Page indexing" read in full (7 reasons decoded); `/en/...` redirect 307 → 308 (deployed the same day — see above); robots.txt validation started in GSC

Owner: "I recently got an email saying that new reasons prevent pages from
being indexed. Let's look at what the problems are and fix them." Read in
the owner's Chrome — URL-prefix `.com` property, report stamped 9/3;
**the Domain property (days old) shows the identical seven reasons**, so
the email was that property's first report, not a regression. 241
indexed / 206 not indexed. Every reason's example list was read
(`document.body.innerText` on the drilldown — `get_page_text` returns the
stale index page; rows had to be clicked by coordinate after a 5-tick
scroll, refs and `back` do nothing there).

| Reason | Pages | Actually | Action |
|---|---|---|---|
| Alternate page with proper canonical tag | 129 | all `/contact?item=<title>` (EN + ES) — the product page's `rel="nofollow"` "Ask about this item" links; canonical is `/contact` | none (Google: no action needed); optional cleanup below |
| Page with redirect | 46 | 7 of 10 samples are `/en/...` — next-intl answers those with a **307 (temporary)**, so Google keeps recrawling instead of consolidating; the rest (`/es/`, `/index.html`, `/auctions`) already 308 | **fixed in code (below)**; after deploy → Validate fix |
| Excluded by 'noindex' | 13 | the six legal pages × 2 locales (+ `/en/shipping`) — deliberate (`LEGAL_NOINDEX_PATHS`) | none |
| Not found (404) | 5 | `/oz` (the "$/oz" text), `/$` and `/&` (React hydration comment markers in the runtime JS, read as links), one deleted product, one stale crawl of a product that is live again | none — 404 is right |
| Blocked by robots.txt | 2 | `/account`, `/es/account`, last crawled Aug 4 — STALE: robots.txt has allowed them since the 08 campaign and they emit `noindex` | **Validate fix started 9/6** (URL-prefix property) |
| Crawled – currently not indexed | 6 | `favicon.ico?…` ×2, `.woff2` ×2, two EN product pages | none |
| Discovered – currently not indexed | 5 | three ES product pages + `/watch-buyers` + `/estate-services/selling-inherited-jewelry` (both already requested 09-03) | wait |

**The fix — default-locale prefix is now a 308.** New
`resolveDefaultLocalePrefixRedirect(pathname)` in
`src/lib/legacy-redirects.ts` returns the bare path for `/en` and
`/en/...` (`/en` and `/en/` → `/`; `/english-tea` untouched) and null
otherwise; `src/proxy.ts` calls it after the internal-locale header check
(so next-intl's own `/en` re-run still renders) and before the
locale-less rewrite, answering `NextResponse.redirect(url, 308)` with the
query string preserved. Spanish untouched. Three new tests in
`legacy-redirects.test.ts`. Rule recorded in `DECISIONS.md` → *"All
legacy/retired redirects live in lib/legacy-redirects.ts"*, rule 5.

Dev-server check after the change: `/en` · `/en/shop` ·
`/en/shop?metal=silver` (query kept) · `/en/sell/naples` · `/en/account` ·
a product URL → **308** to the bare path; `/english-tea` 404; `/`, `/shop`,
`/es`, `/es/shop` 200; `/auctions` 308, `/live` 307 unchanged. (`/en/` →
308 → `/en` → 308 → `/` in dev only, because `next dev` normalises the
trailing slash before the proxy; on Netlify the edge proxy runs first, so
it is one hop.) Gate: `tsc` 0 · lint 0 · **1228/1228 (122 files)** ·
`npm run build` exit 0.

**Optional follow-up, NOT done:** move the product-page inquiry link's item
name from `?item=` to a `#item=` fragment (the form would read
`location.hash` on mount). That would make the 129 "alternate canonical"
URLs stop existing instead of merely being consolidated. It changes how the
contact form is prefilled, so it is the owner's call.

**Not a defect, not changed:** the dev server's very first request after a
restart 500s once with `SyntaxError: Unexpected end of JSON input { page:
'/en' }` and then serves 200 forever — a Next dev first-compile race that
also happens from an empty `.next/dev` (2026-09-01), so no cache guard can
prevent it. Left alone.

**After the push:** `curl -sI https://naplesestatejewelry.com/en/shop` →
`308` with `location: /shop`; `/en/shop?metal=silver` → 308 keeping the
query; `/en` → 308 → `/`; `/shop`, `/es/shop` 200. Then GSC → Pages →
"Page with redirect" → **Validate fix**. Check the robots.txt validation
result in ~2 weeks. GSC indexing requests for silver-marks, gold-marks,
spot-prices (EN + ES) are still owed from 09-06.

## 2026-09-06 (night) — photo-slot audit of every public page; 7 unused page images DELETED on the owner's word; 5 dead image redirects dropped from netlify.toml (STAGED, awaiting push)

Owner: "check every page to see if we have any other spots that need real
photos like we had on the silver services page." Two scans of the built
HTML (photo-sized boxes with no image inside; real photos vs icon marks per
page) plus a contact sheet of every file in `public/assets/images/pages/`.
Result: **no grey placeholder boxes remain** — the two on the silver page
were the only ones. What is left: (1) the `/free-evaluation` desk photo is
still the AI-generated stand-in the code flags, awaiting a real photo of
the owner's bench (TASKS item stands); (2) stock photos that the shop's own
would beat — gold bars / scrap handful / dental crowns (gold, bullion,
trade-in, estate-jewelry), the bench jeweler, Patek and VCA clover
(estate-jewelry), the grayscale silver spread (silver hero), the handshake
(about + every city page); (3) pages with no photo at all by design — the
dark text heroes + icon marks on diamond-buyers, watch-buyers,
jewelry-appraisal, sell and the seven city pages. Nothing broken; reported
to the owner as a ranked list for whenever they want to work through it.

**Deleted (owner: "delete the unused image files"):** seven files in
`public/assets/images/pages/` that no page, component, stylesheet or
message file referenced — `about-if-we-had-a-store.webp` (AI mock of a
storefront), `antiques.webp`, `homepage-hero-bangles.webp`, `money.webp`,
`shop-modern-hero-crop.webp`, `store.webp`, `watch.jpg` (~780 KB that
shipped with every deploy). Re-verified 0 references across the project
immediately before; all seven backed up to the session scratchpad
(`deleted-2026-09-06-page-images/`). Five of them were the TARGET of
legacy image redirects in the root `netlify.toml` (old static-site URLs
`/about-if-we-had-a-store.png`, `/antiques.jpeg`,
`/homepage-hero-bangles.png`, `/money.jpg`, `/watch.jpg` → the new asset
paths); a 301 to a missing file is a 404 with extra steps, so those five
rules were removed too. 18 page images remain (+ the silver-marks folder).

## 2026-09-07 — old-site image URLs: 500 → 404 (home route `dynamicParams = false`); root `pics/` cache DELETED — DEPLOYED + production-verified the same day (`/money.jpg` → branded 404; no regressions; see TASKS)

Owner: "delete the pics/silver cache folder, and do what you need to to fix
that old-site images urls issue."

**The 500.** Reproduced with `next build` + `next start` (dev never shows
it — dev renders everything dynamically): `/nonexistent-xyz.jpg` → 500,
server log `Page changed from static to dynamic at runtime
/nonexistent-xyz.png, reason: headers`. Chain: the locale proxy's matcher
excludes paths with a file extension (so real static files are never
rewritten), so a locale-less `/money.jpg` reaches the app router as
`/[locale]` with locale = "money.jpg"; the `[locale]` layout is statically
generated for en/es, and rendering an unknown param on demand hits a
dynamic API (headers) inside a static route → Next throws instead of
404ing. **Fix:** `export const dynamicParams = false` on the HOME page
(`[locale]/(home)/page.tsx`) — the only route `/<anything>.jpg` can match —
so locales outside `generateStaticParams` (en, es) 404 without rendering.
Page-scoped on purpose: the same flag on the `[locale]` layout could 404
product pages published after a build. Verified on a production start:
`/nonexistent-xyz.jpg`, `.png`, `/money.jpg` → 404 (the branded root
not-found page: "Page Not Found / Go Home / Browse Shop"); `/`, `/es`,
`/sell/naples`, `/gold-services/gold-marks`, `/shop`, a product page,
`/favicon.ico` → 200; the surviving old-site image redirects
(`/bullion.jpg`, `/chris.png`) are handled by netlify.toml before this and
still 301. ℹ️ `next start` logs `Error: Internal: NoFallbackError` once per
such 404 — that is Next's internal signal for a `dynamicParams=false` miss,
not a failure. Verify on production after the push:
`https://naplesestatejewelry.com/money.jpg` → 404.

**`pics/` deleted.** The owner's 42-image silver source cache (~1.1 MB)
that fed the marks section — nothing in the app read it, it was excluded
from every staging sync (`/XD "$src\pics"`), and it is backed up in the
session scratchpad (`deleted-2026-09-06-pics-silver/`). The `/XD` exclusion
in the sync command is now moot; harmless if left.

## 2026-09-06 (late night) — bundle DEPLOYED + production-verified (fifth homepage card · silver hero fix · silver marks guide + lander reorder + tile fixes · /spot-prices + /live · gold marks guide + teaser + hallmarks links · expand hints · image cleanup)

Owner: "pushed and deployed, verify it live." Verified over HTTP — details
in `TASKS.md` (the ✅ DEPLOYED item). Nothing left on our side; the three
new URLs (EN + ES) still need GSC indexing requests.

## 2026-09-06 (late night, +) — both marks guides: "Tap or click any photo to expand it" note above every photo bank (STAGED, awaiting push)

Owner: "on the silver and gold illustrated guides, add a note for the user
at the top of each photo bank that lets them know they can click to expand
a photo." Done once, in the shared `MarkGallery`: a small gold-coloured
label line with an expand icon renders above every grid (five per guide),
EN "Tap or click any photo to expand it" / ES "Toque o haga clic en
cualquier foto para ampliarla" — passed in through the existing `labels`
prop as `hint` by both sections. Gate: tsc 0 · lint 0 · 1225/1225 · build
exit 0. Preview: 5 hints on each guide (EN + ES), styled in the primary
gold at 12px with the icon.

## 2026-09-06 (late night) — /gold-services/gold-marks: the gold twin of the silver marks guide (31 photos), teaser on /gold-services, hallmarks page links to BOTH guides (STAGED, awaiting push)

Owner: "we need to link to the new detailed silver marks page from the
/hallmarks page, and then build out a similar detailed gold marks page like
we did for silver and pull images from ebay, etc" → mockup → "approve,
build it". Mid-way the owner corrected the search method: **"dont directly
search for a hallmark, we need to search for 14k gold item, and then see if
it has a hallmark pic, a SELLER WONT LIST IT WITH THAT TITLE"** — so the
scan was redone as plain item searches ("14k gold", "18k gold", "10k gold",
"9ct gold", "gold filled", "14k hge", "vermeil", "platinum ring", "24k
gold", "22k gold", "cartier 18k gold", "tiffany 18k gold", "14kp gold";
sold + completed, 12 listings each, every gallery image pulled — 171
listings, ~2,500 photos on contact sheets, stamp close-ups picked by eye and
checked at full size). Recorded as a rule in DECISIONS.

**Shop's own photos first:** the catalog was scanned for gold products (59
of 132; 423 photos on contact sheets) — the shop photographs pieces, not
stamps, so only five mark close-ups were usable (Disney 14K charm, tennis
bracelet clasp 14K, heavy Cuban clasp 10K, Tiffany tricolor clasp 750, and
the Yurman 585 already used on the silver guide). ⚠️ The catalog scan needed
the service key (anon cannot SELECT `products`); read-only, nothing written,
key never printed.

**New page `/gold-services/gold-marks`** (`[locale]/gold-services/gold-marks/page.tsx`,
EN + ES, BreadcrumbList LD Home › Sell Gold › Gold Marks, dark hero on the
shop's Disney charm back with the stamp in view, related cards to the
gold-worth guide / the silver marks guide / the gold lander, CTA). Section
`components/gold/GoldMarksSection.tsx` (five blocks: K is a fraction of 24 ·
Numbers: parts per thousand · A gold layer is not gold (+ rule box: priced by
gold content, never bought as gold) · British hallmarks · Designer marks and
platinum; intro rule "a mark is a claim, not proof"; "marks are small and
easy to miss"; closing "no mark does not mean no gold … dental gold is sent
out for testing before purchase" and the "small fraction of marks / takes an
expert" paragraph). Reuses `MarkGallery` with a new `dir` prop (default
unchanged = silver folder; the silver test still pins the constant). 31
photos in `public/assets/images/pages/gold-marks/` (`<key>.webp` tile ≤900px
+ `<key>-full.webp` ≤1600px, 62 files, ~4.4 MB).

**Teaser** `components/gold/GoldMarksTeaser.tsx` on /gold-services right
after "Decoding Gold Markings" (14K Disney · 14K GOLD FILLED · 9ct · Au 750,
every tile a link into the guide). **Hallmarks page** now links to both
guides under their tables (silver link added earlier tonight, gold link
now). **Silver guide** "Keep reading" gained the gold guide (three cards).
Sitemap 0.6 (479 static pages).

**Facts in the copy** (checked): 10K is the US minimum to sell as gold; KP =
plumb, exact karat; gold-filled ≥ 1/20 of weight by law and usually stamped
with the fraction; RGP thinner; HGE = heavy gold electroplate; vermeil =
gold over sterling, hence 925; "Guaranteed 20 Years" watch cases =
gold-filled; UK assay marks anchor/leopard/rose/castle, crown compulsory on
gold until 1999; 9ct = 37.5%; Cartier stamps name + size + Au 750 + serial;
PT950 platinum. Not shown (no legible photo found): the French eagle head and
a 22K/916 stamp — text only, to be photographed from the owner's bench.
Weakest photo: the 999.9 bar (450px listing image) — swap for a bar on the
counter when convenient.

**Photos (31 — 5 own, 26 eBay; listing + image ids so any one can be swapped):**
  - `own-disney-14k` — shop product `walt-disney-productions-14k-yellow-gold-mickey-mouse-diamond-pendant-46` ("Walt Disney Productions 14K Yellow Gold Mickey Mouse Diamond Pendant"), photo `1781734826466-bp0kwlg01cd.webp`
  - `own-tennis-14k` — shop product `14k-yellow-gold-natural-diamond-tennis-bracelet-48` ("14K Yellow Gold Natural Diamond Tennis Bracelet"), photo `1781735126397-makqgq2oyof.webp`
  - `own-cuban-10k` — shop product `heavy-10k-yellow-gold-cuban-link-bracelet-23` ("Heavy 10K Yellow Gold Cuban Link Bracelet"), photo `1781568769302-srbmnxf4fs9.webp`
  - `own-tiffany-clasp-750` — shop product `vintage-tiffany-and-co-18k-tricolor-gold-cuban-curb-link-bracelet-26` ("Vintage Tiffany and Co. 18K Tricolor Gold Cuban Curb Link Bracelet"), photo `1781570758994-eb06uxzagfs.webp`
  - `ebay-10k-band` — https://www.ebay.com/itm/800622433208 (image yV0AAeSwndxqnbNq)
  - `ebay-kp-truglo` — https://www.ebay.com/itm/178349407144 (image ~gIAAeSwGs1qZ83l)
  - `ebay-kp-nugget` — https://www.ebay.com/itm/406391108668 (image ~fcAAeSwZilpGjXq)
  - `ebay-dy-750` — https://www.ebay.com/itm/117370357995 (image lBEAAeSwcJ1qh1bM)
  - `ebay-italy-750-medal` — https://www.ebay.com/itm/366569902689 (image Wr8AAeSwObdqaBxP)
  - `ebay-italy-750-tag` — https://www.ebay.com/itm/366569902689 (image ajYAAeSwtD9qaBxQ)
  - `ebay-375-tag` — https://www.ebay.com/itm/178453750960 (image OioAAeSw3EVqlIL4)
  - `ebay-9ct-clasp` — https://www.ebay.com/itm/298630115384 (image PpkAAeSwyIRqkDoy)
  - `ebay-375-ring` — https://www.ebay.com/itm/407184571473 (image Z0UAAeSwzqVqLHvv)
  - `ebay-hallmark-bangle` — https://www.ebay.com/itm/168664497153 (image KvwAAeSw-qlqmvl2)
  - `ebay-rolled-gold` — https://www.ebay.com/itm/298629368865 (image eVYAAeSw9h1qbza7)
  - `ebay-9999-bar` — https://www.ebay.com/itm/366642998984 (image 3aYAAOSwVxpoKlNB)
  - `ebay-24k-plated` — https://www.ebay.com/itm/287191099794 (image B8QAAeSwUztprwMo)
  - `ebay-gf-goldfeather` — https://www.ebay.com/itm/168668860260 (image QMAAAeSwzf9qnaGC)
  - `ebay-gf-waltham` — https://www.ebay.com/itm/137664441596 (image aVgAAeSw-8lqjzKw)
  - `ebay-gf-avon` — https://www.ebay.com/itm/117386507661 (image CWEAAeSwEQFqlEy5)
  - `ebay-hge-lindenwold` — https://www.ebay.com/itm/398323616678 (image SbMAAeSw-Mtqjc2L)
  - `ebay-hge-lind` — https://www.ebay.com/itm/318555847656 (image 8kQAAeSwxoRqTXO8)
  - `ebay-vermeil-925` — https://www.ebay.com/itm/115176112994 (image 2PEAAOSw9TRh2EBl)
  - `ebay-vermeil-tag` — https://www.ebay.com/itm/227498173061 (image 0LoAAeSw-8lqlHMJ)
  - `ebay-cartier-au750` — https://www.ebay.com/itm/267428074299 (image 0a8AAeSwbodo4Vtg)
  - `ebay-tiffany-peretti-750` — https://www.ebay.com/itm/137664061367 (image zRAAAeSw6o5qjxZ9)
  - `ebay-tiffany-band-750` — https://www.ebay.com/itm/137678672146 (image UQ8AAeSwuxVqlDvC)
  - `ebay-tiffany-925-750` — https://www.ebay.com/itm/398122821901 (image 5hgAAeSwk8FqQ3LH)
  - `ebay-tag-au750` — https://www.ebay.com/itm/318613394156 (image ZQUAAeSwNvVqOhxv)
  - `ebay-peretti-pt950` — https://www.ebay.com/itm/227201762429 (image -W4AAeSwD7Jpgm9C)

**Guard:** `lib/__tests__/gold-marks-guide.test.ts` — every key has both
files, gallery pointed at the gold folder, framing strings present, route +
sitemap + teaser + hallmarks (both guides) + silver-guide link. 1225 tests /
122 files.

**Gate:** tsc 0 · lint 0 · vitest 1225/1225 · build exit 0. Preview: guide
h1/breadcrumb/31 tiles/5 shop tags/BreadcrumbList LD; lightbox opens the
full photo; gold lander shows the teaser with 5 links into the guide;
hallmarks page carries both guide links; silver guide links to gold.

## 2026-09-06 (night) — /spot-prices: dedicated live-prices page (four full-size charts, live spot as text, per-gram karat table), /live alias, About-menu + footer + sell-page links (STAGED, awaiting push)

Owner: "making a dedicated page for the live spot price charts, being able
to show each one larger, maybe a new page /live? that we could link to from
social media posts … as well as from 'about' dropdown … how would this new
idea be for SEO too?" Assessment given (good for social/nav, not a ranking
play — the charts are third-party embeds Google sees as nothing; "live gold
price" is owned by Kitco/APMEX/Google finance; the one part with real search
demand is "14k gold price per gram today", answerable from numbers the site
already fetches) → "yes mock it up first" → mockup with today's real
figures → "approve, build it".

**New page `/spot-prices`** (`[locale]/spot-prices/page.tsx`, EN + ES,
`revalidate = 300`): breadcrumb Home › Live Metal Prices (+ BreadcrumbList
LD); dark hero with the four spot figures as server-rendered TEXT (gold,
silver, platinum, palladium per troy oz), "Updated <time ET> · refreshes
every 5 minutes · source: gold-api.com", Sell Gold / Sell Silver / Sell
Bullion buttons; the /bullion ticker strip; four stacked full-size
TradingView "Symbol Overview" charts with range tabs 1D · 1M · 3M · 12M ·
5Y · All (`components/trading/TradingViewSymbolOverview.tsx`, 380px; the
mini sparkline stays on the sell pages); "Metal Value at Today's Spot" tagged
**not an offer** — gold per gram and per pennyweight for 10k/14k/18k/22k/24k
and silver per gram and per troy oz for sterling/coin/fine, recalculated
each revalidation; the gold-filled / plated / HGE and dental-gold caveats
with links to both value guides; "How We Use These Numbers" (weigh · test ·
price, no margin percentage stated); three sell-page cards; evaluation CTA.

**Feed:** new `fetchMetalSpotPrices()` in `lib/spot-price.ts` (all four
metals, same endpoint / 300s cache / 1.5s timeout). Deliberately separate
from `fetchSpotData()`, which feeds product pricing and carries a hard gold
fallback: a live-prices page must never print a fallback number as if it
were live, so this returns nulls + `source: 'fallback'` and the page shows
"—", says the feed is unavailable, and hides the per-gram table (the
TradingView charts still draw client-side). Exports `GRAMS_PER_TROY_OZ`
(31.1034768) and `GRAMS_PER_PENNYWEIGHT` (1.55517384).

**Wiring:** About ▾ → "Live Metal Prices" / "Precios de Metales en Vivo"
(`SiteHeader` ABOUT_ITEMS + `nav.livePrices` in both message files); footer
company links; a "See each chart full size…" link under the four mini
charts on /bullion; a "Full-size charts for gold, silver, platinum and
palladium →" link under the spot-price intro on /gold-services and
/silver-services; `/live` → `/spot-prices` 307 in `legacy-redirects.ts`
(convenience alias for saying aloud on social; canonical stays
/spot-prices); sitemap at 0.5 / daily (477 static pages now).

**Rules carried over:** karat fractions identical to the gold-worth guide
(test-enforced); every figure is metal value at spot, never an offer; no
buyer margin anywhere; nothing added to the homepage or the Sell flow (the
TradingView embeds are heavy and PSI mobile is bimodal — this is a link
target, not a ranking page).

**Guard:** `lib/__tests__/spot-prices-page.test.ts` — route + metadata +
ISR; karat fractions match the guide; "not an offer" present and no
"NN% of spot"; About item, both translations, footer, three sell-page
links; `/live` alias; sitemap. 1221 tests / 121 files.

**Gate:** tsc 0 · lint 0 · vitest 1221/1221 · build exit 0. Preview: `/live`
→ `/spot-prices`; hero shows the four live figures + "Updated Sep 6, 2026,
3:07 PM EDT"; 5 TradingView frames (ticker + 4 charts) drawn; 8 table rows
(14k row = $83.06/g at $4,431.10 spot); About menu carries the item;
BreadcrumbList LD present.

## 2026-09-06 (evening) — /silver-services split: marks guide moved to its own page, lander reordered around buying (STAGED, awaiting push)

Owner: "do you think we should separate out some of the 'Identifying Silver:
professional guide' onto its own separate page … silver services may be
better off explaining how we buy, what we buy, etc." Measured first: the
"Reading the Marks" section was 1,337 of the lander's 2,320 words and 26 of
its 39 photos, and it sat ABOVE the buying content. Recommended the split;
owner: "yes mock it up first" → mockup (both pages, real copy and photos,
before/after section order) → "approve, build it, but center that new hero
pic more so we can see the marks on the bottom of the mug".

**New page `/silver-services/silver-marks`** (`[locale]/silver-services/silver-marks/page.tsx`,
EN + ES): nests under the lander like `flatware-value`; own metadata
("Silver Marks Guide: EPNS, Lion, Sterling, 925"), BreadcrumbList JSON-LD
(Home › Sell Sterling Silver › Silver Marks) + visible trail; dark hero
with the London 1824 mug base as a right-hand photo panel (58% wide from
`lg`, `object-position: 44% 50%` so the hallmark row lands ~67% across,
clear of the text column — the owner's hero note; below `lg` the photo is
full-width under an 82% wash); `SilverMarksSection` unchanged (rule box,
"every size" paragraph, 5 blocks, 26 click-to-expand photos, its two
buttons); a "Keep reading" pair (flatware value guide · Sell Silver) and
the evaluation CTA. Sitemap entry at 0.6 (EN + ES, 475 static pages now).

**Lander `/silver-services` reordered** (hero and spot price untouched):
1. Fine Silver Estate Services — the four tiles, moved up from the bottom
   with a "What We Buy" eyebrow;
2. Our Scientific Testing Method — moved up ("how we buy");
3. **Sterling or Plate? The Difference Is Nearly Everything** — the former
   "Identifying Silver: A Professional Guide" cards and the "Flatware, Tea
   Services & the Silverplate Question" section merged under one h2 (the
   flatware content is intact as an h3 sub-block: solid/plated boxes,
   patterns-beat-melt, weighted pieces, monograms, Chantilly photo, link to
   the flatware value guide);
4. **Reading the Marks on Your Silver — teaser** (`components/silver/SilverMarksTeaser.tsx`):
   one paragraph, four of the guide's own tiles (E.P.N.S., lion passant,
   STERLING, 925 — three tagged "from our shop"), "Read the full silver
   marks guide →", Schedule button; every tile links into the guide;
5. Recently Through Our Doors; 6. CTA.
Lander now ~930 words (was 2,320); 7 h2s, one per section.

**Why (SEO):** the lander keeps its H1 and the GSC-evidenced "sell sterling
silver" intent; the guide can own the informational queries (what does
EPNS mean, silver hallmark identification) that were competing with it on
one URL. New URL starts from zero and needs an indexing request — GSC quota
note in `seo-growth` memory applies.

**Guard:** `lib/__tests__/silver-marks-guide.test.ts` — guide route exists
and renders the section, lander renders only the teaser, teaser links both
locales, four teaser photos exist, sitemap lists the guide. 1216 tests /
120 files.

**Gate:** tsc 0 · lint 0 · vitest 1216/1216 · build exit 0. Preview: guide
page title/h1/breadcrumb/26 tiles/BreadcrumbList LD verified by DOM; lander
h2 order verified; teaser has 5 links to the guide (4 tiles + text); no
`#silver-marks` section left on the lander.

## 2026-09-06 — /silver-services: "Reading the Marks on Your Silver" section BUILT (26 mark photos, click-to-expand), three photo slots filled (STAGED, awaiting push)

Owner supplied a `pics/silver` cache (42 web images) and asked for a
descriptive silver-marks section: EPNS / EPBM / "EP usually means plated
but not always", the British lion, "Sterling", 925, less-common and
world marks, plus tea-set and flatware photos for the existing grey
placeholders. Mockup v1 → owner asked to replace web images with the
shop's own product photos where possible and make every image
expandable → mockup v2 → rights discussion (web images = demand-letter
risk; auction-house photos worse; eBay lowest) → **owner: "build it with
ebay images, the risk is almost 0 there"**.

**Own photos (16 marks + the coffee pot)** — scanned all ~480 images on
the 90 silver listings via the anon REST API, contact-sheeted them, and
cropped the mark shots: #82 Georgian mug London 1824 (Edward Farrell:
lion passant · leopard's head · date letter i · EF) ×2, #74 English salts
(Birmingham anchor row), #70 Gorham lion-anchor-G "STERLING PAT'D 1900",
#51 "GORHAM STERLING", #56 Reed & Barton "STERLING X957 Windsor", #50 J.E.
Caldwell & Co, #55 Ball Tompkins & Black New York (coin silver, also the
whole-pot shot for the Sterling box), #63 "MEXICO TU-62 925", #76 "925"
ring, #19 David Yurman "D.Y. 925" + "D.Y. 585", #72 Gran & Laglye Danish
three towers, #69 Georg Jensen Denmark, #54 Japanese 純銀, #75 Egyptian
cartouches.

**eBay photos (15 after the 09-06 reviews)** — sourced by fetching sold/active
listing pages from the owner's Chrome tab and pulling the gallery URLs;
listing + image ids recorded so any one can be swapped:
  - `ebay-epns-crafton` — https://www.ebay.com/itm/287490200256 (image mksAAeSw~oJqaVq3)
  - `ebay-pseudo-wbco` — https://www.ebay.com/itm/257311449288 (image iIoAAeSwk7xpabKZ)
  - `ebay-ep-a1-fletcher` — https://www.ebay.com/itm/306987836946 (image 6q0AAeSwE~dqJTgr)
  - `ebay-quadruple-meriden` — https://www.ebay.com/itm/800602711310 (image ecoAAeSwPdNqmGYI)
  - `ebay-minerva` — https://www.ebay.com/itm/307086075592 (image wgkAAeSwDCFqZOyk)
  - `ebay-german-835` — https://www.ebay.com/itm/156617060834 (image 3poAAOSwpxhneBwX)
  - `ebay-italy-800` — https://www.ebay.com/itm/147400124909 (image 7UwAAeSwt~5qPx3z)
  - `ebay-830s` — https://www.ebay.com/itm/206232798116 (image a6MAAeSwq55p7Qzc)
  - `ebay-830s-cs` — https://www.ebay.com/itm/128055631638 (image yCQAAeSwnsNqkE-z)
  - `ebay-epbm-dixon-v2` — https://www.ebay.com/itm/205735370546 (image OBsAAeSwRzZozbmq)
  - `ebay-pseudo-dixon-row` — https://www.ebay.com/itm/206366222676 (image Sc4AAeSw8ShqObpW)
  - `ebay-tea-service` — https://www.ebay.com/itm/188828032764 (image wJIAAeSw0zlqiJ~1)
  - `ebay-flatware-chantilly` — https://www.ebay.com/itm/327298625451 (image dHcAAeSwv-JqdTDG)
  - `ebay-flatware-set-v2` — https://www.ebay.com/itm/287499391243 (image G8gAAeSw4Ndqb669)
  - `ebay-tea-tray-service` — https://www.ebay.com/itm/137688340409 (image L7IAAeSwS8tql3bL)

**Third review (same day) — the "Fine Silver Estate Services" tiles:** the
flatware photo needed rotating (handles now at the bottom, tines up;
`ebay-flatware-set-v2`) and the tea service looked "fuzzy". Real cause:
those tiles were 3:4 portrait with a FIXED `width={300} height={400}`
`next/image`, so the largest candidate the browser got was 600px wide while
a 2-column tablet view rendered the tile ~450px wide × 590px tall — a
landscape photo was cropped to portrait and upscaled. Fix: square tiles,
two across on phones and four from `md`, `fill` + `sizes="(min-width:
768px) 22vw, 45vw"` so the image is served at the tile's real size. The
tea-service photo (`L7IAAeSwS8tql3bL`, 1600px, the sharpest of the ten
candidates by Laplacian sharpness) stays. Bullion and Fine Jewelry tiles
get the same treatment for free. Because object-cover scales a 3:2 photo
to the square tile's HEIGHT, `sizes` is ~1.5x the tile width
(`(min-width: 768px) 33vw, 68vw`) — verified in the preview: a 212px tile
now gets the 384px candidate (was 256, i.e. still upscaled ~1.3x).

**Bullion & Coins tile (same day, owner):** "the bullion & coins pic shows
gold, use this one instead" — owner supplied a Pexels photo (PAMP silver
bar in its assay card + a 2022 Britannia 1 oz .999 coin, blue ground;
Pexels licence, file `pexels-merwak-raw-399619273-20979924.jpg`, 6000×4000).
Centre square crop → `public/assets/images/pages/silver-bullion.webp`
(1200×1200, q82, 289 KB). Only the silver page's tile points at it; the
gold `bullion.webp` still serves /bullion and /gold-services untouched.

**Second review (same day):** the owner still saw the old D.Y., London and
Birmingham tiles — the files on disk were right, the dev server's image
cache was serving the old bytes at the same URL. ⚠️ Rule from this: **when a
photo's bytes change, change its file name** (`-v2`), or every cache from
`next/image` to the Netlify image CDN keeps the old picture. Renamed:
`own-yurman-585-v2`, `own-yurman-925-v2`, `own-london-1824-v2`,
`own-birmingham-salts-v2`, `ebay-epbm-dixon-v2`, `own-reed-barton-v2` (the
Reed & Barton tile was also re-cropped upward to include the trademark,
STERLING and X957 above "Windsor"). Two more photos for the "Fine Silver
Estate Services" tiles that had only icons — Estate Flatware → a Gorham
43-piece set spread (`ebay-flatware-set`), Tea Services → a four-piece
service on its tray (`ebay-tea-tray-service`), both eBay SOLD listings.
Copy added (owner): an intro paragraph that marks come in every size and
variation, are often hard to find, and that finding/reading them is part
of the service; and a closing paragraph in the world-marks block that the
photos are a small fraction of the marks that exist, that identification
takes a trained eye and the reference books, and that home attempts more
often than not land on the wrong maker/country or mistake plate for
sterling. EN + ES.

**Owner review of the first build (same day):** "remove the ones that are
too blurry and find different ones … the other screenshots are ones that
are cropped wrong … the two DY pieces photos need to be flipped … find
good pics from ebay for the flatware and tea set placeholder area too,
preferably sold listings." Done: the Britanoid pseudo-mark photo (blurry,
673px source) → the crisp J.D.&S trumpet-and-shields row; the Dixon EPBM
stamp → a sharper Dixon "EPBM 71930" base; the London 1824 and Birmingham
salts tiles re-cropped from the originals onto the actual mark rows (the
lion block is 4:3 tiles now); both D.Y. photos rotated 180° so the stamps
read upright (crop boxes mirrored accordingly); the Sterling box now shows a
repoussé sterling tea-and-coffee service with kettle (eBay sold listing)
instead of the shop's coffee pot, and the flatware section a Gorham
Chantilly setting with serving pieces (eBay sold listing — Chantilly is a
pattern the shop stocks). Retired files deleted: `ebay-pseudo-britanoid`,
`ebay-canteen`, `own-coffee-pot` (+ fulls). Still 64 files / 26 tiles.

**Build:**
- `src/components/silver/SilverMarksSection.tsx` — server component; all
  EN/ES copy and the photo list (`key`, bilingual `lead`/`rest`, `tall`,
  `shop`) live here. Five blocks: plated (6 photos) · British lion (3) ·
  Sterling (5) · 925 & numbers (4) · world marks (8). Placed between
  "Identifying Silver" and "Flatware, Tea Services".
- `src/components/silver/MarkGallery.tsx` — client grid + lightbox. Tiles
  are `<button>`s (keyboard-openable); the viewer is a native `<dialog>`
  via `showModal()` (focus trap, Esc, backdrop click, focus return); the
  full photo is requested only on open. Own-shop tiles carry a "from our
  shop" tag.
- Assets `public/assets/images/pages/silver-marks/` — 64 files, 6.9 MB:
  `<key>.webp` tile crop (≤900px, q84) + `<key>-full.webp` (≤1400–1600px,
  q80–82) per photo. Tiles are what the page loads; fulls only on click.
- `silver-services/page.tsx` — Sterling box → `own-coffee-pot`, Silver
  Plate box → `ebay-epns-crafton` (the E.P.N.S. stamp, large), and a new
  captioned canteen figure (`ebay-canteen`) in the flatware section.
- `sitemap.ts` lastmod → 2026-09-06.
- Guard: `lib/__tests__/silver-marks-assets.test.ts` — every `key` in the
  section has both files on disk.

Facts checked before writing: Danish three towers = Copenhagen, min. 826
until 1961 then 830S/925S; 純銀 = fine silver near 999; Egyptian marks =
standard · Arabic date letter · national mark (cat earlier, lotus later);
London date letter i = 1824 (matches the listing). Sources in the session
log; the two owner-check items from the mockup (Glasgow lion rampant, E.P.
as maker's initials) are phrased cautiously.

Verification: `tsc` 0 · lint 0 · vitest **1211/1211 (119 files)** ·
`npm run build` exit 0 · dev preview: section found with 26 tiles / 5
blocks; clicking a tile opened the dialog with the 1600×1200 full photo
and focus inside; Esc/close works; ES page renders the Spanish copy; phone
width = 2-column tiles, no horizontal overflow; the three filled slots
load. ⚠️ A duplicate import briefly 500'd the page mid-build (the patch
script applied once in LF and once in CRLF — this tree mixes both); fixed
and the console's stale errors are from that moment.

## 2026-09-06 — /silver-services hero: text was unreadable over the photo on phones and tablets — overlay fixed (STAGED, awaiting push)

Owner (on a phone): "the sell silver page hero has conflicting color text
over the background and its hard to read … check it" on other viewports
too. Measured from the real `silver.webp` + the CSS (grayscale photo at
opacity .8 over #f9f9f7, then the old left→right gradient: solid → 60% at
the midpoint → transparent), sampling the text box at each width:

| width | body text worst | eyebrow worst | h1 worst |
|---|---|---|---|
| 375 | **1.06:1** | 1.01:1 | 1.93:1 |
| 430 | 1.01:1 | 1.01:1 | 1.76:1 |
| 768 | 1.46:1 | 1.01:1 | 2.67:1 |
| 1200 | 3.24:1 | 2.23:1 | 5.93:1 |
| 1440 | 4.21:1 | 2.90:1 | 7.70:1 |

AA needs 4.5:1 (3:1 for the h1). The gradient only protected text in the
left half of the viewport; on phones the text box spans ~92% of the
width, so its right half sat on the mid-grey photo. Every other lander
uses a DARK hero (#1a1c1c, photo at 40%, white text) — silver is the only
light one.

**Fix (one className, `silver-services/page.tsx`):** below `lg` the whole
hero gets a 90% #f9f9f7 wash (photo remains as faint texture); from `lg`
the gradient holds solid to 45%, 90% at 60% (the text box ends at 704px =
59% of 1200) and fades to 30% at the right so the silver still shows.
Modelled result: body worst **7.42:1** at every width ≤768, 7.63 at 1200,
8.50 at 1440; eyebrow ≥5.11; h1 ≥13.5. Verified in the dev preview:
computed overlay at 375px = `lab(… / 0.9)` flat, at 1200px = the
`45% / 60% / 100%` gradient, h1 right edge 704px; no console errors.
`tsc` 0 · lint 0 · vitest 1208/1208 · build exit 0.

Measurement script lives in the session scratchpad (`silver-hero-
contrast.mjs`, needs to run from `next-app/` for `sharp`); the method is
recorded in `DECISIONS.md` → *"Hero text over photos is measured"*.

## 2026-09-05 (later) — homepage services strip: fifth card "We Buy Estate Jewelry in Naples", 3 + 2 centered layout (STAGED, awaiting push)

Owner asked whether a "We Buy Jewelry in Naples" card would help or hurt
SEO ("we mainly buy jewelry" — the strip had Buy Gold / Buy Silver / SELL
Jewelry / Contact and no buy-side jewelry card). Answer: helps — a real
<h2> on the strongest page plus a descriptive internal link to
`/estate-jewelry`, the page targeting exactly that intent; no new page, no
keyword stuffing. Mockup (real markup + shipped marks): today / option A
five-across / option B 3 + 2 centered / tablet / phone. **Owner: "go with
option b."**

- `(home)/page.tsx`: new card SECOND (buy-side leads) — title "We Buy
  Estate Jewelry in Naples" / "Compramos Joyería de Patrimonio en Naples";
  body uses only the estate-jewelry page's own claims (maker, gemstones,
  era; priced as jewelry, not just metal; immediate payment upon
  agreement); CTA "Sell jewelry →" to `/estate-jewelry` (`estateHref`).
  Mark: `estate-jewelry` — the owner supplied `icons/icon-estate-jewelry-
  collection.png` minutes after choosing the layout (1254px PNG with
  alpha → 512px WebP q90, 99 KB, corner alpha 0, artwork untouched). The
  gemstone stood in for the ~20 minutes between. Union is 25 names. The
  root `icons/` source folder was deleted on the owner's word (PNG backed
  up to the session scratchpad; vitest 1208/1208 after).
- `globals.css` `.home-services-grid`: ≥64rem is now SIX half-width
  tracks, every card `span 2`, cards 4 and 5 pinned to tracks 2–3 and 4–5
  — a 3-column grid cannot center a 2-card row. Phone 1 col, tablet 2 col
  unchanged. The nth-child pins must move with the card count.
- `sitemap.ts` `CONTENT_LAST_MODIFIED` → 2026-09-05 (homepage COPY changed
  — the icon swap alone would not have qualified).

Verification: `tsc` 0 · lint 0 · vitest 1208/1208 (118 files) · `npm run
build` exit 0 (built CSS carries the `nth-child(4){grid-column:2/4}` rule;
built `en.html` carries the fifth card and `mark-estate-jewelry.webp`) ·
dev preview shows the five marks gold-seal / estate-jewelry /
sterling-flatware / signet-ring / phone-signal all loaded · dev preview by
DOM measurement
at 1200px: 6 tracks served, row 1 = cards at x 57/422/787 (341px wide),
row 2 = cards at x 239/605 — centered; tablet 2 tracks × 3 rows; phone 1
track × 5 rows. ⚠️ The dev server served the OLD 4-column rule until
`preview_stop` → clear `.next/dev` → `preview_start` (the documented
modified-rule staleness); the console then still showed the dead
server's HMR socket errors (cumulative buffer) — neither is a page bug.

## 2026-09-05 — bundle DEPLOYED + production-verified (icon pack · /card cookie suppression · "Okay" button · /card soft toggle)

Owner: "pushed and deployed, verify it live" (2026-09-05). Verified over HTTP: 13 mark pages (EN + one ES) reference only `mark-*.webp` — clay references 0 on every one; the seven newest marks (shield, xrf, purity-test, dollar, photo-location, gemstone, gold-seal) all 200 `image/webp`; `clay-ring.webp` → 404 (retired files gone); gold page serves `mark-purity-test` with the "On-site & lab testing" caption; `/card` 200 with `data-no-cookie-notice` in the HTML, noindex, both toggle hrefs, and the deployed CSS carries `body:has(main[data-no-cookie-notice]) [data-cookie-notice]{display:none}`; homepage button `>Okay<` (EN) / `>De acuerdo<` (ES), no `>Accept<` left; smoke `/`, `/shop`, `/sell`, `/contact`, `/es/card`, `/sitemap.xml`, `/robots.txt` → 200. Docs flipped to deployed; staging re-synced.

## 2026-09-05 — owner spot-checked all judgement-call placements in the preview (10 incl. a late one): 6 new icons, 2 swaps, 1 text bump — ALL APPROVED (STAGED)

Walked the owner spot by spot in the dev preview (tab fronted, each mark
scrolled into view and confirmed loaded), reporting for each whether the
icon is unique or shared. Outcomes:

| # | Spot | Final mark | Note |
|---|---|---|---|
| 1 | /gold-services dark "Confidentiality & Expert Service" | **shield** (new `icon-privacy-shield.png`) | unique; the lock goes back to the Free-Evaluation "Private" pillar only |
| 2 | /gold-services "XRF Spectrometry" row | **xrf** (new `icon-xrf-spectrometry.png`) | unique |
| 3 | /gold-services "On-site & lab testing" card | **purity-test** (new `icon-purity-test.png`) at 220px; caption now Caslon 2xl/3xl bold | unique; owner: small text + small icon in the big blank card "looks strange" |
| 4 | /jewelry-appraisal step "Tested in front of you" | flask | shared (gold acid row, hallmarks CTA, silver assay) — approved as is |
| 5 | /jewelry-appraisal "Diamonds" card | gemstone | shared with 9 |
| 6 | /jewelry-appraisal dark CTA "what your pieces are worth" | **dollar** (new `icon-money-dollar-symbol.png`) | was gemstone; owner supplied the dollar mid-check |
| 7 | /jewelry-appraisal/hallmarks dark CTA | flask | shared — approved |
| 8 | /sell/[city] dark CTA "Ready to sell in…" (×6) | **dollar** | was cash (twice on one page); now shares only with 6 |
| 9 | /diamond-buyers dark CTA | gemstone | shared with 5 — approved |
| 10 | /jewelry-appraisal step 1 "Walk in, or send photos first" | **photo-location** (new `icon-photo-location.png`) | owner spotted the phone-signal there mid-walk and supplied this; unique. phone-signal stays on the homepage card + city "Reach out" step |

New files (same pipeline, 512px WebP + alpha, verified): `mark-shield`
(44 KB), `mark-xrf` (33), `mark-purity-test` (58), `mark-dollar` (41),
`mark-photo-location` (48). Union is 24 names; `shield` is back in the union with a real file (the
guard test's retired list drops it). `scale` no longer appears on the gold
page; `cash` is list-items only.

Gate on the approved state: `tsc` 0 · lint 0 · vitest 1208/1208 (118
files) · `npm run build` exit 0.

✅ **Deleted (owner: "delete", 2026-09-05):** the 20 orphaned `clay-*.webp`
and the root `icon pack/` folder (24 PNGs, ~31 MB). Sequence per
AGENTS.md: re-verified 0 `clay-` references in `src/` immediately before;
copied both sets to the session scratchpad (outside the project); removed;
re-verified (0 clay, 24 mark, folder gone); vitest 1208/1208 (the file
guard is the proof no mark lost its image); build exit 0; staging
re-synced without the icon-pack exclusion.

## 2026-09-04 (later) — the WHOLE clay set is replaced: 19 icon-pack marks, 0 clay references (STAGED, awaiting owner verification + push)

Owner added 15 more PNGs to `icon pack/` ("I think all the icons we
need … make all replacements, being careful to use the correct one on
each spot"). Same pipeline as the first four: `sharp` resize to 512×512,
WebP q90 / alpha 100, artwork untouched, format + alpha read back from
each output (24–80 KB each). `ClayMark` now resolves EVERY name to
`mark-<name>.webp`; the `ILLUSTRATED_MARKS` split is gone and the header
comment says the component keeps its clay-era name only to spare ~20 call
sites. Union is 19 names.

**One-for-one by filename (14):** chain ← gold-chain-infinity · watch ←
watch-dress · coins ← coins-bullion-reserve · heirloom ←
antiques-heirloom-box · nocost ← no-cost-zero-fee · pricing ←
pricing-fair-quote · private ← private-lock · scale ← scale-balance ·
flask ← flask-test-dropper · magnet ← magnet-horseshoe · house ←
house-classic · camera ← camera-classic · recycle ← recycle-loop · cash
← cash-payout-bundle. **New name:** `gemstone` ← jewelry-gemstone.

**Judgement calls (the pack has NO shield and NO microscope; flagged in
`TASKS.md` for the owner):**
- /gold-services dark CTA "Confidentiality & Expert Service": shield →
  **private** (the lock).
- /gold-services "XRF Spectrometry" row: microscope → **scale** (it sits
  beside the "Acid & Electronic Testing" row, which keeps the flask —
  two flasks side by side would read as one thing).
- /gold-services "On-site & lab testing" hero mark (144px): microscope →
  **flask**.
- /jewelry-appraisal step "Tested in front of you": microscope → **flask**.
- /jewelry-appraisal/hallmarks dark CTA "Want to know for certain?":
  microscope → **flask**.
- /jewelry-appraisal dark CTA "Want to know what your pieces are worth?":
  shield → **gemstone**.
- /sell/[city] dark CTA "Ready to sell in {city}?": shield → **cash**
  (the page already shows cash in its list — accepted duplicate).
- **Gemstone also takes the two DIAMOND spots** that had the signet ring:
  /diamond-buyers dark CTA and the /jewelry-appraisal "Diamonds" card.
  The ring stays on the homepage card, /free-evaluation "Diamonds &
  Rings", /gold-services, /sell, /sell/[city], /trade-in.

Guard: `clay-mark-files.test.ts` rewritten — every union name has
`mark-<name>.webp`, the component contains no `clay-` fallback, and the
six retired names (ring, flatware, goldbar, phone, shield, microscope)
stay out. Retiring them from the union is what made `tsc` find every
usage.

Verification: `tsc` 0 · lint 0 · vitest **1208/1208 (118 files)** · `npm
run build` exit 0 · dev preview scrolled end-to-end on /free-evaluation,
/sell/naples, /jewelry-appraisal, /gold-services, /silver-services,
/trade-in, /bullion, /jewelry-appraisal/hallmarks: every mark loads,
0 `clay-` sources left, no console errors.

⚠️ **Still on disk, still not deleted (owner verifies first):** all 20
`clay-*.webp` (now fully orphaned) and the root `icon pack/` folder (19
PNGs, ~26 MB). `icon pack/` stays excluded from the staging sync.

## 2026-09-04 — owner's icon pack replaces four clay marks SITEWIDE (STAGED, awaiting owner verification + push)

Owner dropped four finished PNGs into a new root folder `icon pack/`
(1254×1254, transparent backgrounds, 0.9–2.3 MB each) matching the four
homepage service-card marks, with the rules: do not alter the artwork,
only resize; render floating (no background box); convert/compress if
needed; discard the old ones after they verify. First ask was the
homepage only; minutes later: "replace the clay ones with the new ones
everywhere the old ones are used in the site."

- **Assets:** `sharp` resize to 512×512 (lanczos, fit inside) → WebP
  q90 / alphaQuality 100, written to `public/assets/images/icons/mark-
  {gold-seal,sterling-flatware,signet-ring,phone-signal}.webp` (86 / 45 /
  66 / 47 KB; format and alpha verified by reading the files back —
  corner alpha 0). No crop, no trim, no recolour.
- **`ClayMark.tsx`:** four new names; an `ILLUSTRATED_MARKS` set makes the
  component resolve them to `mark-*.webp` instead of `clay-*.webp`. The
  four clay names `ring` / `flatware` / `goldbar` / `phone` are REMOVED
  from the `ClayMarkName` union, so a missed usage fails `tsc` (it passed).
- **Sitewide rename** (exact-count replacements): homepage cards, /bullion,
  /diamond-buyers, /free-evaluation (2 tiles), /gold-services, the gold
  guide, /jewelry-appraisal (4), /sell (3), /sell/[city] (4), the flatware
  guide, /trade-in. Built HTML: gold-seal on 22 pages, signet-ring 22,
  sterling-flatware 20, phone-signal 16; the four retired clay files are
  referenced by 0 built pages.
- **CSS:** the two ring-only optical-scale rules (`.clay-mark[data-mark=
  ring]` 1.12x and `.fe-icon-mark[data-mark=ring]` 1.05x) were tuned to
  the hollow clay ring and are removed; the signet ring is solid. The
  shared `.clay-mark` float drop-shadow stays (that is the "floating"
  look on light surfaces; `onDark` placements still suppress it).
- **Guard:** new `lib/__tests__/clay-mark-files.test.ts` — every name in
  the union has its file on disk under the right prefix, and the four
  retired names stay retired.

Verification: `tsc` 0 · lint 0 · vitest **1207/1207 (118 files)** · `npm
run build` exit 0 (473 static pages) · dev preview: homepage grid shows
the four new marks at 88px with the float shadow; /free-evaluation grid
(2 new + 4 clay, all loaded), /sell (3 new + coins), /jewelry-appraisal
(all marks loaded), /diamond-buyers dark CTA ring loads with `filter:
none`; no console errors.

⚠️ **Not deleted yet, on purpose (owner: "discard old ones after I verify
the change looks good"):** the four clay files `clay-{ring,flatware,
goldbar,phone}.webp` (orphaned) and the root `icon pack/` folder with the
PNG originals. Both are listed in `TASKS.md` for deletion after the
owner's look. `icon pack/` is EXCLUDED from the staging sync meanwhile
(6 MB of source PNGs do not belong in the repo).

ℹ️ Mixed sets: /free-evaluation's six-tile grid and /jewelry-appraisal now
mix two new marks with clay ones (`DECISIONS.md` warned a partial
upgrade inside one grid reads worse than none). Owner's explicit call;
the remaining 16 clay marks have no icon-pack counterpart yet.

## 2026-09-04 — `/card` language toggle: soft navigation, no reload flash (STAGED, awaiting push)

Owner (previewing the dev server): "when a user toggles from en to es or
vice versa, the page has a slight blip … a quick flash reload, can we make
it transition more smoothly?" Cause: the toggle (and the page's other
internal links) were plain `<a>` anchors, so every switch was a full
document load. Fix in `[locale]/card/page.tsx`: the two toggle links are
Next `<Link prefetch>` (the alternate locale is one tiny static route, so
prefetching makes the switch instant); the wordmark, What We Buy, Shop and
Visit Our Website are `<Link prefetch={false}>` (soft navigation without
pulling the heavy pages for scanners who never tap them). `tel:`, `sms:`,
Maps, the review link and the two social links stay plain anchors. Same
mechanism the header's own Español/English link has always used.

Verification: `tsc` 0 · lint 0 · vitest 1204/1204 (117 files) · `npm run
build` exit 0 · dev preview at 375×812: a marker set on `window` before
tapping Español was still there after landing on `/es/card` (document not
reloaded), `lang`, `aria-current`, the Call label and the today line all
switched; same back to English; no console errors. ⚠️ Verified with
script-driven clicks — the pane was hidden and physical clicks timed out.

## 2026-09-03 (night) — cookie banner button "Accept" → "Okay" (STAGED, awaiting push)

Owner: "is there a way to offer them the ability to quickly reject or
maybe accept essential only?" Re-checked the source: essential storage
only, no analytics/pixels/tag manager, PayPal + Turnstile only where used.
Explained that a Reject button would be a fake choice and proposed a
one-tap acknowledgement instead; mocked up "Got it" (current vs option A
same layout vs option B compact, EN/ES, phone + desktop). Owner: "keep
accept, got it looks too informal and sloppy" — then, minutes later,
**"actually do Okay."** Change: the ONE label in
`components/legal/CookieNotice.tsx` — `Accept`/`Aceptar` → **`Okay`/
`De acuerdo`** — with a comment pointing at the decision. Copy, layout,
links and the dismissal mechanism untouched. Decision recorded in
`DECISIONS.md` → *"Cookie banner: one Okay button"*.

Verification: `tsc` 0 · lint 0 · vitest 1204/1204 (117 files; the gate
test mentions "Accept" only in comments) · `npm run build` exit 0 · dev
preview with consent cleared: `/` shows the banner with the button reading
"Okay", one tap hides it and stamps the attribute + storage key; `/es`
shows "De acuerdo".

## 2026-09-03 (night) — cookie notice suppressed on `/card` (STAGED, awaiting push)

Owner: "suppress the cookie notice on the card page." The sitewide banner
was covering the address and the bottom two buttons for every first-time
scanner. Implemented declaratively rather than by touching the LCP-bearing
`CookieNotice`: the card page's `<main>` carries `data-no-cookie-notice`,
and `globals.css` adds `body:has(main[data-no-cookie-notice])
[data-cookie-notice] { display: none }` right after the consent-gate rule.
Server-rendered, no JS, no flash; the consent attribute is never stamped, so
the banner still shows on whatever page the visitor taps through to.
`card-page.test.ts` gained a guard for both halves. Rule recorded in
`DECISIONS.md` → *"The /card page"*.

Verification: `tsc` 0 · lint 0 · vitest **1204/1204 (117 files)** ·
`npm run build` exit 0 · dev preview at 375×812 with the stored consent
CLEARED: `/card` → banner `display: none`, `:has()` rule present in the
served CSSOM, `CSS.supports('selector(body:has(main))')` true; `/contact`
in the same session → banner `display: block` (negative control).

## 2026-09-03 (evening, session 2) — `/card` DEPLOYED + production-verified

Owner: "pushed and deployed, verify it live." Verified over HTTP minutes later: `/card` and `/es/card` → **200**, `<meta name="robots" content="noindex, nofollow">`, canonical per locale, titles "Contact Card | …" / "Tarjeta de Contacto | …", one `<h1>` (Naples Estate Jewelry), prefilled `sms:` href in each language, the `g.page` review link, all four button labels present, **0 header/footer markup**; `/sitemap.xml` still 206 URLs with **0** `/card` entries; smoke `/`, `/shop`, `/sell`, `/contact`, `/es/sell/dont-melt-it`, `/robots.txt` → 200. Docs flipped to deployed; staging re-synced.

## 2026-09-03 (evening, session 2) — `/card` business-card landing page BUILT + STAGED

Owner is printing business cards and asked whether the QR should go to
the website or Instagram. Answer: a dedicated page on the site (stable
URL, destinations editable later, older clients don't use Instagram, the
site already single-sources address/hours/links). Owner: "/card is fine".

**Process:** mockup first (owner's standing rule) — rev 1 → owner picks
(Review gold, tagline kept, hours as shown, Facebook tile added, bare
page, noindex, prefilled text) → rev 2 → "bold the days on the hours
line" → rev 3 approved. Four more asks arrived mid-build and were applied:
a slim EN/ES toggle at the very top ("even if a Spanish speaking customer
scans the same QR"), the business name above the octopus ("compact the
other buttons if we need to"), an obvious way to the homepage, and
"compact the four largest buttons a bit more … add a button for get
directions somewhere that it makes sense … unnecessary blank space under
the two-up buttons" — Directions moved out of the primary stack to sit
under the address, the stack tightened (46px pills), the `mt-auto` gap
replaced by fixed spacing.

**Built:**

- `src/app/[locale]/card/page.tsx` — bare page (no `SiteHeader`,
  `SiteFooter`, breadcrumb). Top-to-bottom: EN/ES toggle bar (plain
  anchors, `aria-current`) · wordmark h1 + octopus, both one home link ·
  "Gold, Sterling & Jewelry Buyers" / "Naples, FL" on two deliberate
  lines (the phrase cannot fit one line at 375px) · `CardTodayHours` ·
  bold-days summary line built from `hoursSegmentsCompact()` with
  TRAILING middots (a wrapped Spanish line must not start with a lone
  dot) · Call (`.dark-button`) · Text (`.outline-button`,
  `sms:2394048505?&body=…` — the `?&` form works on iOS and Android) ·
  **Leave a Google Review (`.gold-button`, `GOOGLE_REVIEW_URL`)** · 2×2
  tiles What We Buy → `/sell`, Shop, Instagram, Facebook (inline brand
  glyphs; lucide-react 1.x ships no brand icons) · `ShowroomAddress`
  (landmark included — approved in the mockup) + `CopyAddressButton` ·
  Get Directions (`mapsUrl()`, under the address) · "Visit Our Website"
  outline button. Metadata via
  `pageMetadata` + `robots: { index: false, follow: false }`; NOT added to
  `sitemap.ts`.
- `src/components/card/CardTodayHours.tsx` — "Open today 11:00 AM – 3:00
  PM" + Today chip / "Closed today". Server snapshot renders an empty
  fixed-height line; the day arrives after mount via
  `useSyncExternalStore` in the showroom timezone (same reasoning as
  `ShowroomTodayBadge`: a prerendered "today" would be the build day).
- `src/lib/business-location.ts` — `INSTAGRAM_URL` / `FACEBOOK_URL`
  exported and used by `SAME_AS` (one place per URL);
  `hoursSegmentsCompact(schedule, isEs)` → `[{ days: 'Mon–Fri', times:
  '11am–3pm' }, { days: 'Sat', times: '11am–4pm' }]` / ES `Lun–Vie 11 a.m.
  – 3 p.m.` via a new `es-compact` time style + `DAY_ABBR_ES`. Existing
  formatters and their byte-identity tests untouched.
- `src/components/AppIcon.tsx` — `sms: MessageSquareText`.
- `src/lib/__tests__/card-page.test.ts` — source guards (noindex string
  present, `'/card'` absent from `sitemap.ts`, no SiteHeader/SiteFooter/
  BreadcrumbTrail, `?&body=` present, the social constants feed `SAME_AS`)
  + `hoursSegmentsCompact` cases (default week, the real Mon–Fri/Sat split,
  non-zero minutes, all-closed → `[]`).

**Verification:** `tsc` 0 · lint 0 · vitest **1203/1203, 117 files** (was
1197/116) · `npm run build` exit 0 five times across the iterations, final
one on the shipped source: `● /[locale]/card` → `/en/card`, `/es/card`;
473 static pages. Prerendered `en/card.html` and `es/card.html`: robots
noindex, canonical per locale, prefilled sms href, 0 chrome markup. Dev
preview (in-app pane, 375×812): both locales fit a single screen (last
element bottom 722px, no dead space), all 12 links checked by href, zero
console errors.
Viewport emulation reset to desktop afterwards.

**Not done / owner-side:** the push; then generate a STATIC QR from
`https://naplesestatejewelry.com/card`. The first-visit cookie notice
covers the bottom third until accepted — existing sitewide behaviour,
flagged in `TASKS.md` as a decision if the owner wants it suppressed here.

## 2026-09-03 (late) — GBP posting restriction: read-only check, appears reinstated

Owner: "check to see if we are reinstated, but don't post anything."
Business Profile Manager (owner's Chrome, `info@surettesystems.com`) →
Naples Estate Jewelry (Verified) → Posts: the 08-30 post is marked
**Rejected**; **Add post** is available and the composer opens with no
"posting turned off" notice. Closed without entering anything. Also seen:
"Google updates (1)" pending on the profile. Nothing posted, nothing
changed. Owner's closing instruction: **do not post** — GBP posting is
theirs from here (`TASKS.md`). Session ended with docs reconciled and
staging equal to source.

## 2026-09-03 (late) — "Don't Melt It Yet" page + resale hook DEPLOYED and production-verified; IndexNow 200; GSC EN requested, ES quota-blocked

Owner: "pushed and deployed." Verified over HTTP minutes later:

- `/sell/dont-melt-it` and `/es/sell/dont-melt-it` → **200**, titles
  "Don't Melt Your Jewelry Yet | …" / "No Funda Su Joyería Todavía | …",
  3 JSON-LD blocks each (BreadcrumbList + FAQPage + the sitewide
  JewelryStore), one `<h1>`.
- Homepage EN/ES carries the gold-card hook ("melt-only buyers" / "quienes
  solo funden"); all six city pages carry their own sentence (Naples "priced
  two ways… paid the higher of the two"; Marco "melt counter, where a signed
  bracelet…"; Bonita "melt-only counters"; Estero "melt value and nothing
  more"; Fort Myers "melt everything they buy"; Cape Coral "melt counter —
  we price every piece both…"); "no pawn-shop lowballs" is gone.
- `/sell` hub links the page once; `/sitemap.xml` now **206 URLs** including
  both new ones; smoke `/`, `/shop`, `/sell`, `/sell/naples`, `/robots.txt`
  → 200.
- `npm run indexnow -- --urls=/sell/dont-melt-it,/es/sell/dont-melt-it` →
  **200 OK for 2**. ⚠️ Run it from PowerShell, not Git Bash: MSYS rewrote
  the leading `/sell/...` into `C:/Program Files/Git/sell/...` inside the
  `--urls=` argument on the first attempt (the script still reported 200 for
  2, so one bogus URL was pinged — harmless, but the rule is PowerShell or
  `MSYS_NO_PATHCONV=1`).
- GSC: EN page "Indexing requested" (the 10th success of the day); the ES page returned "Quota Exceeded" on the 11th attempt — so the daily allowance is 10, and `/es/sell/dont-melt-it` is OWED tomorrow (one request)

Nothing else outstanding from this deploy. Optional follow-up for the
owner: a GBP post with the hook (no phone number in the text).

## 2026-09-03 (night) — "Don't Melt It Yet" resale-vs-melt page BUILT + homepage/city hook; STAGED for the owner's push

Owner's idea, same evening: most Naples gold/silver buyers are melters and
cannot pay above metal value; we resell, so we can. Mockup rendered first
(Claude artifact, real tokens, flatware-guide template) and **approved "as
is"** with the homepage + city hook added to the scope.

**New page `/sell/dont-melt-it` (+ `/es`)** —
`src/app/[locale]/sell/dont-melt-it/page.tsx`, on the guide template: dark
hero with the visible breadcrumb trail (Home › Sell to Us › Don't Melt It
Yet), the **two-price ledger** (a melt-only buyer's single number next to
"the same number, then a second look", reusing the 20 g 14k / $2,600 /
≈ $978 example already on `/sell` — no resale figure or percentage is ever
stated), the "often above melt / honestly melt" lists (Tiffany & Co.,
Cartier, David Yurman from `/estate-jewelry`; dental gold sent out for
testing; HGE/GF = plated), the three-step counter flow, six FAQs (FAQPage
schema), and the dark CTA. BreadcrumbList via `lib/breadcrumb-ld.ts`. Title
"Don't Melt Your Jewelry Yet | …" (51 chars). Promise wording is the
owner-confirmed flatware line: **"we price it both ways and pay whichever is
higher"** — never "we always pay more than melt". Competitors are the
*model* ("melters", "melt-only counters"), never a name.

**Wiring:** sitemap entry (0.6 monthly) + `CONTENT_LAST_MODIFIED` →
2026-09-03; `/sell` hub "Full guides" line gains the fifth link (EN + ES).

**Hook copy (owner: "add the homepage and city page hook too"):**
- Homepage gold card body: "Free appraisals on gold jewelry, coins, and
  bullion. Unlike melt-only buyers, we price jewelry as metal and as jewelry
  and pay whichever is higher." (+ ES).
- Every city intro in `service-areas.ts` gets ONE sentence in its own
  wording (per-city strings only — the template stays shared-content-free
  per the city-page rule): Naples "priced two ways… paid the higher of the
  two"; Marco "nearest melt counter, where a signed bracelet is worth exactly
  what it weighs"; Bonita replaces "no pawn-shop lowballs"; Estero "a slice
  of melt value and nothing more"; Fort Myers "most of those storefronts
  melt everything they buy"; Cape Coral replaces "rather than a pawn-shop
  counter" with "rather than a melt counter". ⛔ "pawn-shop" no longer
  appears in any city intro.

**Gate:** `tsc` · lint · **1197/1197 (116 files)** · `npm run build` exit 0 · **76 = 35 EN + 35 ES + 6** · prerendered EN + ES page each with BreadcrumbList + FAQPage JSON-LD and one `<h1>`; "melt-only buyers" present in the homepage HTML, the melt sentence present in the city HTML

**After the owner pushes:** verify `/sell/dont-melt-it` + `/es/...` 200 with
2 JSON-LD blocks and the trail; `curl -s https://naplesestatejewelry.com/ |
grep -c "melt-only buyers"` → 1; a city page carries its sentence; sitemap
count +2; then `npm run indexnow -- --urls=/sell/dont-melt-it,/es/sell/dont-melt-it`
and ONE GSC Request Indexing per locale (quota permitting). Also a GBP post
with the same hook (no phone number in the text).

## 2026-09-03 (evening) — two-file bundle DEPLOYED and production-verified: `/sell/<city>` 500 → 404, footer phone/email separator

Owner: "pushed and deployed." Verified over HTTP minutes later:

- `/sell/nowhere-xyz` and `/es/sell/nowhere-xyz` → **404**, serving the real
  not-found page (`Page Not Found | Naples Estate Jewelry`, `noindex`) —
  was a plain-text 500 this morning.
- `/sell/naples`, `/sell/marco-island`, `/sell/bonita-springs`,
  `/es/sell/cape-coral` → **200** (the `dynamicParams = false` route still
  serves every enumerated city).
- Footer on `/`, `/shop`, `/about`, `/es/faq` now ships
  `404-8505</a> <a href="mailto:info@` — the whitespace text node is live,
  so Google's next read of the footer sees two tokens. The `/shop` snippet
  will keep showing `8505info@` until Google re-crawls (weeks, not days);
  nothing to submit.
- Smoke: `/`, `/shop`, `/sitemap.xml`, `/robots.txt` → 200.

Nothing outstanding from this deploy. Records below are the build story.

## 2026-09-03 — Search Console review after the 09-01/09-02 deploys; 8 indexing requests landed; the two-`.com`-property question answered

Read in the owner's Chrome (`https://naplesestatejewelry.com/` URL-prefix
property unless noted). No app code changed this session.

**Where search stands (28 days to 9/1):** **74 clicks · 1.96K impressions ·
3.8% CTR · average position 31.7** (8/25 audit: 44 · 1.09K · 4% · 36.7).
Homepage 60 clicks / 645 impressions; `/about` 4; `/sell/naples` 1 / 342;
`/sell/marco-island` 1 / 196; `/shop` 1 / 190. Top queries: "naples estate
jewelry" 23 / 82, "estate jewelry naples fl" 2 / 37, "estate jewelry buyers"
**0 / 86**, "custom rings in marco island" 0 / 49. 85 pages and 274 queries
had impressions. Domain property (data only since 8/26): 30 clicks.

**Sitemap:** `/sitemap.xml` submitted Aug 31, **last read Sep 3, 2026,
Success, 204 URLs** — Google already holds the 09-02 guides. The same row
shows in the Domain property (one submission, two views).

**Page indexing** (report stamped **8/27**, so it predates both deploys):
207 indexed / 204 not. Buckets: 128 "alternate page with proper canonical"
(the `/contact?item=` variants — correct), 45 redirects (`.co` → `.com`,
`/en/*`), 13 `noindex` (legal + account pages), 3 404s, 2 robots.txt, 7
"Discovered – currently not indexed" (the seven product URLs requested
08-30 — the report is older than the requests, do not re-request), 6
"Crawled – currently not indexed" (two products crawled Aug 28 plus two
favicon and two font asset URLs — noise). The three 404s are `/oz`, `/$`
and `/&`: Googlebot lifting "…/oz" and "$" out of price text
(`gold-services/page.tsx:135`, `shop/[id]/page.tsx:832`), not real links —
nothing to fix.

**Breadcrumbs enhancement:** 35 valid / 0 invalid, last update 9/1 — before
the sitewide trail deployed; recheck mid-September. Removals: none. Security
& manual actions: none. robots.txt Valid. Crawl stats 12.2K requests / 90 d.

**URL inspection of the 12 owed URLs:**
- ✅ Already indexed, no request needed (Google got there via the sitemap):
  `/es/watch-buyers`, `/es/silver-services/flatware-value`,
  `/diamond-buyers`, `/es/diamond-buyers` — each also reports "Breadcrumbs:
  1 valid item detected".
- ✅ **Requested today, all "Indexing requested":** the six guide URLs
  (`/gold-services/what-is-my-gold-worth`, `/jewelry-appraisal/hallmarks`,
  `/estate-services/selling-inherited-jewelry`, each EN + ES — all
  "Discovered – currently not indexed" via the sitemap; the ES gold guide was
  "URL is unknown to Google"), `/watch-buyers` (Discovered, referred from
  its ES twin), and `/silver-services/flatware-value` ("Crawled – currently
  not indexed", last crawl Sep 2 4:19 PM, Googlebot smartphone, fetch OK).
- One "Oops! Something went wrong… try again later" on the ES inherited
  guide was transient — the retry two minutes later succeeded. ⚠️ The
  REQUEST-AGAIN focus trap fired once and re-submitted the EN gold guide
  (harmless per Google, but it cost a quota unit). 9 submissions went
  through with no "Quota exceeded", so the daily allowance is at least 9.
  The sequence that avoids the trap is in `DECISIONS.md` → *Search Console*.

**`.co` property:** banner "This site is currently moving to
naplesestatejewelry.com"; Settings → Change of address reads "This site is
currently moving"; 34 indexed / 126 not; clicks tapered to 0 from ~8/14.
The move is draining exactly as intended — leave it alone.

**Two `.com` properties — owner asked whether it hurts.** No. Recorded in
`DECISIONS.md`: properties are read-only views, Google's index and ranking
do not know or care how many exist; the Domain property is the superset
(all protocols/hosts) and carries the "Search generative AI: Include"
setting that the URL-prefix property INHERITS; the URL-prefix property holds
the history back to Aug 2. Keep both; read history in the URL-prefix one.

**Domain property recommendation — "1 unused verification token":** the DNS
TXT `google-site-verification=…` token, whose token owner is
`info@naplesestatejewelry.com`. It is "unused" only because that Google
account is not listed under Users and permissions. Checked on the owner's
follow-up question: the sole listed owner on BOTH `.com` properties is
`info@surettesystems.com`, displayed as "Devon Taylor" (a nickname on that
account); `info@naplesestatejewelry.com` is not a user anywhere, it only
owns the TXT token. ⛔ **Do not click REMOVE** — that TXT
record is what verifies BOTH `.com` properties. Optional tidy-up in
`TASKS.md`: add `info@` as an owner so the token is no longer "unused".

**Later the same day — owner asked about sitelinks and the site-name line.**
The label above the URL in a result is Google's **site name**. Ours still
renders as `naplesestatejewelry.com` even though the homepage was crawled at
4:51 AM today and carries the `WebSite` entity, `og:site_name` and a
brand-first title since Aug 15; Google is now also stripping the leading
brand from the title, which means it sees the brand as redundant with its
site line — a connection made, a display not yet flipped. Nothing further to
code; it is re-evaluation timing on a one-month-old `.com` with parked-page
history. Sitelinks: the 09-02 answer stands (algorithmic, brand phrase is a
generic local query, breadcrumbs shipped). Notes in `DECISIONS.md` under the
homepage-title section.

**Later again — Bing Webmaster Tools check, and a production 500 found on the way.**

Bing (owner's Chrome, `naplesestatejewelry.com` property): sitemap last
crawled **9/1, 198 URLs** (Google already has 204) — **resubmitted today**
via Submit sitemap, status "Processing". Home still says "data being
processed, up to 48 hours"; Search Performance, Site Explorer, URL
Submission and Recommendations all "No pages found / No data" — still the
import lag, not an error. `site:` search redirected to junk again (known
trap). URL Inspection results:

| URL | Bing Index tab |
| --- | --- |
| `/estate-services/selling-inherited-jewelry`, `/watch-buyers`, `/es/gold-services/what-is-my-gold-worth` | **Indexed** (each "1 Markup type found") |
| `/gold-services/what-is-my-gold-worth` | not indexed — crawled 9/2 16:03, "Indexing allowed: No" |
| `/jewelry-appraisal/hallmarks` | not indexed — crawled **9/3 01:36**, "Indexing allowed: No" |
| `/sell/naples` | not indexed — crawled 9/2 05:14, "Indexing allowed: No" |
| `/sell/marco-island` | not indexed — crawled **8/20**, "Indexing allowed: No" |
| `/jewelry-appraisal`, `/diamond-buyers` | unchanged since 8/31 10:36 (the 9/1 re-request produced no recrawl) |

🔴 **The 09-01 explanation ("Bing crawled the 404 before the deploy") does
not hold**: `/sell/marco-island` has existed for months and `/hallmarks` was
crawled after both 09-02 deploys, yet both read "Indexing allowed: No".
Checked from here: every one of those URLs returns **200 with no
`X-Robots-Tag` and no robots meta** to a Bingbot user agent, with no
`Accept` header, with `Accept-Language: es`, and as a HEAD request;
`http://` and `www.` 301 once to the canonical; and **Bing's own Live URL
test on `/sell/naples` returned "URL can be indexed by Bing"** at 12:21.
Conclusion recorded in `DECISIONS.md`: Bing's "Indexing allowed: No" on
this property is its *index-selection* verdict for a two-day-old import,
not evidence of a `noindex` we serve. Re-requested all six (gold guide,
hallmarks, `/sell/naples`, `/sell/marco-island`, `/jewelry-appraisal`,
`/diamond-buyers`) — each "Success: URL submitted". Recheck ~09-10; if the
crawl dates refresh and the verdict is still "No", the next step is the
Netlify request log filtered to Bingbot, not more code.

🔴 **Found while probing: an unknown city slug returned a plain-text 500,
not a 404.** `curl https://naplesestatejewelry.com/sell/nowhere-xyz` → **500
"Internal Server Error"** (EN and ES); `/shop/<bad>` and `/gold-services/<bad>`
404 correctly. `sell/[city]/page.tsx` already calls `notFound()` for an
unknown slug, but the route is fully static with `generateStaticParams`, and
on Netlify's Next runtime the on-demand render of an unlisted param
surfaced as a 500. **Fix STAGED (not deployed):** `export const dynamicParams
= false;` in `sell/[city]/page.tsx` — every city is enumerated, so unknown
slugs now 404 without rendering. Gate: `tsc` · lint · **1197/1197 (116
files)** · `npm run build` exit 0 · `.next/prerender-manifest.json` shows
`/[locale]/sell/[city] → fallback: false` with 12 city pages prerendered.
⚠️ Bundle it with the next deploy (owner pays per deploy); verify after
with `curl -I https://naplesestatejewelry.com/sell/nowhere-xyz` → 404.
Not related to Bing's verdicts (real city URLs never 500).

**Pre-deploy ask — the Google snippet's run-together
"(239) 404-8505info@naplesestatejewelry.com" (seen on the `/shop` result).**
Root cause found in the served HTML: `SiteFooter.tsx` renders the phone
anchor and the email anchor as siblings on separate JSX lines, and JSX
drops that newline, so production ships `…404-8505</a><a href="mailto:…`
with **no whitespace between two inline elements**. The flex column stacks
them visually, but a text extractor sees one word. Google keeps block
boundaries (the snippet did print "appraisals. (239)…") and only merges
abutting inline elements, which is exactly this pair. The 08-15 note that
blamed "Google concatenating structured-data fields" was wrong — the JSON-LD
was never involved. **Fix STAGED (same bundle):** an explicit `{' '}` text
node between the two anchors in `SiteFooter.tsx`. Whitespace-only text runs
are not rendered inside a flex container (CSS Flexbox §4), so the footer is
pixel-identical; confirmed in the prerendered HTML as `404-8505</a> <a
href="mailto:`. Gate re-run on the two-file batch (city `dynamicParams` +
footer): `tsc` · lint · **1197/1197 (116 files)** · build exit 0. Google
re-reads the footer on its own schedule — expect the snippet to correct
itself over the following weeks, not on deploy day. The `/shop` result
used the footer because the query matched that sentence; the page's own
meta description is unchanged.

**Owner follow-up — `info@naplesestatejewelry.com` added as Owner on both
`.com` properties** (owner asked, after confirming it has no ranking effect:
Search Console permissions are access control and alert routing only).
Both Users pages now list two Owners, both Verified, and "Unused ownership
tokens (0)". Continuity: the business's own Workspace account now controls
its Search Console alongside `info@surettesystems.com`.

**Housekeeping:** deleted the stray `next-app/scripts/__pycache__/`
(orphaned `.pyc` of a script no longer in the tree) and added
`__pycache__/` + `*.pyc` to `next-app/.gitignore`.

## 2026-09-02 (end of night) — phone-editor batch DEPLOYED and production-verified

Owner: "pushed and deployed successfully, update docs and end session."
Verified over HTTP: `/`, `/shop`, the bracelet product page 200; `/admin`
307 (login); `Permissions-Policy: camera=(), microphone=(self), …` live;
the deployed CSS chunk carries `.product-editor-dock[data-hidden=true]`
and `.product-editor-more-button` with zero overlay/spacer residue. The
batch had passed the owner's own Safari review over the LAN dev server
before the push (`http://desktop-ssfdjdu.local:3007`, with `nip.io` and
the `.local` name added to the Turnstile widget). Owner spot-checks
against production are listed in `TASKS.md`. Staging equals source. The
dev server is stopped.

## 2026-09-02 (end of night) — Smart Listing Assistant microphone was blocked by our own Permissions-Policy header (FIXED, in the same push)

Owner (desk Chrome): "Microphone access was denied. Check your browser
permissions and try again." with no prompt ever shown. Cause: the site
sends `Permissions-Policy: … microphone=() …` on every response — in
`next.config.ts` (dev) AND root `netlify.toml` (production) — which
forbids microphone use in every document, so the Web Speech API
(`SpeechRecognition`, used by tap-to-talk) fails immediately with
`not-allowed`; that is the branch that prints this notice. Changed to
`microphone=(self)` in BOTH files (the two-file header rule; camera and
geolocation stay off). ⚠️ Still true after the fix: browsers only grant the
mic in a **secure context** — production (https) and `localhost` — so the
LAN dev URL over plain http (`desktop-ssfdjdu.local:3007`) will keep
denying it; test voice on `http://localhost:3007` at the desk or on
production after deploy. This may also be the long-open "tap to talk says
listening but no text lands" note in the assistant memory.

**Q: can the assistant change an EXISTING listing?** Yes by design: the
AI panel is not gated on `isNew`; "Generate Listing" applies every
non-null field the model returns as an unconditional overwrite of the 19
AI-scoped fields (never status/location; weight only when stated;
internal notes untouched) with "Undo AI Fill" as the safety net. ⚠️ Gap
worth knowing: Spanish is translated at save time ONLY for EMPTY Spanish
fields, so regenerating the English of a listing that already has Spanish
leaves the OLD Spanish in place (title/description mismatch) unless the
Spanish fields are cleared first. **Owner chose option (b) → BUILT:** in
`handleSave`, a Spanish field (title / description / public notes) is now
translated when it is empty OR when its English counterpart changed
during this edit while the Spanish itself was left untouched (compared
against `originalRef`). Spanish the admin edited by hand in the same
session is never overwritten. This also lifts the old `isNew &&` gate —
existing listings are translated on save too, which they never were
before (only the manual "Regenerate Missing Spanish" covered them).
Failure stays non-blocking. Gate re-run green (1197/1197 · 74 = 34/34/6).

## 2026-09-02 (late) — phone preview WORKING; option B passed the owner's Safari review; option C (hide-on-scroll) BUILT on top for the same review (NOT deployed)

**Phone preview, resolved.** The owner's phone could not reach
`10.0.0.208.nip.io:3007` while the raw IP `10.0.0.208:3007` loaded — so
the LAN path was fine and the failure was name resolution for a public
name pointing at a private address (iCloud Private Relay or router
DNS-rebind protection; not diagnosed further). Fallback that worked: the
PC's mDNS name **`desktop-ssfdjdu.local`** (resolves on the LAN itself;
verified `ping -4` → 10.0.0.208). Added to the Turnstile widget (driven in
the owner's Chrome: now **4 of 10** hostnames — `localhost`,
`naplesestatejewelry.com`, `nip.io`, `desktop-ssfdjdu.local`) and to
`allowedDevOrigins` (`*.local`, `desktop-ssfdjdu.local`); dev restarted.
⚠️ Safari mangled the typed URL; the tapped link
`http://desktop-ssfdjdu.local:3007/account/sign-in` worked. Sign-in
completed on the phone, so the Turnstile hostname add is proven.

**Option B on the owner's Safari — PASSED:** "the edit listing page is
scrollable with all the accordions compacted"; ⋯ sheet, no-zoom fields,
Add Product and Cancel all confirmed ("everything else works"). Owner's
one note: the row is static — by design in B — and they asked for
**option C** on top.

**Option C built (`AdminShell.tsx` + `globals.css`, phones only):** the
compact row collapses on scroll-down (`max-height` → 0, paddings/border
0, slide + fade; `overflow: hidden` only while hidden so the ⋯ sheet is
never clipped) and returns on ANY of: scroll up · at the top · a finger
dragging downward over the form (native passive touch listeners on the
body — works even when nothing is scrollable) · **1.2s after a hide that
left nothing to scroll** (the exact "never comes back" case) · opening the
⋯ sheet (which also pins the row open). 300ms lock after each toggle;
handler no-ops at ≥ 768px. Gate: `tsc` · lint · **1197/1197 (116
files)** · build exit 0 · 74 = 34/34/6 · built CSS carries the collapse
rule. ⛔ Verified on the owner's Safari only when the owner says so — see
`TASKS.md`.

**Option C, owner's first Safari pass (same night):** "briefly let me
scroll and the save menu started to disappear, then when I quickly hit
the bottom of the page the save menu seemed to lock onto the rest of the
page and only sometimes hides itself now… sporadic"; and "the regenerate
missing spanish button should hide along with the rest of the lower save
menu." Two fixes: (1) the Spanish bar (a separate in-flow footer between
the form and the action row) now carries the same `data-hidden` and both
bars share one `.product-editor-dock` class that collapses together;
(2) a **finger-direction hide** — `touchmove` with the finger moving UP
by 24px while the body still has overflow hides the dock — because at the
bottom of the form no further scroll event can fire, so a scroll-only hide
rule could never trigger there ("locks onto the page"). The show side is
unchanged (scroll up · top · finger down · idle when nothing scrolls · ⋯).
Gate re-run green (1197/1197 · build 74 = 34/34/6 · built CSS has the
`.product-editor-dock[data-hidden=true]` rule). Owner re-review pending.

**Third pass (same night):** owner — "regenerate missing spanish still
doesn't hide" and "the save menu hides for a moment and then
automatically pops back up." (a) The Spanish bar collapses to 0px in a
Chromium replica with the shipped attribute and the source carries it
(two `data-hidden` sites), so the phone was on the previous JS bundle —
Safari must be reloaded after a code change, not just re-opened. (b) The
pop-back was the 1.2s idle timer doing its job on a short form — correct
mechanically, wrong as UX. Replaced by a guard in the setter: **the dock
never hides unless at least its own height (+24px) of content remains
below the fold**, so ducking always reveals something and nothing needs
to pop back; the idle timer stays as a safety net only. Gate re-run green
(1197/1197 · build 74 = 34/34/6).

**Fourth pass — the phone WAS on fresh code (the chevron fix worked), so
"Spanish never hides / hides then pops right back" was a real bug, not
a stale bundle.** Reading the handler again: (1) the short-form guard
measured the TOTAL scroll range, not the room BELOW the current position
— sitting near the bottom, the dock hid, the grown area re-clamped
`scrollTop`, and that clamp arrived as an "up" scroll that showed the
dock again; (2) the 300ms lock was shorter than the 220ms collapse plus
the layout/scroll events it emits; (3) iOS rubber-bands past the bottom
and springs back — a negative delta that is not the user. Fixes: guard on
`scrollHeight − clientHeight − scrollTop`; lock 450ms; treat any position
at/past the bottom as no movement. The Spanish bar "never hiding" was the
same pop-back seen on a smaller element. Gate re-run green.

**Fifth pass — owner: "the regenerate missing spanish button is still
always visible… remove it from where it's at and fold it into the ⋯
extras."** Done: on phones the button is a ⋯ sheet item (same disabled
logic and label); the Spanish bar carries `data-desktop-only` unless a
result notice is showing, so on a phone it appears only to display that
notice, then goes away. Desktop unchanged. CSS: the desktop-only rule now
also matches `.product-editor-dock[data-desktop-only]` and its
descendants. Gate re-run green. ⚠️ The dev server was serving the OLD
selector text while the build had the new one (documented Turbopack
trap) — the phone review runs against dev, so it was restarted with
`.next/dev` cleared and the rule CSSOM-verified at 375px; the owner then
confirmed "it's fixed now" after closing and reopening the Safari tab.

**Sixth pass — owner: the "Dashboard / Edit listing / ✕ Close" header is
too tall on mobile.** Phones now get one slim line: eyebrow hidden
(`max-md:hidden` on a `<p>` — no unlayered display rule to fight),
title `text-lg`, `px-4 py-2.5`, `items-center`; desktop keeps the eyebrow,
`text-3xl` and the original padding via `md:` variants. Gate re-run green.

**Side issue from the same phone session — row action menu "partially
blocked in some instances" (screenshot: the Edit/Duplicate/Pad/… menu
under the products table's header row).** Cause: the menu was `position:
fixed; z-50` but rendered INSIDE the actions `<td>`, which is `sticky`
with its own z-index — a stacking context — so the sticky header (z-40),
the totals footer (z-30) and the frozen columns could paint over it. Fix:
the backdrop + menu now `createPortal` to `document.body` at z-190/z-200
(above the fullscreen mobile table at z-100); positioning was already in
viewport coordinates, so nothing else changed. Gate re-run green.

**Follow-up (owner, phone): "I can't re-close the menu; tapping the
chevron again opens the product preview."** iOS Safari does not
synthesize `click` for a plain `<div>` when the listener is delegated to
`<body>` — which is exactly where the portal put the backdrop — so taps on
it produced no close and fell through to the row title underneath
(`openProductActions`). Fix: `cursor-pointer` on the backdrop (the
documented iOS requirement) + `touch-action: manipulation`. ⛔ Deliberately
NOT closing on pointerdown/touchend: removing the backdrop before the
tap's click is dispatched sends that click to whatever is underneath —
the same fall-through. Gate re-run green (1197/1197 · 74 = 34/34/6).

**Second follow-up — still "tap the arrow again → item options modal".**
The real mechanism, found by reading the row: `<tr
onClick={handleProductRowClick}>` opens the product actions modal for any
click whose target is NOT `a, button, input, …, [role=menuitem]`. A React
portal still bubbles through the REACT tree, so the backdrop's click
(a plain `<div>`) reached the row handler after closing the menu. Before
the portal the backdrop was covered by sibling cells, so taps hit the
chevron button (ignored by the handler) instead — which is why this never
showed. Fix: `event.stopPropagation()` on the backdrop click and on the
menu container. Rule recorded in DECISIONS. Gate re-run green.

## 2026-09-02 (late, after the revert) — option B BUILT: compact action row on phones + 16px editor fields; LAN phone preview wired (NOT deployed — owner reviews on the phone first)

Owner: "go with option B, and then set up the server/preview so I can
open the preview on my mobile with the typical ipaddress:port config…
I didn't push the revert yet." So the revert and option B travel together
in the next push, and — for the first time in this saga — the owner
reviews the change on the actual Safari BEFORE it is deployed.

**Option B (`AdminShell.tsx`, action row of the editor):**
- Phones (`< 768px`): ONE row — `Cancel` · `Save` · `Save & Close` (gold,
  `flex-1`) · `⋯`. The ⋯ opens a sheet directly above the row (inside the
  modal, `position: absolute; bottom: 100%`) with `Clone` (edit only),
  `Undo`, `Save + Add Another`. Row height ≈ 60px + safe-area, versus the
  160–190px 2×3 grid. **In flow, never an overlay; no scroll handling.**
- Desktop (`≥ 768px`): the full row as before; the ⋯ button and sheet do
  not exist there.
- The clone handler moved out of the button into `cloneListing()` so both
  surfaces share it; `editorMoreOpen` state resets in `closeModal()`.
- New icon `more_horiz` → Lucide `Ellipsis` in `AppIcon.tsx` (an unknown
  name renders NOTHING by design, and the icon-integrity test guards it).
- Visibility is done with **unlayered data-attribute CSS**
  (`[data-desktop-only]`, `[data-phone-only]`), not `max-md:hidden`: the
  pills' own unlayered `display` beats a layered Tailwind utility, and a
  375px replica showed all six buttons until this was rewritten.

**Zoom (`globals.css`):** `.product-editor-modal :is(input, select,
textarea) { font-size: 1rem }` under `(hover: none)` — the one layer that
stops iOS tap-to-zoom and cannot touch scrolling. No viewport lock, no
touch guards.

**LAN phone preview:** Turnstile hostnames must be FQDNs (Cloudflare docs,
fetched), so `http://10.0.0.208:3007` cannot complete a fresh sign-in;
`10.0.0.208.nip.io` resolves to the LAN IP (verified with nslookup) and the
dev server answers under that host. Added `*.nip.io` +
`10.0.0.208.nip.io` to `allowedDevOrigins` in `next.config.ts` (dev-only),
and the PUBLIC Turnstile site key to `.env.local` (same value as Netlify;
the dev server logged `Reload env: .env.local`). ⚠️ Owner action required
once: add `nip.io` to the Turnstile widget's hostnames in the Cloudflare
dashboard (subdomains are covered automatically), then sign in on the phone
at `http://10.0.0.208.nip.io:3007/account/sign-in`. Firewall rule "Next dev
3007 (LAN)" exists (Private profile; the Ethernet profile IS Private). The
dev server had died mid-session (no listener on 3007) and was restarted.

Gate: `tsc` · lint · **1197/1197 (116 files)** · build exit 0 · 74 =
34/34/6 · built CSS carries the option-B rules. Pane replica at 375×812:
16px input confirmed; row fit re-checked after the visibility fix.

## 2026-09-02 (late) — phone listing-editor batch REVERTED to the pre-batch state; audit + plan written instead of a fifth guess

Owner, after follow-up 3 went live: "still not working… on Chrome on my
iOS mobile it works, but most of the lower menu bar is hidden behind
Chrome's menu panel at the bottom… on Safari it's all wonky — sometimes I
can scroll and the bar hides, but then it never comes back… **revert any
major changes we did and bring us back to the start, then enter a deep
dive audit to plan out a fix rather than guessing.**"

**Reverted (all of the 2026-09-02 editor batch and its three follow-ups):**
`src/app/[locale]/admin/layout.tsx` (viewport lock) DELETED;
`src/lib/__tests__/admin-mobile-editor.test.ts` DELETED; the editor block
at the end of `globals.css` (16px touch inputs, `touch-action`,
`overscroll-behavior`, every Save-row rule) REMOVED; `AdminShell.tsx` back
to the pre-batch scroll-lock effect (no document-level touch listeners),
no `onScroll`, no footer ref/`data-hidden`/class, no
`--editor-footer-h`, no `useLayoutEffect` import. The editor is now
byte-for-byte the layout that worked on the owner's phone for months.

**Kept:** the thumbnail-rail `scrollLeft` fix in `ProductImageGallery.tsx`
+ its guard test (separate concern, production-verified at 1920/2100).

Gate on the reverted tree: `tsc` clean (after the build regenerated
`.next/types` — the first run failed only on the stale validator entry for
the deleted layout) · lint clean · **1197/1197 tests across 116 files**
(= the 1195 pre-batch baseline + the 2 rail-fix guards) · build exit 0 ·
**74 = 34/34/6** · built CSS carries none of the editor-batch rules.

**Why the follow-up-3 report matters for the plan (recorded, not acted
on):** (a) "the bar hides then never comes back" is explained by the
in-flow collapse itself — with every accordion collapsed, hiding the row
grew the scroll area until the content FIT, so no scroll event could ever
fire again and the only "show" triggers were scroll events; the Chromium
replica even showed `scrollable: false` in that state and it was not read
as the defect it was. (b) "Chrome iOS works but the bar is behind Chrome's
bottom panel" is almost certainly independent of the batch: the modal is
`h-svh`, and Chrome iOS's bottom toolbar overlaps the layout viewport in
a way `svh` does not exclude — the same class of problem `--app-vh` was
introduced for on the public site (`ViewportHeightToken`). (c) Every
Chromium measurement this session — pane replicas, the real editor in the
owner's desk Chrome — passed while Safari failed; the failing engine was
never measured. The audit and plan: `features/admin-listing-editor-mobile.md`.

## 2026-09-02 (night, follow-up 3 — REVERTED, see above) — editor STILL locked on Safari mobile with the `::after` spacer LIVE: the Save row goes back IN FLOW and hides by collapsing (BUILT, gated, staged — deploy owed)

Follow-up 2 was verified live (production CSS carried the `::after` rule)
and the owner reported "still exactly like it was… only when all
accordions are collapsed I can't scroll down to reach Facebook."

**Decision: stop chasing which Safari quirk discards the reserved space.**
Three overlay variants (absolute row + body `padding-bottom`, then a
14rem fallback, then a `::after` flex-item spacer) all left the collapsed
editor unscrollable on the owner's phone while every Chromium measurement
— the in-app pane replica AND the real editor in the owner's Chrome at
500×715 — looked healthy. The pre-batch geometry (row in normal flow
below the scroll area) worked on that phone for months, so the row is
back in flow and the hide is a COLLAPSE instead of an overlay:

- `globals.css` (phones only): `.product-editor-footer { flex: none;
  max-height: calc(var(--editor-footer-h, 20rem) + 2px); overflow: hidden;
  transition: max-height, transform, padding }`; `[data-hidden='true']`
  → `max-height: 0`, paddings and top border to 0 with `!important` (the
  row carries inline safe-area padding, and with `box-sizing: border-box`
  a max-height cannot go below padding), small `translateY`. No
  `position: absolute`, no `::after`, no body padding — nothing is ever
  under the row.
- `AdminShell.tsx` scroll handler: hiding GROWS the scroll area by the
  row's height and showing shrinks it, so (1) events within 300 ms of a
  toggle are ignored (the browser re-clamps `scrollTop` when the area
  changes and that emits a scroll event), and (2) the "show at the end"
  rule is gone — in flow, hiding already exposes the last field, and
  show-at-end would oscillate (show → shrink → not at end → hide → grow →
  at end…) under a resting thumb. Returns on any upward nudge or at the
  top.
- Guard test rewritten accordingly (asserts no absolute/`::after`/padding,
  the collapse rules, the toggle lock, and no `atEnd`).

Deviation from the approved mockup: the row no longer forces itself
visible at the very bottom of the form (a small scroll-up brings it back).

Gate: `tsc` · lint · **1203/1203 (117 files)** (+1 guard) · build exit 0 ·
74 = 34/34/6 · built CSS has the collapse rules and no overlay/spacer rules.
Replica in the pane at 375×812: hidden → row height 0 and the body grows
by the row's height; shown → restored. Safari is the owner's check.

## 2026-09-02 (night, follow-up 2) — editor STILL locked on Safari mobile: the reserved space must be a flex item, not padding (superseded by follow-up 3)

Owner, on Safari mobile with follow-up 1 LIVE (verified: production CSS
carried `touch-action: manipulation` and the 14rem padding rule): "still
can't scroll down… can't reach the Facebook accordion unless I expand an
upper accordion first… once I close it, the window locks again."

**That last clause is the diagnosis:** the lock tracks CONTENT HEIGHT, not
touch handling. With every accordion collapsed the body is shorter than
the scroller, nothing scrolls, and the last accordions sit under the
overlaid Save row. The bottom padding that was supposed to reserve that
space is `padding-bottom` on a `display: flex; flex-direction: column;
overflow-y: auto` element — and **Safari (incl. iOS) discards the
block-end padding of a flex-column scroll container**. Chrome honours it,
which is why the real-editor measurement in the owner's Chrome (padding
176px, scrollable) and the pane replica both looked healthy. Follow-up 1's
`touch-action` change was correct hygiene but not the cause.

**Fix:** the reserved space is now a real flex item —
`.product-editor-body::after { content: ''; flex: none; height: calc(1rem +
var(--editor-footer-h, 14rem)) }` — which every engine counts in
`scrollHeight`. The body's `padding-bottom` rule is gone (guard test
asserts both). No JS change; the layout-effect measurement and the 14rem
fallback still feed the var.

Gate: `tsc` · lint · **1202/1202 (117 files)** · build exit 0 · 74 =
34/34/6 · built CSS has the `::after` rule and no `padding-bottom` on the
body. Replica in the pane at 375×812 re-run (Chromium counts both forms,
so it only proves the rule applies; Safari is the owner's check).

## 2026-09-02 (night, follow-up) — phone editor could not scroll on iOS Safari: touch-action + padding timing (superseded by follow-up 2 for the scroll lock; the `manipulation` change stands)

Owner, on **Safari mobile** after the deploy: "when I first open [Edit
item] the entire page is locked and I can't scroll at all to see the lower
accordions… the lower save menu bar is locked too… after I open an
accordion it unlocks." Vertical scrolling must always work; only
horizontal is unwanted; may affect Add Product too.

**Diagnosis.** Measured the REAL editor on production (old code) in the
owner's un-maximised desk Chrome at 500×715 (`< 768px` layout): body
`scrollHeight 777 > clientHeight 550`, padding-bottom 176px applied,
`--editor-footer-h: 160px` set, programmatic scroll moved — the geometry
was fine in Chrome. So the lock was iOS touch handling: the modal carried
`touch-action: pan-x pan-y`, and WebKit is unreliable about nested
overflow scrollers under `pan-*` values on an ANCESTOR until a layout
change re-evaluates it — which is exactly what opening an accordion does.
(The products table uses `pan-x pan-y` on the scroller ITSELF and works —
consistent with the ancestor-only failure.) The row "locked" because no
scroll events ever fired.

**Fix (two layers, both cheap):**
1. `.product-editor-modal { touch-action: manipulation }` — every scroll
   gesture allowed, double-tap zoom off; pinch is still cancelled by the
   non-passive two-finger `touchmove` guard + `gesturestart`.
2. The Save row's height now reaches CSS as a DOM write in a
   **`useLayoutEffect`** (`modal.style.setProperty('--editor-footer-h', …)`,
   then a ResizeObserver) instead of a ResizeObserver → React state
   round-trip, so the first painted frame already has the bottom padding;
   and the CSS fallback went from `0px` to **`14rem`** so the padding exists
   even before JS. This closes the other way the editor could trap content
   (all accordions collapsed → content just short of scrollable, last
   accordions under the overlaid row).

**Verified:** replica of the editor (same classes, 8 collapsed panels,
6-button row) in the pane at 375×812 — fallback-only: padding 240px,
scrollable; measured var: 87px of travel, last panel clears the row at
the end; hidden state translates the row fully offscreen;
`touch-action: manipulation` computed. Gate: `tsc` · lint · **1202/1202
(117 files)** · build exit 0 · 74 = 34/34/6 · built CSS carries
`manipulation`. ⛔ The real thing is still owner-verified only (Safari
mobile, behind login) — see `TASKS.md`. The editor opened for measurement
in the owner's Chrome was closed via ✕ Close → "Close"; nothing saved.

## 2026-09-02 (late night) — editor + thumbnail-rail batch DEPLOYED and production-verified

Owner pushed. Verified over HTTP: `/`, `/shop`, `/es/shop`, the bracelet
product page 200; `/admin` 307 (login) as designed; the deployed CSS chunk
carries all three editor rules (16px touch inputs, `touch-action`, the
`data-hidden` footer transform). Verified behaviourally in the pane at
1920×983 against production: lightbox 144 → 216 → 288 → 360 with the scroll
position never dropping toward 0 (the pre-fix signature), page rail 360 →
432 → 504. Still owner-side, not provable from here: the phone editor
(behind login) and a real-click pass on the 1920px computer.

## 2026-09-02 (late night) — thumbnail rail "fast total cycle" on wide monitors FIXED (build record)

Owner: in the product lightbox, clicking the arrow made the thumbnail strip
"do a really fast total cycle instead of just progressing once". Could not
be reproduced in the in-app pane (368–1280px), in the owner's desk Chrome
(reduced motion → instant jumps), or with scripted clicks — **it reproduced
only with real clicks on the owner's OTHER computer, a 1920px display,
against production**, with a `scrollLeft` setter monitor injected via the
Chrome extension: every click logged `0 1 3 7 46 … 1008`, i.e. the strip
started from **0** each time and eased across the whole rail.

**Root cause** (`fitWholeThumbnailCards`, `ProductImageGallery.tsx`): the
fit clears the track's inline width to re-measure its parent. For that one
layout the track is as wide as its content (26 cards ≈ 1880px). On a screen
wider than that the track has no overflow, and the browser **clamps
`scrollLeft` to 0** and does not restore it when the snapped width comes
back. `positionThumbnailPair` then reads `startLeft = 0`. Narrower windows
always overflow (no clamp) and reduced-motion machines use the `auto`
branch (no visible sweep) — which is exactly why it hid from every earlier
check. The page rail (`max-w-[calc(100vw-8rem)]`) hits the same clamp from
~2008px and was fixed by the same change.

**Fix:** read `scrollLeft` before the width is cleared, restore it after the
snap (+ a source guard, `product-gallery-fit-scroll.test.ts`). Verified in
the pane at 1920 (lightbox: 144 → 216 → 288 → 360, wrap still one eased
card + instant reset) and at 2100 (page rail: same). Pre-fix at 1920 the
pane showed the 0-start sweep, so the reproduction is real, not theoretical.

Gate: `tsc` · lint · **1202/1202 tests across 117 files** · build exit 0 ·
74 = 34/34/6. ⚠️ A separate, legitimate behaviour was noticed on the way:
if the visitor wheel-/trackpad-scrolls the strip away from the active pair
and then clicks the bar, the strip eases back the whole distance (~480ms).
Left as is — it is the user's own scroll being honoured — noted here in
case it is ever reported.

**Traps for whoever measures this next:** (1) a Chrome tab with
`visibilityState: hidden` runs no `requestAnimationFrame` and clamps
`setTimeout` to 1s — a rAF-driven animation looks like an instant jump and
a sampling loop returns one reading; check visibility before believing
either. (2) `.click()` and real mouse clicks behaved identically here, but
the two Chromes did not: one had OS-level reduced motion. Record
`matchMedia('(prefers-reduced-motion: reduce)')` with every measurement.
(3) The bug was width-gated; always test the widest display the owner
actually uses, not the pane's default.

## 2026-09-02 (night) — phone listing editor: zoom lock + hide-on-scroll Save row (BUILT, gated, NOT deployed — owner phone check owed)

Owner, from their phone: the Add/Edit listing window could be zoomed by
accident, then panned sideways, with the Save row a mis-tap away while
zooming back out; and they wanted the bottom button row to duck on
scroll-down and return on scroll-up "like popular mobile sites". Mockup
approved ("approve the look, go ahead and build all three").

**Root cause of the zoom:** not a pinch. `.form-field` is 14px
(`globals.css`), and iOS Safari auto-zooms the page on focus of any input
under 16px. Three layers, because iOS ignores `user-scalable=no`:

1. NEW `src/app/[locale]/admin/layout.tsx` — passthrough layout exporting a
   `viewport` with `maximumScale: 1, userScalable: false` for `/admin/*`
   only. Public pages keep the zoomable default (accessibility).
2. `globals.css`: `.product-editor-modal :is(input, select, textarea)` →
   `font-size: 1rem` under `@media (hover: none)`; unlayered so it beats a
   Tailwind `text-xs`. `.product-editor-modal { touch-action: pan-x pan-y;
   overscroll-behavior: contain }` — scroll yes, pinch and double-tap no.
3. `AdminShell.tsx`, inside the existing body-scroll-lock effect: native
   non-passive `touchstart`/`touchmove` listeners cancel any two-finger
   move, plus Safari's `gesturestart`. (React's own touch handlers are
   passive, so this cannot be a JSX prop.)

**Save row (phones only, `< 768px`):** `.product-editor-footer` is
`position: absolute; bottom: 0` inside the (now `relative`) modal and
translates `110%` down when `data-hidden="true"`; the body's
`padding-bottom` is `1rem + var(--editor-footer-h)`, measured by a
ResizeObserver (the row is 5 buttons on New, 6 on Edit). Direction comes
from the modal body's `onScroll`: hide after 12px down, show on 4px up,
always shown at either end; 4px dead-band. `prefers-reduced-motion` drops
the transition. Desktop is untouched — the row stays in normal flow.

**Gate:** `tsc` clean · lint clean (one `react-hooks/set-state-in-effect`
fixed by moving the reset into cleanup and letting `observe()` deliver the
first measurement) · **1200/1200 tests across 116 files** (+5, NEW
`src/lib/__tests__/admin-mobile-editor.test.ts` — source guards for all
three layers, the footer wiring, and that the public layouts carry NO
viewport lock) · build exit 0 · **74 = 34 EN + 34 ES + 6**.

⚠️ **Dev-server trap hit exactly as documented:** after the CSS edit, a
CSSOM walk on the running dev server found NONE of the new rules while the
production bundle carried all three. `preview_stop` → clear the contents
of `.next/dev` → `preview_start` fixed it; all seven rules then served.

⛔ **Not verified in a browser.** The editor is behind admin login (no
credential entry from here; the sign-in page's Turnstile also crashes the
Browser pane). Owner test on the phone at `http://10.0.0.208:3007/admin`
is the verification — see `TASKS.md`. Deploy is HELD to bundle with
whatever comes next (owner pays per Netlify deploy).

## 2026-09-02 (evening) — breadcrumb batch DEPLOYED + production-verified

Owner pushed; verified over HTTP: 55 URLs (every sitemap page ×2 locales,
a city page, a product page) each carry exactly one visible trail and one
BreadcrumbList with identical names; homepage has neither and no
`alternateName`. Chrome screenshots of four live pages match the mockup.
No submissions needed.

## 2026-09-02 (afternoon) — sitewide BreadcrumbList schema + JewelryStore aliases dropped (sitelinks question)

Owner: "does our site show up in search like this [competitor with
sitelinks]? … if it doesn't, how can we make it?" then "go ahead with the
breadcrumbs and drop the aliases."

1. **Assessment** (from the owner's incognito screenshot; Chrome needed a
   browser pick, so it was not used): we are the first organic result on
   "naples estate jewelry" but as one row. Sitelinks are algorithmic, shown
   for navigational queries; the brand phrase is generic (ads + Yelp lists
   around us), and brand-search history is short. Controllable inputs:
   hierarchy/breadcrumbs, one unambiguous name. Site name, `WebSite`
   schema, `og:site_name`, titles, nav were already right.
2. **Breadcrumb schema sitewide.** NEW `src/lib/breadcrumb-ld.ts` (+3
   tests) and `src/components/BreadcrumbJsonLd.tsx`; scripted insertion
   (with per-file anchor assertions; CRLF/LF mixed in the tree) into 11
   standard pages, the shop list renderer (both return sites), and
   `LegalPolicyPage` via a new `path` prop passed by the six sitemap legal
   pages; `shop/[id]` crumb names localized. 10 → 26 pages with
   BreadcrumbList; homepage, `/unsubscribe`, `shop-modern` deliberately
   without. Schema-only — no visible breadcrumb bar (layout change, would
   need a mockup).
3. **`alternateName` removed** from the JewelryStore schema in
   `[locale]/layout.tsx` (was "Naples Jewelry Buyers", "Naples Gold &
   Silver Buyer").
4. **Gate:** `tsc` · lint · **1195/1195 across 115 files** · build exit 0 ·
   74 = 34/34/6 · prerendered-HTML scan of every sitemap page ×2 locales:
   46/46 BreadcrumbLists parse with correct positions, prefix, and final
   URL; `alternateName` absent from the built HTML.
5. **Visible breadcrumb trail added the same afternoon** (owner: "should we
   do the follow up now? remember I pay for every deploy" → held the deploy;
   mockup shown with the real tokens → "approve the look, include product
   pages, go ahead"). NEW `src/components/BreadcrumbTrail.tsx` (+
   `BreadcrumbTrailFromLd`), placed above the eyebrow of the opening
   section on all 26 sitemap pages + product pages via scripted insertion
   with per-file anchor assertions (11 helper pages hoist their crumbs into
   one `const` feeding both schema and trail; 9 template pages + the
   product page feed their hand-written LD object; contact = slim centered
   strip at the top of `<main>`; shop list = top of its container; legal =
   inside the header card via `LegalPolicyPage`). Tone dark/light per hero,
   centered where the hero is centered. Verified in the owner's Chrome on
   the dev server: 10 desktop pages (dark, light, centered, legal, shop
   list, product, ES, free-evaluation kicker) and at 375 px in the preview
   pane (two-line wrap, no horizontal overflow). Final gate: `tsc` · lint ·
   1195/1195 · build exit 0 · 74 = 34/34/6 · prerendered scan 58/58 pages
   carry exactly one trail + one schema with identical names, trail placed
   between `<main>` and `<h1>`, homepage none.

## 2026-09-02 — guide batch DEPLOYED + production-verified; IndexNow 200 for all six

Owner: "pushed and deployed, verify production and run the indexnow push."
Six guide URLs 200 with 3/3 JSON-LD and every owner-corrected string;
parent links live ×2 locales; sitemap 200 `<loc>` with the guides at
`2026-09-02` / 0.6; `npm run indexnow -- --urls=<six>` → **200 OK for 6**.
GSC Request Indexing still quota-bound (12 URLs owed). Owner also asked,
mid-task, to use their real Chrome rather than the in-app Browser pane for
browser work — recorded as a standing preference.

## 2026-09-02 batch (built the night of 09-01) — three SEO guide pages; watch/logo batch confirmed LIVE

Owner: "pushed and deployed, verify production (especially that we have the
correct logo now) then start the gold-worth pilot and all the rest of the
recommended guides."

1. **Production verified** (HTTP, minutes after the push): JSON-LD `logo`
   is the octopus on `/`, `/es`, `/sell/naples`; `/logo.png` 301 →
   `nav-logo.webp`; old `logo.webp` 404; `/watch-buyers` ×2 200 with 3/3
   JSON-LD; sitemap 194; ES footer 25/26; `npm run indexnow` for the two
   watch URLs → 200 OK.
2. **Three guide pages ×2 locales** — the "deploy first, then guides"
   recommendation carried out: `/gold-services/what-is-my-gold-worth`
   (karat purity table, not-gold marks, weight × purity × spot with the
   `/sell` worked example, when a piece beats melt),
   `/jewelry-appraisal/hallmarks` (gold / silver / plate marks, magnet test
   and its limits, how the shop settles it — touchstone + electronic, XRF
   referred out — and the standing "no written insurance appraisals" line),
   `/estate-services/selling-inherited-jewelry` (four things not to do,
   how to sort, what an executor needs, one evaluation not five; legal
   questions deferred to the family's attorney). All on the
   `/silver-services/flatware-value` template with FAQPage + BreadcrumbList
   schema and a clay mark (`goldbar` / `microscope` / `heirloom`).
3. **Wiring:** sitemap +3 (0.6, monthly), `CONTENT_LAST_MODIFIED` →
   2026-09-02; guide-link lines on `/gold-services`, `/estate-services`,
   `/jewelry-appraisal`, `/sell`; guides cross-link each other and the
   flatware guide. Footer and homepage deliberately untouched.
4. **Gate:** `tsc` clean · lint clean after one fix (hallmarks `MarkTable`
   hoisted out of the page function — `react-hooks/static-components`) ·
   114/114 test files · build exit 0 · **74 = 34 EN + 34 ES + 6** · six
   URLs on the dev server: 200, one `<h1>`, 3/3 JSON-LD, per-locale
   canonicals, cross-links, parent links ×2 locales, sitemap 200 `<loc>`.
   Title/description lengths trimmed on a second pass (inherited title
   65 → 58; hallmarks/inherited EN descriptions 178/191 → ≤ 160).
5. **Owner read all 15 FAQ answers on 2026-09-02** and asked for four
   changes to the gold-worth guide, applied the same session: the dental
   gold answer now says the karat cannot be determined in store and dental
   gold is sent out for testing before purchase; the karat table runs 8k–24k
   with the obscure standards (9k, 12k, 15k, 20k, 21k, 23k) and a
   "14KP · 18KP = plumb" row plus an explanatory note; "14K HGE · 18K HGE"
   has its own not-solid-gold row; and 14KP is explicitly "plumb, not
   plated". The 9K / HGE / KP facts were mirrored into the hallmarks guide's
   tables. Re-gated: `tsc` · lint · build exit 0 · 74 = 34/34/6 · both
   guides ×2 locales re-verified over HTTP (3/3 JSON-LD, FAQPage text
   updated). Hallmark photos, when added, must be the shop's own.

## 2026-09-01 (night) — /watch-buyers BUILT (awaiting owner copy read), review QR card delivered, GSC still quota-blocked, citations audited, schema-logo finding

Owner: "did we finish the watch buyers page, what's the review QR card,
citations? … do what we can now."

1. **`/watch-buyers` ×2 locales BUILT, not staged.** The last buy category
   without a lander; every city card already made the claim and linked
   nowhere. `/diamond-buyers` template; claims limited to copy already on
   the site. Gate: `tsc` · lint · 1192/1192 · build exit 0 · **68 = 31 EN +
   31 ES + 6** · both locales verified on the dev server (one h1, 3/3
   JSON-LD, crossover + footer + city-card links, 2 sitemap entries). Wiring:
   sitemap, footer "Sell Watches", city-card `href`, appraisal-page card.
   Held back from staging until the owner reads the FAQ answers — the
   no-invented-claims rule (`TASKS.md`).
2. **Review QR card** — the 08-28 follow-up: a print-ready 4×6 in @ 300 dpi
   PNG encoding `https://naplesestatejewelry.com/review` (the route handler
   that 302s to the Google review form, so the card never goes stale),
   rendered with the vendored Libre Caslon / Hanken Grotesk TTFs and the
   octopus mark, error-correction level H. Generated with Python + Pillow +
   `segno` in the session scratchpad and sent to the owner — **no asset or
   dependency added to the repo** (the 08-28 note asked before adding one).
3. **GSC parked requests:** `/es/jewelry-appraisal` found already indexed;
   the first real request hit **Quota Exceeded** — stopped per the rule.
   Four remain. Method note: `form_input` on the inspect combobox works
   where typed keystrokes are swallowed.
4. **Citations audit:** Yelp claimed + current (Bing's snippet is stale);
   Instagram/Facebook exist; Bizapedia shows the Sunbiz principal address
   (4243 30th Ave SW), not the showroom; nothing on BBB / YellowPages /
   Nextdoor / MapQuest / Chamber / Manta / Foursquare. NAP block + order of
   attack in `TASKS.md`.
5. 🔴 **Found: the sitewide JSON-LD `logo` is `branding/logo.webp`, a
   "Naples Jewelry Buyers" mark** (the trading name removed from `sameAs` on
   08-28); `logo2.webp` is the "Naples Antiques & Estate Jewelry" wordmark.
   Neither is the brand. Recommended fix (owner call): `nav-logo.webp`.

**Owner's answer the same night: "approve the watch page copy, switch the
logo, remove the naples jewelry buyers logo entirely, do any citations work
you can."** Done: schema `logo` → `nav-logo.webp` (both emitters);
`logo.webp` deleted (backup outside the repo); the `/logo.png` legacy
redirect in `netlify.toml` repointed to the octopus; `/watch-buyers`
approved as built. Gate on the final tree: `tsc` · lint · 1192/1192 · build
exit 0 · 68 = 31/31/6 · dev-server JSON-LD reads the octopus URL, old file
404s. Citations: a ready-to-paste kit (NAP, hours, GBP description,
categories, socials, six directories with start URLs) sent to the owner —
each listing needs the owner's own account, which is where the work stops.
Facebook page checked: public, bio + category correct; phone/address not
readable from the About text — owner to confirm.

## 2026-09-01 (latest) — pre-deploy finish: sitemap `lastmod` bump, flatware-value description trim, repo-map/checklist updates

Owner asked what else could be finished before the next push. Three small
things, all gated (`tsc` · lint · **1192/1192** · build):

1. **`CONTENT_LAST_MODIFIED` → `2026-09-01`** in `sitemap.ts`. It still
   read 08-29, so the seven pages whose copy changed today (the
   `/silver-services` crossover lines + the homepage's fourth card) were not
   signalled to Google; IndexNow had already told Bing. Dev-server check:
   `/about` `<lastmod>` now `2026-09-01`.
2. **`/silver-services/flatware-value` meta description trimmed** — EN
   **173 → 151** chars (Bing flagged "too long"; Google truncates ~160), ES
   210 → 190. Only "with a worked example" / "con ejemplo práctico" was
   dropped; every claim stays. ES deliberately left readable rather than
   squeezed under 160 — Bing has not indexed the ES twin.
3. **`STRUCTURE.md`** gains `scripts/` and the IndexNow key file in the
   tree plus three single-source rows (IndexNow push, sitemap freshness,
   `LinkedPhrase`); **`INTEGRITY.md`**'s pre-publish checklist gains the
   `CONTENT_LAST_MODIFIED` / `npm run indexnow` line.

Not done, deliberately: `/sell`'s 76-char title (Bing "too long") — the
08-16 decision kept the brand suffix and the local qualifier on purpose;
re-open only with a Bing-specific reason. The five parked GSC indexing
requests remain the owner's call.

## 2026-09-01 (late) — Bing Webmaster Tools checked; IndexNow BUILT (not deployed); Bing indexing requests submitted

Owner imported the property into Bing Webmaster Tools from GSC and asked for
a status check. Sitemap fine (imported + crawled same day, Success, 198
URLs) but Bing's index held **~15 of 198 URLs** and `/sell/naples` was
"Discovered but not crawled" — no block (Bingbot 200s, clean robots,
correct canonicals); Bing had simply not crawled a day-old property. The
"alt attribute missing" notice is a false positive on decorative clay marks
(`alt=""` + `aria-hidden`, Lighthouse a11y 100) — not changed. Bing Places
unverified (not signed in; no local panel on a name + street search).
Full findings in `TASKS.md`.

**Two actions approved by the owner:**

1. **Manual "Request indexing" in BWT URL Inspection** for the pages that
   matter (city pages, service hubs, the 08-30 pages, ES twins). Bing's
   daily quota showed **100 URLs**; **27 distinct URLs** (15 EN + 12 ES)
   each returned "Success : URL submitted successfully", quota ending at
   59 after resubmits forced by two Chrome-extension drops. Driven via deep
   links (`urlinspection?urlToInspect=<double-encoded URL>`) + a JS click
   on "Request indexing" → "Submit". 🔴 Found on the way: `/jewelry-appraisal`
   and `/diamond-buyers` were "Indexing allowed: No" from a **31 Aug 10:36
   crawl that predated that morning's deploy** — Bing had recorded the
   not-found page's `noindex` (verified: a bogus URL returns 404 with
   `<meta name="robots" content="noindex">`). Re-requested; rule recorded
   in `DECISIONS.md`. Bing's analyzer also flags `/sell` "Title too long"
   (76) and `/silver-services/flatware-value` "Meta Description too long"
   (173) — cosmetic, parked in `TASKS.md`.
2. **IndexNow, built:** `public/5f41b4c6500c156c3ddaec86d7e313b6.txt`
   (public key file), `txt` added to the `proxy.ts` matcher's extension
   exclusions so it is served verbatim at the root (robots.txt precedent),
   and `scripts/indexnow-submit.mjs` (`npm run indexnow`) which reads the
   live sitemap's `<loc>`s and POSTs them to `api.indexnow.org` — refusing
   to run until it reads the key back from the live site. Gate: `tsc` ·
   lint · **1192/1192** · build exit 0 · **66 = 30/30/6** · dev server
   serves `/<key>.txt` as 200 `text/plain` with the key. ✅ **Owner pushed
   and deployed the same night; verified live** (key 200 `text/plain`
   verbatim, routes unaffected) and the first push ran: **IndexNow 202
   Accepted for 192 URLs** (192 = the live sitemap; the morning's 198 had
   since lost sold products). Standing procedure: `npm run indexnow` after
   any URL-changing deploy.
3. **Bing Places for Business imported from the GBP** (owner handled the
   Microsoft sign-in and the Google consent; the rest was driven in
   Chrome). Instant verification, **"Pending publish" (7–12 days)**, weekly
   GBP→Bing sync ON. Every imported field verified against the live
   JSON-LD — NAP, `.com` URL, Mon–Fri 11–3 / Sat 11–4, the six service-area
   cities, socials, 12 photos. Not touched: the empty Bing-specific email
   field and a duplicated "Gold buyer" category (GBP mapping artifact,
   likely collapsed on publish) — both parked in `TASKS.md`. NAP fields are
   locked to the Google sync in Bing.

## 2026-09-01 — /silver-services internal-linking pass + homepage silver card DEPLOYED; homepage H1 "Sterling" kept on evidence

✅ **DEPLOYED and production-verified the same evening** (staging synced
17 files → owner pushed → checked at CDN `Age` ≈40s): all 14 page/locale
combos 200 with the intended `/silver-services` body anchors; `/` and `/es`
serve four strip `<h2>`s with "We Buy Sterling Silver in Naples" /
"Compramos Plata Esterlina en Naples" second and the "Sell silver →" /
"Vender plata →" anchor; the `home-services-grid` class is in the HTML and
1 of 3 deployed CSS bundles carries `.home-services-grid`; ES footer reads
"Vender Plata Esterlina" everywhere; footer-scoped ES check 24/25 + ES
chrome on `/es/*`, 0/25 + EN on English twins — unchanged from 08-31.
**PSI re-check (same evening, pagespeed.web.dev, Lighthouse 13.4.1):**
mobile ×5 = **72 · 91 · 79 · 77 · 79**, desktop ×3 = **70 · 95 · 99**;
a11y/BP/SEO 100 on all eight, CLS 0 on all mobile runs. Same bimodal
mobile shape as 08-23 (72 = hero-card-image LCP mode at 9.1s; 77–79 =
banner mode at 4.4–4.5s; 91 = high draw at 3.3s) and the desktop 70 was a
TBT-noise draw (620ms vs 160/20ms; LCP 0.5–0.9s throughout). No movement
from the strip change, as expected for a below-the-fold card with one lazy
88px WebP. Detail of what shipped follows. (Heading said "BUILT, not
deployed" until the push.)

**Owner question:** should the homepage H1 say "Sterling Silver" instead of
"Sterling" for SEO? **Answer: no — kept as-is**, on two grounds, both durable
(recorded in `DECISIONS.md`):

1. **Search Console, 16 months, `.com` URL-prefix property:** queries
   containing "sterling" = **15 impressions / 0 clicks** across exactly three
   queries, every one of which already contains "silver" as its own word.
   Nobody reaches the site on a bare "sterling" query. Queries containing
   "silver" = 68 impressions / 1 click; by landing page the homepage takes
   **8**, `/silver-services` **22**, `/bullion` **13**. The dedicated page
   already owns the phrase (its title has been "Sell Sterling Silver in
   Naples, FL" since 08-16), so the H1 has no query gap to close.
2. **The H1's length is load-bearing** (comment block in
   `HomeHeroOverlay.tsx`): 46 chars renders 2 lines on desktop only because
   the block was widened to 72rem, and is already 3 lines on phone/tablet;
   the documented 4-line threshold is ~48 chars. "Sterling Silver" = 53.

**Then the follow-up: `/silver-services` internal linking.** Mapped the full
inbound link graph from source. The pages built in the 08-30/31 SEO batch
(`/sell`, `/sell/[city]`, `/diamond-buyers`, `/jewelry-appraisal`, product
pages) all carried a contextual link; the OLDER sibling pages never got one:
`/bullion` (3 unlinked "sterling" mentions, and its only links were
`/contact` + `tel:` — not even `/free-evaluation`), `/gold-services` (2
mentions, links only to `/free-evaluation`), `/estate-jewelry` (ZERO silver
mentions — the top-nav Sell destination, and where the FAQ's "Full list →"
lands), `/faq`, `/about`, `/trade-in`. Two anchor-text inconsistencies: the
footer's ES label read "Vender Plata" (page title: "Vender Plata Esterlina")
on every page, and `/sell`'s inline anchor "Sterling flatware" / "platería
esterlina" dropped the target phrase.

**Shipped (rows 1–7 of the audit, owner-approved):**

- `bullion/page.tsx` — Tip box: "coins, bars, **sterling silver**, or scrap"
  now links (EN/ES).
- `gold-services/page.tsx` — sibling crossover line after Items We Acquire:
  "Selling more than gold? We also buy sterling silver, diamonds, and estate
  jewelry." (+ `p()` helper).
- `estate-jewelry/page.tsx` — crossover line after the gallery: "…scrap gold,
  sterling silver flatware and hollowware, and loose diamonds." Uses the
  page's token colours, not the `#735c00` literal. (+ `p()` helper).
- `faq/page.tsx` — "sterling silver flatware and hollowware" in the
  what-do-you-buy answer now links. The answer string also feeds FAQPage
  JSON-LD, so it is NOT duplicated as JSX — see `LinkedPhrase` below.
- `about/page.tsx` — "sterling silver" in the Meet Chris paragraph links
  (hero subtitle deliberately left plain: one link per page).
- `SiteFooter.tsx` — ES label → "Vender Plata Esterlina".
- `sell/page.tsx` — anchors → "Sterling silver flatware" / "cubertería de
  plata esterlina".
- `trade-in/page.tsx` — step 1 copy → "sterling silver flatware", linked via
  `LinkedPhrase` (STEPS stays a data array).
- **NEW `lib/link-phrase.ts` + `components/LinkedPhrase.tsx`** (+ 6 tests):
  finds a literal phrase inside a plain string at render and wraps only that
  span in a `<Link>`, falling back to plain text if the phrase is absent. This
  keeps ONE copy of any sentence that also feeds JSON-LD or a data array;
  rewording the answer drops the link instead of forking the copy.

⛔ **`/free-evaluation` deliberately NOT linked** although it mentions
sterling twice: `DECISIONS.md` defines it as the sendable landing page whose
sorting detail is the substance — an outbound category link there leaks
people out of the funnel. Anchors were varied on purpose across the six pages
("sterling silver" / "sterling silver flatware" / "…flatware and hollowware")
rather than one exact phrase repeated.

**Gate (final tree):** `tsc` clean · lint clean · **1192/1192 across 114
files** (+6) · build exit 0 · **66 prerendered = 30 EN + 30 ES + 6
non-locale, `en === es`** · dev-server HTML check of all **14** page/locale
combos lists the intended `/silver-services` anchor on each, footer reads
"Vender Plata Esterlina" on every ES page · 0 console errors.
ℹ️ Browser-pane screenshots came back blank for interior pages this session
even with nothing hidden in the DOM (opacity 1 up the whole chain); the
HTML/DOM checks are the verification, not pixels.

**◻ Separate, owner decision pending — the homepage.** The homepage carries
38 of the site's 44 clicks and has NO body link to `/silver-services` (the
services strip is Gold → `/free-evaluation`, Shop, Contact; hero Sell →
`/estate-jewelry`). Two options were mocked up in-chat with the real tokens:
A = inline link in the gold card (layout untouched); **B = a fourth card "We
Buy Sterling Silver in Naples" → `/silver-services` (recommended — it gives
the striking-distance page an `<h2>`-weighted link from the highest-authority
page)**. Not built; awaiting a yes. Also noted, not changed: the "We Buy
Gold in Naples" card links to `/free-evaluation`, not `/gold-services`.

ℹ️ Found along the way: `shop-page-renderer.tsx` carries a complete
"Sterling Tableware & More" buy-side hero behind `isSilverTableware = false`
— dead code today; a natural two-way link partner if ever switched on.

### Later the same day — homepage services strip: fourth card BUILT (owner chose B)

Owner: "do whatever one is best for capturing clients" → **B**, on the
client-capture argument more than the SEO one: a silver seller landing on
the homepage had no tile that was theirs (the routes were the nav dropdown
and the footer), and the strip is exactly where the page sorts visitors by
intent. `(home)/page.tsx`: a second card **"We Buy Sterling Silver in
Naples"** / "Compramos Plata Esterlina en Naples" → `/silver-services`, body
"Flatware, tea services, and hollowware — priced by weight and by pattern,
and we pay whichever is higher." (the owner-confirmed claim, no maker
names), CTA "Sell silver →" / "Vender plata →", clay mark `flatware`. The
cards' marks moved from an index ternary to a `mark` field (`as const` keeps
the `ClayMarkName` union). The 08-30 deferral of a homepage→silver link was
about the HERO's stretched-link buy card; these strip cards are plain
`<div>`s with one `<Link>`, so nothing nests.

🔴 **Found while building it: the strip's `md:grid-cols-3` had NEVER
applied.** A CSSOM walk grouped by cascade layer showed `.responsive-card-grid`
is **unlayered** while every `grid-cols-*` utility sits in `@layer
utilities` — an unlayered rule beats a layered one regardless of order or
specificity. The strip had always been pure auto-fit; three columns just
happened to be what auto-fit chose. With four cards that auto-fit picks
**3 tracks in the ~850–1150px band and strands the fourth card alone**
(measured at 900 and 1024). The reviews grid hit the identical trap in
August and solved it with its own unlayered `.testimonial-grid` rule, so
the strip now does the same: **`.home-services-grid` in `globals.css`, pinned
1 / 2 / 4** (phones / from 640px / from 1024px), the dead Tailwind classes
removed. No other `CardGrid` carries column utilities. Durable rule in
`DECISIONS.md`.

⚠️ Verifying it needed a dev-server restart: after the `globals.css` edit
the new rule was **absent from every served stylesheet** even on a
cache-busted navigation, while the production bundle (`.next/static`)
carried it verbatim — the documented Turbopack CSS staleness. Stop → clear
`.next/dev` contents → start, and the rule appeared. The console buffer
then shows the OLD server's HMR-socket failures plus the transient parse /
`silverHref is not defined` errors from between the three sequential edits;
none are live (fresh-tab read + HTTP 200s below).

**Measured ladder on the restarted server (`.home-services-grid`,
tracks / card tops):** 375px → 1 (stacked) · 700 → 2 (2×2) · 900 → 2 (2×2,
398px cards) · 1024 → 4 (217px cards, h2s 2/2/2/1 lines) · 1280 → 4
(250px). 0px horizontal overflow at every width; the `flatware` mark loads
lazily (`complete`, 108px natural) once scrolled to. The 375px ES capture
rendered normally (single column, bottom rule between cards).

**Gate (final tree):** `tsc` clean · lint clean · **1192/1192 (114 files)** ·
build exit 0 · **66 = 30 EN + 30 ES + 6, `en === es`** · `/` and `/es` SSR
list four strip `<h2>`s with the silver card second and the body anchor
"Sell silver →" / "Vender plata →". Joins the undeployed 2026-09-01 batch.
**After deploy: re-check PSI mobile across several runs** — the strip is
below the fold and adds one lazy 88px WebP, so no movement is expected, but
the homepage is the LCP-sensitive page and the bimodal rule applies.
