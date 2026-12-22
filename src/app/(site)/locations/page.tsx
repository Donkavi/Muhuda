import Link from "next/link";
import { BookingCTA } from "@/components/home/BookingCTA";
import { MapSection } from "@/components/home/MapSection";
import { PageHero } from "@/components/layout/PageHero";
import { LocationBrowser } from "@/components/pages/LocationBrowser";
import { images } from "@/data/images";
import { quizLink } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Surf locations in Sri Lanka, south and east coast",
  description: "Eleven surf spots across Sri Lanka, from Weligama and Ahangama to Arugam Bay and Whiskey Point, with levels, seasons, wave types and lessons.",
  path: "/locations",
  image: images.hiriketiyaBay,
});

export default function LocationsPage() {
  return (
    <>
      <PageHero image={images.hiriketiyaBay} lines={[{ text: "ELEVEN", width: 68 }, { text: "WAYS INTO", width: 68 }, { text: "THE SEA.", width: 104 }]}>
        <p>Seven spots in the south, four in the east. Some are for first waves, some are for bragging rights.</p>
      </PageHero>
      <div className="py-[clamp(4rem,8vw,8rem)]">
        <p className="wrap mb-10 text-xl">Can&rsquo;t choose? <Link href={quizLink.href} className="font-bold text-accent underline underline-offset-4">Answer four quick questions</Link> and we&rsquo;ll match you with a beach and a lesson.</p>
        <LocationBrowser />
      </div>
      <MapSection />
      <BookingCTA image={images.arugamWalk} lines={[{ text: "PICKED A", width: 74 }, { text: "BEACH?", width: 122 }]} text="Send us your dates. If another spot suits you better that day, we'll say so." />
    </>
  );
}
