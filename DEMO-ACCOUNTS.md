# SiswaMart · demo accounts & presentation scripts

All accounts below are **fictional** students made up for the presentation. None of them use a real student ID.

## Before you present

1. Open **https://siswamart.vercel.app/reset** and press **Reset all data**. Every account, shop, order, booking, chat and notification goes back to the starting data. Nothing in the app links to this page; type the address yourself.
2. Use **one browser window with two tabs**. Each tab is logged in as its own person. Changes in one tab show up in the other tab straight away, with no refresh.
   - Open the second tab by typing the address or pressing **Ctrl+T**. Don't use *Duplicate tab*: it copies who is logged in.
   - Data is saved in the browser. Two different browsers or two laptops do **not** share data.
3. The app clock starts at **Wed 25 Nov 2026, 8:45 PM** and runs in real time. Kak Lin's and Aina's shops are open at that time.

## Accounts

The password for every account is **`siswa2026`**.

| Name | Email (log in with this) | Email code | Role(s) | Verified? | Location check gives | Demo it for |
|---|---|---|---|---|---|---|
| Shaza Nabihah | `shaza.nabihah@student.uitm.edu.my` | `482915` | Buyer / renter | ✅ Verified | Inside campus | Food order, rental booking |
| Balqis Sofea | `balqis.sofea@student.uitm.edu.my` | `731864` | Buyer | ❌ Unverified | **Inside** campus | Verification that succeeds |
| Irdina Huda | `irdina.huda@student.uitm.edu.my` | `265037` | Buyer | ❌ Unverified | **Outside** campus | Manual review → admin approves |
| Danish Hakimi | `danish.hakimi@student.uitm.edu.my` | `904726` | Buyer (no shop) | ✅ Verified | Inside campus | Apply as food seller → admin approves |
| Kak Lin (Nur Linda Ahmad) | `linda.ahmad@student.uitm.edu.my` | `318452` | Food seller · *Nasi Goreng Kak Lin* | ✅ Verified | Inside campus | Accept the food order |
| Aina (Nur Aina Sofiya) | `aina.sofiya@student.uitm.edu.my` | `657290` | Food seller · *Ramen Malam by Aina* | ✅ Verified | Inside campus | Order chat, *Suggest another time* |
| Aisyah Humaira | `aisyah.humaira@student.uitm.edu.my` | `549163` | Lender · *Aisyah's Modest Closet* | ✅ Verified | Inside campus | Rental booking, Closet → Sales |
| Nur Syahirah | `nur.syahirah@student.uitm.edu.my` | `820374` | Lender · *Syahirah's Convo Closet* | ✅ Verified | Inside campus | Ivory Lace kurung bookings |
| Hana Batrisyia | `hana.batrisyia@student.uitm.edu.my` | `573018` | Print seller · *Print & Scan by Hana* | ✅ Verified | Inside campus | Print requests, price list, Quick Print |
| Farah Aqilah | `farah.aqilah@student.uitm.edu.my` | `416829` | Print seller · *CetakLaju by Farah* | ✅ Verified | Inside campus | Quick Print (accepts first) |
| SiswaHub Admin | `admin@siswahub.my` | – | Admin | – | – | Applications, manual reviews, zones |

- **Email code**: the 6-digit code you type on *Student verification → Step 1*. It's the code "in that student's inbox". Each account has its own, and the app never shows it on screen.
- **Location check gives**: no real GPS is read. Each account always gets the same result, so the demo goes the same way every time.
- After logging in, sellers and lenders land in Seller Mode / their closet and the admin lands on the admin panel. Switch roles from the profile menu (top right, or **Me** on a phone).
- The admin panel is only open to the Admin account. Other accounts see "Admins only".
- **Accounts you register in the app** use the email code `135790` and pass the location check.
- The other seeded students (shop owners Mira, Syafiq, Wani, Ana, Nadia; lenders Nurul, Fatin, Dayana; Iman, Nabila, Qistina, Hidayah) log in with `<id>@student.uitm.edu.my` (e.g. `mira@student.uitm.edu.my`) and the same password. You don't need them for the scripts.

## Scripts

Each script starts from fresh data (`/reset`). Tab 1 and Tab 2 are two tabs in the same browser window.

### 1. Two-tab food order (Shaza ↔ Kak Lin)

1. **Tab 1**: log in as **Shaza**. Go to **Food** → **Nasi Goreng Kak Lin**.
2. **Tab 2**: log in as **Kak Lin**. She lands in Seller Mode. Open **Orders**.
3. **Tab 1**: tap **+ Add** on *Nasi Goreng*, pick a pickup time slot, choose DuitNow or cash, tap **Send Order Request**.
4. **Tab 2**: the order appears under **New Requests** without a refresh, and the bell shows a new notification. Tap **Accept**.
5. **Tab 1**: open **My Orders**. The order now shows **Accepted** and the 4-digit **pickup code**. Shaza gets a notification.
6. **Tab 2**: **Start preparing** → **Mark ready**. Tab 1 shows *Ready for pickup*.
7. **Tab 2**: **Complete**, type the 4-digit code from Tab 1. Tab 1 shows *Completed* with **Rate & review**.
8. Optional: **Chat with seller** / **Chat with buyer** on the order card. Messages arrive live in the other tab.

### 2. Rental booking (Shaza ↔ Aisyah)

1. **Tab 1**: **Shaza** → **Fashion** → *Navy Kebaya Labuh* (Aisyah's Modest Closet).
2. Pick two days on the calendar (e.g. 1–2 Dec). The total shows price × days + refundable deposit. Tap **Send booking request**.
3. **Tab 2**: log in as **Aisyah**. She lands in her closet. **Bookings → Pending**: the request is there. Tap **Accept**.
4. **Tab 1**: **My Orders → My Rentals** shows **Confirmed**.
5. **Tab 2**: **Confirmed** → **Mark picked up** (rental paid, deposit held) → **Active** → **Mark returned** → **Return check**: condition, late days, damage deduction → **Complete**.
6. **Tab 1**: the rental is **Completed** with the deposit refund (full or partial). **Rate & review** is now available.

### 3. Verification that succeeds (Balqis)

1. Log in as **Balqis**. The yellow banner says she must verify to rent or lend. Open the profile menu → **Student verification**.
2. **Step 1**: enter `balqis.sofea@student.uitm.edu.my` → **Send code** → type **`731864`** → **Verify email**. (A wrong code is rejected.)
3. **Step 2**: **Check my location** → *Inside UiTM Shah Alam main campus*, valid for 30 days. Only the zone, result, time and expiry are saved, never coordinates.
4. The status card turns **Verified**. Open any outfit: **Send booking request** is now available instead of *Verify to rent*.

### 4. Manual review (Irdina → Admin)

1. **Tab 1**: log in as **Irdina** → **Student verification**.
2. **Step 1**: `irdina.huda@student.uitm.edu.my` → code **`265037`** → verified.
3. **Step 2**: **Check my location** → **Outside the approved zones** (it stays outside every time).
4. Tap **Can't verify location?**, write a reason (e.g. "I rent a room in Seksyen 7 with three other UiTM students.") → **Send for review**. Status: *Manual review pending*. Renting is still blocked.
5. **Tab 2**: log in as **Admin** → **Users**. Irdina is under manual reviews with her reason. Tap **Approve**.
6. **Tab 1**: Irdina gets a notification and the page shows **Verified · Approved by manual review**. She can now rent.

### 5. Seller application (Danish → Admin)

1. **Tab 1**: log in as **Danish**. Profile menu → **Food seller → Apply** (or open Seller Mode: "You're not a food seller yet").
2. Fill in the shop name (e.g. *Maggi Malam Danish*), what you sell, sample items with prices (e.g. `Maggi Goreng RM4, Maggi Sup Telur RM4.50`), tick the food handler declaration → **Send application**. Status: *Submitted*.
3. **Tab 2**: **Admin** → **Applications**: Danish's application, verified (no red warning). Tap **Approve**.
4. **Tab 1**: Danish gets "You're approved!". The profile menu now has **Food seller**. Seller Mode shows his new shop, which starts **OFF**, with the sample items as menu items.

### 6. Try Before Rent (Shaza ↔ Aisyah)

1. **Tab 1**: **Shaza** → **Fashion** → *Navy Kebaya Labuh*. Under **Try before you rent**, tap **Request fitting**.
2. Pick a date and time (e.g. tomorrow 5:00 PM). The place is already filled in with Aisyah's pickup spot (*Kolej Melati lobby*), and you can change it. Add a note if you like → **Send fitting request**.
3. **Tab 2**: **Aisyah** gets a notification. **Closet → Fittings** (or the *fitting requests* chip under Today) shows Shaza's request as **New request**.
4. Either tap **Accept**, or tap **Suggest another time**, pick a new time or place → **Send suggestion**.
5. **Tab 1**: **My Orders → My Rentals → Fittings** shows the status live: *Accepted*, or *New time suggested* with **Accept new time** / **Can't make it**. Shaza's answer notifies Aisyah.
- Only verified students can request a fitting (log in as Balqis before she verifies: the button is disabled).
- Shaza already has an accepted fitting for the *Ivory Lace Baju Kurung* (Syahirah), and Aisyah has a pending one from Nabila. Both are there after a reset.

### 7. Rental dispute (Shaza → Aisyah → Admin)

Shaza's rental **#RT2012** (*Dusty Pink Baju Kurung Moden*, Aisyah's closet) is already done: Aisyah's return check kept **RM15** of the RM30 deposit (1 late day + washing). In the chat, Aisyah agreed to the later return. You can also make your own: finish script 2 with a deduction in the return check.

1. **Tab 1**: **Shaza** → **My Orders → My Rentals → Past** → #RT2012 → **Raise a dispute**. The dialog shows the lender's check and the money. Write why you disagree (e.g. "I returned it on the 22nd at 7 PM as agreed in the chat.") → **Send dispute**.
2. The booking moves to **Current** with a red **Disputed** chip and "Dispute open · SiswaHub is reviewing". Aisyah and the admin are notified.
3. **Tab 2**: **Aisyah** → **Closet → Bookings → Disputed**. The card shows the renter's reason next to her return check. **Add your side** (e.g. "It came back on the 23rd morning."). **Chat with renter** still works.
4. **Tab 2**: log out, log in as **Admin** → **Disputes**. Both open disputes are listed (Shaza's and the seeded **#RT2003**, Nabila vs Dayana), each with both sides.
5. Pick the final refund: **Keep lender's deduction**, **Split the difference**, **Full refund**, or type an amount (RM0 up to the deposit). Write a decision note → **Resolve dispute**.
6. The booking is **Completed**. **Tab 1** updates live: Shaza's card under **Past** shows the SiswaHub decision and the refund. Both people get a notification. A booking can only be disputed once.
- Disputes are for rentals only, within 7 days of the return check.

### 8. Sales reports and Chats (Kak Lin, Aisyah)

1. Log in as **Kak Lin** → Seller Mode → **Sales** (on a phone it's in the row of sections under the header). It covers the **last 7 days** up to today: total sales, completed orders, average order value, a bar per day (hover or tap a bar for its numbers, or **Show as table**), the list of completed orders and the top items. Only completed orders count.
2. Complete a new order (script 1), then open **Sales** again: the total, the order count and today's bar go up.
3. **Chats** lists every order and rental chat Kak Lin is part of: the other person, the order or booking number, the last message, when it was sent and a red unread badge. The **Chats** tab shows the unread count too. Tap a row to open the chat. **Food orders** / **Rentals** filter the list.
4. Lenders have the same **Chats** tab in the closet: log in as **Aisyah** → **Closet → Chats** shows her chat with Shaza about #RT1975.
5. Lenders have a **Sales** tab too: as **Aisyah** → **Closet → Sales**. Same layout as Kak Lin's, for rentals: total rental income, completed rentals, average rental value, a **Daily earnings** bar per day, the completed rentals (each with what happened to its deposit) and the top items. The **Deposits** card shows how much was collected at pickup, how much was refunded to renters and how much Aisyah held for late fees or damage, plus any deposit she is still holding for rentals that are out. After `/reset` she has 7 completed rentals from Thu 19 to Wed 25 Nov (RM226 income, RM20 of deposits held). Only completed rentals count, on the day the return check (or the admin's dispute decision) closed them.
6. Finish a rental (script 2 or 7), then open **Closet → Sales** again: the new rental is at the top and today's bar goes up. Marking a rental picked up shows its deposit under "Still holding".

### 9. Printing and Quick Print (Shaza ↔ Hana, then Farah)

Bring a PDF from your laptop (any assignment works), or a Word file. Only its name and page count are saved; the file never leaves the browser.

1. **Tab 2**: log in as **Hana**. Seller Mode is the same as Kak Lin's (Today, Orders, Items, Sales, Chats, My Shop, busy and holiday mode, pickup slots). **Today** shows the **printing price list** (B&W RM0.10, colour RM0.50, binding RM2.00, scan RM0.20). **Orders** has Iman's **#SM1014** under *Accepted*: Lab3_Report.pdf · 12 pg · B&W · Double-sided · ×1, RM1.20. Tap **Paid · QR** or **Paid · Cash** when the money arrives, then **Start printing** → **Mark ready**.
2. **Items** has the **Printing & scanning prices** editor (change a price → **Save prices**) and Hana's normal items (Clear Folder A4, Report Cover Set) below it.
3. **Tab 1**: log in as **Shaza** → Food & Services → search **print**: Print & Scan by Hana, CetakLaju by Farah and Nadia Print Corner (closed). Open **Print & Scan by Hana**.
4. Under the price list, **Click to upload your file**. For a PDF the page count is filled in for you (if it can't be read, or for a Word file, type the number of pages). Pick **B&W / Colour**, **Single / Double-sided**, **Copies** and **Add binding**. The **Summary** updates as you go: pages × price × copies, plus binding per copy, plus RM0.50 for COD.
5. Pick **Self pickup** or **COD**, a **pickup time** and a note → **Send print request**.
6. **Tab 2** (Hana): the request appears under *New Requests* with the file name, pages, colour, sides, copies, binding and total. **Accept** → **Start printing** → **Mark ready** → type Shaza's **pickup code** (shown in her My Orders) → **Complete**. **Chat with buyer** works as for food.
7. **Tab 1**: My Orders tracks it (Requested → Printing → Ready → Completed). Once completed: **Rate & review** and **Print again** (fills in the same file and options).
8. **Quick Print**: on the Food & Services page, tap the **Quick Print** card. Upload once and see the total at **every print shop side by side**, with the cheapest marked. Nadia's corner is closed, so it can't be chosen. Either **Choose this shop** (opens that shop with your file filled in) or **Send to 2 open shops**: each shop gets the request in its next free time slot.
9. Log Tab 2 out and in as **Farah** → **Orders** → **Accept**. Log back in as **Hana**: the request has gone from her board and she has a notification that another shop took it. Shaza's My Orders now shows Farah's accepted order with the pickup code.
- If a shop declines a Quick Print request while another shop can still take it, it just drops out (Shaza is told how many shops are left). Cancelling withdraws it from every shop.
