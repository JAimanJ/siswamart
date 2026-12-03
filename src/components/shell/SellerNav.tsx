"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { IconName } from "@/components/ui/Icon";
import { LogoMark, Wordmark } from "./Logo";
import { NotificationsMenu, ProfileMenu } from "./menus";
import { useDemo } from "@/lib/store";
import { myThreads } from "@/components/orders/ChatInbox";

/** `mobile`: one of the four tabs in the phone's bottom bar (every tab is also in the scrolling row on phones). */
export type SellerTab = { href: string; label: string; icon: IconName; exact?: boolean; mobile?: boolean };

export const SHOP_TABS: SellerTab[] = [
  { href: "/seller", label: "Today", icon: "home", exact: true, mobile: true },
  { href: "/seller/orders", label: "Orders", icon: "orders", mobile: true },
  { href: "/seller/items", label: "Items", icon: "bag" },
  { href: "/seller/sales", label: "Sales", icon: "chart" },
  { href: "/seller/chats", label: "Chats", icon: "chat", mobile: true },
  { href: "/seller/shop", label: "My Shop", icon: "store", mobile: true },
];

export const CLOSET_TABS: SellerTab[] = [
  { href: "/closet", label: "Overview", icon: "home", exact: true, mobile: true },
  { href: "/closet/listings", label: "Listings", icon: "hanger", mobile: true },
  { href: "/closet/bookings", label: "Bookings", icon: "calendar", mobile: true },
  { href: "/closet/fittings", label: "Fittings", icon: "dress" },
  { href: "/closet/sales", label: "Sales", icon: "chart" },
  { href: "/closet/chats", label: "Chats", icon: "chat", mobile: true },
];

/** Unread chat messages for the logged-in user (badge on the Chats tab). */
function useUnreadChats() {
  const s = useDemo();
  return myThreads(s).reduce((n, t) => n + t.unread, 0);
}

function TabBadge({ n }: { n: number }) {
  if (!n) return null;
  return <span className="grid h-5 min-w-5 place-items-center rounded-full bg-bad px-1 text-[11px] leading-none font-bold text-white">{n}</span>;
}

export const isTabActive = (t: SellerTab, p: string) => (t.exact ? p === t.href : p.startsWith(t.href));

/** Pink "Seller Mode" header (screens 21–27). */
export function SellerNav() {
  const pathname = usePathname();
  const unread = useUnreadChats();
  const tabs = pathname.startsWith("/closet") ? CLOSET_TABS : SHOP_TABS;
  const home = tabs[0].href;
  return (
    <header className="sticky top-0 z-50 pt-2 md:pt-4">
      <div className="container-x">
        <div className="flex items-center gap-2 rounded-[var(--radius-nav)] border border-white/80 bg-white/85 px-3 py-2 shadow-[0_2px_6px_rgb(30_30_45/0.04),0_12px_32px_rgb(232_69_126/0.1)] backdrop-blur-xl md:gap-3 md:px-4 md:py-2.5">
          <Link href={home} className="flex shrink-0 items-center gap-2.5" aria-label="Seller Mode home">
            <LogoMark size={40} seller />
            <span className="hidden sm:block">
              <Wordmark seller />
            </span>
          </Link>
          <span className="rounded-full bg-[linear-gradient(110deg,#F472B6,#E8457E)] px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap text-white shadow-[0_4px_12px_rgb(232_69_126/0.3)] md:px-4 md:text-xs">
            Seller Mode
          </span>
          <nav className="ml-1 hidden items-center gap-0.5 rounded-2xl bg-seller-50 p-1 lg:flex" aria-label="Seller">
            {tabs.map((t) => {
              const active = isTabActive(t, pathname);
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-[14px] font-medium whitespace-nowrap transition xl:px-4 ${
                    active ? "bg-white text-seller shadow-[0_2px_8px_rgb(232_69_126/0.12)]" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {t.label}
                  {t.label === "Chats" && <TabBadge n={unread} />}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <NotificationsMenu />
            <ProfileMenu seller />
          </div>
        </div>
      </div>
    </header>
  );
}

export function sellerMobileTabs(pathname: string) {
  const tabs = (pathname.startsWith("/closet") ? CLOSET_TABS : SHOP_TABS).filter((t) => t.mobile);
  return tabs.map((t) => ({ href: t.href, label: t.label, icon: t.icon, match: (p: string) => isTabActive(t, p) }));
}

/** Below 1024px the pink tab row is hidden: every Seller Mode / closet section as a scrolling row instead. */
export function SellerSectionTabs() {
  const pathname = usePathname();
  const unread = useUnreadChats();
  const tabs = pathname.startsWith("/closet") ? CLOSET_TABS : SHOP_TABS;
  const row = useRef<HTMLDivElement>(null);
  // Keep the current section visible (e.g. Chats is past the right edge on a phone).
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && row.current) row.current.scrollLeft = el.offsetLeft - row.current.clientWidth / 2 + el.clientWidth / 2;
  }, [pathname]);
  return (
    <nav className="container-x mt-3 lg:hidden" aria-label="Seller sections">
      <div ref={row} className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4">
        {tabs.map((t) => {
          const active = isTabActive(t, pathname);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ${active ? "bg-seller text-white" : "bg-white text-ink-2 shadow-sm"}`}
            >
              {t.label}
              {t.label === "Chats" && <TabBadge n={unread} />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
