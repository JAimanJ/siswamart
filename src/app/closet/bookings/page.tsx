"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Booking } from "@/data/types";
import { useDemo } from "@/lib/store";
import { myClosetOf } from "@/lib/lender-actions";
import { ClosetBookingCard } from "@/components/closet/BookingCard";
import { EmptyState } from "@/components/ui/bits";

const TABS: { key: string; label: string; match: (b: Booking) => boolean; empty: string }[] = [
  { key: "pending", label: "Pending", match: (b) => b.status === "pending", empty: "No requests waiting. New ones show up here and in Today." },
  { key: "confirmed", label: "Confirmed", match: (b) => b.status === "confirmed", empty: "No upcoming pickups." },
  { key: "active", label: "Active", match: (b) => b.status === "active" || b.status === "return_pending", empty: "Nothing out with renters right now." },
  { key: "completed", label: "Completed", match: (b) => b.status === "completed", empty: "No completed rentals yet." },
  { key: "cancelled", label: "Cancelled", match: (b) => b.status === "cancelled" || b.status === "declined", empty: "Nothing cancelled or declined." },
  { key: "disputed", label: "Disputed", match: (b) => b.status === "disputed", empty: "No disputes. If a renter disagrees with a return check, SiswaHub decides the refund." },
];

export default function ClosetBookingsRoute() {
  // Suspense: booking cards read ?chat=<bookingId> to open that rental's chat from a notification.
  return (
    <Suspense>
      <ClosetBookings />
    </Suspense>
  );
}

function ClosetBookings() {
  const s = useDemo();
  const closet = myClosetOf(s)!;
  const params = useSearchParams();
  const mine = s.bookings.filter((b) => b.closetId === closet.id).sort((a, b) => a.start.localeCompare(b.start));
  // ?chat=<bookingId> opens on that booking's tab; ?tab=disputed etc. (notification links) opens that tab.
  const [tab, setTab] = useState(() => {
    const linked = mine.find((b) => b.id === params.get("chat"));
    return (linked && TABS.find((x) => x.match(linked))?.key) || TABS.find((x) => x.key === params.get("tab"))?.key || "pending";
  });
  const t = TABS.find((x) => x.key === tab)!;
  const list = mine.filter(t.match);
  if (tab === "completed" || tab === "cancelled") list.reverse();

  return (
    <div className="container-x mt-6">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="tablist">
        {TABS.map((x) => (
          <button
            key={x.key}
            role="tab"
            aria-selected={tab === x.key}
            onClick={() => setTab(x.key)}
            className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition ${tab === x.key ? "bg-seller text-white shadow-[0_6px_16px_rgb(232_69_126/0.3)]" : "bg-white text-ink-2 shadow-sm"}`}
          >
            {x.label} · {mine.filter(x.match).length}
          </button>
        ))}
      </div>
      <div className="mt-5 space-y-4">
        {list.length ? list.map((b) => <ClosetBookingCard key={b.id} b={b} />) : <EmptyState emoji="calendar" title={`No ${t.label.toLowerCase()} bookings`} body={t.empty} />}
      </div>
    </div>
  );
}
