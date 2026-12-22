"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { Swell } from "@/components/ui/Swell";
import { cn } from "@/lib/utils";
import type { SiteImage } from "@/types";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface Scene { image: SiteImage; title: string; text: string; focus?: string }

/** Wavy top edge for an incoming photo. `p` runs from 0 (hidden below) to 1 (fully covering). */
const waterEdge = (p: number, phase: number) => {
  const base = 106 - p * 118;
  const points = Array.from({ length: 13 }, (_, i) => {
    const x = (i / 12) * 100;
    return `${x.toFixed(1)}% ${(base + Math.sin(x / 13 + phase + p * 7) * 4.5).toFixed(2)}%`;
  });
  return `polygon(${points.join(",")},100% 101%,0% 101%)`;
};

/**
 * A pinned photo sequence driven by normal page scrolling (position: sticky, no scroll hijacking).
 * Each photo floods in over the last from below.
 */
export function ExperienceSection({ scenes }: { scenes: Scene[] }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const layers = gsap.utils.toArray<HTMLElement>("[data-scene]");
      const last = layers.length - 1;
      const mm = gsap.matchMedia();
      mm.add({ motion: "(prefers-reduced-motion: no-preference)", still: "(prefers-reduced-motion: reduce)" }, (ctx) => {
        const { motion } = ctx.conditions as { motion: boolean };
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: ({ progress }) => {
            const t = progress * last;
            layers.forEach((layer, i) => {
              if (i === 0) return;
              const local = gsap.utils.clamp(0, 1, (t - (i - 1) - 0.25) / 0.65);
              layer.style.clipPath = motion ? waterEdge(local, i) : local > 0.5 ? "none" : "inset(100% 0 0 0)";
              layer.style.visibility = local === 0 ? "hidden" : "visible";
              if (motion) (layer.firstElementChild as HTMLElement).style.transform = `scale(${1.18 - local * 0.18})`;
            });
            setActive(Math.min(last, Math.floor(t + 0.42)));
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="The whole experience" className="relative bg-ocean text-foam" style={{ height: `${scenes.length * 85}svh` }}>
      <div className="sticky top-0 h-svh min-h-[34rem] overflow-hidden">
        {scenes.map((s, i) => (
          <div key={s.title} data-scene className="absolute inset-0" style={i ? { clipPath: "inset(100% 0 0 0)", visibility: "hidden" } : undefined}>
            <div className="absolute inset-0"><Photo image={s.image} sizes="100vw" className={s.focus} /></div>
          </div>
        ))}
        <div className="absolute inset-0 bg-ocean/20" />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgb(7_59_76/0.72),rgb(7_59_76/0.3)_55%,transparent_80%)]" />
        <div className="wrap absolute inset-0 flex flex-col justify-between gap-6 pt-28 pb-12 sm:pb-16">
          <Swell className="text-[clamp(2rem,10.2vw,2.5rem)] sm:text-[clamp(2.5rem,min(8.6vw,14svh),8.4rem)]" lines={[{ text: "NOT JUST A LESSON.", width: 66 }, { text: "A WHOLE", width: 96 }, { text: "EXPERIENCE.", width: 112 }]} />
          <div className="flex items-end justify-between gap-8">
            <ol className="grid">
              {scenes.map((s, i) => (
                <li key={s.title} className={cn("col-start-1 row-start-1 max-w-[34ch] self-end transition-[opacity,translate] duration-500 ease-swell", i === active ? "opacity-100" : i < active ? "-translate-y-6 opacity-0" : "translate-y-6 opacity-0")}>
                  <h3 className="title text-[clamp(1.5rem,3vw,2.4rem)]">{s.title}</h3>
                  <p className="mt-1 text-xl leading-normal">{s.text}</p>
                </li>
              ))}
            </ol>
            <div aria-hidden="true" className="flex h-40 w-1.5 shrink-0 flex-col gap-1.5">
              {scenes.map((s, i) => <span key={s.title} className={cn("w-full flex-1 rounded-full transition-colors duration-500", i <= active ? "bg-sunset" : "bg-foam/35")} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
