"use client";
import { useState } from "react";
import type { Bar, Column } from "@/lib/admin/stats";
import { cn, money } from "@/lib/utils";

/** Checked for colour-blind readers and for contrast on the page background. Each colour always means the same coast. */
const SOUTH = "#00909a";
const EAST = "#d66a30";
const H = 230;

/** A round number just above the tallest column, and the steps up to it. */
function scale(max: number) {
  const rough = Math.max(max, 1) / 4;
  const unit = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 2.5, 5, 10].map((x) => x * unit).find((x) => x >= rough)!);
  const steps = Math.ceil(Math.max(max, 1) / step);
  return { top: step * steps, ticks: Array.from({ length: steps + 1 }, (_, i) => step * i) };
}
const lessonsText = (n: number) => `${n} ${n === 1 ? "lesson" : "lessons"}`;

export function RevenueChart({ columns }: { columns: Column[] }) {
  const [active, setActive] = useState<number | null>(null);
  const total = (c: Column) => c.south + c.east;
  const { top, ticks } = scale(Math.max(...columns.map(total)));
  const height = (v: number) => (v / top) * H;
  const every = Math.ceil(columns.length / 6);
  const on = active === null ? null : columns[active];
  const key = (color: string, name: string) => <span className="flex items-center gap-2"><span aria-hidden className="size-3 rounded-[3px]" style={{ background: color }} />{name}</span>;

  return (
    <div>
      <p className="mb-5 flex flex-wrap gap-x-6 gap-y-1">{key(SOUTH, "South coast")}{key(EAST, "East coast")}</p>
      <div className="relative ml-14" style={{ height: H }}>
        {ticks.map((t) => <div key={t} aria-hidden className={cn("absolute inset-x-0 border-t", t === 0 ? "border-ink/45" : "border-ink/12")} style={{ bottom: height(t) }}><span className="absolute top-0 right-full mr-3 -translate-y-1/2 text-[0.9375rem] tabular-nums">{money(t)}</span></div>)}
        <div role="group" tabIndex={0} aria-label="Revenue chart. Use the left and right arrow keys to read each column, or open the table below." className="absolute inset-0 flex"
          onPointerLeave={() => setActive(null)} onBlur={() => setActive(null)} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setActive((a) => a ?? columns.length - 1); }}
          onKeyDown={(e) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (e.key === "Escape") setActive(null); if (!by) return; e.preventDefault(); setActive((a) => Math.min(columns.length - 1, Math.max(0, (a ?? columns.length - 1) + by))); }}>
          {columns.map((c, i) => (
            <div key={c.full} onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)} className={cn("flex flex-1 flex-col items-center justify-end gap-0.5 px-px", active === i && "bg-ink/6")}>
              {c.east > 0 && <span className="w-full max-w-6 rounded-t-[4px]" style={{ height: Math.max(2, height(c.east) - (c.south ? 2 : 0)), background: EAST }} />}
              {c.south > 0 && <span className={cn("w-full max-w-6", !c.east && "rounded-t-[4px]")} style={{ height: Math.max(2, height(c.south)), background: SOUTH }} />}
            </div>
          ))}
        </div>
        {on && active !== null && (
          <div className="pointer-events-none absolute -top-3 z-10 w-52 bg-ocean px-4 py-3 text-base leading-snug text-foam" style={active < columns.length / 2 ? { left: `calc(${((active + 1) / columns.length) * 100}% + 8px)` } : { right: `calc(${((columns.length - active) / columns.length) * 100}% + 8px)` }}>
            <p>{on.full}</p>
            <p className="title mt-1 text-2xl">{money(total(on))}</p>
            {on.south > 0 && <p className="mt-1 flex items-center gap-2"><span aria-hidden className="h-0.5 w-4" style={{ background: SOUTH }} /><strong>{money(on.south)}</strong> south</p>}
            {on.east > 0 && <p className="mt-1 flex items-center gap-2"><span aria-hidden className="h-0.5 w-4" style={{ background: EAST }} /><strong>{money(on.east)}</strong> east</p>}
            <p className="mt-1">{lessonsText(on.lessons)}</p>
          </div>
        )}
        <p role="status" className="sr-only">{on && `${on.full}: ${money(total(on))}, ${lessonsText(on.lessons)}`}</p>
      </div>
      <div aria-hidden className="mt-2 ml-14 flex h-6 text-[0.9375rem]">
        {columns.map((c, i) => <span key={c.full} className="relative flex-1">{(columns.length <= 13 && columns.length > 12 ? i % 3 === 0 : columns.length === 12 || i % every === 0) && <span className={cn("absolute left-1/2 -translate-x-1/2 whitespace-nowrap", columns.length === 12 && i % 2 === 1 && "max-sm:hidden")}>{c.label}</span>}</span>)}
      </div>
      <details className="mt-3">
        <summary className="flex min-h-12 w-fit cursor-pointer items-center font-bold text-accent underline underline-offset-4">Show as a table</summary>
        <div className="overflow-x-auto"><table className="w-full max-w-[44rem] text-left tabular-nums">
          <thead><tr className="border-b-2 border-ink text-ink">{["When", "South coast", "East coast", "Total", "Lessons"].map((h, i) => <th key={h} scope="col" className={cn("py-2 pr-4", i && "text-right")}>{h}</th>)}</tr></thead>
          <tbody>{columns.map((c) => <tr key={c.full} className="border-b border-ink/15"><th scope="row" className="py-1.5 pr-4 font-normal">{c.full}</th>{[money(c.south), money(c.east), money(total(c)), c.lessons].map((v, i) => <td key={i} className="py-1.5 pr-4 text-right">{v}</td>)}</tr>)}</tbody>
        </table></div>
      </details>
    </div>
  );
}

/** Ranked bars. Every value is printed, and pointing at a row adds the detail. */
export function RankedBars({ bars, unit }: { bars: Bar[] | { name: string; value: number }[]; unit: "money" | "count" }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const sum = bars.reduce((n, b) => n + b.value, 0) || 1;
  return (
    <ul className="grid gap-1">
      {bars.map((b) => (
        <li key={b.name} className="group relative grid grid-cols-[minmax(7rem,38%)_minmax(0,1fr)] items-center gap-3 py-1.5 hover:bg-ink/5">
          <span className="leading-tight">{b.name}</span>
          <span className="flex items-center gap-2.5 pr-16">
            <span aria-hidden className="h-4 rounded-r-[4px]" style={{ width: b.value ? `max(2px, ${(b.value / max) * 100}%)` : 0, background: SOUTH }} />
            <strong className="-mr-16 shrink-0 text-ink tabular-nums">{unit === "money" ? money(b.value) : b.value}</strong>
          </span>
          <span className="pointer-events-none absolute right-0 bottom-full z-10 bg-ocean px-3 py-1.5 text-base text-foam opacity-0 group-hover:opacity-100">{Math.round((b.value / sum) * 100)}% of the total{"lessons" in b && `, ${lessonsText(b.lessons)}`}</span>
        </li>
      ))}
    </ul>
  );
}

/** Guests by weekday and time. Darker means busier, and the number is always there too. */
export function BusyGrid({ rows }: { rows: { label: string; days: number[] }[] }) {
  const max = Math.max(...rows.flatMap((r) => r.days), 1);
  const days = [["Mon", "Monday"], ["Tue", "Tuesday"], ["Wed", "Wednesday"], ["Thu", "Thursday"], ["Fri", "Friday"], ["Sat", "Saturday"], ["Sun", "Sunday"]];
  return (
    <table className="w-full table-fixed border-separate border-spacing-0.5 text-center tabular-nums">
      <thead><tr><td className="w-20 sm:w-24" />{days.map(([s, l]) => <th key={s} scope="col" className="pb-1 text-[0.9375rem] font-normal"><abbr title={l} className="no-underline">{s}</abbr></th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r.label}><th scope="row" className="pr-2 text-left text-[0.9375rem] font-normal">{r.label}</th>{r.days.map((n, i) => { const share = n / max; return <td key={i} className="h-12 rounded-[3px] font-bold" style={{ background: `color-mix(in oklab, ${SOUTH} ${Math.round(5 + share * 73)}%, #ffffff)`, color: "#0b1e25" }}>{n}</td>; })}</tr>)}</tbody>
    </table>
  );
}
