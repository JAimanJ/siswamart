"use client";

import Link from "next/link";
import { useState } from "react";
import type { Shop } from "@/data/types";
import type { SlotOption } from "@/lib/derive";
import { useDemo } from "@/lib/store";
import { clearCart, placeOrder, setCartMeta, setLineQty, toggleLineAddOn } from "@/lib/actions";
import { cartTotals, itemById, lineTotal, locationOf, money, nowOf, sessionUser, shopStatus, slotOptions } from "@/lib/derive";
import { Emoji, EmojiTile } from "@/components/ui/Emoji";
import { Icon } from "@/components/ui/Icon";
import { Sheet } from "@/components/ui/overlay";
import { Stepper } from "@/components/ui/bits";

export function OrderPanel({ shop, open, onClose }: { shop: Shop; open: boolean; onClose: () => void }) {
  const s = useDemo();
  const me = sessionUser(s)!;
  const cart = s.carts[me.id];
  const mine = cart && cart.shopId === shop.id ? cart : undefined;
  const loc = locationOf(s, me);
  const st = shopStatus(s, shop);
  const slots = slotOptions(s, shop, nowOf(s)).filter((x) => x.state !== "passed");
  const anyOpen = slots.some((x) => x.state === "open");
  const [error, setError] = useState("");
  const [sent, setSent] = useState<string | null>(null);

  const close = () => {
    setError("");
    setSent(null);
    onClose();
  };

  const send = () => {
    setError("");
    const r = placeOrder();
    if (r.ok) setSent(r.id);
    else setError(r.error);
  };

  return (
    <Sheet open={open} onClose={close} labelledBy="order-title">
      <div className="flex items-start justify-between border-b border-line px-6 pt-6 pb-4">
        <div>
          <p className="eyebrow">Order request</p>
          <h2 id="order-title" className="mt-1 flex items-center gap-2 text-xl font-semibold">
            <Emoji name={shop.emoji} size={24} /> {shop.name}
          </h2>
        </div>
        <button onClick={close} className="grid size-11 place-items-center rounded-xl border border-line text-ink-2 hover:bg-page" aria-label="Close">
          <Icon name="x" />
        </button>
      </div>

      {sent ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <Emoji name="check" size={64} />
          <h3 className="mt-4 text-xl font-semibold">Request sent to {shop.name}</h3>
          <p className="mt-1 text-sm font-semibold text-brand">#{sent}</p>
          <p className="mt-3 max-w-sm text-sm text-muted">
            We&apos;ll notify you when the seller accepts. You pay them directly after that, by DuitNow QR or cash on pickup.
          </p>
          <div className="mt-6 flex w-full max-w-sm flex-col gap-2">
            <Link href="/orders" className="btn-primary w-full" onClick={close}>
              View my orders
            </Link>
            <button className="btn-white w-full" onClick={close}>
              Keep browsing
            </button>
          </div>
          <p className="mt-6 max-w-sm rounded-xl border border-dashed border-[#E9C46A] bg-[#FFFBEF] px-3 py-2 text-xs text-[#8A6100]">
            Demo tip: to see the seller side, log out and log in as this shop&apos;s owner (
            {s.users.find((u) => u.id === shop.ownerId)?.email}, password demo1234). Kak Lin is the ready-made demo seller.
          </p>
        </div>
      ) : !mine || mine.lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <Emoji name="takeout" size={56} />
          <p className="mt-3 font-semibold">Your order is empty</p>
          <p className="mt-1 text-sm text-muted">Tap “+ Add” on any item to start an order request.</p>
          <button className="btn-primary mt-5" onClick={close}>
            Browse menu
          </button>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {mine.lines.map((line, i) => {
              const item = itemById(s, line.itemId)!;
              const others = mine.lines.filter((l, j) => j !== i && l.itemId === line.itemId).reduce((t, l) => t + l.qty, 0);
              const max = item.stock === null ? 99 : item.stock - others;
              return (
                <div key={`${line.itemId}-${i}`} className="rounded-2xl border border-line p-4">
                  <div className="flex items-start gap-3">
                    <EmojiTile name={item.emoji} size={46} tint={item.tint} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-xs text-muted">
                        {money(item.price)} each{item.stock !== null ? ` · ${item.stock} left` : ""}
                      </p>
                    </div>
                    <Stepper value={line.qty} min={1} max={max} onChange={(n) => setLineQty(i, n)} />
                  </div>
                  {item.addOns.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.addOns.map((a) => {
                        const on = line.addOnIds.includes(a.id);
                        return (
                          <label
                            key={a.id}
                            className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                              on ? "border-brand-300 bg-brand-50 text-ink" : "border-line text-ink-2 hover:border-brand-200"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={on}
                              onChange={() => toggleLineAddOn(i, a.id)}
                              className="size-4 accent-[#6C5CE7]"
                            />
                            {a.name} <span className="text-muted">+ {money(a.price)}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                  <div className="mt-3 flex items-center justify-between">
                    <button className="text-sm font-semibold text-bad" onClick={() => setLineQty(i, 0)}>
                      Remove
                    </button>
                    <span className="font-semibold">{money(lineTotal(s, line))}</span>
                  </div>
                </div>
              );
            })}

            <fieldset>
              <legend className="mb-2 text-sm font-semibold">How do you want it?</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                <Choice
                  on={mine.method === "pickup"}
                  onClick={() => setCartMeta({ method: "pickup" })}
                  title="Self pickup"
                  sub={`At ${shop.pickupPoint} · free`}
                />
                <Choice
                  on={mine.method === "cod"}
                  onClick={() => setCartMeta({ method: "cod" })}
                  title={`COD to Blok ${loc.block}`}
                  sub={`Seller drops it at your block · +${money(shop.codFee)}`}
                />
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-1 text-sm font-semibold">{mine.method === "cod" ? "COD time" : "Pickup time"}</legend>
              <p className="mb-2 text-xs text-muted">Time slots set by {shop.name}. Full slots and slots outside opening hours can&apos;t be picked.</p>
              {slots.length > 0 && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Pickup time slot">
                  {slots.map((x) => (
                    <SlotChoice key={x.start} slot={x} on={mine.preferredTime === x.start && x.state === "open"} onPick={() => setCartMeta({ preferredTime: x.start })} />
                  ))}
                </div>
              )}
              {!anyOpen && <p className="mt-2 text-xs text-bad">No time slots left tonight. Try again next time the shop opens.</p>}
            </fieldset>

            <div>
              <p className="mb-2 block text-sm font-semibold">Pay with</p>
              <div className="grid max-w-sm grid-cols-2 gap-2">
                <Choice on={mine.payment === "duitnow"} onClick={() => setCartMeta({ payment: "duitnow" })} title="DuitNow QR" compact />
                <Choice on={mine.payment === "cash"} onClick={() => setCartMeta({ payment: "cash" })} title="Cash" compact />
              </div>
            </div>

            <div>
              <label htmlFor="note" className="mb-2 block text-sm font-semibold">
                Note to seller <span className="font-normal text-muted">(optional)</span>
              </label>
              <textarea
                id="note"
                rows={2}
                maxLength={140}
                className="input resize-none"
                placeholder="e.g. Less spicy please"
                value={mine.note}
                onChange={(e) => setCartMeta({ note: e.target.value })}
              />
            </div>
            <button className="text-xs font-semibold text-muted underline" onClick={() => clearCart()}>
              Clear this order
            </button>
          </div>

          <Totals shop={shop} />
          <div className="border-t border-line px-6 pt-3 pb-6">
            <p className="flex items-start gap-2 rounded-xl bg-brand-50 px-4 py-3 text-[13px] text-ink-2">
              <Icon name="info" size={16} className="mt-0.5 shrink-0 text-brand" />
              Payment is made directly to the seller after your order is accepted.
            </p>
            {error && (
              <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
                {error}
              </p>
            )}
            {!st.canOrder && (
              <p className="mt-3 rounded-xl bg-warn-bg px-3 py-2 text-sm text-warn">
                {shop.name} isn&apos;t taking orders right now ({st.detail}).
              </p>
            )}
            <button className="btn-primary mt-3 w-full py-3.5 text-[15px]" disabled={!st.canOrder} onClick={send}>
              Send Order Request
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
}

function Totals({ shop }: { shop: Shop }) {
  const s = useDemo();
  const me = sessionUser(s)!;
  const cart = s.carts[me.id]!;
  const t = cartTotals(s, cart);
  return (
    <div className="space-y-1.5 border-t border-line px-6 pt-4 text-sm">
      <div className="flex justify-between text-ink-2">
        <span>Subtotal</span>
        <span>{money(t.subtotal)}</span>
      </div>
      <div className="flex justify-between text-ink-2">
        <span>{cart.method === "cod" ? `COD to Blok ${locationOf(s, me).block}` : "Self pickup"}</span>
        <span>{money(cart.method === "cod" ? shop.codFee : 0)}</span>
      </div>
      <div className="flex justify-between pt-1 text-lg font-bold">
        <span>Total</span>
        <span>{money(t.total)}</span>
      </div>
    </div>
  );
}

function Choice({ on, onClick, title, sub, compact }: { on: boolean; onClick: () => void; title: string; sub?: string; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-xl border text-left transition ${compact ? "px-3 py-3 text-center" : "px-4 py-3"} ${
        on ? "border-brand bg-brand-50 ring-2 ring-brand-100" : "border-line hover:border-brand-200"
      }`}
    >
      <span className="block text-sm font-semibold">{title}</span>
      {sub && <span className="mt-0.5 block text-xs text-muted">{sub}</span>}
    </button>
  );
}

const SLOT_NOTE: Record<SlotOption["state"], string> = { open: "", full: "Full", passed: "Passed", outside: "Outside hours" };

function SlotChoice({ slot, on, onPick }: { slot: SlotOption; on: boolean; onPick: () => void }) {
  const open = slot.state === "open";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      disabled={!open}
      data-slot={slot.start}
      onClick={onPick}
      className={`rounded-xl border px-3 py-2.5 text-left transition disabled:cursor-not-allowed ${
        on ? "border-brand bg-brand-50 ring-2 ring-brand-100" : open ? "border-line hover:border-brand-200" : "border-line bg-page"
      }`}
    >
      <span className={`block text-sm font-semibold ${open ? "" : "text-faint line-through decoration-1"}`}>{slot.label}</span>
      <span className={`mt-0.5 block text-xs ${open ? (slot.left <= 1 ? "text-warn" : "text-muted") : "text-muted"}`}>
        {open ? `${slot.left} left` : SLOT_NOTE[slot.state]}
      </span>
    </button>
  );
}
