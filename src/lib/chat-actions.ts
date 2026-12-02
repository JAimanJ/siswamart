"use client";

// Order chat between a buyer and the shop owner, one thread per food order. Stored locally like
// everything else; the other side replies by switching accounts.

import type { DemoState, FoodOrder } from "@/data/types";
import { update } from "./store";
import { findOpenSlot, orderTime, shopById } from "./derive";
import { fmtRange } from "./time";
import { me, notify, stamp, uid } from "./actions";

/** Orders you can still write about (declined / cancelled threads are read-only). */
export const chatOpen = (o: FoodOrder) => o.status !== "declined" && o.status !== "cancelled";
/** The seller can move the pickup time until the order is ready. */
export const canSuggestTime = (o: FoodOrder) => o.status === "requested" || o.status === "accepted" || o.status === "preparing";

const MAX = 300;

/** Where each side opens this order's chat (used in notifications). */
export const chatHref = (o: FoodOrder, side: "buyer" | "seller") => (side === "buyer" ? `/orders?chat=${o.id}` : `/seller/orders?chat=${o.id}`);

function parties(s: DemoState, orderId: string) {
  const o = s.orders.find((x) => x.id === orderId);
  const shop = o && shopById(s, o.shopId);
  const u = me(s);
  if (!o || !shop) return null;
  const side: "buyer" | "seller" | null = u.id === o.buyerId ? "buyer" : u.id === shop.ownerId ? "seller" : null;
  if (!side) return null;
  return { o, shop, u, side, otherId: side === "buyer" ? shop.ownerId : o.buyerId };
}

export function sendMessage(orderId: string, text: string): string | null {
  let error: string | null = "Something went wrong.";
  update((s) => {
    const p = parties(s, orderId);
    if (!p) return void (error = "This isn't your order.");
    const body = text.trim().slice(0, MAX);
    if (!body) return void (error = "Type a message first.");
    if (!chatOpen(p.o)) return void (error = "This order is closed, so the chat is read-only.");
    s.messages.push({ id: `m-${uid()}`, orderId, fromId: p.u.id, text: body, at: stamp(s), read: false });
    const who = p.side === "buyer" ? p.u.name : p.shop.name;
    notify(s, p.otherId, `${who} · #${orderId}: “${body.slice(0, 70)}”`, "memo", chatHref(p.o, p.side === "buyer" ? "seller" : "buyer"));
    error = null;
  });
  return error;
}

/** Seller proposes another slot. It replaces any earlier suggestion that's still waiting. */
export function suggestTime(orderId: string, start: string, note: string): string | null {
  let error: string | null = "Something went wrong.";
  update((s) => {
    const p = parties(s, orderId);
    if (!p || p.side !== "seller") return void (error = "Only the seller can suggest a time.");
    if (!canSuggestTime(p.o)) return void (error = "The time can't be changed at this stage.");
    if (start === p.o.preferredTime) return void (error = "That's already the order's time.");
    const slot = findOpenSlot(s, p.shop, start, undefined, p.o.id);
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
      proposal: { start: slot.start, end: slot.end, was: orderTime(p.o), status: "pending" },
    });
    notify(s, p.o.buyerId, `${p.shop.name} suggested a new time for #${orderId}: ${label}. Open the chat to accept.`, "calendar", chatHref(p.o, "buyer"));
    error = null;
  });
  return error;
}

/** Buyer accepts (order time changes) or keeps their time. */
export function answerProposal(messageId: string, accept: boolean): string | null {
  let error: string | null = "Something went wrong.";
  update((s) => {
    const m = s.messages.find((x) => x.id === messageId);
    if (!m?.proposal) return;
    const p = parties(s, m.orderId);
    if (!p || p.side !== "buyer") return void (error = "Only the buyer can answer.");
    if (m.proposal.status !== "pending") return void (error = "This suggestion was already answered.");
    if (!canSuggestTime(p.o)) return void (error = "The order has moved on, so the time can't change now.");
    const label = fmtRange(m.proposal.start, m.proposal.end);
    if (accept) {
      if (!findOpenSlot(s, p.shop, m.proposal.start, undefined, p.o.id)) return void (error = `${label} has filled up. Ask the seller for another time.`);
      p.o.preferredTime = m.proposal.start;
      p.o.slotEnd = m.proposal.end;
      m.proposal.status = "accepted";
    } else {
      m.proposal.status = "declined";
    }
    const text = accept ? `Accepted the new time: ${label}.` : `Keeping my time (${orderTime(p.o)}).`;
    s.messages.push({ id: `m-${uid()}`, orderId: m.orderId, fromId: p.u.id, text, at: stamp(s), read: false });
    notify(s, p.shop.ownerId, `${p.u.name} ${accept ? `accepted ${label}` : "kept their time"} for #${m.orderId}.`, accept ? "check" : "calendar", chatHref(p.o, "seller"));
    error = null;
  });
  return error;
}

/** Mark the other person's messages in this thread as read. */
export function markChatRead(orderId: string) {
  update((s) => {
    const id = me(s).id;
    s.messages.forEach((m) => {
      if (m.orderId === orderId && m.fromId !== id) m.read = true;
    });
  });
}
