"use client";
import { useSyncExternalStore } from "react";

const KEY = "muhuda-goofy";
const listeners = new Set<() => void>();
let goofy: boolean | null = null;

function read() {
  if (goofy === null) {
    try { goofy = localStorage.getItem(KEY) === "1"; } catch { goofy = false; }
  }
  return goofy;
}
function setGoofy(value: boolean) {
  goofy = value;
  try { localStorage.setItem(KEY, value ? "1" : "0"); } catch {}
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Left or right foot forward, shared by the lesson and the drill and remembered on this device. */
export const useStance = () => ({ goofy: useSyncExternalStore(subscribe, read, () => false), setGoofy });
