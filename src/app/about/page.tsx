import { BookingCTA } from "@/components/home/BookingCTA";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { ParallaxPhoto } from "@/components/ui/ParallaxPhoto";
import { Photo } from "@/components/ui/Photo";
import { SampleTag } from "@/components/ui/SampleTag";
import { Swell } from "@/components/ui/Swell";
import { images } from "@/data/images";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our story",
  description: "Muhuda means the sea in Sinhala. Meet a Sri Lankan surf school built on local knowledge, small groups and respect for the ocean.",
  path: "/about",
  image: images.mirissaPalms,
});

export default function AboutPage() {
  return (
    <>
      <PageHero image={images.mirissaCove} lines={[{ text: "SRI LANKA.", width: 70 }, { text: "OCEAN.", width: 124 }, { text: "FREEDOM.", width: 92 }]}>
        <p>A surf school named after the thing we can&rsquo;t stay out of.</p>
      </PageHero>

      <section className="wrap grid items-center gap-x-20 gap-y-12 py-[clamp(5rem,10vw,10rem)] lg:grid-cols-2">
        <div>
          <p lang="si" aria-hidden="true" className="text-[clamp(5rem,15vw,13rem)] leading-[1.15] font-bold text-teal">{site.sinhala}</p>
          <h2 className="title mt-4 text-[clamp(1.9rem,3.8vw,3.2rem)] text-ocean">Muhuda, the sea</h2>
        </div>
        <div className="text-xl leading-normal">
          <p>In Sinhala, <strong>muhuda</strong> is the word for the sea. It is where fishing families have always worked, where children learn to swim, and where surfing found a second home.</p>
          <p className="mt-5">Our mark is two waves breaking side by side. Look again and they make the letter M.</p>
          <div className="mt-8 border-l-4 border-sunset pl-5">
            <SampleTag>To be written with the business</SampleTag>
            <p className="mt-3 text-lg">The founding story goes here: who started the school, which beach came first, and why.</p>
          </div>
        </div>
      </section>

      <section aria-label="How we work" className="relative flex min-h-[max(32rem,90svh)] items-end overflow-hidden bg-ocean text-foam">
        <ParallaxPhoto image={images.weligamaTwoSurfers} imageClassName="object-[50%_75%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean/90 to-ocean/15" />
        <div className="wrap relative z-10 py-16">
          <Swell className="text-[clamp(2.3rem,12vw,2.75rem)] sm:text-[clamp(2.75rem,9vw,8.4rem)]" lines={[{ text: "GO SLOW.", width: 72 }, { text: "SURF MORE.", width: 104 }]} />
          <p className="mt-6 max-w-[44ch] text-2xl leading-normal">Good surfing starts with watching. We would rather spend ten minutes reading the water with you than rush you into the wrong wave.</p>
        </div>
      </section>

      <section aria-label="What we believe" className="wrap grid gap-x-14 gap-y-20 py-[clamp(5rem,10vw,10rem)] lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ImageReveal className="aspect-[4/5]"><Photo image={images.streetBoards} sizes="(max-width: 1024px) 92vw, 38vw" /></ImageReveal>
          <h2 className="title mt-6 text-3xl text-ocean">Local first</h2>
          <p className="mt-3 max-w-[48ch]">Lessons are taught by people from the coast they teach on. They know the reef, the fishermen and the best place for rice and curry afterwards.</p>
        </div>
        <div className="lg:col-span-7 lg:mt-48">
          <ImageReveal className="aspect-[3/2]"><Photo image={images.arugamAerial} sizes="(max-width: 1024px) 92vw, 54vw" /></ImageReveal>
          <h2 className="title mt-6 text-3xl text-ocean">Share the beach</h2>
          <p className="mt-3 max-w-[56ch]">These are working beaches. We keep clear of boats and nets, take our rubbish home and leave turtles, reefs and other surfers the space they need.</p>
        </div>
        <div className="lg:col-span-7">
          <ImageReveal className="aspect-[3/2]"><Photo image={images.kidSurf} sizes="(max-width: 1024px) 92vw, 54vw" /></ImageReveal>
          <h2 className="title mt-6 text-3xl text-ocean">Everyone starts somewhere</h2>
          <p className="mt-3 max-w-[56ch]">You don&rsquo;t need to be young, fit or fearless. You need to be comfortable in water and happy to look a bit silly for the first half hour.</p>
        </div>
        <div className="flex flex-col justify-end lg:col-span-5">
          <p className="text-[clamp(1.5rem,2.6vw,2.2rem)] leading-snug text-ocean">Want to know who will be beside your board?</p>
          <ButtonLink href="/instructors" variant="ocean" className="mt-6 self-start">Meet our instructors</ButtonLink>
        </div>
      </section>
      <BookingCTA image={images.ahangamaPalmsGold} />
    </>
  );
}
