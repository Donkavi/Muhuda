import { NextResponse, type NextRequest } from "next/server";
import { getLocation, locations } from "@/data/locations";
import { getSettings } from "@/lib/settings/server";
import { getForecast } from "@/lib/surf/forecast";
import { conditionsAt } from "@/lib/surf/verdict";

const headers = { "Cache-Control": "public, max-age=60, s-maxage=300" };

/** /api/surf?spot=weligama gives one beach in full. Without a spot it gives a line for every beach. */
export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("spot");
  const place = slug ? getLocation(slug) : undefined;
  if (slug && !place) return NextResponse.json({ error: "Unknown surf location." }, { status: 404 });
  const [forecast, { reports }] = await Promise.all([getForecast(), getSettings()]);
  if (!forecast) return NextResponse.json({ error: "The surf forecast is not available right now." }, { status: 503, headers: { "Cache-Control": "no-store" } });

  const at = Date.now();
  const read = (l: (typeof locations)[number]) => conditionsAt(l, forecast[l.slug] ?? [], at, reports.filter((r) => r.location === l.slug).at(-1));
  if (place) {
    const conditions = read(place);
    return conditions ? NextResponse.json(conditions, { headers }) : NextResponse.json({ error: "The surf forecast is not available right now." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json(Object.fromEntries(locations.flatMap((l) => { const c = read(l); return c ? [[l.slug, { wave: c.now.wave, call: c.verdict.call, headline: c.verdict.headline }]] : []; })), { headers });
}
