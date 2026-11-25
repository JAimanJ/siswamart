"use client";

// Lender (closet) actions. Every action acts on the logged-in lender's closet.

import type { Booking, Closet, DemoState, RentalItem } from "@/data/types";
import { CATEGORIES } from "@/data/catalog";
import { update } from "./store";
import { HOLDING, rangeDays } from "./fashion";
import { fmtDay } from "./time";
import { me, notify, stamp, uid } from "./actions";

export function myClosetOf(s: DemoState): Closet | undefined {
  const u = s.users.find((x) => x.id === s.session?.userId);
  return u?.closetId ? s.closets.find((c) => c.id === u.closetId && c.ownerId === u.id) : undefined;
}

function myCloset(s: DemoState) {
  const c = myClosetOf(s);
  if (!c) throw new Error("No closet");
  return c;
}

function myBooking(s: DemoState, id: string) {
  const c = myCloset(s);
  const b = s.bookings.find((x) => x.id === id && x.closetId === c.id);
  if (!b) throw new Error("Booking not found");
  const item = s.items.find((i) => i.id === b.itemId)!;
  return { c, b, item };
}

/** A confirmed/active booking (or a blocked day) that overlaps this one. */
export function clashFor(s: DemoState, b: Booking): { kind: "booking"; id: string } | { kind: "blocked"; day: string } | null {
  const other = s.bookings.find((x) => x.id !== b.id && x.itemId === b.itemId && HOLDING.includes(x.status) && x.start <= b.end && b.start <= x.end);
  if (other) return { kind: "booking", id: other.id };
  const item = s.items.find((i) => i.id === b.itemId);
  const day = item ? rangeDays(b.start, b.end).find((d) => item.blockedDates.includes(d)) : undefined;
  return day ? { kind: "blocked", day } : null;
}

// ---------- bookings ----------

export function confirmBooking(id: string): string | null {
  let error: string | null = null;
  update((s) => {
    const { b, item } = myBooking(s, id);
    if (b.status !== "pending") return;
    const clash = clashFor(s, b);
    if (clash) {
      error = clash.kind === "booking" ? `Dates clash with booking #${clash.id}. You can only decline.` : `You blocked ${fmtDay(clash.day)}. Unblock it first or decline.`;
      return;
    }
    b.status = "confirmed";
    notify(s, b.renterId, `${me(s).name} confirmed ${item.title} for ${fmtDay(b.start)} – ${fmtDay(b.end)}. Pick it up at ${item.pickupSpot}.`, "check", "/orders?tab=rentals");
  });
  return error;
}

export function declineBooking(id: string, reason: string) {
  update((s) => {
    const { b, item } = myBooking(s, id);
    if (b.status !== "pending") return;
    b.status = "declined";
    b.note = reason.trim() || undefined;
    notify(s, b.renterId, `${me(s).name} declined your request for ${item.title}${b.note ? `: ${b.note}` : "."}`, "alert", "/orders?tab=rentals");
  });
}

/** Renter collected the item: rental paid, deposit held. */
export function markPickedUp(id: string) {
  update((s) => {
    const { b, item } = myBooking(s, id);
    if (b.status !== "confirmed") return;
    b.status = "active";
    b.rentalPaid = true;
    b.depositStatus = "held";
    item.pastRentals += 1;
    notify(s, b.renterId, `Enjoy ${item.title}! Please return it by ${fmtDay(b.end)}.`, "dress", "/orders?tab=rentals");
  });
}

/** Renter handed the item back; lender still has to check it. */
export function markReturned(id: string) {
  update((s) => {
    const { b, item } = myBooking(s, id);
    if (b.status !== "active") return;
    b.status = "return_pending";
    notify(s, b.renterId, `${me(s).name} received ${item.title}. Checking it before refunding your deposit.`, "package", "/orders?tab=rentals");
  });
}

/** Return check: condition, late days, deduction from the deposit. */
export function completeReturn(id: string, check: { condition: string; lateDays: number; deduction: number; note?: string }) {
  update((s) => {
    const { b, item } = myBooking(s, id);
    if (b.status !== "return_pending") return;
    const deduction = Math.max(0, Math.min(b.deposit, check.deduction));
    b.returnCheck = { ...check, deduction };
    b.depositStatus = deduction > 0 ? "partial_refund" : "refunded";
    b.status = "completed";
    notify(
      s,
      b.renterId,
      deduction > 0
        ? `Rental of ${item.title} complete. RM${deduction.toFixed(2)} kept from your deposit; RM${(b.deposit - deduction).toFixed(2)} refunded.`
        : `Rental of ${item.title} complete. Your RM${b.deposit.toFixed(2)} deposit is refunded in full.`,
      "sparkles",
      "/orders?tab=rentals",
    );
  });
}

// ---------- fittings (Try Before Rent, P2: lender side only) ----------

export function answerFitting(id: string, status: "accepted" | "reschedule") {
  update((s) => {
    const c = myCloset(s);
    const f = s.fittings.find((x) => x.id === id);
    const item = f && s.items.find((i) => i.id === f.itemId && i.closetId === c.id);
    if (!f || !item) return;
    f.status = status;
    notify(
      s,
      f.renterId,
      status === "accepted" ? `${me(s).name} accepted your fitting for ${item.title} at ${f.place}.` : `${me(s).name} asked to find another time for your ${item.title} fitting.`,
      "dress",
    );
  });
}

// ---------- listings ----------

export function toggleBlockDate(itemId: string, day: string) {
  update((s) => {
    const c = myCloset(s);
    const it = s.items.find((i) => i.id === itemId && i.closetId === c.id);
    if (!it) return;
    it.blockedDates = it.blockedDates.includes(day) ? it.blockedDates.filter((d) => d !== day) : [...it.blockedDates, day].sort();
  });
}

export function setListingStatus(itemId: string, status: RentalItem["status"]) {
  update((s) => {
    const c = myCloset(s);
    const it = s.items.find((i) => i.id === itemId && i.closetId === c.id);
    if (it) it.status = status;
  });
}

export type ListingInput = Pick<
  RentalItem,
  "title" | "category" | "occasions" | "size" | "colour" | "condition" | "description" | "pricePerDay" | "deposit" | "minDays" | "maxDays" | "pickupSpot" | "measurements"
> & { color: string };

const BGS: Record<string, string> = {};
function softBg(hex: string) {
  if (BGS[hex]) return BGS[hex];
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * 0.82);
  return (BGS[hex] = `rgb(${mix(n >> 16)} ${mix((n >> 8) & 255)} ${mix(n & 255)})`);
}

export function saveListing(input: ListingInput, itemId?: string): string {
  let id = itemId ?? "";
  update((s) => {
    const c = myCloset(s);
    const shape = CATEGORIES.find((x) => x.id === input.category)?.shape ?? "dress";
    const { color, ...rest } = input;
    const fields = { ...rest, title: rest.title.trim(), description: rest.description.trim(), art: { shape, color, bg: softBg(color) } };
    if (itemId) {
      const it = s.items.find((i) => i.id === itemId && i.closetId === c.id);
      if (it) Object.assign(it, fields);
    } else {
      id = `it-${uid()}`;
      s.items.unshift({
        id,
        closetId: c.id,
        ...fields,
        pickupTime: "12:00",
        returnTime: "20:00",
        cleaning: "Hand wash or gentle cycle, return unwashed if unsure",
        lateFeePerDay: 5,
        damagePolicy: "Repair or replacement cost taken from the deposit",
        status: "active",
        blockedDates: [],
        pastRentals: 0,
        popularity: 5,
        createdAt: stamp(s),
      });
    }
  });
  return id;
}

export function duplicateListing(itemId: string) {
  update((s) => {
    const c = myCloset(s);
    const it = s.items.find((i) => i.id === itemId && i.closetId === c.id);
    if (!it) return;
    s.items.unshift({ ...structuredClone(it), id: `it-${uid()}`, title: `${it.title} (copy)`, status: "paused", blockedDates: [], pastRentals: 0, createdAt: stamp(s) });
  });
}

/** Returns an error if the item still has upcoming or running bookings. */
export function removeListing(itemId: string): string | null {
  let error: string | null = null;
  update((s) => {
    const c = myCloset(s);
    const open = s.bookings.some((b) => b.itemId === itemId && ["pending", "confirmed", "active", "return_pending", "disputed"].includes(b.status));
    if (open) {
      error = "This item has open bookings. Pause it instead, or finish those bookings first.";
      return;
    }
    s.items = s.items.filter((i) => !(i.id === itemId && i.closetId === c.id));
  });
  return error;
}
