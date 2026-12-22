"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { Photo, placeLabel } from "@/components/ui/Photo";
import type { SiteImage } from "@/types";

/** Column photo wall with a keyboard and swipe friendly lightbox. */
export function PhotoWall({ photos }: { photos: SiteImage[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const go = (d: number) => { setDir(d); setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)); };
  const current = open === null ? null : photos[open];

  return (
    <Dialog.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
      <div className="columns-2 gap-2 px-2 lg:columns-3 lg:gap-3 lg:px-3">
        {photos.map((p, i) => (
          <button key={p.src.src} type="button" onClick={() => setOpen(i)} aria-label={`Enlarge photo: ${p.alt}`} className="group mb-2 block w-full break-inside-avoid lg:mb-3">
            <span className="relative block w-full" style={{ aspectRatio: `${p.src.width} / ${p.src.height}` }}>
              <ImageReveal className="absolute! inset-0" delay={(i % 3) * 90}>
                <span className="absolute inset-0 transition-transform duration-[1.2s] ease-swell group-hover:scale-105"><Photo image={p} sizes="(max-width: 1024px) 48vw, 33vw" alt="" /></span>
              </ImageReveal>
            </span>
          </button>
        ))}
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-ocean" />
        <Dialog.Content
          aria-describedby={undefined}
          onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
          className="fixed inset-0 z-[81] flex flex-col text-foam outline-none"
        >
          <div className="flex items-center justify-between gap-4 px-[var(--pad)] py-4">
            <Dialog.Title className="text-lg font-bold">{current ? placeLabel(current) : "Photo"}</Dialog.Title>
            <Dialog.Close aria-label="Close" className="-mr-2 grid size-12 place-items-center rounded-full hover:bg-foam/15"><X className="size-7" aria-hidden /></Dialog.Close>
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <AnimatePresence mode="popLayout" custom={dir} initial={false}>
              {current && (
                <motion.div
                  key={open}
                  custom={dir}
                  variants={{ in: (d: number) => ({ x: `${d * 30}%`, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (d: number) => ({ x: `${d * -30}%`, opacity: 0 }) }}
                  initial="in" animate="on" exit="out"
                  transition={{ duration: 0.45, ease: [0.22, 0.8, 0.24, 1] }}
                  drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.3}
                  onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 80) go(i.offset.x < 0 ? 1 : -1); }}
                  className="absolute inset-0 touch-pan-y"
                >
                  <Image src={current.src} alt={current.alt} fill sizes="100vw" quality={70} placeholder="blur" draggable={false} className="object-contain" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between gap-6 px-[var(--pad)] py-4">
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="grid size-12 shrink-0 place-items-center rounded-full bg-foam/15 hover:bg-foam/30"><ArrowLeft className="size-6" aria-hidden /></button>
            <p aria-live="polite" className="text-center text-base text-pretty">{current?.alt}</p>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className="grid size-12 shrink-0 place-items-center rounded-full bg-foam/15 hover:bg-foam/30"><ArrowRight className="size-6" aria-hidden /></button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
