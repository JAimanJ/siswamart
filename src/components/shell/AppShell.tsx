"use client";

import { use, useEffect, type ReactNode } from "react";
import { browser } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { useDemo } from "@/lib/store";
import { sessionUser } from "@/lib/derive";
import { OverlayRoot } from "@/components/ui/overlay";
import { TopNav } from "./TopNav";
import { SellerNav, sellerMobileTabs } from "./SellerNav";
import { MobileTabBar } from "./MobileTabBar";
import { PrototypeBadge, ROLE_HOME } from "./menus";
import { Splash } from "./Splash";

/**
 * Client-only app frame. `use(browser())` keeps this out of the server prerender,
 * because every page depends on demo data stored in localStorage.
 */
export function AppShell({ children }: { children: ReactNode }) {
  use(browser("SiswaMart keeps all demo data in this browser's localStorage."));
  const s = useDemo();
  const pathname = usePathname();
  const router = useRouter();
  const user = sessionUser(s);
  const isAuthPage = pathname === "/login";

  const role = s.session?.activeRole ?? "buyer";
  useEffect(() => {
    if (!user && !isAuthPage) router.replace("/login");
    if (user && isAuthPage) router.replace(ROLE_HOME[role]);
  }, [user, isAuthPage, router, role]);

  if (isAuthPage) {
    return (
      <>
        {user ? <Splash /> : children}
        <OverlayRoot />
      </>
    );
  }
  if (!user) return <Splash />;

  const seller = pathname.startsWith("/seller") || pathname.startsWith("/closet");
  if (seller) {
    return (
      <div className="flex min-h-dvh flex-col bg-[linear-gradient(180deg,#FFF0F5_0%,#FFF7FA_45%,#FFF1F6_100%)]">
        <SellerNav />
        <main className="flex-1 pb-24 md:pb-0">{children}</main>
        <Footer />
        <MobileTabBar tabs={sellerMobileTabs(pathname)} accent="text-seller" />
        <OverlayRoot />
      </div>
    );
  }

  return (
    <>
      <TopNav />
      <main className="flex-1 pb-24 md:pb-0">{children}</main>
      <Footer />
      <MobileTabBar />
      <OverlayRoot />
    </>
  );
}

function Footer() {
  return (
    <footer className="mt-16 mb-20 md:mb-0">
      <div className="container-x flex flex-col items-center justify-between gap-3 border-t border-line py-6 text-xs text-muted md:flex-row">
        <p>
          <span className="font-semibold text-ink-2">SiswaMart</span> by SiswaHub · UiTM Shah Alam · ENT600 prototype
        </p>
        <div className="flex items-center gap-3">
          <span>Data stays in this browser</span>
          <PrototypeBadge />
        </div>
      </div>
    </footer>
  );
}
