"use client";

import { useState } from "react";
import type { CollegeId } from "@/data/types";
import { COLLEGES } from "@/data/seed";
import { getState } from "@/lib/store";
import { login, registerUser } from "@/lib/actions";
import { Emoji } from "@/components/ui/Emoji";
import { LogoMark } from "@/components/shell/Logo";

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

function PasswordInput({ id, value, onChange, autoComplete, placeholder }: { id: string; value: string; onChange: (v: string) => void; autoComplete: string; placeholder: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative mt-2">
      <input
        id={id}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        className="input pr-20"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg bg-chip px-3 py-1.5 text-xs font-semibold text-brand"
      >
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

function FormError({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
      {error}
    </p>
  );
}

function LoginForm({ onRegister }: { onRegister: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) return setError("Enter your email and password.");
    const err = login(email, password);
    if (err) setError(err);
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
      <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="current-password" placeholder="Your password" />
      <FormError error={error} />
      <button type="submit" className="btn-primary mt-6 w-full py-3.5 text-[15px]">
        Log in
      </button>
      <p className="mt-5 text-center text-sm text-muted">
        New to SiswaMart?{" "}
        <button type="button" className="font-semibold text-brand" onClick={onRegister}>
          Create an account
        </button>
      </p>
    </form>
  );
}

function RegisterForm({ onLogin }: { onLogin: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [col, setCol] = useState<CollegeId>("melati");
  const [block, setBlock] = useState("4B");
  const [error, setError] = useState("");

  const blocks = COLLEGES.find((c) => c.id === col)!.blocks;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email address.");
    if (getState().users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase()))
      return setError("That email already has an account. Log in instead.");
    if (password.length < 6) return setError("Choose a password with at least 6 characters.");
    registerUser({ name: name.trim(), email: email.trim(), password, college: col, block });
  };

  return (
    <form onSubmit={submit} className="mt-7" noValidate>
      <h2 className="text-[28px] font-bold tracking-tight">Create your account</h2>
      <p className="mt-1 text-sm text-muted">Browsing is open to everyone. Verify your student email and location to rent, sell or lend.</p>
      <label className="mt-6 block text-sm font-semibold" htmlFor="name">
        Full name
      </label>
      <input id="name" className="input mt-2" autoComplete="name" placeholder="e.g. Nur Aisyah" value={name} onChange={(e) => setName(e.target.value)} />
      <label className="mt-5 block text-sm font-semibold" htmlFor="remail">
        Email
      </label>
      <input
        id="remail"
        type="email"
        autoComplete="email"
        className="input mt-2"
        placeholder="name@student.uitm.edu.my"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <label className="mt-5 block text-sm font-semibold" htmlFor="rpassword">
        Password
      </label>
      <PasswordInput id="rpassword" value={password} onChange={setPassword} autoComplete="new-password" placeholder="At least 6 characters" />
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
      <FormError error={error} />
      <button type="submit" className="btn-primary mt-6 w-full py-3.5">
        Create account
      </button>
      <button type="button" className="mt-4 w-full text-sm font-semibold text-brand" onClick={onLogin}>
        Already have an account? Log in
      </button>
    </form>
  );
}
