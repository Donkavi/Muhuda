import { clock } from "@/lib/sky";
import type { BeachReport, Level, SurfLocation } from "@/types";

/** One hour of forecast. `at` is Sri Lankan time, like 2026-12-22T07:00. */
export interface SeaHour { at: string; wave: number; period: number; wind: number; windFrom: number; level: number | null; temp: number | null }
export type Call = "good" | "fair" | "poor";

/**
 * STARTING POINTS, to be tuned by the head instructor.
 * Swell out at sea, in metres: too small below `min`, comfortable up to `ideal`, too big above `max`.
 * A sheltered bay takes the edge off, so it copes with more.
 */
const LIMITS: Record<Level, Record<"open" | "sheltered", { min: number; ideal: number; max: number }>> = {
  beginner: { open: { min: 0.3, ideal: 1.2, max: 1.6 }, sheltered: { min: 0.4, ideal: 1.7, max: 2.2 } },
  intermediate: { open: { min: 0.6, ideal: 1.9, max: 2.5 }, sheltered: { min: 0.9, ideal: 2.3, max: 2.9 } },
  advanced: { open: { min: 1, ideal: 2.9, max: 4 }, sheltered: { min: 1.4, ideal: 3.2, max: 4.4 } },
};
/** km/h */
const WIND = { choppy: 22, strong: 29, unsafe: 38 };

const RANK: Record<Call, number> = { good: 0, fair: 1, poor: 2 };
const worse = (a: Call, b: Call) => (RANK[a] > RANK[b] ? a : b);

/** Wind blowing from the sea roughens the waves; wind from the land smooths them. */
export function windSide(faces: number, windFrom: number): "onshore" | "offshore" | "cross-shore" {
  const angle = Math.abs(((windFrom - faces + 540) % 360) - 180);
  return angle < 60 ? "onshore" : angle > 120 ? "offshore" : "cross-shore";
}

export const windWord = (kmh: number) => (kmh < 8 ? "Calm" : kmh < 16 ? "Light" : kmh < WIND.choppy ? "Moderate" : kmh < WIND.strong ? "Fresh" : "Strong");

export function callFor(level: Level, place: Pick<SurfLocation, "faces" | "sheltered">, sea: Pick<SeaHour, "wave" | "period" | "wind" | "windFrom">): { call: Call; why: string } {
  const limit = LIMITS[level][place.sheltered ? "sheltered" : "open"];
  // Long-period swell arrives with more push than its height suggests.
  const size = sea.wave * (sea.period >= 13 ? 1.15 : sea.period >= 10 ? 1.05 : 1);
  let call: Call = "good";
  let why = "The size suits this level";
  if (size > limit.max) { call = "poor"; why = "The swell is too big"; }
  else if (size < limit.min) { call = "poor"; why = "The waves are too small"; }
  else if (size > limit.ideal) { call = "fair"; why = "The swell is on the big side"; }

  const side = windSide(place.faces, sea.windFrom);
  if (sea.wind >= WIND.unsafe) return { call: "poor", why: "The wind is too strong" };
  if (sea.wind >= WIND.strong && call !== "poor") return { call: side === "offshore" ? worse(call, "fair") : "poor", why: "The wind is strong" };
  if (sea.wind >= WIND.choppy && side !== "offshore" && call === "good") return { call: "fair", why: "The wind makes it choppy" };
  return { call, why };
}

const PEOPLE: Record<Level, string> = { beginner: "beginners", intermediate: "intermediates", advanced: "advanced surfers" };
const list = (levels: Level[]) => (levels.length === 3 ? "every level" : levels.map((l) => PEOPLE[l]).join(" and "));

function sentence(place: SurfLocation, sea: Parameters<typeof callFor>[2], when: string): { call: Call; headline: string; why: string } {
  const calls = place.levels.map((level) => ({ level, ...callFor(level, place, sea) }));
  const good = calls.filter((c) => c.call === "good");
  if (good.length) return { call: "good", headline: `Good for ${list(good.map((c) => c.level))} ${when}`, why: good.length < calls.length ? `${calls.find((c) => c.call !== "good")!.why} for ${list(calls.filter((c) => c.call !== "good").map((c) => c.level))}.` : "" };
  const fair = calls.filter((c) => c.call === "fair");
  if (fair.length) return { call: "fair", headline: `Possible for ${list(fair.map((c) => c.level))} ${when}, with care`, why: `${fair[0].why}.` };
  const small = calls.every((c) => c.why.includes("small"));
  return { call: "poor", headline: small ? `Too small to surf ${when}` : `Not a day for lessons here ${when}`, why: `${calls[0].why}.` };
}

const PARTS = [
  { key: "morning", from: 6, to: 10, label: "Morning", today: "this morning", tomorrow: "tomorrow morning" },
  { key: "midday", from: 10, to: 14, label: "Midday", today: "around midday", tomorrow: "tomorrow midday" },
  { key: "afternoon", from: 14, to: 18, label: "Afternoon", today: "this afternoon", tomorrow: "tomorrow afternoon" },
] as const;

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
/** Averages the wind as arrows, so 350° and 10° make north and not south. */
function meanSea(hours: SeaHour[]) {
  const x = mean(hours.map((h) => Math.cos((h.windFrom * Math.PI) / 180) * h.wind));
  const y = mean(hours.map((h) => Math.sin((h.windFrom * Math.PI) / 180) * h.wind));
  return { wave: mean(hours.map((h) => h.wave)), period: mean(hours.map((h) => h.period)), wind: mean(hours.map((h) => h.wind)), windFrom: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360 };
}

export const colomboIso = (ms: number) => new Date(ms + 330 * 60_000).toISOString().slice(0, 16);

export function partOfDay(place: SurfLocation, hours: SeaHour[], date: string, key: string) {
  const part = PARTS.find((p) => p.key === key) ?? PARTS[0];
  const slice = hours.filter((h) => h.at.startsWith(date) && Number(h.at.slice(11, 13)) >= part.from && Number(h.at.slice(11, 13)) < part.to);
  return slice.length < 2 ? null : meanSea(slice);
}

/** High and low water: turning points of the hourly sea level, placed between the hours with a parabola. */
export function tideTurns(hours: SeaHour[]) {
  const turns: { at: string; kind: "high" | "low"; level: number }[] = [];
  for (let i = 1; i < hours.length - 1; i++) {
    const [a, b, c] = [hours[i - 1].level, hours[i].level, hours[i + 1].level];
    if (a === null || b === null || c === null) continue;
    const high = b > a && b >= c;
    const low = b < a && b <= c;
    if (!high && !low) continue;
    const curve = a - 2 * b + c;
    const shift = curve === 0 ? 0 : (a - c) / (2 * curve);
    turns.push({ kind: high ? "high" : "low", level: b - ((a - c) * shift) / 4, at: new Date(Date.parse(`${hours[i].at}:00Z`) + shift * 3_600_000).toISOString().slice(0, 16) });
  }
  return turns;
}

export interface Conditions {
  now: { wave: number; period: number; wind: number; windText: string; temp: number | null };
  tide: { rising: boolean; next: { kind: "high" | "low"; time: string }[] } | null;
  verdict: { call: Call; headline: string; why: string; from: "forecast" | "team"; at?: string };
  parts: { label: string; day: string; call: Call; wave: number; wind: string }[];
}

/** Everything a beach page shows, or null when the forecast does not cover this moment. */
export function conditionsAt(place: SurfLocation, hours: SeaHour[], ms: number, report?: BeachReport): Conditions | null {
  const iso = colomboIso(ms);
  const today = iso.slice(0, 10);
  const tomorrow = colomboIso(ms + 86_400_000).slice(0, 10);
  const index = hours.findIndex((h) => h.at.slice(0, 13) === iso.slice(0, 13));
  if (index < 0) return null;
  const h = hours[index];
  const hour = Number(iso.slice(11, 13));

  const later = colomboIso(ms + 2 * 86_400_000).slice(0, 10);
  const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" }).format(new Date(`${later}T00:00:00Z`));

  const upcoming = [...PARTS.filter((p) => hour < p.to - 1).map((p) => ({ p, date: today })), ...PARTS.map((p) => ({ p, date: tomorrow })), ...PARTS.map((p) => ({ p, date: later }))]
    .map(({ p, date }) => ({ p, date, sea: partOfDay(place, hours, date, p.key) }))
    .filter((x): x is typeof x & { sea: NonNullable<typeof x.sea> } => x.sea !== null)
    .slice(0, 4);
  if (!upcoming.length) return null;
  const describe = (x: (typeof upcoming)[number]) => sentence(place, x.sea, x.date === today ? x.p.today : x.date === tomorrow ? x.p.tomorrow : `on ${weekday} ${x.p.label.toLowerCase()}`);

  const turns = tideTurns(hours).filter((t) => t.at > iso).slice(0, 2);
  const side = windSide(place.faces, h.windFrom);
  const own = report?.date === today ? report : undefined;

  return {
    now: { wave: h.wave, period: Math.round(h.period), wind: Math.round(h.wind), windText: h.wind < 8 ? "Calm" : `${windWord(h.wind)}, ${side}`, temp: h.temp === null ? null : Math.round(h.temp) },
    tide: turns.length ? { rising: turns[0].kind === "high", next: turns.map((t) => ({ kind: t.kind, time: clock(Math.round((Number(t.at.slice(11, 13)) * 60 + Number(t.at.slice(14, 16))) / 10) * 10 % 1440) })) } : null,
    verdict: own ? { call: own.call, headline: own.text, why: "", from: "team", at: clock(minutesOf(own.at)) } : { ...describe(upcoming[0]), from: "forecast" },
    parts: upcoming.map((x) => ({ label: x.p.label, day: x.date === today ? "Today" : x.date === tomorrow ? "Tomorrow" : weekday, call: describe(x).call, wave: x.sea.wave, wind: x.sea.wind < 8 ? "Calm" : `${windWord(x.sea.wind)}, ${windSide(place.faces, x.sea.windFrom)}` })),
  };
}
const minutesOf = (utc: string) => { const t = colomboIso(Date.parse(utc)); return Number(t.slice(11, 13)) * 60 + Number(t.slice(14, 16)); };
