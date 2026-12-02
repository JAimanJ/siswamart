"use client";

import { useState } from "react";
import type { Booking } from "@/data/types";
import { useDemo } from "@/lib/store";
import { DISPUTE_DAYS, canDispute, raiseDispute, replyToDispute } from "@/lib/dispute-actions";
import { money, userById } from "@/lib/derive";
import { fmtDayTime } from "@/lib/time";
import { Modal, toast } from "@/components/ui/overlay";

/** Renter: "Raise a dispute" on a completed rental whose return check kept part of the deposit. */
export function RaiseDisputeButton({ b, className = "btn-white py-2" }: { b: Booking; className?: string }) {
  const s = useDemo();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  if (!s.session || !canDispute(s, b, s.session.userId)) return null;
  const rc = b.returnCheck!;
  return (
    <>
      <button className={className} onClick={() => setOpen(true)}>
        Raise a dispute
      </button>
      <Modal open={open} onClose={() => setOpen(false)} labelledBy={`dsp-${b.id}`}>
        <form
          className="p-6 pt-8"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const err = raiseDispute(b.id, reason);
            if (err) return setError(err);
            setOpen(false);
            toast("Dispute sent to SiswaHub. You'll be notified of the decision.", "info");
          }}
        >
          <h2 id={`dsp-${b.id}`} className="text-lg font-semibold">
            Dispute the return check · #{b.id}
          </h2>
          <p className="mt-1 text-sm text-muted">
            A SiswaHub admin sees your reason and the lender&apos;s return check, then decides the final refund. You can dispute within {DISPUTE_DAYS} days of the check.
          </p>
          <div className="mt-4 space-y-1 rounded-xl bg-page p-4 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted">Lender&apos;s check</span>
              <span className="text-right font-medium">
                {rc.condition}
                {rc.lateDays ? ` · ${rc.lateDays} late day(s)` : ""}
              </span>
            </div>
            {rc.note && <p className="text-right text-xs text-muted">“{rc.note}”</p>}
            <div className="flex justify-between">
              <span className="text-muted">Deposit</span>
              <span>{money(b.deposit)}</span>
            </div>
            <div className="flex justify-between text-bad">
              <span>Kept by the lender</span>
              <span>− {money(rc.deduction)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-1 font-semibold">
              <span>Refunded to you</span>
              <span>{money(b.deposit - rc.deduction)}</span>
            </div>
          </div>
          <label htmlFor={`dspr-${b.id}`} className="mt-4 block text-sm font-semibold">
            Why do you disagree?
          </label>
          <textarea
            id={`dspr-${b.id}`}
            rows={3}
            maxLength={300}
            className="input mt-1.5 resize-none"
            placeholder="e.g. I returned it on time at 7 PM; the lender was late to the lobby."
            value={reason}
            onChange={(e) => (setError(""), setReason(e.target.value))}
          />
          {error && (
            <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
              {error}
            </p>
          )}
          <div className="mt-5 flex gap-2">
            <button type="button" className="btn-white flex-1" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-danger flex-1">
              Send dispute
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

/** Both sides of a dispute and, once resolved, the admin's decision. Used on the renter's, lender's and admin's cards. */
export function DisputeDetails({ b }: { b: Booking }) {
  const s = useDemo();
  const d = b.dispute;
  if (!d) return null;
  const rc = b.returnCheck;
  const renter = userById(s, b.renterId);
  const lender = userById(s, s.closets.find((c) => c.id === b.closetId)?.ownerId);
  return (
    <div className={`mt-4 rounded-xl border p-4 text-sm ${d.resolution ? "border-line bg-page" : "border-[#F5C2C2] bg-bad-bg/40"}`}>
      <p className="font-semibold">{d.resolution ? "Dispute resolved" : "Dispute open · SiswaHub is reviewing"}</p>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wide text-muted uppercase">Renter · {renter?.name}</p>
          <p className="mt-1 break-words text-ink-2">“{d.reason}”</p>
          <p className="mt-1 text-xs text-muted">Opened {fmtDayTime(d.openedAt)}</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wide text-muted uppercase">Lender · {lender?.name}</p>
          {rc && (
            <p className="mt-1 text-ink-2">
              Return check: {rc.condition}
              {rc.lateDays ? ` · ${rc.lateDays} late day(s)` : ""} · kept {money(rc.deduction)}
              {rc.note ? ` · “${rc.note}”` : ""}
            </p>
          )}
          {d.lenderReply ? <p className="mt-1 break-words text-ink-2">“{d.lenderReply}”</p> : !d.resolution && <p className="mt-1 text-xs text-muted">No reply from the lender yet.</p>}
        </div>
      </div>
      {d.resolution && (
        <p className="mt-3 border-t border-line pt-3 text-ink-2">
          <b>SiswaHub decision:</b> {money(d.resolution.refund)} of the {money(b.deposit)} deposit refunded to {renter?.name}
          {d.resolution.refund !== d.refundBefore ? ` (was ${money(d.refundBefore)})` : " (the lender's deduction stands)"}. “{d.resolution.note}”
        </p>
      )}
    </div>
  );
}

/** Lender: add their side to an open dispute. */
export function DisputeReplyButton({ b }: { b: Booking }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(b.dispute?.lenderReply ?? "");
  const [error, setError] = useState("");
  if (b.status !== "disputed" || !b.dispute) return null;
  return (
    <>
      <button className="btn-white" onClick={() => setOpen(true)}>
        {b.dispute.lenderReply ? "Edit your side" : "Add your side"}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} labelledBy={`dsr-${b.id}`}>
        <form
          className="p-6 pt-8"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const err = replyToDispute(b.id, text);
            if (err) return setError(err);
            setOpen(false);
            toast("Your side was sent to SiswaHub");
          }}
        >
          <h2 id={`dsr-${b.id}`} className="text-lg font-semibold">
            Your side · dispute #{b.id}
          </h2>
          <p className="mt-1 text-sm text-muted">The admin sees this next to your return check and the renter&apos;s reason.</p>
          <textarea
            rows={3}
            maxLength={300}
            aria-label="Your side"
            className="input mt-4 resize-none"
            placeholder="e.g. The zip closed fine when I checked it before pickup."
            value={text}
            onChange={(e) => (setError(""), setText(e.target.value))}
          />
          {error && (
            <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn-seller mt-5 w-full">
            Send to SiswaHub
          </button>
        </form>
      </Modal>
    </>
  );
}
