import Image from "next/image";
import type { SiteImage } from "@/types";
import { cn } from "@/lib/utils";

/** Fills its positioned parent. Always pass `sizes` so phones never download desktop images. */
export function Photo({ image, sizes, className, preload, alt }: { image: SiteImage; sizes: string; className?: string; preload?: boolean; alt?: string }) {
  return (
    <Image
      src={image.src}
      alt={alt ?? image.alt}
      fill
      sizes={sizes}
      quality={70}
      placeholder={image.src.blurDataURL ? "blur" : "empty"}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      className={cn("object-cover", className)}
    />
  );
}

/** Honest location line: names a beach only when the source does. */
export const placeLabel = (image: SiteImage) => (image.exact ? image.place : `${image.place}, exact beach not recorded`);
