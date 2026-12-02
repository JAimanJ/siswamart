"use client";

import Link from "next/link";
import { useState } from "react";
import type { CollegeId } from "@/data/types";
import { COLLEGES } from "@/data/seed";
import { useDemo } from "@/lib/store";
import { activeItems, college, userById } from "@/lib/derive";
import { ShopTabs } from "@/components/ShopTabs";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { Avatar, EmptyState } from "@/components/ui/bits";

export default function LendersPage() {
  const s = useDemo();
  const [col, setCol] = useState<CollegeId | "all">("all");
  const items = activeItems(s);
  const closets = s.closets.filter((c) => col === "all" || c.college === col).sort((a, b) => b.rating - a.rating);

  return (
    <>
      <title>Lenders · Fashion Rental · SiswaMart</title>
      <ShopTabs active="fashion" />
      <div className="container-x mt-6">
        <Link href="/fashion" className="inline-block rounded-xl bg-white px-3 py-2 text-sm font-medium shadow-sm">
          ← Fashion Rental
        </Link>
        <p className="eyebrow mt-4">Browse by lender</p>
        <h1 className="mt-1 text-[28px] font-semibold tracking-tight md:text-[34px]">Student closets</h1>
        <p className="mt-1 text-sm text-muted">Find students with your size and style, and rent from the same closet again and again.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {[["all", "All colleges"] as const, ...COLLEGES.map((c) => [c.id, c.name] as const)].map(([id, l]) => (
            <button
              key={id}
              onClick={() => setCol(id)}
              aria-pressed={col === id}
              className={`rounded-full px-4 py-2 text-sm font-medium ${col === id ? "bg-brand text-white" : "border border-line bg-white"}`}
            >
              {l}
            </button>
          ))}
        </div>
        {closets.length ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {closets.map((c) => {
              const o = userById(s, c.ownerId)!;
              const mine = items.filter((i) => i.closetId === c.id);
              const sizes = [...new Set(mine.map((i) => i.size))];
              return (
                <Link key={c.id} href={`/fashion/lenders/${c.id}`} className="card block p-5 transition hover:-translate-y-0.5">
                  <div className="flex items-center gap-4">
                    <Avatar name={o.name} color={o.avatarColor} size={54} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[17px] font-semibold">{c.name}</p>
                      <p className="text-xs text-muted">
                        By {o.name} · {college(c.college).name} · ★ {c.rating.toFixed(1)} ({c.reviewCount})
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-ink-2">{c.bio}</p>
                  <div className="mt-4 flex gap-2">
                    {mine.slice(0, 4).map((i) => (
                      <GarmentArt key={i.id} art={i.art} size={42} className="size-16 rounded-xl" />
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-muted">
                    {mine.length} listing{mine.length === 1 ? "" : "s"} · Sizes {sizes.join(", ") || "–"}
                  </p>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState className="mt-6" emoji="dress" title="No lenders in this college yet" body="Know someone with a great closet? They can apply to be a lender from the profile menu." />
        )}
      </div>
    </>
  );
}
