"use client";

// Fashion rental rules: availability calendar, price + deposit, recommendations.

import type { Booking, DemoState, RentalItem } from "@/data/types";
import { closetById, nowOf, userById } from "./derive";
import { addDays, dateKey, daysBetweenInclusive } from "./time";

/** Bookings that hold the item (the lender has said yes). */
export const HOLDING: Booking["status"][] = ["confirmed", "active", "return_pending", "disputed"];

export type DayState = "past" | "booked" | "blocked" | "pending" | "available";

export function dayState(s: DemoState, item: RentalItem, day: string, today = dateKey(nowOf(s))): DayState {
  if (day < today) return "past";
  const bs = s.bookings.filter((b) => b.itemId === item.id && b.start <= day && day <= b.end);
  if (bs.some((b) => HOLDING.includes(b.status))) return "booked";
  if (item.blockedDates.includes(day)) return "blocked";
  if (bs.some((b) => b.status === "pending")) return "pending";
  return "available";
}

export function rangeDays(start: string, end: string) {
  const out: string[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
  return out;
}

/** Returns an error message, or null when the range can be requested. */
export function rangeError(s: DemoState, item: RentalItem, start: string, end: string): string | null {
  const days = daysBetweenInclusive(start, end);
  if (days < item.minDays) return `Minimum rental is ${item.minDays} day${item.minDays > 1 ? "s" : ""}.`;
  if (days > item.maxDays) return `Maximum rental is ${item.maxDays} days. Pick a shorter range.`;
  for (const d of rangeDays(start, end)) {
    const st = dayState(s, item, d);
    if (st === "past") return "That range starts in the past.";
    if (st === "booked") return "Someone has already booked a date in that range.";
    if (st === "blocked") return "The lender isn't available on one of those dates.";
  }
  return null;
}

export function priceFor(item: RentalItem, days: number) {
  const rental = item.pricePerDay * days;
  return { rental, deposit: item.deposit, total: rental + item.deposit };
}

export function isOutToday(s: DemoState, item: RentalItem) {
  const today = dateKey(nowOf(s));
  return s.bookings.some((b) => b.itemId === item.id && (b.status === "active" || b.status === "confirmed" || b.status === "return_pending") && b.start <= today && today <= b.end);
}

export function lenderOf(s: DemoState, item: RentalItem) {
  const closet = closetById(s, item.closetId)!;
  return { closet, owner: userById(s, closet.ownerId)! };
}

/** "Complete the look": items sharing an occasion, from a different category. Simple rule (feature 14, P2). */
export function recommendations(s: DemoState, item: RentalItem, n = 4) {
  return s.items
    .filter((i) => i.id !== item.id && i.status === "active" && i.category !== item.category)
    .map((i) => ({ i, score: i.occasions.filter((o) => item.occasions.includes(o)).length * 10 + i.popularity / 10 + (i.closetId === item.closetId ? 3 : 0) }))
    .filter((x) => x.score >= 10)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.i);
}

export const BOOKING_STATUS: Record<Booking["status"], { label: string; tone: "brand" | "warn" | "ok" | "bad" | "muted" }> = {
  pending: { label: "Pending", tone: "brand" },
  confirmed: { label: "Confirmed", tone: "warn" },
  active: { label: "Active", tone: "ok" },
  return_pending: { label: "Return pending", tone: "warn" },
  completed: { label: "Completed", tone: "ok" },
  declined: { label: "Declined", tone: "bad" },
  cancelled: { label: "Cancelled", tone: "muted" },
  disputed: { label: "Disputed", tone: "bad" },
};
