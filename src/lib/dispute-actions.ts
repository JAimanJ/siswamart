"use client";

// Rental disputes: after the lender's return check, the renter can dispute the deduction; the lender can
// add their side; an admin sets the final deposit refund and the booking is completed. Rentals only.

import type { Booking, DemoState } from "@/data/types";
import { update } from "./store";
import { nowOf } from "./derive";
import { parse } from "./time";
import { me, notify, stamp } from "./actions";
import { isAdmin } from "./account-actions";

/** How long after the return check the renter can still dispute it. */
export const DISPUTE_DAYS = 7;
const money = (n: number) => `RM${n.toFixed(2)}`;

/** Can this renter dispute this booking's return check now? */
export function canDispute(s: DemoState, b: Booking, userId: string) {
  const rc = b.returnCheck;
  if (b.renterId !== userId || b.status !== "completed" || !rc || rc.deduction <= 0 || b.dispute) return false;
  return !rc.at || nowOf(s).getTime() - parse(rc.at).getTime() <= DISPUTE_DAYS * 86400000;
}

const itemTitle = (s: DemoState, b: Booking) => s.items.find((i) => i.id === b.itemId)?.title ?? "the item";
const ownerOf = (s: DemoState, b: Booking) => s.closets.find((c) => c.id === b.closetId)?.ownerId;
const notifyAdmins = (s: DemoState, text: string) => s.users.filter((u) => u.roles.includes("admin")).forEach((a) => notify(s, a.id, text, "shield", "/admin?tab=disputes"));

export function raiseDispute(bookingId: string, reason: string): string | null {
  let error: string | null = null;
  update((s) => {
    const u = me(s);
    const b = s.bookings.find((x) => x.id === bookingId);
    if (!b || !canDispute(s, b, u.id)) return void (error = "This rental can't be disputed any more.");
    if (reason.trim().length < 10) return void (error = "Explain what you disagree with (at least 10 characters).");
    const refundBefore = b.deposit - b.returnCheck!.deduction;
    b.status = "disputed";
    b.dispute = { reason: reason.trim(), openedAt: stamp(s), refundBefore };
    const owner = ownerOf(s, b);
    if (owner) notify(s, owner, `${u.name} disputed the ${money(b.returnCheck!.deduction)} deduction on #${b.id} (${itemTitle(s, b)}). SiswaHub will decide. Add your side in Bookings → Disputed.`, "alert", "/closet/bookings?tab=disputed");
    notifyAdmins(s, `New rental dispute #${b.id}: ${u.name} disagrees with a ${money(b.returnCheck!.deduction)} deduction.`);
  });
  return error;
}

/** The lender's side of the story, shown to the admin next to the return check. */
export function replyToDispute(bookingId: string, text: string): string | null {
  let error: string | null = null;
  update((s) => {
    const u = me(s);
    const b = s.bookings.find((x) => x.id === bookingId);
    if (!b || b.status !== "disputed" || !b.dispute || ownerOf(s, b) !== u.id) return void (error = "This dispute is closed.");
    if (text.trim().length < 5) return void (error = "Write a short reply (at least 5 characters).");
    b.dispute.lenderReply = text.trim();
    notifyAdmins(s, `${u.name} added their side to dispute #${b.id}.`);
  });
  return error;
}

/** Admin decides the final deposit refund to the renter; the booking is completed. */
export function resolveDispute(bookingId: string, refund: number, note: string): string | null {
  let error: string | null = null;
  update((s) => {
    if (!isAdmin(s)) return void (error = "Only admins can resolve disputes.");
    const b = s.bookings.find((x) => x.id === bookingId);
    if (!b || b.status !== "disputed" || !b.dispute) return void (error = "This dispute is already resolved.");
    if (!Number.isFinite(refund) || refund < 0 || refund > b.deposit) return void (error = `The refund must be between RM0 and ${money(b.deposit)} (the deposit).`);
    if (note.trim().length < 5) return void (error = "Write a short note explaining the decision.");
    const r = Math.round(refund * 100) / 100;
    b.dispute.resolution = { refund: r, note: note.trim(), at: stamp(s), byId: me(s).id };
    b.status = "completed";
    b.depositStatus = r >= b.deposit ? "refunded" : "partial_refund";
    const kept = b.deposit - r;
    const title = itemTitle(s, b);
    notify(s, b.renterId, `Dispute #${b.id} resolved: you get ${money(r)} of your ${money(b.deposit)} deposit back (${title}). “${note.trim()}”`, "check", "/orders?tab=rentals");
    const owner = ownerOf(s, b);
    if (owner) notify(s, owner, `Dispute #${b.id} resolved: ${money(r)} refunded to the renter, you keep ${money(kept)}. “${note.trim()}”`, "check", "/closet/bookings?tab=completed");
  });
  return error;
}
