import "server-only";
import { randomInt } from "node:crypto";
import { site } from "@/data/site";
import type { BookingRecord, Level } from "@/types";
import { getRepository } from "./repository";
import { estimate, type BookingInput } from "./schema";

/** No 0/O or 1/I, so a reference can be read out over the phone. */
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const reference = () => `MHD-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

/** Sri Lanka's date right now, as YYYY-MM-DD. */

/**
 * Stores a booking REQUEST. It is never confirmed here: a person, or a future availability service
 * using repository.listForDay, moves it to "confirmed" with repository.setStatus.
 */
export async function requestBooking(input: BookingInput): Promise<BookingRecord> {
  const price = estimate(input.lesson, input.participants);
  if (!price) throw new Error("Unknown lesson");
  const booking: BookingRecord = {
    reference: reference(),
    status: "requested",
    paymentStatus: "not_required",
    location: input.location,
    lesson: input.lesson,
    date: input.date,
    time: input.time,
    participants: input.participants,
    level: input.level as Level,
    name: input.name,
    email: input.email,
    phone: input.phone,
    notes: input.notes,
    estimate: { ...price, currency: site.currency },
    createdAt: new Date().toISOString(),
  };
  await getRepository().create(booking);
  return booking;
}
