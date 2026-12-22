import { BookingCTA } from "@/components/home/BookingCTA";
import { InstructorCard } from "@/components/home/InstructorCard";
import { PageHero } from "@/components/layout/PageHero";
import { images } from "@/data/images";
import { pageMetadata } from "@/lib/seo";
import { getTeam } from "@/lib/settings/people";

export const metadata = pageMetadata({
  title: "Our surf instructors",
  description: "Meet the local surf instructors teaching beginner, intermediate and advanced lessons on Sri Lanka's south and east coasts.",
  path: "/instructors",
  image: images.ahangamaBoardSunset,
});

const promises = [
  { title: "In the water with you", text: "Instructors teach from beside your board, not from a chair on the beach." },
  { title: "One thing at a time", text: "You get the single correction that will help most, then time to try it." },
  { title: "Safety before waves", text: "If the sea is wrong for your level, we change the beach, the time or the day." },
];

export default async function InstructorsPage() {
  const instructors = await getTeam();
  return (
    <>
      <PageHero image={images.ahangamaFriendsSunset} imageClassName="object-[50%_78%]" lines={[{ text: "TAUGHT BY", width: 70 }, { text: "LOCALS.", width: 122 }]}>
        <p>The best guide to a beach is someone who has surfed it since school.</p>
      </PageHero>
      <section aria-labelledby="profiles" className="wrap py-[clamp(4rem,8vw,8rem)]">
        <h2 id="profiles" className="sr-only">Instructor profiles</h2>
        {instructors.some((p) => p.isPlaceholder) && <p className="mb-10 max-w-[60ch] border-l-4 border-sunset pl-5">These are placeholder profiles. Real names, portraits and verified experience will be added by the business before launch.</p>}
        <div className="grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{instructors.map((p, i) => <InstructorCard key={p.id} person={p} delay={i * 120} />)}</div>
      </section>
      <section aria-labelledby="teach" className="bg-sand py-[clamp(4rem,8vw,8rem)]">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_2fr]">
          <h2 id="teach" className="title text-[clamp(1.9rem,3.8vw,3.2rem)] text-ink">How we teach</h2>
          <dl className="grid gap-8 md:grid-cols-3">{promises.map((p) => <div key={p.title}><dt className="text-xl font-bold text-ink">{p.title}</dt><dd className="mt-2">{p.text}</dd></div>)}</dl>
        </div>
      </section>
      <div className="h-[clamp(4rem,8vw,8rem)]" />
      <BookingCTA image={images.ahangamaPalmsGold} lines={[{ text: "SURF WITH", width: 72 }, { text: "US.", width: 125 }]} />
    </>
  );
}
