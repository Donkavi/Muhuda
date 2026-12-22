import { Heart, MapPinned, ShieldCheck, Sprout, TrendingUp, Users, Waves } from "lucide-react";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { Photo } from "@/components/ui/Photo";
import { Swell } from "@/components/ui/Swell";
import { images } from "@/data/images";

const reasons = [
  { I: Waves, title: "Experienced local instructors", text: "People who grew up reading these beaches and know when to wait for the next set." },
  { I: Sprout, title: "Authentic Sri Lankan surf experiences", text: "King coconut after the surf, not a wristband." },
  { I: TrendingUp, title: "Lessons for every skill level", text: "First pop-up to reef-break coaching, with a clear next step." },
  { I: ShieldCheck, title: "Quality surfboards and equipment", text: "Boards matched to your size and level, checked before every session." },
  { I: Users, title: "Small group sessions", text: "Few enough people that your instructor sees every wave you catch." },
  { I: Heart, title: "Friendly and welcoming", text: "Nervous is normal. Nobody is rushed into the water." },
  { I: MapPinned, title: "Multiple surf locations", text: "If one beach isn't working, we know the one that is." },
];

export function WhySection() {
  return (
    <section aria-label="Why surf with us" className="wrap grid gap-x-20 gap-y-12 py-[clamp(5rem,10vw,10rem)] lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <Swell className="text-[clamp(2.6rem,5.8vw,5.1rem)] text-ocean" lines={[{ text: "WHY SURF", width: 74 }, { text: "WITH US?", width: 112 }]} />
          <ImageReveal className="mt-10 aspect-[4/5] max-h-[56vh] w-full">
            <Photo image={images.walkBoards} sizes="(max-width: 1024px) 92vw, 38vw" />
          </ImageReveal>
        </div>
      </div>
      <ul className="lg:col-span-7 lg:pt-4">
        {reasons.map(({ I, title, text }) => (
          <li key={title} className="group grid grid-cols-[3rem_1fr] gap-x-5 border-b border-ocean/20 py-7 first:pt-0 last:border-0">
            <I aria-hidden strokeWidth={1.5} className="mt-0.5 size-10 text-teal transition-transform duration-700 ease-swell group-hover:-translate-y-1.5 group-hover:-rotate-6" />
            <div>
              <h3 className="title text-[clamp(1.45rem,2.4vw,2.1rem)] text-ocean">{title}</h3>
              <p className="mt-1.5 text-xl leading-normal">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
