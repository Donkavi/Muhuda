import { Check } from "lucide-react";
import Link from "next/link";
import { LevelWaves } from "@/components/brand/LevelWaves";
import { BookingCTA } from "@/components/home/BookingCTA";
import { PageHero } from "@/components/layout/PageHero";
import { Accordion } from "@/components/ui/Accordion";
import { ButtonLink } from "@/components/ui/Button";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo } from "@/components/ui/Photo";
import { SampleTag } from "@/components/ui/SampleTag";
import { Swell } from "@/components/ui/Swell";
import { TrainerTeaser } from "@/components/trainer/TrainerTeaser";
import { images } from "@/data/images";
import { lessonFaqs, lessons } from "@/data/lessons";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings/server";
import { withPrices } from "@/lib/settings/shared";
import { cn, money } from "@/lib/utils";
import type { Lesson } from "@/types";

export const metadata = pageMetadata({
  title: "Surf lessons in Sri Lanka for every level",
  description: "Beginner, intermediate and advanced surf lessons in Sri Lanka, plus private, group and kids sessions in Weligama, Ahangama, Arugam Bay and more.",
  path: "/lessons",
  image: images.ahangamaLesson,
});

function Facts({ lesson }: { lesson: Lesson }) {
  return (
    <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-3">
      <div><dt className="text-base">Duration</dt><dd className="text-xl font-bold text-ink">{lesson.duration}</dd></div>
      <div><dt className="text-base">Group</dt><dd className="text-xl font-bold text-ink">{lesson.groupSize}</dd></div>
      <div className="col-span-2"><dt className="text-base">From, per person</dt><dd className="flex items-center gap-2.5 text-xl font-bold text-ink">{money(lesson.price.amount)} {lesson.price.isSample && <SampleTag>Sample price</SampleTag>}</dd></div>
    </dl>
  );
}

export default async function LessonsPage() {
  const priced = withPrices(lessons, (await getSettings()).prices);
  const levels = priced.filter((l) => l.kind === "level");
  const formats = priced.filter((l) => l.kind === "format");
  return (
    <>
      <PageHero image={images.ahangamaLesson} lines={[{ text: "LEARN TO", width: 70 }, { text: "SURF", width: 108 }, { text: "HERE.", width: 108 }]}>
        <p>Three levels, three ways to share the water. Every session starts with the forecast and ends with a clear next step.</p>
      </PageHero>

      <section aria-labelledby="levels" className="wrap pt-[clamp(4rem,8vw,8rem)]">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
          <h2 id="levels" className="title text-[clamp(2rem,4.6vw,3.8rem)] text-balance text-ink">Where are you now?</h2>
          <nav aria-label="Jump to a level">
            <ul className="grid gap-px bg-ink/20 sm:grid-cols-3">
              {levels.map((l) => (
                <li key={l.slug} className="bg-paper"><a href={`#${l.slug}`} className="flex h-full items-center gap-4 py-3 font-bold text-accent sm:flex-col sm:items-start sm:gap-2 sm:px-5"><LevelWaves levels={l.levels} className="h-7" /><span className="wave-link">{l.levelLabel}</span></a></li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {levels.map((lesson, i) => (
        <section key={lesson.slug} id={lesson.slug} aria-labelledby={`${lesson.slug}-title`} className={cn("mt-[clamp(4rem,8vw,8rem)]", i === 1 && "bg-sand py-[clamp(4rem,8vw,8rem)]")}>
          <div className="wrap grid gap-x-20 gap-y-10 lg:grid-cols-2 lg:items-center">
            <ImageReveal className={cn("aspect-[4/5] max-h-[88vh] w-full", i === 1 && "lg:order-2")}><Photo image={lesson.image} sizes="(max-width: 1024px) 92vw, 46vw" /></ImageReveal>
            <div>
              <LevelWaves levels={lesson.levels} className="h-9 text-accent" />
              <h3 id={`${lesson.slug}-title`} className="title mt-4 text-[clamp(2rem,4vw,3.4rem)] text-ink">{lesson.name}</h3>
              <p className="mt-4 max-w-[52ch] text-xl leading-normal">{lesson.intro}</p>
              <ul className="mt-6 grid gap-2.5">
                {lesson.learn.map((x) => <li key={x} className="flex gap-3"><Check aria-hidden className="mt-1 size-5 shrink-0 text-accent" />{x}</li>)}
              </ul>
              <Facts lesson={lesson} />
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                <ButtonLink href={`/booking?lesson=${lesson.slug}`}>Book this lesson</ButtonLink>
                <Link href={`/lessons/${lesson.slug}`} className="wave-link font-bold text-accent">See the full session<span className="sr-only">: {lesson.name}</span></Link>
              </div>
            </div>
          </div>
        </section>
      ))}

      <section aria-label="Lesson formats" className="wrap pt-[clamp(5rem,10vw,10rem)]">
        <Swell className="text-[clamp(2.6rem,7vw,6.4rem)] text-ink" lines={[{ text: "WHO’S COMING", width: 68 }, { text: "WITH YOU?", width: 110 }]} />
        <div className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-3">
          {formats.map((lesson, i) => (
            <article key={lesson.slug} id={lesson.slug} className={cn("group relative", i === 1 && "md:mt-16")}>
              <ImageReveal className="aspect-[4/5]" delay={i * 120}><div className="absolute inset-0 transition-transform duration-[1.2s] ease-swell group-hover:scale-105"><Photo image={lesson.image} sizes="(max-width: 768px) 92vw, 30vw" /></div></ImageReveal>
              <h3 className="title mt-5 text-[1.75rem] text-ink">{lesson.name}</h3>
              <p className="mt-2">{lesson.summary}</p>
              <Facts lesson={lesson} />
              <Link href={`/lessons/${lesson.slug}`} className="mt-5 inline-block font-bold text-accent after:absolute after:inset-0"><span className="wave-link">Explore experience<span className="sr-only">: {lesson.name}</span></span></Link>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="gear" className="mt-[clamp(5rem,10vw,10rem)] bg-ocean text-foam">
        <div className="grid lg:grid-cols-2">
          <ImageReveal className="min-h-[24rem]"><Photo image={images.boardsRow} sizes="(max-width: 1024px) 100vw, 50vw" /></ImageReveal>
          <div className="px-[var(--pad)] py-[clamp(3.5rem,7vw,7rem)]">
            <h2 id="gear" className="title text-[clamp(1.9rem,3.6vw,3.2rem)]">Turn up in swimwear. We bring the rest.</h2>
            <p className="mt-5 max-w-[52ch] text-xl leading-normal">Every lesson includes a board, a leash and a rash vest. The water is warm all year, so there is no wetsuit to wrestle with.</p>
            <dl className="mt-8 grid gap-5 sm:grid-cols-2">
              <div><dt className="font-bold">Soft-tops</dt><dd>Big, stable and kind to beginners.</dd></div>
              <div><dt className="font-bold">Longboards and mid-lengths</dt><dd>For gliding on green waves.</dd></div>
              <div><dt className="font-bold">Children&rsquo;s boards</dt><dd>Shorter and lighter, with buoyancy aids.</dd></div>
              <div><dt className="font-bold">Your own board</dt><dd>Always welcome in coaching sessions.</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <TrainerTeaser />

      <section aria-labelledby="faq" className="wrap grid gap-x-16 gap-y-8 py-[clamp(5rem,10vw,10rem)] lg:grid-cols-[1fr_2fr]">
        <h2 id="faq" className="title text-[clamp(1.9rem,3.6vw,3.2rem)] text-ink">Good questions</h2>
        <Accordion items={lessonFaqs} />
      </section>

      <BookingCTA image={images.ahangamaFriendsSunset} lines={[{ text: "READY WHEN", width: 72 }, { text: "YOU ARE.", width: 116 }]} text="Tell us where, when and who. We'll check the forecast and reply." />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: lessonFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
    </>
  );
}
