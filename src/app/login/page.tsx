"use client";

import { useState } from "react";
import type { CollegeId } from "@/data/types";
import { COLLEGES, DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/data/seed";
import { getState } from "@/lib/store";
import { login, registerUser } from "@/lib/actions";
import { Emoji } from "@/components/ui/Emoji";
import { Avatar } from "@/components/ui/bits";
import { LogoMark } from "@/components/shell/Logo";
import { showComingSoon } from "@/components/ui/overlay";

const DEMO_OTP = "246810";

export default function LoginPage() {
  const [tab, setTab] = useState<"login" | "register">("login");

  return (
    <div className="flex min-h-dvh flex-col bg-page lg:flex-row">
      {/* Left: brand panel */}
      <section className="relative overflow-hidden bg-[linear-gradient(160deg,#7366F0_0%,#8D6BEB_45%,#C565C9_80%,#E2609E_100%)] px-6 pt-8 pb-10 text-white lg:flex lg:w-[52%] lg:flex-col lg:px-16 lg:pt-20">
        <div className="pointer-events-none absolute -top-40 right-[-120px] size-[460px] rounded-full bg-white/12" />
        <div className="pointer-events-none absolute bottom-[-140px] left-[-80px] size-[300px] rounded-full bg-white/10" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-white/20">
            <LogoMark size={36} />
          </span>
          <div className="leading-tight">
            <p className="text-lg font-bold">SiswaMart</p>
            <p className="text-xs text-white/75">by SiswaHub · UiTM Shah Alam</p>
          </div>
        </div>
        <h1 className="relative mt-8 max-w-lg text-[34px] leading-[1.08] font-bold tracking-tight lg:mt-14 lg:text-[54px]">
          Rent it, sell it, style it.
        </h1>
        <p className="relative mt-4 max-w-md text-[15px] leading-relaxed text-white/85 lg:text-base">
          By students, for students. One profile for food, services and fashion rentals around your college.
        </p>
        <ul className="relative mt-8 hidden max-w-md space-y-3 sm:block">
          {[
            { e: "ramen", t: "Food & services", d: "Order from students in Kolej Melati, Mawar and Perindu." },
            { e: "dress", t: "Fashion rentals", d: "Rent outfits from student closets for convo, events and class." },
            { e: "shield", t: "Students only", d: "Verified UiTM student email and campus zone before you rent or sell." },
          ].map((f) => (
            <li key={f.t} className="flex gap-3 rounded-2xl bg-white/15 px-5 py-4 backdrop-blur-sm">
              <Emoji name={f.e} size={26} />
              <div>
                <p className="text-sm font-bold">{f.t}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-white/80">{f.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Right: auth card */}
      <section className="flex flex-1 items-start justify-center px-4 py-8 lg:items-center lg:px-10">
        <div className="card w-full max-w-[540px] p-6 sm:p-8">
          <div className="grid grid-cols-2 rounded-2xl bg-chip p-1.5" role="tablist">
            {(["login", "register"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-xl py-3 text-sm font-semibold transition ${tab === t ? "bg-white text-brand shadow-sm" : "text-ink-2"}`}
              >
                {t === "login" ? "Log in" : "Register"}
              </button>
            ))}
          </div>
          {tab === "login" ? <LoginForm onRegister={() => setTab("register")} /> : <RegisterForm onLogin={() => setTab("login")} />}
        </div>
      </section>
    </div>
  );
}

function LoginForm({ onRegister }: { onRegister: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const u = getState().users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!email.trim() || !password) return setError("Enter your student email and password.");
    if (!u) return setError("No account with that email. Register, or use a demo account below.");
    if (password !== DEMO_PASSWORD) return setError(`Wrong password. In this demo every password is ${DEMO_PASSWORD}.`);
    const demo = DEMO_ACCOUNTS.find((d) => d.userId === u.id);
    login(u.id, demo?.startRole);
  };

  return (
    <form onSubmit={submit} className="mt-7" noValidate>
      <h2 className="text-[28px] font-bold tracking-tight">Welcome back</h2>
      <p className="mt-1 text-sm text-muted">Log in with your student email.</p>

      <label className="mt-6 block text-sm font-semibold" htmlFor="email">
        Student email
      </label>
      <input
        id="email"
        type="email"
        autoComplete="email"
        className="input mt-2"
        placeholder="name@student.uitm.edu.my"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <label className="mt-5 block text-sm font-semibold" htmlFor="password">
        Password
      </label>
      <div className="relative mt-2">
        <input
          id="password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          className="input pr-20"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg bg-chip px-3 py-1.5 text-xs font-semibold text-brand"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {error && (
        <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn-primary mt-6 w-full py-3.5 text-[15px]">
        Log in
      </button>
      <div className="mt-4 flex justify-between text-sm font-semibold text-brand">
        <button type="button" onClick={() => showComingSoon("Forgot password", "Password reset isn't needed in the demo: every demo password is demo1234.")}>
          Forgot password?
        </button>
        <button type="button" onClick={onRegister}>
          New here? Register
        </button>
      </div>

      <div className="my-6 flex items-center gap-3 text-xs text-faint">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>

      <button type="button" className="btn-white w-full py-3.5 text-[15px]" onClick={() => login("shaza", "buyer")}>
        Use demo account (Shaza)
      </button>
      <p className="mt-3 text-center text-xs text-muted">
        Demo: shaza.demo@student.uitm.edu.my · {DEMO_PASSWORD}
      </p>

      <DemoAccounts />
    </form>
  );
}

function DemoAccounts() {
  const users = getState().users;
  return (
    <div className="mt-7 rounded-2xl border border-dashed border-[#E9C46A] bg-[#FFFBEF] p-4">
      <p className="flex items-center gap-2 text-xs font-bold tracking-[0.08em] text-[#8A6100] uppercase">
        <span className="size-1.5 rounded-full bg-[#E9A23B]" />
        Demo accounts · one per role
      </p>
      <p className="mt-1 text-xs text-[#8A6100]/80">Prototype only. No real login. Tap to enter as that person.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {DEMO_ACCOUNTS.filter((d) => !d.menuOnly).map((d) => {
          const u = users.find((x) => x.id === d.userId)!;
          return (
            <li key={d.userId} className="min-w-0">
              <button
                type="button"
                onClick={() => login(d.userId, d.startRole)}
                className="flex w-full items-center gap-3 rounded-xl border border-line bg-white p-3 text-left transition hover:border-brand-300 hover:shadow-sm"
              >
                <Avatar name={u.name} color={u.avatarColor} size={34} />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">
                    {u.name} <span className="font-medium text-brand">· {d.role}</span>
                  </span>
                  <span className="block truncate text-[11px] text-muted">{d.blurb}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function RegisterForm({ onLogin }: { onLogin: () => void }) {
  const [step, setStep] = useState<"details" | "otp">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [col, setCol] = useState<CollegeId>("melati");
  const [block, setBlock] = useState("4B");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const blocks = COLLEGES.find((c) => c.id === col)!.blocks;

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email address.");
    if (getState().users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase()))
      return setError("That email already has an account. Log in instead.");
    setStep("otp");
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim() !== DEMO_OTP) return setError(`That code doesn't match. The demo code is ${DEMO_OTP}.`);
    registerUser({ name: name.trim(), email: email.trim(), college: col, block });
  };

  if (step === "otp") {
    return (
      <form onSubmit={verify} className="mt-7" noValidate>
        <h2 className="text-[28px] font-bold tracking-tight">Check your email</h2>
        <p className="mt-1 text-sm text-muted">
          We “sent” a 6-digit code to <span className="font-semibold text-ink">{email}</span>.
        </p>
        <p className="mt-4 rounded-xl border border-dashed border-[#E9C46A] bg-[#FFFBEF] px-3 py-2 text-sm text-[#8A6100]">
          Demo only: no email is sent. Use code <b className="tracking-widest">{DEMO_OTP}</b>.
        </p>
        <label className="mt-5 block text-sm font-semibold" htmlFor="otp">
          6-digit code
        </label>
        <input
          id="otp"
          inputMode="numeric"
          maxLength={6}
          className="input mt-2 text-center text-lg tracking-[0.5em]"
          value={otp}
          onChange={(e) => {
            setError("");
            setOtp(e.target.value.replace(/\D/g, ""));
          }}
        />
        {error && (
          <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary mt-6 w-full py-3.5">
          Create account
        </button>
        <button type="button" className="mt-3 w-full text-sm font-semibold text-brand" onClick={() => setStep("details")}>
          ← Change details
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={sendCode} className="mt-7" noValidate>
      <h2 className="text-[28px] font-bold tracking-tight">Create your account</h2>
      <p className="mt-1 text-sm text-muted">Browsing is open to everyone. Verify later to rent, sell or lend.</p>
      <label className="mt-6 block text-sm font-semibold" htmlFor="name">
        Full name
      </label>
      <input id="name" className="input mt-2" placeholder="e.g. Nur Aisyah" value={name} onChange={(e) => setName(e.target.value)} />
      <label className="mt-5 block text-sm font-semibold" htmlFor="remail">
        Email
      </label>
      <input
        id="remail"
        type="email"
        className="input mt-2"
        placeholder="name@student.uitm.edu.my"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-semibold" htmlFor="college">
            College
          </label>
          <select
            id="college"
            className="input mt-2"
            value={col}
            onChange={(e) => {
              const c = e.target.value as CollegeId;
              setCol(c);
              setBlock(COLLEGES.find((x) => x.id === c)!.blocks[0]);
            }}
          >
            {COLLEGES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold" htmlFor="block">
            Block
          </label>
          <select id="block" className="input mt-2" value={block} onChange={(e) => setBlock(e.target.value)}>
            {blocks.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>
      {error && (
        <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn-primary mt-6 w-full py-3.5">
        Send code
      </button>
      <p className="mt-3 text-center text-xs text-muted">Demo: no real email is sent. The code appears on the next step.</p>
      <button type="button" className="mt-4 w-full text-sm font-semibold text-brand" onClick={onLogin}>
        Already have an account? Log in
      </button>
    </form>
  );
}
