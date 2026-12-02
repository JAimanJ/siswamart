"use client";

// Pure helpers that compute things from the demo state: open/closed status, prices,
// proximity, verification state. Keep business rules here so pages stay simple.

import { useEffect, useState } from "react";
import type {
  Cart,
  CollegeId,
  DemoState,
  FoodOrder,
  MenuItem,
  OrderLine,
  Shop,
  User,
} from "@/data/types";
import { COLLEGES } from "@/data/seed";
import { dateKey, fmtHM, minutesOf, parse } from "./time";
import { useDemo } from "./store";

// ---------- clock ----------

export function nowOf(s: DemoState): Date {
  if (s.clock.mode === "real") return new Date();
  return new Date(parse(s.clock.anchor).getTime() + (Date.now() - s.clock.startedAt));
}

/** Current demo time, re-rendering every 30 seconds. */
export function useNow(): Date {
  const s = useDemo();
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);
  return nowOf(s);
}

// ---------- money ----------

export const money = (n: number) => `RM${n.toFixed(2)}`;
export const moneyShort = (n: number) => (Number.isInteger(n) ? `RM${n}` : `RM${n.toFixed(2)}`);

// ---------- users & session ----------

export function userById(s: DemoState, id: string | undefined): User | undefined {
  return s.users.find((u) => u.id === id);
}

export function sessionUser(s: DemoState): User | undefined {
  return s.session ? userById(s, s.session.userId) : undefined;
}

export function college(id: CollegeId) {
  return COLLEGES.find((c) => c.id === id)!;
}

export function locationOf(s: DemoState, u: User) {
  return s.location[u.id] ?? { college: u.college, block: u.block };
}

export type VerifyState = "unverified" | "identity" | "location" | "full";

export function verifyState(s: DemoState, u: User): VerifyState {
  const v = u.verification;
  const now = nowOf(s);
  const emailOk = v.email === "verified";
  const locOk =
    (v.location === "inside" && (!v.expiresAt || parse(v.expiresAt) > now)) || v.manualReview === "approved";
  if (emailOk && locOk) return "full";
  if (emailOk) return "identity";
  if (locOk) return "location";
  return "unverified";
}

export const canTransact = (s: DemoState, u: User) => verifyState(s, u) === "full";

// ---------- shops ----------

export type ShopState = "open" | "busy" | "closed" | "holiday" | "off" | "full";

export interface ShopStatus {
  state: ShopState;
  label: string; // chip text
  detail: string; // "Open until 11:59 PM"
  canOrder: boolean;
}

function withinHours(shop: Shop, now: Date): boolean {
  const t = now.getHours() * 60 + now.getMinutes();
  const o = minutesOf(shop.hours.open);
  const c = minutesOf(shop.hours.close);
  const today = now.getDay();
  const yesterday = (today + 6) % 7;
  if (c > o) return shop.hours.days.includes(today) && t >= o && t < c;
  // crosses midnight
  return (shop.hours.days.includes(today) && t >= o) || (shop.hours.days.includes(yesterday) && t < c);
}

export function closeLabel(shop: Shop) {
  const c = shop.hours.close;
  return c === "00:00" ? "12:00 AM" : fmtHM(c);
}

/** Closes at or after midnight ("buka lewat"). */
export const isLateNight = (shop: Shop) => minutesOf(shop.hours.close) <= minutesOf(shop.hours.open);

export function ordersTonight(s: DemoState, shopId: string, now: Date) {
  const today = dateKey(now);
  return s.orders.filter(
    (o) => o.shopId === shopId && o.createdAt.startsWith(today) && o.status !== "declined" && o.status !== "cancelled",
  ).length;
}

export function shopStatus(s: DemoState, shop: Shop, now = nowOf(s)): ShopStatus {
  if (shop.holiday) {
    return { state: "holiday", label: "On holiday", detail: `${shop.holiday.message} · back ${shop.holiday.backOn.slice(8, 10)}/${shop.holiday.backOn.slice(5, 7)}`, canOrder: false };
  }
  if (!shop.isOn) return { state: "off", label: "Closed", detail: "Shop is closed right now", canOrder: false };
  if (!withinHours(shop, now)) {
    return { state: "closed", label: "Closed", detail: `Opens ${fmtHM(shop.hours.open)}`, canOrder: false };
  }
  if (shop.busyUntil && parse(shop.busyUntil) > now) {
    const mins = Math.ceil((parse(shop.busyUntil).getTime() - now.getTime()) / 60000);
    return { state: "busy", label: "Busy", detail: `Not taking new orders for ${mins} min`, canOrder: false };
  }
  if (shop.orderLimit !== null && ordersTonight(s, shop.id, now) >= shop.orderLimit) {
    return { state: "full", label: "Full tonight", detail: "Order limit reached for tonight", canOrder: false };
  }
  return { state: "open", label: "Open", detail: `Open until ${closeLabel(shop)}`, canOrder: true };
}

export function openShops(s: DemoState, now = nowOf(s)) {
  return s.shops.filter((sh) => shopStatus(s, sh, now).state === "open");
}

/** "Your block", "Next block", "Kolej Mawar" … */
export function proximity(shopCollege: CollegeId, shopBlock: string, loc: { college: CollegeId; block: string }) {
  if (shopCollege !== loc.college) return { label: college(shopCollege).name, near: false, rank: 3 };
  if (shopBlock === loc.block) return { label: "Your block", near: true, rank: 0 };
  if (shopBlock[0] === loc.block[0]) return { label: "Next block", near: true, rank: 1 };
  return { label: college(shopCollege).name, near: false, rank: 2 };
}

export function shopById(s: DemoState, id: string) {
  return s.shops.find((x) => x.id === id);
}

export function itemById(s: DemoState, id: string) {
  return s.menuItems.find((x) => x.id === id);
}

export const kindLabel: Record<Shop["kind"], string> = {
  food: "Food",
  drinks: "Drinks & Daily Items",
  services: "Services",
  dessert: "Dessert",
  kuih: "Kuih",
  frozen: "Frozen Food",
};

// ---------- menu & cart ----------

export function isSoldOut(item: MenuItem) {
  return !item.available || (item.stock !== null && item.stock <= 0);
}

export function unitPrice(item: MenuItem, addOnIds: string[]) {
  return item.price + item.addOns.filter((a) => addOnIds.includes(a.id)).reduce((t, a) => t + a.price, 0);
}

export function lineTotal(s: DemoState, line: OrderLine) {
  const item = itemById(s, line.itemId);
  return item ? unitPrice(item, line.addOnIds) * line.qty : 0;
}

export function cartTotals(s: DemoState, cart: Cart) {
  const shop = shopById(s, cart.shopId);
  const subtotal = cart.lines.reduce((t, l) => t + lineTotal(s, l), 0);
  const fee = cart.method === "cod" ? shop?.codFee ?? 0 : 0;
  return { subtotal, fee, total: subtotal + fee, count: cart.lines.reduce((t, l) => t + l.qty, 0) };
}

export function qtyInCart(cart: Cart | undefined, itemId: string) {
  return cart?.lines.filter((l) => l.itemId === itemId).reduce((t, l) => t + l.qty, 0) ?? 0;
}

// ---------- orders ----------

export const ACTIVE_ORDER: FoodOrder["status"][] = ["requested", "accepted", "preparing", "ready"];

export function lineSummary(o: FoodOrder) {
  return o.lines
    .map((l) => `${l.qty}× ${l.name}${l.addOnNames.length ? ` (+${l.addOnNames.join(", +")})` : ""}`)
    .join(", ");
}

export function methodLabel(o: Pick<FoodOrder, "method" | "codBlock">, short = false) {
  if (o.method === "cod") return short ? `COD to Blok ${o.codBlock}` : `COD to Blok ${o.codBlock}`;
  return "Self pickup";
}

/** Latest order per shop for "Your usuals". */
export function usuals(s: DemoState, userId: string) {
  const seen = new Set<string>();
  return s.orders
    .filter((o) => o.buyerId === userId && o.status !== "declined" && o.status !== "cancelled")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((o) => (seen.has(o.shopId) ? false : (seen.add(o.shopId), true)))
    .slice(0, 3);
}

export function unreadCount(s: DemoState, userId: string) {
  return s.notifications.filter((n) => n.userId === userId && !n.read).length;
}

// ---------- reviews ----------

/** The review left for a completed food order or rental booking (one each). */
export function reviewFor(s: DemoState, kind: "order" | "booking", id: string) {
  return s.reviews.find((r) => (kind === "order" ? r.orderId === id : r.bookingId === id));
}

// ---------- fashion (used on the hub) ----------

export function closetById(s: DemoState, id: string) {
  return s.closets.find((c) => c.id === id);
}

export function activeItems(s: DemoState) {
  return s.items.filter((i) => i.status === "active");
}
