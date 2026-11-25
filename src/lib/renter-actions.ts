"use client";

import { update } from "./store";
import { canTransact } from "./derive";
import { priceFor, rangeError } from "./fashion";
import { daysBetweenInclusive, fmtDay } from "./time";
import { me, notify, stamp } from "./actions";

export function requestBooking(itemId: string, start: string, end: string, note: string): { ok: true; id: string } | { ok: false; error: string } {
  let out: { ok: true; id: string } | { ok: false; error: string } = { ok: false, error: "Something went wrong." };
  update((s) => {
    const u = me(s);
    const item = s.items.find((i) => i.id === itemId);
    if (!item || item.status !== "active") {
      out = { ok: false, error: "This listing isn't available any more." };
      return;
    }
    const closet = s.closets.find((c) => c.id === item.closetId)!;
    if (closet.ownerId === u.id) {
      out = { ok: false, error: "This is your own listing." };
      return;
    }
    if (!canTransact(s, u)) {
      out = { ok: false, error: "Verify your student email and location before renting." };
      return;
    }
    const err = rangeError(s, item, start, end);
    if (err) {
      out = { ok: false, error: err };
      return;
    }
    if (s.bookings.some((b) => b.itemId === itemId && b.renterId === u.id && b.status === "pending")) {
      out = { ok: false, error: "You already have a pending request for this item." };
      return;
    }
    const days = daysBetweenInclusive(start, end);
    const p = priceFor(item, days);
    s.counters.booking += 1;
    const id = `RT${s.counters.booking}`;
    s.bookings.unshift({
      id,
      itemId,
      renterId: u.id,
      closetId: closet.id,
      start,
      end,
      days,
      rentalTotal: p.rental,
      deposit: p.deposit,
      status: "pending",
      rentalPaid: false,
      depositStatus: "not_collected",
      note: note.trim() || undefined,
      createdAt: stamp(s),
    });
    notify(s, closet.ownerId, `${u.name} requested ${item.title} for ${fmtDay(start)} – ${fmtDay(end)} (${days} day${days > 1 ? "s" : ""}).`, "dress", "/closet/bookings");
    out = { ok: true, id };
  });
  return out;
}

export function cancelBooking(bookingId: string) {
  update((s) => {
    const u = me(s);
    const b = s.bookings.find((x) => x.id === bookingId && x.renterId === u.id);
    if (!b || (b.status !== "pending" && b.status !== "confirmed")) return;
    b.status = "cancelled";
    const item = s.items.find((i) => i.id === b.itemId);
    const closet = s.closets.find((c) => c.id === b.closetId);
    if (closet) notify(s, closet.ownerId, `${u.name} cancelled booking #${b.id} (${item?.title}).`, "dress", "/closet/bookings");
  });
}

export function toggleSaveLender(closetId: string) {
  update((s) => {
    const u = me(s);
    u.savedLenderIds = u.savedLenderIds.includes(closetId) ? u.savedLenderIds.filter((x) => x !== closetId) : [...u.savedLenderIds, closetId];
  });
}
