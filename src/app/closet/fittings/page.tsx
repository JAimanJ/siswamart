"use client";

import { useState } from "react";
import type { FittingRequest } from "@/data/types";
import { useDemo } from "@/lib/store";
import { myClosetOf } from "@/lib/lender-actions";
import { acceptFitting, suggestFittingTime } from "@/lib/fitting-actions";
import { nowOf, userById } from "@/lib/derive";
import { addMinutes, fmtDayTime, parse } from "@/lib/time";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { FittingForm } from "@/components/fashion/FittingForm";
import { Chip, EmptyState, type Tone } from "@/components/ui/bits";
import { toast } from "@/components/ui/overlay";

const ORDER: Record<FittingRequest["status"], number> = { pending: 0, reschedule: 1, accepted: 2, cancelled: 3 };
const CHIP: Record<FittingRequest["status"], { label: string; tone: Tone }> = {
  pending: { label: "New request", tone: "seller" },
  reschedule: { label: "New time suggested · waiting", tone: "warn" },
  accepted: { label: "Accepted", tone: "ok" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

/** Try Before Rent, lender side: answer fitting requests from renters. */
export default function ClosetFittings() {
  const s = useDemo();
  const closet = myClosetOf(s)!;
  const now = nowOf(s);
  const [suggestFor, setSuggestFor] = useState<FittingRequest | null>(null);
  const ids = new Set(s.items.filter((i) => i.closetId === closet.id).map((i) => i.id));
  const list = s.fittings.filter((f) => ids.has(f.itemId)).sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.at.localeCompare(b.at));

  return (
    <div className="container-x mt-6">
      <p className="text-sm text-muted">Renters who want to try an outfit on before booking ask for a fitting here. Accept the time or suggest another one.</p>
      <div className="mt-5 space-y-3">
        {list.length ? (
          list.map((f) => {
            const item = s.items.find((i) => i.id === f.itemId)!;
            const renter = userById(s, f.renterId);
            const past = f.status === "accepted" && parse(f.at) < now;
            const chip = past ? { label: "Done", tone: "muted" as Tone } : CHIP[f.status];
            return (
              <article key={f.id} className="card flex flex-wrap items-center gap-4 p-5" data-fitting={f.id}>
                <GarmentArt art={item.art} size={36} className="size-14 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {item.title} · {renter?.name}
                  </p>
                  <p className={`text-sm ${f.status === "reschedule" ? "text-muted line-through" : "text-ink-2"}`}>
                    {fmtDayTime(f.at)} · {f.place}
                  </p>
                  {f.suggested && (
                    <p className="text-sm font-medium text-warn">
                      You suggested {fmtDayTime(f.suggested.at)} · {f.suggested.place}
                    </p>
                  )}
                  {f.note && <p className="mt-1 text-xs text-muted">“{f.note}”</p>}
                  <p className="mt-1 text-xs text-muted">#{f.id}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone={chip.tone}>{chip.label}</Chip>
                  {f.status === "pending" && (
                    <>
                      <button className="btn bg-ok-bg text-ok hover:bg-[#d6f3e0]" onClick={() => (acceptFitting(f.id), toast("Fitting accepted"))}>
                        Accept
                      </button>
                      <button className="btn-white" onClick={() => setSuggestFor(f)}>
                        Suggest another time
                      </button>
                    </>
                  )}
                  {f.status === "reschedule" && (
                    <button className="btn-white" onClick={() => setSuggestFor(f)}>
                      Change suggestion
                    </button>
                  )}
                </div>
              </article>
            );
          })
        ) : (
          <EmptyState emoji="dress" title="No fitting requests" body="When a renter asks to try something on, it shows up here." />
        )}
      </div>
      <FittingForm
        open={!!suggestFor}
        onClose={() => setSuggestFor(null)}
        title="Suggest another time"
        intro={suggestFor ? `${userById(s, suggestFor.renterId)?.name} asked for ${fmtDayTime(suggestFor.at)}. They can take your time or cancel.` : ""}
        submitLabel="Send suggestion"
        initial={{ at: suggestFor ? (suggestFor.suggested?.at ?? addMinutes(suggestFor.at, 60)) : "", place: suggestFor?.suggested?.place ?? suggestFor?.place ?? "" }}
        onSubmit={(v) => {
          const err = suggestFittingTime(suggestFor!.id, v.at, v.place, v.note);
          if (!err) toast("New time sent", "info");
          return err;
        }}
      />
    </div>
  );
}
