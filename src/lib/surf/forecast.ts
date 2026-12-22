import "server-only";
import { locations } from "@/data/locations";
import { site } from "@/data/site";
import type { BeachReport, SurfLocation } from "@/types";
import { conditionsAt, type SeaHour } from "./verdict";

/**
 * Marine forecast from Open-Meteo. Its free service is for non-commercial use and testing only, so on a live web
 * address the forecast stays off until a paid key is set in OPEN_METEO_API_KEY.
 */
const key = process.env.OPEN_METEO_API_KEY;
const isLocal = ["localhost", "127.0.0.1"].includes(new URL(site.url).hostname);
export const forecastMode = (): "paid" | "trial" | "off" => (key ? "paid" : isLocal ? "trial" : "off");

const FRESH = 30 * 60_000;
const RETRY = 60_000;
export type Forecast = Record<string, SeaHour[]>;
let saved: { at: number; data: Forecast } | null = null;
let failedAt = 0;
let pending: Promise<Forecast> | null = null;

interface Series { hourly?: Record<string, (number | string | null)[]> }

async function ask(host: string, path: string, hourly: string): Promise<Series[]> {
  const url = new URL(`https://${key ? "customer-" : ""}${host}.open-meteo.com/v1/${path}`);
  url.search = new URLSearchParams({
    latitude: locations.map((l) => l.coords.lat).join(","),
    longitude: locations.map((l) => l.coords.lng).join(","),
    hourly, timezone: "Asia/Colombo", forecast_days: "8",
    ...(key ? { apikey: key } : {}),
  }).toString();
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  // The address holds the key, so it never goes into an error message or a log.
  if (!res.ok) throw new Error(`Forecast service answered ${res.status} for ${path}`);
  const body = await res.json();
  if (!Array.isArray(body) || body.length !== locations.length) throw new Error(`Unexpected forecast format for ${path}`);
  return body;
}

async function load(): Promise<Forecast> {
  const [sea, air] = await Promise.all([
    ask("marine-api", "marine", "wave_height,wave_period,sea_level_height_msl,sea_surface_temperature"),
    ask("api", "forecast", "wind_speed_10m,wind_direction_10m"),
  ]);
  const out: Forecast = {};
  locations.forEach((l, i) => {
    const s = sea[i].hourly ?? {};
    const a = air[i].hourly ?? {};
    const windAt = new Map((a.time ?? []).map((t, n) => [t, n]));
    const num = (row: (number | string | null)[] | undefined, n: number | undefined) => (n !== undefined && typeof row?.[n] === "number" ? (row[n] as number) : null);
    out[l.slug] = (s.time ?? []).flatMap((at, n) => {
      const w = windAt.get(at);
      const wave = num(s.wave_height, n), period = num(s.wave_period, n), wind = num(a.wind_speed_10m, w), windFrom = num(a.wind_direction_10m, w);
      return wave === null || period === null || wind === null || windFrom === null ? [] : [{ at: String(at), wave, period, wind, windFrom, level: num(s.sea_level_height_msl, n), temp: num(s.sea_surface_temperature, n) }];
    });
  });
  return out;
}

/** Shared by every visitor and refreshed at most every half hour. If the service is down, the last forecast stays in use. */
export async function getForecast(): Promise<Forecast | null> {
  if (forecastMode() === "off") return null;
  const now = Date.now();
  if (saved && now - saved.at < FRESH) return saved.data;
  if (now - failedAt < RETRY) return saved?.data ?? null;
  pending ??= load().finally(() => { pending = null; });
  try {
    const data = await pending;
    saved = { at: Date.now(), data };
    return data;
  } catch (error) {
    failedAt = Date.now();
    console.error("Surf forecast unavailable:", error instanceof Error ? error.message : "unknown error");
    return saved?.data ?? null;
  }
}

/** Right now at one beach, with the team's own call on top if there is one for today. */
export const conditionsNow = (place: SurfLocation, forecast: Forecast | null, report?: BeachReport) => {
  const hours = forecast?.[place.slug];
  return hours ? conditionsAt(place, hours, Date.now(), report) : null;
};
