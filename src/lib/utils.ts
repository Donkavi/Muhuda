import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { site } from "@/data/site";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const money = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: site.currency, maximumFractionDigits: 0 }).format(amount);

/** Parses YYYY-MM-DD as a calendar date, free of time zone shifts. */
export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
};

/** Lessons happen in Sri Lanka, so "today" is the date there (YYYY-MM-DD), not in the visitor's time zone. */
export const todayInSriLanka = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date());

/**
 * CSS variable holding the widest line of a display heading, in em. Letter width in Archivo grows
 * in step with its width axis, at most 0.0084em per percent. Headings divide their column by it to fit.
 */
export const fitLines = (lines: { text: string; width?: number }[]) =>
  ({ "--em": Math.max(...lines.map((l) => l.text.length * 0.0084 * (l.width ?? 100))).toFixed(2) }) as React.CSSProperties;
