"use client";

import { useState } from "react";
import type { RentalItem } from "@/data/types";
import { CATEGORIES, OCCASIONS } from "@/data/catalog";
import { useDemo } from "@/lib/store";
import { myClosetOf, removeListing, saveListing, type ListingInput } from "@/lib/lender-actions";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { Icon } from "@/components/ui/Icon";
import { Modal, toast } from "@/components/ui/overlay";

const COLORS = ["#7A2533", "#2B3A67", "#F1E6CF", "#8FAF8A", "#E3A6B4", "#1F7A5A", "#2A2A35", "#B9A3E3", "#C9A227", "#8DA9C4", "#C08A5B", "#FFFFFF"];
const SIZES = ["XS", "S", "M", "L", "XL", "One size", "38"];

export function ListingForm({ item, onClose, onSaved }: { item?: RentalItem; onClose: () => void; onSaved?: (id: string) => void }) {
  const s = useDemo();
  const closet = myClosetOf(s)!;
  const [f, setF] = useState<ListingInput>(() =>
    item
      ? {
          title: item.title,
          category: item.category,
          occasions: [...item.occasions],
          size: item.size,
          colour: item.colour,
          condition: item.condition,
          description: item.description,
          pricePerDay: item.pricePerDay,
          deposit: item.deposit,
          minDays: item.minDays,
          maxDays: item.maxDays,
          pickupSpot: item.pickupSpot,
          measurements: item.measurements.map((m) => ({ ...m })),
          color: item.art.color,
        }
      : {
          title: "",
          category: "baju-kurung",
          occasions: [],
          size: "M",
          colour: "",
          condition: "Good",
          description: "",
          pricePerDay: 15,
          deposit: 30,
          minDays: 1,
          maxDays: 7,
          pickupSpot: closet.pickupSpot,
          measurements: [],
          color: COLORS[3],
        },
  );
  const [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const set = (p: Partial<ListingInput>) => setF((x) => ({ ...x, ...p }));
  const shape = CATEGORIES.find((c) => c.id === f.category)?.shape ?? "dress";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.title.trim().length < 3) return setError("Give the item a title (at least 3 letters).");
    if (!f.size.trim()) return setError("Add the size. One fixed size per listing.");
    if (!f.occasions.length) return setError("Pick at least one occasion so renters can find it.");
    if (!(f.pricePerDay > 0) || f.pricePerDay > 200) return setError("Price per day should be between RM1 and RM200.");
    if (f.deposit < 0 || f.deposit > 500) return setError("Deposit should be between RM0 and RM500.");
    if (f.minDays < 1 || f.maxDays < f.minDays || f.maxDays > 14) return setError("Rental length: minimum 1 day, maximum up to 14 days.");
    const id = saveListing({ ...f, measurements: f.measurements.filter((m) => m.label.trim() && m.value.trim()) }, item?.id);
    toast(item ? "Listing updated" : "Listing added. It's live for renters now.");
    onSaved?.(id);
    onClose();
  };

  const num = (v: string) => Number(v.replace(/[^\d.]/g, "")) || 0;

  return (
    <Modal open onClose={onClose} labelledBy="listing-form" width="max-w-2xl">
      <form onSubmit={submit} className="p-6 pt-7" noValidate>
        <h2 id="listing-form" className="text-lg font-semibold">
          {item ? `Edit ${item.title}` : "Add rental item"}
        </h2>
        <div className="mt-4 flex items-center gap-4">
          <GarmentArt art={{ shape, color: f.color, bg: "#F6F3F8" }} size={70} className="size-24 shrink-0 rounded-2xl" />
          <div>
            <p className="text-sm font-semibold">Colour of the illustration</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set({ color: c })}
                  aria-label={`Colour ${c}`}
                  className={`size-7 rounded-full border-2 ${f.color === c ? "border-seller" : "border-white shadow"}`}
                  style={{ background: c }}
                />
              ))}
            </div>
            <p className="mt-1.5 text-xs text-muted">Photos come in the real version; the prototype uses illustrations.</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <L label="Title" full>
            <input className="input" maxLength={40} value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Maroon Baju Kurung Pahang" />
          </L>
          <L label="Category">
            <select className="input" value={f.category} onChange={(e) => set({ category: e.target.value as ListingInput["category"] })}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </L>
          <L label="Condition">
            <select className="input" value={f.condition} onChange={(e) => set({ condition: e.target.value })}>
              {["Like new", "Good", "Fair"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </L>
          <L label="Size (one fixed size)">
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((z) => (
                <button key={z} type="button" onClick={() => set({ size: z })} className={`rounded-full px-3 py-1.5 text-sm ${f.size === z ? "bg-seller text-white" : "border border-line"}`}>
                  {z}
                </button>
              ))}
            </div>
          </L>
          <L label="Colour name">
            <input className="input" maxLength={20} value={f.colour} onChange={(e) => set({ colour: e.target.value })} placeholder="e.g. Maroon" />
          </L>
          <L label="Description" full>
            <textarea className="input resize-none" rows={2} maxLength={200} value={f.description} onChange={(e) => set({ description: e.target.value })} />
          </L>
          <L label="Occasions" full>
            <div className="flex flex-wrap gap-1.5">
              {OCCASIONS.map((o) => {
                const on = f.occasions.includes(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set({ occasions: on ? f.occasions.filter((x) => x !== o.id) : [...f.occasions, o.id] })}
                    className={`rounded-full px-3 py-1.5 text-sm ${on ? "bg-seller text-white" : "border border-line"}`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </L>
          <L label="Price per day (RM)">
            <input className="input" inputMode="decimal" value={f.pricePerDay || ""} onChange={(e) => set({ pricePerDay: num(e.target.value) })} />
          </L>
          <L label="Refundable deposit (RM)">
            <input className="input" inputMode="decimal" value={f.deposit || ""} onChange={(e) => set({ deposit: num(e.target.value) })} />
          </L>
          <L label="Min days">
            <input className="input" inputMode="numeric" value={f.minDays || ""} onChange={(e) => set({ minDays: num(e.target.value) })} />
          </L>
          <L label="Max days">
            <input className="input" inputMode="numeric" value={f.maxDays || ""} onChange={(e) => set({ maxDays: num(e.target.value) })} />
          </L>
          <L label="Pickup & return spot" full>
            <input className="input" maxLength={40} value={f.pickupSpot} onChange={(e) => set({ pickupSpot: e.target.value })} />
          </L>
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Measurements</span>
              <button type="button" className="text-sm font-semibold text-seller" onClick={() => set({ measurements: [...f.measurements, { label: "", value: "" }] })}>
                + Add
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {f.measurements.map((m, i) => (
                <div key={i} className="flex gap-2">
                  <input className="input flex-1 py-2" placeholder="Bust" value={m.label} onChange={(e) => set({ measurements: f.measurements.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                  <input className="input w-28 py-2" placeholder={'36"'} value={m.value} onChange={(e) => set({ measurements: f.measurements.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
                  <button type="button" className="btn-danger px-3" onClick={() => set({ measurements: f.measurements.filter((_, j) => j !== i) })} aria-label="Remove measurement">
                    <Icon name="x" size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted">Standard terms apply: pickup from 12:00 PM, return by 8:00 PM, RM5 per late day from the deposit.</p>
        {error && (
          <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
            {error}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          {item && (
            <button type="button" className="btn-danger" onClick={() => setConfirmRemove(true)}>
              Remove listing
            </button>
          )}
          <span className="flex-1" />
          <button type="button" className="btn-white" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-seller">
            {item ? "Save changes" : "Publish listing"}
          </button>
        </div>
      </form>
      {item && (
        <Modal open={confirmRemove} onClose={() => setConfirmRemove(false)} labelledBy="rm-listing">
          <div className="p-6 pt-8">
            <h2 id="rm-listing" className="text-lg font-semibold">
              Remove {item.title}?
            </h2>
            <p className="mt-2 text-sm text-muted">It disappears from SiswaMart. Past bookings keep their record.</p>
            <div className="mt-6 flex gap-2">
              <button className="btn-white flex-1" onClick={() => setConfirmRemove(false)}>
                Cancel
              </button>
              <button
                className="btn-danger flex-1"
                onClick={() => {
                  const err = removeListing(item.id);
                  setConfirmRemove(false);
                  if (err) setError(err);
                  else {
                    toast("Listing removed", "info");
                    onClose();
                  }
                }}
              >
                Remove
              </button>
            </div>
          </div>
        </Modal>
      )}
    </Modal>
  );
}

function L({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      {children}
    </div>
  );
}
