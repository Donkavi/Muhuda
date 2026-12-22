import Link from "next/link";
import { LevelWaves } from "@/components/brand/LevelWaves";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { Photo } from "@/components/ui/Photo";
import { SampleTag } from "@/components/ui/SampleTag";
import { cn, money } from "@/lib/utils";
import type { Lesson } from "@/types";

export function LessonCard({ lesson, className, aspect = "aspect-[4/3]", sizes, delay }: { lesson: Lesson; className?: string; aspect?: string; sizes: string; delay?: number }) {
  return (
    <article className={cn("group relative", className)}>
      <ImageReveal className={aspect} delay={delay}>
        <div className="absolute inset-0 transition-transform duration-[1.2s] ease-swell group-hover:scale-[1.06]">
          <Photo image={lesson.image} sizes={sizes} />
        </div>
      </ImageReveal>
      <div className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-[1fr_auto]">
        <h3 className="title text-[clamp(1.6rem,2.4vw,2.1rem)] text-ink">{lesson.name}</h3>
        <p className="flex items-center gap-2 self-center text-lg font-bold text-ink">
          From {money(lesson.price.amount)} {lesson.price.isSample && <SampleTag>Sample price</SampleTag>}
        </p>
        <p className="max-w-[46ch] sm:col-span-2">{lesson.summary}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:col-span-2">
          <span className="flex items-center gap-2.5 text-accent"><LevelWaves levels={lesson.levels} /><span className="text-char">{lesson.levelLabel}</span></span>
          <span>{lesson.duration}</span>
          <Link href={`/lessons/${lesson.slug}`} className="font-bold text-accent after:absolute after:inset-0 sm:ml-auto">
            <span className="wave-link">Explore experience<span className="sr-only">: {lesson.name}</span></span>
          </Link>
        </div>
      </div>
    </article>
  );
}
