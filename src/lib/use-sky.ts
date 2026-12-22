"use client";
import { useSyncExternalStore } from "react";
import { PHASES, SKY_KEY, skyAt, type SkyNow, type SkyPhase } from "./sky";

export type SkyChoice = SkyPhase | "auto";
interface State { choice: SkyChoice; sky: SkyNow; phase: SkyPhase }

let state: State | null = null;
let timer = 0;
let calm = 0;
const listeners = new Set<() => void>();

function readChoice(): SkyChoice {
  try {
    const saved = localStorage.getItem(SKY_KEY) as SkyPhase;
    if (PHASES.includes(saved)) return saved;
  } catch {}
  return "auto";
}

function refresh(choice: SkyChoice) {
  const sky = skyAt(Date.now());
  const phase = choice === "auto" ? sky.phase : choice;
  if (state && state.choice === choice && state.phase === phase && state.sky.now === sky.now) return;
  state = { choice, sky, phase };
  const root = document.documentElement;
  if (root.dataset.sky !== phase) {
    root.classList.add("sky-shift");
    window.clearTimeout(calm);
    calm = window.setTimeout(() => root.classList.remove("sky-shift"), 1800);
    root.dataset.sky = phase;
  }
  listeners.forEach((l) => l());
}

const tick = () => refresh(state?.choice ?? readChoice());

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    timer = window.setInterval(tick, 15000);
    document.addEventListener("visibilitychange", tick);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}

function snapshot() {
  if (!state) {
    const choice = readChoice();
    const sky = skyAt(Date.now());
    state = { choice, sky, phase: choice === "auto" ? sky.phase : choice };
  }
  return state;
}

/** The sky over Sri Lanka and the palette in use. Null while rendering on the server. */
export const useSky = () => useSyncExternalStore<State | null>(subscribe, snapshot, () => null);

export function chooseSky(choice: SkyChoice) {
  try {
    if (choice === "auto") localStorage.removeItem(SKY_KEY); else localStorage.setItem(SKY_KEY, choice);
  } catch {}
  refresh(choice);
}
