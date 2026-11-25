"use client";

import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/lib/store";
import { addToCart } from "@/lib/actions";
import { cartTotals, itemById, money, sessionUser, shopById } from "@/lib/derive";
import { Modal, toast } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/Icon";

/**
 * Add-to-order with a "start a new order?" check, because one order request goes to one seller.
 * Render `modal` somewhere in the page.
 */
export function useAddToCart(onAdded?: (itemId: string) => void) {
  const s = useDemo();
  const [pending, setPending] = useState<string | null>(null);
  const me = sessionUser(s)!;
  const cart = s.carts[me.id];

  const add = (itemId: string) => {
    const r = addToCart(itemId);
    if (r === "other-shop") setPending(itemId);
    else {
      const it = itemById(s, itemId);
      toast(`${it?.name ?? "Item"} added to your order`);
      onAdded?.(itemId);
    }
  };

  const currentShop = cart ? shopById(s, cart.shopId) : undefined;
  const nextShop = pending ? shopById(s, itemById(s, pending)?.shopId ?? "") : undefined;

  const modal = (
    <Modal open={!!pending} onClose={() => setPending(null)} labelledBy="replace-title">
      <div className="p-6 pt-8">
        <h2 id="replace-title" className="text-lg font-semibold">
          Start a new order?
        </h2>
        <p className="mt-2 text-sm text-muted">
          Each order request goes to one seller. Your order from <b className="text-ink">{currentShop?.name}</b> will be
          cleared so you can order from <b className="text-ink">{nextShop?.name}</b>.
        </p>
        <div className="mt-6 flex gap-2">
          <button className="btn-white flex-1" onClick={() => setPending(null)}>
            Keep current
          </button>
          <button
            className="btn-primary flex-1"
            onClick={() => {
              if (pending) {
                addToCart(pending, { replace: true });
                toast("New order started");
                onAdded?.(pending);
              }
              setPending(null);
            }}
          >
            Start new order
          </button>
        </div>
      </div>
    </Modal>
  );

  return { add, modal };
}

/** Floating bar that shows the current order request while browsing food. */
export function CartBar({ hideForShop }: { hideForShop?: string }) {
  const s = useDemo();
  const me = sessionUser(s)!;
  const cart = s.carts[me.id];
  if (!cart || !cart.lines.length || cart.shopId === hideForShop) return null;
  const shop = shopById(s, cart.shopId);
  const t = cartTotals(s, cart);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[72px] z-40 px-4 md:bottom-6">
      <Link
        href={`/food/shops/${cart.shopId}?cart=1`}
        className="anim-pop pointer-events-auto mx-auto flex max-w-xl items-center gap-3 rounded-2xl bg-brand px-4 py-3 text-white shadow-[0_14px_34px_rgb(108_92_231/0.45)]"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-white/20">
          <Icon name="cart" size={19} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">
            {t.count} item{t.count > 1 ? "s" : ""} · {money(t.subtotal)}
          </span>
          <span className="block truncate text-xs text-white/80">{shop?.name}</span>
        </span>
        <span className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-brand">View order</span>
      </Link>
    </div>
  );
}
