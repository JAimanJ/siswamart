# SiswaMart by SiswaHub (prototype)

Campus marketplace prototype for UiTM Shah Alam students (ENT600, report section 3.4.4):
order food from students in your college, and rent or lend outfits for convocation and events.

**Live:** https://siswamart.vercel.app

Next.js (App Router) + TypeScript + Tailwind CSS. **No backend:** everything lives in the browser.
Shops, orders, bookings, chats and notifications are kept in `localStorage`, so every tab in the same
browser shares them and sees changes live. Who is logged in is kept per tab (`sessionStorage`), so two tabs
can be two different people. Nothing reaches other testers' browsers, and no real payments, emails or GPS
checks happen.

## Accounts and presentation scripts

All accounts, passwords, email codes and step-by-step demo scripts are in **[DEMO-ACCOUNTS.md](DEMO-ACCOUNTS.md)**.
In short: every seeded account's password is `siswa2026`.

| Account | Email | Use it for |
|---|---|---|
| Shaza | `shaza.nabihah@student.uitm.edu.my` | Verified buyer / renter |
| Balqis | `balqis.sofea@student.uitm.edu.my` | Unverified → verifies successfully |
| Irdina | `irdina.huda@student.uitm.edu.my` | Unverified, outside campus → manual review |
| Danish | `danish.hakimi@student.uitm.edu.my` | Verified, applies as food seller |
| Kak Lin / Aina | `linda.ahmad@…` / `aina.sofiya@…` | Food sellers |
| Aisyah / Syahirah | `aisyah.humaira@…` / `nur.syahirah@…` | Lenders |
| Hana / Farah | `hana.batrisyia@…` / `farah.aqilah@…` | Print sellers (print requests, Quick Print) |
| Admin | `admin@siswahub.my` | Admin panel (admin accounts only) |

## Before you test

- **Reset first:** open `/reset` (e.g. https://siswamart.vercel.app/reset) and press **Reset all data**.
  It isn't linked anywhere in the app.
- **Two tabs, two people:** log in as the buyer in one tab and the seller in another tab of the same browser
  window. An order placed in one tab appears in the other without a refresh. Open the second tab with
  Ctrl+T, not *Duplicate tab* (that copies who is logged in).
- Use a laptop or a phone. Both layouts are supported (phones get a bottom tab bar and a row of sections in Seller Mode).
- The app clock starts at **Wed 25 Nov 2026, 8:45 PM**, so the night shops are open.
  If you are away for more than 3 hours it jumps back to 8:45 PM.
- Switch between Buyer, Food seller, Lender and Admin (if you have that role) from the profile menu
  (your avatar, or **Me** on a phone). To be someone else, log out and log in as them, or use another tab.

## What to test

Follow the scripts in [DEMO-ACCOUNTS.md](DEMO-ACCOUNTS.md):

1. Two-tab food order (Shaza ↔ Kak Lin), with pickup code and order chat
2. Rental booking with return check (Shaza ↔ Aisyah)
3. Student verification that succeeds (Balqis)
4. Location outside campus → manual review → admin approves (Irdina ↔ Admin)
5. Food seller application → admin approves (Danish ↔ Admin)
6. Try Before Rent: request a fitting, lender accepts or suggests another time (Shaza ↔ Aisyah)
7. Rental dispute → admin sets the final refund (Shaza ↔ Aisyah ↔ Admin)
8. **Sales** reports (7 days) for food sellers and lenders, and the **Chats** inbox (Kak Lin, Aisyah)
9. Printing: upload a document, price list, print request through Seller Mode, and **Quick Print** to every open print shop (Shaza ↔ Hana ↔ Farah)

Also built: registration with your own password, ratings & reviews on completed orders and rentals,
seller pickup time slots, busy / holiday mode, stock, listings and calendar blocking, search and filters,
notifications. Features planned for later are listed in [PROGRESS.md](PROGRESS.md#future-features-not-in-the-app).

### Reporting a problem

Tell us:

- which account you were using and which script step you were on
- phone or laptop, and which browser
- what you expected and what happened (a screenshot helps)

Then reset at `/reset` and see if it happens again from a fresh start.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build check
```

No environment variables are needed.

## Deploy

The live demo is deployed to the Vercel project `siswamart` with the Vercel CLI (no Git integration).
Log in once with `npx vercel login`, then:

```bash
npx vercel deploy --project siswamart          # preview (needs a Vercel login to view)
npx vercel deploy --prod --project siswamart   # production: https://siswamart.vercel.app
```

Share only the production link with testers. Preview links are behind Vercel's login.

## Where things live

- `src/data/seed.ts`: starting data (shops, menus, outfits, bookings, chats, the scenario accounts)
- `src/data/types.ts`: data model
- `src/lib/store.ts`: the only data layer: shared data in `localStorage` (live across tabs), who is logged in in `sessionStorage` (per tab)
- `src/lib/actions.ts`: every write (orders, cart, roles…)
- `src/lib/derive.ts`: business rules (open/closed, prices, proximity, verification)
- `src/lib/fitting-actions.ts`, `dispute-actions.ts`, `chat-actions.ts`, `sales.ts`: Try Before Rent, rental disputes, chats, the 7-day sales reports (food orders and rentals)
- `src/lib/print.ts`, `print-actions.ts`, `src/components/print/`, `src/app/food/quick-print/`: print shops (price list, upload with PDF page count, print requests) and Quick Print

Build log, design decisions and known limitations: [PROGRESS.md](PROGRESS.md).

## Credits

Food and role icons: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT licence), bundled in `public/emoji`.
Design: Shaza's prototype screenshots.
