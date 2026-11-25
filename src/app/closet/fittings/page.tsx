"use client";

import { useDemo } from "@/lib/store";
import { answerFitting, myClosetOf } from "@/lib/lender-actions";
import { userById } from "@/lib/derive";
import { fmtDayTime } from "@/lib/time";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { Chip, EmptyState } from "@/components/ui/bits";
import { toast } from "@/components/ui/overlay";

/** Try Before Rent (P2): lenders can answer seeded fitting requests; renters can't create new ones yet. */
export default function ClosetFittings() {
  const s = useDemo();
  const closet = myClosetOf(s)!;
  const ids = new Set(s.items.filter((i) => i.closetId === closet.id).map((i) => i.id));
  const list = s.fittings.filter((f) => ids.has(f.itemId)).sort((a, b) => a.at.localeCompare(b.at));

  return (
    <div className="container-x mt-6">
      <p className="rounded-xl border border-dashed border-[#E9C46A] bg-[#FFFBEF] px-4 py-3 text-sm text-[#8A6100]">
        Try Before Rent is a P2 feature: you can answer fitting requests here, but renters can&apos;t send new ones in this prototype yet.
      </p>
      <div className="mt-5 space-y-3">
        {list.length ? (
          list.map((f) => {
            const item = s.items.find((i) => i.id === f.itemId)!;
            const renter = userById(s, f.renterId);
            return (
              <div key={f.id} className="card flex flex-wrap items-center gap-4 p-5">
                <GarmentArt art={item.art} size={36} className="size-14 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {item.title} · {renter?.name}
                  </p>
                  <p className="text-sm text-muted">
                    {fmtDayTime(f.at)} · {f.place}
                  </p>
                </div>
                {f.status === "pending" ? (
                  <div className="flex gap-2">
                    <button className="btn bg-ok-bg text-ok hover:bg-[#d6f3e0]" onClick={() => (answerFitting(f.id, "accepted"), toast("Fitting accepted"))}>
                      Accept
                    </button>
                    <button className="btn-white" onClick={() => (answerFitting(f.id, "reschedule"), toast("Asked for another time", "info"))}>
                      Other time
                    </button>
                  </div>
                ) : (
                  <Chip tone={f.status === "accepted" ? "ok" : "warn"}>{f.status === "accepted" ? "Accepted" : "Asked to reschedule"}</Chip>
                )}
              </div>
            );
          })
        ) : (
          <EmptyState emoji="dress" title="No fitting requests" />
        )}
      </div>
    </div>
  );
}
