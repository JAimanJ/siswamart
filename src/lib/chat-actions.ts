"use client";

// Chat between the two people on a food order (buyer ↔ shop owner) or a rental booking (renter ↔ lender).
// One thread each, stored locally like everything else; the other person is notified and replies from their own account.

import type { Booking, DemoState, FoodOrder, OrderMessage } from "@/data/types";
import { update } from "./store";
import { closetById, findOpenSlot, orderTime, shopById } from "./derive";
import { fmtRange } from "./time";
import { me, notify, stamp, uid } from "./actions";

/** Which thread: a food order ("SM…") or a rental booking ("RT…"). */
export type ChatRef = { kind: "order" | "booking"; id: string };
/** customer = buyer / renter, owner = shop owner / lender. */
export type ChatSide = "customer" | "owner";

const CLOSED = ["declined", "cancelled"];
/** Orders and bookings you can still write about (declined / cancelled threads are read-only). */
export const chatOpen = (x: FoodOrder | Booking) => !CLOSED.includes(x.status);
/** The seller can move a food order's pickup time until it's ready. */
export const canSuggestTime = (o: FoodOrder) => o.status === "requested" || o.status === "accepted" || o.status === "preparing";

const MAX = 300;

export const inThread = (m: OrderMessage, ref: ChatRef) => (ref.kind === "order" ? m.orderId === ref.id : m.bookingId === ref.id);
export const threadOf = (s: DemoState, ref: ChatRef) => s.messages.filter((m) => inThread(m, ref));

/** Where each side opens this chat (used in notifications). */
export function chatHref(ref: ChatRef, side: ChatSide) {
  if (ref.kind === "order") return side === "customer" ? `/orders?chat=${ref.id}` : `/seller/orders?chat=${ref.id}`;
  return side === "customer" ? `/orders?tab=rentals&chat=${ref.id}` : `/closet/bookings?chat=${ref.id}`;
}

/** The two people on a thread, as names the other side sees. */
export function chatParties(s: DemoState, ref: ChatRef) {
  if (ref.kind === "order") {
    const o = s.orders.find((x) => x.id === ref.id);
    const shop = o && shopById(s, o.shopId);
    if (!o || !shop) return null;
    return { customerId: o.buyerId, ownerId: shop.ownerId, ownerName: shop.name, open: chatOpen(o), status: o.status };
  }
  const b = s.bookings.find((x) => x.id === ref.id);
  const closet = b && closetById(s, b.closetId);
  if (!b || !closet) return null;
  return { customerId: b.renterId, ownerId: closet.ownerId, ownerName: closet.name, open: chatOpen(b), status: b.status };
}

function mine(s: DemoState, ref: ChatRef) {
  const p = chatParties(s, ref);
  const u = me(s);
  if (!p) return null;
  const side: ChatSide | null = u.id === p.customerId ? "customer" : u.id === p.ownerId ? "owner" : null;
  if (!side) return null;
  return { ...p, u, side, otherId: side === "customer" ? p.ownerId : p.customerId };
}

const refFields = (ref: ChatRef) => (ref.kind === "order" ? { orderId: ref.id } : { bookingId: ref.id });

export function sendMessage(ref: ChatRef, text: string): string | null {
  let error: string | null = "Something went wrong.";
  update((s) => {
    const p = mine(s, ref);
    if (!p) return void (error = ref.kind === "order" ? "This isn't your order." : "This isn't your booking.");
    const body = text.trim().slice(0, MAX);
    if (!body) return void (error = "Type a message first.");
    if (!p.open) return void (error = `This ${ref.kind} is closed, so the chat is read-only.`);
    s.messages.push({ id: `m-${uid()}`, ...refFields(ref), fromId: p.u.id, text: body, at: stamp(s), read: false });
    const who = p.side === "customer" ? p.u.name : p.ownerName;
    notify(s, p.otherId, `${who} · #${ref.id}: “${body.slice(0, 70)}”`, "memo", chatHref(ref, p.side === "customer" ? "owner" : "customer"));
    error = null;
  });
  return error;
}

/** Seller proposes another slot for a food order. It replaces any earlier suggestion that's still waiting. */
export function suggestTime(orderId: string, start: string, note: string): string | null {
  let error: string | null = "Something went wrong.";
  const ref: ChatRef = { kind: "order", id: orderId };
  update((s) => {
    const p = mine(s, ref);
    const o = s.orders.find((x) => x.id === orderId);
    const shop = o && shopById(s, o.shopId);
    if (!p || p.side !== "owner" || !o || !shop) return void (error = "Only the seller can suggest a time.");
    if (!canSuggestTime(o)) return void (error = "The time can't be changed at this stage.");
    if (start === o.preferredTime) return void (error = "That's already the order's time.");
    const slot = findOpenSlot(s, shop, start, undefined, o.id);
    if (!slot) return void (error = "That slot isn't available. Pick another one.");
    s.messages.forEach((m) => {
      if (m.orderId === orderId && m.proposal?.status === "pending") m.proposal.status = "replaced";
    });
    const label = fmtRange(slot.start, slot.end);
    s.messages.push({
      id: `m-${uid()}`,
      orderId,
      fromId: p.u.id,
      text: note.trim().slice(0, MAX) || `Can we do ${label} instead?`,
      at: stamp(s),
      read: false,
      proposal: { start: slot.start, end: slot.end, was: orderTime(o), status: "pending" },
    });
    notify(s, o.buyerId, `${shop.name} suggested a new time for #${orderId}: ${label}. Open the chat to accept.`, "calendar", chatHref(ref, "customer"));
    error = null;
  });
  return error;
}

/** Buyer accepts (order time changes) or keeps their time. */
export function answerProposal(messageId: string, accept: boolean): string | null {
  let error: string | null = "Something went wrong.";
  update((s) => {
    const m = s.messages.find((x) => x.id === messageId);
    if (!m?.proposal || !m.orderId) return;
    const ref: ChatRef = { kind: "order", id: m.orderId };
    const p = mine(s, ref);
    const o = s.orders.find((x) => x.id === m.orderId);
    const shop = o && shopById(s, o.shopId);
    if (!p || p.side !== "customer" || !o || !shop) return void (error = "Only the buyer can answer.");
    if (m.proposal.status !== "pending") return void (error = "This suggestion was already answered.");
    if (!canSuggestTime(o)) return void (error = "The order has moved on, so the time can't change now.");
    const label = fmtRange(m.proposal.start, m.proposal.end);
    if (accept) {
      if (!findOpenSlot(s, shop, m.proposal.start, undefined, o.id)) return void (error = `${label} has filled up. Ask the seller for another time.`);
      o.preferredTime = m.proposal.start;
      o.slotEnd = m.proposal.end;
      m.proposal.status = "accepted";
    } else {
      m.proposal.status = "declined";
    }
    const text = accept ? `Accepted the new time: ${label}.` : `Keeping my time (${orderTime(o)}).`;
    s.messages.push({ id: `m-${uid()}`, orderId: o.id, fromId: p.u.id, text, at: stamp(s), read: false });
    notify(s, shop.ownerId, `${p.u.name} ${accept ? `accepted ${label}` : "kept their time"} for #${o.id}.`, accept ? "check" : "calendar", chatHref(ref, "owner"));
    error = null;
  });
  return error;
}

/** Mark the other person's messages in this thread as read. */
export function markChatRead(ref: ChatRef) {
  update((s) => {
    const id = me(s).id;
    s.messages.forEach((m) => {
      if (inThread(m, ref) && m.fromId !== id) m.read = true;
    });
  });
}
