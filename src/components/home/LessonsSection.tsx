import { SectionHeading } from "@/components/ui/SectionHeading";
import { lessons } from "@/data/lessons";
import { getSettings } from "@/lib/settings/server";
import { withPrices } from "@/lib/settings/shared";
import { LessonCard } from "./LessonCard";

/** Uneven columns and offsets, so six lessons read as a spread rather than a card grid. */
const layout = [
  { className: "lg:col-span-7", aspect: "aspect-[4/3]", sizes: "(max-width: 1024px) 92vw, 54vw" },
  { className: "lg:col-span-5 lg:mt-40", aspect: "aspect-[4/5]", sizes: "(max-width: 1024px) 92vw, 38vw" },
  { className: "lg:col-span-5 lg:-mt-24", aspect: "aspect-[4/5]", sizes: "(max-width: 1024px) 92vw, 38vw" },
  { className: "lg:col-span-7 lg:mt-16", aspect: "aspect-[3/2]", sizes: "(max-width: 1024px) 92vw, 54vw" },
  { className: "lg:col-span-7", aspect: "aspect-[3/2]", sizes: "(max-width: 1024px) 92vw, 54vw" },
  { className: "lg:col-span-5 lg:mt-24", aspect: "aspect-[4/3]", sizes: "(max-width: 1024px) 92vw, 38vw" },
];

export async function LessonsSection() {
  const { prices } = await getSettings();
  return (
    <section aria-label="Surf lessons" className="wrap pb-[clamp(5rem,10vw,10rem)]">
      <SectionHeading className="text-ink" lines={[{ text: "YOUR FIRST WAVE", width: 68 }, { text: "STARTS HERE.", width: 108 }]}>
        <p className="text-char">Or your fiftieth. Choose by level, or by who you want in the water with you.</p>
      </SectionHeading>
      <div className="mt-14 grid items-start gap-x-14 gap-y-16 lg:mt-20 lg:grid-cols-12">
        {withPrices(lessons, prices).map((lesson, i) => (
          <LessonCard key={lesson.slug} lesson={lesson} {...layout[i]} delay={(i % 2) * 140} />
        ))}
      </div>
    </section>
  );
}
