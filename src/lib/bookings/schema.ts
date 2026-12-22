import { z } from "zod";
import { getLesson } from "@/data/lessons";
import { getLocation } from "@/data/locations";
import { priceOf } from "@/lib/settings/shared";

export const TIME_SLOTS = [
  { value: "sunrise", label: "Sunrise", detail: "around 6:00" },
  { value: "morning", label: "Morning", detail: "around 8:30" },
  { value: "afternoon", label: "Afternoon", detail: "around 15:00" },
  { value: "flexible", label: "Flexible", detail: "you choose for me" },
] as const;

const levels = ["beginner", "intermediate", "advanced"] as const;

/** Shared by the form and the API, so the server applies exactly the rules the visitor sees. */
export const bookingSchema = z
  .object({
    location: z.string().refine((v) => !!getLocation(v), "Choose a surf location"),
    lesson: z.string().refine((v) => !!getLesson(v), "Choose a lesson"),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date").refine((v) => !Number.isNaN(Date.parse(v)), "Choose a valid date"),
    time: z.string().refine((v) => TIME_SLOTS.some((t) => t.value === v), "Choose a preferred time"),
    participants: z.number().int().min(1).max(12),
    level: z.string().refine((v) => (levels as readonly string[]).includes(v), "Choose your surfing level"),
    name: z.string().trim().min(2, "Enter your full name").max(80, "Use 80 characters or fewer"),
    email: z.string().trim().max(120).pipe(z.email("Enter an email address like name@example.com")),
    phone: z.string().trim().regex(/^\+?[\d\s().-]{7,20}$/, "Enter a phone number with country code, like +44 7700 900123"),
    notes: z.string().trim().max(600, "Use 600 characters or fewer"),
    /** Hidden field. People leave it empty; bots usually do not. */
    website: z.string().max(200),
  })
  .superRefine((v, ctx) => {
    const lesson = getLesson(v.lesson);
    const location = getLocation(v.location);
    if (!lesson || !location) return;
    if (!location.lessons.includes(lesson.slug)) ctx.addIssue({ code: "custom", path: ["lesson"], message: `${lesson.name} are not offered in ${location.name}. Choose another lesson` });
    if (v.participants < lesson.minPeople || v.participants > lesson.maxPeople) ctx.addIssue({ code: "custom", path: ["participants"], message: `This lesson takes ${lesson.minPeople} to ${lesson.maxPeople} people` });
    if (levels.includes(v.level as never) && !lesson.levels.includes(v.level as never)) ctx.addIssue({ code: "custom", path: ["level"], message: "This lesson does not suit that level" });
  });

export type BookingInput = z.infer<typeof bookingSchema>;

export function estimate(lessonSlug: string, participants: number, prices: Record<string, number>) {
  const lesson = getLesson(lessonSlug);
  if (!lesson) return null;
  const price = priceOf(lesson, prices);
  return { amount: price.amount * participants, isSample: price.isSample };
}

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().max(120).pipe(z.email("Enter an email address like name@example.com")),
  message: z.string().trim().min(10, "Write at least a sentence so we can help").max(1500, "Use 1,500 characters or fewer"),
  website: z.string().max(200),
});
export type ContactInput = z.infer<typeof contactSchema>;
