# SiswaMart by SiswaHub (prototype)

Campus marketplace prototype for UiTM Shah Alam students (ENT600, report section 3.4.4).
Next.js (App Router) + TypeScript + Tailwind CSS. **Demo data only, no backend:** everything lives in the
browser's `localStorage`.

> Work in progress. The full README (demo accounts, testing walkthrough, deploy URL) comes in Phase 4.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build check
```

No environment variables are needed.

## Demo accounts

Every demo password is `demo1234`, or use the one-tap buttons on the login screen.

| Role | Account |
|---|---|
| Buyer / Renter (starts unverified) | shaza.demo@student.uitm.edu.my |
| Food Seller | kaklin.demo@student.uitm.edu.my |
| Lender | aisyah.demo@student.uitm.edu.my |
| Admin | admin.demo@siswahub.my |
| Unverified user | balqis.demo@student.uitm.edu.my |

Registering a new account uses the demo email code `246810`. Profile menu → **Reset demo data** restores the seed.

## Where things live

- `src/data/seed.ts`: demo data (shops, menus, outfits, bookings, users)
- `src/data/types.ts`: data model
- `src/lib/store.ts`: the only data layer (localStorage with fallback to the seed)
- `src/lib/actions.ts`: every write (orders, cart, roles…)
- `src/lib/derive.ts`: business rules (open/closed, prices, proximity, verification)

## Credits

Food and role icons: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT licence), bundled in `public/emoji`.
Design: Shaza's prototype screenshots.
