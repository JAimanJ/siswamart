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
| Presentation 1: real login, no demo shortcuts | all | Done · redeployed | `Real login, no demo shortcuts` |
| Presentation 2: session per tab, live data across tabs | all | Done · redeployed | `Session per tab, data shared live across tabs` |
| Presentation 3: scenario accounts + DEMO-ACCOUNTS.md | – | Done · redeployed | `Scenario accounts for the presentation + DEMO-ACCOUNTS.md` |
| Presentation 4: Try Before Rent (renter side) | 17, 26 | Done · redeployed | `Try Before Rent: renters request fittings` |
| Presentation 5: rental disputes | 25, admin | Done · redeployed | `Rental disputes with admin decision` |
| Presentation 6: seller Sales + Chats tabs | seller, closet | Done · redeployed | `Seller Sales report and Chats inbox` |
| Group feedback (Athiq) 5: lender Sales tab | closet | Done · redeployed | `Closet Sales report for lenders` |
| Group feedback (Shaza): Printing Seller + Quick Print | print shops, #26 | Done · redeployed | `Printing seller, print requests and Quick Print` |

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
- **Kongsi Order** and **Quick Print** cards (the "More ways to order" section on the Food page). *(Quick Print is back as a working feature: see "Group feedback (Shaza): Printing Seller".)*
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

### Group decisions for the presentation (3 Dec 2026)
The interface doesn't have to match Shaza's prototype exactly, but every listed function must work. Six parts, each committed and tested on its own.

**1. Real login, no demo shortcuts**
- Email + password login, checked against the password stored on each account. Registration asks for a password (6+ characters) and no longer has a code step: the student email is verified in Student verification. Users land on their seller / lender / admin side. Log out works as before.
- Removed: the one-tap demo accounts and "one per role" grid on the login screen, the "Demo password" line, **Demo · switch account** in the profile menu, the *Demo seller* chips, every "Demo tip", the on-screen email code (`246810`), the "Demo result of the next check" switch, the **Developer test panel** on the verification page and the **Prototype · demo data** badge.
- Each account has its **own fixed email code** and a **fixed location-check result** in the seed (`emailCode`, `locationResult` on the user). Accounts registered in the app get code `135790` and pass the location check.
- **Admin panel only for admins:** the page shows "Admins only" to everyone else, the profile menu no longer links to it, and every admin action (applications, manual reviews, verification reset, zones, settings, disputes) refuses non-admins. Role switching (Buyer ↔ Food seller ↔ Lender ↔ Admin if you have it) is unchanged.
- **Reset** is off the UI: the hidden **`/reset`** route resets all data and logs that tab out. The crash screens keep a "Reset app data" button for recovery.
- The chat hint now reads "… {name} gets a notification for every message."
- Fix found while testing: picking **Buyer** or **Admin** in the profile menu while inside Seller Mode or the closet was switched straight back (the layout's "switch to the right role" effect ran again before the page changed). It now only runs when the page is first opened.

**2. Session per tab, data shared live**
- `src/lib/store.ts`: who is logged in lives in `sessionStorage` (one person per tab). Shops, orders, bookings, chats and notifications stay in `localStorage`. Other tabs re-render through the `storage` event, and each change starts from the latest saved data, so two tabs never overwrite each other. The app now has one storage listener instead of one per component.
- Tested with two tabs: Shaza orders in tab 1 → appears in Kak Lin's tab 2 without a refresh → Kak Lin accepts → tab 1 shows Accepted + the pickup code and the bell count goes up. Reloads keep each tab's person. Logging out in one tab leaves the other logged in.

**3. Scenario accounts** (fictional `@student.uitm.edu.my` emails, password `siswa2026`; full table and scripts in [DEMO-ACCOUNTS.md](DEMO-ACCOUNTS.md))
- Shaza (verified buyer/renter, now verified in the seed), Balqis (unverified, inside campus → verifies), **Irdina** (new: unverified, outside campus → manual review → admin approves), **Danish** (new: verified, no shop → applies as food seller), Kak Lin and Aina (food sellers), Aisyah and Syahirah (lenders), Admin (`admin@siswahub.my`).
- Data version bumped to 3, so browsers with older data load the new seed (and are logged out once).

**4. Try Before Rent (renter side)**
- **Request fitting** on every listing (Try before you rent card): date, time, place (defaults to the lender's pickup spot) and a note. Verified renters only. The time must be 30 min to 30 days ahead, between 8 AM and 11 PM, and a renter can have one open fitting per item.
- Lender: **Closet → Fittings** shows New request / waiting / Accepted / Cancelled, with **Accept** or **Suggest another time** (date, time, place). The overview's To do row can accept too.
- Renter: a **My Rentals → Fittings** tab shows the status. A suggested time can be **accepted** or turned down (**Can't make it** cancels). **Cancel fitting** works on pending and accepted ones.
- Notifications both ways, linking to the Fittings tab on each side. Seed: Shaza's accepted Ivory Lace fitting (FT302) and Nabila's pending one at Aisyah's (FT301).

**5. Rental disputes** (rentals only)
- After a return check that kept part of the deposit, the renter can **Raise a dispute** with a reason, within 7 days, once. The booking turns **Disputed** (renter: My Rentals → Current; lender: Closet → Bookings → Disputed), and the lender and admins are notified. The chat stays open.
- The lender sees the renter's reason next to their return check and can **Add your side**.
- **Admin → Disputes** (Open / Resolved) shows both sides and the money. The admin sets the final refund (keep the deduction, split, full refund, or any amount up to the deposit) with a note → the booking is **Completed**, the deposit is refunded or part refunded, and the renter and lender are notified.
- Return checks now record when they happened. Seed: open dispute **RT2003** (Nabila vs Dayana, with chat) and Shaza's **RT2012** (RM15 kept) ready to dispute.

**6. Seller Sales and Chats tabs**
- Seller Mode tabs: Today · Orders · Items · **Sales** · **Chats** · My Shop. Closet tabs: Overview · Listings · Bookings · Fittings · **Chats**. Below 1024 px every section is in a scrolling row under the header, and the phone's bottom bar has the four most used plus Me. The Chats tab shows the unread count.
- **Chats**: every order and rental chat the user is in (as buyer, seller, renter or lender), with the other person, order/booking number, last message ("You: …"), time and an unread badge. All / Food orders / Rentals filter. Tapping a row opens the chat.
- **Sales**: the last 7 days by the app clock: total sales, completed orders, average order value, a daily bar chart (hover/focus for values, "Show as table"), the completed orders and the top 5 items. Only completed orders count. Seed: 15 completed orders for Kak Lin and 3 for Aina over 19–25 Nov (none tonight, so pickup slots are unaffected).

**Checks:** build, lint and typecheck after every part. New flow scripts: two tabs (t-twotab), fittings (t-fitting), disputes (t-dispute), sales + chats (t-saleschat). The login/register/reset script (flows) and the verification/admin script (t-admin, now around Balqis, Irdina and Danish) were rewritten, and every older script now logs in through the real form. Final run: all 16 flow scripts pass at 375 and 1280 px (272 checks per width), plus login/register/reset/storage, with no console errors. The responsive audit (every route as Shaza, Kak Lin, Aisyah, Admin and Balqis) first found the Sales page's completed-orders list wider than a 375 px screen; after the fix it is clean at 375 / 768 / 1024 / 1280. Redeployed to https://siswamart.vercel.app and re-checked live: every route answers 200 (unknown ones 404), and the two-tab, fitting, dispute, sales/chats, login/register/reset and verification/admin scripts pass against the live site.
- Fixes found while testing: the Seller Mode role-switch bug (part 1), the Sales list width on phones, and the phone section row now scrolls the current section into view.

### Group feedback (Athiq), part 5: lender Sales tab (3 Dec 2026)
Sales was only in the food seller's Seller Mode. Lenders now have it too.
- Closet tabs: Overview · Listings · Bookings · Fittings · **Sales** · Chats (`/closet/sales`). On phones it's in the scrolling section row; the bottom bar is unchanged (Overview, Listings, Bookings, Chats, Me).
- **Closet → Sales** has the same layout as the food seller's page, for the last 7 days by the app clock: **total rental income**, **completed rentals**, **average rental value**, a **Daily earnings** bar chart (hover/focus for values, "Show as table"), the **completed rentals** (renter, outfit, days and dates, when it was completed, income, and "Deposit refunded" or "RMx deposit held") and the **top items** (by number of rentals, then income).
- **Deposits** card for the week's completed rentals: collected at pickup, refunded to renters, and held (late fees, damage). Under it, "Still holding RMx for n rentals": deposits taken at pickup that haven't gone through a return check yet.
- Only completed rentals count. A rental counts on the day it was completed: the admin's decision for a disputed rental, otherwise the return check. Rental income leaves deposits out, like *Earned this month*. While a rental is disputed it leaves the report and comes back when the admin decides.
- Code: `rentalReport` sits next to `salesReport` in `src/lib/sales.ts`, and the bar chart moved to `src/components/sales/DailyChart.tsx` so both Sales pages use it (the food page looks the same as before).
- Seed: 6 more completed rentals for **Aisyah** (RT1992, RT1994, RT1995, RT2000, RT2002, RT2005 with Iman, Nabila and Hidayah; RT2005 came back a day late, so RM5 was held). Together with Shaza's RT2012 that makes **7 rentals over 19–25 Nov: RM226 income, RM190 deposits, RM170 refunded, RM20 held**. Past-rental counts on those three listings went up to match. Aisyah's *Earned this month* is now RM271. Shows after `/reset`.
- **Checks:** build, lint and typecheck pass. New flow script **t-closetsales** (18 checks): the closet tabs include Sales; the seeded week matches the stored data (7 rentals, RM226, average RM32.29, deposits RM190 / RM170 refunded / RM20 held); 7 bars with Sat 21 = RM57 from 2 rentals; rentals newest first, each with its deposit outcome; Sage Green is the top item; older, confirmed and pending bookings are left out; no sideways scroll. Then, live: RT2007 picked up → "Still holding RM30" → returned and checked → it tops the list, 8 rentals, RM271, deposits RM220 / RM200. Kak Lin's Sales page still renders. It passes at 375 and 1280 px. The first phone screenshot showed rental rows cut off at 375 px; the deposit note now goes under the details on phones and the lines wrap. The lender script's *Earned this month* check now expects RM271 (was RM75; the new seeded rentals are in November). Full run: all 17 flow scripts pass at 375 and 1280 px (290 checks per width), plus login/register/reset/storage, with no console errors. The responsive audit, now including `/closet/sales`, is clean at 375 / 768 / 1024 / 1280. Redeployed to https://siswamart.vercel.app and re-checked live: `/closet/sales` and `/seller/sales` answer 200 (unknown routes 404). t-closetsales, t-saleschat and t-lender pass against the live site at 375 and 1280 px. The first live run of t-closetsales at 375 px clicked the tab before the page had changed; the script now waits for the page to change and passes.

### Group feedback (Shaza): Printing Seller point of view (3 Dec 2026)
Built from Shaza's printing prototype (`docs/printer-seller-prototype.pdf`, 7 screens). `docs/` is in `.vercelignore`, so the PDF is never deployed.

**Print seller** (same Seller Mode as food: Today, Orders, Items, Sales, Chats, My Shop, busy and holiday mode, pickup slots, notifications)
- A shop is a print shop when it has a **printing price list** (`printPrices` on the shop: B&W per page, colour per page, binding per copy, scan per page).
- **Today**: the Today chip reads *n new print requests*; the stat card says *To print*; the Menu card shows the **printing price list** above the normal items ("Edit these prices in Items").
- **Items** (*Menu & services · shop name*): **Printing & scanning prices** editor (four RM fields, Save prices; empty, negative, over RM50, or RM0 for B&W/colour is refused) and the normal items list below it (add / edit / hide / remove as for food).
- **Orders board**: print request cards show the print line (*1× B&W print · 12 pages × 1 copy*), a file box (*Lab3_Report.pdf · 12 pg · B&W · Double-sided · ×1 · Binding*), the note, pickup or COD time and total. Accept / Decline → **Start printing** (chip *Printing*) → Mark ready → Complete with the buyer's pickup code. **Paid · QR** / **Paid · Cash** tick payment and how it was paid; a red line above the board totals what's still unpaid. Chat with buyer as for food. Quick Print copies carry a *Quick Print · first shop to accept gets it* chip.
- **Sales** counts print jobs like orders; top items group them as *B&W print* / *Colour print* / *Binding*.

**Buyer**
- **Print shop page**: price list cards (*Per page prices*, payment methods), a note that scanning is done at the pickup point, then **Your file · Upload document** next to the **Summary**. Upload takes **PDF or DOCX** (other files are refused). A PDF's pages are counted in the browser by reading its page objects; if that fails (compressed page trees) or for DOCX, the buyer types the number of pages. Options: B&W / Colour, Single / Double-sided, Copies (1–50), Add binding (per copy).
- **Only the file name and page count are kept**, never the file (the page says so). The draft lives per user in the browser data, so the shop page and Quick Print share it ("upload once").
- **Summary** updates live: *12 pages × RM0.10 × 1 copy = RM1.20*, binding × copies, self pickup at the room or COD (+ fee), total. Then pickup / COD, pay with DuitNow QR or cash, note, a time slot (same slot rules as food) → **Send print request**. Missing file, bad page count or no slot each show their own message.
- Price: pages × price per page × copies (+ binding per copy). Double-sided doesn't change the price (the prototype's 12-page double-sided job is RM1.20).
- **My Orders**: same tracking (Requested → *Printing* → Ready → Completed), pickup code, payment box, chat, Rate & review. Completed print requests have **Print again** (fills the file and options back in); "Your usuals" does the same.
- Normal items (e.g. Hana's Clear Folder A4) are still ordered through the normal cart under **Other items**.

**Quick Print** (function #26): the **Quick Print** card on the Food & Services page opens `/food/quick-print`. Upload once, then every print shop is shown **side by side** with its prices, next free slot, status and **your total** (cheapest open shop marked). **Choose this shop** opens that shop with the file filled in. **Send to all open shops** files one request at every open print shop with a free slot (each in its next free slot, with its own price and COD fee) under one Quick Print id:
- the buyer sees **one** Quick Print card listing each shop, its time and total;
- the **first shop to accept gets it**: the other shops' copies are taken off their boards (live in other tabs) and those sellers get a "taken by another print shop" notification;
- a shop that declines while others can still accept just drops out (the buyer is told how many are left); the last one declining is a normal decline;
- cancelling withdraws it from every shop.

**Seed** (data version 4, so browsers with older data load the new seed once): **Print & Scan by Hana** (Blok 4B, room 4B-02-08, 8 AM–1 AM, RM0.10 / 0.50 / 2.00 / 0.20, ★4.9 (88)), **CetakLaju by Farah** (Blok 4A, 10 AM–11 PM, RM0.08 / 0.60 / 2.50 / 0.15), **Nadia Print Corner** (switched off: "Shop is closed right now"). Hana's old per-page menu items became her price list; she sells Clear Folder A4 and Report Cover Set as normal items, Farah an A4 Envelope. Iman's **#SM1014** (Lab3_Report.pdf, 12 pg, B&W, double-sided, ×1, RM1.20, accepted, unpaid, 9:30 PM) and four completed print jobs for Hana's Sales (21–24 Nov). New logins: Hana `hana.batrisyia@student.uitm.edu.my`, Farah `farah.aqilah@student.uitm.edu.my` (DEMO-ACCOUNTS.md, script 9).

Not copied from the prototype, per earlier group decisions: the *Demo seller* tag and the "Demo: logged in as" toast (no demo shortcuts), and the Quick actions card (Start Pre-order Batch, Copy Shop Link, Download Shop QR, Announce to followers), which are future features.

- **Checks:** build, lint and typecheck pass. New two-tab flow script **t-print** (50 checks): Hana's dashboard chip, *To print* and price list; the same Seller Mode tabs; #SM1014 card; Paid · QR; Start printing; the price editor (empty price refused, save, restore). Then Shaza: search "print" finds the 3 shops; price list cards; .txt refused; a 12-page PDF is counted in the browser; the live summary (RM1.20 → 2 copies + binding RM6.40 → COD RM6.90); the draft holds only name, pages and options; sending is blocked without a slot; the request is saved without the file's contents. Hana sees it, accepts, prints, marks ready and completes with the code. Shaza has Rate & review, Chat and Print again. Quick Print: DOCX asks for pages; side by side Hana RM1.00 / Farah RM0.80 (cheapest) / Nadia closed and not choosable; Choose this shop carries the file over; Send to 2 open shops shows one card; Farah accepts first, Hana's copy disappears (live) and Hana is notified; a shop passing drops out; cancelling withdraws the rest; no sideways scroll on the new pages. It passes at 375 and 1280 px. t-nosoon no longer bans the words "Quick Print" (it's a real feature now). Fixes found while testing: the file input was cleared before the file was read, so the browser refused to read it; Quick Print's shop cards were too narrow next to the upload card and now sit in a full-width row; on phones the Replace/Remove links squeezed the file name; the grouped Quick Print card repeated its title and offered a chat with one of several shops. Full run: all 18 flow scripts pass at 375 and 1280 px (340 checks per width), plus login/register/reset/storage, with no console errors. The responsive audit, now also covering the print shop pages, Quick Print, search "print" and Hana's Seller Mode, is clean at 375 / 768 / 1024 / 1280. Redeployed to https://siswamart.vercel.app and re-checked live: Quick Print, both open print shops and Seller Mode Items answer 200; `docs/printer-seller-prototype.pdf` is not uploaded (404 under `/docs/` and the root). t-print, t-seller and t-saleschat pass against the live site at 375 and 1280 px. Two first live runs failed right after logging in, before the page had left /login; both passed when rerun, and the scripts' login now waits for the page to change.

### Housekeeping: line endings
- Parts 1–2 were edited from Windows and went in with CRLF line endings in ~25 files that were LF before. Commit `Restore LF line endings` strips them again (no code change) and adds `.gitattributes` (`* text=auto eol=lf`) so every OS commits LF.

## Future features (not in the app)

Planned for later versions. None of these show in the app.

| # | Feature | What's left |
|---|---|---|
| 24 | Kongsi Order | Group order with blockmates, split COD fee |
| 25 | Pre-order batches (seller side) | Seller-side batch management |
| 29 | Wishlist & favourites | Saved items & lenders list page |
| 30 | Shop announcements | Announcements to followers |
| 40 | Reporting (non-rental) | "Report a problem" on food orders, listings and users |
| 41–43 | More admin tools | Policy, listing moderation, reports, categories |
| – | Multiple shops per seller | "Open another shop" |
| – | Password reset | "Forgot password?" by email (needs a server) |

## Feature status (43 functions from the report)

| # | Feature | Status | Notes |
|---|---|---|---|
| 1 | Registration / login / logout | Built | Email + password; each account's own password; session per browser tab |
| 2 | Student verification | Built (mocked) | Email code (fixed per account) + campus-zone check (fixed result per account), manual review |
| 3 | Profile management | Built | Name, phone, college/block/room |
| 4 | Homepage & navigation | Built | Hub, Food & Services / Fashion Rental tabs, mobile tab bar |
| 5 | Role switching | Built | Buyer / Food seller / Lender / Admin (admin accounts only) on one profile |
| 6 | Seller / lender application | Built | Approval creates the shop or closet |
| 7 | Search & filters | Built | Global search, food quick filters, fashion filters |
| 8 | Fashion browsing by category / lender | Built | |
| 9 | Lender profile & collection | Built | Save lender |
| 10 | Availability calendar | Built | Booked / blocked / pending, lender can block dates |
| 11 | Rental booking management | Built | Pending → Confirmed → Active → Return pending → Completed |
| 15 | Rental price + deposit calculation | Built | days × price + refundable deposit |
| 17 | Food & services marketplace | Built | Includes print shops: price list, upload a document, print requests through the same Seller Mode |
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
| 41–43 | Admin dashboard, moderation, application review & verification settings | Partial | Admins only. Applications, Users (manual reviews), Disputes, Zones + settings built; other admin tools are future features |
| 16 | Rental return management | Built | Condition, late days, deposit refund |
| 25 | Pre-order batches | Partial | Buyers reserve a slot; seller-side batch management = future |
| 29 | Wishlist & favourites | Partial | Save outfits and lenders; saved list page = future |
| 30 | Follow shops & announcements | Partial | Follow works; followers notified of holiday mode; announcements = future |
| 35 | Sales report (7-day) | Built | Sales tab for food sellers (total, completed orders, average order value, daily bar chart, completed orders, top items) and lenders (rental income, completed rentals, average rental value, daily earnings, deposits held vs refunded, completed rentals, top items) |
| 36 | Transaction history | Partial | My Orders / My Rentals history; no separate page |
| 38 | Notifications (in-app) | Built | Every order and booking step |
| 39 | Ratings & reviews | Built | Rate & review on completed orders and rentals, one each; updates average + count |
| 14 | Outfit / accessory recommendations | Built | "Complete the look", same-occasion rule |
| 12 | Try Before Rent | Built | Renter requests a fitting (date/time/place); lender accepts or suggests another time; status in My Rentals → Fittings |
| 24 | Kongsi Order | Future | Not shown in the app |
| 26 | Quick Print / price compare | Built | Upload once (PDF page count read in the browser, or type it), every print shop's total side by side, pick one or send to all open shops (first to accept gets it) |
| 37 | In-app messaging | Built | Chat on every food order (with Suggest another time) and rental booking; **Chats** inbox in Seller Mode and the closet with unread badges |
| 40 | Reporting & disputes | Built (rentals) | Renter disputes a return check → lender adds their side → admin sets the final refund; general "Report a problem" = future |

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
31. ~~Admin panel is reachable from every account's profile menu, labelled "Admin panel (demo)".~~ Admin accounts only (presentation part 1), reached through the Admin role in the role switcher.
32. Seller Mode uses the bottom tab bar below 1024 px (buyer side switches at 768 px) because the six seller tabs don't fit at tablet width.
33. Stored data version bumped to 2 after seed changes; browsers with older data quietly get the new seed (and are logged out once).
34. ~~Kongsi Order and Quick Print get labelled "Coming soon" cards on the food page so every P2 feature is visible somewhere.~~ Replaced by 35.
35. **The app only shows working features** (group decision, 2 Dec 2026). No Coming soon buttons, tabs or labels; unbuilt features are listed under "Future features" above. AI virtual try-on is dropped from the project.
36. **No demo shortcuts in the UI** (group decision, 3 Dec 2026): real email + password login, no account switcher, and email codes and location results fixed per account in the seed instead of shown on screen. Reset lives at the hidden `/reset`.
37. Registration has no email-code step any more: the student email is verified once, in Student verification (registered accounts use code `135790`).
38. Passwords are stored as plain text in the browser's data. Fine for a browser-only prototype with fictional accounts; a real version needs a server with hashed passwords.
39. The demo runs in two tabs of one browser: who is logged in is per tab, the data is shared by the browser. Two different browsers or devices still don't share data (no server).
40. Fittings: 30 min to 30 days ahead, 8 AM–11 PM, one open fitting per item per renter. The lender's suggestion starts one hour after the requested time.
41. Disputes: rentals only, within 7 days of the return check, once per booking. The admin can set any refund from RM0 to the full deposit.
42. The Sales report counts completed orders by the calendar day they were completed (orders finished after midnight count on the new day), last 7 days including today.
43. The Chats inbox lists every thread the user is in (buyer and seller side, food and rentals) with a filter, in both Seller Mode and the closet. Threads without messages aren't listed; start them from the order or booking card.
44. Closet Sales counts a rental on the day it was completed (return check, or the admin's decision after a dispute), with deposits shown apart from rental income. "Held" in the report means deposit money the lender kept for late fees or damage. "Still holding" means deposits taken at pickup that haven't been checked yet.
45. Print price = pages × price per page × copies + binding per copy; sides don't change the price. Only the file name and page count are stored (no file storage in a browser-only prototype). PDF pages are counted by reading page objects; other cases ask the buyer.
46. Quick Print "send to all" books each open print shop's next free slot and makes one request per shop; the first to accept gets it and the other copies are deleted (not kept as cancelled), so neither the buyer nor the other shops see clutter.

## Known bugs & limitations

- **Data is per-browser.** All tabs of one browser share the data (live); other browsers and devices have their own copy. `/reset` restores the seed.
- If localStorage is full or blocked (e.g. some private modes), changes last until reload; a warning is logged to the console.
- Seed changes only show after `/reset` in a browser that already has saved data (unless the data version is bumped).
- Orders and bookings sent to the other seeded shops and closets (Air Mira, Teh Syafiq, Nurul, Fatin, Dayana…) are answered by logging in as that owner (`<id>@student.uitm.edu.my` / `siswa2026`, e.g. `mira@student.uitm.edu.my`).
- Toasts appear at the top of the screen and can briefly cover the nav.
- Preview deployments (`siswamart-<hash>-aiman-j.vercel.app`) are behind Vercel Authentication (the default). Share only https://siswamart.vercel.app.
- The demo clock keeps running: after ~3 h of continuous testing late-night shops start closing (Ramen at 11:59 PM). Reloading after 3 h away resets the clock to 8:45 PM.
- Admin access is checked in the browser only (the page and every admin action). Real enforcement needs a server.
- Nested dialogs both close on Escape.
- Time slots are for **tonight only**: you can't book a slot for a later night, and ordering is still only possible while the shop is open. Slot capacity counts orders placed since the shop opened tonight.
- Approved new sellers' shops start OFF and need a menu check before going live.
- "Duplicate tab" in the browser copies who is logged in. Open the second tab with Ctrl+T.
- `npx tsc` can report stale route types if the dev server's `.next/dev/types` is older than a build; running `npm run build` first fixes it (no effect on the app).
- Print requests carry only the file name and page count: the shop never receives the document itself (a real version needs file storage on a server). PDFs with compressed page trees, and Word files, need the page count typed in.
