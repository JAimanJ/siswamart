// Seller "Sales" report: completed food orders over the last 7 days (today included, by demo clock).

import type { DemoState, FoodOrder } from "@/data/types";
import { nowOf } from "./derive";
import { addDays, dateKey } from "./time";

/** When an order was completed (orders without a history entry fall back to when they were placed). */
export const completedAt = (o: FoodOrder) => o.history.find((h) => h.status === "completed")?.at ?? o.createdAt;

export function salesReport(s: DemoState, shopId: string, days = 7) {
  const today = dateKey(nowOf(s));
  const keys = Array.from({ length: days }, (_, i) => addDays(today, i - (days - 1)));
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
      const row = byItem.get(l.name) ?? { name: l.name, qty: 0, revenue: 0 };
      row.qty += l.qty;
      row.revenue += l.qty * l.unitPrice;
      byItem.set(l.name, row);
    }
  const topItems = [...byItem.values()].sort((a, b) => b.qty - a.qty || b.revenue - a.revenue).slice(0, 5);
  return { from: keys[0], to: today, orders, total, count: orders.length, average: orders.length ? total / orders.length : 0, daily, topItems };
}
