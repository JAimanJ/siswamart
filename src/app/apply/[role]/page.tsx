"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import type { RoleApplication } from "@/data/types";
import { useDemo } from "@/lib/store";
import { submitApplication, withdrawApplication, type ApplicationInput } from "@/lib/account-actions";
import { switchRole } from "@/lib/actions";
import { college, nowOf, sessionUser, verifyState } from "@/lib/derive";
import { ago } from "@/lib/time";
import { Chip, EmptyState } from "@/components/ui/bits";
import { Emoji } from "@/components/ui/Emoji";
import { toast } from "@/components/ui/overlay";

const FOOD_CATEGORIES = ["Food", "Drinks", "Dessert", "Kuih", "Frozen", "Services"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ApplyPage() {
  const { role: slug } = useParams<{ role: string }>();
  const s = useDemo();
  const u = sessionUser(s)!;
  if (slug !== "food-seller" && slug !== "lender") {
    return (
      <div className="container-x mt-10">
        <EmptyState emoji="clipboard" title="Unknown application" action={<Link href="/apply/food-seller" className="btn-primary">Apply as food seller</Link>} />
      </div>
    );
  }
  const role = slug === "food-seller" ? "food_seller" : "lender";
  const has = u.roles.includes(role);
  const app = s.applications.find((a) => a.userId === u.id && a.role === role);
  return (
    <div className="container-x mt-6 md:mt-8">
      <title>{`Apply as ${role === "food_seller" ? "food seller" : "lender"} · SiswaMart`}</title>
      <p className="eyebrow">Same profile, new role</p>
      <h1 className="mt-1 text-[28px] font-semibold tracking-tight md:text-[34px]">{role === "food_seller" ? "Sell food & services" : "Rent out your clothes"}</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        {role === "food_seller"
          ? "Apply once. When SiswaHub approves, Seller Mode unlocks on this profile with the shop name you chose."
          : "Apply once. When SiswaHub approves, your closet opens on this profile with the name you chose."}
      </p>
      {has ? (
        <Approved role={role} />
      ) : app && app.status !== "needs_info" && app.status !== "rejected" ? (
        <Pending app={app} />
      ) : (
        <ApplyForm key={app?.id ?? "new"} role={role} existing={app} />
      )}
    </div>
  );
}

function Approved({ role }: { role: "food_seller" | "lender" }) {
  const router = useRouter();
  return (
    <div className="card mt-6 flex max-w-xl flex-col items-center px-6 py-10 text-center">
      <Emoji name="check" size={52} />
      <p className="mt-3 text-lg font-semibold">You already have this role</p>
      <button
        className="btn-seller mt-5"
        onClick={() => {
          switchRole(role);
          router.push(role === "food_seller" ? "/seller" : "/closet");
        }}
      >
        Open {role === "food_seller" ? "Seller Mode" : "your closet"}
      </button>
    </div>
  );
}

function Pending({ app }: { app: RoleApplication }) {
  const s = useDemo();
  return (
    <div className="card mt-6 max-w-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">
          {app.shopName} · {app.id}
        </p>
        <Chip tone="gold">Submitted</Chip>
      </div>
      <p className="mt-1 text-sm text-muted">Sent {ago(app.createdAt, nowOf(s))}. The SiswaHub team reviews applications within a day. You&apos;ll get a notification.</p>
      <p className="mt-4 rounded-xl border border-dashed border-[#E9C46A] bg-[#FFFBEF] px-3 py-2 text-xs text-[#8A6100]">
        Demo tip: switch to the Admin account (profile menu → Demo · switch account) and approve it under Admin → Applications.
      </p>
      <button
        className="btn-danger mt-4"
        onClick={() => {
          withdrawApplication(app.id);
          toast("Application withdrawn", "info");
        }}
      >
        Withdraw application
      </button>
    </div>
  );
}

function ApplyForm({ role, existing }: { role: "food_seller" | "lender"; existing?: RoleApplication }) {
  const s = useDemo();
  const u = sessionUser(s)!;
  const vs = verifyState(s, u);
  const food = role === "food_seller";
  const [f, setF] = useState<ApplicationInput>(() =>
    existing
      ? { ...existing }
      : {
          role,
          shopName: "",
          category: food ? "Food" : "Baju Kurung",
          whatTheySell: "",
          pickupBlock: food ? `Blok ${u.block}` : `${college(u.college).name} lobby`,
          sampleItems: "",
          hours: food ? "" : "Pickups after 5 PM on weekdays",
          payment: "Cash, QR",
          foodHandlerDeclaration: false,
        },
  );
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4]);
  const [from, setFrom] = useState("21:00");
  const [to, setTo] = useState("23:30");
  const [error, setError] = useState("");
  const set = (p: Partial<ApplicationInput>) => setF((x) => ({ ...x, ...p }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.shopName.trim().length < 3) return setError(`Give your ${food ? "shop" : "closet"} a name.`);
    if (f.whatTheySell.trim().length < 10) return setError("Describe what you'll sell or lend (a sentence is enough).");
    if (!f.sampleItems.trim()) return setError("List a few sample items with prices.");
    if (food && !f.foodHandlerDeclaration) return setError("Tick the food handler declaration to apply as a food seller.");
    const hours = food ? `${days.map((d) => DAYS[d]).join(" ")} · ${from}–${to}` : f.hours;
    submitApplication({ ...f, shopName: f.shopName.trim(), hours }, existing?.id);
    toast("Application sent to SiswaHub");
  };

  return (
    <form onSubmit={submit} className="card mt-6 max-w-3xl space-y-5 p-5 md:p-7" noValidate>
      {existing?.status === "needs_info" && (
        <p className="rounded-xl bg-warn-bg px-4 py-3 text-sm text-warn">
          <b>SiswaHub asked for more info:</b> {existing.adminNote}
        </p>
      )}
      {existing?.status === "rejected" && (
        <p className="rounded-xl bg-bad-bg px-4 py-3 text-sm text-bad">
          <b>Not approved last time:</b> {existing.adminNote} You can update and apply again.
        </p>
      )}
      {vs !== "full" && (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-ink-2">
          You can apply now. Admins see that you&apos;re not verified yet, and you&apos;ll need to <Link href="/verify" className="font-semibold text-brand">verify</Link> before you start {food ? "selling" : "lending"}.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <F label={food ? "Shop name" : "Closet name"}>
          <input className="input" maxLength={40} value={f.shopName} onChange={(e) => set({ shopName: e.target.value })} placeholder={food ? "e.g. Nasi Lemak Kak Qis" : `e.g. ${u.name}'s Convo Closet`} />
        </F>
        <F label="Category">
          {food ? (
            <select className="input" value={f.category} onChange={(e) => set({ category: e.target.value })}>
              {FOOD_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          ) : (
            <input className="input" value={f.category} onChange={(e) => set({ category: e.target.value })} placeholder="e.g. Baju Kurung, Accessories" />
          )}
        </F>
      </div>
      <F label={food ? "What you sell" : "What you'll lend"}>
        <textarea className="input resize-none" rows={2} maxLength={200} value={f.whatTheySell} onChange={(e) => set({ whatTheySell: e.target.value })} placeholder={food ? "e.g. Nasi lemak bungkus with sambal sotong, every night after Isyak." : "e.g. Convocation kurung in size L and a few selendang."} />
      </F>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label={food ? "Pickup block" : "Pickup & return spot"}>
          <input className="input" maxLength={40} value={f.pickupBlock} onChange={(e) => set({ pickupBlock: e.target.value })} />
        </F>
        <F label="Payment">
          <input className="input" maxLength={30} value={f.payment} onChange={(e) => set({ payment: e.target.value })} />
        </F>
      </div>
      <F label="Sample items with prices">
        <input className="input" value={f.sampleItems} onChange={(e) => set({ sampleItems: e.target.value })} placeholder={food ? "Nasi Lemak Biasa RM3, Nasi Lemak Sotong RM5" : "Maroon kurung RM18/day, Cream selendang RM6/day"} />
        {food && <p className="mt-1 text-xs text-muted">Write them as “Name RM3, Name RM5”. Approved items appear on your menu automatically.</p>}
      </F>
      {food ? (
        <F label="Opening days & hours">
          <div className="flex flex-wrap gap-1.5">
            {DAYS.map((d, i) => {
              const on = days.includes(i);
              return (
                <button key={d} type="button" aria-pressed={on} onClick={() => setDays(on ? days.filter((x) => x !== i) : [...days, i].sort())} className={`w-12 rounded-full py-2 text-sm ${on ? "bg-brand text-white" : "border border-line"}`}>
                  {d}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input type="time" className="input w-36" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Opens" />
            <span className="text-muted">–</span>
            <input type="time" className="input w-36" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Closes" />
          </div>
        </F>
      ) : (
        <F label="When can renters pick up?">
          <input className="input" value={f.hours} onChange={(e) => set({ hours: e.target.value })} />
        </F>
      )}
      {food && (
        <label className="flex items-start gap-3 rounded-xl border border-line p-4 text-sm">
          <input type="checkbox" className="mt-0.5 size-5 accent-[#6C5CE7]" checked={f.foodHandlerDeclaration} onChange={(e) => set({ foodHandlerDeclaration: e.target.checked })} />
          <span>
            <b>Food handler declaration.</b> I prepare food hygienically, follow my college&apos;s rules on cooking in rooms, and list allergens when asked.
          </span>
        </label>
      )}
      {error && (
        <p className="rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
          {error}
        </p>
      )}
      <button className="btn-primary px-6 py-3">{existing ? "Resubmit application" : "Send application"}</button>
    </form>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      {children}
    </div>
  );
}
