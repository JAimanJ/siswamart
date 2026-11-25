"use client";

import Link from "next/link";
import { useDemo } from "@/lib/store";
import { activeItems, college, locationOf, openShops, proximity, sessionUser } from "@/lib/derive";
import { Hero, HeroPill, ShopCard } from "@/components/food/cards";
import { OutfitCard } from "@/components/fashion/OutfitCard";
import { VerifyBanner } from "@/components/VerifyBanner";
import { SeeAll, SectionHeader } from "@/components/ui/bits";
import { GarmentSvg } from "@/components/fashion/GarmentArt";
import { Emoji } from "@/components/ui/Emoji";

export default function HubHome() {
  const s = useDemo();
  const me = sessionUser(s)!;
  const loc = locationOf(s, me);
  const open = openShops(s);
  const items = activeItems(s);
  const lenders = new Set(items.map((i) => i.closetId)).size;
  const newest = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const nearOpen = [...open].sort(
    (a, b) => proximity(a.college, a.block, loc).rank - proximity(b.college, b.block, loc).rank,
  );

  return (
    <>
      <title>Home · SiswaMart by SiswaHub</title>
      <Hero
        eyebrow="SiswaHub · UiTM Shah Alam"
        title={<>Hi {me.name} — rent it, sell it, style it.</>}
        sub={
          <>
            By students, for students. Food, services and fashion rentals from {college(loc.college).name} and nearby
            colleges.
          </>
        }
      >
        <div className="no-scrollbar -mx-4 mt-6 flex gap-2.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          <HeroPill label="Food shops open" count={open.length} />
          <HeroPill label="Outfits to rent" count={items.length} />
          <HeroPill label="Student lenders" count={lenders} />
        </div>
      </Hero>

      <div className="container-x mt-6 space-y-6 md:mt-8">
        <VerifyBanner text="Verify your UiTM student email and location to rent or lend. Browsing is open to everyone." />

        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          <EntryCard
            href="/fashion"
            tag="New"
            title="Fashion Rental"
            body="Rent clothing and accessories from fellow UiTM students for convo, presentations and events."
            gradient="linear-gradient(125deg,#A66CF0 0%,#D266C6 55%,#EE6A9A 100%)"
            art={
              <div className="flex items-end gap-1">
                <GarmentSvg shape="kurung" color="#F5EFFF" size={78} />
                <GarmentSvg shape="hijab" color="#FFE3EE" size={64} />
              </div>
            }
          />
          <EntryCard
            href="/food"
            tag={`${open.length} open now`}
            title="Food Marketplace"
            body="Discover food and drinks sold by students in your college. Order, then pick up or COD to your block."
            gradient="linear-gradient(125deg,#6556E3 0%,#7B6CF0 60%,#9C90F7 100%)"
            art={
              <div className="flex items-end gap-1">
                <Emoji name="ramen" size={64} />
                <Emoji name="bubble-tea" size={52} />
              </div>
            }
          />
        </div>
      </div>

      <section className="container-x mt-12">
        <SectionHeader eyebrow="Fashion rental" title="New outfits to rent" right={<SeeAll href="/fashion/browse" />} />
        <div className="scroll-x -mx-4 px-4 md:mx-0 md:px-0">
          {newest.map((it) => (
            <OutfitCard key={it.id} item={it} className="w-[220px] flex-none md:w-[248px]" />
          ))}
        </div>
      </section>

      <section className="container-x mt-10">
        <SectionHeader
          eyebrow="Food & services"
          title={<>Open now near Blok {loc.block}</>}
          right={<SeeAll href="/food">View all open</SeeAll>}
        />
        {nearOpen.length ? (
          <div className="scroll-x -mx-4 px-4 md:mx-0 md:px-0">
            {nearOpen.map((sh) => (
              <ShopCard key={sh.id} shop={sh} className="w-[270px] flex-none md:w-[300px]" />
            ))}
          </div>
        ) : (
          <p className="card px-5 py-8 text-center text-sm text-muted">No shops are open right now. Most night shops open after 7 PM.</p>
        )}
      </section>
    </>
  );
}

function EntryCard({
  href,
  tag,
  title,
  body,
  gradient,
  art,
}: {
  href: string;
  tag: string;
  title: string;
  body: string;
  gradient: string;
  art: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group relative block overflow-hidden rounded-[24px] p-6 text-white shadow-[0_14px_34px_rgb(108_92_231/0.22)] transition hover:-translate-y-0.5 md:p-8"
      style={{ background: gradient }}
    >
      <div className="pointer-events-none absolute top-[-70px] right-[-50px] size-[260px] rounded-full bg-white/12" />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-white/25 px-3 py-1 text-xs font-semibold">{tag}</span>
          <h2 className="mt-4 text-[28px] leading-tight font-bold tracking-tight md:text-[34px]">{title}</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/85">{body}</p>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-ink transition group-hover:gap-2.5">
            Explore →
          </span>
        </div>
        <div className="hidden shrink-0 self-end sm:block">{art}</div>
      </div>
    </Link>
  );
}
