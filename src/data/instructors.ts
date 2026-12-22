import type { Instructor } from "@/types";
import { images } from "./images";

/**
 * PLACEHOLDERS. Replace each entry with a real instructor, a real portrait and verified details,
 * then set isPlaceholder to false. The current photos are scenery and do not show staff.
 */
export const instructors: Instructor[] = [
  {
    id: "head-instructor",
    name: "Instructor name",
    isPlaceholder: true,
    role: "Head instructor",
    experience: "Years of experience to be added",
    speciality: "Beginner lessons and ocean safety",
    languages: "Languages to be added",
    intro: "A short introduction in the instructor's own words: where they grew up surfing, and what they love about teaching a first wave.",
    image: images.ahangamaBoardSunset,
  },
  {
    id: "coach",
    name: "Instructor name",
    isPlaceholder: true,
    role: "Performance coach",
    experience: "Years of experience to be added",
    speciality: "Intermediate and advanced coaching",
    languages: "Languages to be added",
    intro: "A short introduction covering their home break, how they coach, and any verified certifications.",
    image: images.weligamaSurferSunset,
  },
  {
    id: "east-coast",
    name: "Instructor name",
    isPlaceholder: true,
    role: "East coast instructor",
    experience: "Years of experience to be added",
    speciality: "Point breaks and family lessons",
    languages: "Languages to be added",
    intro: "A short introduction about surfing the east coast season, and what guests can expect on a lesson.",
    image: images.weligamaTwoSurfers,
  },
];
