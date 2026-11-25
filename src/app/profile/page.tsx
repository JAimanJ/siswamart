"use client";

import Link from "next/link";
import { useState } from "react";
import type { CollegeId, User } from "@/data/types";
import { COLLEGES } from "@/data/seed";
import { useDemo } from "@/lib/store";
import { updateProfile } from "@/lib/account-actions";
import { college, sessionUser, verifyState } from "@/lib/derive";
import { Avatar, Chip } from "@/components/ui/bits";
import { toast } from "@/components/ui/overlay";

export default function ProfilePage() {
  const s = useDemo();
  const u = sessionUser(s)!;
  return <ProfileForm key={u.id} u={u} />;
}

function ProfileForm({ u }: { u: User }) {
  const s = useDemo();
  const [f, setF] = useState({ name: u.name, fullName: u.fullName, phone: u.phone ?? "", college: u.college, block: u.block, room: u.room ?? "" });
  const [error, setError] = useState("");
  const vs = verifyState(s, u);
  const blocks = COLLEGES.find((c) => c.id === f.college)!.blocks;
  const orders = s.orders.filter((o) => o.buyerId === u.id).length;
  const rentals = s.bookings.filter((b) => b.renterId === u.id).length;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2 || f.fullName.trim().length < 3) return setError("Enter your display name and full name.");
    if (f.phone && !/^[0-9+\-\s]{9,15}$/.test(f.phone)) return setError("That phone number doesn't look right.");
    setError("");
    updateProfile({ name: f.name.trim(), fullName: f.fullName.trim(), phone: f.phone.trim() || undefined, college: f.college, block: f.block, room: f.room.trim() || undefined });
    toast("Profile saved");
  };

  return (
    <div className="container-x mt-6 md:mt-8">
      <title>Profile · SiswaMart by SiswaHub</title>
      <p className="eyebrow">Profile</p>
      <h1 className="mt-1 text-[28px] font-semibold tracking-tight md:text-[34px]">Your profile</h1>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px]">
        <form onSubmit={save} className="card space-y-4 p-5 md:p-7" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Display name">
              <input className="input" maxLength={20} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            </F>
            <F label="Full name">
              <input className="input" maxLength={50} value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} />
            </F>
            <F label="Phone (shown to sellers after they accept)">
              <input className="input" inputMode="tel" placeholder="012-345 6789" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            </F>
            <F label="Login email">
              <input className="input bg-page" value={u.email} disabled />
            </F>
            <F label="College">
              <select className="input" value={f.college} onChange={(e) => { const c = e.target.value as CollegeId; setF({ ...f, college: c, block: COLLEGES.find((x) => x.id === c)!.blocks[0] }); }}>
                {COLLEGES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </F>
            <div className="grid grid-cols-2 gap-3">
              <F label="Block">
                <select className="input" value={f.block} onChange={(e) => setF({ ...f, block: e.target.value })}>
                  {blocks.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </F>
              <F label="Room">
                <input className="input" maxLength={10} placeholder="4B-01-07" value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })} />
              </F>
            </div>
          </div>
          {error && <p className="rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad">{error}</p>}
          <button className="btn-primary px-6">Save profile</button>
        </form>

        <aside className="space-y-4">
          <div className="card flex items-center gap-4 p-5">
            <Avatar name={u.name} color={u.avatarColor} size={56} />
            <div>
              <p className="font-semibold">{u.fullName}</p>
              <p className="text-xs text-muted">
                {college(u.college).name} · Blok {u.block}
              </p>
            </div>
          </div>
          <div className="card space-y-3 p-5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted">Verification</span>
              <Chip tone={vs === "full" ? "ok" : vs === "unverified" ? "bad" : "warn"}>{vs === "full" ? "Verified" : vs === "unverified" ? "Unverified" : "Partly verified"}</Chip>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Roles</span>
              <span className="text-right">{u.roles.map((r) => ({ buyer: "Buyer", food_seller: "Food seller", lender: "Lender", admin: "Admin" })[r]).join(", ")}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Food orders</span>
              <span>{orders}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Rentals</span>
              <span>{rentals}</span>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line pt-3">
              <Link href="/verify" className="btn-white py-2">
                Verification
              </Link>
              {!u.roles.includes("food_seller") && (
                <Link href="/apply/food-seller" className="btn-white py-2">
                  Apply to sell
                </Link>
              )}
              {!u.roles.includes("lender") && (
                <Link href="/apply/lender" className="btn-white py-2">
                  Apply to lend
                </Link>
              )}
            </div>
          </div>
          <p className="px-1 text-xs text-muted">Profile data is demo data stored in this browser only.</p>
        </aside>
      </div>
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      {children}
    </div>
  );
}
