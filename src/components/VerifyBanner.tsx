"use client";

import Link from "next/link";
import { useDemo } from "@/lib/store";
import { sessionUser, verifyState } from "@/lib/derive";
import { Chip } from "@/components/ui/bits";

const COPY = {
  unverified: { chip: "Unverified", tone: "bad" as const },
  identity: { chip: "Email verified", tone: "warn" as const },
  location: { chip: "Location only", tone: "warn" as const },
};

/** Shown until the student is fully verified. */
export function VerifyBanner({ text }: { text: string }) {
  const s = useDemo();
  const u = sessionUser(s)!;
  const vs = verifyState(s, u);
  if (vs === "full") return null;
  const pending = u.verification.manualReview === "pending";
  const c = COPY[vs];
  return (
    <div className="card flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
      <Chip tone={pending ? "warn" : c.tone} className="self-start sm:self-auto">
        {pending ? "In review" : c.chip}
      </Chip>
      <p className="flex-1 text-sm text-ink-2">
        {pending ? "Your manual review is with the SiswaHub team. You can keep browsing meanwhile." : text}
      </p>
      <Link href="/verify" className="btn-primary self-start sm:self-auto">
        {pending ? "View status" : vs === "unverified" ? "Verify now" : "Finish verifying"}
      </Link>
    </div>
  );
}
