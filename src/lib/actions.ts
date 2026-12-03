"use client";

// Named actions: the only way pages change demo data.

import type { Cart, CollegeId, DemoState, FoodOrder, OrderLine, Role, User } from "@/data/types";
import { update } from "./store";
import { closetById, findOpenSlot, itemById, nowOf, reviewFor, shopById, shopStatus, unitPrice } from "./derive";
import { toNaive } from "./time";
import { quickPrintSiblings, removeOrders } from "./print";
import { NEW_ACCOUNT_CODE } from "@/data/seed";

export const stamp = (s: DemoState) => toNaive(nowOf(s));
export const uid = () => Math.random().toString(36).slice(2, 9);

export function notify(s: DemoState, userId: string, text: string, emoji: string, href?: string) {
  s.notifications.unshift({ id: `n-${uid()}`, userId, text, emoji, href, read: false, createdAt: stamp(s) });
}

export function me(s: DemoState): User {
  const u = s.users.find((x) => x.id === s.session?.userId);
  if (!u) throw new Error("Not logged in");
  return u;
}

// ---------- session ----------

/** The mode a user lands in after logging in: their seller/lender/admin side if they have one. */
export function homeRole(u: User): Role {
  return (["admin", "food_seller", "lender"] as const).find((r) => u.roles.includes(r)) ?? "buyer";
}

/** Email + password login. Returns an error message, or null when logged in. */
export function login(email: string, password: string): string | null {
  let error: string | null = null;
  update((s) => {
    const u = s.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || u.password !== password) {
      error = "Wrong email or password.";
      return;
    }
    s.session = { userId: u.id, activeRole: homeRole(u) };
  });
  return error;
}

export function logout() {
  update((s) => {
    s.session = null;
  });
}

export function switchRole(role: Role) {
  update((s) => {
    const u = me(s);
    if (u.roles.includes(role) && s.session) s.session.activeRole = role;
  });
}

export function registerUser(input: { name: string; email: string; password: string; college: CollegeId; block: string }) {
  let id = "";
  update((s) => {
    id = `u-${uid()}`;
    const colors = ["#6C5CE7", "#E8457E", "#0EA5A4", "#F59E0B", "#3B82F6", "#8B5CF6"];
    s.users.push({
      id,
      name: input.name.split(" ")[0] || "Student",
      fullName: input.name,
      email: input.email.trim().toLowerCase(),
      password: input.password,
      emailCode: NEW_ACCOUNT_CODE,
      locationResult: "inside",
      college: input.college,
      block: input.block,
      avatarColor: colors[s.users.length % colors.length],
      roles: ["buyer"],
      verification: { email: "none", location: "none" },
      shopIds: [],
      followingShopIds: [],
      savedItemIds: [],
      savedLenderIds: [],
      joinedAt: stamp(s),
    });
    s.session = { userId: id, activeRole: "buyer" };
    notify(s, id, "Welcome to SiswaMart! Verify your student email and location to rent or sell.", "sparkles", "/verify");
  });
  return id;
}

export function setBrowsingLocation(college: CollegeId, block: string) {
  update((s) => {
    s.location[me(s).id] = { college, block };
  });
}

export function markAllRead() {
  update((s) => {
    const id = me(s).id;
    s.notifications.forEach((n) => {
      if (n.userId === id) n.read = true;
    });
  });
}

export function toggleFollow(shopId: string) {
  update((s) => {
    const u = me(s);
    u.followingShopIds = u.followingShopIds.includes(shopId)
      ? u.followingShopIds.filter((x) => x !== shopId)
      : [...u.followingShopIds, shopId];
  });
}

export function toggleSaveItem(itemId: string) {
  update((s) => {
    const u = me(s);
    u.savedItemIds = u.savedItemIds.includes(itemId)
      ? u.savedItemIds.filter((x) => x !== itemId)
      : [...u.savedItemIds, itemId];
  });
}

// ---------- cart ----------

function emptyCart(shopId: string): Cart {
  return { shopId, lines: [], note: "", method: "pickup", preferredTime: "", payment: "duitnow" };
}

const sameLine = (a: OrderLine, itemId: string, addOnIds: string[]) =>
  a.itemId === itemId && [...a.addOnIds].sort().join() === [...addOnIds].sort().join();

/** Returns false if the cart held another shop's items (caller decides to confirm & replace). */
export function addToCart(itemId: string, opts: { replace?: boolean; addOnIds?: string[] } = {}): "ok" | "other-shop" {
  let result: "ok" | "other-shop" = "ok";
  update((s) => {
    const u = me(s);
    const item = itemById(s, itemId);
    if (!item) return;
    let cart = s.carts[u.id];
    if (cart && cart.shopId !== item.shopId && cart.lines.length && !opts.replace) {
      result = "other-shop";
      return;
    }
    if (!cart || cart.shopId !== item.shopId) cart = emptyCart(item.shopId);
    const addOnIds = opts.addOnIds ?? [];
    const existing = cart.lines.find((l) => sameLine(l, itemId, addOnIds));
    const inCart = cart.lines.filter((l) => l.itemId === itemId).reduce((t, l) => t + l.qty, 0);
    if (item.stock !== null && inCart >= item.stock) return;
    if (existing) existing.qty += 1;
    else cart.lines.push({ itemId, qty: 1, addOnIds });
    s.carts[u.id] = cart;
  });
  return result;
}

export function setLineQty(index: number, qty: number) {
  update((s) => {
    const cart = s.carts[me(s).id];
    if (!cart || !cart.lines[index]) return;
    const item = itemById(s, cart.lines[index].itemId);
    const others = cart.lines
      .filter((l, i) => i !== index && l.itemId === cart.lines[index].itemId)
      .reduce((t, l) => t + l.qty, 0);
    const max = item?.stock === null || item?.stock === undefined ? 99 : item.stock - others;
    if (qty <= 0) cart.lines.splice(index, 1);
    else cart.lines[index].qty = Math.min(qty, max);
  });
}

export function toggleLineAddOn(index: number, addOnId: string) {
  update((s) => {
    const cart = s.carts[me(s).id];
    const line = cart?.lines[index];
    if (!line) return;
    line.addOnIds = line.addOnIds.includes(addOnId)
      ? line.addOnIds.filter((a) => a !== addOnId)
      : [...line.addOnIds, addOnId];
  });
}

export function setCartMeta(patch: Partial<Pick<Cart, "note" | "method" | "preferredTime" | "payment">>) {
  update((s) => {
    const cart = s.carts[me(s).id];
    if (cart) Object.assign(cart, patch);
  });
}

export function clearCart() {
  update((s) => {
    delete s.carts[me(s).id];
  });
}

/** Fill the cart from a past order ("Order again"). */
export function reorder(orderId: string) {
  update((s) => {
    const u = me(s);
    const o = s.orders.find((x) => x.id === orderId);
    if (!o) return;
    const lines = o.lines
      .filter((l) => {
        const it = itemById(s, l.itemId);
        return it && it.available && (it.stock === null || it.stock > 0);
      })
      .map((l) => {
        const it = itemById(s, l.itemId)!;
        return { itemId: l.itemId, qty: it.stock === null ? l.qty : Math.min(l.qty, it.stock), addOnIds: [...l.addOnIds] };
      });
    const shop = shopById(s, o.shopId);
    s.carts[u.id] = {
      ...emptyCart(o.shopId),
      lines,
      method: o.method,
      // keep last time's slot only if it can still be picked tonight
      preferredTime: shop && findOpenSlot(s, shop, o.preferredTime) ? o.preferredTime : "",
      payment: o.payment.method,
    };
  });
}

// ---------- orders ----------

export function placeOrder(): { ok: true; id: string } | { ok: false; error: string } {
  let out: { ok: true; id: string } | { ok: false; error: string } = { ok: false, error: "Something went wrong." };
  update((s) => {
    const u = me(s);
    const cart = s.carts[u.id];
    if (!cart || !cart.lines.length) {
      out = { ok: false, error: "Your order is empty." };
      return;
    }
    const shop = shopById(s, cart.shopId);
    if (!shop) return;
    const status = shopStatus(s, shop);
    if (!status.canOrder) {
      out = { ok: false, error: `${shop.name} is not taking orders right now (${status.detail}).` };
      return;
    }
    if (!cart.preferredTime) {
      out = { ok: false, error: "Pick a pickup time slot." };
      return;
    }
    const slot = findOpenSlot(s, shop, cart.preferredTime);
    if (!slot) {
      out = { ok: false, error: "That time slot is no longer available. Pick another one." };
      cart.preferredTime = "";
      return;
    }
    const lines = cart.lines.map((l) => {
      const item = itemById(s, l.itemId)!;
      return {
        ...l,
        name: item.name,
        unitPrice: unitPrice(item, l.addOnIds),
        addOnNames: item.addOns.filter((a) => l.addOnIds.includes(a.id)).map((a) => a.name),
      };
    });
    const subtotal = lines.reduce((t, l) => t + l.unitPrice * l.qty, 0);
    const fee = cart.method === "cod" ? shop.codFee : 0;
    s.counters.order += 1;
    const id = `SM${s.counters.order}`;
    const loc = s.location[u.id] ?? { college: u.college, block: u.block };
    const order: FoodOrder = {
      id,
      buyerId: u.id,
      shopId: shop.id,
      lines,
      note: cart.note.trim() || undefined,
      method: cart.method,
      codBlock: cart.method === "cod" ? loc.block : undefined,
      preferredTime: slot.start,
      slotEnd: slot.end,
      subtotal,
      fee,
      total: subtotal + fee,
      status: "requested",
      pickupCode: String(1000 + Math.floor(Math.random() * 9000)),
      payment: { method: cart.payment, status: "unpaid" },
      history: [{ status: "requested", at: stamp(s) }],
      createdAt: stamp(s),
    };
    s.orders.unshift(order);
    delete s.carts[u.id];
    notify(s, shop.ownerId, `New order request #${id} from ${u.name}: ${lines.map((l) => `${l.qty}× ${l.name}`).join(", ")}`, "bell", "/seller/orders");
    out = { ok: true, id };
  });
  return out;
}

export function cancelOrder(orderId: string) {
  update((s) => {
    const o = s.orders.find((x) => x.id === orderId);
    if (!o || o.status !== "requested") return;
    o.status = "cancelled";
    o.history.push({ status: "cancelled", at: stamp(s) });
    const shop = shopById(s, o.shopId);
    if (shop) notify(s, shop.ownerId, `${me(s).name} cancelled order request #${o.id}.`, "bell", "/seller/orders");
    // Quick Print: cancelling withdraws the copies waiting at the other print shops too (one cancelled record stays).
    const others = quickPrintSiblings(s, o);
    for (const x of others) {
      const owner = shopById(s, x.shopId)?.ownerId;
      if (owner) notify(s, owner, `${me(s).name} cancelled Quick Print request #${x.id}.`, "printer", "/seller/orders");
    }
    removeOrders(s, others);
  });
}

export function setOrderPayment(orderId: string, method: "duitnow" | "cash") {
  update((s) => {
    const o = s.orders.find((x) => x.id === orderId);
    if (o && o.payment.status === "unpaid") o.payment.method = method;
  });
}

export function attachReceipt(orderId: string, thumb: string | undefined) {
  update((s) => {
    const o = s.orders.find((x) => x.id === orderId);
    if (!o) return;
    o.payment.receiptThumb = thumb;
    const shop = shopById(s, o.shopId);
    if (thumb && shop) notify(s, shop.ownerId, `${me(s).name} uploaded a payment receipt for #${o.id}.`, "money", "/seller/orders");
  });
}

export function reserveBatch(batchId: string): boolean {
  let ok = false;
  update((s) => {
    const b = s.batches.find((x) => x.id === batchId);
    const u = me(s);
    if (!b || b.slotsTaken >= b.slots || b.reservedBy.includes(u.id)) return;
    b.slotsTaken += 1;
    b.reservedBy.push(u.id);
    const shop = shopById(s, b.shopId);
    if (shop) notify(s, shop.ownerId, `${u.name} reserved a slot: ${b.title}.`, "cake");
    ok = true;
  });
  return ok;
}

// ---------- reviews ----------

/** Rate a completed food order or rental: 1–5 stars + a short comment, one review per order. */
export function submitReview(input: { kind: "order" | "booking"; id: string; rating: number; text: string }): string | null {
  let error: string | null = "Something went wrong.";
  update((s) => {
    const u = me(s);
    const rating = Math.round(input.rating);
    const text = input.text.trim();
    if (rating < 1 || rating > 5) return void (error = "Pick 1 to 5 stars.");
    if (text.length < 3) return void (error = "Write a short comment (at least 3 characters).");
    if (reviewFor(s, input.kind, input.id)) return void (error = "You already reviewed this.");
    let target: { rating: number; reviewCount: number; ownerId: string; name: string } | undefined;
    let targetType: "shop" | "closet";
    let targetId: string;
    let href: string;
    if (input.kind === "order") {
      const o = s.orders.find((x) => x.id === input.id);
      if (!o || o.buyerId !== u.id || o.status !== "completed") return void (error = "Only completed orders can be reviewed.");
      target = shopById(s, o.shopId);
      targetType = "shop";
      targetId = o.shopId;
      href = `/food/shops/${o.shopId}`;
    } else {
      const b = s.bookings.find((x) => x.id === input.id);
      if (!b || b.renterId !== u.id || b.status !== "completed") return void (error = "Only completed rentals can be reviewed.");
      target = closetById(s, b.closetId);
      targetType = "closet";
      targetId = b.closetId;
      href = `/fashion/lenders/${b.closetId}`;
    }
    if (!target) return void (error = "That shop or closet no longer exists.");
    s.reviews.unshift({
      id: `rv-${uid()}`,
      targetType,
      targetId,
      authorId: u.id,
      rating,
      text: text.slice(0, 200),
      createdAt: stamp(s),
      ...(input.kind === "order" ? { orderId: input.id } : { bookingId: input.id }),
    });
    const total = target.rating * target.reviewCount + rating;
    target.reviewCount += 1;
    target.rating = Math.round((total / target.reviewCount) * 100) / 100;
    notify(s, target.ownerId, `${u.name} rated ${target.name} ${rating}★ (#${input.id}): “${text.slice(0, 60)}”`, "sparkles", href);
    error = null;
  });
  return error;
}
