import { ButtonLink } from "@/components/ui/Button";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { Photo } from "@/components/ui/Photo";
import { Swell } from "@/components/ui/Swell";
import { images } from "@/data/images";
import { site } from "@/data/site";

export function Introduction() {
  return (
    <section id="story" className="wrap grid gap-x-20 gap-y-14 py-[clamp(5rem,10vw,10rem)] lg:grid-cols-12">
      <figure className="lg:col-span-6">
        <ImageReveal className="aspect-[4/5]">
          <Photo image={images.ahangamaBoardSunset} sizes="(max-width: 1024px) 92vw, 46vw" className="object-[50%_70%]" />
        </ImageReveal>
        <figcaption className="mt-3 text-base">Last light at Ahangama, south coast</figcaption>
      </figure>
      <div className="flex flex-col justify-between gap-14 lg:col-span-6 lg:py-6">
        <div>
          <Swell className="text-[clamp(2.75rem,6.6vw,6.25rem)] text-ocean" lines={[{ text: "MORE THAN", width: 66 }, { text: "JUST", width: 125 }, { text: "SURFING.", width: 92 }]} />
          <p className="mt-8 max-w-[34ch] text-2xl leading-normal">
            Experience the rhythm of the ocean, discover incredible waves, and become part of Sri Lanka&rsquo;s unique surf culture.
          </p>
          <ButtonLink href="/about" variant="ocean" className="mt-8">Discover our story</ButtonLink>
        </div>
        <div className="flex items-center gap-6 lg:ml-16">
          <ImageReveal className="aspect-square w-36 shrink-0 sm:w-48" delay={150}>
            <Photo image={images.boardsPalm} sizes="12rem" />
          </ImageReveal>
          <p className="max-w-[24ch]">
            <span lang="si" className="block text-4xl leading-tight font-bold text-teal">{site.sinhala}</span>
            <span className="mt-1 block"><strong>Muhuda</strong> is Sinhala for the sea. Say it moo-hoo-da.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
