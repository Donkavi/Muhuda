import { getLocation, locations } from "@/data/locations";
import { lessons } from "@/data/lessons";
import { TIME_SLOTS } from "@/lib/bookings/schema";
import type { BookingRecord, Coast } from "@/types";

export const RANGES = [
  { key: "30", label: "30 days", before: "the 30 days before" },
  { key: "90", label: "90 days", before: "the 90 days before" },
  { key: "year", label: "12 months", before: "the year before" },
] as const;
export type RangeKey = (typeof RANGES)[number]["key"];

export interface Column { label: string; full: string; south: number; east: number; lessons: number }
export interface Bar { name: string; value: number; lessons: number }

const DAY = 86_400_000;
const at = (date: string) => Date.parse(`${date}T00:00:00Z`);
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const show = (date: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(at(date));
/** Moments are saved in UTC. The team thinks in Sri Lankan days. */
const localDay = (utc: string) => iso(Date.parse(utc) + 330 * 60_000);
const sum = (rows: BookingRecord[]) => rows.reduce((n, b) => n + b.estimate.amount, 0);
const guests = (rows: BookingRecord[]) => rows.reduce((n, b) => n + b.participants, 0);

/** The columns of the revenue chart: days, weeks or months, from oldest to newest. `to` is not included. */
function periods(range: RangeKey, today: string) {
  if (range !== "year") {
    const step = range === "30" ? 1 : 7;
    const count = range === "30" ? 30 : 13;
    return Array.from({ length: count }, (_, i) => {
      const from = iso(at(today) - (count - i) * step * DAY);
      const last = iso(at(from) + (step - 1) * DAY);
      return { from, to: iso(at(from) + step * DAY), label: show(from, { day: "numeric", month: "short" }), full: step === 1 ? show(from, { weekday: "long", day: "numeric", month: "long" }) : `${show(from, { day: "numeric", month: "short" })} to ${show(last, { day: "numeric", month: "short" })}` };
    });
  }
  const [y, m] = today.split("-").map(Number);
  return Array.from({ length: 12 }, (_, i) => {
    const from = iso(Date.UTC(y, m - 12 + i, 1));
    return { from, to: i === 11 ? today : iso(Date.UTC(y, m - 11 + i, 1)), label: show(from, { month: "short" }), full: `${show(from, { month: "long", year: "numeric" })}${i === 11 ? ", so far" : ""}` };
  });
}

/** Revenue is the price of every confirmed lesson whose day has passed. Lessons still to come are counted separately. */
export function summarise(all: BookingRecord[], range: RangeKey, today: string) {
  const columns = periods(range, today);
  const from = columns[0].from;
  const taught = all.filter((b) => b.status === "confirmed" && b.date < today);
  const within = (a: string, b: string) => taught.filter((x) => x.date >= a && x.date < b);
  const now = within(from, today);

  const back = (date: string) => (range === "year" ? `${Number(date.slice(0, 4)) - 1}${date.slice(4).replace("-02-29", "-02-28")}` : iso(at(date) - (at(today) - at(from))));
  const earlier = within(back(from), back(today));
  // Comparing with a period the records only partly cover would flatter the result.
  const comparable = taught.some((b) => b.date <= back(from)) || taught.some((b) => b.date < iso(at(back(from)) + 7 * DAY));
  const change = (a: number, b: number) => (comparable && b > 0 ? Math.round(((a - b) / b) * 100) : null);

  const coast = (rows: BookingRecord[], c: Coast) => sum(rows.filter((b) => getLocation(b.location)?.coast === c));
  const group = (names: { slug: string; name: string }[], of: (b: BookingRecord) => string): Bar[] =>
    names.map(({ slug, name }) => { const rows = now.filter((b) => of(b) === slug); return { name, value: sum(rows), lessons: rows.length }; }).filter((x) => x.lessons > 0).toSorted((a, b) => b.value - a.value);

  const asked = all.filter((b) => localDay(b.createdAt) >= from && localDay(b.createdAt) <= today);
  const ahead = all.filter((b) => b.status === "confirmed" && b.date >= today);
  return {
    revenue: sum(now), revenueChange: change(sum(now), sum(earlier)),
    lessons: now.length, lessonsChange: change(now.length, earlier.length),
    guests: guests(now), guestsChange: change(guests(now), guests(earlier)),
    average: now.length ? Math.round(sum(now) / now.length) : 0,
    ahead: { amount: sum(ahead), lessons: ahead.length },
    columns: columns.map((p): Column => { const rows = within(p.from, p.to); return { label: p.label, full: p.full, south: coast(rows, "south"), east: coast(rows, "east"), lessons: rows.length }; }),
    beaches: group(locations, (b) => b.location),
    kinds: group(lessons, (b) => b.lesson),
    outcomes: [
      { name: "Confirmed", value: asked.filter((b) => b.status === "confirmed").length },
      { name: "Still open", value: asked.filter((b) => b.status === "requested" || b.status === "suggested").length },
      { name: "Cancelled", value: asked.filter((b) => b.status === "cancelled").length },
      { name: "Declined", value: asked.filter((b) => b.status === "declined").length },
    ],
    asked: asked.length,
    /** Guests taught by weekday (Monday first) and time of day. */
    busy: TIME_SLOTS.map((t) => ({ label: t.label, days: Array.from({ length: 7 }, (_, d) => guests(now.filter((b) => b.time === t.value && (new Date(at(b.date)).getUTCDay() + 6) % 7 === d))) })).filter((r) => r.days.some(Boolean)),
  };
}
