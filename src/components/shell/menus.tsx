"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CollegeId, Role } from "@/data/types";
import { COLLEGES, DEMO_ACCOUNTS } from "@/data/seed";
import { useDemo, resetDemo } from "@/lib/store";
import { login, logout, markAllRead, setBrowsingLocation, switchRole } from "@/lib/actions";
import { college, locationOf, nowOf, sessionUser, unreadCount, verifyState } from "@/lib/derive";
import { ago } from "@/lib/time";
import { Icon } from "@/components/ui/Icon";
import { Emoji } from "@/components/ui/Emoji";
import { Avatar } from "@/components/ui/bits";
import { Popover } from "@/components/ui/Popover";
import { Modal, showComingSoon, toast } from "@/components/ui/overlay";

export const ROLE_HOME: Record<Role, string> = {
  buyer: "/",
  food_seller: "/seller",
  lender: "/closet",
  admin: "/admin",
};

const VERIFY_LABEL = {
  unverified: "Unverified",
  identity: "Email verified",
  location: "Location only",
  full: "Verified",
} as const;

// ---------- Profile & role switcher ----------

export function ProfilePanel({ close }: { close: () => void }) {
  const s = useDemo();
  const router = useRouter();
  const u = sessionUser(s)!;
  const active = s.session!.activeRole;
  const vs = verifyState(s, u);
  const loc = locationOf(s, u);
  const [confirmReset, setConfirmReset] = useState(false);
  const pendingApp = (role: "food_seller" | "lender") =>
    s.applications.find((a) => a.userId === u.id && a.role === role && (a.status === "submitted" || a.status === "needs_info"));

  const go = (href: string) => {
    close();
    router.push(href);
  };

  const pick = (role: Role) => {
    switchRole(role);
    toast(
      role === "buyer"
        ? "Switched to Buyer"
        : role === "food_seller"
          ? "Switched to Seller Mode"
          : role === "lender"
            ? "Switched to your closet"
            : "Switched to Admin",
      "info",
    );
    go(ROLE_HOME[role]);
  };

  const roles: { role: Role; title: string; sub: string; emoji: string; apply?: string }[] = [
    { role: "buyer", title: "Buyer", sub: "Buy food & rent clothes", emoji: "cart" },
    { role: "food_seller", title: "Food seller", sub: "Sell food & services in your college", emoji: "ramen", apply: "/apply/food-seller" },
    { role: "lender", title: "Lender", sub: "Rent out your clothes", emoji: "dress", apply: "/apply/lender" },
  ];
  if (u.roles.includes("admin")) roles.push({ role: "admin", title: "Admin", sub: "Review applications & users", emoji: "shield" });

  return (
    <div className="p-2">
      <div className="flex items-center gap-3 px-3 pt-3 pb-4">
        <Avatar name={u.name} color={u.avatarColor} size={44} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{u.name}</p>
          <p className="truncate text-xs text-muted">Blok {loc.block} · UiTM Shah Alam</p>
        </div>
      </div>
      <div className="mx-3 border-t border-line" />
      <p className="px-3 pt-3 pb-2 text-[11px] font-bold tracking-[0.1em] text-muted uppercase">Switch role · same profile</p>
      <ul className="space-y-1">
        {roles.map((r) => {
          const has = u.roles.includes(r.role);
          const isActive = active === r.role;
          const pending = r.role === "food_seller" || r.role === "lender" ? pendingApp(r.role) : undefined;
          return (
            <li key={r.role}>
              <div
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${isActive ? "bg-brand-100" : has ? "hover:bg-page" : ""}`}
              >
                <Emoji name={r.emoji} size={24} />
                <button
                  type="button"
                  disabled={!has}
                  onClick={() => (isActive ? close() : pick(r.role))}
                  className="min-w-0 flex-1 text-left disabled:cursor-default"
                >
                  <span className="block text-sm font-medium">{r.title}</span>
                  <span className="block text-xs text-muted">{r.sub}</span>
                </button>
                {isActive && <Icon name="check" size={16} className="text-brand" />}
                {!has && pending && <span className="pill bg-warn-bg text-[11px] text-warn">Pending</span>}
                {!has && !pending && r.apply && (
                  <button onClick={() => go(r.apply!)} className="pill bg-brand-100 text-brand hover:bg-brand-200">
                    Apply
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mx-3 my-2 border-t border-line" />
      <MenuLink onClick={() => go("/profile")} icon="user">
        Profile
      </MenuLink>
      <MenuLink onClick={() => (close(), showComingSoon("Saved items & lenders", "Wishlist and favourite lenders are planned (P1). You can already tap the heart on outfits; the saved list page comes next."))} icon="heart">
        Saved items & lenders
      </MenuLink>
      <MenuLink onClick={() => go("/verify")} icon="shield" right={<span className={`text-xs ${vs === "full" ? "text-ok" : "text-muted"}`}>{VERIFY_LABEL[vs]}</span>}>
        Student verification
      </MenuLink>
      <MenuLink onClick={() => go("/admin")} icon="lock">
        Admin panel (demo)
      </MenuLink>
      <div className="mx-3 my-2 border-t border-line" />
      <div className="px-3 pt-1 pb-2">
        <p className="text-[11px] font-bold tracking-[0.1em] text-muted uppercase">Demo · switch account</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {DEMO_ACCOUNTS.filter((d) => d.userId !== u.id).map((d) => {
            const du = s.users.find((x) => x.id === d.userId);
            if (!du) return null;
            return (
              <button
                key={d.userId}
                onClick={() => {
                  login(d.userId, d.startRole);
                  toast(`Now using ${du.name} (${d.role})`, "info");
                  go(ROLE_HOME[d.startRole]);
                }}
                title={`${du.name} · ${d.role}`}
                className="flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pr-2.5 pl-1 text-xs font-medium hover:border-brand-300"
              >
                <Avatar name={du.name} color={du.avatarColor} size={22} />
                {du.name}
                {d.chipHint && <span className="text-muted">· {d.chipHint}</span>}
              </button>
            );
          })}
        </div>
      </div>
      <MenuLink onClick={() => setConfirmReset(true)} icon="refresh">
        Reset demo data
      </MenuLink>
      <MenuLink
        onClick={() => {
          close();
          logout();
          router.replace("/login");
        }}
        icon="logout"
      >
        Log out
      </MenuLink>
      <div className="px-3 pt-2 pb-2">
        <PrototypeBadge />
      </div>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} labelledBy="reset-title">
        <div className="p-6 pt-8">
          <h2 id="reset-title" className="text-lg font-semibold">
            Reset demo data?
          </h2>
          <p className="mt-2 text-sm text-muted">
            This puts every shop, order, booking and account back to the starting demo state, on this browser only. You
            stay logged in.
          </p>
          <div className="mt-6 flex gap-2">
            <button className="btn-white flex-1" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
            <button
              className="btn-primary flex-1"
              onClick={() => {
                resetDemo(true);
                setConfirmReset(false);
                toast("Demo data restored");
                go("/");
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function MenuLink({
  children,
  onClick,
  icon,
  right,
}: {
  children: React.ReactNode;
  onClick: () => void;
  icon: Parameters<typeof Icon>[0]["name"];
  right?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-page"
    >
      <Icon name={icon} size={17} className="text-muted" />
      <span className="flex-1">{children}</span>
      {right}
    </button>
  );
}

export function PrototypeBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#E9C46A] bg-[#FFF9E6] px-2.5 py-1 text-[11px] font-semibold text-[#8A6100] ${className}`}
    >
      <span className="size-1.5 rounded-full bg-[#E9A23B]" />
      Prototype · demo data
    </span>
  );
}

export function ProfileMenu({ seller = false }: { seller?: boolean }) {
  const s = useDemo();
  const u = sessionUser(s)!;
  const role = s.session!.activeRole;
  return (
    <Popover
      label="Profile and role menu"
      panelClass="w-[310px]"
      trigger={() => (
        <span className="relative block">
          <Avatar
            name={u.name}
            color={seller ? "linear-gradient(140deg,#F472B6,#E8457E)" : u.avatarColor}
            size={40}
            className="ring-2 ring-white"
          />
          <span className="absolute -right-1 -bottom-1 grid size-[18px] place-items-center rounded-full bg-white shadow">
            <Emoji name={role === "buyer" ? "cart" : role === "food_seller" ? "ramen" : role === "lender" ? "dress" : "shield"} size={12} />
          </span>
        </span>
      )}
    >
      {(close) => <ProfilePanel close={close} />}
    </Popover>
  );
}

// ---------- Location ----------

export function LocationMenu({ compact = false }: { compact?: boolean }) {
  const s = useDemo();
  const u = sessionUser(s)!;
  const loc = locationOf(s, u);
  return (
    <Popover
      label="Change your college and block"
      panelClass="w-[290px]"
      trigger={(open) => (
        <span
          className={`flex items-center gap-1.5 rounded-full bg-chip font-semibold whitespace-nowrap text-ink ${compact ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-2.5 text-[13px]"}`}
        >
          <span className="size-1.5 rounded-full bg-faint" />
          {college(loc.college).short} · {loc.block}
          <Icon name={open ? "chevron-up" : "chevron-down"} size={14} className="text-muted" />
        </span>
      )}
    >
      {(close) => (
        <div className="p-4">
          <p className="text-sm font-semibold">Where are you browsing from?</p>
          <p className="mt-0.5 text-xs text-muted">Used for “near you” and COD to your block. It doesn’t change your verification.</p>
          <div className="mt-3 space-y-3">
            {COLLEGES.map((c) => (
              <div key={c.id}>
                <p className="mb-1.5 text-xs font-semibold text-muted">{c.name}</p>
                <div className="flex flex-wrap gap-1.5">
                  {c.blocks.map((b) => {
                    const on = loc.college === c.id && loc.block === b;
                    return (
                      <button
                        key={b}
                        onClick={() => {
                          setBrowsingLocation(c.id as CollegeId, b);
                          toast(`Browsing from ${c.short} · Blok ${b}`, "info");
                          close();
                        }}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${on ? "bg-brand text-white" : "bg-chip text-ink hover:bg-brand-100"}`}
                      >
                        Blok {b}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Popover>
  );
}

// ---------- Notifications ----------

export function NotificationsMenu() {
  const s = useDemo();
  const router = useRouter();
  const u = sessionUser(s)!;
  const count = unreadCount(s, u.id);
  const mine = s.notifications.filter((n) => n.userId === u.id).slice(0, 12);
  const now = nowOf(s);
  return (
    <Popover
      label={`Notifications${count ? `, ${count} unread` : ""}`}
      panelClass="w-[330px]"
      trigger={() => (
        <span className="relative grid size-10 place-items-center rounded-full text-ink-2 hover:bg-chip">
          <Icon name="bell" size={20} />
          {count > 0 && (
            <span className="absolute top-0.5 right-0.5 grid min-w-[18px] place-items-center rounded-full border-2 border-white bg-[#EF4444] px-1 text-[10px] leading-[14px] font-bold text-white">
              {count}
            </span>
          )}
        </span>
      )}
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <p className="font-semibold">Notifications</p>
            {count > 0 && (
              <button className="text-xs font-semibold text-brand" onClick={() => markAllRead()}>
                Mark all read
              </button>
            )}
          </div>
          {mine.length === 0 ? (
            <p className="px-4 pb-6 text-sm text-muted">Nothing yet. Order updates and booking requests show up here.</p>
          ) : (
            <ul className="px-2 pb-2">
              {mine.map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => {
                      close();
                      if (n.href) router.push(n.href);
                    }}
                    className={`flex w-full gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-page ${n.read ? "" : "bg-brand-50"}`}
                  >
                    <Emoji name={n.emoji} size={26} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] leading-snug">{n.text}</span>
                      <span className="mt-0.5 block text-[11px] text-muted">{ago(n.createdAt, now)}</span>
                    </span>
                    {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="border-t border-line px-4 py-2.5 text-[11px] text-muted">In-app only. No email or push in this prototype.</p>
        </div>
      )}
    </Popover>
  );
}

export function ChatButton() {
  return (
    <button
      onClick={() => showComingSoon("In-app messaging", "Chat between buyers, sellers and lenders is planned for a later version. For now, sellers share their contact after accepting.")}
      className="grid size-10 place-items-center rounded-full text-ink-2 hover:bg-chip"
      aria-label="Messages (coming soon)"
    >
      <Icon name="chat" size={20} />
    </button>
  );
}

export function SavedButton() {
  return (
    <button
      onClick={() =>
        showComingSoon(
          "Saved items & lenders",
          "Wishlist and favourite lenders are planned (P1). You can already tap the heart on outfits; the saved list page comes next.",
        )
      }
      className="grid size-10 place-items-center rounded-full text-ink-2 hover:bg-chip"
      aria-label="Saved items (coming soon)"
    >
      <Icon name="heart" size={20} />
    </button>
  );
}
