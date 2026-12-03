"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useDemo } from "@/lib/store";
import { toggleFollow } from "@/lib/actions";
import {
  closeLabel,
  isSoldOut,
  kindLabel,
  locationOf,
  money,
  proximity,
  qtyInCart,
  sessionUser,
  shopById,
  shopStatus,
  userById,
} from "@/lib/derive";
import { fmtHM } from "@/lib/time";
import { ShopTabs } from "@/components/ShopTabs";
import { MenuItemCard, StatusChipFor, VerifiedBadge } from "@/components/food/cards";
import { CartBar, useAddToCart } from "@/components/food/cart-ui";
import { OrderPanel } from "@/components/food/OrderPanel";
import { EmptyState, SectionHeader, Stars } from "@/components/ui/bits";
import { EmojiTile } from "@/components/ui/Emoji";
import { Icon } from "@/components/ui/Icon";
import { toast } from "@/components/ui/overlay";
import { ReviewCard } from "@/components/orders/Review";
import { PriceListCards, PrintFileCard, PrintSummary } from "@/components/print/Print";
import { isPrintShop } from "@/lib/print";

export default function ShopPageRoute() {
  return (
    <Suspense>
      <ShopPage />
    </Suspense>
  );
}

function ShopPage() {
  const { shopId } = useParams<{ shopId: string }>();
  const search = useSearchParams();
  const s = useDemo();
  const shop = shopById(s, shopId);
  const [panel, setPanel] = useState(() => search.get("cart") === "1");
  const [q, setQ] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const { add, modal } = useAddToCart(() => setPanel(true));

  if (!shop) {
    return (
      <div className="container-x mt-10">
        <EmptyState
          emoji="takeout"
          title="Shop not found"
          body="This shop may have closed down, or the link is wrong."
          action={
            <Link href="/food" className="btn-primary">
              Back to Food & Services
            </Link>
          }
        />
      </div>
    );
  }

  const me = sessionUser(s)!;
  const st = shopStatus(s, shop);
  const loc = locationOf(s, me);
  const prox = proximity(shop.college, shop.block, loc);
  const following = me.followingShopIds.includes(shop.id);
  const cart = s.carts[me.id];
  const items = s.menuItems
    .filter((i) => i.shopId === shop.id)
    .filter((i) => !availableOnly || !isSoldOut(i))
    .filter((i) => !q.trim() || i.name.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)));
  const owner = userById(s, shop.ownerId);
  const reviews = s.reviews.filter((r) => r.targetType === "shop" && r.targetId === shop.id);
  const cartCount = cart?.shopId === shop.id ? cart.lines.reduce((t, l) => t + l.qty, 0) : 0;
  const printing = isPrintShop(shop);
  const hasItems = s.menuItems.some((i) => i.shopId === shop.id);

  return (
    <>
      <title>{`${shop.name} · SiswaMart by SiswaHub`}</title>
      <ShopTabs active="food" />

      <div className="container-x mt-5">
        <section className="card overflow-hidden">
          <div className="relative h-[170px] md:h-[250px]" style={{ background: shop.banner.tint }}>
            <div className="pointer-events-none absolute top-[-80px] right-[-80px] size-[340px] rounded-full bg-white/30" />
            <Link href="/food" className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold shadow-sm md:top-6 md:left-6">
              <Icon name="arrow-left" size={15} /> Back
            </Link>
            <div className="absolute top-14 right-4 hidden max-w-[440px] rounded-2xl bg-white/90 px-6 py-5 text-right shadow-[0_10px_30px_rgb(30_30_45/0.08)] backdrop-blur sm:block md:top-12 md:right-10">
              <span className="pill bg-brand text-white">{shop.banner.tag}</span>
              <p className="mt-2 text-xl font-semibold tracking-tight md:text-[26px]">{shop.banner.headline}</p>
              <p className="mt-1 text-[13px] text-muted">{shop.banner.sub}</p>
            </div>
          </div>
          <div className="relative px-5 pb-6 md:px-8">
            <EmojiTile name={shop.emoji} size={104} className="absolute -top-14 left-5 bg-white md:-top-16 md:left-8 md:size-[120px]" />
            <div className="flex flex-col gap-4 pt-14 md:flex-row md:items-start md:justify-between md:pt-5 md:pl-[150px]">
              <div className="min-w-0">
                <h1 className="flex items-center gap-2 text-[26px] leading-tight font-bold tracking-tight md:text-[34px]">
                  {shop.name} {shop.verified && <VerifiedBadge size={22} />}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
                  <StatusChipFor shop={shop} />
                  <span>{st.detail}</span>
                  <span>·</span>
                  <Stars rating={shop.rating} count={shop.reviewCount} />
                  <span>·</span>
                  <span>
                    {kindLabel[shop.kind]} · Blok {shop.block}
                  </span>
                </div>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-2">{shop.description}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  onClick={() => {
                    toggleFollow(shop.id);
                    toast(following ? `Unfollowed ${shop.name}` : `Following ${shop.name}`, "info");
                  }}
                  aria-pressed={following}
                  className={following ? "btn-soft px-6" : "btn-white px-6"}
                >
                  <Icon name="heart" size={16} filled={following} /> {following ? "Following" : "Follow"}
                </button>
              </div>
            </div>
          </div>
        </section>

        {!st.canOrder && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#F3D9A4] bg-warn-bg px-5 py-4 text-sm text-warn">
            <Icon name="clock" size={18} className="mt-0.5 shrink-0" />
            <p>
              <b>{st.label}.</b> {st.detail}. You can still browse the menu.
            </p>
          </div>
        )}

        {printing && (
          <>
            <section className="mt-10">
              <SectionHeader
                eyebrow="Price list"
                title="Per page prices"
                right={<span className="text-[13px] text-muted">Payment: {shop.payments.map((p) => (p === "duitnow" ? "DuitNow QR" : "Cash")).join(" & ")}</span>}
              />
              <PriceListCards prices={shop.printPrices} />
              <p className="mt-3 text-xs text-muted">Scanning is done at {shop.pickupPoint}: bring your pages and pay per page when you collect.</p>
            </section>
            <section className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]" aria-label="Print request">
              <PrintFileCard />
              <PrintSummary shop={shop} />
            </section>
          </>
        )}

        {(!printing || hasItems) && (
          <section className="mt-10">
            <SectionHeader
              eyebrow={printing ? "Also sold here" : "Menu"}
              title={printing ? "Other items" : "Tonight's menu"}
              right={
                cartCount > 0 && (
                  <button className="btn-soft" onClick={() => setPanel(true)}>
                    <Icon name="cart" size={16} /> View order · {cartCount}
                  </button>
                )
              }
            />
            <div className="mb-5 flex flex-wrap items-center gap-4">
              <label className="flex w-full max-w-[360px] items-center gap-2 rounded-2xl border border-line bg-white px-4 py-3">
                <Icon name="search" size={16} className="text-muted" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search this menu…"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
                  aria-label="Search this menu"
                />
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-2">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="size-5 rounded accent-[#6C5CE7]"
                />
                Available only
              </label>
            </div>
            {items.length ? (
              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
                {items.map((it) => (
                  <MenuItemCard key={it.id} item={it} inOrder={qtyInCart(cart?.shopId === shop.id ? cart : undefined, it.id)} canOrder={st.canOrder} onAdd={() => add(it.id)} />
                ))}
              </div>
            ) : (
              <EmptyState emoji="bowl-spoon" title="No items match" body={q ? `Nothing called “${q}” on this menu.` : "Everything is sold out tonight."} />
            )}
          </section>
        )}

        <section className="mt-10 grid gap-4 md:grid-cols-3">
          <Info title="Pickup point" icon="pin" lines={[`Room ${shop.pickupPoint}`, `Blok ${shop.block} · ${prox.label}`]} />
          <Info
            title="Hours"
            icon="clock"
            lines={[`${fmtHM(shop.hours.open)} – ${closeLabel(shop)}`, shop.hours.days.length === 7 ? "Every day" : "Weekdays only"]}
          />
          <Info
            title="Payment"
            icon="wallet"
            lines={[shop.payments.map((p) => (p === "duitnow" ? "DuitNow QR" : "Cash")).join(" or "), `COD to your block +${money(shop.codFee)}`]}
          />
        </section>

        <section className="mt-10">
          <SectionHeader eyebrow="Reviews" title={<>What students say</>} right={<Stars rating={shop.rating} count={shop.reviewCount} />} />
          {reviews.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.map((r) => (
                <ReviewCard key={r.id} r={r} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">No written reviews yet.</p>
          )}
          {owner && <p className="mt-4 text-xs text-muted">Run by {owner.fullName}, a verified UiTM student.</p>}
        </section>
      </div>

      <OrderPanel shop={shop} open={panel} onClose={() => setPanel(false)} />
      {modal}
      <CartBar hideForShop={shop.id} />
      {cartCount > 0 && !panel && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[72px] z-40 px-4 md:bottom-6">
          <button
            onClick={() => setPanel(true)}
            className="anim-pop pointer-events-auto mx-auto flex w-full max-w-xl items-center gap-3 rounded-2xl bg-brand px-4 py-3 text-left text-white shadow-[0_14px_34px_rgb(108_92_231/0.45)]"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-white/20">
              <Icon name="cart" size={19} />
            </span>
            <span className="flex-1 text-sm font-semibold">
              {cartCount} item{cartCount > 1 ? "s" : ""} in your order request
            </span>
            <span className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-brand">Review & send</span>
          </button>
        </div>
      )}
    </>
  );
}

function Info({ title, icon, lines }: { title: string; icon: "pin" | "clock" | "wallet"; lines: string[] }) {
  return (
    <div className="card flex gap-3 p-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand">
        <Icon name={icon} size={18} />
      </span>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        {lines.map((l) => (
          <p key={l} className="text-[13px] text-muted">
            {l}
          </p>
        ))}
      </div>
    </div>
  );
}
