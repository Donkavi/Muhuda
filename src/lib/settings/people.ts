import "server-only";
import { images } from "@/data/images";
import { instructors } from "@/data/instructors";
import { testimonials } from "@/data/testimonials";
import type { Instructor, Testimonial } from "@/types";
import { getSettings } from "./server";

/** The real team once anyone has been added in the admin area. Until then, labelled placeholders. */
export async function getTeam(): Promise<(Omit<Instructor, "image"> & { image: Instructor["image"] | null })[]> {
  const { team } = await getSettings();
  if (!team.length) return instructors;
  return team.map(({ photo, ...m }) => ({
    ...m, isPlaceholder: false,
    image: photo ? { ...images.ahangamaBoardSunset, src: { src: `/api/media/${photo}`, width: 900, height: 1200 }, alt: `Portrait of ${m.name}`, place: "", credit: "", license: "", source: "" } : null,
  }));
}

/** Real reviews once any have been added. Until then, labelled samples. */
export async function getReviews(): Promise<Testimonial[]> {
  const { reviews } = await getSettings();
  return reviews.length ? reviews.map((r) => ({ ...r, isSample: false })) : testimonials;
}
