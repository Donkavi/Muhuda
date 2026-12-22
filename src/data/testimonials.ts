import type { Testimonial } from "@/types";

/** SAMPLE CONTENT for layout only. Replace with real, permitted guest reviews and set isSample to false. */
export const testimonials: Testimonial[] = [
  { id: "s1", isSample: true, name: "Guest name", country: "Country", rating: 5, lesson: "Beginner surf lessons",
    review: "A real review from a first-time surfer will go here. The best ones mention the moment they stood up." },
  { id: "s2", isSample: true, name: "Guest name", country: "Country", rating: 5, lesson: "Private surf lessons",
    review: "A real review about one-to-one coaching will go here: what changed in their surfing, and how the instructor helped." },
  { id: "s3", isSample: true, name: "Guest name", country: "Country", rating: 5, lesson: "Kids surf lessons",
    review: "A real review from a parent will go here, covering safety, patience and how much fun the children had." },
];
