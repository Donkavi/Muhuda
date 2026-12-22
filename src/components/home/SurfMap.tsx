"use client";
import "leaflet/dist/leaflet.css";
import { AnimatePresence, motion } from "framer-motion";
import type { Map as LeafletMap, Marker } from "leaflet";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LevelWaves } from "@/components/brand/LevelWaves";
import { Photo, placeLabel } from "@/components/ui/Photo";
import { coasts, locations } from "@/data/locations";
import { useCurrentMonth } from "@/lib/hooks";
import { cn, MONTHS } from "@/lib/utils";
import type { Coast, SurfLocation } from "@/types";

type View = "island" | Coast;
const BOUNDS: Record<View, [[number, number], [number, number]]> = {
  island: [[5.5, 79.4], [9.95, 82.1]],
  south: [[5.86, 80.04], [6.2, 80.78]],
  east: [[6.755, 81.7], [6.945, 81.96]],
};
const COAST_PIN: Record<Coast, [number, number]> = { south: [5.98, 80.42], east: [6.86, 81.84] };
/** Label placement that keeps neighbouring names apart. */
const LABEL: Record<string, string> = { ahangama: "l", midigama: "l down", weligama: "up", mirissa: "down", "whiskey-point": "up", pottuvil: "", "peanut-farm": "", hikkaduwa: "", unawatuna: "" };

export function SurfMap({ focus, className }: { focus?: string; className?: string }) {
  const focused = locations.find((l) => l.slug === focus);
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const pins = useRef(new Map<string, Marker>());
  const coastPins = useRef(new Map<Coast, Marker>());
  const now = useCurrentMonth();
  const [picked, setPicked] = useState<number | null>(null);
  const [view, setView] = useState<View>(focused?.coast ?? "island");
  const [selected, setSelected] = useState<SurfLocation | null>(focused ?? null);
  const [ready, setReady] = useState(false);
  const month = picked ?? now;

  useEffect(() => {
    let cancelled = false;
    const pinStore = pins.current;
    const coastStore = coastPins.current;
    (async () => {
      const [{ default: L }, island] = await Promise.all([import("leaflet"), import("@/data/island.json")]);
      if (cancelled || !el.current) return;
      const m = L.map(el.current, { zoomControl: true, scrollWheelZoom: false, attributionControl: true, minZoom: 6, maxZoom: 14, zoomSnap: 0.25, maxBounds: [[4.6, 77.8], [11, 83.8]] });
      m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution('Coastline © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>');
      const geo = island.default as GeoJSON.Feature;
      // Shallow water bands, then the land itself.
      for (const [weight, opacity] of [[64, 0.1], [38, 0.14], [18, 0.2]]) L.geoJSON(geo, { interactive: false, style: { color: "#7fc4c6", weight, opacity, fill: false } }).addTo(m);
      L.geoJSON(geo, { interactive: false, style: { color: "#faf9f5", weight: 2, fillColor: "#f2e8d5", fillOpacity: 1 } }).addTo(m);

      for (const loc of locations) {
        const icon = L.divIcon({ className: "", iconSize: [44, 44], html: `<span class="pin ${LABEL[loc.slug] ?? ""}"><i></i><b>${loc.name}</b></span>` });
        const marker = L.marker([loc.coords.lat, loc.coords.lng], { icon, alt: loc.name, riseOnHover: true });
        marker.on("click", () => setSelected(loc));
        pinStore.set(loc.slug, marker);
      }
      for (const c of ["south", "east"] as Coast[]) {
        const count = locations.filter((l) => l.coast === c).length;
        const icon = L.divIcon({ className: "", iconSize: [132, 60], iconAnchor: c === "south" ? [66, 72] : [140, 30], html: `<span class="coast-pin">${coasts[c].name}<small>${count} spots</small></span>` });
        const marker = L.marker(COAST_PIN[c], { icon, alt: `${coasts[c].name}, ${count} surf spots` });
        marker.on("click", () => { setView(c); setSelected(null); });
        coastStore.set(c, marker);
      }
      const sync = () => {
        const close = m.getZoom() >= 8.8;
        pinStore.forEach((p) => (close ? p.addTo(m) : p.remove()));
        coastStore.forEach((p) => (close ? p.remove() : p.addTo(m)));
      };
      m.on("zoomend", sync);
      m.fitBounds(BOUNDS[focused?.coast ?? "island"], { animate: false });
      sync();
      map.current = m;
      setReady(true);
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      pinStore.clear();
      coastStore.clear();
    };
  }, [focused]);

  // Move the camera when the view changes.
  useEffect(() => {
    if (!ready || !map.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) map.current.fitBounds(BOUNDS[view], { animate: false });
    else map.current.flyToBounds(BOUNDS[view], { duration: 1.4 });
  }, [view, ready]);

  // Paint season and selection onto the pins. Leaflet recreates elements when pins are re-added, so repaint on zoom too.
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    const paint = () => {
      pins.current.forEach((marker, slug) => {
        const loc = locations.find((l) => l.slug === slug)!;
        const pin = marker.getElement()?.querySelector(".pin");
        pin?.classList.toggle("on", month !== null && loc.seasonMonths.includes(month));
        pin?.classList.toggle("sel", selected?.slug === slug);
      });
      coastPins.current.forEach((marker, c) => marker.getElement()?.querySelector(".coast-pin")?.classList.toggle("on", month !== null && coasts[c].months.includes(month)));
    };
    paint();
    m.on("zoomend", paint);
    return () => { m.off("zoomend", paint); };
  }, [month, selected, ready, view]);

  const inSeason = month === null ? [] : (Object.keys(coasts) as Coast[]).filter((c) => coasts[c].months.includes(month));
  const headline = month === null ? "Choose a month" : inSeason.length ? `In ${MONTHS[month - 1]}, head for the ${coasts[inSeason[0]].name.toLowerCase()}` : `${MONTHS[month - 1]} is between seasons. Conditions vary on both coasts`;

  const choose = (loc: SurfLocation) => { setSelected(loc); setView(loc.coast); };

  return (
    <div className={className}>
      <div className="mb-6">
        <p aria-live="polite" className="title text-[clamp(1.35rem,2.4vw,2rem)]">{headline}</p>
        <div role="group" aria-label="Month of your trip" className="no-bar -mx-5 mt-4 flex gap-1 overflow-x-auto px-5 pt-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-12 sm:px-0">
          {MONTHS.map((name, i) => {
            const n = i + 1;
            const active = month === n;
            const c = (Object.keys(coasts) as Coast[]).find((k) => coasts[k].months.includes(n));
            return (
              <button key={name} type="button" aria-pressed={active} onClick={() => setPicked(n)} aria-label={`${name}, ${c ? coasts[c].name : "between seasons"}`} className={cn("shrink-0 rounded-sm px-3 pt-2 pb-2.5 text-center text-base font-bold transition-colors sm:px-0", active ? "bg-sunset text-ocean" : "bg-foam/10 hover:bg-foam/25")}>
                {name.slice(0, 3)}
                <span className={cn("block text-[0.8125rem] leading-tight font-medium", active ? "text-ocean" : "text-foam/85")}>{c === "south" ? "South" : c === "east" ? "East" : "Mixed"}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_24rem]">
        <div className="relative">
          <div ref={el} role="region" aria-label="Map of surf spots in Sri Lanka" className="surf-map isolate h-[min(74svh,30rem)] w-full sm:h-[min(78svh,42rem)]" />
          <div role="group" aria-label="Map view" className="absolute top-3 right-3 z-10 flex overflow-hidden rounded-sm bg-foam text-base font-bold text-ocean">
            {(["island", "south", "east"] as View[]).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => { setView(v); if (v === "island") setSelected(null); }} className={cn("min-h-11 px-3.5 transition-colors", view === v ? "bg-ocean text-foam" : "hover:bg-sand")}>
                {v === "island" ? "Island" : v === "south" ? "South" : "East"}
              </button>
            ))}
          </div>
        </div>

        <div className="relative min-h-[27rem] overflow-hidden bg-foam text-char">
          <AnimatePresence mode="wait" initial={false}>
            {selected ? (
              <motion.div key={selected.slug} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 0.8, 0.24, 1] }}>
                <div className="relative aspect-[16/10] bg-blue"><Photo image={selected.hero} sizes="(max-width: 1024px) 92vw, 24rem" /></div>
                <div className="p-6">
                  <h3 className="title text-3xl text-ocean">{selected.name}</h3>
                  {selected.heroNote && <p className="mt-1 text-[0.9375rem]">Photo: {placeLabel(selected.hero)}</p>}
                  <p className="mt-2.5 leading-normal">{selected.summary}</p>
                  <p className="mt-3 flex items-center gap-3 text-teal"><LevelWaves levels={selected.levels} /><span className="text-char">{selected.levelLabel}</span></p>
                  <div className="mt-4 flex items-center justify-between gap-4 font-bold text-teal">
                    {focus === selected.slug ? <Link href={`/booking?location=${selected.slug}`} className="wave-link">Book here</Link> : <Link href={`/locations/${selected.slug}`} className="wave-link">Explore {selected.name}</Link>}
                    <button type="button" onClick={() => setSelected(null)} className="py-1 text-char">All spots</button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="grid grid-cols-2 gap-x-6 gap-y-6 p-6 lg:grid-cols-1">
                {(Object.keys(coasts) as Coast[]).map((c) => (
                  <div key={c}>
                    <h3 className="text-lg font-bold text-ocean">{coasts[c].name}</h3>
                    <ul className="mt-1">
                      {locations.filter((l) => l.coast === c).map((loc) => {
                        const on = month !== null && loc.seasonMonths.includes(month);
                        return (
                          <li key={loc.slug}>
                            <button type="button" onClick={() => choose(loc)} className="group flex min-h-10 w-full items-center gap-3 text-left">
                              <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full transition-colors", on ? "bg-sunset" : "bg-ocean/25")} />
                              <span className="wave-link">{loc.name}</span>
                              {on && <span className="sr-only">, in season</span>}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
                <p className="col-span-full flex items-center gap-3 text-base"><span aria-hidden className="size-2.5 shrink-0 rounded-full bg-sunset" />Usually in season for the month you picked</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
