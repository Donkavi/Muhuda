import type { Metadata } from "next";
import { site } from "@/data/site";
import type { SiteImage } from "@/types";

export function pageMetadata({ title, description, path, image }: { title: string; description: string; path: string; image: SiteImage }): Metadata {
  const images = [{ url: image.src.src, width: image.src.width, height: image.src.height, alt: image.alt }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: site.fullName, type: "website", locale: "en_GB", images },
    twitter: { card: "summary_large_image", title, description, images: [image.src.src] },
  };
}
