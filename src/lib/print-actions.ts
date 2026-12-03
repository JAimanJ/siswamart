"use client";

// Print requests: the buyer's document draft, sending to one print shop, and Quick Print to every open print shop.
// The seller's side (price list, accept/decline) is in seller-actions.ts.

import type { DemoState, FoodOrder, PrintDraft, PrintPrices, Shop } from "@/data/types";
import { update } from "./store";
import { findOpenSlot, nowOf, shopById, shopStatus, slotOptions } from "./derive";
import { draftError, draftOf, isPrintShop, printCost, printLines } from "./print";
import { me, notify, stamp } from "./actions";

type Result = { ok: true; ids: string[] } | { ok: false; error: string };

export function setPrintDraft(patch: Partial<PrintDraft>) {
  update((s) => {
    const id = me(s).id;
    s.printDrafts = { ...s.printDrafts, [id]: { ...draftOf(s, id), ...patch } };
  });
}

export function clearPrintDraft() {
  update((s) => {
    if (s.printDrafts) delete s.printDrafts[me(s).id];
  });
}

export type PrintSendOptions = { method: "pickup" | "cod"; payment: "duitnow" | "cash"; note: string };

/** Build and file one print request at `shop` for the logged-in buyer's draft. */
function fileRequest(s: DemoState, shop: Shop & { printPrices: PrintPrices }, slot: { start: string; end: string }, opts: PrintSendOptions, groupId?: string): FoodOrder {
  const u = me(s);
  const d = draftOf(s, u.id);
  const cost = printCost(shop.printPrices, d);
  const job = { ...d, perPage: cost.perPage, bindingPrice: shop.printPrices.binding, ...(groupId ? { groupId } : {}) };
  const fee = opts.method === "cod" ? shop.codFee : 0;
  const loc = s.location[u.id] ?? { college: u.college, block: u.block };
  s.counters.order += 1;
  const order: FoodOrder = {
    id: `SM${s.counters.order}`,
    buyerId: u.id,
    shopId: shop.id,
    lines: printLines(job),
    note: opts.note.trim() || undefined,
    method: opts.method,
    codBlock: opts.method === "cod" ? loc.block : undefined,
    preferredTime: slot.start,
    slotEnd: slot.end,
    subtotal: cost.subtotal,
    fee,
    total: Math.round((cost.subtotal + fee) * 100) / 100,
    status: "requested",
    pickupCode: String(1000 + Math.floor(Math.random() * 9000)),
    payment: { method: opts.payment, status: "unpaid" },
    history: [{ status: "requested", at: stamp(s) }],
    createdAt: stamp(s),
    print: job,
  };
  s.orders.unshift(order);
  const what = `${d.fileName} (${d.pages} pg, ${d.colour === "colour" ? "colour" : "B&W"}, ×${d.copies})`;
  notify(
    s,
    shop.ownerId,
    groupId ? `New Quick Print request #${order.id} from ${u.name}: ${what}. Sent to every open print shop, first to accept gets it.` : `New print request #${order.id} from ${u.name}: ${what}`,
    "printer",
    "/seller/orders",
  );
  return order;
}

/** Send the draft to one print shop, in the slot the buyer picked. */
export function placePrintOrder(shopId: string, slotStart: string, opts: PrintSendOptions): Result {
  let out: Result = { ok: false, error: "Something went wrong." };
  update((s) => {
    const shop = shopById(s, shopId);
    if (!isPrintShop(shop)) return void (out = { ok: false, error: "This shop doesn't take print requests." });
    const err = draftError(draftOf(s, me(s).id));
    if (err) return void (out = { ok: false, error: err });
    const st = shopStatus(s, shop);
    if (!st.canOrder) return void (out = { ok: false, error: `${shop.name} is not taking orders right now (${st.detail}).` });
    if (!slotStart) return void (out = { ok: false, error: "Pick a pickup time slot." });
    const slot = findOpenSlot(s, shop, slotStart);
    if (!slot) return void (out = { ok: false, error: "That time slot is no longer available. Pick another one." });
    const o = fileRequest(s, shop, slot, opts);
    delete s.printDrafts?.[me(s).id];
    out = { ok: true, ids: [o.id] };
  });
  return out;
}

/** The open print shops a Quick Print "send to all" would go to, each with its earliest free slot. */
export function quickPrintTargets(s: DemoState) {
  const now = nowOf(s);
  return s.shops
    .filter(isPrintShop)
    .filter((sh) => shopStatus(s, sh, now).canOrder)
    .map((shop) => ({ shop, slot: slotOptions(s, shop, now).find((x) => x.state === "open") }))
    .filter((t): t is { shop: Shop & { printPrices: PrintPrices }; slot: NonNullable<typeof t.slot> } => !!t.slot);
}

/** Quick Print: one request per open print shop (their next free slot). The first shop to accept gets it. */
export function sendQuickPrint(opts: PrintSendOptions): Result {
  let out: Result = { ok: false, error: "Something went wrong." };
  update((s) => {
    const err = draftError(draftOf(s, me(s).id));
    if (err) return void (out = { ok: false, error: err });
    const targets = quickPrintTargets(s);
    if (!targets.length) return void (out = { ok: false, error: "No print shop is open with a free time slot right now." });
    s.counters.print = (s.counters.print ?? 100) + 1;
    const groupId = `QP${s.counters.print}`;
    const ids = targets.map((t) => fileRequest(s, t.shop, t.slot, opts, groupId).id);
    delete s.printDrafts?.[me(s).id];
    out = { ok: true, ids };
  });
  return out;
}

/** "Print again": put a past print job's file and options back in the draft. */
export function printAgain(orderId: string) {
  update((s) => {
    const u = me(s);
    const o = s.orders.find((x) => x.id === orderId && x.buyerId === u.id);
    if (!o?.print) return;
    const { fileName, pages, colour, sides, copies, binding } = o.print;
    s.printDrafts = { ...s.printDrafts, [u.id]: { fileName, pages, colour, sides, copies, binding } };
  });
}
