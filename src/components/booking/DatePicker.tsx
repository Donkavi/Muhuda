"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { cn, formatDate, MONTHS, todayInSriLanka } from "@/lib/utils";

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** Month calendar. Opens on the chosen date, or the first bookable month. Books up to a year ahead. */
export function DatePicker({ value, onChange, seasonMonths }: { value: string; onChange: (date: string) => void; seasonMonths: number[] }) {
  const [today] = useState(() => { const day = todayInSriLanka(); const [y, m] = day.split("-").map(Number); return { y, m: m - 1, iso: day }; });
  const [cursor, setCursor] = useState(() => {
    if (value) { const [y, m] = value.split("-").map(Number); return y * 12 + m - 1; }
    // On the last day of a month the first bookable day is in the next one
    const last = new Date(today.y, today.m + 1, 0).getDate() === Number(today.iso.slice(8));
    return today.y * 12 + today.m + (last ? 1 : 0);
  });
  const year = Math.floor(cursor / 12);
  const month = cursor % 12;
  const first = today.y * 12 + today.m;
  const days = new Date(year, month + 1, 0).getDate();
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const inSeason = seasonMonths.includes(month + 1);
  const nav = "grid size-12 place-items-center rounded-full text-ocean transition-colors hover:bg-sand disabled:opacity-25";

  return (
    <div className="max-w-[30rem]">
      <div className="flex items-center justify-between">
        <button type="button" className={nav} disabled={cursor <= first} onClick={() => setCursor((c) => c - 1)} aria-label="Previous month"><ArrowLeft className="size-6" aria-hidden /></button>
        <div aria-live="polite" className="text-center"><p className="text-xl font-bold text-ocean">{MONTHS[month]} {year}</p><p className={cn("text-base", inSeason && "font-bold text-teal")}>{inSeason ? "Usually in season" : "Outside the usual season"}</p></div>
        <button type="button" className={nav} disabled={cursor >= first + 12} onClick={() => setCursor((c) => c + 1)} aria-label="Next month"><ArrowRight className="size-6" aria-hidden /></button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d} aria-hidden className="py-1 text-base">{d}</span>)}
        {Array.from({ length: days }, (_, i) => {
          const date = iso(year, month, i + 1);
          const past = date <= today.iso;
          const on = date === value;
          return (
            <button key={date} type="button" disabled={past} aria-pressed={on} aria-label={formatDate(date)} onClick={() => onChange(date)} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
              className={cn("aspect-square rounded-full text-lg font-semibold transition-colors", on ? "bg-ocean text-foam" : past ? "font-normal text-char/40" : "text-ocean hover:bg-sunset/40")}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
