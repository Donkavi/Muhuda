"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { LevelWaves } from "@/components/brand/LevelWaves";
import { ButtonLink } from "@/components/ui/Button";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { Photo, placeLabel } from "@/components/ui/Photo";
import { coasts, locations } from "@/data/locations";
import { cn } from "@/lib/utils";
import type { Coast, Level } from "@/types";

const levelOptions: { value: Level | "all"; label: string }[] = [
  { value: "all", label: "Any level" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export function LocationBrowser() {
  const [level, setLevel] = useState<Level | "all">("all");
  const shown = locations.filter((l) => level === "all" || l.levels.includes(level));

  return (
    <div>
      <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-3">
        <h2 id="find-spot" className="title mr-auto text-[clamp(2rem,4.6vw,3.8rem)] text-ocean">Find your spot</h2>
        <div role="group" aria-labelledby="find-spot" className="flex flex-wrap gap-2">
          {levelOptions.map((o) => (
            <button key={o.value} type="button" aria-pressed={level === o.value} onClick={() => setLevel(o.value)} className={cn("min-h-11 rounded-full px-5 font-bold transition-colors", level === o.value ? "bg-ocean text-foam" : "bg-sand text-ocean hover:bg-ocean/15")}>{o.label}</button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">{shown.length} locations shown</p>
      </div>
      {(Object.keys(coasts) as Coast[]).map((c) => {
        const list = shown.filter((l) => l.coast === c);
        if (!list.length) return null;
        return (
          <section key={c} aria-labelledby={`${c}-coast`} className="wrap mt-16">
            <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2 border-t-2 border-ocean pt-5">
              <h3 id={`${c}-coast`} className="title text-3xl text-ocean">{coasts[c].name}</h3>
              <p>Usually best {coasts[c].season}</p>
            </div>
            <ul className="mt-8 grid gap-x-10 gap-y-16 lg:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {list.map((l, i) => (
                  <motion.li key={l.slug} layout="position" exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className={cn("group relative", i % 2 === 1 && "lg:mt-20")}>
                    <ImageReveal className="aspect-[3/2]">
                      <div className="absolute inset-0 transition-transform duration-[1.2s] ease-swell group-hover:scale-105"><Photo image={l.hero} sizes="(max-width: 1024px) 92vw, 45vw" /></div>
                    </ImageReveal>
                    {l.heroNote && <p className="mt-2 text-base">Photo: {placeLabel(l.hero)}</p>}
                    <h4 className="display mt-5 text-[clamp(2.4rem,5vw,4.2rem)] text-ocean uppercase transition-[font-stretch] duration-700 ease-swell [font-stretch:68%] group-hover:[font-stretch:100%]">{l.name}</h4>
                    <p className="mt-2 max-w-[52ch]">{l.summary}</p>
                    <dl className="mt-4 grid gap-x-6 gap-y-1.5 sm:grid-cols-[auto_1fr]">
                      <dt className="font-bold text-ocean">Level</dt><dd className="flex items-center gap-3"><LevelWaves levels={l.levels} className="text-teal" />{l.levelLabel}</dd>
                      <dt className="font-bold text-ocean">Wave</dt><dd>{l.waveType}</dd>
                      <dt className="font-bold text-ocean">Season</dt><dd>{l.seasonLabel}</dd>
                      <dt className="font-bold text-ocean">Nearby</dt><dd>{l.facilities.join(". ")}</dd>
                    </dl>
                    <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
                      <ButtonLink href={`/booking?location=${l.slug}`} variant="ocean">Book in {l.name}</ButtonLink>
                      <Link href={`/locations/${l.slug}`} className="wave-link font-bold text-teal">Explore location<span className="sr-only">: {l.name}</span></Link>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
        );
      })}
    </div>
  );
}
