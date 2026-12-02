"use client";

// The single data layer. All reads and writes go through here.
// State is one versioned JSON blob in localStorage. If storage is empty, broken,
// blocked or from an older version, we fall back to the seed.

import { useSyncExternalStore } from "react";
import type { DemoState } from "@/data/types";
import { STATE_VERSION, createSeed, upgradeState } from "@/data/seed";
import { DEMO_ANCHOR, REANCHOR_AFTER_MS } from "./time";

const KEY = "siswamart:v1";
/** Who is logged in is per browser tab, so two tabs can be two different people. */
const SESSION_KEY = "siswamart:session";

type Session = DemoState["session"];

let state: DemoState | null = null;
let storageOk = true;
const listeners = new Set<() => void>();

function readStorage(): DemoState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoState;
    if (!parsed || parsed.version !== STATE_VERSION || !Array.isArray(parsed.users)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function readSession(): Session {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

/** Keep the session only if that account still exists (e.g. after a reset). */
function withSession(s: DemoState, session: Session): DemoState {
  s.session = session && s.users.some((u) => u.id === session.userId) ? session : null;
  return s;
}

/** Shared data goes to localStorage (every tab), the session to sessionStorage (this tab only). */
function writeStorage(s: DemoState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...s, session: null }));
    storageOk = true;
  } catch (err) {
    storageOk = false;
    console.warn("[SiswaMart] Could not save data to localStorage. Changes last until you reload.", err);
  }
  try {
    if (s.session) window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(s.session));
    else window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // session then lasts until reload, like the data
  }
}

function load(): DemoState {
  const stored = readStorage();
  const s = withSession(stored ? upgradeState(stored) : createSeed(), readSession());
  // New testing session after a long break: put the demo clock back to Wed 25 Nov, 8:45 PM.
  if (s.clock.mode === "demo" && Date.now() - s.clock.startedAt > REANCHOR_AFTER_MS) {
    s.clock = { ...s.clock, anchor: DEMO_ANCHOR, startedAt: Date.now() };
  }
  writeStorage(s);
  return s;
}

export function getState(): DemoState {
  if (!state) state = load();
  return state;
}

function emit() {
  listeners.forEach((l) => l());
}

/** Another tab changed the shared data: take it, keep this tab's session, re-render. */
function onStorage(e: StorageEvent) {
  if (e.storageArea !== window.localStorage || (e.key !== KEY && e.key !== null)) return;
  const next = readStorage();
  if (!next) return;
  state = withSession(upgradeState(next), state?.session ?? readSession());
  emit();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/**
 * Apply a change to a copy of the state, save it and notify subscribers. Starts from the latest
 * saved data, so a change made in another tab a moment ago is never overwritten.
 */
export function update(fn: (draft: DemoState) => void) {
  const current = getState();
  const saved = storageOk ? readStorage() : null;
  const draft = saved ? withSession(upgradeState(saved), structuredClone(current.session)) : structuredClone(current);
  fn(draft);
  state = draft;
  writeStorage(draft);
  emit();
}

export function resetDemo(keepSession = true) {
  const fresh = withSession(createSeed(), keepSession ? getState().session : null);
  state = fresh;
  writeStorage(fresh);
  emit();
}

export function isStorageOk() {
  return storageOk;
}

/** Whole state (shared data + this tab's session). Re-renders when anything changes, in any tab. */
export function useDemo(): DemoState {
  return useSyncExternalStore(subscribe, getState, getState);
}
