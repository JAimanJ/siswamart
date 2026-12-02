"use client";

// The single data layer. All reads and writes go through here.
// State is one versioned JSON blob in localStorage. If storage is empty, broken,
// blocked or from an older version, we fall back to the seed.

import { useSyncExternalStore } from "react";
import type { DemoState } from "@/data/types";
import { STATE_VERSION, createSeed, upgradeState } from "@/data/seed";
import { DEMO_ANCHOR, REANCHOR_AFTER_MS } from "./time";

const KEY = "siswamart:v1";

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

function writeStorage(s: DemoState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
    storageOk = true;
  } catch (err) {
    storageOk = false;
    console.warn("[SiswaMart] Could not save demo data to localStorage. Changes last until you reload.", err);
  }
}

function load(): DemoState {
  const stored = readStorage();
  const s = stored ? upgradeState(stored) : createSeed();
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

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    const next = readStorage();
    if (next) {
      state = upgradeState(next);
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Apply a change to a copy of the state, save it and notify subscribers. */
export function update(fn: (draft: DemoState) => void) {
  const draft = structuredClone(getState());
  fn(draft);
  state = draft;
  writeStorage(draft);
  emit();
}

export function resetDemo(keepSession = true) {
  const session = keepSession ? getState().session : null;
  const fresh = createSeed();
  if (session && fresh.users.some((u) => u.id === session.userId)) fresh.session = session;
  state = fresh;
  writeStorage(fresh);
  emit();
}

export function isStorageOk() {
  return storageOk;
}

/** Whole demo state. Re-renders when anything changes. */
export function useDemo(): DemoState {
  return useSyncExternalStore(subscribe, getState, getState);
}
