"use client";

import { use, useEffect, type ReactNode } from "react";
import { browser } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { isStorageOk, useDemo } from "@/lib/store";
import { sessionUser } from "@/lib/derive";
import { OverlayRoot } from "@/components/ui/overlay";
import { TopNav } from "./TopNav";
import { SellerNav, SellerSectionTabs, sellerMobileTabs } from "./SellerNav";
import { MobileTabBar } from "./MobileTabBar";
import { ROLE_HOME } from "./menus";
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
  const isResetPage = pathname === "/reset";

  const role = s.session?.activeRole ?? "buyer";
  useEffect(() => {
    if (isResetPage) return;
    if (!user && !isAuthPage) router.replace("/login");
    if (user && isAuthPage) router.replace(ROLE_HOME[role]);
  }, [user, isAuthPage, isResetPage, router, role]);

  if (isResetPage) {
    return (
      <>
        {children}
        <OverlayRoot />
      </>
    );
  }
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
        <SellerSectionTabs />
        <StorageWarning />
        <main className="flex-1 pb-24 lg:pb-0">{children}</main>
        <Footer seller />
        <MobileTabBar tabs={sellerMobileTabs(pathname)} accent="text-seller" until="lg" />
        <OverlayRoot />
      </div>
    );
  }

  return (
    <>
      <TopNav />
      <StorageWarning />
      <main className="flex-1 pb-24 md:pb-0">{children}</main>
      <Footer />
      <MobileTabBar />
      <OverlayRoot />
    </>
  );
}

function Footer({ seller = false }: { seller?: boolean }) {
  return (
    <footer className={`mt-16 mb-20 ${seller ? "lg:mb-0" : "md:mb-0"}`}>
      <div className="container-x flex flex-col items-center justify-between gap-3 border-t border-line py-6 text-xs text-muted md:flex-row">
        <p>
          <span className="font-semibold text-ink-2">SiswaMart</span> by SiswaHub · UiTM Shah Alam · ENT600 prototype
        </p>
        <span>Data stays in this browser</span>
      </div>
    </footer>
  );
}

/** Shown when the browser refuses to save (private mode, storage full, blocked). */
function StorageWarning() {
  useDemo(); // re-render after each change, when the save result is known
  if (isStorageOk()) return null;
  return (
    <div className="container-x mt-3">
      <p className="rounded-xl border border-[#F3D9A4] bg-warn-bg px-4 py-2.5 text-sm text-warn" role="status">
        This browser isn&apos;t saving your changes (private mode or storage full). Your changes last until you reload the page.
      </p>
    </div>
  );
}
