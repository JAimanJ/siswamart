# SiswaMart · build progress

Running log for Aiman. Newest part at the bottom of each section.
Every part is committed separately after `npm run build`, `npx eslint src` and `npx tsc --noEmit` pass.

## Status

| Part | Screens | Status | Commit |
|---|---|---|---|
| Phase 1 foundation + buyer food flow | 01–12 | Done | `Phase 1 + buyer food flow` |
| Seller side | 21–23 | Done | `Seller side` |
| Renter (fashion) | 13–19 | Next | |
| Lender (closet) | 24–27 | Planned | |
| Verification + admin | 28–31 | Planned | |
| Phase 3 polish (375px, empty states, Coming soon) | all | Planned | |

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

## Known bugs & limitations

- **Data is per-browser.** Each tester's browser has its own copy; nothing is shared between devices. Reset demo data restores the seed.
- If localStorage is full or blocked (e.g. some private modes), changes last until reload; a warning is logged to the console.
- Seed changes only show after **Reset demo data** in a browser that already has saved data.
- Orders to shops whose owner isn't a demo account (e.g. Ramen Malam by Aina) can only be accepted by logging in as that owner (`aina@student.uitm.edu.my` / `demo1234`). The walkthrough uses Nasi Goreng Kak Lin.
- Toasts appear at the top of the screen and can briefly cover the nav.
