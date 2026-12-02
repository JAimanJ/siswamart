"use client";

import { useState } from "react";
import type { Booking } from "@/data/types";
import { useDemo } from "@/lib/store";
import { resolveDispute } from "@/lib/dispute-actions";
import { closetById, money, userById, verifyState } from "@/lib/derive";
import { fmtDay } from "@/lib/time";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { DisputeDetails } from "@/components/orders/Dispute";
import { Chip, EmptyState } from "@/components/ui/bits";
import { toast } from "@/components/ui/overlay";

/** Admin → Disputes: rental disputes with both sides; the admin sets the final deposit refund. */
export function Disputes() {
  const s = useDemo();
  const [f, setF] = useState<"open" | "resolved">("open");
  const open = s.bookings.filter((b) => b.status === "disputed" && b.dispute);
  const resolved = s.bookings.filter((b) => b.dispute?.resolution).sort((a, b) => b.dispute!.resolution!.at.localeCompare(a.dispute!.resolution!.at));
  const list = f === "open" ? open.sort((a, b) => a.dispute!.openedAt.localeCompare(b.dispute!.openedAt)) : resolved;
  return (
    <>
      <p className="text-[13px] text-muted">
        Renters can dispute a lender&apos;s return check (late days, damage, cleaning) within 7 days. Read both sides, then set how much of the deposit goes back to the renter. The booking is then completed and both are notified.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(["open", "resolved"] as const).map((k) => (
          <button key={k} onClick={() => setF(k)} className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${f === k ? "bg-brand text-white" : "bg-white text-ink-2 shadow-sm"}`}>
            {k} · {(k === "open" ? open : resolved).length}
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-4">
        {list.length ? (
          list.map((b) => <DisputeCard key={b.id} b={b} />)
        ) : (
          <EmptyState emoji="shield" title={f === "open" ? "No open disputes" : "No resolved disputes yet"} body="Rental disputes show up here when a renter disagrees with a return check." />
        )}
      </div>
    </>
  );
}

function DisputeCard({ b }: { b: Booking }) {
  const s = useDemo();
  const item = s.items.find((i) => i.id === b.itemId);
  const renter = userById(s, b.renterId);
  const closet = closetById(s, b.closetId);
  const d = b.dispute!;
  const [refund, setRefund] = useState(String(d.refundBefore));
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const presets = [
    { label: `Keep lender's deduction · ${money(d.refundBefore)}`, v: d.refundBefore },
    { label: `Split the difference · ${money(Math.round(((d.refundBefore + b.deposit) / 2) * 100) / 100)}`, v: Math.round(((d.refundBefore + b.deposit) / 2) * 100) / 100 },
    { label: `Full refund · ${money(b.deposit)}`, v: b.deposit },
  ];
  return (
    <article className="card p-5 md:p-6" data-dispute={b.id}>
      <div className="flex items-start gap-4">
        {item && <GarmentArt art={item.art} size={40} className="size-14 shrink-0 rounded-xl" />}
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {item?.title ?? "Removed listing"} · #{b.id}
          </p>
          <p className="text-xs text-muted">
            Renter {renter?.fullName} ({renter && verifyState(s, renter) === "full" ? "verified" : "unverified"}) · Lender {closet?.name} · {fmtDay(b.start)} → {fmtDay(b.end)}
          </p>
          <p className="mt-1 text-sm text-ink-2">
            Deposit {money(b.deposit)} · lender kept {money(b.returnCheck?.deduction ?? 0)} · renter got {money(d.refundBefore)}
          </p>
        </div>
        <Chip tone={d.resolution ? "ok" : "bad"}>{d.resolution ? "Resolved" : "Open"}</Chip>
      </div>
      <DisputeDetails b={b} />
      {!d.resolution && (
        <form
          className="mt-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const err = resolveDispute(b.id, Number(refund), note);
            if (err) return setError(err);
            toast(`Dispute #${b.id} resolved`);
          }}
        >
          <p className="text-sm font-semibold">Final refund to the renter</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                type="button"
                key={p.label}
                onClick={() => (setError(""), setRefund(String(p.v)))}
                className={`rounded-full px-3.5 py-2 text-sm ${Number(refund) === p.v ? "bg-brand text-white" : "border border-line bg-white"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-[180px_1fr]">
            <label className="block">
              <span className="text-xs text-muted">Refund (RM, 0–{b.deposit})</span>
              <input className="input mt-1" inputMode="decimal" aria-label="Refund to renter (RM)" value={refund} onChange={(e) => (setError(""), setRefund(e.target.value.replace(/[^\d.]/g, "")))} />
            </label>
            <label className="block">
              <span className="text-xs text-muted">Decision note (both sides see it)</span>
              <input className="input mt-1" maxLength={160} aria-label="Decision note" placeholder="e.g. Return time was confirmed in chat, late fee removed." value={note} onChange={(e) => (setError(""), setNote(e.target.value))} />
            </label>
          </div>
          {error && (
            <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primary mt-4">
            Resolve dispute
          </button>
        </form>
      )}
    </article>
  );
}
