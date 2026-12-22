import type { ReactNode } from "react";
import type { SiteImage } from "@/types";
import { placeLabel } from "@/components/ui/Photo";
import { ParallaxPhoto } from "@/components/ui/ParallaxPhoto";
import { Swell, type SwellLine } from "@/components/ui/Swell";
import { Waterline } from "@/components/ui/Waterline";
import { cn, fitLines } from "@/lib/utils";

export function PageHero({ image, lines, children, note, imageClassName, tall = false }: { image: SiteImage; lines: SwellLine[]; children?: ReactNode; note?: string; imageClassName?: string; tall?: boolean }) {
  return (
    <section className={cn("relative flex items-end overflow-hidden bg-ocean text-foam", tall ? "min-h-[max(38rem,100svh)]" : "min-h-[max(34rem,82svh)]")}>
      <ParallaxPhoto image={image} preload imageClassName={imageClassName} />
      <div className="absolute inset-0 bg-gradient-to-t from-ocean/85 via-ocean/35 to-ocean/45" />
      <div className="sky-glow" />
      <div className="wrap relative z-10 grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-7 pt-36 pb-[clamp(5rem,11vw,10rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] lg:items-end">
        <div className="@container" style={fitLines(lines)}><Swell as="h1" immediate delay={450} lines={lines} className="text-[min(clamp(3.4rem,10.5vw,10rem),100cqw/var(--em))]" /></div>
        <div className="text-xl leading-normal lg:pb-3">
          {children}
          <p className="mt-4 text-base text-foam/85">{note ?? `Photo: ${placeLabel(image)}`}</p>
        </div>
      </div>
      <Waterline className="z-10 text-paper" />
    </section>
  );
}
