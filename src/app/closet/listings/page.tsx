"use client";

import { useState } from "react";
import type { RentalItem } from "@/data/types";
import { categoryLabel } from "@/data/catalog";
import { useDemo } from "@/lib/store";
import { duplicateListing, myClosetOf, setListingStatus, toggleBlockDate } from "@/lib/lender-actions";
import { money, nowOf, userById } from "@/lib/derive";
import { isOutToday } from "@/lib/fashion";
import { dateKey, fmtDay } from "@/lib/time";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { BookingCalendar } from "@/components/fashion/BookingCalendar";
import { ListingForm } from "@/components/closet/ListingForm";
import { Chip, EmptyState } from "@/components/ui/bits";
import { Modal, toast } from "@/components/ui/overlay";

type Filter = "all" | "active" | "out" | "paused";

export default function ClosetListings() {
  const s = useDemo();
  const closet = myClosetOf(s)!;
  const [filter, setFilter] = useState<Filter>("all");
  const [edit, setEdit] = useState<RentalItem | null>(null);
  const [dates, setDates] = useState<string | null>(null);
  const items = s.items.filter((i) => i.closetId === closet.id);
  const counts: Record<Filter, number> = {
    all: items.length,
    active: items.filter((i) => i.status === "active").length,
    out: items.filter((i) => isOutToday(s, i)).length,
    paused: items.filter((i) => i.status === "paused").length,
  };
  const list = items.filter((i) => filter === "all" || (filter === "active" ? i.status === "active" : filter === "paused" ? i.status === "paused" : isOutToday(s, i)));
  const datesItem = items.find((i) => i.id === dates);

  return (
    <div className="container-x mt-6">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="tablist">
        {(
          [
            ["all", "All"],
            ["active", "Active"],
            ["out", "Rented out"],
            ["paused", "Paused"],
          ] as [Filter, string][]
        ).map(([k, l]) => (
          <button
            key={k}
            role="tab"
            aria-selected={filter === k}
            onClick={() => setFilter(k)}
            className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium ${filter === k ? "bg-seller text-white shadow-[0_6px_16px_rgb(232_69_126/0.3)]" : "bg-white text-ink-2 shadow-sm"}`}
          >
            {l} · {counts[k]}
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="card mt-5 overflow-hidden">
          <div className="hidden grid-cols-[minmax(220px,2fr)_1fr_1fr_1.3fr_1fr_auto] gap-4 border-b border-line bg-page/60 px-6 py-3 text-[11px] font-bold tracking-[0.1em] text-muted uppercase md:grid">
            <span>Item</span>
            <span>Price</span>
            <span>Status</span>
            <span>Next booking</span>
            <span>Earned</span>
            <span className="w-[260px]" />
          </div>
          <ul className="divide-y divide-line">
            {list.map((it) => (
              <Row key={it.id} it={it} onEdit={() => setEdit(it)} onDates={() => setDates(it.id)} />
            ))}
          </ul>
        </div>
      ) : (
        <EmptyState className="mt-5" emoji="dress" title={filter === "all" ? "No listings yet" : `Nothing ${filter === "out" ? "rented out" : filter} right now`} body="Use “+ Add Rental Item” to list something from your closet." />
      )}

      {edit && <ListingForm key={edit.id} item={edit} onClose={() => setEdit(null)} />}
      <Modal open={!!datesItem} onClose={() => setDates(null)} labelledBy="dates-title" width="max-w-lg">
        {datesItem && (
          <div className="p-6 pt-7">
            <h2 id="dates-title" className="text-lg font-semibold">
              Block dates · {datesItem.title}
            </h2>
            <p className="mt-1 text-sm text-muted">Tap a day to block or unblock it. Renters can&apos;t pick blocked days. Booked days can&apos;t be blocked.</p>
            <div className="mt-5">
              <BookingCalendar item={datesItem} mode="block" accent="seller" onToggleBlock={(d) => toggleBlockDate(datesItem.id, d)} />
            </div>
            <p className="mt-4 text-sm text-ink-2">
              {datesItem.blockedDates.filter((d) => d >= dateKey(nowOf(s))).length
                ? `Blocked: ${datesItem.blockedDates.filter((d) => d >= dateKey(nowOf(s))).map(fmtDay).join(", ")}`
                : "No days blocked."}
            </p>
            <button className="btn-seller mt-5 w-full" onClick={() => setDates(null)}>
              Done
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Row({ it, onEdit, onDates }: { it: RentalItem; onEdit: () => void; onDates: () => void }) {
  const s = useDemo();
  const today = dateKey(nowOf(s));
  const bs = s.bookings.filter((b) => b.itemId === it.id);
  const requests = bs.filter((b) => b.status === "pending").length;
  const next = bs.filter((b) => (b.status === "confirmed" || b.status === "active") && b.end >= today).sort((a, b) => a.start.localeCompare(b.start))[0];
  const done = bs.filter((b) => b.status === "completed");
  const earned = done.reduce((t, b) => t + b.rentalTotal, 0);
  const out = isOutToday(s, it);

  return (
    <li className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(220px,2fr)_1fr_1fr_1.3fr_1fr_auto] md:items-center md:gap-4 md:px-6">
      <div className="flex items-center gap-3">
        <GarmentArt art={it.art} size={34} className="size-12 shrink-0 rounded-xl" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{it.title}</p>
          <p className="text-xs text-muted">
            {categoryLabel(it.category)} · {it.size === "One size" ? "One size" : `Size ${it.size}`}
          </p>
        </div>
      </div>
      <div className="flex gap-3 text-sm md:block">
        <p>RM{it.pricePerDay}/day</p>
        {requests > 0 && <p className="text-xs font-semibold text-seller">{requests} request{requests > 1 ? "s" : ""}</p>}
      </div>
      <div>{it.status === "paused" ? <Chip tone="muted">Paused</Chip> : out ? <Chip tone="warn">Rented out</Chip> : <Chip tone="ok">Active</Chip>}</div>
      <p className="text-sm text-ink-2">{next ? `${fmtDay(next.start)} · ${userById(s, next.renterId)?.name}` : "Free today"}</p>
      <div className="text-sm">
        <p>{money(earned)}</p>
        <p className="text-xs text-muted">
          {done.length} rental{done.length === 1 ? "" : "s"}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5 md:w-[260px] md:justify-end">
        <button className="btn-white px-3 py-2" onClick={onEdit}>
          Edit
        </button>
        <button className="btn-white px-3 py-2" onClick={onDates}>
          Dates
        </button>
        <button
          className="btn-white px-3 py-2"
          onClick={() => {
            duplicateListing(it.id);
            toast("Duplicated as a paused copy. Edit it, then resume.", "info");
          }}
        >
          Duplicate
        </button>
        <button
          className="btn-white px-3 py-2"
          onClick={() => {
            setListingStatus(it.id, it.status === "active" ? "paused" : "active");
            toast(it.status === "active" ? "Paused. Renters can't book it." : "Listing is live again", "info");
          }}
        >
          {it.status === "active" ? "Pause" : "Resume"}
        </button>
      </div>
    </li>
  );
}
