import { Quiz } from "@/components/quiz/Quiz";
import { images } from "@/data/images";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Find my wave: which Sri Lankan beach suits you?", description: "Four quick questions about your dates, level and company. Get the Sri Lankan surf beach and lesson that fit, with the booking form already filled in.", path: "/find-my-wave", image: images.hiriketiyaTop });

export default function FindMyWavePage() {
  return <Quiz />;
}
