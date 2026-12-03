import type {
  Booking,
  FoodOrder,
  College,
  DemoState,
  MenuItem,
  RentalItem,
  Shop,
  User,
  Verification,
} from "./types";
import { DEMO_ANCHOR, addMinutes } from "@/lib/time";
import { defaultSlots } from "@/lib/slots";
import { printLines } from "@/lib/print";

export const STATE_VERSION = 4;
/** Password of every seeded account (see DEMO-ACCOUNTS.md). Registered accounts choose their own. */
export const SEED_PASSWORD = "siswa2026";
/** Student-email code for accounts registered in the app (seeded accounts each have their own). */
export const NEW_ACCOUNT_CODE = "135790";

/** Minutes relative to the demo anchor (Wed 25 Nov 2026, 8:45 PM). */
const at = (mins: number) => addMinutes(DEMO_ANCHOR, mins);
const H = 60;
const D = 24 * 60;

export const COLLEGES: College[] = [
  { id: "melati", name: "Kolej Melati", short: "Melati", blocks: ["3A", "3B", "4A", "4B"] },
  { id: "mawar", name: "Kolej Mawar", short: "Mawar", blocks: ["1A", "1B", "2A"] },
  { id: "perindu", name: "Kolej Perindu", short: "Perindu", blocks: ["5A", "5B", "6A"] },
];

const unverified: Verification = { email: "none", location: "none" };
const verified = (email: string): Verification => ({
  email: "verified",
  verifiedEmail: email,
  location: "inside",
  zoneId: "z-campus",
  checkedAt: at(-20 * D),
  expiresAt: at(10 * D),
});

/** Fixed 6-digit email code per background account (scenario accounts set theirs explicitly). */
const codeFor = (id: string) => String(100000 + ([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 900000, 7) % 900000));

function user(p: Partial<User> & Pick<User, "id" | "name" | "fullName" | "college" | "block" | "avatarColor">): User {
  const email = p.email ?? `${p.id}@student.uitm.edu.my`;
  return {
    email,
    password: SEED_PASSWORD,
    emailCode: codeFor(p.id),
    locationResult: "inside",
    roles: ["buyer"],
    verification: verified(email),
    shopIds: [],
    followingShopIds: [],
    savedItemIds: [],
    savedLenderIds: [],
    joinedAt: at(-120 * D),
    ...p,
  };
}

// Scenario accounts for the presentation (see DEMO-ACCOUNTS.md). Fictional students, not real IDs.
// Every seeded account's password is SEED_PASSWORD; each has its own fixed email code and location result.
const users: User[] = [
  user({
    // Verified buyer / renter
    id: "shaza",
    name: "Shaza",
    fullName: "Shaza Nabihah",
    email: "shaza.nabihah@student.uitm.edu.my",
    emailCode: "482915",
    college: "melati",
    block: "4B",
    room: "4B-01-07",
    avatarColor: "#6C5CE7",
    verification: { ...verified("shaza.nabihah@student.uitm.edu.my"), checkedAt: at(-5 * D), expiresAt: at(25 * D) },
    followingShopIds: ["ramen-aina"],
    savedItemIds: ["ivory-lace-kurung"],
  }),
  user({
    id: "lin",
    name: "Kak Lin",
    fullName: "Nur Linda Ahmad",
    email: "linda.ahmad@student.uitm.edu.my",
    emailCode: "318452",
    college: "melati",
    block: "3A",
    avatarColor: "#E8457E",
    roles: ["buyer", "food_seller"],
    shopIds: ["nasi-kaklin"],
  }),
  user({
    id: "aisyah",
    name: "Aisyah",
    fullName: "Aisyah Humaira",
    email: "aisyah.humaira@student.uitm.edu.my",
    emailCode: "549163",
    college: "melati",
    block: "4A",
    avatarColor: "#B5651D",
    roles: ["buyer", "lender"],
    closetId: "closet-aisyah",
  }),
  user({
    id: "admin",
    name: "Admin",
    fullName: "SiswaHub Admin",
    email: "admin@siswahub.my",
    emailCode: "730115",
    college: "melati",
    block: "3A",
    avatarColor: "#1E1E2D",
    roles: ["buyer", "admin"],
  }),
  user({
    // Unverified; correct email code + inside the campus zone -> verified
    id: "balqis",
    name: "Balqis",
    fullName: "Balqis Sofea",
    email: "balqis.sofea@student.uitm.edu.my",
    emailCode: "731864",
    locationResult: "inside",
    college: "mawar",
    block: "1A",
    avatarColor: "#0EA5A4",
    verification: unverified,
    joinedAt: at(-2 * D),
  }),
  user({
    // Unverified; location check comes back OUTSIDE -> manual review -> admin approves
    id: "irdina",
    name: "Irdina",
    fullName: "Irdina Huda",
    email: "irdina.huda@student.uitm.edu.my",
    emailCode: "265037",
    locationResult: "outside",
    college: "perindu",
    block: "5A",
    avatarColor: "#9333EA",
    verification: unverified,
    joinedAt: at(-3 * D),
  }),
  user({
    // Verified, no shop yet -> applies as a food seller -> admin approves
    id: "danish",
    name: "Danish",
    fullName: "Danish Hakimi",
    email: "danish.hakimi@student.uitm.edu.my",
    emailCode: "904726",
    college: "melati",
    block: "4B",
    avatarColor: "#2563EB",
    joinedAt: at(-30 * D),
  }),
  user({ id: "aina", name: "Aina", fullName: "Nur Aina Sofiya", email: "aina.sofiya@student.uitm.edu.my", emailCode: "657290", college: "melati", block: "4A", avatarColor: "#EF4444", roles: ["buyer", "food_seller"], shopIds: ["ramen-aina"] }),
  user({ id: "syahirah", name: "Syahirah", fullName: "Nur Syahirah", email: "nur.syahirah@student.uitm.edu.my", emailCode: "820374", college: "mawar", block: "2A", avatarColor: "#12A39A", roles: ["buyer", "lender"], closetId: "closet-syahirah" }),
  user({ id: "mira", name: "Mira", fullName: "Amira Zulkifli", college: "melati", block: "4A", avatarColor: "#3B82F6", roles: ["buyer", "food_seller"], shopIds: ["air-mira"] }),
  user({ id: "syafiq", name: "Syafiq", fullName: "Muhammad Syafiq", college: "melati", block: "4B", avatarColor: "#F59E0B", roles: ["buyer", "food_seller"], shopIds: ["teh-syafiq"] }),
  // Print sellers (Print & Scan by Hana, CetakLaju by Farah) for the printing scripts; Nadia's corner is closed.
  user({ id: "hana", name: "Hana", fullName: "Hana Batrisyia", email: "hana.batrisyia@student.uitm.edu.my", emailCode: "573018", college: "melati", block: "4B", avatarColor: "#8B5CF6", roles: ["buyer", "food_seller"], shopIds: ["print-hana"] }),
  user({ id: "farah", name: "Farah", fullName: "Farah Aqilah", email: "farah.aqilah@student.uitm.edu.my", emailCode: "416829", college: "melati", block: "4A", avatarColor: "#0EA5E9", roles: ["buyer", "food_seller"], shopIds: ["print-farah"] }),
  user({ id: "nadia", name: "Nadia", fullName: "Nadia Sofea", college: "melati", block: "4B", avatarColor: "#A855F7", roles: ["buyer", "food_seller"], shopIds: ["print-nadia"] }),
  user({ id: "mirah", name: "Mira", fullName: "Nur Amirah Hassan", college: "melati", block: "3B", avatarColor: "#EC4899", roles: ["buyer", "food_seller"], shopIds: ["dessert-mira"] }),
  user({ id: "wani", name: "Wani", fullName: "Syazwani Idris", college: "mawar", block: "1B", avatarColor: "#10B981", roles: ["buyer", "food_seller"], shopIds: ["kuih-wani"] }),
  user({ id: "ana", name: "Ana", fullName: "Farhana Yusof", college: "perindu", block: "5B", avatarColor: "#06B6D4", roles: ["buyer", "food_seller"], shopIds: ["frozen-ana"] }),
  user({ id: "nurul", name: "Nurul", fullName: "Nurul Izzati", college: "perindu", block: "5A", avatarColor: "#D63A6A", roles: ["buyer", "lender"], closetId: "closet-nurul" }),
  user({ id: "fatin", name: "Fatin", fullName: "Fatin Najwa", college: "melati", block: "3B", avatarColor: "#1E88E5", roles: ["buyer", "lender"], closetId: "closet-fatin" }),
  user({ id: "dayana", name: "Dayana", fullName: "Dayana Qaisara", college: "mawar", block: "1A", avatarColor: "#7C3AED", roles: ["buyer", "lender"], closetId: "closet-dayana" }),
  user({ id: "iman", name: "Iman", fullName: "Iman Raihana", college: "melati", block: "3B", avatarColor: "#F97316" }),
  user({
    id: "nabila",
    name: "Nabila",
    fullName: "Nabila Hanis",
    college: "perindu",
    block: "6A",
    avatarColor: "#84CC16",
    verification: { email: "verified", verifiedEmail: "nabila@student.uitm.edu.my", location: "outside", manualReview: "pending", manualReason: "Staying with family in Seksyen 13 this semester, GPS shows outside the zone." },
  }),
  user({ id: "qistina", name: "Qistina", fullName: "Qistina Aleesya", college: "melati", block: "3B", avatarColor: "#F43F5E", verification: unverified, joinedAt: at(-1 * D) }),
  user({ id: "hidayah", name: "Hidayah", fullName: "Nur Hidayah", college: "perindu", block: "5B", avatarColor: "#0891B2", joinedAt: at(-6 * D) }),
];

const allDays = [0, 1, 2, 3, 4, 5, 6];

/** slots("21:00-21:30", …) */
const slots = (...list: string[]) => list.map((x) => ({ start: x.slice(0, 5), end: x.slice(6) }));

function shop(p: Omit<Shop, "verified" | "isOn" | "orderLimit" | "codFee" | "payments" | "createdAt"> & Partial<Shop>): Shop {
  return {
    verified: true,
    isOn: true,
    orderLimit: null,
    codFee: 0.5,
    payments: ["duitnow", "cash"],
    createdAt: at(-90 * D),
    ...p,
  };
}

const shops: Shop[] = [
  shop({
    id: "print-hana",
    ownerId: "hana",
    name: "Print & Scan by Hana",
    emoji: "printer",
    kind: "services",
    college: "melati",
    block: "4B",
    pickupPoint: "4B-02-08",
    description: "Print, scan and bind your assignments. Upload your PDF or DOCX, pick a time, collect at my room.",
    banner: { tag: "Siap 30 min", headline: "Print & bind assignment", sub: "Scan pun boleh", tint: "#ECEBF5" },
    cardLine: "Print & bind assignment",
    hours: { days: allDays, open: "08:00", close: "01:00" },
    pickupSlots: slots("09:00-09:30", "12:00-12:30", "15:00-15:30", "18:00-18:30", "20:00-20:30", "21:00-21:30", "21:30-22:00", "22:00-22:30", "23:00-23:30", "00:00-00:30"),
    slotCapacity: 5,
    prepTime: "30–45 min",
    rating: 4.9,
    reviewCount: 88,
    printPrices: { bw: 0.1, colour: 0.5, binding: 2, scan: 0.2 },
  }),
  shop({
    id: "print-farah",
    ownerId: "farah",
    name: "CetakLaju by Farah",
    emoji: "printer",
    kind: "services",
    college: "melati",
    block: "4A",
    pickupPoint: "4A-01-12",
    description: "Fast B&W and colour printing for notes, slides and reports. Ready in about 20 minutes.",
    banner: { tag: "Siap 20 min", headline: "Print siap dalam 20 min", sub: "B&W dari RM0.08", tint: "#E3F0FD" },
    cardLine: "Print siap dalam 20 min",
    hours: { days: allDays, open: "10:00", close: "23:00" },
    pickupSlots: slots("11:00-11:30", "14:00-14:30", "17:00-17:30", "20:00-20:30", "21:00-21:30", "21:30-22:00", "22:00-22:30", "22:30-23:00"),
    slotCapacity: 4,
    prepTime: "20 min",
    rating: 4.7,
    reviewCount: 54,
    printPrices: { bw: 0.08, colour: 0.6, binding: 2.5, scan: 0.15 },
  }),
  shop({
    id: "print-nadia",
    ownerId: "nadia",
    name: "Nadia Print Corner",
    emoji: "printer",
    kind: "services",
    college: "melati",
    block: "4B",
    pickupPoint: "4B-01-03",
    description: "Print corner at Blok 4B. B&W, colour and scanning.",
    banner: { tag: "Blok 4B", headline: "Print corner Blok 4B", sub: "B&W, colour & scan", tint: "#E3F5EA" },
    cardLine: "Print corner Blok 4B",
    hours: { days: allDays, open: "09:00", close: "00:00" },
    pickupSlots: slots("10:00-10:30", "13:00-13:30", "16:00-16:30", "20:00-20:30", "21:00-21:30", "22:00-22:30", "23:00-23:30"),
    slotCapacity: 4,
    isOn: false,
    prepTime: "30 min",
    rating: 4.7,
    reviewCount: 27,
    printPrices: { bw: 0.1, colour: 0.45, binding: 1.8, scan: 0.2 },
  }),
  shop({
    id: "teh-syafiq",
    ownerId: "syafiq",
    name: "Air Balang Teh Ais Syafiq",
    emoji: "bubble-tea",
    kind: "drinks",
    college: "melati",
    block: "4B",
    pickupPoint: "4B-G-02",
    description: "Teh ais, sirap bandung and milo ais from the balang, poured fresh. Bring your own tumbler for RM0.20 off.",
    banner: { tag: "Sejuk", headline: "Teh ais balang RM2.50", sub: "Teh ais, bandung, milo ais", tint: "#FDEBD3" },
    cardLine: "Teh ais balang RM2.50",
    hours: { days: allDays, open: "17:00", close: "00:00" },
    pickupSlots: slots("17:30-18:00", "19:00-19:30", "20:00-20:30", "21:00-21:30", "22:00-22:30", "23:00-23:30"),
    slotCapacity: 6,
    prepTime: "5 min",
    rating: 4.7,
    reviewCount: 88,
  }),
  shop({
    id: "ramen-aina",
    ownerId: "aina",
    name: "Ramen Malam by Aina",
    emoji: "ramen",
    kind: "food",
    college: "melati",
    block: "4A",
    pickupPoint: "4A-03-08",
    description:
      "Korean instant ramen cooked fresh every night — cheese, carbonara, quattro and more. Add cooking service if you want it ready to eat.",
    banner: { tag: "Malam ni je", headline: "Ramen panas, siap 20 min", sub: "Cheese, Carbonara & Quattro", tint: "#FDEBD3" },
    cardLine: "Ramen panas, siap 20 min",
    hours: { days: allDays, open: "20:00", close: "23:59" },
    // 00:00–00:30 is past closing on purpose: buyers see "Outside hours", Aina sees a warning in My Shop.
    pickupSlots: slots("20:30-21:00", "21:00-21:30", "21:30-22:00", "22:00-22:30", "22:30-23:00", "23:00-23:30", "00:00-00:30"),
    slotCapacity: 3,
    prepTime: "20–30 min",
    rating: 4.8,
    reviewCount: 67,
  }),
  shop({
    id: "air-mira",
    ownerId: "mira",
    name: "Air Mineral Mira",
    emoji: "droplet",
    kind: "drinks",
    college: "melati",
    block: "4A",
    pickupPoint: "4A-02-15",
    description: "1.5L mineral water, cheaper than the vending machine. Stock up for the week.",
    banner: { tag: "Stok mingguan", headline: "1.5L dari RM2.30", sub: "Desa, Ombak & Cactus", tint: "#E3F0FD" },
    cardLine: "1.5L dari RM2.30",
    hours: { days: allDays, open: "18:00", close: "03:00" },
    pickupSlots: slots("19:00-19:30", "20:00-20:30", "21:00-21:30", "22:00-22:30", "23:00-23:30", "00:00-00:30", "01:00-01:30"),
    slotCapacity: 6,
    prepTime: "5–10 min",
    rating: 4.9,
    reviewCount: 102,
  }),
  shop({
    id: "nasi-kaklin",
    ownerId: "lin",
    name: "Nasi Goreng Kak Lin",
    emoji: "curry",
    kind: "food",
    college: "melati",
    block: "3A",
    pickupPoint: "3A-01-04",
    description: "Nasi goreng and mee goreng cooked to order every night. Pedas level up to you.",
    banner: { tag: "Lewat malam", headline: "Nasi goreng panas sampai 2 pagi", sub: "Kampung, Pattaya & Mee goreng", tint: "#FDEBD3" },
    cardLine: "Nasi goreng sampai 2 pagi",
    hours: { days: allDays, open: "19:00", close: "02:00" },
    pickupSlots: slots("20:00-20:30", "20:30-21:00", "21:00-21:30", "21:30-22:00", "22:00-22:30", "22:30-23:00", "23:00-23:30", "00:00-00:30", "01:00-01:30"),
    slotCapacity: 4,
    prepTime: "15–20 min",
    rating: 4.6,
    reviewCount: 54,
  }),
  shop({
    id: "dessert-mira",
    ownerId: "mirah",
    name: "Dessert On The Go by Mira",
    emoji: "cake",
    kind: "dessert",
    college: "melati",
    block: "3B",
    pickupPoint: "3B-02-09",
    description: "Cake in bowl, brownies and puding. Birthday cake-in-bowl by pre-order only.",
    banner: { tag: "Pre-order dibuka", headline: "Cake in Bowl untuk birthday", sub: "Brownies, puding & cake in bowl", tint: "#FCE4EC" },
    cardLine: "Cake in bowl & puding",
    hours: { days: allDays, open: "16:00", close: "23:00" },
    pickupSlots: slots("17:00-17:30", "19:00-19:30", "20:00-20:30", "21:00-21:30", "22:00-22:30"),
    slotCapacity: 4,
    prepTime: "10 min",
    rating: 4.8,
    reviewCount: 29,
  }),
  shop({
    id: "kuih-wani",
    ownerId: "wani",
    name: "Kuih Pagi Wani",
    emoji: "kuih",
    kind: "kuih",
    college: "mawar",
    block: "1B",
    pickupPoint: "1B-G-05",
    description: "Kuih-muih for breakfast before your 8 AM class. Karipap, seri muka, kuih lapis.",
    banner: { tag: "Pagi je", headline: "Kuih sebelum kelas 8 pagi", sub: "Karipap, seri muka, kuih lapis", tint: "#E3F5EA" },
    cardLine: "Kuih sebelum kelas 8 pagi",
    hours: { days: [1, 2, 3, 4, 5], open: "06:30", close: "10:00" },
    pickupSlots: slots("07:00-07:30", "07:30-08:00", "08:30-09:00", "09:30-10:00"),
    slotCapacity: 6,
    prepTime: "Ready",
    rating: 4.7,
    reviewCount: 36,
  }),
  shop({
    id: "frozen-ana",
    ownerId: "ana",
    name: "Frozen Food Ana",
    emoji: "dumpling",
    kind: "frozen",
    college: "perindu",
    block: "5B",
    pickupPoint: "5B-03-01",
    description: "Frozen nuggets, dumplings and sausages for your rice cooker dinners.",
    banner: { tag: "Frozen", headline: "Nugget & dumpling stok bilik", sub: "Nuggets, sausages, dumplings", tint: "#E3F0FD" },
    cardLine: "Nugget & dumpling stok bilik",
    hours: { days: allDays, open: "10:00", close: "22:00" },
    pickupSlots: slots("12:00-12:30", "15:00-15:30", "18:00-18:30", "20:00-20:30", "21:00-21:30"),
    slotCapacity: 4,
    holiday: { message: "Balik kampung, back after exam week", backOn: "2026-12-01" },
    prepTime: "5 min",
    rating: 4.5,
    reviewCount: 18,
  }),
];

const egg = { id: "egg", name: "Egg", price: 1 };
const cook = { id: "cook", name: "Cooking service", price: 2 };
const seaweed = { id: "seaweed", name: "Seaweed", price: 2 };
const ramenAddOns = [cook, egg, seaweed];

function mi(p: Omit<MenuItem, "available" | "addOns"> & Partial<MenuItem>): MenuItem {
  return { available: true, addOns: [], ...p };
}

const menuItems: MenuItem[] = [
  // Ramen Malam by Aina
  mi({ id: "cheese-ramen", shopId: "ramen-aina", name: "Cheese Ramen", emoji: "cheese", tint: "#FDEBD3", price: 6, stock: 8, addOns: ramenAddOns }),
  mi({ id: "original-ramen", shopId: "ramen-aina", name: "Original Ramen", emoji: "ramen", tint: "#FCE4EC", price: 6, stock: 10, addOns: ramenAddOns }),
  mi({ id: "carbonara-ramen", shopId: "ramen-aina", name: "Carbonara Ramen", emoji: "spaghetti", tint: "#E3F0FD", price: 6, stock: 6, addOns: ramenAddOns }),
  mi({ id: "quattro-ramen", shopId: "ramen-aina", name: "Quattro Cheese Ramen", emoji: "cheese", tint: "#E3F5EA", price: 6, stock: 5, addOns: ramenAddOns }),
  mi({ id: "rose-ramen", shopId: "ramen-aina", name: "Rose Ramen", emoji: "rose", tint: "#F3F3F6", price: 6.5, stock: 0, available: false, addOns: ramenAddOns }),
  mi({ id: "stew-ramen", shopId: "ramen-aina", name: "Stew Ramen", emoji: "stew", tint: "#F3F3F6", price: 6.5, stock: 0, available: false, addOns: ramenAddOns }),
  // Air Mineral Mira
  mi({ id: "desa-15", shopId: "air-mira", name: "Desa 1.5L", emoji: "droplet", tint: "#ECEBFB", price: 2.3, stock: 24 }),
  mi({ id: "ombak-15", shopId: "air-mira", name: "Ombak 1.5L", emoji: "droplet", tint: "#ECEBFB", price: 2.3, stock: 18 }),
  mi({ id: "cactus-15", shopId: "air-mira", name: "Cactus 1.5L", emoji: "cactus", tint: "#FBF3DC", price: 2.3, stock: 12 }),
  mi({ id: "mini-500", shopId: "air-mira", name: "Mineral 500ml", emoji: "droplet", tint: "#E3F0FD", price: 1, stock: 30 }),
  mi({ id: "ice-pack", shopId: "air-mira", name: "Ais Ketul (1 bag)", emoji: "ice", tint: "#E3F0FD", price: 1.5, stock: 10 }),
  // Air Balang Teh Ais Syafiq
  mi({ id: "teh-ais", shopId: "teh-syafiq", name: "Teh Ais", emoji: "bubble-tea", tint: "#FDEBD3", price: 2.5, stock: 30 }),
  mi({ id: "sirap-bandung", shopId: "teh-syafiq", name: "Sirap Bandung", emoji: "cup-straw", tint: "#FCE4EC", price: 2.5, stock: 20 }),
  mi({ id: "milo-ais", shopId: "teh-syafiq", name: "Milo Ais", emoji: "milk", tint: "#FBF3DC", price: 3, stock: 20, addOns: [{ id: "extra-milo", name: "Extra Milo", price: 0.5 }] }),
  mi({ id: "air-sirap", shopId: "teh-syafiq", name: "Air Sirap", emoji: "cup-straw", tint: "#FCE4EC", price: 1.5, stock: 25 }),
  mi({ id: "kopi-ais", shopId: "teh-syafiq", name: "Kopi Ais", emoji: "hot-drink", tint: "#FDEBD3", price: 2.5, stock: 0, available: false }),
  // Print & Scan by Hana: printing is priced from her price list; these are the extras she sells as normal items.
  mi({ id: "clear-folder", shopId: "print-hana", name: "Clear Folder A4", emoji: "package", tint: "#ECEBF5", price: 1, stock: 20 }),
  mi({ id: "report-cover", shopId: "print-hana", name: "Report Cover Set", emoji: "memo", tint: "#E3F0FD", price: 1.5, stock: 12, description: "Clear front + card back" }),
  // CetakLaju by Farah
  mi({ id: "a4-envelope", shopId: "print-farah", name: "A4 Envelope", emoji: "paperclip", tint: "#E3F5EA", price: 0.5, stock: 30 }),
  // Nasi Goreng Kak Lin
  mi({ id: "nasi-goreng", shopId: "nasi-kaklin", name: "Nasi Goreng", emoji: "curry", tint: "#FDEBD3", price: 3, stock: 15, addOns: [{ id: "add-egg", name: "Add egg", price: 1 }, { id: "sambal", name: "Extra sambal", price: 0.5 }] }),
  mi({ id: "ng-kampung", shopId: "nasi-kaklin", name: "Nasi Goreng Kampung", emoji: "fried-rice", tint: "#E3F5EA", price: 5, stock: 12, addOns: [{ id: "add-egg", name: "Add egg", price: 1 }] }),
  mi({ id: "ng-pattaya", shopId: "nasi-kaklin", name: "Nasi Goreng Pattaya", emoji: "egg", tint: "#FBF3DC", price: 6, stock: 8 }),
  mi({ id: "mee-goreng", shopId: "nasi-kaklin", name: "Mee Goreng", emoji: "noodles", tint: "#FCE4EC", price: 4.5, stock: 10, addOns: [{ id: "add-egg", name: "Add egg", price: 1 }] }),
  // Dessert On The Go by Mira
  mi({ id: "brownies", shopId: "dessert-mira", name: "Brownies Cup", emoji: "chocolate", tint: "#FDEBD3", price: 4, stock: 9 }),
  mi({ id: "puding", shopId: "dessert-mira", name: "Puding Roti", emoji: "shortcake", tint: "#FBF3DC", price: 3.5, stock: 6 }),
  mi({ id: "cake-bowl-mini", shopId: "dessert-mira", name: "Mini Cake in Bowl", emoji: "cupcake", tint: "#FCE4EC", price: 8, stock: 4 }),
  // Kuih Pagi Wani
  mi({ id: "karipap", shopId: "kuih-wani", name: "Karipap (3 pcs)", emoji: "dumpling", tint: "#FDEBD3", price: 2, stock: 20 }),
  mi({ id: "seri-muka", shopId: "kuih-wani", name: "Seri Muka", emoji: "kuih", tint: "#E3F5EA", price: 1.5, stock: 15 }),
  // Frozen Food Ana
  mi({ id: "nugget", shopId: "frozen-ana", name: "Chicken Nugget 500g", emoji: "takeout", tint: "#FBF3DC", price: 9, stock: 6 }),
  mi({ id: "dumpling-pack", shopId: "frozen-ana", name: "Dumpling 10 pcs", emoji: "dumpling", tint: "#E3F0FD", price: 7, stock: 8 }),
];

const STD_TERMS = {
  minDays: 1,
  maxDays: 7,
  pickupTime: "12:00",
  returnTime: "20:00",
  cleaning: "Hand wash or gentle cycle, return unwashed if unsure",
  lateFeePerDay: 5,
  damagePolicy: "Repair or replacement cost taken from the deposit",
};

function ri(
  p: Omit<RentalItem, keyof typeof STD_TERMS | "status" | "blockedDates" | "popularity" | "measurements"> &
    Partial<RentalItem>,
): RentalItem {
  return { ...STD_TERMS, status: "active", blockedDates: [], popularity: 10, measurements: [], ...p };
}

const kurungM = [
  { label: "Bust", value: '36"' },
  { label: "Waist", value: '30"' },
  { label: "Hip", value: '40"' },
  { label: "Length (top)", value: '38"' },
  { label: "Length (skirt)", value: '40"' },
];
const kurungS = [
  { label: "Bust", value: '34"' },
  { label: "Waist", value: '28"' },
  { label: "Hip", value: '38"' },
  { label: "Length (top)", value: '37"' },
  { label: "Length (skirt)", value: '39"' },
];

const items: RentalItem[] = [
  ri({
    id: "satin-hijab-maroon", closetId: "closet-nurul", title: "Satin Hijab Maroon", category: "hijabs",
    occasions: ["class", "presentations", "faculty-events"], size: "One size", colour: "Maroon", condition: "Good",
    description: "Silky satin shawl, drapes nicely and doesn't slip. Pins included.",
    pricePerDay: 5, deposit: 10, pickupSpot: "Kolej Perindu cafe", art: { shape: "hijab", color: "#7A2533", bg: "#EBD9DD" },
    pastRentals: 6, popularity: 22, createdAt: at(-1 * D),
    measurements: [{ label: "Size", value: '70" × 30"' }],
  }),
  ri({
    id: "navy-kebaya-labuh", closetId: "closet-aisyah", title: "Navy Kebaya Labuh", category: "baju-kebaya",
    occasions: ["formal-events", "faculty-events", "convocation"], size: "M", colour: "Navy", condition: "Like new",
    description: "Long kebaya with subtle beading on the collar. Comes with a matching kain.",
    pricePerDay: 18, deposit: 40, pickupSpot: "Kolej Melati lobby", art: { shape: "kebaya", color: "#2B3A67", bg: "#D9DCE3" },
    pastRentals: 4, popularity: 18, createdAt: at(-2 * D), measurements: kurungM,
  }),
  ri({
    id: "ivory-lace-kurung", closetId: "closet-syahirah", title: "Ivory Lace Baju Kurung", category: "baju-kurung",
    occasions: ["convocation", "pre-convo", "formal-events"], size: "S", colour: "Ivory", condition: "Like new",
    description: "French lace kurung, very popular for convocation day.",
    pricePerDay: 22, deposit: 50, pickupSpot: "Kolej Mawar lobby", art: { shape: "kurung", color: "#F1E6CF", bg: "#FAF8F4" },
    pastRentals: 1, popularity: 30, createdAt: at(-3 * D), measurements: kurungS,
    blockedDates: ["2026-12-05", "2026-12-06"],
  }),
  ri({
    id: "gold-songket-selendang", closetId: "closet-syahirah", title: "Gold Songket Selendang", category: "accessories",
    occasions: ["convocation", "formal-events", "pre-convo"], size: "One size", colour: "Gold", condition: "Good",
    description: "Songket selendang with gold thread. Pairs with plain kurung for convo photos.",
    pricePerDay: 10, deposit: 20, pickupSpot: "Kolej Mawar lobby", art: { shape: "ring", color: "#C9A227", bg: "#F6EFD6" },
    pastRentals: 3, popularity: 16, createdAt: at(-4 * D),
  }),
  ri({
    id: "emerald-kebaya-nyonya", closetId: "closet-fatin", title: "Emerald Kebaya Nyonya", category: "baju-kebaya",
    occasions: ["formal-events", "convocation", "pre-convo"], size: "S", colour: "Emerald", condition: "Good",
    description: "Embroidered nyonya kebaya with batik sarong. Fitted cut.",
    pricePerDay: 20, deposit: 50, pickupSpot: "Kolej Melati lobby", art: { shape: "kebaya", color: "#1F7A5A", bg: "#DDEFE7" },
    pastRentals: 4, popularity: 20, createdAt: at(-6 * D), measurements: kurungS,
  }),
  ri({
    id: "black-formal-blazer", closetId: "closet-fatin", title: "Black Formal Blazer", category: "blazers",
    occasions: ["presentations", "formal-events", "faculty-events"], size: "M", colour: "Black", condition: "Like new",
    description: "Single-breasted blazer, slightly long cut so it works with hijab. Perfect for FYP presentations.",
    pricePerDay: 12, deposit: 40, pickupSpot: "Kolej Melati lobby", art: { shape: "blazer", color: "#2A2A35", bg: "#E4E4EA" },
    pastRentals: 9, popularity: 28, createdAt: at(-7 * D),
    measurements: [{ label: "Shoulder", value: '15.5"' }, { label: "Bust", value: '37"' }, { label: "Length", value: '29"' }],
  }),
  ri({
    id: "white-blouse", closetId: "closet-fatin", title: "White Office Blouse", category: "tops",
    occasions: ["class", "presentations"], size: "L", colour: "White", condition: "Good",
    description: "Loose long-sleeve blouse, opaque fabric. Easy match with any slack.",
    pricePerDay: 6, deposit: 15, pickupSpot: "Kolej Melati lobby", art: { shape: "top", color: "#FFFFFF", bg: "#EEF0F4" },
    pastRentals: 5, popularity: 12, createdAt: at(-8 * D),
    measurements: [{ label: "Bust", value: '40"' }, { label: "Length", value: '30"' }],
  }),
  ri({
    id: "sage-green-kurung", closetId: "closet-aisyah", title: "Sage Green Baju Kurung", category: "baju-kurung",
    occasions: ["presentations", "faculty-events", "convocation"], size: "M", colour: "Sage green", condition: "Like new",
    description: "Cotton silk kurung pahang in sage green. Comfortable for a long day.",
    pricePerDay: 15, deposit: 30, pickupSpot: "Kolej Melati lobby", art: { shape: "kurung", color: "#8FAF8A", bg: "#EAF0E8" },
    pastRentals: 3, popularity: 24, createdAt: at(-10 * D), measurements: kurungM,
  }),
  ri({
    id: "dusty-pink-kurung", closetId: "closet-aisyah", title: "Dusty Pink Baju Kurung Moden", category: "baju-kurung",
    occasions: ["faculty-events", "convocation", "pre-convo"], size: "M", colour: "Dusty pink", condition: "Good",
    description: "Modern kurung with pleated skirt and pearl buttons.",
    pricePerDay: 15, deposit: 30, pickupSpot: "Kolej Melati lobby", art: { shape: "kurung", color: "#E3A6B4", bg: "#F9E9EE" },
    pastRentals: 1, popularity: 19, createdAt: at(-12 * D), measurements: kurungM,
  }),
  ri({
    id: "chiffon-shawl-blue", closetId: "closet-aisyah", title: "Chiffon Shawl Dusty Blue", category: "hijabs",
    occasions: ["class", "presentations", "casual"], size: "One size", colour: "Dusty blue", condition: "Good",
    description: "Lightweight chiffon shawl, not see-through.",
    pricePerDay: 4, deposit: 10, pickupSpot: "Kolej Melati lobby", art: { shape: "hijab", color: "#8DA9C4", bg: "#E5ECF3" },
    pastRentals: 2, popularity: 8, createdAt: at(-14 * D),
  }),
  ri({
    id: "lilac-maxi-dress", closetId: "closet-dayana", title: "Lilac Maxi Dress", category: "dresses",
    occasions: ["casual", "formal-events", "pre-convo"], size: "M", colour: "Lilac", condition: "Like new",
    description: "Flowy maxi dress, long sleeves with elastic cuffs. Very photogenic.",
    pricePerDay: 16, deposit: 35, pickupSpot: "Kolej Mawar lobby", art: { shape: "dress", color: "#B9A3E3", bg: "#EFEAFB" },
    pastRentals: 3, popularity: 21, createdAt: at(-15 * D),
    measurements: [{ label: "Bust", value: '36"' }, { label: "Waist", value: '30"' }, { label: "Length", value: '56"' }],
  }),
  ri({
    id: "champagne-satin-dress", closetId: "closet-dayana", title: "Champagne Satin Dress", category: "dresses",
    occasions: ["formal-events", "faculty-events"], size: "L", colour: "Champagne", condition: "Good",
    description: "Satin A-line dress for dinners and faculty nights.",
    pricePerDay: 18, deposit: 40, pickupSpot: "Kolej Mawar lobby", art: { shape: "dress", color: "#E7D3B0", bg: "#F8F2E7" },
    pastRentals: 2, popularity: 14, createdAt: at(-17 * D),
    measurements: [{ label: "Bust", value: '38"' }, { label: "Waist", value: '32"' }, { label: "Length", value: '55"' }],
  }),
  ri({
    id: "nude-block-heels", closetId: "closet-dayana", title: "Nude Block Heels", category: "shoes",
    occasions: ["convocation", "presentations"], size: "38", colour: "Nude pink", condition: "Good",
    description: "2-inch block heel, easy to walk in for convocation.",
    pricePerDay: 8, deposit: 20, pickupSpot: "Kolej Mawar lobby", art: { shape: "heels", color: "#F4A6C0", bg: "#FCEBF1" },
    pastRentals: 7, popularity: 17, createdAt: at(-18 * D),
  }),
  ri({
    id: "black-pointed-heels", closetId: "closet-nurul", title: "Black Pointed Heels", category: "shoes",
    occasions: ["formal-events"], size: "38", colour: "Black", condition: "Fair",
    description: "Classic black pumps, small scuff on the left heel (see photos).",
    pricePerDay: 8, deposit: 20, pickupSpot: "Kolej Perindu cafe", art: { shape: "heels", color: "#2A2A35", bg: "#E4E4EA" },
    pastRentals: 4, popularity: 9, createdAt: at(-20 * D),
  }),
  ri({
    id: "pearl-clutch", closetId: "closet-nurul", title: "Pearl Clutch Bag", category: "bags",
    occasions: ["formal-events"], size: "One size", colour: "Ivory", condition: "Like new",
    description: "Small pearl-beaded clutch with chain strap.",
    pricePerDay: 7, deposit: 25, pickupSpot: "Kolej Perindu cafe", art: { shape: "bag", color: "#EFE6D6", bg: "#F8F4EC" },
    pastRentals: 2, popularity: 11, createdAt: at(-22 * D),
  }),
  ri({
    id: "tan-tote-bag", closetId: "closet-dayana", title: "Tan Leather Tote", category: "bags",
    occasions: ["casual", "class"], size: "One size", colour: "Tan", condition: "Good",
    description: "Fits a 14-inch laptop. Faux leather.",
    pricePerDay: 6, deposit: 20, pickupSpot: "Kolej Mawar lobby", art: { shape: "bag", color: "#C08A5B", bg: "#F3E8DE" },
    pastRentals: 3, popularity: 10, createdAt: at(-25 * D),
  }),
  ri({
    id: "pearl-brooch-set", closetId: "closet-syahirah", title: "Pearl Brooch Set", category: "accessories",
    occasions: ["convocation", "formal-events"], size: "One size", colour: "Pearl", condition: "Good",
    description: "Set of 3 brooches for kurung and kebaya.",
    pricePerDay: 4, deposit: 10, pickupSpot: "Kolej Mawar lobby", art: { shape: "brooch", color: "#E8E1D4", bg: "#F6F3EE" },
    pastRentals: 5, popularity: 13, createdAt: at(-27 * D),
  }),
  ri({
    id: "silver-hijab-pins", closetId: "closet-nurul", title: "Silver Hijab Pin Set", category: "accessories",
    occasions: ["casual"], size: "One size", colour: "Silver", condition: "Good",
    description: "6 magnetic hijab pins, no holes in your shawl.",
    pricePerDay: 3, deposit: 10, pickupSpot: "Kolej Perindu cafe", art: { shape: "brooch", color: "#C8CCD6", bg: "#EEF0F4" },
    pastRentals: 2, popularity: 6, createdAt: at(-30 * D),
  }),
];

function bk(p: Omit<Booking, "days" | "createdAt"> & { days: number; createdAt?: string }): Booking {
  return { createdAt: at(-1 * D), ...p };
}

const bookings: Booking[] = [
  bk({ id: "RT2014", itemId: "sage-green-kurung", renterId: "balqis", closetId: "closet-aisyah", start: "2026-11-28", end: "2026-11-30", days: 3, rentalTotal: 45, deposit: 30, status: "pending", rentalPaid: false, depositStatus: "not_collected", createdAt: at(-3 * H) }),
  bk({ id: "RT2007", itemId: "sage-green-kurung", renterId: "iman", closetId: "closet-aisyah", start: "2026-11-27", end: "2026-11-29", days: 3, rentalTotal: 45, deposit: 30, status: "confirmed", rentalPaid: true, depositStatus: "not_collected", createdAt: at(-2 * D) }),
  bk({ id: "RT1990", itemId: "sage-green-kurung", renterId: "iman", closetId: "closet-aisyah", start: "2026-11-08", end: "2026-11-10", days: 3, rentalTotal: 45, deposit: 30, status: "completed", rentalPaid: true, depositStatus: "refunded", createdAt: at(-20 * D) }),
  bk({ id: "RT1981", itemId: "dusty-pink-kurung", renterId: "nabila", closetId: "closet-aisyah", start: "2026-10-20", end: "2026-10-21", days: 2, rentalTotal: 30, deposit: 30, status: "completed", rentalPaid: true, depositStatus: "refunded", createdAt: at(-40 * D) }),
  bk({ id: "RT1975", itemId: "navy-kebaya-labuh", renterId: "shaza", closetId: "closet-aisyah", start: "2026-10-16", end: "2026-10-17", days: 2, rentalTotal: 36, deposit: 40, status: "completed", rentalPaid: true, depositStatus: "refunded", createdAt: at(-42 * D) }),
  bk({ id: "RT1988", itemId: "satin-hijab-maroon", renterId: "shaza", closetId: "closet-nurul", start: "2026-11-03", end: "2026-11-03", days: 1, rentalTotal: 5, deposit: 10, status: "completed", rentalPaid: true, depositStatus: "refunded", createdAt: at(-24 * D) }),
  bk({ id: "RT1999", itemId: "black-formal-blazer", renterId: "shaza", closetId: "closet-fatin", start: "2026-11-18", end: "2026-11-19", days: 2, rentalTotal: 24, deposit: 40, status: "cancelled", rentalPaid: false, depositStatus: "not_collected", note: "Presentation moved online", createdAt: at(-10 * D) }),
  bk({ id: "RT2010", itemId: "emerald-kebaya-nyonya", renterId: "iman", closetId: "closet-fatin", start: "2026-11-24", end: "2026-11-26", days: 3, rentalTotal: 60, deposit: 50, status: "active", rentalPaid: true, depositStatus: "held", createdAt: at(-4 * D) }),
  // Open dispute (admin → Disputes): Dayana kept RM20 for the zip; Nabila says it was already stiff.
  bk({
    id: "RT2003", itemId: "lilac-maxi-dress", renterId: "nabila", closetId: "closet-dayana", start: "2026-11-20", end: "2026-11-22", days: 3, rentalTotal: 48, deposit: 35,
    status: "disputed", rentalPaid: true, depositStatus: "partial_refund", createdAt: at(-8 * D),
    returnCheck: { condition: "Minor damage", lateDays: 0, deduction: 20, note: "Zip at the back is broken", at: at(-2 * D) },
    dispute: {
      reason: "The zip was already stiff when I picked it up. I told Dayana in the chat on the first day.",
      openedAt: at(-1 * D - 3 * H),
      refundBefore: 15,
      lenderReply: "It closed fine when I checked it before pickup. Repair costs RM20.",
    },
  }),
  // Shaza's rental with a deduction she can still dispute (return check yesterday: 1 late day + cleaning).
  bk({
    id: "RT2012", itemId: "dusty-pink-kurung", renterId: "shaza", closetId: "closet-aisyah", start: "2026-11-20", end: "2026-11-21", days: 2, rentalTotal: 30, deposit: 30,
    status: "completed", rentalPaid: true, depositStatus: "partial_refund", createdAt: at(-9 * D),
    returnCheck: { condition: "Needs washing", lateDays: 1, deduction: 15, note: "Came back a day late and needed washing.", at: at(-1 * D) },
  }),
  // A week of completed rentals for Closet → Sales (Aisyah). Return checks are when each one was completed.
  bk({
    id: "RT1992", itemId: "navy-kebaya-labuh", renterId: "iman", closetId: "closet-aisyah", start: "2026-11-18", end: "2026-11-19", days: 2, rentalTotal: 36, deposit: 40,
    status: "completed", rentalPaid: true, depositStatus: "refunded", createdAt: at(-10 * D),
    returnCheck: { condition: "Good as before", lateDays: 0, deduction: 0, at: "2026-11-19T21:30:00" },
  }),
  bk({
    id: "RT1994", itemId: "sage-green-kurung", renterId: "nabila", closetId: "closet-aisyah", start: "2026-11-19", end: "2026-11-21", days: 3, rentalTotal: 45, deposit: 30,
    status: "completed", rentalPaid: true, depositStatus: "refunded", createdAt: at(-9 * D),
    returnCheck: { condition: "Good as before", lateDays: 0, deduction: 0, at: "2026-11-21T20:15:00" },
  }),
  bk({
    id: "RT1995", itemId: "chiffon-shawl-blue", renterId: "nabila", closetId: "closet-aisyah", start: "2026-11-19", end: "2026-11-21", days: 3, rentalTotal: 12, deposit: 10,
    status: "completed", rentalPaid: true, depositStatus: "refunded", createdAt: at(-9 * D),
    returnCheck: { condition: "Good as before", lateDays: 0, deduction: 0, at: "2026-11-21T20:20:00" },
  }),
  bk({
    id: "RT2000", itemId: "navy-kebaya-labuh", renterId: "hidayah", closetId: "closet-aisyah", start: "2026-11-21", end: "2026-11-23", days: 3, rentalTotal: 54, deposit: 40,
    status: "completed", rentalPaid: true, depositStatus: "refunded", createdAt: at(-5 * D),
    returnCheck: { condition: "Good as before", lateDays: 0, deduction: 0, at: "2026-11-23T19:40:00" },
  }),
  bk({
    id: "RT2002", itemId: "chiffon-shawl-blue", renterId: "hidayah", closetId: "closet-aisyah", start: "2026-11-22", end: "2026-11-22", days: 1, rentalTotal: 4, deposit: 10,
    status: "completed", rentalPaid: true, depositStatus: "refunded", createdAt: at(-4 * D),
    returnCheck: { condition: "Good as before", lateDays: 0, deduction: 0, at: "2026-11-22T22:10:00" },
  }),
  bk({
    id: "RT2005", itemId: "sage-green-kurung", renterId: "iman", closetId: "closet-aisyah", start: "2026-11-22", end: "2026-11-24", days: 3, rentalTotal: 45, deposit: 30,
    status: "completed", rentalPaid: true, depositStatus: "partial_refund", createdAt: at(-4 * D),
    returnCheck: { condition: "Good as before", lateDays: 1, deduction: 5, note: "Returned a day late.", at: "2026-11-25T13:10:00" },
  }),
];

/**
 * A week of completed orders for the Sales report (Kak Lin, plus a few for Aina). Times are when the order was
 * completed; orders after midnight belong to the night before but count on the calendar day they finished.
 * None are tonight, so they don't fill tonight's pickup slots.
 */
type SaleLine = [itemId: string, name: string, unitPrice: number, qty: number, addOn?: string];
const SALES: [id: string, shopId: string, buyerId: string, completed: string, lines: SaleLine[]][] = [
  ["SM8801", "nasi-kaklin", "iman", "2026-11-19T21:10", [["ng-kampung", "Nasi Goreng Kampung", 5, 1]]],
  ["SM8802", "nasi-kaklin", "danish", "2026-11-19T22:40", [["nasi-goreng", "Nasi Goreng", 4, 2, "Add egg"]]],
  ["SM8803", "nasi-kaklin", "hidayah", "2026-11-20T20:50", [["mee-goreng", "Mee Goreng", 4.5, 1]]],
  ["SM8804", "nasi-kaklin", "balqis", "2026-11-20T21:35", [["ng-pattaya", "Nasi Goreng Pattaya", 6, 1]]],
  ["SM8805", "nasi-kaklin", "qistina", "2026-11-20T23:15", [["nasi-goreng", "Nasi Goreng", 3, 1]]],
  ["SM8806", "nasi-kaklin", "iman", "2026-11-21T21:20", [["nasi-goreng", "Nasi Goreng", 4, 1, "Add egg"], ["mee-goreng", "Mee Goreng", 4.5, 1]]],
  ["SM8807", "nasi-kaklin", "nabila", "2026-11-21T22:05", [["ng-kampung", "Nasi Goreng Kampung", 5, 2]]],
  ["SM8808", "nasi-kaklin", "danish", "2026-11-22T20:40", [["ng-pattaya", "Nasi Goreng Pattaya", 6, 1]]],
  ["SM8809", "nasi-kaklin", "hidayah", "2026-11-22T21:50", [["nasi-goreng", "Nasi Goreng", 4, 1, "Add egg"]]],
  ["SM8810", "nasi-kaklin", "mira", "2026-11-22T22:30", [["ng-kampung", "Nasi Goreng Kampung", 5, 1]]],
  ["SM8811", "nasi-kaklin", "balqis", "2026-11-23T21:15", [["mee-goreng", "Mee Goreng", 4.5, 2]]],
  ["SM8812", "nasi-kaklin", "iman", "2026-11-23T23:40", [["nasi-goreng", "Nasi Goreng", 3, 2]]],
  ["SM8813", "nasi-kaklin", "nabila", "2026-11-24T21:00", [["ng-kampung", "Nasi Goreng Kampung", 5, 1], ["nasi-goreng", "Nasi Goreng", 3, 1]]],
  ["SM8814", "nasi-kaklin", "danish", "2026-11-25T00:30", [["ng-pattaya", "Nasi Goreng Pattaya", 6, 1]]],
  ["SM8815", "nasi-kaklin", "qistina", "2026-11-25T01:05", [["nasi-goreng", "Nasi Goreng", 4, 1, "Add egg"]]],
  ["SM8816", "ramen-aina", "iman", "2026-11-22T21:30", [["cheese-ramen", "Cheese Ramen", 7, 1, "Egg"]]],
  ["SM8817", "ramen-aina", "hidayah", "2026-11-23T22:10", [["carbonara-ramen", "Carbonara Ramen", 6, 2]]],
  ["SM8818", "ramen-aina", "danish", "2026-11-24T21:45", [["original-ramen", "Original Ramen", 6, 1]]],
];

/** Completed print jobs for Hana's Sales tab: [id, buyer, completed at, file, pages, colour, sides, copies, binding]. */
const PRINT_SALES: [string, string, string, string, number, "bw" | "colour", "single" | "double", number, boolean][] = [
  ["SM8901", "hidayah", "2026-11-21T22:20", "FYP_Proposal.pdf", 34, "bw", "double", 1, true],
  ["SM8902", "iman", "2026-11-22T21:40", "Tutorial_5.pdf", 8, "bw", "single", 2, false],
  ["SM8903", "nabila", "2026-11-23T20:30", "Poster_Kelab.pdf", 2, "colour", "single", 3, false],
  ["SM8904", "qistina", "2026-11-24T22:50", "Lab2_Report.docx", 15, "bw", "double", 1, true],
];

function pastPrintJobs(): FoodOrder[] {
  const hana = shops.find((x) => x.id === "print-hana")!.printPrices!;
  return PRINT_SALES.map(([id, buyerId, completed, fileName, pages, colour, sides, copies, binding], i) => {
    const done = `${completed}:00`;
    const placed = addMinutes(done, -50);
    const start = `${placed.slice(11, 14)}${Number(placed.slice(14, 16)) < 30 ? "00" : "30"}`;
    const job = { fileName, pages, colour, sides, copies, binding, perPage: colour === "colour" ? hana.colour : hana.bw, bindingPrice: hana.binding };
    const lines = printLines(job);
    const subtotal = Math.round(lines.reduce((t, l) => t + l.unitPrice * l.qty, 0) * 100) / 100;
    return {
      id,
      buyerId,
      shopId: "print-hana",
      lines,
      method: "pickup",
      preferredTime: start,
      slotEnd: addMinutes(`2026-01-01T${start}:00`, 30).slice(11, 16),
      subtotal,
      fee: 0,
      total: subtotal,
      status: "completed",
      pickupCode: String(3100 + i * 211),
      payment: { method: i % 2 ? "cash" : "duitnow", status: "paid" },
      history: [
        { status: "requested", at: placed },
        { status: "accepted", at: addMinutes(placed, 4) },
        { status: "preparing", at: addMinutes(placed, 10) },
        { status: "ready", at: addMinutes(done, -10) },
        { status: "completed", at: done },
      ],
      createdAt: placed,
      print: job,
    } satisfies FoodOrder;
  });
}

function pastSales(): FoodOrder[] {
  return SALES.map(([id, shopId, buyerId, completed, lines], i) => {
    const done = `${completed}:00`;
    const placed = addMinutes(done, -35);
    const start = `${placed.slice(11, 14)}${Number(placed.slice(14, 16)) < 30 ? "00" : "30"}`;
    const subtotal = lines.reduce((t, l) => t + l[2] * l[3], 0);
    return {
      id,
      buyerId,
      shopId,
      lines: lines.map(([itemId, name, unitPrice, qty, addOn]) => ({ itemId, qty, addOnIds: addOn ? [addOn === "Egg" ? "egg" : "add-egg"] : [], name, unitPrice, addOnNames: addOn ? [addOn] : [] })),
      method: "pickup",
      preferredTime: start,
      slotEnd: addMinutes(`2026-01-01T${start}:00`, 30).slice(11, 16),
      subtotal,
      fee: 0,
      total: subtotal,
      status: "completed",
      pickupCode: String(2000 + i * 337).slice(0, 4),
      payment: { method: i % 2 ? "cash" : "duitnow", status: "paid" },
      history: [
        { status: "requested", at: placed },
        { status: "accepted", at: addMinutes(placed, 3) },
        { status: "ready", at: addMinutes(done, -5) },
        { status: "completed", at: done },
      ],
      createdAt: placed,
    };
  });
}

export function createSeed(): DemoState {
  return {
    version: STATE_VERSION,
    clock: { anchor: DEMO_ANCHOR, startedAt: Date.now(), mode: "demo" },
    session: null,
    location: {},
    users: structuredClone(users),
    shops: structuredClone(shops),
    menuItems: structuredClone(menuItems),
    orders: [
      {
        id: "SM3595",
        buyerId: "shaza",
        shopId: "ramen-aina",
        lines: [{ itemId: "cheese-ramen", qty: 2, addOnIds: ["egg"], name: "Cheese Ramen", unitPrice: 7, addOnNames: ["Egg"] }],
        note: "Less spicy please",
        method: "cod",
        codBlock: "4B",
        preferredTime: "21:30",
        slotEnd: "22:00",
        subtotal: 14,
        fee: 0.5,
        total: 14.5,
        status: "requested",
        pickupCode: "5192",
        payment: { method: "cash", status: "unpaid" },
        history: [{ status: "requested", at: at(-8) }],
        createdAt: at(-8),
      },
      {
        id: "SM3593",
        buyerId: "iman",
        shopId: "ramen-aina",
        lines: [{ itemId: "carbonara-ramen", qty: 1, addOnIds: ["cook"], name: "Carbonara Ramen", unitPrice: 8, addOnNames: ["Cooking service"] }],
        method: "pickup",
        preferredTime: "21:30",
        slotEnd: "22:00",
        subtotal: 8,
        fee: 0,
        total: 8,
        status: "accepted",
        pickupCode: "6630",
        payment: { method: "duitnow", status: "unpaid" },
        history: [
          { status: "requested", at: at(-30) },
          { status: "accepted", at: at(-26) },
        ],
        createdAt: at(-30),
      },
      {
        id: "SM3594",
        buyerId: "nabila",
        shopId: "ramen-aina",
        lines: [{ itemId: "cheese-ramen", qty: 1, addOnIds: [], name: "Cheese Ramen", unitPrice: 6, addOnNames: [] }],
        method: "cod",
        codBlock: "3B",
        preferredTime: "21:30",
        slotEnd: "22:00",
        subtotal: 6,
        fee: 0.5,
        total: 6.5,
        status: "accepted",
        pickupCode: "1407",
        payment: { method: "cash", status: "unpaid" },
        history: [
          { status: "requested", at: at(-20) },
          { status: "accepted", at: at(-17) },
        ],
        createdAt: at(-20),
      },
      {
        id: "SM1323",
        buyerId: "shaza",
        shopId: "air-mira",
        lines: [{ itemId: "desa-15", qty: 2, addOnIds: [], name: "Desa 1.5L", unitPrice: 2.3, addOnNames: [] }],
        method: "pickup",
        preferredTime: "21:00",
        slotEnd: "21:30",
        subtotal: 4.6,
        fee: 0,
        total: 4.6,
        status: "accepted",
        pickupCode: "3744",
        payment: { method: "duitnow", status: "unpaid" },
        history: [
          { status: "requested", at: at(-42) },
          { status: "accepted", at: at(-38) },
        ],
        createdAt: at(-42),
      },
      {
        id: "SM9285",
        buyerId: "shaza",
        shopId: "nasi-kaklin",
        lines: [{ itemId: "nasi-goreng", qty: 1, addOnIds: ["add-egg"], name: "Nasi Goreng", unitPrice: 4, addOnNames: ["Add egg"] }],
        method: "pickup",
        preferredTime: "22:00",
        slotEnd: "22:30",
        subtotal: 4,
        fee: 0,
        total: 4,
        status: "completed",
        pickupCode: "8120",
        payment: { method: "cash", status: "paid" },
        history: [
          { status: "requested", at: at(-D - 50) },
          { status: "accepted", at: at(-D - 46) },
          { status: "ready", at: at(-D + 70) },
          { status: "completed", at: at(-D + 78) },
        ],
        createdAt: at(-D - 50),
      },
      {
        id: "SM9240",
        buyerId: "shaza",
        shopId: "teh-syafiq",
        lines: [{ itemId: "teh-ais", qty: 2, addOnIds: [], name: "Teh Ais", unitPrice: 2.5, addOnNames: [] }],
        method: "pickup",
        preferredTime: "22:00",
        slotEnd: "22:30",
        subtotal: 5,
        fee: 0,
        total: 5,
        status: "completed",
        pickupCode: "2681",
        payment: { method: "cash", status: "paid" },
        history: [
          { status: "requested", at: at(-2 * D + 60) },
          { status: "accepted", at: at(-2 * D + 63) },
          { status: "ready", at: at(-2 * D + 75) },
          { status: "completed", at: at(-2 * D + 80) },
        ],
        createdAt: at(-2 * D + 60),
      },
      {
        id: "SM9102",
        buyerId: "iman",
        shopId: "nasi-kaklin",
        lines: [{ itemId: "mee-goreng", qty: 2, addOnIds: [], name: "Mee Goreng", unitPrice: 4.5, addOnNames: [] }],
        method: "pickup",
        preferredTime: "23:00",
        slotEnd: "23:30",
        subtotal: 9,
        fee: 0,
        total: 9,
        status: "completed",
        pickupCode: "4471",
        payment: { method: "duitnow", status: "paid" },
        history: [{ status: "completed", at: at(-2 * D) }],
        createdAt: at(-2 * D - 40),
      },
      ...pastSales(),
      ...pastPrintJobs(),
      // Iman's print request at Hana's, accepted and waiting to be printed (screen 3 of the printing prototype).
      {
        id: "SM1014",
        buyerId: "iman",
        shopId: "print-hana",
        lines: printLines({ fileName: "Lab3_Report.pdf", pages: 12, colour: "bw", sides: "double", copies: 1, binding: false, perPage: 0.1, bindingPrice: 2 }),
        method: "pickup",
        preferredTime: "21:30",
        slotEnd: "22:00",
        subtotal: 1.2,
        fee: 0,
        total: 1.2,
        status: "accepted",
        pickupCode: "7310",
        payment: { method: "duitnow", status: "unpaid" },
        history: [
          { status: "requested", at: at(-21) },
          { status: "accepted", at: at(-18) },
        ],
        createdAt: at(-21),
        print: { fileName: "Lab3_Report.pdf", pages: 12, colour: "bw", sides: "double", copies: 1, binding: false, perPage: 0.1, bindingPrice: 2 },
      },
    ],
    carts: {},
    batches: [
      {
        id: "batch-cake",
        shopId: "dessert-mira",
        title: "Cake in Bowl untuk birthday",
        emoji: "cake",
        priceFrom: 24,
        deliveryAt: "2026-11-28T18:00:00",
        cutoffAt: "2026-11-26T23:59:00",
        slots: 12,
        slotsTaken: 7,
        reservedBy: [],
      },
    ],
    promos: [
      {
        id: "promo-ramen",
        shopId: "ramen-aina",
        tag: "Malam ni je",
        title: "Cheese Ramen + telur, siap 20 min",
        sub: "Cooking service available · COD to your block",
        meta: "Ramen Malam by Aina · Blok 4A · Open until 11:59 PM",
        cta: "Order now",
        priceLabel: "from",
        price: "RM6",
        gradient: "linear-gradient(120deg,#F97316 0%,#FB923C 55%,#FDBA74 100%)",
        href: "/food/shops/ramen-aina",
      },
      {
        id: "promo-teh",
        shopId: "teh-syafiq",
        tag: "Buka lewat",
        title: "Teh ais balang sampai tengah malam",
        sub: "Bring your own tumbler, RM0.20 off",
        meta: "Air Balang Teh Ais Syafiq · Blok 4B · Your block",
        cta: "Order now",
        priceLabel: "only",
        price: "RM2.50",
        gradient: "linear-gradient(120deg,#6C5CE7 0%,#7E6FF0 55%,#A196F7 100%)",
        href: "/food/shops/teh-syafiq",
      },
      {
        id: "promo-print",
        shopId: "print-hana",
        tag: "Assignment week",
        title: "Print & bind before 1 AM",
        sub: "Upload your PDF, collect in 30 min",
        meta: "Print & Scan by Hana · Blok 4B · Your block",
        cta: "Order now",
        priceLabel: "from",
        price: "RM0.10",
        gradient: "linear-gradient(120deg,#0EA5A4 0%,#14B8A6 55%,#5EEAD4 100%)",
        href: "/food/shops/print-hana",
      },
      {
        id: "promo-cake",
        shopId: "dessert-mira",
        tag: "Pre-order dibuka",
        title: "Cake in Bowl untuk birthday",
        sub: "Slot terhad · reserve awal",
        meta: "Dessert On The Go by Mira · Blok 3B · Pre-order open",
        cta: "Reserve a slot",
        priceLabel: "from",
        price: "RM24",
        gradient: "linear-gradient(120deg,#DB2777 0%,#EC4899 50%,#F9A8D4 100%)",
        href: "/food?preorder=batch-cake",
      },
    ],
    closets: [
      { id: "closet-aisyah", ownerId: "aisyah", name: "Aisyah's Modest Closet", college: "melati", pickupSpot: "Kolej Melati lobby", bio: "Kurung and kebaya in size M for presentations, faculty nights and convo.", rating: 4.5, reviewCount: 2, createdAt: at(-60 * D) },
      { id: "closet-syahirah", ownerId: "syahirah", name: "Syahirah's Convo Closet", college: "mawar", pickupSpot: "Kolej Mawar lobby", bio: "Lace kurung and songket for convocation and photoshoots. Size S.", rating: 4.9, reviewCount: 11, createdAt: at(-80 * D) },
      { id: "closet-nurul", ownerId: "nurul", name: "Nurul's Hijab Corner", college: "perindu", pickupSpot: "Kolej Perindu cafe", bio: "Shawls, pins, heels and bags. Size 38 shoes.", rating: 4.7, reviewCount: 8, createdAt: at(-70 * D) },
      { id: "closet-fatin", ownerId: "fatin", name: "Fatin Formal Edit", college: "melati", pickupSpot: "Kolej Melati lobby", bio: "Blazers and blouses for presentations, plus one very pretty kebaya.", rating: 4.8, reviewCount: 14, createdAt: at(-75 * D) },
      { id: "closet-dayana", ownerId: "dayana", name: "Dayana Pre-loved Closet", college: "mawar", pickupSpot: "Kolej Mawar lobby", bio: "Dresses and accessories for dinners and outings.", rating: 4.4, reviewCount: 6, createdAt: at(-50 * D) },
    ],
    items: structuredClone(items),
    bookings: structuredClone(bookings),
    fittings: [
      { id: "FT301", itemId: "sage-green-kurung", renterId: "nabila", at: "2026-11-26T14:00:00", place: "Library entrance", status: "pending", createdAt: at(-5 * H) },
      // Shaza's example in My Rentals → Fittings: Syahirah already accepted it.
      { id: "FT302", itemId: "ivory-lace-kurung", renterId: "shaza", at: "2026-11-28T16:00:00", place: "Kolej Mawar lobby", note: "Checking the fit for my convo on 5 Dec.", status: "accepted", createdAt: at(-1 * D) },
    ],
    applications: [
      {
        id: "TK-1028",
        userId: "qistina",
        role: "food_seller",
        shopName: "Nasi Lemak Kak Qis",
        category: "Food",
        whatTheySell: "Nasi lemak bungkus with sambal sotong and telur rebus, every night after Isyak.",
        pickupBlock: "Blok 3B",
        sampleItems: "Nasi Lemak Biasa RM3, Nasi Lemak Sotong RM5, Nasi Lemak Ayam RM6",
        hours: "Sun Mon Tue Wed Thu · 21:00–23:30",
        payment: "Cash, QR",
        foodHandlerDeclaration: true,
        status: "submitted",
        createdAt: at(-4 * H),
      },
      {
        id: "TK-1030",
        userId: "hidayah",
        role: "lender",
        shopName: "Hidayah's Graduation Closet",
        category: "Baju Kurung, Accessories",
        whatTheySell: "Convocation kurung (size L) and a few selendang. 5 items to start.",
        pickupBlock: "Kolej Perindu lobby",
        sampleItems: "Maroon kurung RM18/day, Cream selendang RM6/day",
        hours: "Pickups after 5 PM on weekdays",
        payment: "Cash, QR",
        foodHandlerDeclaration: false,
        status: "submitted",
        createdAt: at(-26 * H),
      },
    ],
    notifications: [
      { id: "n1", userId: "shaza", text: "Air Mineral Mira accepted your order #SM1323. Pickup code 3744.", href: "/orders", emoji: "check", read: false, createdAt: at(-38) },
      { id: "n2", userId: "shaza", text: "Ramen Malam by Aina is open tonight until 11:59 PM.", href: "/food/shops/ramen-aina", emoji: "ramen", read: false, createdAt: at(-45) },
      { id: "n3", userId: "shaza", text: "Your rental of Satin Hijab Maroon is complete. Deposit refunded.", href: "/orders?tab=rentals", emoji: "sparkles", read: true, createdAt: at(-21 * D) },
      { id: "n4", userId: "aisyah", text: "Balqis requested Sage Green Baju Kurung for Sat 28 – Mon 30 Nov.", href: "/closet/bookings", emoji: "dress", read: false, createdAt: at(-3 * H) },
      { id: "n6", userId: "shaza", text: "Ramen Malam by Aina suggested a new time for #SM3595: 10:00–10:30 PM. Open the chat to accept.", href: "/orders?chat=SM3595", emoji: "calendar", read: false, createdAt: at(-4) },
      { id: "n7", userId: "shaza", text: "Aisyah's Modest Closet · #RT1975: “Hi Shaza! I just listed a new kurung in size M, in case you need one for convo.”", href: "/orders?tab=rentals&chat=RT1975", emoji: "memo", read: false, createdAt: at(-2 * H) },
      { id: "n8", userId: "shaza", text: "Syahirah accepted your fitting for Ivory Lace Baju Kurung: Sat 28 Nov, 4:00 PM at Kolej Mawar lobby.", href: "/orders?tab=rentals&show=fittings", emoji: "check", read: true, createdAt: at(-20 * H) },
      { id: "n9", userId: "aisyah", text: "Nabila asked to try on Sage Green Baju Kurung: Thu 26 Nov, 2:00 PM at Library entrance.", href: "/closet/fittings", emoji: "dress", read: false, createdAt: at(-5 * H) },
      { id: "n10", userId: "shaza", text: "Rental of Dusty Pink Baju Kurung Moden complete. RM15.00 kept from your deposit; RM15.00 refunded.", href: "/orders?tab=rentals", emoji: "sparkles", read: true, createdAt: at(-1 * D) },
      { id: "n11", userId: "admin", text: "New rental dispute #RT2003: Nabila disagrees with a RM20.00 deduction.", href: "/admin?tab=disputes", emoji: "shield", read: false, createdAt: at(-1 * D - 3 * H) },
      { id: "n5", userId: "lin", text: "Shaza rated Nasi Goreng Kak Lin 5 stars.", emoji: "sparkles", read: false, createdAt: at(-20 * H) },
    ],
    reviews: [
      { id: "rv1", targetType: "shop", targetId: "ramen-aina", authorId: "iman", rating: 5, text: "Cheese ramen with egg memang padu. Siap cepat.", createdAt: at(-3 * D) },
      { id: "rv2", targetType: "shop", targetId: "ramen-aina", authorId: "nabila", rating: 4, text: "Sedap, but carbonara slightly too salty for me.", createdAt: at(-6 * D) },
      { id: "rv3", targetType: "shop", targetId: "nasi-kaklin", authorId: "shaza", rating: 5, text: "Portion besar, harga student.", createdAt: at(-20 * H), orderId: "SM9285" },
      { id: "rv4", targetType: "closet", targetId: "closet-aisyah", authorId: "iman", rating: 5, text: "Kurung was clean and ironed. Aisyah was on time.", createdAt: at(-14 * D), bookingId: "RT1990" },
      { id: "rv5", targetType: "closet", targetId: "closet-aisyah", authorId: "nabila", rating: 4, text: "Nice fit, pickup was a bit late.", createdAt: at(-34 * D), bookingId: "RT1981" },
    ],
    // Shaza's ramen (#SM3595) is in the 9:30 slot, which is full, so Aina has suggested 10:00 in the order chat.
    messages: [
      { id: "m1", orderId: "SM3595", fromId: "shaza", text: "Hi Aina! Less spicy ya, thank you.", at: at(-7), read: true },
      {
        id: "m2",
        orderId: "SM3595",
        fromId: "aina",
        text: "Hi Shaza! 9:30 is packed tonight. Boleh ambil 10:00–10:30 PM instead?",
        at: at(-4),
        read: false,
        proposal: { start: "22:00", end: "22:30", was: "9:30–10:00 PM", status: "pending" },
      },
      // Nabila ↔ Dayana on the disputed #RT2003.
      { id: "m7", bookingId: "RT2003", fromId: "nabila", text: "Hi Dayana, the zip feels a bit stiff. Is that normal?", at: "2026-11-20T13:10:00", read: true },
      { id: "m8", bookingId: "RT2003", fromId: "dayana", text: "It should be fine, just pull it gently.", at: "2026-11-20T13:40:00", read: true },
      // Shaza ↔ Aisyah on #RT2012: the later return Shaza says was agreed (she disputes the late fee).
      { id: "m9", bookingId: "RT2012", fromId: "shaza", text: "Hi Aisyah, can I return the kurung on the 22nd at 7 PM? My lab runs late on the 21st.", at: "2026-11-21T09:15:00", read: true },
      { id: "m10", bookingId: "RT2012", fromId: "aisyah", text: "Okay, see you at the lobby.", at: "2026-11-21T10:02:00", read: true },
      // Shaza ↔ Aisyah on Shaza's past rental #RT1975 (Navy Kebaya Labuh); Aisyah's latest message is unread.
      { id: "m3", bookingId: "RT1975", fromId: "shaza", text: "Hi Aisyah! Can I return the kebaya at 9 PM on the 17th? My class ends at 8.", at: at(-42 * D + 30), read: true },
      { id: "m4", bookingId: "RT1975", fromId: "aisyah", text: "Sure, 9 PM at Kolej Melati lobby is fine. Text me when you're on the way.", at: at(-42 * D + 55), read: true },
      { id: "m5", bookingId: "RT1975", fromId: "shaza", text: "Returned it at the lobby. Thank you, it was perfect for my presentation!", at: at(-39 * D), read: true },
      { id: "m6", bookingId: "RT1975", fromId: "aisyah", text: "Hi Shaza! I just listed a new kurung in size M, in case you need one for convo.", at: at(-2 * H), read: false },
    ],
    settings: {
      allowedDomains: ["student.uitm.edu.my"],
      locationExpiryDays: 30,
      zones: [
        { id: "z-campus", name: "UiTM Shah Alam main campus", type: "campus", active: true },
        { id: "z-melati", name: "Kolej Melati", type: "college", active: true },
        { id: "z-mawar", name: "Kolej Mawar", type: "college", active: true },
        { id: "z-perindu", name: "Kolej Perindu", type: "college", active: true },
        { id: "z-s7", name: "Seksyen 7 student housing", type: "nearby", active: true },
      ],
    },
    counters: { order: 3600, booking: 2015, application: 1031, fitting: 302, print: 100 },
  };
}

/**
 * Bring data saved by an older build up to date without a version bump (nobody is logged out and
 * their orders stay). Only fills in fields that are missing.
 */
export function upgradeState(s: DemoState): DemoState {
  const seed = createSeed();
  if (!Array.isArray(s.messages)) s.messages = [];
  for (const shop of s.shops) {
    const fromSeed = seed.shops.find((x) => x.id === shop.id);
    if (!Array.isArray(shop.pickupSlots)) shop.pickupSlots = fromSeed?.pickupSlots ?? defaultSlots(shop.hours);
    if (typeof shop.slotCapacity !== "number") shop.slotCapacity = fromSeed?.slotCapacity ?? 4;
  }
  for (const r of s.reviews) {
    const fromSeed = seed.reviews.find((x) => x.id === r.id);
    if (fromSeed?.orderId && !r.orderId) r.orderId = fromSeed.orderId;
    if (fromSeed?.bookingId && !r.bookingId) r.bookingId = fromSeed.bookingId;
  }
  return s;
}
