"use client";

// Seller (food & services) actions. Every action acts on the logged-in seller's selected shop.

import type { DemoState, FoodOrder, Shop } from "@/data/types";
import { update } from "./store";
import { nowOf } from "./derive";
import { toNaive } from "./time";
import { me, notify, stamp, uid } from "./actions";

/** The shop the logged-in seller is managing. */
export function myShopOf(s: DemoState): Shop | undefined {
  const u = s.users.find((x) => x.id === s.session?.userId);
  if (!u) return undefined;
  const id = s.session?.shopId && u.shopIds.includes(s.session.shopId) ? s.session.shopId : u.shopIds[0];
  return s.shops.find((x) => x.id === id && x.ownerId === u.id);
}

function myShop(s: DemoState) {
  const shop = myShopOf(s);
  if (!shop) throw new Error("No shop");
  return shop;
}

function myOrder(s: DemoState, orderId: string) {
  const shop = myShop(s);
  const o = s.orders.find((x) => x.id === orderId && x.shopId === shop.id);
  if (!o) throw new Error("Order not found");
  return { shop, o };
}

function move(s: DemoState, o: FoodOrder, status: FoodOrder["status"]) {
  o.status = status;
  o.history.push({ status, at: stamp(s) });
}

const itemsNeeded = (o: FoodOrder) => {
  const need = new Map<string, number>();
  o.lines.forEach((l) => need.set(l.itemId, (need.get(l.itemId) ?? 0) + l.qty));
  return need;
};

export function selectShop(shopId: string) {
  update((s) => {
    if (s.session && me(s).shopIds.includes(shopId)) s.session.shopId = shopId;
  });
}

// ---------- shop status ----------

export function setShopOn(on: boolean) {
  update((s) => {
    const shop = myShop(s);
    shop.isOn = on;
    if (on) shop.busyUntil = undefined;
  });
}

export function pauseShop(minutes: number | null) {
  update((s) => {
    myShop(s).busyUntil = minutes ? toNaive(new Date(nowOf(s).getTime() + minutes * 60000)) : undefined;
  });
}

export function setOrderLimit(limit: number | null) {
  update((s) => {
    myShop(s).orderLimit = limit;
  });
}

export function startHoliday(message: string, backOn: string) {
  update((s) => {
    const shop = myShop(s);
    shop.holiday = { message: message.trim() || "Away for a while", backOn };
    const back = `${backOn.slice(8, 10)}/${backOn.slice(5, 7)}`;
    s.users
      .filter((u) => u.followingShopIds.includes(shop.id))
      .forEach((u) => notify(s, u.id, `${shop.name} is on holiday: “${shop.holiday!.message}”. Back ${back}.`, "moon", `/food/shops/${shop.id}`));
  });
}

export function endHoliday() {
  update((s) => {
    myShop(s).holiday = undefined;
  });
}

// ---------- menu & stock ----------

export function setStock(itemId: string, stock: number) {
  update((s) => {
    const shop = myShop(s);
    const it = s.menuItems.find((i) => i.id === itemId && i.shopId === shop.id);
    if (it && it.stock !== null) it.stock = Math.max(0, Math.min(999, Math.round(stock)));
  });
}

export function setItemAvailable(itemId: string, available: boolean) {
  update((s) => {
    const shop = myShop(s);
    const it = s.menuItems.find((i) => i.id === itemId && i.shopId === shop.id);
    if (it) it.available = available;
  });
}

export type MenuItemInput = {
  name: string;
  price: number;
  stock: number | null;
  emoji: string;
  tint: string;
  unit?: string;
  description?: string;
  addOns: { id?: string; name: string; price: number }[];
};

export function saveMenuItem(input: MenuItemInput, itemId?: string) {
  update((s) => {
    const shop = myShop(s);
    const fields = {
      name: input.name.trim(),
      price: Math.max(0, input.price),
      stock: input.stock === null ? null : Math.max(0, Math.round(input.stock)),
      emoji: input.emoji,
      tint: input.tint,
      unit: input.unit?.trim() || undefined,
      description: input.description?.trim() || undefined,
      addOns: input.addOns
        .filter((a) => a.name.trim())
        .map((a) => ({ id: a.id ?? `ao-${uid()}`, name: a.name.trim(), price: Math.max(0, a.price) })),
    };
    if (itemId) {
      const it = s.menuItems.find((i) => i.id === itemId && i.shopId === shop.id);
      if (it) Object.assign(it, fields);
    } else {
      s.menuItems.push({ id: `mi-${uid()}`, shopId: shop.id, available: true, ...fields });
    }
  });
}

export function removeMenuItem(itemId: string) {
  update((s) => {
    const shop = myShop(s);
    s.menuItems = s.menuItems.filter((i) => !(i.id === itemId && i.shopId === shop.id));
    Object.values(s.carts).forEach((c) => {
      if (c) c.lines = c.lines.filter((l) => l.itemId !== itemId);
    });
  });
}

export type ShopPatch = Partial<
  Pick<
    Shop,
    "name" | "description" | "pickupPoint" | "prepTime" | "codFee" | "payments" | "hours" | "banner" | "cardLine" | "emoji" | "pickupSlots" | "slotCapacity"
  >
>;

export function updateShop(patch: ShopPatch) {
  update((s) => {
    Object.assign(myShop(s), patch);
  });
}

// ---------- orders ----------

/** Accept: checks stock, then reserves it. Returns an error message or null. */
export function acceptOrder(orderId: string): string | null {
  let error: string | null = null;
  update((s) => {
    const { shop, o } = myOrder(s, orderId);
    if (o.status !== "requested") return;
    const need = itemsNeeded(o);
    for (const [itemId, qty] of need) {
      const it = s.menuItems.find((i) => i.id === itemId);
      if (it && it.stock !== null && it.stock < qty) {
        error = `Only ${it.stock} ${it.name} left. Update stock or decline.`;
        return;
      }
    }
    for (const [itemId, qty] of need) {
      const it = s.menuItems.find((i) => i.id === itemId);
      if (it && it.stock !== null) it.stock -= qty;
    }
    move(s, o, "accepted");
    notify(s, o.buyerId, `${shop.name} accepted your order #${o.id}. Pickup code ${o.pickupCode}.`, "check", "/orders");
  });
  return error;
}

export function declineOrder(orderId: string, reason: string) {
  update((s) => {
    const { shop, o } = myOrder(s, orderId);
    if (o.status !== "requested") return;
    o.declineReason = reason.trim() || undefined;
    move(s, o, "declined");
    notify(s, o.buyerId, `${shop.name} declined order #${o.id}${o.declineReason ? `: ${o.declineReason}` : "."}`, "alert", "/orders");
  });
}

export function startPreparing(orderId: string) {
  update((s) => {
    const { shop, o } = myOrder(s, orderId);
    if (o.status !== "accepted") return;
    move(s, o, "preparing");
    notify(s, o.buyerId, `${shop.name} is preparing order #${o.id}.`, "fire", "/orders");
  });
}

export function markReady(orderId: string) {
  update((s) => {
    const { shop, o } = myOrder(s, orderId);
    if (o.status !== "accepted" && o.status !== "preparing") return;
    move(s, o, "ready");
    notify(
      s,
      o.buyerId,
      o.method === "cod"
        ? `Order #${o.id} from ${shop.name} is on the way to Blok ${o.codBlock}. Have your pickup code ready.`
        : `Order #${o.id} is ready! Collect it at ${shop.pickupPoint} with code ${o.pickupCode}.`,
      "bell",
      "/orders",
    );
  });
}

/** Complete with the buyer's 4-digit code. Returns an error message or null. */
export function completeOrder(orderId: string, code: string, paid: boolean): string | null {
  let error: string | null = null;
  update((s) => {
    const { shop, o } = myOrder(s, orderId);
    if (o.status !== "ready") {
      error = "Mark the order ready first.";
      return;
    }
    if (code.trim() !== o.pickupCode) {
      error = "That code doesn't match. Ask the buyer to show the code in My Orders.";
      return;
    }
    if (paid) o.payment.status = "paid";
    move(s, o, "completed");
    notify(s, o.buyerId, `Order #${o.id} from ${shop.name} is complete. Terima kasih!`, "sparkles", "/orders");
  });
  return error;
}

export function setOrderPaid(orderId: string, paid: boolean) {
  update((s) => {
    myOrder(s, orderId).o.payment.status = paid ? "paid" : "unpaid";
  });
}
