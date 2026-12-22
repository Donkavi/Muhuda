import { Suspense } from "react";
import { BookingForm, BookingFormFromUrl } from "@/components/booking/BookingForm";
import { Swell } from "@/components/ui/Swell";
import { images } from "@/data/images";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Book a surf lesson", description: "Request a surf lesson in Sri Lanka. Choose your beach, lesson, date and group size, and see an estimated price. Nothing to pay online.", path: "/booking", image: images.coupleBoards });

export default function BookingPage() {
  return (
    <section className="wrap pt-32 pb-[clamp(4rem,8vw,8rem)] lg:pt-40">
      <Swell as="h1" immediate delay={350} className="mb-10 text-[clamp(2.1rem,11vw,2.7rem)] sm:text-[clamp(2.7rem,7.6vw,7rem)] text-ocean lg:mb-14" lines={[{ text: "BOOK YOUR", width: 68 }, { text: "SURF LESSON.", width: 100 }]} />
      <Suspense fallback={<BookingForm />}><BookingFormFromUrl /></Suspense>
    </section>
  );
}
