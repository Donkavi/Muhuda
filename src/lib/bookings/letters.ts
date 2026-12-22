import { getLesson } from "@/data/lessons";
import { getLocation } from "@/data/locations";
import { site } from "@/data/site";
import { formatDate } from "@/lib/utils";
import type { BookingEventType, BookingRecord, Suggestion } from "@/types";
import { TIME_SLOTS } from "./schema";

export type LetterKind = "confirmed" | "suggested" | "declined" | "cancelled";
export type LetterBooking = Pick<BookingRecord, "reference" | "name" | "location" | "lesson" | "date" | "time" | "participants">;

export const slotText = (value: string) => {
  const slot = TIME_SLOTS.find((t) => t.value === value);
  return !slot ? value : slot.value === "flexible" ? "time to be agreed" : `${slot.label.toLowerCase()}, ${slot.detail}`;
};
export const placeName = (slug: string) => getLocation(slug)?.name ?? slug;
export const lessonName = (slug: string) => getLesson(slug)?.name ?? slug;

/**
 * The words a guest receives. The admin area previews the same text before anything is sent.
 * `link` is the guest's private booking page.
 */
export function letter(kind: LetterKind, b: LetterBooking, link: string, message = "", suggestion?: Omit<Suggestion, "message"> | null) {
  const when = (x: { date: string; time: string }) => `${formatDate(x.date)}, ${slotText(x.time)}`;
  const people = `${b.participants} ${b.participants === 1 ? "person" : "people"}`;
  const lesson = lessonName(b.lesson);
  const facts = (x: { location: string; date: string; time: string }) => [`${lesson} in ${placeName(x.location)}`, when(x), people];

  const parts: Record<LetterKind, { subject: string; open: string; facts: string[]; close: string }> = {
    confirmed: {
      subject: `Your surf lesson is confirmed (${b.reference})`,
      open: "Your surf lesson is confirmed. See you on the beach!",
      facts: facts(b),
      close: `Come in swimwear. We bring the board. Your booking, and how to cancel it, is here:\n${link}`,
    },
    suggested: {
      subject: `Another time for your surf lesson? (${b.reference})`,
      open: `We can't run your lesson on ${formatDate(b.date)} as you asked, but we can offer this instead:`,
      facts: suggestion?.date ? facts(suggestion) : [],
      close: `Nothing is booked until you say yes. Accept it, or tell us it doesn't work, here:\n${link}`,
    },
    declined: {
      subject: `About your surf lesson request (${b.reference})`,
      open: "We're sorry, we can't run this lesson:",
      facts: facts(b),
      close: `You're welcome to ask for another date:\n${site.url}/booking`,
    },
    cancelled: {
      subject: `Your surf lesson is cancelled (${b.reference})`,
      open: "We're sorry, we have had to cancel your surf lesson:",
      facts: facts(b),
      close: `You're welcome to ask for another date:\n${site.url}/booking`,
    },
  };
  const p = parts[kind];
  const text = [`Hi ${b.name.split(" ")[0]},`, p.open, p.facts.join("\n"), message.trim(), p.close, `${site.fullName}\nReference ${b.reference}`].filter(Boolean).join("\n\n");
  return { subject: p.subject, text };
}

const LETTER_OF: Partial<Record<BookingEventType, LetterKind>> = { confirmed: "confirmed", accepted: "confirmed", suggested: "suggested", declined: "declined", cancelled: "cancelled" };

/** The words about the latest change, or null when the guest does not need telling. */
export function currentLetter(b: BookingRecord, link: string) {
  const last = b.events.at(-1);
  const kind = last && LETTER_OF[last.type];
  // A guest who cancels already knows. A guest who accepts still needs the details to keep.
  if (!last || !kind || (last.by === "guest" && last.type !== "accepted")) return null;
  return letter(kind, b, link, last.by === "team" ? last.message : "", b.suggestion);
}

/** Opens a WhatsApp chat with the guest. */
export const guestWhatsApp = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "").replace(/^00/, "")}?text=${encodeURIComponent(text)}`;
