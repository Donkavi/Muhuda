"use client";
import { Volume2, VolumeX } from "lucide-react";
import { useOceanSound } from "@/lib/ocean-sound";
import { cn } from "@/lib/utils";

export function SoundButton({ className, label = false }: { className?: string; label?: boolean }) {
  const { playing, toggle } = useOceanSound();
  const Icon = playing ? Volume2 : VolumeX;
  return (
    <button type="button" onClick={toggle} aria-pressed={playing} aria-label="Ocean sound" title={playing ? "Turn ocean sound off" : "Turn ocean sound on"} className={cn("relative inline-flex items-center justify-center gap-3 rounded-full transition-colors", label ? "min-h-12 px-4 font-bold ring-2 ring-current/35 ring-inset" : "size-11 hover:bg-current/12", className)}>
      <Icon className="size-[1.35rem]" aria-hidden />
      {label && <span>{playing ? "Sound on" : "Ocean sound"}</span>}
      {playing && !label && (
        <svg viewBox="0 0 24 6" className="sound-wave absolute bottom-1 left-1/2 w-5 -translate-x-1/2" aria-hidden="true"><path d="M-8 3c4 0 4-2 8-2s4 4 8 4 4-4 8-4 4 4 8 4 4-4 8-4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      )}
    </button>
  );
}
