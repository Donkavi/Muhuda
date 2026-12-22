"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { coasts, getLocation } from "@/data/locations";
import { useSurf } from "./useSurf";

/** Weligama in the south season, Arugam Bay in the east season. */
const featured = () => (coasts.east.months.includes(Number(new Intl.DateTimeFormat("en", { month: "numeric", timeZone: "Asia/Colombo" }).format(new Date()))) ? "arugam-bay" : "weligama");

/** Today's swell in the hero. It also sets how high the water at the bottom of the hero stands. */
export function HeroSwell() {
  const { data } = useSurf<Record<string, { wave: number; headline: string }>>("/api/surf");
  const line = useRef<HTMLParagraphElement>(null);
  const slug = data ? featured() : "";
  const spot = data?.[slug];

  useEffect(() => {
    if (spot) line.current?.closest("section")?.style.setProperty("--swell", Math.min(1, 0.28 + spot.wave * 0.29).toFixed(2));
  }, [spot]);

  return (
    <p ref={line} className="mt-5 min-h-8 text-lg transition-opacity duration-700" style={{ opacity: spot ? 1 : 0 }}>
      {spot && <Link href={`/locations/${slug}#sea-now`} className="wave-link font-bold">{spot.wave.toFixed(1)} m swell off {getLocation(slug)?.name} now</Link>}
    </p>
  );
}
