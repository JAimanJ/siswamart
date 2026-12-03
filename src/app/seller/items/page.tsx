"use client";

import { useState } from "react";
import type { MenuItem, PrintPrices } from "@/data/types";
import { FOOD_EMOJI, TINTS } from "@/data/catalog";
import { useDemo } from "@/lib/store";
import { myShopOf, removeMenuItem, saveMenuItem, savePrintPrices, setItemAvailable, type MenuItemInput } from "@/lib/seller-actions";
import { isSoldOut, money } from "@/lib/derive";
import { Emoji, EmojiTile } from "@/components/ui/Emoji";
import { EmptyState } from "@/components/ui/bits";
import { Icon } from "@/components/ui/Icon";
import { Toggle } from "@/components/ui/Toggle";
import { Modal, toast } from "@/components/ui/overlay";
import { isPrintShop } from "@/lib/print";


export default function SellerItems() {
  const s = useDemo();
  const shop = myShopOf(s)!;
  const items = s.menuItems.filter((i) => i.shopId === shop.id);
  const [editing, setEditing] = useState<MenuItem | "new" | null>(null);
  const [removing, setRemoving] = useState<MenuItem | null>(null);

  return (
    <div className="container-x mt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-seller">Items</p>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight md:text-[34px]">{isPrintShop(shop) ? `Menu & services · ${shop.name}` : "Your menu"}</h1>
          <p className="mt-1 text-sm text-muted">
            {items.length} item{items.length === 1 ? "" : "s"} · {isPrintShop(shop) ? "printing is priced from your price list; other items are below." : "Stock goes down when you accept an order."}
          </p>
        </div>
        <button className="btn-seller" onClick={() => setEditing("new")}>
          <Icon name="plus" size={16} /> Add item
        </button>
      </div>

      {isPrintShop(shop) && <PrintPricesEditor key={JSON.stringify(shop.printPrices)} prices={shop.printPrices} />}

      {items.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((it) => {
            const sold = isSoldOut(it);
            return (
              <div key={it.id} className="card flex flex-col overflow-hidden">
                <div className="relative grid h-[110px] place-items-center" style={{ background: it.available ? it.tint : "#F3F3F6" }}>
                  <Emoji name={it.emoji} size={50} muted={!it.available} />
                  <span className={`pill absolute top-3 left-3 bg-white/95 ${!it.available ? "text-muted" : sold ? "text-bad" : "text-ok"}`}>
                    {!it.available ? "Hidden" : sold ? "Sold out" : it.stock === null ? "Always available" : `${it.stock} left`}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="font-semibold">{it.name}</p>
                  <p className="text-sm font-bold text-seller">
                    {money(it.price)}
                    <span className="text-xs font-medium text-muted">{it.unit}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted">
                    {it.addOns.length ? `Add-ons: ${it.addOns.map((a) => a.name).join(", ")}` : "No add-ons"}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <Toggle tone="seller" on={it.available} label={`${it.name} available`} onChange={(v) => setItemAvailable(it.id, v)} />
                    <div className="flex gap-1.5">
                      <button className="btn-white px-3 py-2" onClick={() => setEditing(it)}>
                        Edit
                      </button>
                      <button className="btn-danger px-3 py-2" onClick={() => setRemoving(it)} aria-label={`Remove ${it.name}`}>
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          className="mt-6"
          emoji="takeout"
          title="No items yet"
          body="Add what you sell tonight. Buyers can only order items on this list."
          action={
            <button className="btn-seller" onClick={() => setEditing("new")}>
              Add your first item
            </button>
          }
        />
      )}

      {editing && <ItemForm key={editing === "new" ? "new" : editing.id} item={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}

      <Modal open={!!removing} onClose={() => setRemoving(null)} labelledBy="rm-title">
        <div className="p-6 pt-8">
          <h2 id="rm-title" className="text-lg font-semibold">
            Remove {removing?.name}?
          </h2>
          <p className="mt-2 text-sm text-muted">
            It disappears from your menu and from buyers&apos; carts. Past orders keep their record. To hide it for tonight only,
            switch it off instead.
          </p>
          <div className="mt-6 flex gap-2">
            <button className="btn-white flex-1" onClick={() => setRemoving(null)}>
              Cancel
            </button>
            <button
              className="btn-danger flex-1"
              onClick={() => {
                if (removing) {
                  removeMenuItem(removing.id);
                  toast(`${removing.name} removed`, "info");
                }
                setRemoving(null);
              }}
            >
              Remove
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function ItemForm({ item, onClose }: { item?: MenuItem; onClose: () => void }) {
  const [f, setF] = useState<MenuItemInput>(() =>
    item
      ? { name: item.name, price: item.price, stock: item.stock, emoji: item.emoji, tint: item.tint, unit: item.unit, description: item.description, addOns: item.addOns.map((a) => ({ ...a })) }
      : { name: "", price: 0, stock: 10, emoji: "takeout", tint: TINTS[0], addOns: [] },
  );
  const [priceText, setPriceText] = useState(item ? item.price.toFixed(2) : "");
  const [error, setError] = useState("");
  const set = (patch: Partial<MenuItemInput>) => setF((x) => ({ ...x, ...patch }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(priceText);
    if (!f.name.trim()) return setError("Give the item a name.");
    if (!Number.isFinite(price) || price <= 0) return setError("Enter a price above RM0.");
    if (price > 500) return setError("That price looks too high for the prototype (max RM500).");
    if (f.addOns.some((a) => a.name.trim() && (!Number.isFinite(a.price) || a.price < 0))) return setError("Check the add-on prices.");
    saveMenuItem({ ...f, price }, item?.id);
    toast(item ? "Item updated" : "Item added to your menu");
    onClose();
  };

  return (
    <Modal open onClose={onClose} labelledBy="item-form" width="max-w-xl">
      <form onSubmit={submit} className="p-6 pt-7" noValidate>
        <h2 id="item-form" className="text-lg font-semibold">
          {item ? `Edit ${item.name}` : "Add item"}
        </h2>
        <div className="mt-4 flex items-center gap-3">
          <EmojiTile name={f.emoji} size={60} tint={f.tint} />
          <div className="flex flex-wrap gap-1.5">
            {TINTS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => set({ tint: t })}
                aria-label={`Background ${t}`}
                className={`size-7 rounded-full border-2 ${f.tint === t ? "border-seller" : "border-white shadow"}`}
                style={{ background: t }}
              />
            ))}
          </div>
        </div>
        <p className="mt-4 text-sm font-semibold">Icon</p>
        <div className="mt-2 grid max-h-[120px] grid-cols-9 gap-1 overflow-y-auto rounded-xl border border-line p-2 sm:grid-cols-11">
          {FOOD_EMOJI.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => set({ emoji: e })}
              aria-label={e}
              aria-pressed={f.emoji === e}
              className={`grid aspect-square place-items-center rounded-lg ${f.emoji === e ? "bg-seller-100 ring-2 ring-seller" : "hover:bg-page"}`}
            >
              <Emoji name={e} size={24} />
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-sm font-semibold">Name</span>
            <input className="input mt-1.5" value={f.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Nasi Lemak Ayam" />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Price (RM)</span>
            <input className="input mt-1.5" inputMode="decimal" value={priceText} onChange={(e) => setPriceText(e.target.value.replace(/[^\d.]/g, ""))} placeholder="5.00" />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Unit (optional)</span>
            <input className="input mt-1.5" value={f.unit ?? ""} maxLength={12} onChange={(e) => set({ unit: e.target.value })} placeholder="/page" />
          </label>
          <div className="sm:col-span-2">
            <span className="text-sm font-semibold">Stock tonight</span>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <input
                className="input w-28"
                type="number"
                min={0}
                max={999}
                disabled={f.stock === null}
                value={f.stock ?? ""}
                onChange={(e) => set({ stock: Math.max(0, Number(e.target.value) || 0) })}
                aria-label="Stock"
              />
              <label className="flex items-center gap-2 text-sm text-ink-2">
                <input type="checkbox" checked={f.stock === null} onChange={(e) => set({ stock: e.target.checked ? null : 10 })} className="size-4 accent-[#E8457E]" />
                Unlimited (a service, like printing)
              </label>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Add-ons</span>
            <button type="button" className="text-sm font-semibold text-seller" onClick={() => set({ addOns: [...f.addOns, { name: "", price: 1 }] })}>
              + Add-on
            </button>
          </div>
          {f.addOns.length === 0 && <p className="mt-1 text-xs text-muted">Extras like egg or cooking service.</p>}
          <div className="mt-2 space-y-2">
            {f.addOns.map((a, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className="input flex-1 py-2"
                  placeholder="Add-on name"
                  value={a.name}
                  onChange={(e) => set({ addOns: f.addOns.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })}
                />
                <input
                  className="input w-24 py-2"
                  inputMode="decimal"
                  value={a.price}
                  onChange={(e) => set({ addOns: f.addOns.map((x, j) => (j === i ? { ...x, price: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 } : x)) })}
                  aria-label="Add-on price"
                />
                <button type="button" className="btn-danger px-3" onClick={() => set({ addOns: f.addOns.filter((_, j) => j !== i) })} aria-label="Remove add-on">
                  <Icon name="x" size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
        {error && (
          <p className="mt-4 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-2">
          <button type="button" className="btn-white flex-1" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-seller flex-1">
            {item ? "Save changes" : "Add item"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

const PRICE_FIELDS: [keyof PrintPrices, string, string][] = [
  ["bw", "B&W / page", "Per printed page"],
  ["colour", "Colour / page", "Per printed page"],
  ["binding", "Binding", "Per copy"],
  ["scan", "Scan / page", "Done at your pickup point"],
];

/** Print shops: the printing & scanning price list buyers' print requests are priced from. */
function PrintPricesEditor({ prices }: { prices: PrintPrices }) {
  const [form, setForm] = useState<Record<keyof PrintPrices, string>>({
    bw: String(prices.bw),
    colour: String(prices.colour),
    binding: String(prices.binding),
    scan: String(prices.scan),
  });
  const [error, setError] = useState("");
  const changed = PRICE_FIELDS.some(([k]) => Number(form[k]) !== prices[k]);
  return (
    <form
      className="card mt-6 p-5 md:p-6"
      aria-labelledby="pp-title"
      onSubmit={(e) => {
        e.preventDefault();
        const next = Object.fromEntries(PRICE_FIELDS.map(([k]) => [k, form[k].trim() === "" ? NaN : Number(form[k])])) as unknown as PrintPrices;
        const err = savePrintPrices(next);
        setError(err ?? "");
        if (!err) toast("Prices saved. Buyers see them on your shop page and in Quick Print.");
      }}
    >
      <h2 id="pp-title" className="text-lg font-semibold">
        Printing & scanning prices
      </h2>
      <p className="mt-1 text-xs text-muted">In RM. Print requests are priced as pages × price × copies, plus binding per copy.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PRICE_FIELDS.map(([k, label, hint]) => (
          <div key={k}>
            <label htmlFor={`pp-${k}`} className="mb-1.5 block text-sm font-semibold">
              {label}
            </label>
            <input
              id={`pp-${k}`}
              type="number"
              inputMode="decimal"
              step="0.01"
              min={0}
              max={50}
              className="input"
              value={form[k]}
              onChange={(e) => (setError(""), setForm({ ...form, [k]: e.target.value }))}
            />
            <p className="mt-1 text-xs text-muted">{hint}</p>
          </div>
        ))}
      </div>
      {error && (
        <p className="mt-3 rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
          {error}
        </p>
      )}
      <button className="btn mt-4 bg-seller-100 text-seller hover:bg-seller-50" disabled={!changed}>
        Save prices
      </button>
    </form>
  );
}
