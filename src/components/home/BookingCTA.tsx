import { ButtonLink } from "@/components/ui/Button";
import { ParallaxPhoto } from "@/components/ui/ParallaxPhoto";
import { Swell, type SwellLine } from "@/components/ui/Swell";
import { images } from "@/data/images";
import type { SiteImage } from "@/types";

export function BookingCTA({
  image = images.weligamaTwoSurfers,
  lines = [{ text: "THE OCEAN", width: 72 }, { text: "IS CALLING.", width: 108 }],
  text = "Your Sri Lankan surf experience starts here.",
  href = "/booking",
}: { image?: SiteImage; lines?: SwellLine[]; text?: string; href?: string }) {
  return (
    <section aria-label="Book a lesson" className="relative -mb-[clamp(2.5rem,7vw,6.5rem)] flex min-h-[max(34rem,92svh)] items-center overflow-hidden bg-ocean text-foam">
      <ParallaxPhoto image={image} imageClassName="object-[50%_72%]" />
      <div className="absolute inset-0 bg-linear-95 from-ocean/78 via-ocean/35 via-60% to-ocean/10" />
      <div className="sky-glow" />
      <div className="wrap relative z-10 pt-20 pb-[clamp(7rem,14vw,13rem)]">
        <Swell className="text-[clamp(2.3rem,12.2vw,11.4rem)]" lines={lines} />
        <p className="mt-6 max-w-[30ch] text-2xl leading-normal">{text}</p>
        <ButtonLink href={href} className="mt-8 min-h-16 px-10 text-xl">Book your surf lesson</ButtonLink>
      </div>
    </section>
  );
}
