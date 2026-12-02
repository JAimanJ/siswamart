# SiswaMart by SiswaHub (prototype)

Campus marketplace prototype for UiTM Shah Alam students (ENT600, report section 3.4.4):
order food from students in your college, and rent or lend outfits for convocation and events.

**Live demo:** https://siswamart.vercel.app

Next.js (App Router) + TypeScript + Tailwind CSS. **Demo data only, no backend:** everything lives in
your browser's `localStorage`. Nothing you do reaches other testers, and no real payments, emails or
location checks happen.

## Before you test

- Use a laptop or a phone. Both layouts are supported (phones get a bottom tab bar).
- Your browser keeps its own copy of the data. If things look odd, open the profile menu
  (your avatar, or **Me** on a phone) and choose **Reset demo data**.
- The app runs on a **demo clock** that starts at **Wed 25 Nov 2026, 8:45 PM**, so the night shops are open.
  If you are away for more than 3 hours it jumps back to 8:45 PM.
- Use the **Demo · switch account** list in the profile menu to jump between people. That way one tester
  can place an order and then accept it as the seller without logging out.

## Demo accounts

Every password is `demo1234`, or tap a demo account on the login screen.

| Person | Role | Email |
|---|---|---|
| Shaza | Buyer / Renter (starts unverified) | shaza.demo@student.uitm.edu.my |
| Kak Lin | Food seller: Nasi Goreng Kak Lin | kaklin.demo@student.uitm.edu.my |
| Aisyah | Lender: Aisyah's Modest Closet | aisyah.demo@student.uitm.edu.my |
| Admin | Admin | admin.demo@siswahub.my |
| Balqis | New, unverified user | balqis.demo@student.uitm.edu.my |
| Aina | Food seller: Ramen Malam by Aina (switch menu only) | aina@student.uitm.edu.my |
| Syahirah | Lender: Ivory Lace kurung (switch menu only) | syahirah@student.uitm.edu.my |

To register a new account, use any `@student.uitm.edu.my` email. The demo email code is always `246810`.

## Testing walkthrough

Each part takes about 5 minutes. Do them in order the first time, because part 3 verifies Shaza for part 4.
Log in as **Shaza** to start.

### 1. Order food (Shaza → Kak Lin)

1. On the home page press **Explore** on **Food Marketplace**, then open **Nasi Goreng Kak Lin**.
2. Press **+ Add** on Nasi Goreng. The order panel opens.
3. Under **Pickup time** pick one of Kak Lin's time slots (each shows how many places are left), keep Pickup, then press **Send Order Request**.
4. Open **My Orders**. The order shows as *Requested*.
5. Profile menu → **Demo · switch account** → **Kak Lin**. You land in pink **Seller Mode**.
6. Go to **Orders**. Under New Requests press **Accept**, then **Start preparing**, then **Mark ready**.
7. Switch back to **Shaza** → **My Orders**. The order is *Ready* and shows a **4-digit pickup code**. Note it down.
8. Switch to **Kak Lin** → **Orders**. On the Ready card type the code into **Buyer's pickup code** and press **Complete**.
   A wrong code is rejected. The order moves to Completed.
9. Switch to **Shaza** → **My Orders** → **Completed**. Next to **Order again** press **Rate & review**, pick 1–5 stars,
   write a short comment and press **Submit review**. The button changes to **Reviewed ★X**, and the review shows
   on Kak Lin's shop page with the new average and review count. Each order can be reviewed once.
   (Shaza also has a ready-made completed Teh Ais order to rate straight away.)

Also try as Kak Lin: **Decline** an order (a reason is required), **Busy mode** and **Holiday mode** on
**Today**, change stock on **Items**, and edit hours on **My Shop**. Shaza gets a notification (the bell) at every step.

**Pickup time slots (Kak Lin → My Shop → Pickup & COD time slots):** add, change or remove slots and set
**Orders per slot**. Each slot shows how many orders it has tonight. Set the closing time earlier and the later
slots are flagged *Outside opening hours*. Save, then as Shaza the order panel only offers those slots.
Set Orders per slot to 1 and order once: that slot then shows **Full** and can't be picked.

### 2. Ramen Malam (Shaza → Aina)

1. As Shaza, order a **Cheese Ramen** from **Ramen Malam by Aina** in the same way. In the order panel the
   **9:30–10:00 PM** slot is already **Full** (3 orders) and **12:00–12:30 AM** is greyed out as *Outside hours*
   (Aina closes at 11:59 PM), so neither can be picked. Slots that have already started tonight are hidden.
2. Switch to **Aina · Ramen** in the switch-account list and accept it under **Orders**.

**Order chat and a different pickup time (Shaza ↔ Aina):**

1. As Shaza, open **My Orders**. Ramen order **#SM3595** has a yellow note: Aina suggested **10:00–10:30 PM**
   because 9:30 is full, and **Chat with seller** (just *Chat* on phones) shows 1 new message.
2. Open the chat. Send a message, then press **Accept 10:00–10:30 PM**. The order's time changes
   (you can also accept or **Keep my time** straight from the yellow note on the card).
3. Switch to **Aina** → **Orders**. **Chat with buyer** on the card shows the new messages. Reply in the chat.
4. On a **New Request** card press **Suggest another time**, pick a free slot and send it. It appears in that
   order's chat. Switch back to Shaza to accept it or keep the original time.

Each message sends a notification to the other side; tapping it opens that order's chat.

### 3. Student verification (Shaza)

Renting and lending need a verified student. Ordering food does not.

1. As Shaza, open the profile menu → **Student verification** (or press **Verify now** on the home banner).
2. **Step 1:** enter `shaza.demo@student.uitm.edu.my`, press **Send code**, type `246810`, press **Verify email**.
   A non-UiTM email or a wrong code is rejected.
3. **Step 2:** under *Demo result of the next check* choose **Outside zone** and press **Check my location**.
   It fails, and **Can't verify location?** offers a manual review.
4. Choose **Inside zone** and press **Check my location** again. Shaza is now fully verified.
   (The location check is simulated: the browser never asks for your real location.)
5. Optional: the **Developer test panel** at the bottom jumps straight to Verified, Outside, Expired,
   Manual review pending, Approved or back to unverified.

### 4. Rent an outfit (Shaza → Aisyah)

1. As Shaza, open **Fashion Rental** → browse, or search for **Navy Kebaya Labuh** (Aisyah's closet).
2. In **Book this outfit**, tap **26 Nov** then **28 Nov**. The price shows 3 days × RM18 + RM40 refundable deposit = **RM94**.
   Booked and blocked days (see the calendar legend) can't be picked.
3. Press **Send booking request**, then **View My Rentals** to see the 5-step tracker.
4. Switch to **Aisyah**. The closet **Overview** lists the request under **To do**.
5. Open **Bookings** → **Pending** → **Accept**. Then **Confirmed** → **Mark picked up**.
6. **Active** → **Mark returned** → **Check return & refund deposit**. Set late days to 1 and press **Complete rental**.
   RM5 is kept from the deposit and the rest is refunded.
7. Switch to **Shaza** → **My Orders** → **My Rentals** → Past. The rental is Completed and shows the deposit deduction.
8. Press **Chat with lender** on the same card to message Aisyah about the rental; switch to Aisyah and reply from
   **Bookings** (or the **To do** list) with **Chat with renter**. Shaza's older rental **#RT1975** already has a chat with
   Aisyah and one unread message (also in the notification bell).
9. Press **Rate & review** on it. The review shows under **What renters say** on Aisyah's lender page
   (Fashion → Lenders → Aisyah's Modest Closet) and updates her rating.

Also try as Aisyah: the pending booking **RT2014** shows a **date clash** warning and can only be declined.
On **Listings** you can block dates (**Dates**), **Pause**, **Duplicate**, **Edit** and **+ Add Rental Item**.

### 5. Ivory Lace (Shaza → Syahirah)

1. As Shaza (verified), open **Ivory Lace Baju Kurung**, pick two free days and send a booking request.
2. Switch to **Syahirah · Ivory Lace** → **Bookings** → **Accept**.

### 6. Apply for a role and approve it (Balqis → Admin)

1. Switch to **Balqis**. Profile menu → **Food seller → Apply** (or go to `/apply/food-seller`).
2. Fill in the shop name, what you sell, pickup point and sample items written like `Maggi goreng RM4.50, Teh ais RM2`.
   Tick the food handler declaration and press **Send application**.
3. Switch to **Admin** → **Applications**. The new application carries a red *Student email NOT verified* warning.
   Press **Approve**. (**Reject** and **Ask for more info** need a note.)
4. Switch back to **Balqis**. The account now has the Food seller role, and the new shop's menu is made from the sample items.
   New shops start **OFF** until the seller turns them on in **Today**.

Admin also has **Users** (approve or reject manual location reviews, reset someone's verification) and
**Zones** (turn zones on or off, add a zone, allowed email domains, how long a location check lasts).

### 7. Things that are not built yet

The app only shows features that work, so there are no "Coming soon" buttons to test. Features planned for
later (Kongsi Order, Quick Print, the saved-items page, 7-day sales
reports, reporting and disputes, more admin tools) are listed in
[PROGRESS.md](PROGRESS.md#future-features-not-in-the-app).

### Reporting a problem

Tell us:

- which account you were using and which step of this walkthrough you were on
- phone or laptop, and which browser
- what you expected and what happened (a screenshot helps)

Then try **Reset demo data** to see if it happens again from a fresh start.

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

- `src/data/seed.ts`: demo data (shops, menus, outfits, bookings, users, demo accounts)
- `src/data/types.ts`: data model
- `src/lib/store.ts`: the only data layer (localStorage with fallback to the seed)
- `src/lib/actions.ts`: every write (orders, cart, roles…)
- `src/lib/derive.ts`: business rules (open/closed, prices, proximity, verification)

Build log, design decisions and known limitations: [PROGRESS.md](PROGRESS.md).

## Credits

Food and role icons: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT licence), bundled in `public/emoji`.
Design: Shaza's prototype screenshots.
