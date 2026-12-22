import { Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LevelWaves } from "@/components/brand/LevelWaves";
import { BookingCTA } from "@/components/home/BookingCTA";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo } from "@/components/ui/Photo";
import { SampleTag } from "@/components/ui/SampleTag";
import { getLesson, lessons } from "@/data/lessons";
import { locations } from "@/data/locations";
import { site, trainerLink } from "@/data/site";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings/server";
import { priceOf } from "@/lib/settings/shared";
import { money } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => lessons.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const lesson = getLesson((await params).slug);
  if (!lesson) return {};
  return pageMetadata({ title: `${lesson.name} in Sri Lanka`, description: lesson.summary, path: `/lessons/${lesson.slug}`, image: lesson.image });
}

export default async function LessonPage({ params }: Props) {
  const found = getLesson((await params).slug);
  if (!found) notFound();
  const lesson = { ...found, price: priceOf(found, (await getSettings()).prices) };
  const words = lesson.name.toUpperCase().split(" ");
  const places = locations.filter((l) => l.lessons.includes(lesson.slug));

  return (
    <>
      <PageHero image={lesson.image} lines={words.map((w, i) => ({ text: i === words.length - 1 ? `${w}.` : w, width: i > 0 || w.length > 9 ? 68 : w.length > 7 ? 84 : 104 }))}>
        <p>{lesson.summary}</p>
      </PageHero>

      <section className="wrap grid gap-x-20 gap-y-14 py-[clamp(4rem,8vw,8rem)] lg:grid-cols-[1fr_23rem]">
        <div>
          <p className="max-w-[40ch] text-[clamp(1.4rem,2.5vw,2.1rem)] leading-snug text-ink">{lesson.intro}</p>

          <h2 className="title mt-16 text-3xl text-ink">How the session runs</h2>
          <ol className="mt-6">
            {lesson.session.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[3.5rem_1fr] border-t border-ink/20 py-6">
                <span aria-hidden className="display text-4xl text-accent">{i + 1}</span>
                <div><h3 className="text-xl font-bold text-ink">{s.title}</h3><p className="mt-1 max-w-[56ch]">{s.text}</p></div>
              </li>
            ))}
          </ol>

          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            {[["You’ll work on", lesson.learn], ["What’s included", lesson.included]].map(([title, items]) => (
              <div key={title as string}>
                <h2 className="title text-2xl text-ink">{title as string}</h2>
                <ul className="mt-4 grid gap-2.5">{(items as string[]).map((x) => <li key={x} className="flex gap-3"><Check aria-hidden className="mt-1 size-5 shrink-0 text-accent" />{x}</li>)}</ul>
              </div>
            ))}
          </div>
          <h2 className="title mt-14 text-2xl text-ink">Boards and equipment</h2>
          <p className="mt-3 max-w-[60ch]">{lesson.equipment}</p>
          {lesson.levels.includes("beginner") && <p className="mt-6 max-w-[60ch]"><Link href={trainerLink.href} className="font-bold text-accent underline underline-offset-4">Practise your pop-up at home</Link> before the lesson, so the move is already familiar.</p>}
        </div>

        <aside className="self-start bg-sand p-7 lg:sticky lg:top-28">
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="title text-4xl text-ink">{money(lesson.price.amount)}</span> per person</p>
          {lesson.price.isSample && <p className="mt-2"><SampleTag>Sample price, to be confirmed</SampleTag></p>}
          <dl className="mt-6 grid gap-4">
            <div><dt className="text-base">Level</dt><dd className="flex items-center gap-3 font-bold text-ink"><LevelWaves levels={lesson.levels} className="text-accent" />{lesson.levelLabel}</dd></div>
            <div><dt className="text-base">Duration</dt><dd className="font-bold text-ink">{lesson.duration}</dd></div>
            <div><dt className="text-base">Group</dt><dd className="font-bold text-ink">{lesson.groupSize}</dd></div>
            <div><dt className="text-base">Best for</dt><dd>{lesson.bestFor}</dd></div>
          </dl>
          <ButtonLink href={`/booking?lesson=${lesson.slug}`} className="mt-7 w-full">Book this lesson</ButtonLink>
        </aside>
      </section>

      <section aria-labelledby="where" className="wrap grid gap-x-20 gap-y-10 pb-[clamp(5rem,10vw,10rem)] lg:grid-cols-2 lg:items-center">
        <ImageReveal className="aspect-[4/3] w-full"><Photo image={lesson.detailImage} sizes="(max-width: 1024px) 92vw, 46vw" /></ImageReveal>
        <div>
          <h2 id="where" className="title text-[clamp(1.8rem,3.4vw,3rem)] text-ink">Where we run it</h2>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {places.map((l) => (
              <li key={l.slug} className="border-t border-ink/20"><Link href={`/locations/${l.slug}`} className="group block py-3.5"><span className="wave-link text-xl font-bold text-ink">{l.name}</span><span className="mt-1.5 block text-base">{l.seasonLabel}</span></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <BookingCTA href={`/booking?lesson=${lesson.slug}`} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: lesson.name, serviceType: "Surf lesson", description: lesson.intro, provider: { "@type": "Organization", name: site.fullName, url: site.url }, areaServed: places.map((p) => ({ "@type": "Place", name: `${p.name}, Sri Lanka` })) }} />
    </>
  );
}
