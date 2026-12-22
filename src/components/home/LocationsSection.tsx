"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { LevelWaves } from "@/components/brand/LevelWaves";
import { ButtonLink } from "@/components/ui/Button";
import { Photo, placeLabel } from "@/components/ui/Photo";
import { Swell } from "@/components/ui/Swell";
import { coasts, locations } from "@/data/locations";
import { cn } from "@/lib/utils";
import type { Coast } from "@/types";

/** Card heights rise and fall along the row like a passing set. */
const heights = ["lg:h-[37rem]", "lg:h-[32rem]", "lg:h-[27rem]", "lg:h-[32rem]"];

export function LocationsSection() {
  const [coast, setCoast] = useState<Coast>("south");
  const track = useRef<HTMLUListElement>(null);
  const list = locations.filter((l) => l.coast === coast);
  const scrollBy = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <section aria-label="Surf locations" className="relative overflow-hidden bg-sand py-[clamp(5rem,9vw,9rem)]">
      <div className="wrap">
        <AnimatePresence mode="wait">
          <motion.div key={coast} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <Swell className="text-[clamp(1.9rem,10.2vw,2.75rem)] sm:text-[clamp(2.75rem,9.4vw,9rem)] text-ink" lines={[{ text: "DISCOVER THE", width: 66 }, { text: coast === "south" ? "SOUTH COAST." : "EAST COAST.", width: 104 }]} />
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="max-w-[48ch]">
            <div role="group" aria-label="Choose a coast" className="flex gap-7">
              {(Object.keys(coasts) as Coast[]).map((c) => (
                <button key={c} type="button" aria-pressed={coast === c} onClick={() => { setCoast(c); track.current?.scrollTo({ left: 0 }); }} className={cn("relative py-2 text-xl font-bold transition-colors", coast === c ? "text-ink" : "text-ink/70 hover:text-ink")}>
                  {coasts[c].name}
                  {coast === c && <motion.span layoutId="coast-line" className="absolute inset-x-0 bottom-0 h-1 rounded-full bg-sunset" />}
                </button>
              ))}
            </div>
            <p className="mt-4">{coasts[coast].summary} Usually best from {coasts[coast].season}.</p>
          </div>
          <div className="hidden gap-3 sm:flex">
            {[{ d: -1, l: "Previous locations", I: ArrowLeft }, { d: 1, l: "Next locations", I: ArrowRight }].map(({ d, l, I }) => (
              <button key={l} type="button" onClick={() => scrollBy(d)} aria-label={l} className="btn grid size-14 place-items-center rounded-full bg-ink text-paper [--fill:var(--color-accent)]"><I className="size-6" aria-hidden /></button>
            ))}
          </div>
        </div>
      </div>

      <ul ref={track} key={coast} tabIndex={0} aria-label={`${coasts[coast].name} surf locations, scrollable`} className="no-bar mt-10 flex snap-x snap-mandatory items-end gap-5 overflow-x-auto overscroll-x-contain px-[var(--gutter)] pb-4 [scroll-padding-inline:var(--gutter)] lg:gap-7">
        {list.map((loc, i) => (
          <motion.li key={loc.slug} initial={{ x: 120, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, amount: 0.05 }} transition={{ delay: Math.min(i, 4) * 0.09, duration: 0.9, ease: [0.22, 0.8, 0.24, 1] }} className={cn("group relative h-[31rem] w-[82vw] max-w-[24rem] shrink-0 snap-start overflow-hidden bg-ocean text-foam lg:w-[25rem] lg:max-w-none", heights[i % heights.length])}>
            <div className="absolute inset-0 transition-transform duration-[1.4s] ease-swell group-focus-within:scale-[1.08] group-hover:scale-[1.08]">
              <Photo image={loc.hero} sizes="(max-width: 1024px) 82vw, 25rem" alt={`${loc.hero.alt}${loc.heroNote ? `. Photo place: ${placeLabel(loc.hero)}` : ""}`} />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ocean via-ocean/75 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
              <h3 className="display text-[2.6rem] uppercase transition-[font-stretch] duration-700 ease-swell [font-stretch:66%] group-focus-within:[font-stretch:100%] group-hover:[font-stretch:100%]">{loc.name}</h3>
              <p className="mt-2 leading-snug">{loc.tagline}</p>
              <div className="reveal-rows">
                <dl className="grid min-h-0 gap-x-4 gap-y-1 overflow-hidden text-base">
                  <div className="flex items-center gap-3 pt-4"><dt className="sr-only">Difficulty</dt><LevelWaves levels={loc.levels} className="text-sunset" /><dd>{loc.levelLabel}</dd></div>
                  <div><dt className="inline font-bold">Season: </dt><dd className="inline">{loc.seasonLabel}</dd></div>
                  <div><dt className="inline font-bold">Wave: </dt><dd className="inline">{loc.waveType}</dd></div>
                </dl>
              </div>
              <Link href={`/locations/${loc.slug}`} className="mt-4 inline-block font-bold after:absolute after:inset-0">
                <span className="wave-link">Explore location<span className="sr-only">: {loc.name}</span></span>
              </Link>
            </div>
          </motion.li>
        ))}
      </ul>
      <div className="wrap mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/find-my-wave">Find my wave in four questions</ButtonLink>
        <ButtonLink href="/locations" variant="outline" className="text-ink">Explore all surf locations</ButtonLink>
      </div>
    </section>
  );
}
