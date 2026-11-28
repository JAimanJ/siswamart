"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { isDemoAccount } from "@/data/seed";
import { useDemo } from "@/lib/store";
import { switchRole } from "@/lib/actions";
import { myShopOf, selectShop } from "@/lib/seller-actions";
import { sessionUser, shopStatus } from "@/lib/derive";
import { Emoji } from "@/components/ui/Emoji";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/bits";
import { Popover } from "@/components/ui/Popover";
import { showComingSoon, toast } from "@/components/ui/overlay";

/** Guard + "My shop" bar for every Seller Mode page (screens 21–23). */
export default function SellerLayout({ children }: { children: ReactNode }) {
  const s = useDemo();
  const router = useRouter();
  const u = sessionUser(s)!;
  const isSeller = u.roles.includes("food_seller");
  const shop = myShopOf(s);
  const needsSwitch = isSeller && s.session?.activeRole !== "food_seller";

  useEffect(() => {
    if (needsSwitch) switchRole("food_seller");
  }, [needsSwitch]);

  if (!isSeller || !shop) {
    const pending = s.applications.find((a) => a.userId === u.id && a.role === "food_seller" && a.status !== "rejected" && a.status !== "approved");
    return (
      <div className="container-x mt-10">
        <title>Seller Mode · SiswaMart by SiswaHub</title>
        <div className="card mx-auto flex max-w-lg flex-col items-center px-6 py-12 text-center">
          <Emoji name="ramen" size={56} />
          <h1 className="mt-4 text-2xl font-semibold">{pending ? "Your application is in review" : "You're not a food seller yet"}</h1>
          <p className="mt-2 max-w-sm text-sm text-muted">
            {pending
              ? "The SiswaHub team is reviewing it. Approval unlocks Seller Mode on this same profile."
              : "Apply to sell food or services in your college. Approval unlocks Seller Mode on this same profile."}
          </p>
          <div className="mt-6 flex gap-2">
            <Link href="/" className="btn-white">
              Back to buying
            </Link>
            {!pending && (
              <Link href="/apply/food-seller" className="btn-seller">
                Apply to sell
              </Link>
            )}
          </div>
          <p className="mt-6 text-xs text-muted">Demo: Kak Lin is a ready-made seller (profile menu → Demo · switch account).</p>
        </div>
      </div>
    );
  }

  const st = shopStatus(s, shop);
  const newCount = s.orders.filter((o) => o.shopId === shop.id && o.status === "requested").length;
  const myShops = s.shops.filter((x) => u.shopIds.includes(x.id));
  const isLender = u.roles.includes("lender");

  return (
    <>
      <title>{`Seller Mode · ${shop.name} · SiswaMart`}</title>
      <div className="container-x mt-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[20px] border border-seller-100 bg-seller-50/80 px-4 py-2.5">
          <span className="text-sm font-semibold">My shop</span>
          <Popover
            label="Choose shop"
            align="left"
            panelClass="w-72"
            trigger={(open) => (
              <span className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-semibold shadow-sm">
                <Emoji name={shop.emoji} size={18} />
                <span className="max-w-[160px] truncate sm:max-w-none">{shop.name}</span>
                <Icon name={open ? "chevron-up" : "chevron-down"} size={14} className="text-muted" />
              </span>
            )}
          >
            {(close) => (
              <div className="p-2">
                {myShops.map((x) => (
                  <button
                    key={x.id}
                    onClick={() => {
                      selectShop(x.id);
                      close();
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${x.id === shop.id ? "bg-seller-50 font-semibold" : "hover:bg-page"}`}
                  >
                    <Emoji name={x.emoji} size={22} /> <span className="flex-1">{x.name}</span>
                    {x.id === shop.id && <Icon name="check" size={16} className="text-seller" />}
                  </button>
                ))}
                {isLender && (
                  <button
                    onClick={() => {
                      close();
                      switchRole("lender");
                      router.push("/closet");
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-page"
                  >
                    <Emoji name="dress" size={22} /> My closet
                  </button>
                )}
                <button
                  onClick={() => {
                    close();
                    showComingSoon("A second shop", "One shop per seller in the prototype. Multiple shops on one profile are planned.");
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-muted hover:bg-page"
                >
                  <Icon name="plus" size={18} /> Open another shop
                </button>
              </div>
            )}
          </Popover>
          <Chip tone={st.state === "open" ? "ok" : st.state === "busy" || st.state === "full" ? "warn" : "muted"} dot>
            {st.label}
          </Chip>
          <span className="hidden text-[13px] text-muted sm:inline">{st.detail}</span>
          {isLender ? (
            <button
              onClick={() => {
                switchRole("lender");
                router.push("/closet");
              }}
              className="text-sm font-semibold text-seller"
            >
              My closet →
            </button>
          ) : (
            <Link href="/apply/lender" className="text-sm font-semibold text-seller">
              + Open a closet
            </Link>
          )}
          <div className="ml-auto flex items-center gap-2">
            {isDemoAccount(u.id) && <span className="pill hidden bg-seller-100 text-seller md:inline-flex">Demo seller: {u.name}</span>}
            <button
              className="btn-white py-2"
              onClick={() => {
                switchRole("buyer");
                toast("Switched to Buyer Mode", "info");
                router.push("/");
              }}
            >
              Switch to Buyer Mode
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3 px-1">
          <span className="text-sm font-semibold">Today</span>
          <Link
            href="/seller/orders"
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium ${
              newCount ? "border-seller bg-white text-seller" : "border-line bg-white text-ink-2"
            }`}
          >
            <Emoji name="ramen" size={16} /> {newCount} new food order{newCount === 1 ? "" : "s"}
          </Link>
        </div>
      </div>
      {children}
    </>
  );
}
