"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useDemo } from "@/lib/store";
import { toggleSaveLender } from "@/lib/renter-actions";
import { closetById, college, nowOf, sessionUser, userById } from "@/lib/derive";
import { ago } from "@/lib/time";
import { ShopTabs } from "@/components/ShopTabs";
import { OutfitCard } from "@/components/fashion/OutfitCard";
import { Avatar, EmptyState, SectionHeader, Stars } from "@/components/ui/bits";
import { Icon } from "@/components/ui/Icon";
import { toast } from "@/components/ui/overlay";

export default function LenderProfile() {
  const { closetId } = useParams<{ closetId: string }>();
  const s = useDemo();
  const closet = closetById(s, closetId);
  if (!closet) {
    return (
      <div className="container-x mt-10">
        <EmptyState emoji="dress" title="Closet not found" action={<Link href="/fashion/lenders" className="btn-primary">All lenders</Link>} />
      </div>
    );
  }
  const me = sessionUser(s)!;
  const owner = userById(s, closet.ownerId)!;
  const items = s.items.filter((i) => i.closetId === closet.id && i.status === "active");
  const reviews = s.reviews.filter((r) => r.targetType === "closet" && r.targetId === closet.id);
  const saved = me.savedLenderIds.includes(closet.id);
  const now = nowOf(s);
  const completed = s.bookings.filter((b) => b.closetId === closet.id && b.status === "completed").length;

  return (
    <>
      <title>{`${closet.name} · SiswaMart by SiswaHub`}</title>
      <ShopTabs active="fashion" />
      <div className="container-x mt-6">
        <Link href="/fashion/lenders" className="inline-block rounded-xl bg-white px-3 py-2 text-sm font-medium shadow-sm">
          ← All lenders
        </Link>
        <section className="card mt-4 flex flex-col gap-5 p-6 md:flex-row md:items-center md:p-8">
          <Avatar name={owner.name} color={owner.avatarColor} size={84} />
          <div className="min-w-0 flex-1">
            <p className="eyebrow">Student closet</p>
            <h1 className="mt-1 text-[26px] font-semibold tracking-tight md:text-[32px]">{closet.name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted">
              By {owner.name} · {college(closet.college).name} · <Stars rating={closet.rating} count={closet.reviewCount} />
            </p>
            <p className="mt-3 max-w-2xl text-sm text-ink-2">{closet.bio}</p>
            <p className="mt-2 text-xs text-muted">
              Pickup & return at {closet.pickupSpot} · {items.length} active listing{items.length === 1 ? "" : "s"} · {completed} completed rental{completed === 1 ? "" : "s"}
            </p>
          </div>
          {closet.ownerId !== me.id && (
            <button
              onClick={() => {
                toggleSaveLender(closet.id);
                toast(saved ? "Removed from saved lenders" : "Saved this lender", "info");
              }}
              aria-pressed={saved}
              className={saved ? "btn-soft self-start" : "btn-white self-start"}
            >
              <Icon name="heart" size={16} filled={saved} /> {saved ? "Saved" : "Save lender"}
            </button>
          )}
        </section>

        <section className="mt-10">
          <SectionHeader eyebrow="Collection" title={`${owner.name}'s closet`} />
          {items.length ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
              {items.map((it) => (
                <OutfitCard key={it.id} item={it} />
              ))}
            </div>
          ) : (
            <EmptyState emoji="dress" title="Nothing listed right now" body="This lender has paused all listings." />
          )}
        </section>

        <section className="mt-10">
          <SectionHeader eyebrow="Reviews" title="What renters say" />
          {reviews.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.map((r) => {
                const a = userById(s, r.authorId)!;
                return (
                  <div key={r.id} className="card p-5">
                    <div className="flex items-center gap-3">
                      <Avatar name={a.name} color={a.avatarColor} size={32} />
                      <div className="flex-1">
                        <p className="text-sm font-semibold">{a.name}</p>
                        <p className="text-xs text-muted">{ago(r.createdAt, now)}</p>
                      </div>
                      <span className="text-sm text-[#F5A524]">{"★".repeat(r.rating)}</span>
                    </div>
                    <p className="mt-3 text-sm text-ink-2">{r.text}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted">No written reviews yet.</p>
          )}
        </section>
      </div>
    </>
  );
}
