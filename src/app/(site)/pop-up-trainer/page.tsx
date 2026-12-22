import { BookingCTA } from "@/components/home/BookingCTA";
import { Drill } from "@/components/trainer/Drill";
import { LearnPopUp } from "@/components/trainer/LearnPopUp";
import { JsonLd } from "@/components/ui/JsonLd";
import { Swell } from "@/components/ui/Swell";
import { images } from "@/data/images";
import { popUpSteps } from "@/data/popup";
import { pageMetadata } from "@/lib/seo";

const description = "Learn the surf pop-up at home. Drag through the move step by step, then practise with a hands-free drill that calls each move out loud.";
export const metadata = pageMetadata({ title: "Pop-up trainer: learn to stand up on a surfboard", description, path: "/pop-up-trainer", image: images.kidSurf });

const setup = [
  "A towel or yoga mat, about as long as you are.",
  "Bare feet, and an arm’s length of space on every side.",
  "A strip of tape down the middle, as your board’s centre line.",
];

export default function PopUpTrainerPage() {
  return (
    <>
      <section className="wrap pt-28 pb-[clamp(4rem,8vw,8rem)] lg:pt-32">
        <div className="mb-8 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-4 lg:mb-10">
          <Swell as="h1" immediate delay={350} className="text-[clamp(2.4rem,12.4vw,5rem)] text-ink lg:text-[clamp(3rem,6vw,6.2rem)]" lines={[{ text: "SURF YOUR", width: 70, className: "lg:mr-[0.24em] lg:inline-block!" }, { text: "LIVING ROOM.", width: 92, className: "lg:inline-block!" }]} />
          <p className="max-w-[60ch] text-xl leading-normal">The pop-up is the one move every surfer needs: from lying down to standing, in a single go. Learn it here, where nothing splashes.</p>
        </div>
        <LearnPopUp />
      </section>

      <section aria-labelledby="drill" className="bg-ocean py-[clamp(4rem,8vw,8rem)] text-foam">
        <div className="wrap grid gap-x-20 gap-y-12 lg:grid-cols-2">
          <div>
            <h2 id="drill" className="title text-[clamp(2rem,4.6vw,3.8rem)]">Now do it for real, on the floor</h2>
            <p className="mt-5 max-w-[46ch] text-xl leading-normal">Prop up your phone and lie down. The drill calls each move, and makes you wait for “Up!”, just like a wave does.</p>
            <ul className="mt-8 grid max-w-[46ch] gap-3 border-t border-foam/25 pt-6">{setup.map((s) => <li key={s}>{s}</li>)}</ul>
            <p className="mt-6 max-w-[52ch] text-base text-foam/85">General guidance, not medical advice. Stop if your wrists, knees or back hurt, and skip the drill if you have an injury.</p>
          </div>
          <div className="lg:pt-3"><Drill /></div>
        </div>
      </section>
      <div className="h-[clamp(4rem,8vw,8rem)]" />
      <BookingCTA href="/booking?lesson=beginner" lines={[{ text: "NOW ADD", width: 74 }, { text: "WATER.", width: 122 }]} text="Bring your pop-up to a real beach. An instructor will do the rest." />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "HowTo", name: "How to pop up on a surfboard", description, step: popUpSteps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.cues.join(" ") })) }} />
    </>
  );
}
