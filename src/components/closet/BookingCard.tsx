"use client";

import { useState } from "react";
import type { Booking } from "@/data/types";
import { useDemo } from "@/lib/store";
import { clashFor, completeReturn, confirmBooking, declineBooking, markPickedUp, markReturned } from "@/lib/lender-actions";
import { money, nowOf, userById, verifyState } from "@/lib/derive";
import { BOOKING_STATUS } from "@/lib/fashion";
import { dateKey, daysBetweenInclusive, fmtDay } from "@/lib/time";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { Chip } from "@/components/ui/bits";
import { Modal, toast } from "@/components/ui/overlay";
import { ChatButton } from "@/components/orders/OrderChat";
import { DisputeDetails, DisputeReplyButton } from "@/components/orders/Dispute";

export function ClosetBookingCard({ b }: { b: Booking }) {
  const s = useDemo();
  const item = s.items.find((i) => i.id === b.itemId);
  const renter = userById(s, b.renterId);
  const st = BOOKING_STATUS[b.status];
  const clash = b.status === "pending" ? clashFor(s, b) : null;
  const today = dateKey(nowOf(s));
  const lateDays = b.status === "active" && today > b.end ? daysBetweenInclusive(b.end, today) - 1 : 0;
  const [decline, setDecline] = useState(false);
  const [check, setCheck] = useState(false);
  const [error, setError] = useState("");
  const renterVerified = renter ? verifyState(s, renter) === "full" : false;

  const rentalState = b.rentalPaid ? "Paid" : "Not paid";
  const depositState = { not_collected: "Not collected", held: "Held", refunded: "Refunded", partial_refund: "Part refunded" }[b.depositStatus];

  return (
    <article className="card p-5 md:p-6">
      <div className="flex items-start gap-4">
        {item && <GarmentArt art={item.art} size={40} className="size-14 shrink-0 rounded-xl" />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[17px] font-semibold">{item?.title ?? "Removed listing"}</p>
          <p className="text-xs text-muted">
            Renter: {renter?.name} · {renterVerified ? "verified" : "unverified"} · #{b.id}
          </p>
        </div>
        <Chip tone={st.tone}>{st.label}</Chip>
      </div>
      <dl className="mt-4 grid gap-x-10 text-sm sm:grid-cols-2">
        <Row k="Dates" v={`${fmtDay(b.start)} → ${fmtDay(b.end)}`} />
        <Row k="Rental" v={`${money(b.rentalTotal)} · ${rentalState}`} />
        <Row k="Duration" v={`${b.days} day${b.days > 1 ? "s" : ""}`} />
        <Row k="Deposit" v={`${money(b.deposit)} · ${depositState}`} />
      </dl>
      {b.note && <p className="mt-2 rounded-lg bg-page px-3 py-2 text-xs text-ink-2">“{b.note}”</p>}
      {clash && (
        <p className="mt-3 rounded-xl bg-seller-50 px-4 py-2.5 text-sm font-semibold text-seller">
          {clash.kind === "booking" ? `Dates clash with booking #${clash.id}. You can only decline.` : `You blocked ${fmtDay(clash.day)}. Unblock it or decline.`}
        </p>
      )}
      {lateDays > 0 && <p className="mt-3 rounded-xl bg-bad-bg px-4 py-2.5 text-sm text-bad">{lateDays} day{lateDays > 1 ? "s" : ""} late. Late fee RM{(lateDays * (item?.lateFeePerDay ?? 5)).toFixed(2)} from the deposit.</p>}
      {b.returnCheck && !b.dispute && (
        <p className="mt-3 text-xs text-muted">
          Return check: {b.returnCheck.condition}
          {b.returnCheck.lateDays ? ` · ${b.returnCheck.lateDays} late day(s)` : ""} · kept {money(b.returnCheck.deduction)}
          {b.returnCheck.note ? ` · “${b.returnCheck.note}”` : ""}
        </p>
      )}
      <DisputeDetails b={b} />
      {error && <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad">{error}</p>}

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <ChatButton booking={b} side="owner" className="btn-white" />
        <DisputeReplyButton b={b} />
        {b.status === "pending" && (
          <>
            <button className="btn-danger" onClick={() => setDecline(true)}>
              Decline
            </button>
            {!clash && (
              <button
                className="btn bg-ok-bg text-ok hover:bg-[#d6f3e0]"
                onClick={() => {
                  const err = confirmBooking(b.id);
                  if (err) setError(err);
                  else toast(`Confirmed #${b.id}. ${renter?.name} was notified.`);
                }}
              >
                Accept
              </button>
            )}
          </>
        )}
        {b.status === "confirmed" && (
          <button className="btn-seller" onClick={() => (markPickedUp(b.id), toast("Marked as picked up. Rental paid, deposit held."))}>
            Mark picked up
          </button>
        )}
        {b.status === "active" && (
          <button className="btn-seller" onClick={() => (markReturned(b.id), toast("Marked as returned. Check the item next."))}>
            Mark returned
          </button>
        )}
        {b.status === "return_pending" && (
          <button className="btn-seller" onClick={() => setCheck(true)}>
            Check return & refund deposit
          </button>
        )}
      </div>

      <DeclineBooking open={decline} onClose={() => setDecline(false)} b={b} />
      {check && <ReturnCheck b={b} lateDefault={Math.max(0, lateDays)} onClose={() => setCheck(false)} />}
    </article>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-2.5">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right font-semibold">{v}</dd>
    </div>
  );
}

const REASONS = ["Dates clash with another booking", "Item needs repair", "I'm away that week", "Size may not fit"];

export function DeclineBooking({ open, onClose, b }: { open: boolean; onClose: () => void; b: Booking }) {
  const s = useDemo();
  const clash = clashFor(s, b);
  const [reason, setReason] = useState(clash ? REASONS[0] : REASONS[1]);
  return (
    <Modal open={open} onClose={onClose} labelledBy={`dbk-${b.id}`}>
      <div className="p-6 pt-8">
        <h2 id={`dbk-${b.id}`} className="text-lg font-semibold">
          Decline #{b.id}?
        </h2>
        <p className="mt-1 text-sm text-muted">The renter sees your reason. Nothing has been paid.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <button key={r} onClick={() => setReason(r)} className={`rounded-full px-3.5 py-2 text-sm ${reason === r ? "bg-seller text-white" : "border border-line bg-white"}`}>
              {r}
            </button>
          ))}
        </div>
        <input className="input mt-3" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={80} aria-label="Reason" />
        <div className="mt-5 flex gap-2">
          <button className="btn-white flex-1" onClick={onClose}>
            Keep it
          </button>
          <button
            className="btn-danger flex-1"
            onClick={() => {
              declineBooking(b.id, reason);
              onClose();
              toast(`Declined #${b.id}`, "info");
            }}
          >
            Decline
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function ReturnCheck({ b, lateDefault, onClose }: { b: Booking; lateDefault: number; onClose: () => void }) {
  const s = useDemo();
  const item = s.items.find((i) => i.id === b.itemId);
  const fee = item?.lateFeePerDay ?? 5;
  const [condition, setCondition] = useState("Good as before");
  const [late, setLate] = useState(lateDefault);
  const [damage, setDamage] = useState(0);
  const [note, setNote] = useState("");
  const deduction = Math.min(b.deposit, late * fee + damage);
  return (
    <Modal open onClose={onClose} labelledBy={`rc-${b.id}`}>
      <div className="p-6 pt-8">
        <h2 id={`rc-${b.id}`} className="text-lg font-semibold">
          Return check · {item?.title}
        </h2>
        <p className="mt-1 text-sm text-muted">Anything you keep comes out of the {money(b.deposit)} deposit. The rest goes back to the renter.</p>
        <p className="mt-4 text-sm font-semibold">Condition</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {["Good as before", "Needs washing", "Minor damage", "Major damage"].map((c) => (
            <button key={c} onClick={() => setCondition(c)} className={`rounded-full px-3.5 py-2 text-sm ${condition === c ? "bg-seller text-white" : "border border-line"}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-sm font-semibold">Late days</span>
            <input className="input mt-1.5" type="number" min={0} max={14} value={late} onChange={(e) => setLate(Math.max(0, Number(e.target.value) || 0))} />
            <span className="mt-1 block text-xs text-muted">RM{fee} per day</span>
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Damage / cleaning (RM)</span>
            <input className="input mt-1.5" inputMode="decimal" value={damage || ""} onChange={(e) => setDamage(Number(e.target.value.replace(/[^\d.]/g, "")) || 0)} />
          </label>
        </div>
        <input className="input mt-3" placeholder="Note to renter (optional)" maxLength={100} value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="mt-4 space-y-1 rounded-xl bg-page p-4 text-sm">
          <div className="flex justify-between">
            <span>Deposit</span>
            <span>{money(b.deposit)}</span>
          </div>
          <div className="flex justify-between text-bad">
            <span>Kept</span>
            <span>− {money(deduction)}</span>
          </div>
          <div className="flex justify-between border-t border-line pt-1 font-bold">
            <span>Refund to renter</span>
            <span>{money(b.deposit - deduction)}</span>
          </div>
        </div>
        <button
          className="btn-seller mt-5 w-full"
          onClick={() => {
            completeReturn(b.id, { condition, lateDays: late, deduction, note: note.trim() || undefined });
            toast(`Rental complete. ${money(b.deposit - deduction)} refunded.`);
            onClose();
          }}
        >
          Complete rental
        </button>
      </div>
    </Modal>
  );
}
