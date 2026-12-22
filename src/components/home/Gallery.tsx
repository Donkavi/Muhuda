import Link from "next/link";
import { InstagramIcon } from "@/components/brand/SocialIcons";
import { ButtonAnchor } from "@/components/ui/Button";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { Photo } from "@/components/ui/Photo";
import { Swell } from "@/components/ui/Swell";
import { images } from "@/data/images";
import { instagramLink } from "@/data/site";
import { getSettings } from "@/lib/settings/server";
import { cn } from "@/lib/utils";

const tiles = [
  { image: images.ahangamaSunsetRide, className: "col-span-2 row-span-3 lg:col-span-4 lg:row-span-4" },
  { image: images.arugamAerial, className: "row-span-2 lg:col-span-5 lg:row-span-3" },
  { image: images.boardsRow, className: "row-span-2 lg:col-span-3 lg:row-span-3" },
  { image: images.mirissaPalms, className: "row-span-2 lg:col-span-4 lg:row-span-3" },
  { image: images.streetBoards, className: "row-span-2 lg:col-span-4 lg:row-span-3" },
  { image: images.unawatunaLeap, className: "row-span-2 max-lg:hidden lg:col-span-4 lg:row-span-2" },
  { image: images.hiriketiyaBay, className: "col-span-2 row-span-2 lg:col-span-12 lg:row-span-3" },
];

export async function Gallery() {
  const instagram = instagramLink((await getSettings()).social.instagram);
  return (
    <section aria-label="Gallery" className="pb-[clamp(5rem,10vw,10rem)]">
      <div className="wrap mb-10 flex flex-wrap items-end justify-between gap-6">
        <Swell className="text-[clamp(2.75rem,8.2vw,7.5rem)] text-ink" lines={[{ text: "SALT, SAND,", width: 70 }, { text: "REPEAT.", width: 118 }]} />
        <ButtonAnchor href={instagram.href} variant="ocean"><InstagramIcon />{instagram.label}</ButtonAnchor>
      </div>
      <div className="grid grid-flow-dense auto-rows-[7rem] grid-cols-2 gap-2 px-2 sm:auto-rows-[9rem] lg:auto-rows-[8.5rem] lg:grid-cols-12 lg:gap-3 lg:px-3">
        {tiles.map(({ image, className }, i) => (
          <Link key={image.src.src} href="/gallery" aria-label={`Open the gallery. ${image.alt}`} className={cn("group block", className)}>
            <ImageReveal className="h-full" delay={(i % 3) * 110}>
              <div className="absolute inset-0 transition-transform duration-[1.2s] ease-swell group-hover:scale-[1.07]">
                <Photo image={image} sizes="(max-width: 1024px) 96vw, 48vw" alt="" />
              </div>
            </ImageReveal>
          </Link>
        ))}
      </div>
    </section>
  );
}
