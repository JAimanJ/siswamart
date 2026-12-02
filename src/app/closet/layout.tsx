"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { isDemoAccount } from "@/data/seed";
import { useDemo } from "@/lib/store";
import { switchRole } from "@/lib/actions";
import { myClosetOf } from "@/lib/lender-actions";
import { college, sessionUser, userById, verifyState } from "@/lib/derive";
import { Emoji } from "@/components/ui/Emoji";
import { toast } from "@/components/ui/overlay";
import { ListingForm } from "@/components/closet/ListingForm";

/** Guard + closet bar + header for every closet page (screens 24–27). */
export default function ClosetLayout({ children }: { children: ReactNode }) {
  const s = useDemo();
  const router = useRouter();
  const u = sessionUser(s)!;
  const isLender = u.roles.includes("lender");
  const closet = myClosetOf(s);
  const needsSwitch = isLender && s.session?.activeRole !== "lender";
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (needsSwitch) switchRole("lender");
  }, [needsSwitch]);

  if (!isLender || !closet) {
    const pending = s.applications.find((a) => a.userId === u.id && a.role === "lender" && (a.status === "submitted" || a.status === "needs_info"));
    return (
      <div className="container-x mt-10">
        <title>Your closet · SiswaMart by SiswaHub</title>
        <div className="card mx-auto flex max-w-lg flex-col items-center px-6 py-12 text-center">
          <Emoji name="dress" size={56} />
          <h1 className="mt-4 text-2xl font-semibold">{pending ? "Your application is in review" : "You're not a lender yet"}</h1>
          <p className="mt-2 max-w-sm text-sm text-muted">
            {pending
              ? "The SiswaHub team is reviewing it. Approval unlocks your closet on this same profile."
              : "Rent out clothes you're not wearing. Apply once; approval unlocks your closet on this same profile."}
          </p>
          <div className="mt-6 flex gap-2">
            <Link href="/" className="btn-white">
              Back to buying
            </Link>
            {!pending && (
              <Link href="/apply/lender" className="btn-seller">
                Apply to lend
              </Link>
            )}
          </div>
          <p className="mt-6 text-xs text-muted">Demo: Aisyah is a ready-made lender (profile menu → Demo · switch account).</p>
        </div>
      </div>
    );
  }

  const owner = userById(s, closet.ownerId)!;
  const active = s.items.filter((i) => i.closetId === closet.id && i.status === "active").length;
  const reqs = s.bookings.filter((b) => b.closetId === closet.id && b.status === "pending").length;
  const itemIds = new Set(s.items.filter((i) => i.closetId === closet.id).map((i) => i.id));
  const fits = s.fittings.filter((f) => itemIds.has(f.itemId) && f.status === "pending").length;
  const isSeller = u.roles.includes("food_seller");
  const verified = verifyState(s, u) === "full";

  return (
    <>
      <title>{`${closet.name} · Seller Mode · SiswaMart`}</title>
      <div className="container-x mt-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[20px] border border-seller-100 bg-seller-50/80 px-4 py-2.5">
          <span className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-semibold shadow-sm">
            <Emoji name="dress" size={18} /> {closet.name}
          </span>
          <span className="hidden text-[13px] text-muted sm:inline">
            {college(closet.college).name} · {active} active listing{active === 1 ? "" : "s"}
          </span>
          {isSeller ? (
            <button
              className="text-sm font-semibold text-seller"
              onClick={() => {
                switchRole("food_seller");
                router.push("/seller");
              }}
            >
              My shop →
            </button>
          ) : (
            <Link href="/apply/food-seller" className="text-sm font-semibold text-seller">
              + Open a shop
            </Link>
          )}
          <div className="ml-auto flex items-center gap-2">
            {isDemoAccount(u.id) && <span className="pill hidden bg-seller-100 text-seller md:inline-flex">Demo seller: {u.name}</span>}
            <button
              className="btn-white py-2"
              onClick={() => {
                switchRole("buyer");
                toast("Switched to Buyer Mode", "info");
                router.push("/");
              }}
            >
              Switch to Buyer Mode
            </button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
          <span className="mr-1 text-sm font-semibold">Today</span>
          <Link
            href="/closet/bookings"
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium ${reqs ? "border-seller bg-white text-seller" : "border-line bg-white text-ink-2"}`}
          >
            <Emoji name="dress" size={16} /> {reqs} rental request{reqs === 1 ? "" : "s"}
          </Link>
          <Link href="/closet/fittings" className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-medium text-ink-2">
            <span className="size-2.5 rounded-full bg-[#86C98A]" /> {fits} fitting request{fits === 1 ? "" : "s"}
          </Link>
        </div>

        <section className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-seller">Fashion rentals</p>
            <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-tight md:text-[34px]">{closet.name}</h1>
            <p className="mt-1 text-sm text-muted">
              By {owner.name} · {college(closet.college).name} · {active} active listing{active === 1 ? "" : "s"} · ★ {closet.rating.toFixed(1)} ({closet.reviewCount} review{closet.reviewCount === 1 ? "" : "s"})
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={`/fashion/lenders/${closet.id}`} className="btn-white px-5 py-3">
              View public profile
            </Link>
            <button className="btn-seller px-5 py-3" onClick={() => setAdding(true)} disabled={!verified} title={verified ? undefined : "Verify to add listings"}>
              + Add Rental Item
            </button>
          </div>
        </section>
        {!verified && (
          <p className="mt-3 rounded-xl bg-warn-bg px-4 py-3 text-sm text-warn">
            Your verification has lapsed. <Link href="/verify" className="font-semibold underline">Verify again</Link> to add listings and confirm bookings.
          </p>
        )}
      </div>
      {children}
      {adding && <ListingForm onClose={() => setAdding(false)} onSaved={() => router.push("/closet/listings")} />}
    </>
  );
}
