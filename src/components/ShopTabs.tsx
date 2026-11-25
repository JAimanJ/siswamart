"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

/** Food & Services / Fashion Rental switch under the nav (screens 04, 13). */
export function ShopTabs({ active }: { active: "food" | "fashion" }) {
  return (
    <div className="container-x mt-4 md:mt-5">
      <div className="flex items-center gap-4">
        <div className="flex w-full items-center gap-1 rounded-[20px] bg-white/70 p-1.5 shadow-[0_2px_10px_rgb(30_30_45/0.04)] sm:w-auto">
          <Link
            href="/food"
            aria-current={active === "food" ? "page" : undefined}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-3 py-3 text-[13px] font-semibold whitespace-nowrap transition sm:flex-none sm:gap-2 sm:px-5 sm:text-sm md:px-8 ${
              active === "food" ? "bg-brand text-white shadow-[var(--shadow-btn)]" : "text-ink-2 hover:text-ink"
            }`}
          >
            <Icon name="bowl" size={17} />
            Food & Services
          </Link>
          <Link
            href="/fashion"
            aria-current={active === "fashion" ? "page" : undefined}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-3 py-3 text-[13px] font-semibold whitespace-nowrap transition sm:flex-none sm:gap-2 sm:px-5 sm:text-sm md:px-8 ${
              active === "fashion"
                ? "bg-[linear-gradient(110deg,#C56CF0_0%,#F0508A_100%)] text-white shadow-[0_6px_16px_rgb(240_80_138/0.3)]"
                : "text-ink-2 hover:text-ink"
            }`}
          >
            <Icon name="hanger" size={17} />
            Fashion Rental
          </Link>
        </div>
        <p className="hidden text-[13px] text-muted lg:block">
          {active === "food" ? "Food, drinks and student services" : "Rent outfits from fellow students"}
        </p>
      </div>
    </div>
  );
}
