# SiswaMart · build progress

Running log for Aiman. Newest part at the bottom of each section.
Every part is committed separately after `npm run build`, `npx eslint src` and `npx tsc --noEmit` pass.

## Status

| Part | Screens | Status | Commit |
|---|---|---|---|
| Phase 1 foundation + buyer food flow | 01–12 | Done | `Phase 1 + buyer food flow` |
| Seller side | 21–23 | Done | `Seller side` |
| Renter (fashion) | 13–19 | Done | `Renter flow` |
| Lender (closet) | 24–27 | Done | `Lender closet` |
| Verification + admin | 28–31 | Done | `Verification + admin` |
| Phase 3 polish (375px, empty states, Coming soon) | all | Done | `Phase 3 polish` |
| Aina + Syahirah in the demo account switcher | – | Done | `Demo switcher: Aina + Syahirah` |
| Phase 4 (README walkthrough, Vercel deploy) | – | Done · https://siswamart.vercel.app | `README testing walkthrough`, `Phase 4: live on Vercel` |
| Remove Coming soon UI, drop AI try-on (group decision) | all | Done · redeployed | `Remove Coming soon UI and AI try-on` |
| Group feedback (Athiq) 1: ratings & reviews | – | Done · redeployed | `Ratings & reviews on completed orders and rentals` |
| Group feedback (Athiq) 2: seller pickup time slots | – | Done · redeployed | `Seller pickup time slots`, `Fix sideways scroll on Shop details & hours` |
| Group feedback (Athiq) 3: order chat + Suggest another time | – | Done · redeployed | `Order chat with Suggest another time` |
| Group feedback (Athiq) 4: rental chat (renter ↔ lender) | – | Done · redeployed | `Rental chat between renter and lender` |
| Remove Duplicate action (group decision) | 27 | Done · redeployed | `Remove Duplicate action from listings` |

### Seller side (21–23)
- Pink **Seller Mode** header with Today / Orders / Items / My Shop tabs.
- "My shop" bar: shop switcher, live status, **+ Open a closet** (→ apply as lender), *Demo seller* tag, **Switch to Buyer Mode**.
- **Today**: Shop ON/OFF switch, 4 stat cards, **Busy mode** (pause 15/30 min, resume, order limit tonight), **Holiday mode** (message + back-on date, notifies followers), item availability & stock steppers.
- **Orders board**: New Requests → Accepted (incl. Preparing) → Ready for Pickup → Completed.
  Accept (checks + reserves stock), Decline with a reason, Start preparing, Mark ready,
  **Complete by entering the buyer's 4-digit pickup code**, payment received tick, view uploaded receipt → confirm, undo paid.
  Declined/cancelled are behind a "Show declined & cancelled" toggle.
- **Items**: add / edit / remove menu items (icon, colour, price, unit, stock or unlimited, add-ons), hide/show toggle.
- **My Shop**: name, icon, description, banner text, card line, opening days and hours, pickup point, prep time, COD fee, payment methods.
- Buyers get an in-app notification at every step.
- Profile menu now has **Demo · switch account** (Shaza, Kak Lin, Aisyah, Admin, Balqis; Aina and Syahirah added before Phase 4), so one tester can play both sides without logging out.

### Renter (13–19)
- **Fashion home**: search, verify banner, Browse by Category / by Lender cards, Browse by Occasion chips with counts, New outfits, Popular for convocation, Lenders near you.
- **Browse**: category tiles with counts, sort (Newest / Lowest / Highest / Popularity), filters (search, size, price per day, pickup college, occasion, available today) as a sidebar on desktop and a sheet on mobile. Works from `?category=`, `?occasion=` and `?q=` links.
- **Lenders**: list by college, lender profile with collection, reviews, Save lender.
- **Listing**: illustration, status, condition, occasion tags, size & measurements, lender card, rental terms (screen 18), booking calendar (screen 19) with Available / Booked / Blocked / Pending states, min–max days, price × days + refundable deposit = total, note to lender, **Send booking request**.
  Unverified users see "Verify to rent" instead. Complete the look = same-occasion rule (P2, built because it's one function).
- **My Rentals** (My Orders → My Rentals): Current / Past, 5-step tracker (Requested → Confirmed → Picked up → Returned → Completed), next-step text, cancel booking.

### Lender (24–27)
- Closet bar (closet name, college, active listings, **+ Open a shop** / My shop, *Demo seller* tag, Switch to Buyer Mode), Today chips (rental + fitting requests), closet header with **View public profile** and **+ Add Rental Item**.
- **Overview**: Requests to answer, Pickups in 7 days, Out with renters (late count), Earned this month; **To do** sorted by urgency (requests with clash warning, fittings, pickups, returns due, return checks); **This week** 7-day strip (Pickup / Return / Out with renter / Fitting).
- **Bookings**: Pending · Confirmed · Active · Completed · Cancelled · Disputed. Accept (blocked when dates clash with a confirmed booking or a blocked day), Decline with reason, **Mark picked up** (rental paid, deposit held), **Mark returned** → **Return check** (condition, late days × RM5, damage) → deposit refund or partial refund → Completed. Renter is notified at each step and sees the refund in My Rentals.
- **Listings**: All / Active / Rented out / Paused table with price, requests, status, next booking, earned; **Edit**, **Dates** (tap to block/unblock days on the calendar), **Pause/Resume**, add/remove listing form (category, size, condition, occasions, price, deposit, min/max days, pickup spot, measurements, illustration colour).
- **Fittings**: answer seeded Try Before Rent requests (Accept / Other time). Renters sending new requests is a future feature.
- Modals and sheets now render in a portal, so dialogs opened from dropdowns (e.g. Reset demo data) work with a real mouse click.

### Verification + admin (28–31), applications, profile
- **Student verification**: 4 status cards; **Step 1** student email (domain must be in the admin's allowed list) → demo code `246810`; **Step 2** location eligibility, mocked: "Check my location" waits 1.2 s and returns Inside/Outside (you pick the next result), saves only zone + result + time + expiry (30 days by default), never coordinates; **Can't verify location?** → manual review request.
- **Developer test panel** (screen 29): one tap to Verified / Outside / Expired / Manual review pending / Approved / Back to unverified.
- **Apply** (`/apply/food-seller`, `/apply/lender`): shop/closet name, category, what you sell, pickup, sample items with prices, hours or availability, payment, food handler declaration (required for food). Pending state with withdraw; "needs more info" and "rejected" notes with resubmit.
- **Admin** (`/admin`, open to every account as "demo access"): 7 stat cards; **Applications** (Open / Approved / Rejected / All, verification warning, detail grid, note required for Reject / Ask for more info, **Approve** unlocks the role and creates the shop or closet; for food shops the sample items become menu items); **Users** (manual location reviews approve/reject, all users with roles + verification, reset verification); **Zones** (toggle zones, add a zone, allowed email domains, location expiry days). The other admin tools are future features (see below).
- **Profile**: display/full name, phone, college/block/room, roles, verification, quick links to apply.

### Phase 3 polish
- **Responsive audit** (script visits every route as Shaza, Kak Lin, Aisyah and Balqis): no sideways scrolling and no broken images at **375, 768, 1024 and 1280 px**. Seller Mode switches to the bottom tab bar below 1024 px (the pink tab row didn't fit at tablet width).
- **Empty states** on every list (orders, rentals, search, browse, lenders, menu, seller board columns, items, closet to-do, bookings, listings, fittings, admin applications and users).
- **Error handling**: page error screen with *Try again* and *Reset demo data*; root fallback if the app shell itself fails; banner when the browser can't save (private mode / storage full); broken or old saved data falls back to the seed (data version bumped to 2, so old browsers get the new seed).
- **Coming soon** labels for everything not built (see table). Added a "More ways to order" section for Kongsi Order and Quick Print, which had no label before. *(All Coming soon UI was removed again later; see "Removed: Coming soon UI and AI try-on".)*
- **Prototype · demo data** badge in the footer and profile menu.
- Regression: all flow scripts (buyer food, seller, renter, lender, verification/admin, reset, storage failure) pass with no console errors.

### Before Phase 4: two more demo accounts
- **Aina** (Ramen Malam by Aina, Blok 4A) and **Syahirah** (Syahirah's Convo Closet, owner of the Ivory Lace Baju Kurung) are in the profile menu's **Demo · switch account**, with a short hint on the chip (*Aina · Ramen*, *Syahirah · Ivory Lace*) because touch screens don't show tooltips. Testers who order ramen or request the Ivory Lace kurung can now switch over and accept it.
- The login screen still shows the five "one per role" accounts; Aina and Syahirah are menu-only. Logging in by email as either one starts in Seller Mode / the closet.
- The "Demo tip: switch to …" line after a booking request and the *Demo seller* tag now come from the demo-account list, so they work in browsers that saved data before this change (no data version bump, nobody is logged out).
- New flow script (Shaza orders ramen + requests Ivory Lace → Aina accepts → Syahirah confirms) passes at 375 and 1280 px; all earlier flow scripts still pass, no console errors.

### Phase 4: README walkthrough + Vercel deploy
- **README** now has a 7-part testing walkthrough (food order + pickup code, Ramen/Aina, verification, rental with return check, Ivory Lace/Syahirah, apply + admin approval, Coming soon), the full demo accounts table (7 accounts), deploy commands and a bug-report checklist.
- **Live:** https://siswamart.vercel.app (Vercel project `siswamart` under Aiman's account, deployed from this folder with the Vercel CLI, no GitHub). `.vercelignore` keeps `node_modules` / `.next` out of the upload; Vercel builds on its side.
- Vercel put the project's **first** deploy straight onto production (its rule for new projects), so the "preview first" step and production happened together. A second deploy with `--prod` was then made from the same commit.
- Checked on the live site: every route returns 200 (unknown routes 404), emoji assets load, and all flow scripts (switch, seller, renter, lender, verification/admin, polish, reset/storage) pass at 375 and 1280 px with no console errors. The responsive audit is clean (no sideways scroll, no broken images at 375 / 768 / 1024 / 1280).
- Redeploy: `npx vercel deploy --prod --project siswamart` (the CLI did not write a `.vercel` link folder, so the project name is passed each time).

### Fix: seller application rejected short descriptions (tester report)
- "What you sell / lend" needed 10+ characters, so short answers like "Lego kit" were blocked, and the only error showed at the bottom of the form. **Minimum is now 3 characters** with a hint under the box ("At least 3 characters. A few words is fine." + a live `n/200` count).
- **Every required field now shows its own error directly under itself** (red border, warning line, `aria-invalid` + `aria-describedby`), all at once. Focus jumps to the first problem, errors clear as each field is fixed, and a short "Fix N fields above: …" summary stays above the button for phones.
- Labels are now real `<label>`s linked to their inputs.
- Required fields: shop/closet name (3+ chars), what you sell/lend (3+), sample items, food handler declaration (food). **Newly checked**, because clearing them used to send a broken application: pickup block / spot, payment, at least one opening day (food) and pickup times (lender). They're pre-filled, so this only shows if someone empties them.
- New flow script for the form (both roles, incl. "Lego kit") passes at 375 and 1280 px; all earlier scripts still pass. Redeployed to https://siswamart.vercel.app.

### Removed: Coming soon UI and AI try-on (group decision, 2 Dec 2026)
The group decided the app should only show features that work. Everything below is gone from the UI; nothing that worked was removed.

**Dropped from the project (not future work)**
- **AI virtual try-on** (function 13): the "AI virtual try-on" card on the Fashion home, the **Try on with AI** button on every listing, and its row in the feature table.

**Removed from the UI, kept as future features**
- **Admin tabs** Policy, Listings, Disputes, Reports, Categories, and the "Open reports" stat (always 0). Admin now has Applications / Users / Zones; old links like `/admin?tab=disputes` open Applications.
- **Kongsi Order** and **Quick Print** cards (the "More ways to order" section on the Food page).
- **In-app messaging** *(back as a working feature for food orders and rentals: see "Group feedback (Athiq)", parts 3 and 4)*: Message seller (My Orders), Message buyer (seller order cards), Message renter (closet To do and booking cards), Message lender (My Rentals), the chat icon in the top nav, and the **Chats** tabs and pages (`/seller/chats`, `/closet/chats`, now 404).
- **Request fitting** button for renters on the listing page. The lender's **Fittings** tab stays (it works on seeded requests); its "P2 feature" banner is now a one-line description.
- **Sales** tab and page (`/seller/sales`, now 404). The Today screen's "Today's sales" card stays.
- **Rate** buttons on completed orders and rentals. *(Back as a working feature: see "Group feedback (Athiq), part 1".)*
- **Report a problem** on active rentals.
- **Saved items & lenders** menu link and the heart icon in the top nav (the saved-list page). Saving outfits and lenders with the heart still works.
- **Shop announcements** bell on shop pages (Follow still works).
- **Open another shop** in the seller's shop switcher.
- **Forgot password?** on the login screen, replaced by a plain "Demo password: demo1234" line.
- Code: the Coming soon dialog (`showComingSoon`), `ComingSoonButton`, `SoonTag` and `SoonPage` are deleted. Seller Mode and the closet now have 4 tabs each.

**Checks:** `npm run build`, `npx eslint src`, `npx tsc --noEmit` pass. All flow scripts (switch, seller, renter, lender, verification/admin, apply form, polish/reset/storage, login/register) pass at 375 and 1280 px with no console errors (the admin script now checks that only Applications / Users / Zones exist). A new sweep script visits every route and the profile and shop menus as Shaza, Kak Lin, Aisyah and Balqis at 375 and 1280 px and finds no Coming soon, try-on, chat, rating, report or saved-list UI; the three removed routes return 404. The responsive audit is clean at 375 / 768 / 1024 / 1280.

### Group feedback (Athiq), part 1: ratings & reviews (2 Dec 2026)
- **Rate & review** button on every **Completed** food order (next to *Order again*) and every **completed rental** (My Rentals → Past).
- Dialog: 1–5 stars (with a word: Bad … Excellent) + short comment (3–200 characters). Each field shows its own error. **One review per order / rental.**
- After submitting, the button reads **Reviewed ★X**; tapping it shows your review read-only (no editing in the prototype).
- The review appears first under **Reviews** on the shop page / **What renters say** on the lender page, with what was ordered or rented (*Ordered Teh Ais*, *Rented Navy Kebaya Labuh*). The shop's or closet's **average rating and review count update** everywhere they show (shop header, lender header, closet header, lender lists, search). Ratings are stored with 2 decimals and shown with 1.
- The seller / lender gets a notification (*Shaza rated … 4★*).
- Demo data: Shaza's seeded review of Kak Lin is now tied to order **#SM9285** (shows *Reviewed ★5*), Iman's and Nabila's closet reviews to their completed rentals, and Shaza has a new completed, unrated **Teh Ais order (#SM9240)** so testers can rate without playing the seller first. Her completed rentals RT1975 (Aisyah) and RT1988 (Nurul) are unrated.
- Browsers that saved data before this change get the review links filled in on load (no data reset, nobody logged out). The new Teh Ais order only shows after **Reset demo data**.
- Fix found while testing: on phones the review cards on the lender page were wider than the screen when a rented item had a long name. They now fit.
- **Checks:** new review flow script (both field errors, save, average 4.7×88+4 → 4.69 / 89, closet 5,4,3 → 4.0 / 3, notifications, Reviewed ★X, persistence after reload, no card wider than the screen) passes at 375 and 1280 px; all earlier flow scripts, login/register/reset/storage and the responsive audit still pass.

### Group feedback (Athiq), part 2: seller pickup time slots (2 Dec 2026)
- **Seller** (My Shop → Shop details & hours → **Pickup & COD time slots**): list of slots (start – end, e.g. 8:00–8:30 PM), **+ Add slot** (starts where the last one ends), remove, and **Orders per slot** (1–20, one number for all slots). Each row shows *n/4 booked tonight*. Rows that don't fit the opening hours get an *Outside opening hours* chip plus a summary line; they can still be saved (the seller may be changing hours). Saving is blocked, with a message, for no slots, a slot shorter than 10 min or longer than 3 h, or two slots starting at the same time. Slots are saved in the order they happen in the night (12:00 AM after 11:30 PM for late-night shops).
- **Buyer** (order panel): the old "Choose a time" list (every 15 min) is replaced by the shop's slots as buttons with *n left*. **Full** slots and slots **outside opening hours** are greyed out and can't be picked; slots that have already started tonight are hidden. Same slots for pickup and COD.
- A slot is **full** when it holds *Orders per slot* orders placed since the shop opened tonight. Requested, accepted, preparing, ready and completed orders count; **declined and cancelled orders free their place**.
- Sending re-checks the slot: if it filled up in the meantime the buyer sees "That time slot is no longer available. Pick another one." **Order again** keeps last time's slot only if it can still be picked.
- Orders store the slot's end, so My Orders, the seller's order cards and "Your usuals" show **9:00–9:30 PM** instead of a single time (orders from before this change still show one time).
- Demo data: every shop has its own slots (Kak Lin: 8:00 PM–1:30 AM, 30-min slots, 4 per slot). **Ramen Malam** has 3 per slot and two new orders tonight (Iman, Nabila) so with Shaza's #SM3595 the **9:30–10:00 PM slot is full**, and a **12:00–12:30 AM** slot that is past Aina's 11:59 PM closing, so testers see both disabled states. Newly approved shops get 30-min slots across their hours.
- Browsers that saved data before this change get each shop's slots filled in on load (no data reset). The two extra Ramen orders only show after **Reset demo data**.
- Fix found while testing: on phones the slot rows were cramped (times cut off, "booked tonight" wrapping word by word). Rows now put the times and delete button on one line with the status under them; wider screens keep one line. The opening/closing time inputs now have accessible names. The responsive audit then found **Shop details & hours** scrolling sideways at 375 px (the time inputs' natural width stretched the form card); the form column can no longer grow past the screen (checked at 320 / 375 / 414 px).
- **Checks:** new slots flow script (hidden started slot, full and outside-hours slots disabled, can't send without a slot, saved slot range, filling a slot, stale slot rejected on send, decline frees a place, seller editor: bookings per slot, earlier closing flags 3 slots, invalid slot blocks saving, add/remove, capacity 1 → Full for the buyer) passes at 375 and 1280 px. The older seller and switch scripts now pick a slot instead of a time. All other flow scripts and the responsive audit still pass.

### Group feedback (Athiq), part 3: order chat + "Suggest another time" (2 Dec 2026)
- **One message thread per food order** between the buyer and the shop owner, stored in the browser like all demo data. Replies are made by switching accounts (the thread says so).
- Opened from the order card on both sides: **Chat with seller** on My Orders (just *Chat* on phones) and **Chat with buyer** on every Seller Mode order card. A red badge shows unread messages; opening the chat marks them read.
- The chat opens as a side panel (bottom sheet on phones) with the order number, status and current pickup time in the header. Enter sends. Messages up to 300 characters.
- Every message notifies the other side, and the notification opens that order's chat directly (`/orders?chat=SM…`, `/seller/orders?chat=SM…`). The buyer's link opens on the tab that holds the order.
- **Suggest another time** on the seller's **New Request** card (with Decline / Accept), and inside the chat for accepted / preparing orders. The seller picks one of their own free slots (the current one, started, full and outside-hours slots can't be picked) and can add a note. It is posted into the chat as a *New pickup time suggested* card, and the seller's order card shows *Suggested … · waiting*.
- The buyer answers in the chat or straight from the yellow banner on the order card: **Accept** changes the order's slot (re-checked, so a slot that filled up meanwhile is refused), **Keep my time** leaves it. Either way a reply is posted and the seller is notified. A newer suggestion replaces one still waiting. Once the order is ready the time can't change.
- Declined and cancelled orders keep their chat history read-only; closed orders without messages show no chat button.
- Demo data: Shaza's ramen **#SM3595** is in the full 9:30 slot, so **Aina has already suggested 10:00–10:30 PM** (Shaza has 1 unread message and a notification). Accepting it moves the order and frees a 9:30 place.
- Browsers that saved data before this change start with an empty message list (no data reset). The seeded thread only shows after **Reset demo data**.
- The removed-UI sweep script no longer flags "Chat" / "Message seller" wording (chat is a real feature now); `/seller/chats` and `/closet/chats` still return 404.
- **Checks:** new chat flow script (seeded suggestion banner + unread badge, `?chat=` link opens the chat and marks it read, Enter sends, notifications link to the chat, accept moves the order to 10:00 and frees a 9:30 place, seller sees 2 unread and replies, Suggest another time from the New Request card skips the current slot, waiting chip, a newer suggestion replaces the older one, buyer keeps their time from the card, full history in the chat, cancelled order's chat is read-only) passes at 375 and 1280 px. All earlier flow scripts, login/register/reset/storage and the responsive audit still pass.

### Group feedback (Athiq), part 4: rental chat (2 Dec 2026)
- The order chat from part 3 now works on **rental bookings** too: **one thread per booking between the renter and the lender**, same code (`OrderChat` / `chat-actions` take a food order *or* a booking; messages carry `orderId` or `bookingId`).
- Opened from the renter's booking card in **My Rentals** (**Chat with lender**) and on the lender side from every card in **Closet → Bookings** and every booking row in the closet **To do** list (**Chat with renter**). Unread badge on each button; opening the chat marks it read.
- The chat header shows the closet (renter side) or renter (lender side), the booking status, the outfit and the dates. Same 300-character messages, Enter sends.
- Every message notifies the other side with a link straight into the chat: `/orders?tab=rentals&chat=RT…` for the renter (opens on the Current or Past tab that holds the booking) and `/closet/bookings?chat=RT…` for the lender (opens on the booking's status tab). Closing the chat keeps the rest of the URL (e.g. `?tab=rentals`).
- **Read-only once a booking is declined or cancelled** (history stays); declined / cancelled bookings without messages show no chat button. Completed rentals can still be messaged, like completed food orders.
- *Suggest another time* stays food-only (rental dates are agreed in the booking itself).
- Demo data: a thread on Shaza's past rental **#RT1975** (Navy Kebaya Labuh, Aisyah's closet) about returning it at 9 PM, plus a new message from Aisyah 2 hours ago that is **unread** for Shaza, with a notification. It shows after **Reset demo data**.
- **Checks:** new rental chat flow script (seeded unread badge + notification link, link opens on the Past tab, renter message notifies the lender with a Closet → Bookings link, closing keeps `?tab=rentals`, chat from the To do row notifies the renter, lender link opens on the Completed tab, renter reply, decline → read-only with history, no button on a cancelled booking without messages, food thread unaffected) passes at 375 and 1280 px. The food chat, renter, lender, review and removed-UI scripts were rerun after the change (the food chat script now counts only its own thread's messages), then the full suite.

### Removed: Duplicate action (group decision, 2 Dec 2026)
- The only Duplicate in the app was on the lender's **Closet → Listings** rows (between *Dates* and *Pause*). It made a paused "(copy)" of the listing. The button and its `duplicateListing` action in `src/lib/lender-actions.ts` are gone; every other listing action (Edit, Dates, Pause/Resume, + Add Rental Item) is unchanged. Food menu items never had a Duplicate action.
- It is dropped, not future work. Copies made before this change are ordinary listings and stay until the lender removes them (or **Reset demo data**).
- **Checks:** build, lint and typecheck pass; the lender flow script (now also checking that no Duplicate button is left on Listings) and the removed-UI sweep pass at 375 and 1280 px.

### Housekeeping: line endings
- Parts 1–2 were edited from Windows and went in with CRLF line endings in ~25 files that were LF before. Commit `Restore LF line endings` strips them again (no code change) and adds `.gitattributes` (`* text=auto eol=lf`) so every OS commits LF.

## Future features (not in the app)

Planned for later versions. None of these show in the app.

| # | Feature | What's left |
|---|---|---|
| 12 | Try Before Rent (renter side) | Renters requesting a fitting from the listing page |
| 24 | Kongsi Order | Group order with blockmates, split COD fee |
| 25 | Pre-order batches (seller side) | Seller-side batch management |
| 26 | Quick Print / price compare | PDF upload and printing price compare |
| 29 | Wishlist & favourites | Saved items & lenders list page |
| 30 | Shop announcements | Announcements to followers |
| 35 | Sales report (7-day) | Sales tab with 7-day chart |
| 40 | Reporting & disputes | Report a problem, admin dispute handling |
| 41–43 | More admin tools | Policy, listing moderation, disputes, reports, categories |
| – | Multiple shops per seller | "Open another shop" |
| – | Password reset | Not needed while every demo password is demo1234 |

## Feature status (43 functions from the report)

| # | Feature | Status | Notes |
|---|---|---|---|
| 1 | Registration / login / logout | Built | Demo accounts + any email with demo code `246810`; password `demo1234` |
| 2 | Student verification | Built (mocked) | Email OTP + campus-zone check, both mocked; manual review; dev test panel |
| 3 | Profile management | Built | Name, phone, college/block/room |
| 4 | Homepage & navigation | Built | Hub, Food & Services / Fashion Rental tabs, mobile tab bar |
| 5 | Role switching | Built | Buyer / Food seller / Lender / Admin on one profile + demo account switcher (7 accounts) |
| 6 | Seller / lender application | Built | Approval creates the shop or closet |
| 7 | Search & filters | Built | Global search, food quick filters, fashion filters |
| 8 | Fashion browsing by category / lender | Built | |
| 9 | Lender profile & collection | Built | Save lender |
| 10 | Availability calendar | Built | Booked / blocked / pending, lender can block dates |
| 11 | Rental booking management | Built | Pending → Confirmed → Active → Return pending → Completed |
| 15 | Rental price + deposit calculation | Built | days × price + refundable deposit |
| 17 | Food & services marketplace | Built | |
| 18 | Food product details | Partial | Menu cards show price, stock, add-ons; no separate item page |
| 19 | Open/closed status & hours | Built | Hours past midnight, demo clock |
| 20 | Busy & holiday mode | Built | Pause 15/30 min, order limit, holiday message + return date |
| 21 | Stock management | Built | Stock reserved on accept; sold out; hide items |
| 22 | Cart | Built | One shop per order request |
| 23 | Ordering + pickup / COD + preferred time | Built | Buyer picks one of the seller's time slots; full / outside-hours slots disabled |
| 27 | Checkout & payment | Built (demo) | Demo QR (marked not real) + local receipt preview; seller confirms |
| 28 | Order & booking tracking + pickup code | Built | 4-digit code completes the order |
| 31 | Seller / lender dashboard | Built | |
| 32 | Listing management | Built | Menu items and rental listings: add / edit / remove / pause |
| 33 | Rental request approval | Built | Clash detection |
| 34 | Food order management | Built | Orders board |
| 41–43 | Admin dashboard, moderation, application review & verification settings | Partial | Applications, Users (manual reviews), Zones + settings built; other admin tools are future features |
| 16 | Rental return management | Built | Condition, late days, deposit refund |
| 25 | Pre-order batches | Partial | Buyers reserve a slot; seller-side batch management = future |
| 29 | Wishlist & favourites | Partial | Save outfits and lenders; saved list page = future |
| 30 | Follow shops & announcements | Partial | Follow works; followers notified of holiday mode; announcements = future |
| 35 | Sales report (7-day) | Future | Today's sales card only; Sales tab removed |
| 36 | Transaction history | Partial | My Orders / My Rentals history; no separate page |
| 38 | Notifications (in-app) | Built | Every order and booking step |
| 39 | Ratings & reviews | Built | Rate & review on completed orders and rentals, one each; updates average + count |
| 14 | Outfit / accessory recommendations | Built | "Complete the look", same-occasion rule |
| 12 | Try Before Rent | Partial | Lender answers seeded fitting requests; renter request = future |
| 24 | Kongsi Order | Future | Not shown in the app |
| 26 | Quick Print / price compare | Future | Not shown in the app |
| 37 | In-app messaging | Built | Chat on every food order (buyer ↔ seller, with Suggest another time) and every rental booking (renter ↔ lender); read-only once declined/cancelled |
| 40 | Reporting & disputes | Future | Seeded dispute shows as Disputed in the lender's Bookings; no report button or admin tab |

## Decisions (picked closest to the screenshots)

1. Folder is `VSCODE/siswamart` (the original folder could not be renamed while the session ran inside it; it is empty and can be deleted).
2. `cacheComponents` / Partial Prerendering are **off**: the app is browser-only (all data in localStorage), so there is nothing to prerender and the dev validator errored on every route.
3. Hero stat pills show the count once (the prototype showed it twice).
4. Login's third feature card ("Students only") is invented; it was cut off in the screenshot.
5. The order panel adds method / preferred time / payment / note under the items (needed for feature 23). The preferred time is now one of the **seller's pickup time slots** (group feedback, part 2).
6. Food ordering does **not** require verification (Shaza is unverified but has orders in the screenshots). Renting and lending do.
7. Quick-filter counts are computed from seed data, so they differ slightly from the screenshot numbers.
8. Follow (shop page) and the notifications dropdown are small P1 items that were already in every screenshot, so they are built.
9. Mobile uses a bottom tab bar: Home / Shop / Search / Orders / Me (buyer) and Today / Orders / Items / My Shop / Me (seller).
10. Demo clock: Wed 25 Nov 2026, 8:45 PM, runs forward in real time, and jumps back to the start after 3 hours away.
11. **Preparing** is a sub-state of Accepted: the seller board keeps the screenshot's 4 columns and shows a *Preparing* chip.
12. Pickup code is visible to the buyer from **Accepted** onward (screenshot 12).
13. Stock is reserved when the seller **accepts**, not when the buyer requests (an order request isn't a sale yet).
14. "Payment received" is pre-ticked on completion for cash orders or when a receipt was uploaded; DuitNow orders without a receipt complete as unpaid unless the seller ticks it.
15. Only one shop per seller in the prototype (the "Open another shop" item was removed with the Coming soon UI).
16. Kak Lin's shop icon changed to the curry-rice bowl, closer to the orange bowl in screenshots 21–23.
17. Ivory Lace's blocked days moved to 5–6 Dec (in screenshot 19 the 28th looks pale only mid-animation; screenshot 20 shows it selectable).
18. A renter can request dates that overlap someone else's **pending** request (lender resolves the clash, as in screenshot 25); dates held by a **confirmed/active** booking or blocked by the lender can't be picked.
19. Payment for rentals happens at pickup (rental + deposit, cash or DuitNow); no in-app payment step, like food.
20. Desktop listing page keeps the screenshots' single-column stack of cards rather than a side booking panel.
21. "Available" on outfit cards means not out with a renter today; future bookings show on the calendar.
22. "Active" bookings tab also lists **Return pending** items (the screenshot has no separate tab), with a chip.
23. Return check is built (feature 16, P1) because the handoff's P0 flow needs Active → Return Pending → Completed; late fee defaults to RM5/day from the deposit.
24. A lender whose verification lapsed can still see the closet but can't add listings (banner links to /verify).
25. ~~Duplicated listings start **paused** so a lender can edit before renters see the copy.~~ The Duplicate action was removed (group decision, 2 Dec 2026).
26. Removing a listing is blocked while it has open bookings (pause instead).
27. "Earned this month" = rental totals of bookings completed this month (deposits excluded).
28. Location check is fully mocked: the browser's real geolocation is never requested (handoff: OTP and location mocked). A small "Demo result of the next check" switch picks Inside/Outside.
29. Students can apply for a role before verifying (screenshot 31 shows an unverified applicant); admins see a red warning and decide.
30. Approved food shops start **OFF** with default hours Sun–Thu 9:00–11:30 PM so the new seller sets up first.
31. Admin panel is reachable from every account's profile menu, labelled "Admin panel (demo)" as in screenshot 20; the Admin demo account also has the Admin role in the role switcher.
32. Seller Mode uses the bottom tab bar below 1024 px (buyer side switches at 768 px) because the six seller tabs don't fit at tablet width.
33. Stored data version bumped to 2 after seed changes; browsers with older data quietly get the new seed (and are logged out once).
34. ~~Kongsi Order and Quick Print get labelled "Coming soon" cards on the food page so every P2 feature is visible somewhere.~~ Replaced by 35.
35. **The app only shows working features** (group decision, 2 Dec 2026). No Coming soon buttons, tabs or labels; unbuilt features are listed under "Future features" above. AI virtual try-on is dropped from the project.

## Known bugs & limitations

- **Data is per-browser.** Each tester's browser has its own copy; nothing is shared between devices. Reset demo data restores the seed.
- If localStorage is full or blocked (e.g. some private modes), changes last until reload; a warning is logged to the console.
- Seed changes only show after **Reset demo data** in a browser that already has saved data.
- Orders and bookings sent to the other seeded shops and closets (Air Mira, Teh Syafiq, Nurul, Fatin, Dayana…) can only be answered by logging in as that owner (`<id>@student.uitm.edu.my` / `demo1234`, e.g. `mira@student.uitm.edu.my`). Ramen Malam (Aina) and Ivory Lace (Syahirah) are in the switch-account menu.
- Toasts appear at the top of the screen and can briefly cover the nav.
- Switching account from inside Seller Mode or the closet briefly flashes the "You're not a food seller / lender yet" screen before the new account's home loads (the account changes a moment before the page does). It settles on the right page by itself.
- Preview deployments (`siswamart-<hash>-aiman-j.vercel.app`) are behind Vercel Authentication (the default). Share only https://siswamart.vercel.app.
- The demo clock keeps running: after ~3 h of continuous testing late-night shops start closing (Ramen at 11:59 PM). Reloading after 3 h away resets the clock to 8:45 PM.
- Admin panel has no access control (anyone can open it); it's labelled "demo access". Real admin roles need a server (Supabase).
- Nested dialogs both close on Escape.
- Time slots are for **tonight only**: you can't book a slot for a later night, and ordering is still only possible while the shop is open. Slot capacity counts orders placed since the shop opened tonight.
- Approved new sellers' shops start OFF and need a menu check before going live.
- `npx tsc` can report stale route types if the dev server's `.next/dev/types` is older than a build; running `npm run build` first fixes it (no effect on the app).
