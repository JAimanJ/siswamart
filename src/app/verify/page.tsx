"use client";

import { useState } from "react";
import { useDemo } from "@/lib/store";
import {
  checkLocation,
  confirmEmailCode,
  DEMO_EMAIL_CODE,
  requestManualReview,
  resetEmail,
  sendEmailCode,
  simulateScenario,
  type Scenario,
} from "@/lib/account-actions";
import { nowOf, sessionUser, verifyState } from "@/lib/derive";
import { fmtDayTime, parse } from "@/lib/time";
import { Icon } from "@/components/ui/Icon";
import { Modal, toast } from "@/components/ui/overlay";

export default function VerifyPage() {
  const s = useDemo();
  const u = sessionUser(s)!;
  const v = u.verification;
  const vs = verifyState(s, u);
  const now = nowOf(s);
  const zone = s.settings.zones.find((z) => z.id === v.zoneId);
  const expired = v.location === "inside" && !!v.expiresAt && parse(v.expiresAt) <= now;

  const cards = [
    { title: "Student Identity Verified", sub: v.email === "verified" ? v.verifiedEmail ?? "Verified" : "Not yet", on: v.email === "verified" },
    {
      title: "Location Eligibility Verified",
      sub:
        v.location === "inside" && !expired
          ? `${zone?.name ?? "Approved zone"} · until ${fmtDayTime(v.expiresAt!).split(",")[0]}`
          : expired
            ? "Expired · check again"
            : v.location === "outside"
              ? "Outside approved zones"
              : "Not yet",
      on: v.location === "inside" && !expired,
    },
    {
      title: "Fully Approved / Manual Review",
      sub: vs === "full" ? (v.manualReview === "approved" ? "Approved by manual review" : "Approved") : v.manualReview === "pending" ? "Manual review pending" : v.manualReview === "rejected" ? "Manual review rejected" : "Not yet",
      on: vs === "full",
    },
  ];

  return (
    <div className="container-x mt-6 md:mt-8">
      <title>Student verification · SiswaMart by SiswaHub</title>
      <p className="eyebrow">UiTM Shah Alam community</p>
      <h1 className="mt-1 text-[28px] font-semibold tracking-tight md:text-[34px]">Student verification</h1>
      <p className="mt-1 max-w-4xl text-sm text-muted">
        Two separate checks: who you are (student email) and where you are (location eligibility). Browsing is open to everyone. Renting and lending need both, or an approved manual review.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.title} className="card p-4">
            <p className="flex items-start gap-2 text-sm font-semibold">
              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${c.on ? "bg-ok" : "bg-faint"}`} />
              {c.title}
            </p>
            <p className={`mt-1 pl-4 text-xs ${c.on ? "text-ok" : "text-muted"}`}>{c.sub}</p>
          </div>
        ))}
        <div className={`rounded-[var(--radius-card)] border p-4 ${vs === "full" ? "border-[#B7E4C7] bg-ok-bg" : "border-[#F5C2C2] bg-bad-bg/60"}`}>
          <p className="flex items-center gap-2 text-sm font-semibold">
            <span className={`size-2 rounded-full ${vs === "full" ? "bg-ok" : "bg-bad"}`} />
            {vs === "full" ? "Verified" : vs === "identity" ? "Email verified" : vs === "location" ? "Location only" : "Unverified"}
          </p>
          <p className="mt-1 pl-4 text-xs text-muted">This is your current state</p>
        </div>
      </div>

      <EmailStep />
      <LocationStep />
      <DevPanel />
    </div>
  );
}

function EmailStep() {
  const s = useDemo();
  const u = sessionUser(s)!;
  const v = u.verification;
  const [email, setEmail] = useState(v.verifiedEmail ?? (u.email.endsWith("@student.uitm.edu.my") ? u.email : ""));
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const domains = s.settings.allowedDomains.join(", ");

  return (
    <section className="card mt-6 p-5 md:p-7">
      <p className="eyebrow">Step 1</p>
      <h2 className="mt-1 text-lg font-semibold">Student identity</h2>
      <p className="mt-1 text-xs text-muted">Use your official UiTM student email. Allowed domains (set by admin): {domains}.</p>
      {v.email === "verified" ? (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-ok-bg px-4 py-3 text-sm font-medium text-ok">
          <Icon name="check" size={16} /> {v.verifiedEmail} is verified.
        </p>
      ) : v.email === "code_sent" ? (
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            const err = confirmEmailCode(code);
            if (err) setError(err);
            else toast("Student email verified");
          }}
        >
          <p className="text-sm text-ink-2">
            We “sent” a 6-digit code to <b>{v.verifiedEmail}</b>.
          </p>
          <p className="mt-2 rounded-xl border border-dashed border-[#E9C46A] bg-[#FFFBEF] px-3 py-2 text-sm text-[#8A6100]">
            Demo only: no email is sent. Use code <b className="tracking-widest">{DEMO_EMAIL_CODE}</b>.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              className="input text-center text-lg tracking-[0.4em] sm:max-w-[220px]"
              inputMode="numeric"
              maxLength={6}
              value={code}
              aria-label="6-digit code"
              onChange={(e) => {
                setError("");
                setCode(e.target.value.replace(/\D/g, ""));
              }}
            />
            <button className="btn-primary px-6" disabled={code.length !== 6}>
              Verify email
            </button>
            <button type="button" className="btn-white" onClick={() => resetEmail()}>
              Change email
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-bad">{error}</p>}
        </form>
      ) : (
        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            const err = sendEmailCode(email);
            if (err) setError(err);
          }}
        >
          <input
            className="input flex-1"
            type="email"
            placeholder="yourname@student.uitm.edu.my"
            value={email}
            aria-label="Student email"
            onChange={(e) => {
              setError("");
              setEmail(e.target.value);
            }}
          />
          <button className="btn-primary px-6">Send code</button>
        </form>
      )}
      {error && v.email === "none" && <p className="mt-2 text-sm text-bad">{error}</p>}
    </section>
  );
}

function LocationStep() {
  const s = useDemo();
  const u = sessionUser(s)!;
  const v = u.verification;
  const now = nowOf(s);
  const [checking, setChecking] = useState(false);
  const [nextResult, setNextResult] = useState<"inside" | "outside">("inside");
  const [manual, setManual] = useState(false);
  const [reason, setReason] = useState("");
  const zone = s.settings.zones.find((z) => z.id === v.zoneId);
  const expired = v.location === "inside" && !!v.expiresAt && parse(v.expiresAt) <= now;

  const status =
    v.location === "inside" && !expired
      ? { title: `Inside ${zone?.name ?? "an approved zone"}`, sub: `Checked ${fmtDayTime(v.checkedAt!)} · valid until ${fmtDayTime(v.expiresAt!)}`, cls: "bg-ok-bg text-ok" }
      : expired
        ? { title: "Location check expired", sub: "Checks last a limited time. Check again from campus.", cls: "bg-warn-bg text-warn" }
        : v.location === "outside"
          ? { title: "Outside the approved zones", sub: `Checked ${fmtDayTime(v.checkedAt!)}. Try again from campus or your college, or ask for a manual review.`, cls: "bg-bad-bg text-bad" }
          : { title: "Not checked yet", sub: "Press the button and allow location when your browser asks.", cls: "bg-page text-ink-2" };

  return (
    <section className="card mt-5 p-5 md:p-7">
      <p className="eyebrow">Step 2</p>
      <h2 className="mt-1 text-lg font-semibold">Location eligibility</h2>
      <p className="mt-1 text-sm text-ink-2">
        We check once whether you are inside an approved UiTM Shah Alam community zone (campus or approved nearby student areas). We save only the zone, the result, the time and an expiry date. We never save your exact coordinates and never track you in the background.
      </p>
      <div className={`mt-4 rounded-xl px-4 py-3 ${status.cls}`}>
        <p className="text-sm font-semibold">{checking ? "Checking your location…" : status.title}</p>
        <p className="text-xs opacity-80">{checking ? "Demo: no real location is read." : status.sub}</p>
      </div>
      {v.manualReview && (
        <p className={`mt-3 rounded-xl px-4 py-3 text-sm ${v.manualReview === "approved" ? "bg-ok-bg text-ok" : v.manualReview === "pending" ? "bg-warn-bg text-warn" : "bg-bad-bg text-bad"}`}>
          Manual review: <b>{v.manualReview}</b>
          {v.manualReason ? ` · “${v.manualReason}”` : ""}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          className="btn-primary px-5"
          disabled={checking}
          onClick={() => {
            setChecking(true);
            setTimeout(() => {
              checkLocation(nextResult);
              setChecking(false);
              toast(nextResult === "inside" ? "You're inside an approved zone" : "You're outside the approved zones", nextResult === "inside" ? "ok" : "bad");
            }, 1200);
          }}
        >
          {checking ? "Checking…" : "Check my location"}
        </button>
        <button className="btn-white" onClick={() => setManual(true)} disabled={v.manualReview === "pending"}>
          {v.manualReview === "pending" ? "Manual review requested" : "Can't verify location?"}
        </button>
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-muted">
        Demo result of the next check:
        {(["inside", "outside"] as const).map((r) => (
          <button key={r} onClick={() => setNextResult(r)} className={`rounded-full px-2.5 py-1 font-semibold ${nextResult === r ? "bg-brand text-white" : "bg-chip"}`}>
            {r === "inside" ? "Inside zone" : "Outside zone"}
          </button>
        ))}
      </p>

      <Modal open={manual} onClose={() => setManual(false)} labelledBy="manual-title">
        <form
          className="p-6 pt-8"
          onSubmit={(e) => {
            e.preventDefault();
            requestManualReview(reason);
            setManual(false);
            toast("Manual review requested. An admin will check it.", "info");
          }}
        >
          <h2 id="manual-title" className="text-lg font-semibold">
            Ask for a manual review
          </h2>
          <p className="mt-1 text-sm text-muted">Tell the SiswaHub team why the location check doesn&apos;t work for you (e.g. you live off-campus nearby). An admin decides.</p>
          <textarea className="input mt-4 resize-none" rows={3} maxLength={200} required minLength={10} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. I rent a room in Seksyen 7 with three other UiTM students." />
          <button className="btn-primary mt-4 w-full" disabled={reason.trim().length < 10}>
            Send for review
          </button>
        </form>
      </Modal>
    </section>
  );
}

const SCENARIOS: { key: Scenario; title: string; sub: string }[] = [
  { key: "verified", title: "Verified student inside approved area", sub: "Email verified + inside the campus zone. Can rent and lend." },
  { key: "outside", title: "Verified email, outside the area", sub: "Location failed. Can browse, can't rent." },
  { key: "expired", title: "Location check expired", sub: "Was verified 40 days ago; needs a fresh check." },
  { key: "pending", title: "Manual review pending", sub: "Off-campus student waiting for an admin." },
  { key: "approved", title: "Manual review approved", sub: "Admin approved; counts as fully verified." },
  { key: "unverified", title: "Back to unverified", sub: "Clears both checks." },
];

function DevPanel() {
  return (
    <section className="mt-6 rounded-[var(--radius-card)] border-2 border-dashed border-[#E9C46A] bg-[#FFFBEF] p-5 md:p-7">
      <p className="eyebrow text-[#A16207]">Developer test panel · demo only</p>
      <h2 className="mt-1 text-lg font-semibold">Simulate a scenario</h2>
      <p className="mt-1 text-sm text-[#8A6100]/90">
        These fictional scenarios change your demo state so you can present each outcome. Simulated results never count as real verification.
      </p>
      <div className="mt-4 grid gap-2 md:grid-cols-2">
        {SCENARIOS.map((sc) => (
          <button
            key={sc.key}
            onClick={() => {
              simulateScenario(sc.key);
              toast(`Simulated: ${sc.title}`, "info");
            }}
            className="rounded-xl border border-[#F0DFAE] bg-white px-4 py-3 text-left transition hover:border-[#E9C46A]"
          >
            <span className="block text-sm font-semibold">{sc.title}</span>
            <span className="block text-xs text-muted">{sc.sub}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
