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
| Phase 3 polish (375px, empty states, Coming soon) | all | Next | |

### Seller side (21–23)
- Pink **Seller Mode** header with Today / Orders / Items / My Shop tabs (Sales and Chats show *Soon*).
- "My shop" bar: shop switcher, live status, **+ Open a closet** (→ apply as lender), *Demo seller* tag, **Switch to Buyer Mode**.
- **Today**: Shop ON/OFF switch, 4 stat cards, **Busy mode** (pause 15/30 min, resume, order limit tonight), **Holiday mode** (message + back-on date, notifies followers), item availability & stock steppers.
- **Orders board**: New Requests → Accepted (incl. Preparing) → Ready for Pickup → Completed.
  Accept (checks + reserves stock), Decline with a reason, Start preparing, Mark ready,
  **Complete by entering the buyer's 4-digit pickup code**, payment received tick, view uploaded receipt → confirm, undo paid.
  Declined/cancelled are behind a "Show declined & cancelled" toggle.
- **Items**: add / edit / remove menu items (icon, colour, price, unit, stock or unlimited, add-ons), hide/show toggle.
- **My Shop**: name, icon, description, banner text, card line, opening days and hours, pickup point, prep time, COD fee, payment methods.
- Buyers get an in-app notification at every step.
- Profile menu now has **Demo · switch account** (Shaza, Kak Lin, Aisyah, Admin, Balqis), so one tester can play both sides without logging out.

### Renter (13–19)
- **Fashion home**: search, verify banner, Browse by Category / by Lender cards, Browse by Occasion chips with counts, New outfits, Popular for convocation, Lenders near you, AI try-on (Future label).
- **Browse**: category tiles with counts, sort (Newest / Lowest / Highest / Popularity), filters (search, size, price per day, pickup college, occasion, available today) as a sidebar on desktop and a sheet on mobile. Works from `?category=`, `?occasion=` and `?q=` links.
- **Lenders**: list by college, lender profile with collection, reviews, Save lender.
- **Listing**: illustration, status, condition, occasion tags, size & measurements, lender card, rental terms (screen 18), booking calendar (screen 19) with Available / Booked / Blocked / Pending states, min–max days, price × days + refundable deposit = total, note to lender, **Send booking request**.
  Unverified users see "Verify to rent" instead. Request fitting = Coming soon (P2). Complete the look = same-occasion rule (P2, built because it's one function).
- **My Rentals** (My Orders → My Rentals): Current / Past, 5-step tracker (Requested → Confirmed → Picked up → Returned → Completed), next-step text, cancel booking.

### Lender (24–27)
- Closet bar (closet name, college, active listings, **+ Open a shop** / My shop, *Demo seller* tag, Switch to Buyer Mode), Today chips (rental + fitting requests), closet header with **View public profile** and **+ Add Rental Item**.
- **Overview**: Requests to answer, Pickups in 7 days, Out with renters (late count), Earned this month; **To do** sorted by urgency (requests with clash warning, fittings, pickups, returns due, return checks); **This week** 7-day strip (Pickup / Return / Out with renter / Fitting).
- **Bookings**: Pending · Confirmed · Active · Completed · Cancelled · Disputed. Accept (blocked when dates clash with a confirmed booking or a blocked day), Decline with reason, **Mark picked up** (rental paid, deposit held), **Mark returned** → **Return check** (condition, late days × RM5, damage) → deposit refund or partial refund → Completed. Renter is notified at each step and sees the refund in My Rentals.
- **Listings**: All / Active / Rented out / Paused table with price, requests, status, next booking, earned; **Edit**, **Dates** (tap to block/unblock days on the calendar), **Duplicate** (as a paused copy), **Pause/Resume**, add/remove listing form (category, size, condition, occasions, price, deposit, min/max days, pickup spot, measurements, illustration colour).
- **Fittings**: answer seeded Try Before Rent requests (Accept / Other time). Renters can't create new ones yet (P2).
- **Chats**: Coming soon (P2).
- Modals and sheets now render in a portal, so dialogs opened from dropdowns (e.g. Reset demo data) work with a real mouse click.

### Verification + admin (28–31), applications, profile
- **Student verification**: 4 status cards; **Step 1** student email (domain must be in the admin's allowed list) → demo code `246810`; **Step 2** location eligibility, mocked: "Check my location" waits 1.2 s and returns Inside/Outside (you pick the next result), saves only zone + result + time + expiry (30 days by default), never coordinates; **Can't verify location?** → manual review request.
- **Developer test panel** (screen 29): one tap to Verified / Outside / Expired / Manual review pending / Approved / Back to unverified.
- **Apply** (`/apply/food-seller`, `/apply/lender`): shop/closet name, category, what you sell, pickup, sample items with prices, hours or availability, payment, food handler declaration (required for food). Pending state with withdraw; "needs more info" and "rejected" notes with resubmit.
- **Admin** (`/admin`, open to every account as "demo access"): 7 stat cards; **Applications** (Open / Approved / Rejected / All, verification warning, detail grid, note required for Reject / Ask for more info, **Approve** unlocks the role and creates the shop or closet; for food shops the sample items become menu items); **Users** (manual location reviews approve/reject, all users with roles + verification, reset verification); **Zones** (toggle zones, add a zone, allowed email domains, location expiry days). Policy, Listings, Disputes, Reports, Categories = Coming soon.
- **Profile**: display/full name, phone, college/block/room, roles, verification, quick links to apply.

## Decisions (picked closest to the screenshots)

1. Folder is `VSCODE/siswamart` (the original folder could not be renamed while the session ran inside it; it is empty and can be deleted).
2. `cacheComponents` / Partial Prerendering are **off**: the app is browser-only (all data in localStorage), so there is nothing to prerender and the dev validator errored on every route.
3. Hero stat pills show the count once (the prototype showed it twice).
4. Login's third feature card ("Students only") is invented; it was cut off in the screenshot.
5. The order panel adds method / preferred time / payment / note under the items (needed for feature 23).
6. Food ordering does **not** require verification (Shaza is unverified but has orders in the screenshots). Renting and lending do.
7. Quick-filter counts are computed from seed data, so they differ slightly from the screenshot numbers.
8. Follow (shop page) and the notifications dropdown are small P1 items that were already in every screenshot, so they are built.
9. Mobile uses a bottom tab bar: Home / Shop / Search / Orders / Me (buyer) and Today / Orders / Items / My Shop / Me (seller).
10. Demo clock: Wed 25 Nov 2026, 8:45 PM, runs forward in real time, and jumps back to the start after 3 hours away.
11. **Preparing** is a sub-state of Accepted: the seller board keeps the screenshot's 4 columns and shows a *Preparing* chip.
12. Pickup code is visible to the buyer from **Accepted** onward (screenshot 12).
13. Stock is reserved when the seller **accepts**, not when the buyer requests (an order request isn't a sale yet).
14. "Payment received" is pre-ticked on completion for cash orders or when a receipt was uploaded; DuitNow orders without a receipt complete as unpaid unless the seller ticks it.
15. Only one shop per seller in the prototype; "Open another shop" says Coming soon.
16. Kak Lin's shop icon changed to the curry-rice bowl, closer to the orange bowl in screenshots 21–23.
17. Ivory Lace's blocked days moved to 5–6 Dec (in screenshot 19 the 28th looks pale only mid-animation; screenshot 20 shows it selectable).
18. A renter can request dates that overlap someone else's **pending** request (lender resolves the clash, as in screenshot 25); dates held by a **confirmed/active** booking or blocked by the lender can't be picked.
19. Payment for rentals happens at pickup (rental + deposit, cash or DuitNow); no in-app payment step, like food.
20. Desktop listing page keeps the screenshots' single-column stack of cards rather than a side booking panel.
21. "Available" on outfit cards means not out with a renter today; future bookings show on the calendar.
22. "Active" bookings tab also lists **Return pending** items (the screenshot has no separate tab), with a chip.
23. Return check is built (feature 16, P1) because the handoff's P0 flow needs Active → Return Pending → Completed; late fee defaults to RM5/day from the deposit.
24. A lender whose verification lapsed can still see the closet but can't add listings (banner links to /verify).
25. Duplicated listings start **paused** so a lender can edit before renters see the copy.
26. Removing a listing is blocked while it has open bookings (pause instead).
27. "Earned this month" = rental totals of bookings completed this month (deposits excluded).
28. Location check is fully mocked: the browser's real geolocation is never requested (handoff: OTP and location mocked). A small "Demo result of the next check" switch picks Inside/Outside.
29. Students can apply for a role before verifying (screenshot 31 shows an unverified applicant); admins see a red warning and decide.
30. Approved food shops start **OFF** with default hours Sun–Thu 9:00–11:30 PM so the new seller sets up first.
31. Admin panel is reachable from every account's profile menu, labelled "Admin panel (demo)" as in screenshot 20; the Admin demo account also has the Admin role in the role switcher.

## Known bugs & limitations

- **Data is per-browser.** Each tester's browser has its own copy; nothing is shared between devices. Reset demo data restores the seed.
- If localStorage is full or blocked (e.g. some private modes), changes last until reload; a warning is logged to the console.
- Seed changes only show after **Reset demo data** in a browser that already has saved data.
- Orders to shops whose owner isn't a demo account (e.g. Ramen Malam by Aina) can only be accepted by logging in as that owner (`aina@student.uitm.edu.my` / `demo1234`). The walkthrough uses Nasi Goreng Kak Lin.
- Rentals from closets whose owner isn't a demo account (e.g. Syahirah's Ivory Lace) can only be confirmed by logging in as that owner. The walkthrough uses Aisyah's items.
- Toasts appear at the top of the screen and can briefly cover the nav.
