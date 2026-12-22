import type { MetadataRoute } from "next";
import { lessons } from "@/data/lessons";
import { locations } from "@/data/locations";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [["", 1], ["/lessons", 0.9], ["/locations", 0.9], ["/booking", 0.9], ["/find-my-wave", 0.8], ["/pop-up-trainer", 0.7], ["/instructors", 0.6], ["/about", 0.6], ["/gallery", 0.5], ["/contact", 0.6], ["/credits", 0.1]];
  return [
    ...pages.map(([path, priority]) => ({ url: `${site.url}${path}`, priority })),
    ...lessons.map((l) => ({ url: `${site.url}/lessons/${l.slug}`, priority: 0.8 })),
    ...locations.map((l) => ({ url: `${site.url}/locations/${l.slug}`, priority: 0.8 })),
  ];
}
