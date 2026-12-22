import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { cache } from "react";
import { getLocation } from "@/data/locations";
import { site } from "@/data/site";
import { sendMail } from "@/lib/mailer";
import { getSettings } from "@/lib/settings/server";
import { closureOn } from "@/lib/settings/shared";
import { todayInSriLanka } from "@/lib/utils";
import type { BookingEvent, BookingEventType, BookingRecord, BookingStatus, Level, Suggestion } from "@/types";
import { currentLetter } from "./letters";
import { getRepository, type BookingChange } from "./repository";
import { estimate, TIME_SLOTS, type BookingInput } from "./schema";

/** Read once per page, however many parts of the page need it. */
export const listBookings = cache(() => getRepository().list());

/** No 0/O or 1/I, so a reference can be read out over the phone. */
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const reference = () => `MHD-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

/** A reason the guest can act on, such as a closed date. Safe to show. */
export class BookingProblem extends Error { constructor(message: string, readonly field?: string) { super(message); } }

/** Stores a booking REQUEST. It is never confirmed here: that is always a person's decision, in the admin area. */
export async function requestBooking(input: BookingInput): Promise<BookingRecord> {
  const { prices, closures } = await getSettings();
  const price = estimate(input.lesson, input.participants, prices);
  if (!price) throw new Error("Unknown lesson");
  if (closureOn(closures, input.location, input.date)) throw new BookingProblem(`There are no lessons in ${getLocation(input.location)?.name} on that day. Choose another date`, "date");
  const now = new Date().toISOString();
  const booking: BookingRecord = {
    reference: reference(), status: "requested", paymentStatus: "not_required",
    location: input.location, lesson: input.lesson, date: input.date, time: input.time,
    participants: input.participants, level: input.level as Level,
    name: input.name, email: input.email, phone: input.phone, notes: input.notes,
    estimate: { ...price, currency: site.currency },
    createdAt: now, version: 0, token: randomBytes(18).toString("base64url"),
    suggestion: null, note: "", events: [{ at: now, by: "guest", type: "requested", message: "" }],
  };
  await getRepository().create(booking);
  return booking;
}

export const guestLink = (b: Pick<BookingRecord, "token">) => `${site.url}/my-booking/${b.token}`;

const TEAM = {
  confirm: { from: ["requested", "suggested"], to: "confirmed", event: "confirmed" },
  /** The guest said yes to the suggestion some other way, such as on WhatsApp. */
  agree: { from: ["suggested"], to: "confirmed", event: "confirmed" },
  suggest: { from: ["requested", "suggested", "confirmed"], to: "suggested", event: "suggested" },
  decline: { from: ["requested", "suggested"], to: "declined", event: "declined" },
  cancel: { from: ["confirmed"], to: "cancelled", event: "cancelled" },
  reopen: { from: ["declined", "cancelled"], to: "requested", event: "reopened" },
} satisfies Record<string, { from: BookingStatus[]; to: BookingStatus; event: BookingEventType }>;
export type TeamAction = keyof typeof TEAM;
export const teamActions = (status: BookingStatus) => (Object.keys(TEAM) as TeamAction[]).filter((a) => (TEAM[a].from as BookingStatus[]).includes(status));

const CHANGED = "This booking changed while you had it open. Check the latest details, then try again.";

/** A decision by the team. It is saved first, then the guest is emailed, and the result of that email is recorded. */
export async function decide(ref: string, version: number, action: TeamAction, message: string, suggestion?: Omit<Suggestion, "message">) {
  const repo = getRepository();
  const booking = await repo.get(ref);
  if (!booking) throw new BookingProblem("This booking no longer exists.");
  const rule = TEAM[action];
  if (booking.version !== version || !(rule.from as BookingStatus[]).includes(booking.status)) throw new BookingProblem(CHANGED);
  if (action === "suggest") {
    if (!suggestion) throw new BookingProblem("Choose a date and time to suggest.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(suggestion.date) || Number.isNaN(Date.parse(suggestion.date)) || suggestion.date < todayInSriLanka()) throw new BookingProblem("Choose a date that has not passed.");
    if (!TIME_SLOTS.some((t) => t.value === suggestion.time)) throw new BookingProblem("Choose a time.");
    if (!getLocation(suggestion.location)?.lessons.includes(booking.lesson)) throw new BookingProblem("That beach does not run this lesson.");
    if (suggestion.date === booking.date && suggestion.time === booking.time && suggestion.location === booking.location) throw new BookingProblem("That is what the guest already asked for. Confirm it instead, or change something.");
  }
  // The date the lesson would run on, if this makes it certain
  const agreed = action === "agree" && booking.suggestion ? { location: booking.suggestion.location, date: booking.suggestion.date, time: booking.suggestion.time } : {};
  if (rule.to === "confirmed" && ({ ...booking, ...agreed }).date < todayInSriLanka()) throw new BookingProblem("This date has passed. Suggest another time instead.");

  const event: BookingEvent = { at: new Date().toISOString(), by: "team", type: rule.event, message: message.trim() };
  const change: BookingChange = { ...agreed, status: rule.to, suggestion: action === "suggest" ? { ...suggestion!, message: message.trim() } : null, events: [...booking.events, event] };
  if (!(await repo.update(ref, version, change))) throw new BookingProblem(CHANGED);
  return deliver({ ...booking, ...change, version: version + 1 });
}

/** Emails the guest about the latest change and writes the outcome into its history. Undefined when there is nothing to tell. */
async function deliver(b: BookingRecord) {
  const mail = currentLetter(b, guestLink(b));
  if (!mail) return undefined;
  const { contact } = await getSettings();
  const delivery = await sendMail({ to: b.email, ...mail, replyTo: contact.email });
  const saved = await getRepository().update(b.reference, b.version, { events: [...b.events.slice(0, -1), { ...b.events[b.events.length - 1], delivery }] });
  if (!saved) console.warn(`Booking ${b.reference} changed before its email result (${delivery}) could be recorded.`);
  return delivery;
}

export async function resend(ref: string, version: number) {
  const booking = await getRepository().get(ref);
  if (!booking || booking.version !== version) throw new BookingProblem(CHANGED);
  return deliver(booking);
}

export type GuestAction = "accept" | "refuse" | "cancel";
/** What a guest can do from their private link. */
export async function guestReply(token: string, version: number, action: GuestAction, message: string) {
  const repo = getRepository();
  const b = token.length >= 20 ? await repo.getByToken(token) : null;
  if (!b) throw new BookingProblem("This booking link does not work any more.");
  const changed = "This booking has just changed. Here is the latest.";
  if (b.version !== version) throw new BookingProblem(changed);
  const event = (type: BookingEventType): BookingEvent => ({ at: new Date().toISOString(), by: "guest", type, message: message.trim() });
  let change: BookingChange;
  if (action === "cancel") {
    if (!["requested", "suggested", "confirmed"].includes(b.status)) throw new BookingProblem(changed);
    change = { status: "cancelled", suggestion: null, events: [...b.events, event("cancelled")] };
  } else {
    if (b.status !== "suggested" || !b.suggestion) throw new BookingProblem(changed);
    if (action === "refuse") change = { status: "requested", suggestion: null, events: [...b.events, event("refused")] };
    else {
      const { location, date, time } = b.suggestion;
      if (date < todayInSriLanka()) throw new BookingProblem("That date has passed. Tell us it doesn't work and we'll suggest another.");
      if (closureOn((await getSettings()).closures, location, date)) throw new BookingProblem("That day is no longer available. Tell us it doesn't work and we'll suggest another.");
      change = { status: "confirmed", suggestion: null, location, date, time, events: [...b.events, event("accepted")] };
    }
  }
  if (!(await repo.update(b.reference, version, change))) throw new BookingProblem(changed);
  // They have just said yes on screen. The email gives them the details to keep.
  if (action === "accept") await deliver({ ...b, ...change, version: version + 1 });
}
