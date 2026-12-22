"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import type { SiteImage } from "@/types";
import { cn } from "@/lib/utils";
import { Photo } from "./Photo";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Full-bleed photo that drifts slower than the page. Still when reduced motion is on. */
export function ParallaxPhoto({ image, className, imageClassName, preload, sizes = "100vw" }: { image: SiteImage; className?: string; imageClassName?: string; preload?: boolean; sizes?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-drift]", { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className={cn("absolute inset-0 overflow-hidden", className)}>
      <div data-drift className="absolute inset-x-0 -inset-y-[9%]">
        <Photo image={image} sizes={sizes} preload={preload} className={imageClassName} />
      </div>
    </div>
  );
}
