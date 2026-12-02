"use client";

// Try Before Rent: a verified renter asks to try an outfit on before booking it; the lender accepts
// or suggests another time; the renter takes the new time or cancels. Both sides are notified.

import type { DemoState, FittingRequest } from "@/data/types";
import { update } from "./store";
import { canTransact, nowOf } from "./derive";
import { fmtDayTime, parse } from "./time";
import { me, notify, stamp } from "./actions";

export const RENTER_FITTINGS_HREF = "/orders?tab=rentals&show=fittings";
const LENDER_FITTINGS_HREF = "/closet/fittings";

/** Fittings that still need someone to act or are coming up (shown first). */
export const OPEN_FITTING: FittingRequest["status"][] = ["pending", "reschedule", "accepted"];

/** Returns an error for a fitting time that can't be used, or null. */
export function fittingTimeError(s: DemoState, at: string): string | null {
  const when = parse(at);
  if (Number.isNaN(when.getTime())) return "Pick a date and time.";
  const now = nowOf(s);
  if (when.getTime() < now.getTime() + 30 * 60000) return "Pick a time at least 30 minutes from now.";
  if (when.getTime() > now.getTime() + 30 * 86400000) return "Pick a date within the next 30 days.";
  const h = when.getHours() + when.getMinutes() / 60;
  if (h < 8 || h > 23) return "Fittings are between 8:00 AM and 11:00 PM.";
  return null;
}

function parties(s: DemoState, f: FittingRequest) {
  const item = s.items.find((i) => i.id === f.itemId);
  const closet = item && s.closets.find((c) => c.id === item.closetId);
  return { item, closet };
}

// ---------- renter ----------

export function requestFitting(itemId: string, at: string, place: string, note: string): { ok: true; id: string } | { ok: false; error: string } {
  let out: { ok: true; id: string } | { ok: false; error: string } = { ok: false, error: "Something went wrong." };
  update((s) => {
    const u = me(s);
    const item = s.items.find((i) => i.id === itemId);
    const closet = item && s.closets.find((c) => c.id === item.closetId);
    if (!item || !closet || item.status !== "active") return void (out = { ok: false, error: "This listing isn't available any more." });
    if (closet.ownerId === u.id) return void (out = { ok: false, error: "This is your own listing." });
    if (!canTransact(s, u)) return void (out = { ok: false, error: "Verify your student email and location before asking for a fitting." });
    const timeErr = fittingTimeError(s, at);
    if (timeErr) return void (out = { ok: false, error: timeErr });
    if (place.trim().length < 3) return void (out = { ok: false, error: "Say where you'd like to meet." });
    if (s.fittings.some((f) => f.itemId === itemId && f.renterId === u.id && OPEN_FITTING.includes(f.status)))
      return void (out = { ok: false, error: "You already have a fitting for this item. See My Rentals → Fittings." });
    s.counters.fitting = (s.counters.fitting ?? 301) + 1;
    const id = `FT${s.counters.fitting}`;
    s.fittings.unshift({ id, itemId, renterId: u.id, at, place: place.trim(), note: note.trim() || undefined, status: "pending", createdAt: stamp(s) });
    notify(s, closet.ownerId, `${u.name} asked to try on ${item.title}: ${fmtDayTime(at)} at ${place.trim()}.`, "dress", LENDER_FITTINGS_HREF);
    out = { ok: true, id };
  });
  return out;
}

/** Renter takes (or turns down) the lender's suggested time. Turning it down cancels the fitting. */
export function answerSuggestion(id: string, accept: boolean) {
  update((s) => {
    const u = me(s);
    const f = s.fittings.find((x) => x.id === id && x.renterId === u.id);
    if (!f || f.status !== "reschedule" || !f.suggested) return;
    const { item, closet } = parties(s, f);
    if (accept) {
      f.at = f.suggested.at;
      f.place = f.suggested.place;
      f.status = "accepted";
    } else f.status = "cancelled";
    f.suggested = undefined;
    if (closet && item)
      notify(
        s,
        closet.ownerId,
        accept ? `${u.name} accepted your new fitting time for ${item.title}: ${fmtDayTime(f.at)} at ${f.place}.` : `${u.name} couldn't make the new time and cancelled the ${item.title} fitting.`,
        accept ? "check" : "alert",
        LENDER_FITTINGS_HREF,
      );
  });
}

export function cancelFitting(id: string) {
  update((s) => {
    const u = me(s);
    const f = s.fittings.find((x) => x.id === id && x.renterId === u.id);
    if (!f || !OPEN_FITTING.includes(f.status)) return;
    f.status = "cancelled";
    f.suggested = undefined;
    const { item, closet } = parties(s, f);
    if (closet && item) notify(s, closet.ownerId, `${u.name} cancelled the ${item.title} fitting (${fmtDayTime(f.at)}).`, "alert", LENDER_FITTINGS_HREF);
  });
}

// ---------- lender ----------

function myFitting(s: DemoState, id: string) {
  const u = me(s);
  const f = s.fittings.find((x) => x.id === id);
  const { item, closet } = f ? parties(s, f) : {};
  return f && item && closet && closet.ownerId === u.id ? { f, item, u } : null;
}

export function acceptFitting(id: string) {
  update((s) => {
    const m = myFitting(s, id);
    if (!m || m.f.status !== "pending") return;
    m.f.status = "accepted";
    notify(s, m.f.renterId, `${m.u.name} accepted your fitting for ${m.item.title}: ${fmtDayTime(m.f.at)} at ${m.f.place}.`, "check", RENTER_FITTINGS_HREF);
  });
}

export function suggestFittingTime(id: string, at: string, place: string, note: string): string | null {
  let error: string | null = null;
  update((s) => {
    const m = myFitting(s, id);
    if (!m || (m.f.status !== "pending" && m.f.status !== "reschedule")) return void (error = "This fitting can't be changed any more.");
    const timeErr = fittingTimeError(s, at);
    if (timeErr) return void (error = timeErr);
    if (place.trim().length < 3) return void (error = "Say where to meet.");
    if (at === m.f.at && place.trim() === m.f.place) return void (error = "Pick a different time or place than the one requested.");
    m.f.status = "reschedule";
    m.f.suggested = { at, place: place.trim(), note: note.trim() || undefined };
    notify(s, m.f.renterId, `${m.u.name} suggested another fitting time for ${m.item.title}: ${fmtDayTime(at)} at ${place.trim()}.`, "calendar", RENTER_FITTINGS_HREF);
  });
  return error;
}
