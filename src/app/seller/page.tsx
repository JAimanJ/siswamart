"use client";

import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/lib/store";
import {
  endHoliday,
  myShopOf,
  pauseShop,
  setItemAvailable,
  setOrderLimit,
  setShopOn,
  setStock,
  startHoliday,
} from "@/lib/seller-actions";
import { closeLabel, isSoldOut, money, nowOf, ordersTonight, shopStatus } from "@/lib/derive";
import { addDays, dateKey, fmtHM, parse } from "@/lib/time";
import { EmojiTile } from "@/components/ui/Emoji";
import { Chip, EmptyState, Stepper } from "@/components/ui/bits";
import { Toggle } from "@/components/ui/Toggle";
import { toast } from "@/components/ui/overlay";
import { PriceListGrid } from "@/components/print/Print";
import { isPrintShop } from "@/lib/print";

export default function SellerToday() {
  const s = useDemo();
  const shop = myShopOf(s)!;
  const now = nowOf(s);
  const today = dateKey(now);
  const st = shopStatus(s, shop, now);
  const orders = s.orders.filter((o) => o.shopId === shop.id);
  const completedToday = orders.filter((o) => o.status === "completed" && o.history.some((h) => h.status === "completed" && h.at.startsWith(today)));
  const stats = [
    { label: "New requests", value: orders.filter((o) => o.status === "requested").length, sub: "Waiting for you", cls: "text-brand" },
    { label: isPrintShop(shop) ? "To print" : "To prepare", value: orders.filter((o) => o.status === "accepted" || o.status === "preparing").length, sub: "Accepted orders", cls: "" },
    { label: "Completed today", value: completedToday.length, sub: "Orders", cls: "" },
    { label: "Today's sales", value: money(completedToday.reduce((t, o) => t + o.total, 0)), sub: "From completed orders", cls: "text-ok" },
  ];
  const items = s.menuItems.filter((i) => i.shopId === shop.id);

  return (
    <div className="container-x mt-6 space-y-6">
      {/* Header */}
      <section className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center md:p-7">
        <EmojiTile name={shop.emoji} size={84} tint="#fff" />
        <div className="min-w-0 flex-1">
          <p className="eyebrow text-seller">Dashboard</p>
          <h1 className="mt-1 text-[26px] leading-tight font-semibold tracking-tight md:text-[32px]">{shop.name}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-muted">
            <Chip tone={st.state === "open" ? "ok" : st.state === "busy" || st.state === "full" ? "warn" : "muted"} dot>
              {st.label}
            </Chip>
            {st.detail} · Today {fmtHM(shop.hours.open)} – {closeLabel(shop)}
          </p>
        </div>
        <div className="flex items-center gap-4 self-start sm:self-auto">
          <div className="text-right">
            <p className="font-semibold">{shop.isOn ? "Shop ON" : "Shop OFF"}</p>
            <p className="text-xs text-muted">Shop switch</p>
          </div>
          <Toggle
            size="lg"
            on={shop.isOn}
            label="Shop open switch"
            onChange={(v) => {
              setShopOn(v);
              toast(v ? "Shop is on. Buyers can order during your hours." : "Shop is off. Buyers see you as closed.", "info");
            }}
          />
        </div>
      </section>

      {shop.holiday && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#F6D69B] bg-[#FFF6E5] px-5 py-4 text-sm text-[#8A5A00]">
          <span className="font-semibold">Holiday mode is on.</span>
          <span className="flex-1">
            Buyers see “{shop.holiday.message}” and your return date ({shop.holiday.backOn.split("-").reverse().join("/")}).
          </span>
          <button className="btn-white py-2" onClick={() => (endHoliday(), toast("Welcome back! Holiday mode ended."))}>
            End holiday mode
          </button>
        </div>
      )}

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {stats.map((x) => (
          <Link key={x.label} href="/seller/orders" className="card p-4 transition hover:-translate-y-0.5 md:p-6">
            <p className="text-[13px] text-muted">{x.label}</p>
            <p className={`mt-2 text-[26px] font-semibold tracking-tight md:text-[30px] ${x.cls}`}>{x.value}</p>
            <p className="text-xs text-muted">{x.sub}</p>
          </Link>
        ))}
      </section>

      {/* Busy + Holiday */}
      <section className="grid gap-4 md:grid-cols-2 md:gap-6">
        <BusyCard />
        <HolidayCard key={shop.holiday ? "on" : "off"} />
      </section>

      {/* Stock */}
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-6 pb-4 md:px-7">
          <div>
            <p className="eyebrow text-seller">Menu</p>
            <h2 className="mt-1 text-xl font-semibold">Item availability & stock</h2>
          </div>
          <Link href="/seller/items" className="btn bg-seller-100 text-seller hover:bg-seller-50">
            Manage items
          </Link>
        </div>
        {isPrintShop(shop) && (
          <div className="border-b border-line px-5 pb-5 md:px-7" data-price-list>
            <p className="mb-2 text-sm font-semibold">Printing price list</p>
            <PriceListGrid prices={shop.printPrices} />
            <p className="mt-2 text-xs text-muted">
              Edit these prices in{" "}
              <Link href="/seller/items" className="font-semibold text-seller">
                Items
              </Link>
              .
            </p>
          </div>
        )}
        {items.length ? (
          <ul className="divide-y divide-line">
            {items.map((it) => {
              const sold = isSoldOut(it);
              return (
                <li key={it.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 md:px-7">
                  <EmojiTile name={it.emoji} size={42} tint={it.tint} />
                  <div className="min-w-[140px] flex-1">
                    <p className="font-semibold">{it.name}</p>
                    <p className="text-xs text-muted">
                      {money(it.price)}
                      {it.unit}
                    </p>
                  </div>
                  <span className={`w-24 text-sm font-medium ${!it.available ? "text-muted" : sold ? "text-bad" : "text-ok"}`}>
                    {!it.available ? "Hidden" : sold ? "Sold out" : "Available"}
                  </span>
                  <div className="w-[120px]">
                    {it.stock === null ? (
                      <span className="text-sm text-muted">Unlimited</span>
                    ) : (
                      <Stepper value={it.stock} onChange={(n) => setStock(it.id, n)} />
                    )}
                  </div>
                  <label className="flex items-center gap-2 text-sm text-muted">
                    <span className="hidden sm:inline">{it.available ? "Available" : "Hidden"}</span>
                    <Toggle tone="seller" on={it.available} label={`${it.name} available`} onChange={(v) => setItemAvailable(it.id, v)} />
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState className="m-5 shadow-none" emoji="takeout" title="No items yet" action={<Link href="/seller/items" className="btn-seller">Add your first item</Link>} />
        )}
      </section>
    </div>
  );
}

function BusyCard() {
  const s = useDemo();
  const shop = myShopOf(s)!;
  const now = nowOf(s);
  const paused = shop.busyUntil && parse(shop.busyUntil) > now;
  const tonight = ordersTonight(s, shop.id, now);
  return (
    <div className="card p-5 md:p-7">
      <p className="eyebrow text-seller">Busy mode</p>
      <h2 className="mt-1 text-xl font-semibold">Pause new orders</h2>
      <p className="mt-1 text-[13px] text-muted">Buyers see “Busy” and can&apos;t send new requests. Orders you already have stay.</p>
      {paused ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-warn-bg px-4 py-3 text-sm text-warn">
          <span className="flex-1 font-medium">Paused until {fmtHM(shop.busyUntil!.slice(11, 16))}</span>
          <button className="btn-white py-2" onClick={() => (pauseShop(null), toast("Taking orders again"))}>
            Resume now
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {[15, 30].map((m) => (
            <button
              key={m}
              className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium hover:border-seller"
              onClick={() => {
                pauseShop(m);
                toast(`Paused for ${m} min`, "info");
              }}
            >
              Pause {m} min
            </button>
          ))}
        </div>
      )}
      <p className="mt-5 text-sm font-semibold">Order limit tonight</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {[null, 10, 20, 30].map((n) => {
          const on = shop.orderLimit === n;
          return (
            <button
              key={String(n)}
              onClick={() => setOrderLimit(n)}
              aria-pressed={on}
              className={`rounded-full px-4 py-2.5 text-sm font-medium transition ${on ? "bg-seller text-white" : "border border-line bg-white hover:border-seller"}`}
            >
              {n === null ? "No limit" : n}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted">
        {tonight} order{tonight === 1 ? "" : "s"} so far tonight · {shop.orderLimit === null ? "no limit set" : `limit ${shop.orderLimit}`}
      </p>
    </div>
  );
}

function HolidayCard() {
  const s = useDemo();
  const shop = myShopOf(s)!;
  const now = nowOf(s);
  const [msg, setMsg] = useState(shop.holiday?.message ?? "Closed for exam week");
  const [back, setBack] = useState(shop.holiday?.backOn ?? "2026-12-01");
  const minDate = addDays(dateKey(now), 1);
  return (
    <div className="card p-5 md:p-7">
      <p className="eyebrow text-seller">Holiday mode</p>
      <h2 className="mt-1 text-xl font-semibold">Away for a while?</h2>
      <p className="mt-1 text-[13px] text-muted">Buyers see your message and return date instead of your usual hours.</p>
      <label htmlFor="hmsg" className="mt-4 block text-sm font-semibold">
        Message for buyers
      </label>
      <input id="hmsg" className="input mt-2" maxLength={80} value={msg} onChange={(e) => setMsg(e.target.value)} disabled={!!shop.holiday} />
      <label htmlFor="hback" className="mt-4 block text-sm font-semibold">
        Back on
      </label>
      <input id="hback" type="date" className="input mt-2" min={minDate} value={back} onChange={(e) => setBack(e.target.value)} disabled={!!shop.holiday} />
      {shop.holiday ? (
        <button className="btn-white mt-5" onClick={() => (endHoliday(), toast("Holiday mode ended"))}>
          End holiday mode
        </button>
      ) : (
        <button
          className="btn mt-5 bg-gold text-ink hover:bg-[#F29E3D]"
          disabled={!back || back < minDate}
          onClick={() => {
            startHoliday(msg, back);
            toast("Holiday mode started. Followers were notified.", "info");
          }}
        >
          Start holiday mode
        </button>
      )}
    </div>
  );
}
