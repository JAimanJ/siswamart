"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PreorderBatch, Promo } from "@/data/types";
import { useDemo } from "@/lib/store";
import { reserveBatch } from "@/lib/actions";
import {
  college,
  isLateNight,
  isSoldOut,
  locationOf,
  nowOf,
  openShops,
  proximity,
  sessionUser,
  shopById,
  shopStatus,
  usuals,
} from "@/lib/derive";
import { fmtDayTime, parse } from "@/lib/time";
import { ShopTabs } from "@/components/ShopTabs";
import { Hero, HeroPill, MenuItemCard, ShopCard, UsualCard } from "@/components/food/cards";
import { CartBar, useAddToCart } from "@/components/food/cart-ui";
import { EmptyState, SeeAll, SectionHeader } from "@/components/ui/bits";
import { Emoji, EmojiTile } from "@/components/ui/Emoji";
import { Icon } from "@/components/ui/Icon";
import { ComingSoonButton, Modal, toast } from "@/components/ui/overlay";

type Quick = "open" | "near" | "budget" | "late" | "preorder";

export default function FoodHome() {
  const s = useDemo();
  const me = sessionUser(s)!;
  const loc = locationOf(s, me);
  const now = nowOf(s);
  const [q, setQ] = useState("");
  const [quick, setQuick] = useState<Quick | null>(null);
  const [lateOnly, setLateOnly] = useState(false);
  const [reserve, setReserve] = useState<PreorderBatch | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const { add, modal } = useAddToCart();

  const open = openShops(s, now);
  const near = (sh: { college: typeof loc.college; block: string }) => proximity(sh.college, sh.block, loc).near;
  const byNear = <T extends { college: typeof loc.college; block: string }>(a: T, b: T) =>
    proximity(a.college, a.block, loc).rank - proximity(b.college, b.block, loc).rank;

  const budgetItems = s.menuItems
    .filter((i) => i.price <= 5 && !i.unit && !isSoldOut(i))
    .filter((i) => open.some((o) => o.id === i.shopId))
    .sort((a, b) => a.price - b.price);

  const counts: Record<Quick, number> = {
    open: open.length,
    near: open.filter(near).length,
    budget: budgetItems.length,
    late: open.filter(isLateNight).length,
    preorder: s.batches.filter((b) => parse(b.cutoffAt) > now && b.slotsTaken < b.slots).length,
  };

  const hour = now.getHours();
  const greet = hour >= 18 || hour < 4 ? "lapar malam ni?" : hour < 11 ? "dah sarapan?" : "lapar tengah hari ni?";
  const myUsuals = usuals(s, me.id);
  const nearOpen = [...open].filter((sh) => !lateOnly || isLateNight(sh)).sort(byNear);

  const term = q.trim().toLowerCase();
  const showResults = !!term || !!quick;
  const matchShops = s.shops
    .filter((sh) => {
      if (quick === "open") return open.includes(sh);
      if (quick === "near") return open.includes(sh) && near(sh);
      if (quick === "late") return open.includes(sh) && isLateNight(sh);
      if (quick === "budget" || quick === "preorder") return false;
      return true;
    })
    .filter((sh) => !term || `${sh.name} ${sh.description} ${sh.kind} ${sh.cardLine}`.toLowerCase().includes(term))
    .sort(byNear);
  const matchItems = (quick === "budget" ? budgetItems : quick ? [] : s.menuItems).filter(
    (i) => !term || i.name.toLowerCase().includes(term) || shopById(s, i.shopId)!.name.toLowerCase().includes(term),
  );
  const matchBatches = quick === "preorder" || (term && "pre-order preorder cake birthday".includes(term)) ? s.batches : [];

  const pick = (k: Quick) => {
    setQuick((cur) => (cur === k ? null : k));
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  return (
    <>
      <title>Food & Services · SiswaMart by SiswaHub</title>
      <ShopTabs active="food" />
      <div className="mt-4">
        <Hero
          eyebrow={`SiswaMart · ${college(loc.college).name} · UiTM Shah Alam`}
          title={
            <>
              Hi {me.name}, {greet}
            </>
          }
          sub={
            <>
              {open.filter((o) => o.college === loc.college).length} shops open now in {college(loc.college).name}. Search, or tap a
              quick filter.
            </>
          }
        >
          <form
            className="mt-6 flex max-w-[620px] items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-[0_10px_30px_rgb(30_30_45/0.15)]"
            onSubmit={(e) => {
              e.preventDefault();
              resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            role="search"
          >
            <Icon name="search" size={19} className="text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari di SiswaMart… ramen, air mineral, print"
              aria-label="Search food and services"
              className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
            />
            {q && (
              <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="text-muted">
                <Icon name="x" size={18} />
              </button>
            )}
          </form>
          <div className="no-scrollbar -mx-4 mt-5 flex gap-2.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            <HeroPill label="Open now" count={counts.open} onClick={() => pick("open")} active={quick === "open"} />
            <HeroPill label={`Near Blok ${loc.block}`} count={counts.near} onClick={() => pick("near")} active={quick === "near"} />
            <HeroPill label="Bajet RM5" count={counts.budget} onClick={() => pick("budget")} active={quick === "budget"} />
            <HeroPill label="Buka lewat" count={counts.late} onClick={() => pick("late")} active={quick === "late"} />
            <HeroPill label="Pre-order" count={counts.preorder} onClick={() => pick("preorder")} active={quick === "preorder"} />
          </div>
        </Hero>
      </div>

      {/* Search / quick filter results */}
      <div ref={resultsRef} className="scroll-mt-28" />
      {showResults && (
        <section className="container-x mt-8">
          <div className="card p-5 md:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Results</p>
                <h2 className="mt-1 text-xl font-semibold">
                  {quick
                    ? { open: "Open now", near: `Near Blok ${loc.block}`, budget: "Bajet RM5", late: "Buka lewat · after midnight", preorder: "Pre-order" }[quick]
                    : "Search"}
                  {term && <span className="text-muted"> · “{q.trim()}”</span>}
                </h2>
              </div>
              <button
                className="btn-white"
                onClick={() => {
                  setQ("");
                  setQuick(null);
                }}
              >
                <Icon name="x" size={15} /> Clear
              </button>
            </div>
            {matchShops.length + matchItems.length + matchBatches.length === 0 ? (
              <EmptyState emoji="bowl-spoon" title="Nothing matches" body="Try another word, or clear the filter to see every shop." className="border-dashed shadow-none" />
            ) : (
              <div className="space-y-6">
                {matchShops.length > 0 && (
                  <div>
                    <p className="mb-3 text-sm font-semibold text-muted">Shops · {matchShops.length}</p>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {matchShops.map((sh) => (
                        <ShopCard key={sh.id} shop={sh} />
                      ))}
                    </div>
                  </div>
                )}
                {matchItems.length > 0 && (
                  <div>
                    <p className="mb-3 text-sm font-semibold text-muted">Items · {matchItems.length}</p>
                    <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
                      {matchItems.slice(0, 16).map((it) => (
                        <MenuItemCard
                          key={it.id}
                          item={it}
                          showShop
                          inOrder={0}
                          canOrder={shopStatus(s, shopById(s, it.shopId)!).canOrder}
                          onAdd={() => add(it.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {matchBatches.length > 0 && <Batches batches={matchBatches} onReserve={setReserve} />}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Your usuals */}
      <section className="container-x mt-10">
        <SectionHeader eyebrow="Order again" title="Your usuals" right={<SeeAll href="/orders">Order history</SeeAll>} />
        {myUsuals.length ? (
          <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
            {myUsuals.map((o) => (
              <UsualCard key={o.id} order={o} />
            ))}
          </div>
        ) : (
          <EmptyState emoji="takeout" title="No usuals yet" body="Your last order from each shop shows up here, so you can order it again in one tap." />
        )}
      </section>

      {/* Open now */}
      <section className="container-x mt-12">
        <SectionHeader
          eyebrow="Live now"
          title={<>Open Now near Blok {loc.block}</>}
          right={
            <div className="flex items-center gap-3">
              <button
                onClick={() => setLateOnly((v) => !v)}
                aria-pressed={lateOnly}
                className={`rounded-full border px-4 py-2 text-[13px] font-medium transition ${
                  lateOnly ? "border-brand bg-brand text-white" : "border-line bg-white text-ink-2 hover:border-brand-300"
                }`}
              >
                Buka lewat · after midnight
              </button>
              <button onClick={() => pick("open")} className="hidden items-center gap-1 text-sm font-semibold text-brand hover:underline sm:inline-flex">
                View all open <Icon name="arrow-right" size={14} />
              </button>
            </div>
          }
        />
        {nearOpen.length ? (
          <div className="scroll-x -mx-4 px-4 md:mx-0 md:px-0">
            {nearOpen.map((sh) => (
              <ShopCard key={sh.id} shop={sh} className="w-[270px] flex-none md:w-[300px]" />
            ))}
          </div>
        ) : (
          <EmptyState
            emoji="moon"
            title={lateOnly ? "No late-night shops open" : "Everyone's closed right now"}
            body="Most night shops open after 7 PM. Check “All shops” below for opening hours."
          />
        )}
      </section>

      {/* Promo carousel */}
      <section className="container-x mt-10">
        <PromoCarousel promos={s.promos} onReserve={(id) => setReserve(s.batches.find((b) => b.id === id) ?? null)} />
      </section>

      {/* Budget */}
      <section className="container-x mt-12">
        <SectionHeader eyebrow="Bajet RM5" title="Under RM5 tonight" right={<span className="text-[13px] text-muted">Cheapest first · open shops only</span>} />
        {budgetItems.length ? (
          <div className="rounded-[24px] border border-line bg-white/60 p-3 md:p-4">
            <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {budgetItems.slice(0, 8).map((it) => (
                <MenuItemCard
                  key={it.id}
                  item={it}
                  showShop
                  inOrder={0}
                  canOrder={shopStatus(s, shopById(s, it.shopId)!).canOrder}
                  onAdd={() => add(it.id)}
                />
              ))}
            </div>
          </div>
        ) : (
          <EmptyState emoji="money" title="No budget picks right now" body="Budget items show up when shops are open." />
        )}
      </section>

      {/* Pre-order batches */}
      <section className="container-x mt-12">
        <SectionHeader eyebrow="Pre-order" title="Pre-order Batches" right={<span className="text-[13px] text-muted">Reserve a slot before the cut-off</span>} />
        <Batches batches={s.batches} onReserve={setReserve} />
      </section>

      {/* Planned (P2) */}
      <section className="container-x mt-12">
        <SectionHeader eyebrow="Coming soon" title="More ways to order" />
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { emoji: "bento", title: "Kongsi Order", body: "Group order with your blockmates: one order request, split the COD fee.", note: "Group ordering (Kongsi Order) is planned (P2). It isn't part of this prototype." },
            { emoji: "printer", title: "Quick Print", body: "Upload a PDF and compare printing prices from sellers near your block.", note: "Quick Print and printing price compare are planned (P2). For now, order from Print & Scan by Hana and add your PDF note." },
          ].map((c) => (
            <div key={c.title} className="card flex items-center gap-4 p-5">
              <EmojiTile name={c.emoji} size={52} tint="#F3F1FE" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{c.title}</p>
                <p className="text-sm text-muted">{c.body}</p>
              </div>
              <ComingSoonButton feature={c.title} note={c.note}>
                Preview
              </ComingSoonButton>
            </div>
          ))}
        </div>
      </section>

      {/* All shops */}
      <section className="container-x mt-12">
        <SectionHeader eyebrow="Directory" title="All shops" right={<span className="text-[13px] text-muted">{s.shops.length} student shops · 3 colleges</span>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...s.shops]
            .sort((a, b) => Number(shopStatus(s, b, now).state === "open") - Number(shopStatus(s, a, now).state === "open") || byNear(a, b))
            .map((sh) => (
              <ShopCard key={sh.id} shop={sh} />
            ))}
        </div>
      </section>

      <ReserveModal batch={reserve} onClose={() => setReserve(null)} />
      {modal}
      <CartBar />
    </>
  );
}

function Batches({ batches, onReserve }: { batches: PreorderBatch[]; onReserve: (b: PreorderBatch) => void }) {
  const s = useDemo();
  const me = sessionUser(s)!;
  const now = nowOf(s);
  if (!batches.length) return <EmptyState emoji="cake" title="No pre-order batches right now" />;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {batches.map((b) => {
        const shop = shopById(s, b.shopId)!;
        const closed = parse(b.cutoffAt) <= now;
        const full = b.slotsTaken >= b.slots;
        const mine = b.reservedBy.includes(me.id);
        return (
          <div key={b.id} className="card flex items-center gap-4 p-5">
            <EmojiTile name={b.emoji} size={56} tint="#FCE4EC" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{shop.name}</p>
              <p className="text-sm text-ink-2">{b.title}</p>
              <p className="mt-1 text-xs text-muted">
                Delivery {fmtDayTime(b.deliveryAt)} · Cut-off {fmtDayTime(b.cutoffAt)}
              </p>
              <p className="mt-1 text-xs font-semibold text-seller">
                {b.slots - b.slotsTaken} of {b.slots} slots left · from RM{b.priceFrom}
              </p>
            </div>
            {mine ? (
              <span className="pill bg-ok-bg text-ok">Reserved</span>
            ) : (
              <button className="btn-primary shrink-0" disabled={closed || full} onClick={() => onReserve(b)}>
                {closed ? "Closed" : full ? "Full" : "Reserve"}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ReserveModal({ batch, onClose }: { batch: PreorderBatch | null; onClose: () => void }) {
  const s = useDemo();
  if (!batch) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const shop = shopById(s, batch.shopId)!;
  const me = sessionUser(s)!;
  const mine = batch.reservedBy.includes(me.id);
  return (
    <Modal open onClose={onClose} labelledBy="reserve-title">
      <div className="p-6 pt-8">
        <div className="flex items-center gap-3">
          <EmojiTile name={batch.emoji} size={52} tint="#FCE4EC" />
          <div>
            <p className="eyebrow text-seller">Pre-order batch</p>
            <h2 id="reserve-title" className="text-lg font-semibold">
              {batch.title}
            </h2>
          </div>
        </div>
        <dl className="mt-5 space-y-2 text-sm">
          {[
            ["Seller", `${shop.name} · Blok ${shop.block}`],
            ["Delivery", fmtDayTime(batch.deliveryAt)],
            ["Order cut-off", fmtDayTime(batch.cutoffAt)],
            ["Price", `from RM${batch.priceFrom}, final price set by the seller`],
            ["Slots left", `${batch.slots - batch.slotsTaken} of ${batch.slots}`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 rounded-xl bg-brand-50 px-3 py-2 text-xs text-ink-2">
          Reserving holds a slot. The seller confirms the flavour and price with you, and you pay them directly.
        </p>
        <button
          className="btn-primary mt-6 w-full"
          disabled={mine}
          onClick={() => {
            if (reserveBatch(batch.id)) toast("Slot reserved. The seller will confirm.");
            onClose();
          }}
        >
          {mine ? "Already reserved" : "Reserve a slot"}
        </button>
      </div>
    </Modal>
  );
}

function PromoCarousel({ promos, onReserve }: { promos: Promo[]; onReserve: (batchId: string) => void }) {
  const [i, setI] = useState(promos.length - 1);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % promos.length), 7000);
    return () => clearInterval(t);
  }, [paused, promos.length]);
  const p = promos[i];
  const isPreorder = p.href.includes("preorder=");
  const cta = isPreorder ? (
    <button onClick={() => onReserve(p.href.split("preorder=")[1])} className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-ink shadow-sm">
      {p.cta}
    </button>
  ) : (
    <Link href={p.href} className="inline-block rounded-xl bg-white px-5 py-3 text-sm font-semibold text-ink shadow-sm">
      {p.cta}
    </Link>
  );
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
      <div key={p.id} className="anim-fade relative overflow-hidden rounded-[24px] px-6 py-7 text-white md:px-12 md:py-10" style={{ background: p.gradient }}>
        <div className="pointer-events-none absolute right-[-60px] bottom-[-120px] size-[340px] rounded-full border-[40px] border-white/10" />
        <div className="pointer-events-none absolute top-[-60px] right-[-30px] size-[220px] rounded-full bg-white/10" />
        <div className="relative flex items-center gap-6">
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-white/25 px-3 py-1 text-xs font-semibold">{p.tag}</span>
            <h3 className="mt-4 text-[24px] leading-tight font-bold tracking-tight md:text-[34px]">{p.title}</h3>
            <p className="mt-1.5 text-sm text-white/90">{p.sub}</p>
            <p className="mt-2 flex items-center gap-1.5 text-[13px] text-white/90">
              {p.shopId && <ShopEmoji shopId={p.shopId} />} {p.meta}
            </p>
            <div className="mt-5">{cta}</div>
          </div>
          {p.price && (
            <div className="hidden size-[150px] shrink-0 flex-col items-center justify-center rounded-full bg-white text-ink shadow-[0_14px_34px_rgb(0_0_0/0.15)] sm:flex md:size-[180px]">
              <span className="text-xs text-muted">{p.priceLabel}</span>
              <span className="text-[30px] font-bold tracking-tight md:text-[36px]">{p.price}</span>
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-center gap-4">
        <button onClick={() => setI((i - 1 + promos.length) % promos.length)} aria-label="Previous promotion" className="text-ink-2">
          <Icon name="chevron-left" />
        </button>
        <div className="flex gap-1.5">
          {promos.map((x, j) => (
            <button
              key={x.id}
              onClick={() => setI(j)}
              aria-label={`Promotion ${j + 1}`}
              aria-current={j === i}
              className={`h-2 rounded-full transition-all ${j === i ? "w-8 bg-brand" : "w-2 bg-brand-200"}`}
            />
          ))}
        </div>
        <button onClick={() => setI((i + 1) % promos.length)} aria-label="Next promotion" className="text-ink-2">
          <Icon name="chevron-right" />
        </button>
      </div>
    </div>
  );
}

function ShopEmoji({ shopId }: { shopId: string }) {
  const s = useDemo();
  const sh = shopById(s, shopId);
  return sh ? <Emoji name={sh.emoji} size={16} /> : null;
}
