"use client";
import { useCallback, useEffect, useState } from "react";

/** Loads surf conditions, and loads them again when someone comes back to the page after a while. */
export function useSurf<T>(url: string) {
  const [state, setState] = useState<{ data: T | null; failed: boolean }>({ data: null, failed: false });
  const [turn, setTurn] = useState(0);
  const retry = useCallback(() => { setState({ data: null, failed: false }); setTurn((n) => n + 1); }, []);

  useEffect(() => {
    let live = true;
    let at = 0;
    const load = async () => {
      at = Date.now();
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as T;
        if (live) setState({ data, failed: false });
      } catch {
        if (live) setState((s) => ({ ...s, failed: true }));
      }
    };
    const onShow = () => { if (!document.hidden && Date.now() - at > 10 * 60_000) void load(); };
    void load();
    document.addEventListener("visibilitychange", onShow);
    return () => { live = false; document.removeEventListener("visibilitychange", onShow); };
  }, [url, turn]);

  return { ...state, retry };
}
