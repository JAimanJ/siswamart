// SiswaMart demo data model. Everything lives in the browser (see src/lib/store.ts).

export type CollegeId = "melati" | "mawar" | "perindu";
export type Role = "buyer" | "food_seller" | "lender" | "admin";

export interface College {
  id: CollegeId;
  name: string; // "Kolej Melati"
  short: string; // "Melati"
  blocks: string[]; // ["3A", "3B", ...]
}

export interface Verification {
  email: "none" | "code_sent" | "verified";
  verifiedEmail?: string;
  location: "none" | "inside" | "outside";
  manualReview?: "pending" | "approved" | "rejected";
  manualReason?: string;
  checkedAt?: string;
  expiresAt?: string;
  zoneId?: string; // never coordinates
}

export interface User {
  id: string;
  name: string;
  fullName: string;
  email: string;
  phone?: string;
  college: CollegeId;
  block: string;
  room?: string;
  avatarColor: string;
  roles: Role[];
  verification: Verification;
  shopIds: string[];
  closetId?: string;
  followingShopIds: string[];
  savedItemIds: string[];
  savedLenderIds: string[];
  joinedAt: string;
  /** Prototype login: stored in this browser only (no server). */
  password: string;
  /** The 6-digit code "emailed" to this student when they verify their student email. */
  emailCode: string;
  /** What the (mocked) location check returns for this student: no real GPS is read. */
  locationResult: "inside" | "outside";
}

export type ShopKind = "food" | "drinks" | "services" | "dessert" | "kuih" | "frozen";

/** A pickup / COD time slot the seller offers, e.g. 21:00–21:30. May pass midnight with the shop's hours. */
export interface PickupSlot {
  start: string; // "21:00"
  end: string; // "21:30"
}

export interface Shop {
  id: string;
  ownerId: string;
  name: string;
  emoji: string; // key in EMOJI map
  kind: ShopKind;
  college: CollegeId;
  block: string;
  pickupPoint: string; // e.g. "4A-02-15"
  description: string;
  verified: boolean;
  banner: { tag: string; headline: string; sub: string; tint: string };
  cardLine: string; // short line shown on Open Now cards
  hours: { days: number[]; open: string; close: string }; // "HH:mm", close may pass midnight
  pickupSlots: PickupSlot[]; // buyers pick one of these for pickup or COD
  slotCapacity: number; // orders per slot per night
  isOn: boolean;
  busyUntil?: string;
  orderLimit: number | null;
  holiday?: { message: string; backOn: string };
  prepTime: string;
  codFee: number;
  payments: ("cash" | "duitnow")[];
  rating: number;
  reviewCount: number;
  createdAt: string;
  /** Print shops only: the printing & scanning price list. Buyers send print requests priced from it. */
  printPrices?: PrintPrices;
}

/** A print shop's price list in RM. */
export interface PrintPrices {
  bw: number; // per page
  colour: number; // per page
  binding: number; // per copy
  scan: number; // per page (scanning is done at the pickup point)
}

/** What a buyer wants printed. Only the file's name and page count are kept, never the file itself. */
export interface PrintDraft {
  fileName: string;
  pages: number;
  colour: "bw" | "colour";
  sides: "single" | "double";
  copies: number;
  binding: boolean;
}

/** A print request's job, with the prices it was sent at. */
export interface PrintJob extends PrintDraft {
  perPage: number;
  bindingPrice: number;
  /** Quick Print "send to all open shops": shared by the copies sent to each shop; the first to accept gets it. */
  groupId?: string;
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  shopId: string;
  name: string;
  emoji: string;
  tint: string;
  price: number;
  unit?: string; // "/page"
  stock: number | null; // null = unlimited (services)
  available: boolean;
  addOns: AddOn[];
  description?: string;
}

export interface OrderLine {
  itemId: string;
  qty: number;
  addOnIds: string[];
}

export type OrderStatus =
  | "requested"
  | "accepted"
  | "preparing"
  | "ready"
  | "completed"
  | "declined"
  | "cancelled";

export interface FoodOrder {
  id: string; // "SM3595"
  buyerId: string;
  shopId: string;
  lines: (OrderLine & { name: string; unitPrice: number; addOnNames: string[] })[];
  note?: string;
  method: "pickup" | "cod";
  codBlock?: string;
  preferredTime: string; // "21:30" = slot start
  slotEnd?: string; // "22:00" (orders placed before time slots existed have none)
  subtotal: number;
  fee: number;
  total: number;
  status: OrderStatus;
  pickupCode: string;
  payment: {
    method: "duitnow" | "cash";
    status: "unpaid" | "paid";
    receiptThumb?: string;
  };
  declineReason?: string;
  history: { status: OrderStatus; at: string }[];
  createdAt: string;
  /** Print requests: the file and options (lines hold the priced print and binding rows). */
  print?: PrintJob;
}

export interface Cart {
  shopId: string;
  lines: OrderLine[];
  note: string;
  method: "pickup" | "cod";
  preferredTime: string; // chosen slot's start
  payment: "duitnow" | "cash";
}

export interface PreorderBatch {
  id: string;
  shopId: string;
  title: string;
  emoji: string;
  priceFrom: number;
  deliveryAt: string;
  cutoffAt: string;
  slots: number;
  slotsTaken: number;
  reservedBy: string[];
}

export interface Promo {
  id: string;
  shopId?: string;
  tag: string;
  title: string;
  sub: string;
  meta: string;
  cta: string;
  priceLabel?: string;
  price?: string;
  gradient: string; // css background
  href: string;
}

export interface Closet {
  id: string;
  ownerId: string;
  name: string;
  college: CollegeId;
  pickupSpot: string;
  bio: string;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export type CategoryId =
  | "hijabs"
  | "tops"
  | "bottoms"
  | "dresses"
  | "baju-kurung"
  | "baju-kebaya"
  | "blazers"
  | "shoes"
  | "bags"
  | "accessories";

export type OccasionId =
  | "class"
  | "presentations"
  | "faculty-events"
  | "formal-events"
  | "convocation"
  | "pre-convo"
  | "casual";

export type GarmentShape =
  | "hijab"
  | "kebaya"
  | "kurung"
  | "dress"
  | "blazer"
  | "top"
  | "skirt"
  | "heels"
  | "bag"
  | "ring"
  | "selendang"
  | "brooch";

export interface RentalItem {
  id: string;
  closetId: string;
  title: string;
  category: CategoryId;
  occasions: OccasionId[];
  size: string;
  measurements: { label: string; value: string }[];
  colour: string;
  condition: string;
  description: string;
  pricePerDay: number;
  deposit: number;
  minDays: number;
  maxDays: number;
  pickupSpot: string;
  pickupTime: string; // "12:00"
  returnTime: string; // "20:00"
  cleaning: string;
  lateFeePerDay: number;
  damagePolicy: string;
  art: { shape: GarmentShape; color: string; bg: string };
  status: "active" | "paused";
  blockedDates: string[]; // "2026-11-28"
  pastRentals: number;
  popularity: number;
  createdAt: string;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "active"
  | "return_pending"
  | "completed"
  | "declined"
  | "cancelled"
  | "disputed";

export interface Booking {
  id: string; // "RT2014"
  itemId: string;
  renterId: string;
  closetId: string;
  start: string; // "2026-11-28"
  end: string;
  days: number;
  rentalTotal: number;
  deposit: number;
  status: BookingStatus;
  rentalPaid: boolean;
  depositStatus: "not_collected" | "held" | "refunded" | "partial_refund";
  returnCheck?: { condition: string; lateDays: number; deduction: number; note?: string; at?: string };
  /** Renter disagreed with the return-check deduction; an admin sets the final refund. */
  dispute?: BookingDispute;
  note?: string;
  createdAt: string;
}

export interface BookingDispute {
  reason: string; // renter's side
  openedAt: string;
  /** Deposit refund before the dispute (deposit minus the lender's deduction). */
  refundBefore: number;
  lenderReply?: string; // lender's side, on top of the return check
  resolution?: { refund: number; note: string; at: string; byId: string };
}

/** Try Before Rent: a renter asks to try an outfit on before booking it. */
export interface FittingRequest {
  id: string; // "FT302"
  itemId: string;
  renterId: string;
  at: string; // naive date-time of the fitting
  place: string;
  note?: string;
  /** pending = waiting for the lender; reschedule = lender suggested `suggested`, waiting for the renter. */
  status: "pending" | "accepted" | "reschedule" | "cancelled";
  suggested?: { at: string; place: string; note?: string };
  createdAt?: string;
}

export interface RoleApplication {
  id: string; // "TK-1028"
  userId: string;
  role: "food_seller" | "lender";
  shopName: string;
  category: string;
  whatTheySell: string;
  pickupBlock: string;
  sampleItems: string;
  hours: string;
  payment: string;
  foodHandlerDeclaration: boolean;
  status: "submitted" | "needs_info" | "approved" | "rejected";
  adminNote?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  text: string;
  href?: string;
  emoji: string;
  read: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  targetType: "shop" | "closet";
  targetId: string;
  authorId: string;
  rating: number;
  text: string;
  createdAt: string;
  /** The completed food order (shop reviews) or rental booking (closet reviews) this review is for. One review each. */
  orderId?: string;
  bookingId?: string;
}

/** One message in a food order's chat (buyer ↔ shop owner) or a rental booking's chat (renter ↔ lender). */
export interface OrderMessage {
  id: string;
  orderId?: string; // food order "SM…"
  bookingId?: string; // rental booking "RT…" (exactly one of the two is set)
  fromId: string;
  text: string;
  at: string;
  read: boolean; // read by the other person
  /** Seller's "Suggest another time": the buyer can accept it, which changes the order's slot. */
  proposal?: { start: string; end: string; was: string; status: "pending" | "accepted" | "declined" | "replaced" };
}

export interface Zone {
  id: string;
  name: string;
  type: "campus" | "college" | "nearby";
  active: boolean;
}

export interface AdminSettings {
  allowedDomains: string[];
  zones: Zone[];
  locationExpiryDays: number;
}

export interface DemoState {
  version: number;
  clock: { anchor: string; startedAt: number; mode: "demo" | "real" };
  session: { userId: string; activeRole: Role; shopId?: string } | null;
  location: Record<string, { college: CollegeId; block: string }>; // per user browsing location
  users: User[];
  shops: Shop[];
  menuItems: MenuItem[];
  orders: FoodOrder[];
  carts: Record<string, Cart | undefined>; // userId -> cart
  /** userId -> the document they are getting printed (shop page and Quick Print share it). Older saved data has none. */
  printDrafts?: Record<string, PrintDraft | undefined>;
  batches: PreorderBatch[];
  promos: Promo[];
  closets: Closet[];
  items: RentalItem[];
  bookings: Booking[];
  fittings: FittingRequest[];
  applications: RoleApplication[];
  notifications: AppNotification[];
  reviews: Review[];
  messages: OrderMessage[];
  settings: AdminSettings;
  counters: { order: number; booking: number; application: number; fitting?: number; print?: number };
}
