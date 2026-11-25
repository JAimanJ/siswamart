"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Logo } from "./Logo";
import { ChatButton, LocationMenu, NotificationsMenu, ProfileMenu, SavedButton } from "./menus";

const NAV: { href: string; label: string; icon: IconName; match: (p: string) => boolean }[] = [
  { href: "/", label: "Home", icon: "home", match: (p) => p === "/" },
  { href: "/food", label: "Shop", icon: "bag", match: (p) => p.startsWith("/food") || p.startsWith("/fashion") },
  { href: "/orders", label: "My Orders", icon: "orders", match: (p) => p.startsWith("/orders") },
];

export function NavSearch({ className = "", placeholder = "Cari di SiswaMart…" }: { className?: string; placeholder?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className={`items-center gap-2 rounded-full bg-chip px-4 py-2.5 ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
      }}
    >
      <Icon name="search" size={17} className="shrink-0 text-muted" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        aria-label="Search SiswaMart"
        className="w-full min-w-0 bg-transparent text-[13px] outline-none placeholder:text-muted"
      />
    </form>
  );
}

export function TopNav() {
  const pathname = usePathname();
  const showSearch = pathname !== "/food" && pathname !== "/search";
  return (
    <header className="sticky top-0 z-50 pt-2 md:pt-4">
      <div className="container-x">
        <div className="flex items-center gap-2 rounded-[var(--radius-nav)] border border-white/80 bg-white/85 px-3 py-2 shadow-[var(--shadow-nav)] backdrop-blur-xl md:gap-3 md:px-4 md:py-2.5">
          <div className="md:hidden">
            <Logo size={36} />
          </div>
          <div className="hidden md:block">
            <Logo size={44} />
          </div>
          <nav className="ml-2 hidden items-center gap-1 rounded-2xl bg-chip p-1 md:flex" aria-label="Main">
            {NAV.map((n) => {
              const active = n.match(pathname);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-[14px] font-medium whitespace-nowrap transition xl:px-4 ${
                    active ? "bg-white text-brand shadow-[0_2px_8px_rgb(30_30_45/0.08)]" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  <Icon name={n.icon} size={17} className="hidden lg:block" />
                  {n.label}
                </Link>
              );
            })}
          </nav>
          {showSearch && <NavSearch className="hidden max-w-[240px] min-w-[110px] flex-1 lg:flex" placeholder="Cari di Siswa…" />}
          <div className="ml-auto flex items-center gap-0.5 md:gap-1">
            <div className="hidden lg:block">
              <LocationMenu />
            </div>
            <div className="lg:hidden">
              <LocationMenu compact />
            </div>
            <div className="hidden lg:flex">
              <ChatButton />
              <SavedButton />
            </div>
            <NotificationsMenu />
            <div className="ml-1 hidden md:block">
              <ProfileMenu />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
