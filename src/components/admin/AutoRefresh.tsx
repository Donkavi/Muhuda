"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Brings in new bookings every minute, and as soon as someone comes back to the tab. */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const look = () => { if (!document.hidden) router.refresh(); };
    const timer = setInterval(look, 60_000);
    document.addEventListener("visibilitychange", look);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", look); };
  }, [router]);
  return null;
}
