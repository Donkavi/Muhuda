"use client";
import { useGSAP } from "@gsap/react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Swell } from "@/components/ui/Swell";
import { Waterline } from "@/components/ui/Waterline";
import type { SiteImage } from "@/types";
import { HeroSwell } from "@/components/surf/HeroSwell";
import { HeroVideo } from "./HeroVideo";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function Hero({ poster, live }: { poster: SiteImage; /** Show today's swell. */ live: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
          .to("[data-media]", { scale: 1.14, yPercent: 8 }, 0)
          .to("[data-copy]", { yPercent: -18 }, 0)
          .to("[data-cue]", { opacity: 0, duration: 0.2 }, 0);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative flex h-svh max-h-[70rem] min-h-[40rem] flex-col justify-end overflow-hidden bg-ocean text-foam">
      <HeroVideo>
        <Photo image={poster} sizes="100vw" preload alt="" />
      </HeroVideo>
      <div className="absolute inset-0 bg-gradient-to-t from-ocean/80 via-ocean/45 to-ocean/35" />
      <div className="sky-glow" />

      <div data-copy className="wrap relative z-10 pb-[clamp(5.5rem,11vw,10rem)]">
        <p className="mb-4 text-base font-semibold tracking-[0.06em] sm:text-lg">SRI LANKA | INDIAN OCEAN</p>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-6 lg:grid-cols-[auto_minmax(18rem,1fr)] lg:items-end">
          <h1 className="display">
            <span className="sr-only">Find your wave.</span>
            <Swell as="span" decorative immediate delay={400} className="text-[min(21.5vw,17svh)] lg:text-[min(11.3vw,17svh)]" lines={[{ text: "FIND YOUR", width: 66 }]} />
            <span aria-hidden="true" className="swell-loop mt-[0.02em] block text-[min(24.6vw,24svh)] whitespace-nowrap lg:text-[min(17.4vw,36svh)]">
              {[..."WAVE"].map((letter, i) => (
                <span key={letter} className="swell-l" style={{ "--i": i } as React.CSSProperties}>{letter}</span>
              ))}
              .
            </span>
          </h1>
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.1, duration: 0.9, ease: [0.22, 0.8, 0.24, 1] }} className="max-w-[27rem] lg:pb-3">
            <p className="text-lg leading-normal sm:text-xl">
              Discover the magic of surfing in Sri Lanka. From your first wave to your next big adventure, experience the ocean with passionate local surf instructors.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/lessons">Explore surf lessons</ButtonLink>
              <ButtonLink href="/locations" variant="outline">Discover locations</ButtonLink>
            </div>
            {live && <HeroSwell />}
          </motion.div>
        </div>
      </div>

      <a data-cue href="#story" aria-label="Scroll to our story" className="absolute bottom-3 left-1/2 z-20 -ml-7 hidden size-14 place-items-center text-ink sm:grid">
        <svg viewBox="0 0 40 34" className="cue w-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
          {[6, 16, 26].map((y) => <path key={y} d={`M4 ${y}c5.3 0 5.3 5 10.7 5s5.3-5 10.6-5 5.3 5 10.7 5`} />)}
        </svg>
      </a>
      <Waterline className="hero-sea z-10 h-[clamp(3.75rem,10vw,9.5rem)] text-paper" />
    </section>
  );
}
