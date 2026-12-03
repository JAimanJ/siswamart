"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FoodOrder, MenuItem, Shop } from "@/data/types";
import { useDemo } from "@/lib/store";
import { reorder } from "@/lib/actions";
import { printAgain } from "@/lib/print-actions";
import { isPrintShop, printCost } from "@/lib/print";
import {
  closeLabel,
  isLateNight,
  isSoldOut,
  itemById,
  kindLabel,
  lineSummary,
  locationOf,
  methodLabel,
  money,
  nowOf,
  orderTime,
  proximity,
  sessionUser,
  shopById,
  shopStatus,
} from "@/lib/derive";
import { ago } from "@/lib/time";
import { Emoji, EmojiTile } from "@/components/ui/Emoji";
import { Chip, FloatChip } from "@/components/ui/bits";
import { toast } from "@/components/ui/overlay";

export function VerifiedBadge({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-label="Verified seller" role="img" className="inline-block shrink-0">
      <path
        fill="#6C5CE7"
        d="M12 1.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3.1 1 3-2.6 1.9-1 3.1-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3.1-2.6-1.9 1-3-1-3.1 2.6-1.9 1-3 3.2.1z"
      />
      <path d="m8 12.2 2.7 2.7L16.2 9.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StatusChipFor({ shop }: { shop: Shop }) {
  const s = useDemo();
  const st = shopStatus(s, shop);
  const tone = st.state === "open" ? "ok" : st.state === "busy" || st.state === "full" ? "warn" : st.state === "holiday" ? "brand" : "muted";
  return (
    <Chip tone={tone} dot>
      {st.label}
    </Chip>
  );
}

/** "Open Now near Blok 4B" card (screens 05–06). */
export function ShopCard({ shop, className = "" }: { shop: Shop; className?: string }) {
  const s = useDemo();
  const me = sessionUser(s)!;
  const loc = locationOf(s, me);
  const st = shopStatus(s, shop);
  const prox = proximity(shop.college, shop.block, loc);
  const late = isLateNight(shop);
  const codBlock = loc.block;
  return (
    <Link href={`/food/shops/${shop.id}`} className={`card group block overflow-hidden transition hover:-translate-y-0.5 ${className}`}>
      <div className="relative h-[124px] overflow-hidden" style={{ background: shop.banner.tint }}>
        <div className="absolute -top-10 -right-10 size-36 rounded-full bg-white/35" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {st.state === "open" ? <FloatChip tone="ok">Open</FloatChip> : <FloatChip tone={st.state === "busy" ? "warn" : "muted"}>{st.label}</FloatChip>}
          {late && st.state === "open" && <FloatChip tone="brand">Until {closeLabel(shop).replace(":00", "")}</FloatChip>}
        </div>
        <p className="absolute top-12 right-4 max-w-[62%] text-right text-[15px] leading-snug font-semibold text-ink">
          {shop.cardLine}
        </p>
        <EmojiTile name={shop.emoji} size={58} className="absolute bottom-[-6px] left-4 bg-white" />
      </div>
      <div className="px-4 pt-4 pb-4">
        <p className="flex items-center gap-1.5 truncate text-[15px] font-semibold">
          <span className="truncate">{shop.name}</span>
          {shop.verified && <VerifiedBadge />}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted">
          {kindLabel[shop.kind]} · Blok {shop.block} · {prox.label}
        </p>
        <p className="mt-1 text-xs text-muted">{st.state === "holiday" ? shop.holiday?.message : `Ready in ${shop.prepTime}`}</p>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
          <span className="text-xs leading-tight text-muted">{st.detail}</span>
          <span className="pill shrink-0 bg-brand-100 text-[11px] text-brand">
            COD to {codBlock} {money(shop.codFee)}
          </span>
        </div>
      </div>
    </Link>
  );
}

/** "Your usuals" card (screens 04–05). */
export function UsualCard({ order }: { order: FoodOrder }) {
  const s = useDemo();
  const router = useRouter();
  const shop = shopById(s, order.shopId)!;
  const st = shopStatus(s, shop);
  const now = nowOf(s);
  // Price "now" uses today's menu prices (print jobs: today's price list).
  const nowSubtotal = order.print && isPrintShop(shop) ? printCost(shop.printPrices, order.print).subtotal : order.lines.reduce((t, l) => {
    const it = itemById(s, l.itemId);
    if (!it) return t + l.unitPrice * l.qty;
    const add = it.addOns.filter((a) => l.addOnIds.includes(a.id)).reduce((x, a) => x + a.price, 0);
    return t + (it.price + add) * l.qty;
  }, 0);
  const total = nowSubtotal + order.fee;

  return (
    <div className="card flex w-[290px] shrink-0 flex-col p-5 md:w-auto">
      <div className="flex items-start gap-3">
        <EmojiTile name={shop.emoji} size={52} tint="#fff" />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-[15px] leading-snug font-semibold">{shop.name}</p>
          <p className="mt-0.5 text-xs text-muted">Last ordered {ago(order.createdAt, now)}</p>
        </div>
        <StatusChipFor shop={shop} />
      </div>
      <p className="mt-4 text-sm text-ink-2">{lineSummary(order)}</p>
      <p className="mt-auto pt-5 text-xs text-muted">
        {methodLabel(order)} · {orderTime(order)}
      </p>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-[15px] font-bold">
          {money(total)} <span className="text-xs font-normal text-muted">now</span>
        </p>
        <button
          className="btn-primary px-5"
          disabled={!st.canOrder}
          title={st.canOrder ? undefined : st.detail}
          onClick={() => {
            if (order.print) {
              printAgain(order.id);
              toast("Your last file and options are filled in. Pick a time and send.", "info");
              router.push(`/food/shops/${shop.id}`);
              return;
            }
            reorder(order.id);
            toast("Added your usual. Check and send the request.", "info");
            router.push(`/food/shops/${shop.id}?cart=1`);
          }}
        >
          {order.print ? "Print again" : "Order again"}
        </button>
      </div>
    </div>
  );
}

/** Menu item tile (screen 09). */
export function MenuItemCard({
  item,
  inOrder,
  onAdd,
  canOrder,
  showShop = false,
}: {
  item: MenuItem;
  inOrder: number;
  onAdd: () => void;
  canOrder: boolean;
  showShop?: boolean;
}) {
  const s = useDemo();
  const soldOut = isSoldOut(item);
  const shop = shopById(s, item.shopId)!;
  const me = sessionUser(s)!;
  const prox = proximity(shop.college, shop.block, locationOf(s, me));
  const st = shopStatus(s, shop);
  return (
    <div className={`card flex flex-col overflow-hidden ${soldOut ? "opacity-70" : ""}`}>
      <div className="relative grid h-[118px] place-items-center md:h-[130px]" style={{ background: soldOut ? "#F3F3F6" : item.tint }}>
        <Emoji name={item.emoji} size={54} muted={soldOut} />
        {inOrder > 0 && (
          <span className="absolute top-3 right-3">
            <FloatChip tone="ok">{inOrder} in order</FloatChip>
          </span>
        )}
        {showShop && (
          <span className="absolute top-3 right-3">
            <FloatChip tone={st.state === "open" ? "ok" : "muted"}>{st.state === "open" ? "Open" : st.label}</FloatChip>
          </span>
        )}
        {soldOut && (
          <span className="absolute top-3 left-3">
            <FloatChip tone="muted">Sold out</FloatChip>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-4 pt-3.5 pb-4">
        <p className="text-[15px] leading-snug font-semibold">{item.name}</p>
        {showShop && (
          <p className="mt-1 flex items-center gap-1 text-xs text-muted">
            <Emoji name={shop.emoji} size={13} />
            <span className="line-clamp-2">
              {shop.name} · Blok {shop.block}
            </span>
          </p>
        )}
        <p className="mt-1.5 text-[15px] font-bold text-brand">
          {money(item.price)}
          {item.unit && <span className="text-xs font-medium text-muted">{item.unit}</span>}
        </p>
        {!showShop && (
          <p className="mt-0.5 text-xs text-muted">
            {soldOut ? "Sold out tonight" : item.stock === null ? "Always available" : `${item.stock} left`}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="text-xs text-muted">
            {showShop ? (soldOut ? "Sold out" : `${item.stock === null ? "Available" : `${item.stock} left`} · ${prox.label}`) : item.addOns.length ? "+ add-ons" : ""}
          </span>
          <button className="btn-primary px-4 py-2" onClick={onAdd} disabled={soldOut || !canOrder} aria-label={`Add ${item.name}`}>
            + Add
          </button>
        </div>
      </div>
    </div>
  );
}

export function Hero({
  eyebrow,
  title,
  sub,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="hero-bg relative overflow-hidden text-white">
      <div className="pointer-events-none absolute -top-24 right-[-60px] size-[340px] rounded-full bg-white/[0.07]" />
      <div className="container-x relative py-8 md:py-12">
        <p className="eyebrow text-white/85">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-[28px] leading-[1.15] font-bold tracking-tight md:text-[40px]">{title}</h1>
        {sub && <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-white/85 md:text-[15px]">{sub}</p>}
        {children}
      </div>
    </section>
  );
}

export function HeroPill({ label, count, onClick, active }: { label: string; count: number; onClick?: () => void; active?: boolean }) {
  const cls = `inline-flex shrink-0 items-center gap-2.5 rounded-full border py-1.5 pr-1.5 pl-4 text-[13px] font-semibold transition ${
    active ? "border-white bg-white text-brand" : "border-white/30 bg-white/15 text-white hover:bg-white/25"
  }`;
  const inner = (
    <>
      {label}
      <span className={`min-w-8 rounded-full px-2 py-1 text-center text-xs font-bold ${active ? "bg-brand text-white" : "bg-white text-brand"}`}>
        {count}
      </span>
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={cls} aria-pressed={active}>
      {inner}
    </button>
  ) : (
    <span className={cls}>{inner}</span>
  );
}
