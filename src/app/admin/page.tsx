"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { RoleApplication, User, Zone } from "@/data/types";
import { useDemo } from "@/lib/store";
import {
  addZone,
  approveApplication,
  askForInfo,
  decideManualReview,
  rejectApplication,
  revokeVerification,
  setVerificationSettings,
  setZoneActive,
} from "@/lib/account-actions";
import { college, nowOf, userById, verifyState } from "@/lib/derive";
import { ago } from "@/lib/time";
import { Avatar, Chip, EmptyState, type Tone } from "@/components/ui/bits";
import { Emoji } from "@/components/ui/Emoji";
import { Toggle } from "@/components/ui/Toggle";
import { SoonTag, toast } from "@/components/ui/overlay";

const TABS = [
  { key: "applications", label: "Applications" },
  { key: "users", label: "Users" },
  { key: "zones", label: "Zones" },
  { key: "policy", label: "Policy", soon: "Rental and food policies (deposit caps, late fees, banned items)." },
  { key: "listings", label: "Listings", soon: "Moderating listings and menus (hide, flag, restore)." },
  { key: "disputes", label: "Disputes", soon: "Resolving deposit disputes between renters and lenders (P2)." },
  { key: "reports", label: "Reports", soon: "Reviewing reports about users, shops and listings (P2)." },
  { key: "categories", label: "Categories", soon: "Editing fashion categories and occasions." },
] as const;

export default function AdminRoute() {
  return (
    <Suspense>
      <Admin />
    </Suspense>
  );
}

function Admin() {
  const s = useDemo();
  const params = useSearchParams();
  const router = useRouter();
  const tab = TABS.find((t) => t.key === params.get("tab"))?.key ?? "applications";
  const current = TABS.find((t) => t.key === tab)!;

  const stats = [
    { label: "Role applications to review", value: s.applications.filter((a) => a.status === "submitted").length },
    { label: "Users with records", value: s.users.length },
    { label: "Manual reviews pending", value: s.users.filter((u) => u.verification.manualReview === "pending").length },
    { label: "Active listings", value: s.items.filter((i) => i.status === "active").length },
    { label: "Rentals in progress", value: s.bookings.filter((b) => ["confirmed", "active", "return_pending"].includes(b.status)).length },
    { label: "Open disputes", value: s.bookings.filter((b) => b.status === "disputed").length },
    { label: "Open reports", value: 0 },
  ];

  return (
    <div className="container-x mt-6 md:mt-8">
      <title>SiswaHub admin · SiswaMart</title>
      <p className="eyebrow text-[#A16207]">Admin · demo access</p>
      <h1 className="mt-1 text-[28px] font-semibold tracking-tight md:text-[34px]">SiswaHub admin</h1>
      <p className="mt-1 text-sm text-muted">Prototype admin tools. In production these checks would be enforced on the server with real admin roles.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((x) => (
          <div key={x.label} className="card p-4 md:p-5">
            <p className="min-h-[2.5em] text-[13px] leading-snug text-muted">{x.label}</p>
            <p className="mt-1 text-[28px] font-semibold">{x.value}</p>
          </div>
        ))}
      </div>

      <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => router.replace(`/admin?tab=${t.key}`, { scroll: false })}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium transition ${tab === t.key ? "bg-brand text-white shadow-[var(--shadow-btn)]" : "bg-white text-ink-2 shadow-sm"}`}
          >
            {t.label}
            {"soon" in t && <SoonTag />}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {tab === "applications" && <Applications />}
        {tab === "users" && <Users />}
        {tab === "zones" && <Zones />}
        {"soon" in current && (
          <div className="card flex flex-col items-center px-6 py-12 text-center">
            <Emoji name="sparkles" size={48} />
            <span className="pill mt-3 bg-[#FFF6D9] text-[#A16207]">Coming soon</span>
            <p className="mt-3 font-semibold">{current.label}</p>
            <p className="mt-1 max-w-md text-sm text-muted">{current.soon}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------- Applications ----------------

const APP_TONE: Record<RoleApplication["status"], { label: string; tone: Tone }> = {
  submitted: { label: "Submitted", tone: "gold" },
  needs_info: { label: "Needs info", tone: "warn" },
  approved: { label: "Approved", tone: "ok" },
  rejected: { label: "Rejected", tone: "bad" },
};

function Applications() {
  const s = useDemo();
  const [f, setF] = useState<"open" | "approved" | "rejected" | "all">("open");
  const groups = {
    open: s.applications.filter((a) => a.status === "submitted" || a.status === "needs_info"),
    approved: s.applications.filter((a) => a.status === "approved"),
    rejected: s.applications.filter((a) => a.status === "rejected"),
    all: s.applications,
  };
  return (
    <>
      <p className="text-[13px] text-muted">Students apply for the Food seller or Lender role. Approving unlocks the role on their existing profile and creates their shop or closet with the name they chose.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(["open", "approved", "rejected", "all"] as const).map((k) => (
          <button key={k} onClick={() => setF(k)} className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${f === k ? "bg-brand text-white" : "bg-white text-ink-2 shadow-sm"}`}>
            {k} · {groups[k].length}
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-4">
        {groups[f].length ? groups[f].map((a) => <AppCard key={a.id} a={a} />) : <EmptyState emoji="clipboard" title="Nothing here" body="New applications appear when students apply from their profile menu." />}
      </div>
    </>
  );
}

function AppCard({ a }: { a: RoleApplication }) {
  const s = useDemo();
  const u = userById(s, a.userId);
  const [note, setNote] = useState(a.adminNote ?? "");
  const [err, setErr] = useState("");
  const st = APP_TONE[a.status];
  const vs = u ? verifyState(s, u) : "unverified";
  const food = a.role === "food_seller";
  const needNote = (fn: () => void) => () => {
    if (note.trim().length < 5) return setErr("Write a short note to the student first.");
    setErr("");
    fn();
  };
  const fields: [string, string][] = [
    [food ? "Shop name" : "Closet name", a.shopName],
    ["Category", a.category],
    [food ? "What they sell" : "What they lend", a.whatTheySell],
    [food ? "Pickup block" : "Pickup spot", a.pickupBlock],
    ["Sample items", a.sampleItems],
    [food ? "Hours" : "Availability", a.hours],
    ["Payment", a.payment],
    ...(food ? [["Food handler declaration", a.foodHandlerDeclaration ? "Yes" : "No"] as [string, string]] : []),
  ];
  return (
    <article className="card p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="flex items-center gap-2 font-semibold">
            <Emoji name={food ? "ramen" : "dress"} size={20} /> {food ? "Food seller" : "Lender"} · {u?.name}
          </p>
          <p className="text-xs text-muted">
            {a.id} · sent {ago(a.createdAt, nowOf(s))} · {u ? `${college(u.college).name}, Blok ${u.block}` : ""}
          </p>
        </div>
        <Chip tone={st.tone}>{st.label}</Chip>
      </div>
      <p className={`mt-3 inline-block rounded-lg px-3 py-1.5 text-xs font-semibold ${vs === "full" ? "bg-ok-bg text-ok" : "bg-bad-bg text-bad"}`}>
        {vs === "full" ? "Verified student · inside approved zone" : `Student email ${u?.verification.email === "verified" ? "verified" : "NOT verified"} · location ${vs === "location" ? "confirmed" : "not confirmed"}`}
      </p>
      <dl className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {fields.map(([k, v]) => (
          <div key={k} className="rounded-xl bg-page px-3 py-2.5">
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="mt-0.5 text-sm">{v || "–"}</dd>
          </div>
        ))}
      </dl>
      {a.status === "submitted" || a.status === "needs_info" ? (
        <>
          <textarea className="input mt-4 resize-none" rows={2} maxLength={200} placeholder="Note to the student (needed for Ask for more info or Reject)" value={note} onChange={(e) => setNote(e.target.value)} />
          {err && <p className="mt-2 text-sm text-bad">{err}</p>}
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button className="btn-danger" onClick={needNote(() => (rejectApplication(a.id, note), toast("Application rejected", "info")))}>
              Reject
            </button>
            <button className="btn-white" onClick={needNote(() => (askForInfo(a.id, note), toast("Asked the student for more info", "info")))}>
              Ask for more info
            </button>
            <button className="btn-primary" onClick={() => (approveApplication(a.id, note), toast(`Approved. ${a.shopName} is created on ${u?.name}'s profile.`))}>
              Approve
            </button>
          </div>
        </>
      ) : (
        a.adminNote && <p className="mt-3 text-sm text-muted">Admin note: “{a.adminNote}”</p>
      )}
    </article>
  );
}

// ---------------- Users ----------------

const VS_TONE = { full: ["Verified", "ok"], identity: ["Email only", "warn"], location: ["Location only", "warn"], unverified: ["Unverified", "bad"] } as const;

function Users() {
  const s = useDemo();
  const [q, setQ] = useState("");
  const reviews = s.users.filter((u) => u.verification.manualReview === "pending");
  const list = s.users.filter((u) => !q.trim() || `${u.name} ${u.fullName} ${u.email}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="space-y-5">
      <section className="card p-5 md:p-6">
        <h2 className="font-semibold">Manual location reviews · {reviews.length}</h2>
        {reviews.length ? (
          <ul className="mt-3 space-y-3">
            {reviews.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-4">
                <Avatar name={u.name} color={u.avatarColor} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {u.fullName} <span className="text-xs font-normal text-muted">· {u.verification.verifiedEmail ?? u.email}</span>
                  </p>
                  <p className="text-sm text-ink-2">“{u.verification.manualReason}”</p>
                </div>
                <button className="btn-danger" onClick={() => (decideManualReview(u.id, false), toast("Review rejected", "info"))}>
                  Reject
                </button>
                <button className="btn-primary" onClick={() => (decideManualReview(u.id, true), toast(`${u.name} is now fully verified`))}>
                  Approve
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">No reviews waiting.</p>
        )}
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 md:px-6">
          <h2 className="font-semibold">All users · {s.users.length}</h2>
          <input className="input max-w-[260px] py-2" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
        </div>
        {list.length ? (
          <ul className="mt-4 divide-y divide-line">
            {list.map((u) => (
              <UserRow key={u.id} u={u} />
            ))}
          </ul>
        ) : (
          <p className="px-6 py-8 text-center text-sm text-muted">No users match “{q}”.</p>
        )}
      </section>
    </div>
  );
}

function UserRow({ u }: { u: User }) {
  const s = useDemo();
  const vs = verifyState(s, u);
  const [label, tone] = VS_TONE[vs];
  const roles = u.roles.map((r) => ({ buyer: "Buyer", food_seller: "Food seller", lender: "Lender", admin: "Admin" })[r]);
  return (
    <li className="flex flex-wrap items-center gap-3 px-5 py-3.5 md:px-6">
      <Avatar name={u.name} color={u.avatarColor} size={34} />
      <div className="min-w-[180px] flex-1">
        <p className="text-sm font-semibold">
          {u.fullName} {u.isDemo && <span className="pill ml-1 bg-[#FFF6D9] px-2 py-0.5 text-[10px] text-[#A16207]">demo</span>}
        </p>
        <p className="truncate text-xs text-muted">
          {u.email} · {college(u.college).short} {u.block}
        </p>
      </div>
      <div className="flex flex-wrap gap-1">
        {roles.map((r) => (
          <span key={r} className="pill bg-chip text-ink-2">
            {r}
          </span>
        ))}
      </div>
      <Chip tone={tone}>{label}</Chip>
      {vs !== "unverified" && !u.roles.includes("admin") && (
        <button className="text-xs font-semibold text-bad" onClick={() => (revokeVerification(u.id), toast(`Verification reset for ${u.name}`, "info"))}>
          Reset verification
        </button>
      )}
    </li>
  );
}

// ---------------- Zones ----------------

function Zones() {
  const s = useDemo();
  const st = s.settings;
  const [name, setName] = useState("");
  const [type, setType] = useState<Zone["type"]>("nearby");
  const [domains, setDomains] = useState(st.allowedDomains.join(", "));
  const [days, setDays] = useState(String(st.locationExpiryDays));
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <section className="card p-5 md:p-6">
        <h2 className="font-semibold">Approved community zones</h2>
        <p className="mt-1 text-sm text-muted">The location check passes inside any active zone. Only the zone name is saved, never coordinates.</p>
        <ul className="mt-4 divide-y divide-line">
          {st.zones.map((z) => (
            <li key={z.id} className="flex items-center gap-3 py-3">
              <Emoji name="location" size={22} />
              <div className="flex-1">
                <p className="text-sm font-semibold">{z.name}</p>
                <p className="text-xs text-muted capitalize">{z.type === "nearby" ? "Nearby student area" : z.type}</p>
              </div>
              <Toggle on={z.active} label={`${z.name} active`} onChange={(v) => setZoneActive(z.id, v)} />
            </li>
          ))}
        </ul>
        <form
          className="mt-4 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim().length < 3) return;
            addZone(name, type);
            setName("");
            toast("Zone added");
          }}
        >
          <input className="input flex-1" placeholder="New zone, e.g. Seksyen 13 apartments" value={name} onChange={(e) => setName(e.target.value)} />
          <select className="input sm:w-40" value={type} onChange={(e) => setType(e.target.value as Zone["type"])}>
            <option value="nearby">Nearby area</option>
            <option value="college">College</option>
            <option value="campus">Campus</option>
          </select>
          <button className="btn-primary" disabled={name.trim().length < 3}>
            Add zone
          </button>
        </form>
      </section>
      <section className="card p-5 md:p-6">
        <h2 className="font-semibold">Verification settings</h2>
        <label className="mt-4 block text-sm font-semibold" htmlFor="domains">
          Allowed student email domains
        </label>
        <input id="domains" className="input mt-1.5" value={domains} onChange={(e) => setDomains(e.target.value)} />
        <p className="mt-1 text-xs text-muted">Comma separated.</p>
        <label className="mt-4 block text-sm font-semibold" htmlFor="expiry">
          Location check valid for (days)
        </label>
        <input id="expiry" className="input mt-1.5" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, ""))} />
        <button
          className="btn-primary mt-5 w-full"
          onClick={() => {
            const list = domains.split(",").map((d) => d.trim()).filter(Boolean);
            if (!list.length) return toast("Keep at least one domain", "bad");
            setVerificationSettings({ allowedDomains: list, locationExpiryDays: Number(days) || st.locationExpiryDays });
            toast("Verification settings saved");
          }}
        >
          Save settings
        </button>
      </section>
    </div>
  );
}
