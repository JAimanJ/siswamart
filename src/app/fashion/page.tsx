"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { OCCASIONS } from "@/data/catalog";
import { useDemo } from "@/lib/store";
import { activeItems, college, userById } from "@/lib/derive";
import { ShopTabs } from "@/components/ShopTabs";
import { VerifyBanner } from "@/components/VerifyBanner";
import { OutfitCard } from "@/components/fashion/OutfitCard";
import { GarmentSvg } from "@/components/fashion/GarmentArt";
import { Avatar, SeeAll, SectionHeader } from "@/components/ui/bits";
import { Icon } from "@/components/ui/Icon";
import { ComingSoonButton } from "@/components/ui/overlay";

export default function FashionHome() {
  const s = useDemo();
  const router = useRouter();
  const [q, setQ] = useState("");
  const items = activeItems(s);
  const newest = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const convo = items.filter((i) => i.occasions.includes("convocation")).sort((a, b) => b.popularity - a.popularity).slice(0, 8);
  const closets = [...s.closets].sort((a, b) => b.rating - a.rating);

  return (
    <>
      <title>Fashion Rental · SiswaMart by SiswaHub</title>
      <ShopTabs active="fashion" />
      <section className="mt-4 bg-[linear-gradient(180deg,#EEEAFD_0%,#F5F5FA_100%)]">
        <div className="container-x py-8 md:py-10">
          <p className="eyebrow">Fashion rental · SiswaHub</p>
          <h1 className="mt-2 text-[30px] leading-tight font-semibold tracking-tight md:text-[40px]">Find Your Next Outfit</h1>
          <p className="mt-2 text-sm text-muted md:text-[15px]">Discover affordable fashion rentals from fellow UiTM students.</p>
          <form
            role="search"
            className="mt-5 flex max-w-[620px] items-center gap-3 rounded-2xl border border-line bg-white py-2 pr-2 pl-5 shadow-sm"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(q.trim() ? `/fashion/browse?q=${encodeURIComponent(q.trim())}` : "/fashion/browse");
            }}
          >
            <Icon name="search" size={18} className="text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search baju kurung, blazer, heels…"
              aria-label="Search outfits"
              className="w-full bg-transparent py-2 text-[15px] outline-none placeholder:text-muted"
            />
            <button className="btn-primary px-5 py-2.5">Search</button>
          </form>
        </div>
      </section>

      <div className="container-x space-y-6">
        <VerifyBanner text="Browse freely. To rent or request a fitting, verify your UiTM student email and location." />

        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          <BrowseCard
            href="/fashion/browse"
            title="Browse by Category"
            body="Baju kurung, blazers, hijabs, heels, bags and more, sorted by type and occasion."
            cta="Explore Categories"
            art={
              <div className="flex h-20 items-end gap-3">
                <GarmentSvg shape="kurung" color="#B9AEF7" size={64} />
                <GarmentSvg shape="blazer" color="#6C5CE7" size={64} />
                <GarmentSvg shape="heels" color="#F4A6C0" size={64} />
              </div>
            }
          />
          <BrowseCard
            href="/fashion/lenders"
            title="Browse by Lender"
            body="Find students with your size and style, and rent from the same closet again and again."
            cta="Explore Lenders"
            art={
              <div className="flex h-20 items-end -space-x-3">
                {closets.slice(0, 3).map((c) => {
                  const o = userById(s, c.ownerId)!;
                  return <Avatar key={c.id} name={o.name} color={o.avatarColor} size={60} className="ring-4 ring-white" />;
                })}
              </div>
            }
          />
        </div>
      </div>

      <section className="container-x mt-10">
        <SectionHeader eyebrow="Shortcut" title="Browse by Occasion" />
        <div className="flex flex-wrap gap-2.5">
          {OCCASIONS.map((o) => {
            const n = items.filter((i) => i.occasions.includes(o.id)).length;
            return (
              <Link
                key={o.id}
                href={`/fashion/browse?occasion=${o.id}`}
                className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm shadow-sm transition hover:border-brand-300"
              >
                {o.label}
                <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand">{n}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-x mt-12">
        <SectionHeader eyebrow="Just listed" title="New outfits to rent" right={<SeeAll href="/fashion/browse" />} />
        <div className="scroll-x -mx-4 px-4 md:mx-0 md:px-0">
          {newest.map((it) => (
            <OutfitCard key={it.id} item={it} className="w-[220px] flex-none md:w-[248px]" />
          ))}
        </div>
      </section>

      <section className="container-x mt-10">
        <SectionHeader eyebrow="Convo season" title="Popular for convocation" right={<SeeAll href="/fashion/browse?occasion=convocation" />} />
        <div className="scroll-x -mx-4 px-4 md:mx-0 md:px-0">
          {convo.map((it) => (
            <OutfitCard key={it.id} item={it} className="w-[220px] flex-none md:w-[248px]" />
          ))}
        </div>
      </section>

      <section className="container-x mt-10">
        <SectionHeader eyebrow="Student closets" title="Lenders near you" right={<SeeAll href="/fashion/lenders">All lenders</SeeAll>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {closets.slice(0, 3).map((c) => {
            const o = userById(s, c.ownerId)!;
            const n = items.filter((i) => i.closetId === c.id).length;
            return (
              <Link key={c.id} href={`/fashion/lenders/${c.id}`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5">
                <Avatar name={o.name} color={o.avatarColor} size={52} />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{c.name}</p>
                  <p className="text-xs text-muted">
                    {college(c.college).name} · ★ {c.rating} · {n} listing{n === 1 ? "" : "s"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-x mt-10">
        <div className="card flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand">
            <Icon name="sparkle" size={22} />
          </span>
          <div className="flex-1">
            <p className="font-semibold">AI virtual try-on</p>
            <p className="text-sm text-muted">See an outfit on a photo of yourself before you rent. Planned for a future version.</p>
          </div>
          <ComingSoonButton feature="AI virtual try-on" note="Listed as future work in the report. Not part of this prototype.">
            Learn more
          </ComingSoonButton>
        </div>
      </section>
    </>
  );
}

function BrowseCard({ href, title, body, cta, art }: { href: string; title: string; body: string; cta: string; art: React.ReactNode }) {
  return (
    <div className="card p-6 md:p-8">
      {art}
      <h2 className="mt-5 text-xl font-semibold">{title}</h2>
      <p className="mt-1.5 text-sm text-muted">{body}</p>
      <Link href={href} className="btn-primary mt-5">
        {cta}
      </Link>
    </div>
  );
}
