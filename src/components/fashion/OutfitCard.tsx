"use client";

import Link from "next/link";
import type { RentalItem } from "@/data/types";
import { categoryLabel } from "@/data/catalog";
import { useDemo } from "@/lib/store";
import { toggleSaveItem } from "@/lib/actions";
import { closetById, college, moneyShort, nowOf, sessionUser, userById } from "@/lib/derive";
import { dateKey } from "@/lib/time";
import { Avatar, FloatChip } from "@/components/ui/bits";
import { Icon } from "@/components/ui/Icon";
import { GarmentArt } from "./GarmentArt";

export function OutfitCard({ item, className = "" }: { item: RentalItem; className?: string }) {
  const s = useDemo();
  const me = sessionUser(s)!;
  const closet = closetById(s, item.closetId)!;
  const owner = userById(s, closet.ownerId)!;
  const today = dateKey(nowOf(s));
  const out = s.bookings.some(
    (b) => b.itemId === item.id && (b.status === "active" || b.status === "confirmed") && b.start <= today && today <= b.end,
  );
  const saved = me.savedItemIds.includes(item.id);

  return (
    <div className={`card group relative overflow-hidden ${className}`}>
      <Link href={`/fashion/items/${item.id}`} className="block">
        <GarmentArt art={item.art} size={118} className="h-[190px] md:h-[210px]" />
        <div className="px-4 pt-3.5 pb-4">
          <p className="truncate text-[15px] font-semibold">{item.title}</p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {item.size === "One size" ? "One size" : `Size ${item.size}`} · {categoryLabel(item.category)}
          </p>
          <p className="mt-2 text-sm text-ink-2">
            {moneyShort(item.pricePerDay)}
            <span className="text-muted">/day</span>
          </p>
          <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-xs text-ink-2">
            <Avatar name={owner.name} color={owner.avatarColor} size={22} />
            <span className="truncate">
              {owner.name} · <span className="text-muted">{college(closet.college).short}</span>
            </span>
          </div>
        </div>
      </Link>
      <div className="absolute top-3 left-3">
        {item.status === "paused" ? (
          <FloatChip tone="muted">Paused</FloatChip>
        ) : out ? (
          <FloatChip tone="warn">Rented out today</FloatChip>
        ) : (
          <FloatChip tone="ok">Available</FloatChip>
        )}
      </div>
      <button
        onClick={() => toggleSaveItem(item.id)}
        className={`absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-white shadow-sm transition hover:scale-105 ${saved ? "text-seller" : "text-ink-2"}`}
        aria-label={saved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
        aria-pressed={saved}
      >
        <Icon name="heart" size={17} filled={saved} />
      </button>
    </div>
  );
}
