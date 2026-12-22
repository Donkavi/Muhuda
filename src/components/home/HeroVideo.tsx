"use client";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Video only loads when the visitor has not asked for reduced motion or reduced data. */
const allowsVideo = () => {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !connection?.saveData;
};
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** The hero backdrop: `children` is the still photo, the video fades in over it. The button stays outside the media layer, which becomes its own stacking context when dimmed or scrolled. */
export function HeroVideo({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLVideoElement>(null);
  const allowed = useSyncExternalStore(subscribe, allowsVideo, () => false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  // Stop decoding frames while the hero is off screen.
  useEffect(() => {
    const video = ref.current;
    if (!video || !allowed) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !paused) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(video);
    return () => io.disconnect();
  }, [allowed, paused]);

  return (
    <>
      <div data-media className="sky-dim absolute inset-0">
        {children}
        {allowed && <video
        ref={ref}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setVisible(true)}
        className={cn("absolute inset-0 size-full object-cover transition-opacity duration-1000", visible ? "opacity-100" : "opacity-0")}
      >
        <source src="/videos/hero-mobile.mp4" type="video/mp4" media="(max-width: 640px) and (orientation: portrait)" />
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>}
      </div>
      {allowed && <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play background video" : "Pause background video"}
        className="absolute top-24 right-[var(--gutter)] z-20 grid size-11 place-items-center rounded-full bg-ocean/40 text-foam transition-colors hover:bg-ocean"
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>}
    </>
  );
}
