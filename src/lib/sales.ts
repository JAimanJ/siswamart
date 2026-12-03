// "Sales" reports over the last 7 days (today included, by demo clock): completed food orders for a shop
// (Seller Mode) and completed rentals for a closet (Closet → Sales).

import type { Booking, DemoState, FoodOrder } from "@/data/types";
import { nowOf } from "./derive";
import { addDays, dateKey } from "./time";

/** When an order was completed (orders without a history entry fall back to when they were placed). */
export const completedAt = (o: FoodOrder) => o.history.find((h) => h.status === "completed")?.at ?? o.createdAt;

/** The last `days` calendar days ending today, oldest first. */
function lastDays(s: DemoState, days: number) {
  const today = dateKey(nowOf(s));
  return { today, keys: Array.from({ length: days }, (_, i) => addDays(today, i - (days - 1))) };
}

/**
 * When a rental was completed: the admin's dispute decision if there was one, else the return check.
 * Old seeded rentals without either fall back to their last rental day.
 */
export const rentalCompletedAt = (b: Booking) => b.dispute?.resolution?.at ?? b.returnCheck?.at ?? `${b.end}T23:59:00`;

/** Deposit the lender kept on a completed rental (late fees, damage), after any dispute decision. */
export const depositKept = (b: Booking) => (b.dispute?.resolution ? b.deposit - b.dispute.resolution.refund : (b.returnCheck?.deduction ?? 0));

/** Closet → Sales: rental income from completed bookings, deposits kept vs refunded, top items. */
export function rentalReport(s: DemoState, closetId: string, days = 7) {
  const { today, keys } = lastDays(s, days);
  const inRange = new Set(keys);
  const bookings = s.bookings
    .filter((b) => b.closetId === closetId && b.status === "completed" && inRange.has(rentalCompletedAt(b).slice(0, 10)))
    .sort((a, b) => rentalCompletedAt(b).localeCompare(rentalCompletedAt(a)));
  const total = bookings.reduce((t, b) => t + b.rentalTotal, 0);
  const daily = keys.map((day) => {
    const list = bookings.filter((b) => rentalCompletedAt(b).startsWith(day));
    return { day, total: list.reduce((t, b) => t + b.rentalTotal, 0), count: list.length };
  });
  const collected = bookings.reduce((t, b) => t + b.deposit, 0);
  const kept = bookings.reduce((t, b) => t + depositKept(b), 0);
  // Deposits still with the lender right now (collected at pickup, not yet refunded after the return check).
  const open = s.bookings.filter((b) => b.closetId === closetId && b.depositStatus === "held");
  const byItem = new Map<string, { itemId: string; rentals: number; revenue: number }>();
  for (const b of bookings) {
    const row = byItem.get(b.itemId) ?? { itemId: b.itemId, rentals: 0, revenue: 0 };
    row.rentals += 1;
    row.revenue += b.rentalTotal;
    byItem.set(b.itemId, row);
  }
  const topItems = [...byItem.values()].sort((a, b) => b.rentals - a.rentals || b.revenue - a.revenue).slice(0, 5);
  return {
    from: keys[0],
    to: today,
    bookings,
    total,
    count: bookings.length,
    average: bookings.length ? total / bookings.length : 0,
    daily,
    deposits: { collected, kept, refunded: collected - kept, heldNow: open.reduce((t, b) => t + b.deposit, 0), heldCount: open.length },
    topItems,
  };
}

export function salesReport(s: DemoState, shopId: string, days = 7) {
  const { today, keys } = lastDays(s, days);
  const inRange = new Set(keys);
  const orders = s.orders
    .filter((o) => o.shopId === shopId && o.status === "completed" && inRange.has(completedAt(o).slice(0, 10)))
    .sort((a, b) => completedAt(b).localeCompare(completedAt(a)));
  const total = orders.reduce((t, o) => t + o.total, 0);
  const daily = keys.map((day) => {
    const list = orders.filter((o) => completedAt(o).startsWith(day));
    return { day, total: list.reduce((t, o) => t + o.total, 0), count: list.length };
  });
  const byItem = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const o of orders)
    for (const l of o.lines) {
      // Print jobs: "B&W print · 12 pages × 1 copy" counts as one "B&W print" job.
      const name = l.itemId === "print" ? l.name.split(" · ")[0] : l.name;
      const row = byItem.get(name) ?? { name, qty: 0, revenue: 0 };
      row.qty += l.qty;
      row.revenue += l.qty * l.unitPrice;
      byItem.set(name, row);
    }
  const topItems = [...byItem.values()].sort((a, b) => b.qty - a.qty || b.revenue - a.revenue).slice(0, 5);
  return { from: keys[0], to: today, orders, total, count: orders.length, average: orders.length ? total / orders.length : 0, daily, topItems };
}
