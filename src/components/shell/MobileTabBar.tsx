"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/overlay";
import { ProfilePanel } from "./menus";

type Tab = { href: string; label: string; icon: IconName; match: (p: string) => boolean };

const BUYER_TABS: Tab[] = [
  { href: "/", label: "Home", icon: "home", match: (p) => p === "/" },
  { href: "/food", label: "Shop", icon: "bag", match: (p) => p.startsWith("/food") || p.startsWith("/fashion") },
  { href: "/search", label: "Search", icon: "search", match: (p) => p.startsWith("/search") },
  { href: "/orders", label: "Orders", icon: "orders", match: (p) => p.startsWith("/orders") },
];

/** Bottom tab bar for phones (below 768px). Desktop uses the top nav instead. */
export function MobileTabBar({ tabs = BUYER_TABS, accent = "text-brand", until = "md" }: { tabs?: Tab[]; accent?: string; until?: "md" | "lg" }) {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  return (
    <>
      <nav
        className={`fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl ${until === "lg" ? "lg:hidden" : "md:hidden"}`}
        aria-label="Main"
      >
        <div className="grid grid-cols-5">
          {tabs.map((t) => {
            const active = t.match(pathname);
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active ? accent : "text-muted"}`}
              >
                <Icon name={t.icon} size={21} strokeWidth={active ? 2.1 : 1.8} />
                {t.label}
              </Link>
            );
          })}
          <button
            onClick={() => setMenu(true)}
            className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-muted"
          >
            <Icon name="user" size={21} />
            Me
          </button>
        </div>
      </nav>
      <Modal open={menu} onClose={() => setMenu(false)}>
        <ProfilePanel close={() => setMenu(false)} />
      </Modal>
    </>
  );
}
