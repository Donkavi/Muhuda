import { BookingCTA } from "@/components/home/BookingCTA";
import { ExperienceSection, type Scene } from "@/components/home/ExperienceSection";
import { Gallery } from "@/components/home/Gallery";
import { Hero } from "@/components/home/Hero";
import { InstructorsSection } from "@/components/home/InstructorsSection";
import { Introduction } from "@/components/home/Introduction";
import { LessonsSection } from "@/components/home/LessonsSection";
import { LocationsSection } from "@/components/home/LocationsSection";
import { MapSection } from "@/components/home/MapSection";
import { Testimonials } from "@/components/home/Testimonials";
import { WhySection } from "@/components/home/WhySection";
import { TrainerTeaser } from "@/components/trainer/TrainerTeaser";
import { images } from "@/data/images";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";
import { getReviews } from "@/lib/settings/people";
import { forecastMode } from "@/lib/surf/forecast";

export const metadata = {
  ...pageMetadata({ title: "Muhuda Surf | Surf lessons in Sri Lanka", description: site.description, path: "/", image: images.weligamaBayAerial }),
  title: { absolute: "Muhuda Surf | Surf lessons in Sri Lanka" },
};

const scenes: Scene[] = [
  { image: images.mirissaDawn, title: "Sunrise, empty beach", text: "The best waves come before breakfast." },
  { image: images.boardsPalm, title: "Pick your board", text: "Wax, leash, and a palm for shade while you choose." },
  { image: images.busSouthCoast, title: "The coast road", text: "Blue buses, tuk-tuks and a different break every few minutes.", focus: "object-[40%_50%]" },
  { image: images.hikkaduwaPalms, title: "Nowhere to be", text: "A hammock, a king coconut, and salt drying on your shoulders." },
  { image: images.ahangamaFriendsSunset, title: "One more wave", text: "New friends, last light, and nobody wants to get out.", focus: "object-[50%_75%]" },
];

export default async function HomePage() {
  return (
    <>
      <Hero poster={images.heroPoster} live={forecastMode() !== "off"} />
      <Introduction />
      <LessonsSection />
      <TrainerTeaser />
      <LocationsSection />
      <MapSection />
      <WhySection />
      <InstructorsSection />
      <ExperienceSection scenes={scenes} />
      <Testimonials items={await getReviews()} />
      <Gallery />
      <BookingCTA />
    </>
  );
}
