"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { categoryLabel, occasionLabel } from "@/data/catalog";
import { useDemo } from "@/lib/store";
import { activeItems, college, shopById, shopStatus, userById } from "@/lib/derive";
import { MenuItemCard, ShopCard } from "@/components/food/cards";
import { OutfitCard } from "@/components/fashion/OutfitCard";
import { CartBar, useAddToCart } from "@/components/food/cart-ui";
import { Avatar, EmptyState } from "@/components/ui/bits";
import { Icon } from "@/components/ui/Icon";

export default function SearchRoute() {
  return (
    <Suspense>
      <SearchPage />
    </Suspense>
  );
}

const SUGGESTIONS = ["ramen", "air mineral", "print", "baju kurung", "blazer", "convocation", "teh ais"];

function SearchPage() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const [draft, setDraft] = useState(q);
  const s = useDemo();
  const { add, modal } = useAddToCart();
  const term = q.trim().toLowerCase();
  const has = (txt: string) => txt.toLowerCase().includes(term);

  const shops = term ? s.shops.filter((sh) => has(`${sh.name} ${sh.description} ${sh.kind} ${sh.cardLine}`)) : [];
  const menu = term ? s.menuItems.filter((i) => has(`${i.name} ${shopById(s, i.shopId)?.name}`)) : [];
  const outfits = term
    ? activeItems(s).filter((i) =>
        has(`${i.title} ${i.colour} ${categoryLabel(i.category)} ${i.occasions.map(occasionLabel).join(" ")} ${i.description}`),
      )
    : [];
  const closets = term ? s.closets.filter((c) => has(`${c.name} ${c.bio} ${userById(s, c.ownerId)?.name}`)) : [];
  const total = shops.length + menu.length + outfits.length + closets.length;

  const go = (v: string) => {
    setDraft(v);
    router.replace(v.trim() ? `/search?q=${encodeURIComponent(v.trim())}` : "/search");
  };

  return (
    <div className="container-x mt-6 md:mt-8">
      <title>Search · SiswaMart by SiswaHub</title>
      <p className="eyebrow">Search</p>
      <h1 className="mt-1 text-[28px] font-semibold tracking-tight">Cari di SiswaMart</h1>
      <form
        role="search"
        className="mt-4 flex max-w-2xl items-center gap-3 rounded-2xl border border-line bg-white px-5 py-3.5 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          go(draft);
        }}
      >
        <Icon name="search" size={19} className="text-muted" />
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Food, outfits, shops or lenders…"
          aria-label="Search SiswaMart"
          className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted"
        />
        <button className="btn-primary px-4 py-2">Search</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((t) => (
          <button key={t} onClick={() => go(t)} className="rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-ink-2 shadow-sm hover:text-brand">
            {t}
          </button>
        ))}
      </div>

      {!term ? (
        <p className="mt-8 text-sm text-muted">Search across food, services, outfits and student lenders.</p>
      ) : total === 0 ? (
        <EmptyState className="mt-8" emoji="bowl-spoon" title={`No results for “${q}”`} body="Try a shorter word, like “ramen”, “kurung” or “print”." />
      ) : (
        <div className="mt-8 space-y-10">
          <p className="text-sm text-muted">
            {total} result{total > 1 ? "s" : ""} for “{q}”
          </p>
          {shops.length > 0 && (
            <Group title="Shops" count={shops.length}>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {shops.map((sh) => (
                  <ShopCard key={sh.id} shop={sh} />
                ))}
              </div>
            </Group>
          )}
          {menu.length > 0 && (
            <Group title="Food & services" count={menu.length}>
              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
                {menu.map((it) => (
                  <MenuItemCard key={it.id} item={it} showShop inOrder={0} canOrder={shopStatus(s, shopById(s, it.shopId)!).canOrder} onAdd={() => add(it.id)} />
                ))}
              </div>
            </Group>
          )}
          {outfits.length > 0 && (
            <Group title="Outfits to rent" count={outfits.length}>
              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
                {outfits.map((it) => (
                  <OutfitCard key={it.id} item={it} />
                ))}
              </div>
            </Group>
          )}
          {closets.length > 0 && (
            <Group title="Lenders" count={closets.length}>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {closets.map((c) => {
                  const o = userById(s, c.ownerId)!;
                  return (
                    <Link key={c.id} href={`/fashion/lenders/${c.id}`} className="card flex items-center gap-3 p-4">
                      <Avatar name={o.name} color={o.avatarColor} size={40} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{c.name}</p>
                        <p className="truncate text-xs text-muted">
                          {college(c.college).name} · ★ {c.rating.toFixed(1)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </Group>
          )}
        </div>
      )}
      {modal}
      <CartBar />
    </div>
  );
}

function Group({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold">
        {title} <span className="text-muted">· {count}</span>
      </h2>
      {children}
    </section>
  );
}
