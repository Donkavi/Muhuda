"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { cn, formatDate, MONTHS, todayInSriLanka } from "@/lib/utils";

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** Month calendar. Opens on the chosen date, or the first bookable month. Books up to a year ahead. */
export function DatePicker({ value, onChange, seasonMonths, month: wanted = 0, closedReason, from }: { value: string; onChange: (date: string) => void; seasonMonths: number[]; /** Month to open on, 1 to 12. */ month?: number; /** Gives a reason (or an empty string) when there are no lessons that day. */ closedReason?: (date: string) => string | undefined; /** First day that can be chosen. Tomorrow if left out. */ from?: string }) {
  const [today] = useState(() => { const day = todayInSriLanka(); const [y, m] = day.split("-").map(Number); return { y, m: m - 1, iso: day }; });
  const [cursor, setCursor] = useState(() => {
    if (value) { const [y, m] = value.split("-").map(Number); return y * 12 + m - 1; }
    if (Number.isInteger(wanted) && wanted >= 1 && wanted <= 12) return today.y * 12 + wanted - 1 + (wanted - 1 < today.m ? 12 : 0);
    // On the last day of a month the first bookable day is in the next one
    const last = new Date(today.y, today.m + 1, 0).getDate() === Number(today.iso.slice(8));
    return today.y * 12 + today.m + (last ? 1 : 0);
  });
  const year = Math.floor(cursor / 12);
  const month = cursor % 12;
  const first = today.y * 12 + today.m;
  const days = new Date(year, month + 1, 0).getDate();
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const closures = Array.from({ length: days }, (_, i) => closedReason?.(iso(year, month, i + 1)));
  const reasons = [...new Set(closures.filter((r) => r !== undefined))];
  const inSeason = seasonMonths.includes(month + 1);
  const nav = "grid size-12 place-items-center rounded-full text-ink transition-colors hover:bg-sand disabled:opacity-25";

  return (
    <div className="max-w-[30rem]">
      <div className="flex items-center justify-between">
        <button type="button" className={nav} disabled={cursor <= first} onClick={() => setCursor((c) => c - 1)} aria-label="Previous month"><ArrowLeft className="size-6" aria-hidden /></button>
        <div aria-live="polite" className="text-center"><p className="text-xl font-bold text-ink">{MONTHS[month]} {year}</p><p className={cn("text-base", inSeason && "font-bold text-accent")}>{inSeason ? "Usually in season" : "Outside the usual season"}</p></div>
        <button type="button" className={nav} disabled={cursor >= first + 12} onClick={() => setCursor((c) => c + 1)} aria-label="Next month"><ArrowRight className="size-6" aria-hidden /></button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d} aria-hidden className="py-1 text-base">{d}</span>)}
        {Array.from({ length: days }, (_, i) => {
          const date = iso(year, month, i + 1);
          const past = from ? date < from : date <= today.iso;
          const closed = closures[i] !== undefined;
          const on = date === value;
          return (
            <button key={date} type="button" disabled={past || closed} aria-pressed={on} aria-label={`${formatDate(date)}${closed && !past ? ", no lessons" : ""}`} onClick={() => onChange(date)} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
              className={cn("aspect-square rounded-full text-lg font-semibold transition-colors", on ? "bg-ink text-paper" : past ? "font-normal text-char/40" : closed ? "font-normal text-char/50 line-through" : "text-ink hover:bg-sunset/40")}>
              {i + 1}
            </button>
          );
        })}
      </div>
      {reasons.length > 0 && <p className="mt-4 text-base">No lessons on the crossed-out days{reasons.some(Boolean) && `: ${reasons.filter(Boolean).join(", ")}`}.</p>}
    </div>
  );
}
