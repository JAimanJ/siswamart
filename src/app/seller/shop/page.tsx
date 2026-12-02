"use client";

import Link from "next/link";
import { useState } from "react";
import type { PickupSlot, Shop } from "@/data/types";
import { useDemo } from "@/lib/store";
import { myShopOf, updateShop } from "@/lib/seller-actions";
import { fmtHM, fmtRange, minutesOf, WEEKDAYS } from "@/lib/time";
import { nowOf, slotInHours, slotLength, slotTaken, sortSlots } from "@/lib/derive";
import { hm } from "@/lib/slots";
import { ShopCard } from "@/components/food/cards";
import { Emoji } from "@/components/ui/Emoji";
import { Icon } from "@/components/ui/Icon";
import { Chip, Stepper } from "@/components/ui/bits";
import { toast } from "@/components/ui/overlay";
import { FOOD_EMOJI } from "@/data/catalog";

export default function SellerShopSettings() {
  const s = useDemo();
  const shop = myShopOf(s)!;
  return <ShopForm key={shop.id} shop={shop} />;
}

function ShopForm({ shop }: { shop: Shop }) {
  const [f, setF] = useState(() => structuredClone(shop));
  const [error, setError] = useState("");
  const set = (patch: Partial<Shop>) => setF((x) => ({ ...x, ...patch }));
  const dirty = JSON.stringify(f) !== JSON.stringify(shop);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setError("Your shop needs a name.");
    if (!f.hours.days.length) return setError("Pick at least one opening day.");
    if (f.hours.open === f.hours.close) return setError("Opening and closing times can't be the same.");
    if (!f.payments.length) return setError("Accept at least one payment method.");
    if (!Number.isFinite(f.codFee) || f.codFee < 0 || f.codFee > 10) return setError("COD fee should be between RM0 and RM10.");
    const slotErr = slotProblem(f.pickupSlots);
    if (slotErr) return setError(slotErr);
    setError("");
    updateShop({
      name: f.name.trim(),
      emoji: f.emoji,
      description: f.description.trim(),
      pickupPoint: f.pickupPoint.trim(),
      prepTime: f.prepTime.trim(),
      codFee: f.codFee,
      payments: f.payments,
      hours: f.hours,
      banner: f.banner,
      cardLine: f.cardLine.trim() || f.banner.headline,
      pickupSlots: sortSlots(f.hours, f.pickupSlots),
      slotCapacity: f.slotCapacity,
    });
    toast("Shop details saved");
  };

  return (
    <div className="container-x mt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-seller">My shop</p>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight md:text-[34px]">Shop details & hours</h1>
          <p className="mt-1 text-sm text-muted">What buyers see on your shop page and cards.</p>
        </div>
        <Link href={`/food/shops/${shop.id}`} className="btn-white">
          View public page
        </Link>
      </div>

      <form onSubmit={save} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]" noValidate>
        <div className="card min-w-0 space-y-5 p-5 md:p-7">
          <Field label="Shop name">
            <input className="input" maxLength={40} value={f.name} onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <Field label="Icon">
            <div className="flex flex-wrap gap-1">
              {FOOD_EMOJI.slice(0, 22).map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => set({ emoji: e })}
                  aria-label={e}
                  aria-pressed={f.emoji === e}
                  className={`grid size-10 place-items-center rounded-lg ${f.emoji === e ? "bg-seller-100 ring-2 ring-seller" : "hover:bg-page"}`}
                >
                  <Emoji name={e} size={24} />
                </button>
              ))}
            </div>
          </Field>
          <Field label="Description">
            <textarea className="input resize-none" rows={3} maxLength={220} value={f.description} onChange={(e) => set({ description: e.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Banner tag">
              <input className="input" maxLength={20} value={f.banner.tag} onChange={(e) => set({ banner: { ...f.banner, tag: e.target.value } })} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Banner headline">
                <input className="input" maxLength={40} value={f.banner.headline} onChange={(e) => set({ banner: { ...f.banner, headline: e.target.value } })} />
              </Field>
            </div>
          </div>
          <Field label="Banner line (small)">
            <input className="input" maxLength={50} value={f.banner.sub} onChange={(e) => set({ banner: { ...f.banner, sub: e.target.value } })} />
          </Field>
          <Field label="Line on shop cards">
            <input className="input" maxLength={34} value={f.cardLine} onChange={(e) => set({ cardLine: e.target.value })} />
          </Field>

          <div className="border-t border-line pt-5">
            <p className="font-semibold">Operating hours</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {WEEKDAYS.map((d, i) => {
                const on = f.hours.days.includes(i);
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set({ hours: { ...f.hours, days: on ? f.hours.days.filter((x) => x !== i) : [...f.hours.days, i].sort() } })}
                    className={`w-12 rounded-full py-2 text-sm font-medium ${on ? "bg-seller text-white" : "border border-line bg-white"}`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 grid max-w-sm grid-cols-2 gap-3">
              <Field label="Opens">
                <input type="time" className="input" aria-label="Opening time" value={f.hours.open} onChange={(e) => set({ hours: { ...f.hours, open: e.target.value } })} />
              </Field>
              <Field label="Closes">
                <input type="time" className="input" aria-label="Closing time" value={f.hours.close} onChange={(e) => set({ hours: { ...f.hours, close: e.target.value } })} />
              </Field>
            </div>
            <p className="mt-2 text-xs text-muted">Closing earlier than opening means you close after midnight (buka lewat).</p>
          </div>

          <SlotEditor shop={shop} f={f} set={set} />

          <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
            <Field label="Pickup point">
              <input className="input" maxLength={16} value={f.pickupPoint} onChange={(e) => set({ pickupPoint: e.target.value })} />
            </Field>
            <Field label="Ready in">
              <input className="input" maxLength={16} value={f.prepTime} onChange={(e) => set({ prepTime: e.target.value })} />
            </Field>
            <Field label="COD fee (RM)">
              <input className="input" inputMode="decimal" value={f.codFee} onChange={(e) => set({ codFee: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} />
            </Field>
          </div>
          <Field label="Payment">
            <div className="flex gap-4">
              {(["duitnow", "cash"] as const).map((p) => (
                <label key={p} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-[#E8457E]"
                    checked={f.payments.includes(p)}
                    onChange={(e) => set({ payments: e.target.checked ? [...f.payments, p] : f.payments.filter((x) => x !== p) })}
                  />
                  {p === "duitnow" ? "DuitNow QR" : "Cash"}
                </label>
              ))}
            </div>
          </Field>
          {error && (
            <p className="rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button type="submit" className="btn-seller" disabled={!dirty}>
              Save changes
            </button>
            {dirty && (
              <button type="button" className="btn-white" onClick={() => setF(structuredClone(shop))}>
                Discard
              </button>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-3 text-sm font-semibold text-muted">Live card preview (saved version)</p>
          <ShopCard shop={shop} />
        </aside>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      {children}
    </div>
  );
}

/** Returns the first problem with the slot list, or "" if it's fine. */
function slotProblem(slots: PickupSlot[]): string {
  if (!slots.length) return "Add at least one pickup time slot.";
  for (const x of slots) {
    const len = slotLength(x);
    if (len < 10 || len > 180) return `Time slot ${fmtRange(x.start, x.end)} should be 10 minutes to 3 hours long.`;
  }
  const starts = slots.map((x) => x.start);
  const dup = starts.find((x, i) => starts.indexOf(x) !== i);
  if (dup) return `Two time slots start at ${fmtHM(dup)}. Remove one.`;
  return "";
}

function SlotEditor({ shop, f, set }: { shop: Shop; f: Shop; set: (patch: Partial<Shop>) => void }) {
  const s = useDemo();
  const now = nowOf(s);
  const setSlot = (i: number, patch: Partial<PickupSlot>) => set({ pickupSlots: f.pickupSlots.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const add = () => {
    const last = sortSlots(f.hours, f.pickupSlots).at(-1);
    const start = last ? last.end : hm(minutesOf(f.hours.open) + 30);
    set({ pickupSlots: [...f.pickupSlots, { start, end: hm(minutesOf(start) + 30) }] });
  };
  const outside = f.pickupSlots.filter((x) => slotLength(x) > 0 && !slotInHours(f.hours, x)).length;

  return (
    <div className="border-t border-line pt-5">
      <p className="font-semibold">Pickup & COD time slots</p>
      <p className="mt-1 text-xs text-muted">
        Buyers choose one of these when they order, for pickup or COD. A slot is full once it has the number of orders you set below.
        Slots outside your opening hours can&apos;t be picked.
      </p>
      <ul className="mt-3 space-y-2" aria-label="Time slots">
        {f.pickupSlots.map((x, i) => {
          const len = slotLength(x);
          const bad = len < 10 || len > 180;
          const out = !bad && !slotInHours(f.hours, x);
          const taken = slotTaken(s, shop, x.start, now);
          const status = bad ? (
            <Chip tone="bad">10 min to 3 hours</Chip>
          ) : out ? (
            <Chip tone="warn">Outside opening hours</Chip>
          ) : (
            <span className="text-xs text-muted">
              {taken}/{f.slotCapacity} booked tonight
            </span>
          );
          return (
            <li key={i} className="rounded-xl border border-line px-3 py-2">
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  className="input min-w-0 flex-1 px-2.5 py-2 sm:w-36 sm:flex-none"
                  value={x.start}
                  aria-label={`Slot ${i + 1} starts`}
                  aria-invalid={bad || undefined}
                  onChange={(e) => e.target.value && setSlot(i, { start: e.target.value })}
                />
                <span className="text-muted">–</span>
                <input
                  type="time"
                  className="input min-w-0 flex-1 px-2.5 py-2 sm:w-36 sm:flex-none"
                  value={x.end}
                  aria-label={`Slot ${i + 1} ends`}
                  aria-invalid={bad || undefined}
                  onChange={(e) => e.target.value && setSlot(i, { end: e.target.value })}
                />
                <span className="hidden min-w-0 flex-1 sm:block">{status}</span>
                <button
                  type="button"
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-bad-bg hover:text-bad"
                  aria-label={`Remove slot ${fmtRange(x.start, x.end)}`}
                  onClick={() => set({ pickupSlots: f.pickupSlots.filter((_, j) => j !== i) })}
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
              <div className="mt-1.5 sm:hidden">{status}</div>
            </li>
          );
        })}
      </ul>
      {!f.pickupSlots.length && <p className="mt-2 text-sm text-bad">Add at least one slot so buyers can order.</p>}
      {outside > 0 && (
        <p className="mt-2 text-xs text-warn">
          {outside} slot{outside > 1 ? "s are" : " is"} outside your opening hours. Buyers see {outside > 1 ? "them" : "it"} greyed out. Change the slot or your hours.
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn-white" onClick={add} disabled={f.pickupSlots.length >= 16}>
          <Icon name="plus" size={16} /> Add slot
        </button>
        <div className="flex items-center gap-3 text-sm">
          <span className="font-semibold" id="cap-label">
            Orders per slot
          </span>
          <span aria-labelledby="cap-label">
            <Stepper value={f.slotCapacity} min={1} max={20} onChange={(n) => set({ slotCapacity: n })} />
          </span>
        </div>
      </div>
    </div>
  );
}
