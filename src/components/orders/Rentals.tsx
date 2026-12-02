"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Booking, FittingRequest } from "@/data/types";
import { useDemo } from "@/lib/store";
import { cancelBooking } from "@/lib/renter-actions";
import { answerSuggestion, cancelFitting, OPEN_FITTING } from "@/lib/fitting-actions";
import { closetById, money, nowOf, userById } from "@/lib/derive";
import { BOOKING_STATUS } from "@/lib/fashion";
import { fmtDay, fmtDayTime, fmtHM, parse } from "@/lib/time";
import { Chip, EmptyState, type Tone } from "@/components/ui/bits";
import { Modal, toast } from "@/components/ui/overlay";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { Icon } from "@/components/ui/Icon";
import { RateButton } from "./Review";
import { ChatButton } from "./OrderChat";
import { DisputeDetails, RaiseDisputeButton } from "./Dispute";

const STEPS = ["Requested", "Confirmed", "Picked up", "Returned", "Completed"];
const STEP_OF: Record<Booking["status"], number> = {
  pending: 0,
  confirmed: 1,
  active: 2,
  return_pending: 3,
  completed: 4,
  disputed: 3,
  declined: -1,
  cancelled: -1,
};

export function Rentals() {
  const s = useDemo();
  const me = s.session!.userId;
  const params = useSearchParams();
  const mine = s.bookings.filter((b) => b.renterId === me).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const isCurrent = (b: Booking) => ["pending", "confirmed", "active", "return_pending", "disputed"].includes(b.status);
  // A chat link (/orders?tab=rentals&chat=RT…) opens on the tab that holds that booking.
  // Fitting notifications link to /orders?tab=rentals&show=fittings.
  const [filter, setFilter] = useState<"current" | "past" | "fittings">(() => {
    if (params.get("show") === "fittings") return "fittings";
    const linked = mine.find((b) => b.id === params.get("chat"));
    return linked && !isCurrent(linked) ? "past" : "current";
  });
  const current = mine.filter(isCurrent);
  const past = mine.filter((b) => ["completed", "declined", "cancelled"].includes(b.status));
  const list = filter === "current" ? current : past;
  const fittings = s.fittings
    .filter((f) => f.renterId === me)
    .sort((a, b) => Number(OPEN_FITTING.includes(b.status)) - Number(OPEN_FITTING.includes(a.status)) || b.at.localeCompare(a.at));
  const count = { current: current.length, past: past.length, fittings: fittings.filter((f) => OPEN_FITTING.includes(f.status)).length };

  return (
    <>
      <p className="eyebrow mt-6">My rentals</p>
      <h1 className="mt-1 text-[28px] font-semibold tracking-tight md:text-[34px]">Your rental bookings</h1>
      <p className="mt-1 text-sm text-muted">Lenders confirm first. You pay the rental and deposit at pickup.</p>
      <div className="mt-5 flex gap-2" role="tablist">
        {(["current", "past", "fittings"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={filter === k}
            onClick={() => setFilter(k)}
            className={`rounded-full px-5 py-2.5 text-sm font-medium capitalize ${filter === k ? "bg-brand text-white" : "bg-white text-ink-2 shadow-sm"}`}
          >
            {k} · {count[k]}
          </button>
        ))}
      </div>
      <div className="mt-6 space-y-4">
        {filter === "fittings" ? (
          fittings.length ? (
            fittings.map((f) => <FittingCard key={f.id} f={f} />)
          ) : (
            <EmptyState
              emoji="dress"
              title="No fittings yet"
              body="Want to try something on before renting? Tap Request fitting on any outfit."
              action={
                <Link href="/fashion" className="btn-primary">
                  Browse outfits
                </Link>
              }
            />
          )
        ) : list.length ? (
          list.map((b) => <RentalCard key={b.id} b={b} />)
        ) : (
          <EmptyState
            emoji="dress"
            title={filter === "current" ? "No current rentals" : "No past rentals yet"}
            body="Find something for your next presentation or convo."
            action={
              <Link href="/fashion" className="btn-primary">
                Browse outfits
              </Link>
            }
          />
        )}
      </div>
    </>
  );
}

function RentalCard({ b }: { b: Booking }) {
  const s = useDemo();
  const [confirm, setConfirm] = useState(false);
  const item = s.items.find((i) => i.id === b.itemId);
  const closet = closetById(s, b.closetId);
  const owner = closet ? userById(s, closet.ownerId) : undefined;
  const st = BOOKING_STATUS[b.status];
  const step = STEP_OF[b.status];
  const next: Record<Booking["status"], string> = {
    pending: `Waiting for ${owner?.name ?? "the lender"} to confirm.`,
    confirmed: `Pick it up at ${item?.pickupSpot} on ${fmtDay(b.start)} from ${item ? fmtHM(item.pickupTime) : "noon"}. Pay ${money(b.rentalTotal + b.deposit)} (incl. ${money(b.deposit)} deposit).`,
    active: `Return it at ${item?.pickupSpot} by ${item ? fmtHM(item.returnTime) : "8:00 PM"} on ${fmtDay(b.end)}.`,
    return_pending: `${owner?.name ?? "The lender"} is checking the item. Your deposit comes back after the check.`,
    completed: b.dispute?.resolution
      ? `Done. SiswaHub resolved your dispute: ${money(b.dispute.resolution.refund)} of the ${money(b.deposit)} deposit refunded.`
      : b.depositStatus === "refunded"
        ? "Done. Deposit refunded in full."
        : b.returnCheck
          ? `Done. ${money(b.returnCheck.deduction)} kept from the deposit (${b.returnCheck.lateDays ? `${b.returnCheck.lateDays} late day(s)` : b.returnCheck.condition}).`
          : "Done.",
    declined: `${owner?.name ?? "The lender"} declined this request.`,
    cancelled: b.note ? `Cancelled: ${b.note}` : "Cancelled.",
    disputed: `You disputed the return check. SiswaHub is reviewing both sides and will set the final refund (${money(b.dispute?.refundBefore ?? 0)} so far).`,
  };

  return (
    <article className="card p-4 md:p-6">
      <div className="flex items-start gap-4">
        {item && (
          <Link href={`/fashion/items/${item.id}`}>
            <GarmentArt art={item.art} size={52} className="size-16 shrink-0 rounded-xl md:size-20" />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-semibold">{item?.title ?? "Removed listing"}</p>
              <p className="truncate text-xs text-muted">
                {closet?.name} · #{b.id}
              </p>
            </div>
            <Chip tone={st.tone}>{st.label}</Chip>
          </div>
          <p className="mt-1.5 text-sm text-ink-2">
            {fmtDay(b.start)} → {fmtDay(b.end)} · {b.days} day{b.days > 1 ? "s" : ""} · <b>{money(b.rentalTotal + b.deposit)}</b>{" "}
            <span className="text-xs text-muted">incl. {money(b.deposit)} deposit</span>
          </p>
        </div>
      </div>
      {step >= 0 && (
        <ol className="mt-4 grid grid-cols-5 gap-1.5" aria-label="Rental progress">
          {STEPS.map((l, i) => (
            <li key={l} className="min-w-0">
              <span className={`block h-1.5 rounded-full ${i <= step ? "bg-[linear-gradient(90deg,#6C5CE7,#8B7CF6)]" : "bg-line"}`} />
              <span className={`mt-1.5 block truncate text-[11px] ${i <= step ? "font-semibold text-brand" : "text-muted"}`}>{l}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-3 flex items-start gap-2 text-sm text-ink-2">
        <Icon name="info" size={16} className="mt-0.5 shrink-0 text-brand" />
        {next[b.status]}
      </p>
      <DisputeDetails b={b} />
      <div className="mt-3 flex flex-wrap gap-2">
        {(b.status === "pending" || b.status === "confirmed") && (
          <button className="btn-danger py-2" onClick={() => setConfirm(true)}>
            Cancel booking
          </button>
        )}
        <ChatButton booking={b} side="customer" className="btn-white py-2" />
        {b.status === "completed" && closet && <RateButton kind="booking" id={b.id} targetName={closet.name} className="btn-white py-2" />}
        <RaiseDisputeButton b={b} />
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} labelledBy={`cb-${b.id}`}>
        <div className="p-6 pt-8">
          <h2 id={`cb-${b.id}`} className="text-lg font-semibold">
            Cancel booking #{b.id}?
          </h2>
          <p className="mt-2 text-sm text-muted">
            {b.status === "confirmed" ? `${owner?.name} already said yes, so please let them know.` : "The lender hasn't answered yet."} Nothing has been paid.
          </p>
          <div className="mt-6 flex gap-2">
            <button className="btn-white flex-1" onClick={() => setConfirm(false)}>
              Keep it
            </button>
            <button
              className="btn-danger flex-1"
              onClick={() => {
                cancelBooking(b.id);
                setConfirm(false);
                toast(`Booking #${b.id} cancelled`, "info");
              }}
            >
              Cancel booking
            </button>
          </div>
        </div>
      </Modal>
    </article>
  );
}

const FIT_CHIP: Record<FittingRequest["status"], { label: string; tone: Tone }> = {
  pending: { label: "Requested", tone: "brand" },
  reschedule: { label: "New time suggested", tone: "warn" },
  accepted: { label: "Accepted", tone: "ok" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

/** Try Before Rent, renter side: status of a fitting request and the answer to a suggested time. */
function FittingCard({ f }: { f: FittingRequest }) {
  const s = useDemo();
  const item = s.items.find((i) => i.id === f.itemId);
  const closet = item && closetById(s, item.closetId);
  const owner = closet ? userById(s, closet.ownerId) : undefined;
  const done = f.status === "accepted" && parse(f.at) < nowOf(s);
  const chip = done ? { label: "Done", tone: "muted" as Tone } : FIT_CHIP[f.status];
  const info = {
    pending: `Waiting for ${owner?.name ?? "the lender"} to accept or suggest another time.`,
    reschedule: "",
    accepted: done ? "Hope it fit! Book it from the outfit page." : `Meet ${owner?.name ?? "the lender"} at ${f.place}. Bring your student card.`,
    cancelled: "This fitting was cancelled.",
  }[f.status];
  return (
    <article className="card p-4 md:p-6" data-fitting={f.id}>
      <div className="flex items-start gap-4">
        {item && (
          <Link href={`/fashion/items/${item.id}`}>
            <GarmentArt art={item.art} size={52} className="size-16 shrink-0 rounded-xl md:size-20" />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-semibold">Fitting · {item?.title ?? "Removed listing"}</p>
              <p className="truncate text-xs text-muted">
                {closet?.name} · #{f.id}
              </p>
            </div>
            <Chip tone={chip.tone}>{chip.label}</Chip>
          </div>
          <p className={`mt-1.5 text-sm ${f.status === "reschedule" ? "text-muted line-through" : "text-ink-2"}`}>
            {fmtDayTime(f.at)} · {f.place}
          </p>
        </div>
      </div>
      {f.status === "reschedule" && f.suggested ? (
        <div className="mt-4 rounded-xl border border-[#F3D9A4] bg-warn-bg px-4 py-3">
          <p className="text-sm font-semibold text-warn">
            {owner?.name ?? "The lender"} suggested {fmtDayTime(f.suggested.at)} at {f.suggested.place}
          </p>
          {f.suggested.note && <p className="mt-0.5 text-sm text-warn">“{f.suggested.note}”</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-primary py-2" onClick={() => (answerSuggestion(f.id, true), toast("New fitting time accepted"))}>
              Accept new time
            </button>
            <button className="btn-white py-2" onClick={() => (answerSuggestion(f.id, false), toast("Fitting cancelled", "info"))}>
              Can&apos;t make it
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-3 flex items-start gap-2 text-sm text-ink-2">
          <Icon name="info" size={16} className="mt-0.5 shrink-0 text-brand" />
          {info}
        </p>
      )}
      {(f.status === "pending" || (f.status === "accepted" && !done)) && (
        <button className="btn-danger mt-3 py-2" onClick={() => (cancelFitting(f.id), toast("Fitting cancelled", "info"))}>
          Cancel fitting
        </button>
      )}
    </article>
  );
}
