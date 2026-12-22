"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, UserRound } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { SampleTag } from "@/components/ui/SampleTag";
import type { Testimonial } from "@/types";

export function Testimonials({ items: testimonials }: { items: Testimonial[] }) {
  const [[index, dir], setState] = useState([0, 1]);
  const t = testimonials[index];
  const go = (d: number) => setState([(index + d + testimonials.length) % testimonials.length, d]);

  return (
    <section aria-roledescription="carousel" aria-label="Guest reviews" className="wrap py-[clamp(5rem,10vw,10rem)]">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[16rem_1fr]">
        <div className="flex items-start justify-between gap-8 lg:flex-col">
          <h2 className="title text-3xl text-ink">What guests say</h2>
          <div className="flex gap-3" hidden={testimonials.length < 2}>
            <button type="button" onClick={() => go(-1)} aria-label="Previous review" className="btn grid size-14 place-items-center rounded-full bg-ink text-paper [--fill:var(--color-accent)]"><ArrowLeft className="size-6" aria-hidden /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next review" className="btn grid size-14 place-items-center rounded-full bg-ink text-paper [--fill:var(--color-accent)]"><ArrowRight className="size-6" aria-hidden /></button>
          </div>
        </div>
        <div aria-live="polite" className="grid min-h-[23rem] overflow-hidden sm:min-h-[19rem]">
          <AnimatePresence mode="popLayout" custom={dir} initial={false}>
            <motion.figure
              key={t.id}
              custom={dir}
              variants={{ in: (d: number) => ({ x: d * 140, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (d: number) => ({ x: d * -140, opacity: 0 }) }}
              initial="in" animate="on" exit="out"
              transition={{ duration: 0.6, ease: [0.22, 0.8, 0.24, 1] }}
              drag={testimonials.length > 1 ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
              onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 70) go(i.offset.x < 0 ? 1 : -1); }}
              className="col-start-1 row-start-1 flex touch-pan-y flex-col justify-between gap-8"
            >
              <div>
                {t.isSample && <SampleTag className="mb-5">Sample content, not a real review</SampleTag>}
                <blockquote className="text-[clamp(1.6rem,3.6vw,3rem)] leading-[1.22] font-medium text-balance text-ink">{t.review}</blockquote>
              </div>
              <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-sand text-ink">
                  {t.avatar ? <Image src={t.avatar.src} alt="" fill sizes="56px" className="object-cover" /> : <UserRound className="size-7" aria-hidden />}
                </span>
                <span><strong className="block text-ink">{[t.name, t.country].filter(Boolean).join(", ")}</strong>{t.lesson}</span>
                <span role="img" aria-label={`Rated ${t.rating} out of 5`} className="flex gap-1.5 text-sunset sm:ml-auto">
                  {Array.from({ length: 5 }, (_, i) => <LogoMark key={i} className={i < t.rating ? "h-5" : "h-5 opacity-25"} />)}
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
