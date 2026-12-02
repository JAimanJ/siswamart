"use client";

// Verification (mocked OTP + mocked campus-zone check), role applications, admin tools, profile.

import type { CollegeId, DemoState, RoleApplication, Shop, ShopKind, User, Verification, Zone } from "@/data/types";
import { update } from "./store";
import { nowOf } from "./derive";
import { toNaive } from "./time";
import { defaultSlots } from "./slots";
import { me, notify, stamp, uid } from "./actions";

export const DEMO_EMAIL_CODE = "246810";

const inDays = (s: DemoState, days: number) => toNaive(new Date(nowOf(s).getTime() + days * 86400000));

// ---------- verification ----------

export function sendEmailCode(email: string): string | null {
  let error: string | null = null;
  update((s) => {
    const e = email.trim().toLowerCase();
    const domain = e.split("@")[1] ?? "";
    if (!/^\S+@\S+\.\S+$/.test(e)) {
      error = "Enter a valid email address.";
      return;
    }
    if (!s.settings.allowedDomains.includes(domain)) {
      error = `Use your official UiTM student email (${s.settings.allowedDomains.map((d) => "@" + d).join(" or ")}).`;
      return;
    }
    if (s.users.some((u) => u.id !== me(s).id && u.verification.verifiedEmail === e)) {
      error = "That student email is already verified on another account.";
      return;
    }
    const v = me(s).verification;
    v.email = "code_sent";
    v.verifiedEmail = e;
  });
  return error;
}

export function confirmEmailCode(code: string): string | null {
  let error: string | null = null;
  update((s) => {
    const v = me(s).verification;
    if (v.email !== "code_sent") return;
    if (code.trim() !== DEMO_EMAIL_CODE) {
      error = `That code doesn't match. The demo code is ${DEMO_EMAIL_CODE}.`;
      return;
    }
    v.email = "verified";
    notify(s, me(s).id, "Student email verified.", "check", "/verify");
  });
  return error;
}

export function resetEmail() {
  update((s) => {
    const v = me(s).verification;
    if (v.email === "code_sent") {
      v.email = "none";
      v.verifiedEmail = undefined;
    }
  });
}

/** Mocked location check: no coordinates are read or stored, only the zone, result, time and expiry. */
export function checkLocation(result: "inside" | "outside", zoneId = "z-campus") {
  update((s) => {
    const v = me(s).verification;
    v.location = result;
    v.checkedAt = stamp(s);
    v.zoneId = result === "inside" ? zoneId : undefined;
    v.expiresAt = result === "inside" ? inDays(s, s.settings.locationExpiryDays) : undefined;
  });
}

export function requestManualReview(reason: string) {
  update((s) => {
    const u = me(s);
    u.verification.manualReview = "pending";
    u.verification.manualReason = reason.trim();
    s.users.filter((x) => x.roles.includes("admin")).forEach((a) => notify(s, a.id, `${u.name} asked for a manual location review.`, "shield", "/admin?tab=users"));
  });
}

export type Scenario = "verified" | "outside" | "expired" | "pending" | "approved" | "unverified";

/** Developer test panel: jump straight to an outcome for demos. */
export function simulateScenario(sc: Scenario) {
  update((s) => {
    const u = me(s);
    const email = u.email.endsWith("@student.uitm.edu.my") ? u.email : `${u.id}@student.uitm.edu.my`;
    const base: Verification = { email: "verified", verifiedEmail: email, location: "none" };
    const map: Record<Scenario, Verification> = {
      verified: { ...base, location: "inside", zoneId: "z-campus", checkedAt: stamp(s), expiresAt: inDays(s, s.settings.locationExpiryDays) },
      outside: { ...base, location: "outside", checkedAt: stamp(s) },
      expired: { ...base, location: "inside", zoneId: "z-campus", checkedAt: inDays(s, -40), expiresAt: inDays(s, -10) },
      pending: { ...base, location: "outside", checkedAt: stamp(s), manualReview: "pending", manualReason: "Living off-campus in Seksyen 13 this semester (demo)." },
      approved: { ...base, location: "outside", checkedAt: stamp(s), manualReview: "approved", manualReason: "Approved by admin (demo)." },
      unverified: { email: "none", location: "none" },
    };
    u.verification = map[sc];
  });
}

// ---------- profile ----------

export function updateProfile(patch: Partial<Pick<User, "name" | "fullName" | "phone" | "college" | "block" | "room">>) {
  update((s) => {
    Object.assign(me(s), patch);
    if (patch.college || patch.block) delete s.location[me(s).id];
  });
}

// ---------- role applications ----------

export type ApplicationInput = Omit<RoleApplication, "id" | "userId" | "status" | "createdAt" | "adminNote">;

export function submitApplication(input: ApplicationInput, existingId?: string): string {
  let id = existingId ?? "";
  update((s) => {
    const u = me(s);
    if (existingId) {
      const a = s.applications.find((x) => x.id === existingId && x.userId === u.id);
      if (a) Object.assign(a, input, { status: "submitted", createdAt: stamp(s) });
    } else {
      s.counters.application += 1;
      id = `TK-${s.counters.application}`;
      s.applications.unshift({ ...input, id, userId: u.id, status: "submitted", createdAt: stamp(s) });
    }
    s.users
      .filter((x) => x.roles.includes("admin"))
      .forEach((a) => notify(s, a.id, `New ${input.role === "food_seller" ? "food seller" : "lender"} application from ${u.name}: ${input.shopName}.`, "clipboard", "/admin"));
  });
  return id;
}

export function withdrawApplication(id: string) {
  update((s) => {
    s.applications = s.applications.filter((a) => !(a.id === id && a.userId === me(s).id && a.status !== "approved"));
  });
}

const KIND_FROM_CATEGORY: Record<string, ShopKind> = { food: "food", drinks: "drinks", services: "services", dessert: "dessert", kuih: "kuih", frozen: "frozen" };
const EMOJI_FOR: Record<ShopKind, string> = { food: "bento", drinks: "cup-straw", services: "printer", dessert: "cupcake", kuih: "kuih", frozen: "dumpling" };

/** Approving unlocks the role on the same profile and creates the shop or closet with the chosen name. */
export function approveApplication(id: string, note: string) {
  update((s) => {
    const a = s.applications.find((x) => x.id === id);
    const u = a && s.users.find((x) => x.id === a.userId);
    if (!a || !u || a.status === "approved") return;
    a.status = "approved";
    a.adminNote = note.trim() || undefined;
    if (a.role === "food_seller") {
      const kind = KIND_FROM_CATEGORY[a.category.toLowerCase()] ?? "food";
      const shopId = `shop-${uid()}`;
      const block = a.pickupBlock.replace(/^blok\s*/i, "") || u.block;
      const shop: Shop = {
        id: shopId,
        ownerId: u.id,
        name: a.shopName,
        emoji: EMOJI_FOR[kind],
        kind,
        college: u.college,
        block,
        pickupPoint: `${block}-G-01`,
        description: a.whatTheySell,
        verified: true,
        banner: { tag: "Baru buka", headline: a.shopName, sub: a.whatTheySell.slice(0, 50), tint: "#E3F5EA" },
        cardLine: "New shop · baru buka",
        hours: { days: [0, 1, 2, 3, 4], open: "21:00", close: "23:30" },
        pickupSlots: defaultSlots({ days: [0, 1, 2, 3, 4], open: "21:00", close: "23:30" }),
        slotCapacity: 4,
        isOn: false,
        orderLimit: null,
        codFee: 0.5,
        payments: /qr|duitnow/i.test(a.payment) ? (/cash/i.test(a.payment) ? ["duitnow", "cash"] : ["duitnow"]) : ["cash"],
        prepTime: "15 min",
        rating: 0,
        reviewCount: 0,
        createdAt: stamp(s),
      };
      s.shops.push(shop);
      // "Nasi Lemak Biasa RM3, Nasi Lemak Sotong RM5" -> menu items
      for (const m of a.sampleItems.matchAll(/([^,]+?)\s*RM\s*(\d+(?:\.\d+)?)/gi)) {
        s.menuItems.push({ id: `mi-${uid()}`, shopId, name: m[1].trim(), emoji: EMOJI_FOR[kind], tint: "#E3F5EA", price: Number(m[2]), stock: 10, available: true, addOns: [] });
      }
      u.shopIds = [...u.shopIds, shopId];
      if (!u.roles.includes("food_seller")) u.roles.push("food_seller");
      notify(s, u.id, `You're approved! ${a.shopName} is ready in Seller Mode. Switch it ON when you start selling.`, "sparkles", "/seller");
    } else {
      const closetId = `closet-${uid()}`;
      s.closets.push({ id: closetId, ownerId: u.id, name: a.shopName, college: u.college, pickupSpot: a.pickupBlock || `${collegeName(u.college)} lobby`, bio: a.whatTheySell, rating: 0, reviewCount: 0, createdAt: stamp(s) });
      u.closetId = closetId;
      if (!u.roles.includes("lender")) u.roles.push("lender");
      notify(s, u.id, `You're approved! ${a.shopName} is open. Add your first rental item.`, "sparkles", "/closet");
    }
  });
}

export function rejectApplication(id: string, note: string) {
  update((s) => {
    const a = s.applications.find((x) => x.id === id);
    if (!a || a.status === "approved") return;
    a.status = "rejected";
    a.adminNote = note.trim();
    notify(s, a.userId, `Your application for ${a.shopName} wasn't approved: ${a.adminNote}`, "alert", `/apply/${a.role === "food_seller" ? "food-seller" : "lender"}`);
  });
}

export function askForInfo(id: string, note: string) {
  update((s) => {
    const a = s.applications.find((x) => x.id === id);
    if (!a || a.status === "approved") return;
    a.status = "needs_info";
    a.adminNote = note.trim();
    notify(s, a.userId, `SiswaHub needs more info on ${a.shopName}: ${a.adminNote}`, "memo", `/apply/${a.role === "food_seller" ? "food-seller" : "lender"}`);
  });
}

// ---------- admin: users & zones ----------

export function decideManualReview(userId: string, approve: boolean) {
  update((s) => {
    const u = s.users.find((x) => x.id === userId);
    if (!u || u.verification.manualReview !== "pending") return;
    u.verification.manualReview = approve ? "approved" : "rejected";
    if (approve) u.verification.expiresAt = inDays(s, s.settings.locationExpiryDays);
    notify(s, u.id, approve ? "Your manual location review was approved. You can rent and lend now." : "Your manual location review wasn't approved. Try the location check from campus.", approve ? "check" : "alert", "/verify");
  });
}

export function revokeVerification(userId: string) {
  update((s) => {
    const u = s.users.find((x) => x.id === userId);
    if (!u) return;
    u.verification = { email: "none", location: "none" };
    notify(s, u.id, "Your verification was reset by an admin. Please verify again.", "alert", "/verify");
  });
}

export function setZoneActive(zoneId: string, active: boolean) {
  update((s) => {
    const z = s.settings.zones.find((x) => x.id === zoneId);
    if (z) z.active = active;
  });
}

export function addZone(name: string, type: Zone["type"]) {
  update((s) => {
    s.settings.zones.push({ id: `z-${uid()}`, name: name.trim(), type, active: true });
  });
}

export function setVerificationSettings(patch: { allowedDomains?: string[]; locationExpiryDays?: number }) {
  update((s) => {
    if (patch.allowedDomains) s.settings.allowedDomains = patch.allowedDomains.map((d) => d.trim().toLowerCase().replace(/^@/, "")).filter(Boolean);
    if (patch.locationExpiryDays) s.settings.locationExpiryDays = Math.max(1, Math.min(365, Math.round(patch.locationExpiryDays)));
  });
}

export const collegeName = (c: CollegeId) => ({ melati: "Kolej Melati", mawar: "Kolej Mawar", perindu: "Kolej Perindu" })[c];
