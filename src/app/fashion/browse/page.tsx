"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { CategoryId, CollegeId, OccasionId } from "@/data/types";
import { CATEGORIES, OCCASIONS, categoryLabel, occasionLabel } from "@/data/catalog";
import { COLLEGES } from "@/data/seed";
import { useDemo } from "@/lib/store";
import { activeItems, closetById } from "@/lib/derive";
import { isOutToday } from "@/lib/fashion";
import { ShopTabs } from "@/components/ShopTabs";
import { OutfitCard } from "@/components/fashion/OutfitCard";
import { GarmentSvg } from "@/components/fashion/GarmentArt";
import { EmptyState } from "@/components/ui/bits";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/overlay";

type Sort = "newest" | "low" | "high" | "popular";
type Filters = { q: string; size: string; min: string; max: string; college: CollegeId | "all"; availableOnly: boolean; occasion: OccasionId | "" };

export default function BrowseRoute() {
  return (
    <Suspense>
      <Browse />
    </Suspense>
  );
}

function Browse() {
  const s = useDemo();
  const params = useSearchParams();
  const router = useRouter();
  const category = (params.get("category") ?? "") as CategoryId | "";
  const [sort, setSort] = useState<Sort>("newest");
  const [f, setF] = useState<Filters>(() => ({
    q: params.get("q") ?? "",
    size: "",
    min: "",
    max: "",
    college: "all",
    availableOnly: false,
    occasion: (params.get("occasion") ?? "") as OccasionId | "",
  }));
  const [sheet, setSheet] = useState(false);
  const set = (patch: Partial<Filters>) => setF((x) => ({ ...x, ...patch }));

  const all = activeItems(s);
  const sizes = [...new Set(all.map((i) => i.size))];
  const term = f.q.trim().toLowerCase();
  const min = Number(f.min) || 0;
  const max = Number(f.max) || Infinity;
  const list = all
    .filter((i) => !category || i.category === category)
    .filter((i) => !f.occasion || i.occasions.includes(f.occasion))
    .filter((i) => !f.size || i.size === f.size)
    .filter((i) => i.pricePerDay >= min && i.pricePerDay <= max)
    .filter((i) => f.college === "all" || closetById(s, i.closetId)?.college === f.college)
    .filter((i) => !f.availableOnly || !isOutToday(s, i))
    .filter((i) => !term || `${i.title} ${i.colour} ${i.description} ${categoryLabel(i.category)}`.toLowerCase().includes(term))
    .sort((a, b) =>
      sort === "low" ? a.pricePerDay - b.pricePerDay : sort === "high" ? b.pricePerDay - a.pricePerDay : sort === "popular" ? b.popularity - a.popularity : b.createdAt.localeCompare(a.createdAt),
    );
  const activeCount = [f.q, f.size, f.min, f.max, f.college !== "all", f.availableOnly, f.occasion].filter(Boolean).length;
  const title = category ? categoryLabel(category) : f.occasion ? occasionLabel(f.occasion) : "All categories";

  const setCategory = (c: CategoryId | "") => {
    const p = new URLSearchParams(params.toString());
    if (c) p.set("category", c);
    else p.delete("category");
    router.replace(`/fashion/browse${p.size ? `?${p}` : ""}`, { scroll: false });
  };

  const filterPanel = (
    <div className="space-y-5">
      <Group label="Search">
        <input className="input" placeholder="Item name or keyword" value={f.q} onChange={(e) => set({ q: e.target.value })} />
      </Group>
      <Group label="Size (fixed per item)">
        <Chips options={[["", "Any size"], ...sizes.map((x) => [x, x] as [string, string])]} value={f.size} onChange={(v) => set({ size: v })} />
      </Group>
      <Group label="Price per day (RM)">
        <div className="flex items-center gap-2">
          <input className="input" inputMode="numeric" placeholder="Min" value={f.min} onChange={(e) => set({ min: e.target.value.replace(/\D/g, "") })} aria-label="Minimum price" />
          <span className="text-muted">–</span>
          <input className="input" inputMode="numeric" placeholder="Max" value={f.max} onChange={(e) => set({ max: e.target.value.replace(/\D/g, "") })} aria-label="Maximum price" />
        </div>
      </Group>
      <Group label="Pickup college">
        <Chips
          options={[["all", "All"], ...COLLEGES.map((c) => [c.id, c.short] as [string, string])]}
          value={f.college}
          onChange={(v) => set({ college: v as Filters["college"] })}
        />
      </Group>
      <Group label="Occasion">
        <select className="input" value={f.occasion} onChange={(e) => set({ occasion: e.target.value as Filters["occasion"] })}>
          <option value="">Any occasion</option>
          {OCCASIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </Group>
      <label className="flex items-center gap-2.5 text-sm">
        <input type="checkbox" className="size-5 accent-[#6C5CE7]" checked={f.availableOnly} onChange={(e) => set({ availableOnly: e.target.checked })} />
        Available today only
      </label>
      {activeCount > 0 && (
        <button className="text-sm font-semibold text-brand" onClick={() => setF({ q: "", size: "", min: "", max: "", college: "all", availableOnly: false, occasion: "" })}>
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <>
      <title>{`${title} · Fashion Rental · SiswaMart`}</title>
      <ShopTabs active="fashion" />
      <div className="container-x mt-6">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/fashion" className="rounded-xl bg-white px-3 py-2 text-sm font-medium shadow-sm">
            ← Fashion Rental
          </Link>
          <span className="eyebrow">Browse by category</span>
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] leading-tight font-semibold tracking-tight md:text-[34px]">{title}</h1>
            <p className="mt-1 text-sm text-muted">{list.length} item{list.length === 1 ? "" : "s"} · one physical item per listing, one fixed size each</p>
          </div>
          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
            <span className="text-sm font-medium">Sort</span>
            {(
              [
                ["newest", "Newest"],
                ["low", "Lowest price"],
                ["high", "Highest price"],
                ["popular", "Popularity"],
              ] as [Sort, string][]
            ).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setSort(k)}
                aria-pressed={sort === k}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${sort === k ? "bg-brand text-white" : "border border-line bg-white hover:border-brand-300"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="scroll-x mt-5 -mx-4 px-4 md:mx-0 md:px-0">
          <CategoryTile label="All" count={all.length} active={!category} onClick={() => setCategory("")} icon={<Icon name="sparkle" size={26} filled />} />
          {CATEGORIES.map((c) => (
            <CategoryTile
              key={c.id}
              label={c.label}
              count={all.filter((i) => i.category === c.id).length}
              active={category === c.id}
              onClick={() => setCategory(c.id)}
              icon={<GarmentSvg shape={c.shape} color={category === c.id ? "#FFFFFF" : "#6C5CE7"} size={34} />}
            />
          ))}
        </div>

        <div className="mt-5 flex gap-6">
          <aside className="card hidden w-[300px] shrink-0 self-start p-5 lg:block">{filterPanel}</aside>
          <div className="min-w-0 flex-1">
            <button className="btn-white mb-4 lg:hidden" onClick={() => setSheet(true)}>
              <Icon name="filter" size={16} /> Filters{activeCount ? ` · ${activeCount}` : ""}
            </button>
            {list.length ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-3">
                {list.map((it) => (
                  <OutfitCard key={it.id} item={it} />
                ))}
              </div>
            ) : (
              <EmptyState
                emoji="dress"
                title="No outfits match"
                body={category && !all.some((i) => i.category === category) ? `No ${categoryLabel(category).toLowerCase()} listed yet. Lenders add new items every week.` : "Try another size, a wider price range or a different college."}
                action={
                  <button className="btn-primary" onClick={() => { setF({ q: "", size: "", min: "", max: "", college: "all", availableOnly: false, occasion: "" }); setCategory(""); }}>
                    Show everything
                  </button>
                }
              />
            )}
          </div>
        </div>
      </div>

      <Modal open={sheet} onClose={() => setSheet(false)} labelledBy="filters-title">
        <div className="p-6 pt-7">
          <h2 id="filters-title" className="mb-5 text-lg font-semibold">
            Filters
          </h2>
          {filterPanel}
          <button className="btn-primary mt-6 w-full" onClick={() => setSheet(false)}>
            Show {list.length} item{list.length === 1 ? "" : "s"}
          </button>
        </div>
      </Modal>
    </>
  );
}

function CategoryTile({ label, count, active, onClick, icon }: { label: string; count: number; active: boolean; onClick: () => void; icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-[124px] w-[112px] flex-none flex-col items-center justify-center gap-1.5 rounded-[18px] px-2 text-center transition md:w-[124px] ${
        active ? "bg-brand text-white shadow-[var(--shadow-btn)]" : "border border-line bg-white text-ink hover:border-brand-300"
      }`}
    >
      <span className={active ? "text-white" : "text-brand"}>{icon}</span>
      <span className="text-xs leading-tight font-semibold">{label}</span>
      <span className={`text-xs ${active ? "text-white/85" : "text-muted"}`}>{count}</span>
    </button>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line pb-5 last:border-0">
      <p className="mb-2.5 text-sm font-semibold">{label}</p>
      {children}
    </div>
  );
}

function Chips({ options, value, onChange }: { options: [string, string][]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([v, l]) => (
        <button
          key={v || "any"}
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className={`rounded-full px-3.5 py-2 text-sm transition ${value === v ? "bg-brand font-semibold text-white" : "border border-line bg-white hover:border-brand-300"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
