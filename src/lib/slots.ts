// Pure pickup-slot maths (no store access), shared by the seed and derive.ts.

import type { PickupSlot, Shop } from "@/data/types";
import { minutesOf } from "./time";

export const hm = (mins: number) => {
  const m = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/** Minutes the shop is open per session (a shop open 19:00–02:00 is open 420 min). */
export function sessionLength(hours: Shop["hours"]) {
  return (minutesOf(hours.close) - minutesOf(hours.open) + 1440) % 1440 || 1440;
}

/** Minutes after opening that a time falls (21:30 is 150 min after a 19:00 opening). */
export function offsetFromOpen(hours: Shop["hours"], time: string) {
  return (minutesOf(time) - minutesOf(hours.open) + 1440) % 1440;
}

export const slotLength = (slot: PickupSlot) => (minutesOf(slot.end) - minutesOf(slot.start) + 1440) % 1440;

/** Does the whole slot fit between opening and closing time? */
export function slotInHours(hours: Shop["hours"], slot: PickupSlot) {
  const len = slotLength(slot);
  return len > 0 && offsetFromOpen(hours, slot.start) + len <= sessionLength(hours);
}

/** Slots in the order they happen during a session (so 00:00 comes after 23:30 for a late-night shop). */
export function sortSlots(hours: Shop["hours"], slots: PickupSlot[]) {
  return [...slots].sort((a, b) => offsetFromOpen(hours, a.start) - offsetFromOpen(hours, b.start));
}

/** 30-minute slots across the opening hours (max 12), for new shops. */
export function defaultSlots(hours: Shop["hours"]): PickupSlot[] {
  const out: PickupSlot[] = [];
  const o = minutesOf(hours.open);
  const len = sessionLength(hours);
  for (let t = 30; t + 30 <= len && out.length < 12; t += 30) out.push({ start: hm(o + t), end: hm(o + t + 30) });
  return out;
}
