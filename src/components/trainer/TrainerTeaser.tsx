"use client";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Swell } from "@/components/ui/Swell";
import { SurferStage } from "./SurferStage";

/** The surfer gets to their feet as you scroll past. */
export function TrainerTeaser() {
  const root = useRef<HTMLElement>(null);
  const target = useRef({ t: 0, speed: 5 });
  const { scrollYProgress } = useScroll({ target: root, offset: ["start 0.75", "end 0.95"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => { target.current.t = Math.min(4, Math.max(0, v * 4.4)); });
  return (
    <section ref={root} aria-label="Pop-up trainer" className="relative flex trainer-scene min-h-[max(43rem,96svh)] flex-col overflow-hidden lg:[--shift:150px] text-[var(--scene-ink)]">
      <SurferStage target={target} label="Surfer going from lying on the board to standing" className="absolute bottom-0 -left-[22vw] h-[86vw] max-h-full w-[144vw] md:left-0 md:h-[88%] md:w-full" />
      <div className="wrap relative pt-[clamp(3.5rem,8vw,7rem)]">
        <Swell className="text-[clamp(2.4rem,7.4vw,7rem)]" lines={[{ text: "STAND UP", width: 72 }, { text: "BEFORE YOU", width: 72 }, { text: "GET WET.", width: 112 }]} />
        <p className="mt-5 max-w-[34ch] text-xl leading-normal">Learn the pop-up on your living room floor, one move at a time.</p>
        <ButtonLink href="/pop-up-trainer" className="mt-6">Try the pop-up trainer</ButtonLink>
      </div>
    </section>
  );
}
