import type { ReactNode } from "react";
import type { BookingRecord } from "@/types";
import { cn } from "@/lib/utils";

const looks = {
  main: "bg-ink text-paper hover:bg-accent",
  quiet: "text-ink ring-2 ring-inset ring-ink/25 hover:ring-ink",
  danger: "text-danger ring-2 ring-inset ring-danger/40 hover:ring-danger",
};
export type ButtonLook = keyof typeof looks;
/** Lives here, and not beside the form components, so server pages can use it too. */
export const buttonLook = (look: ButtonLook = "main", className?: string) => cn("inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-2 text-center leading-tight font-bold transition-[color,background-color,box-shadow]", looks[look], className);

export const labelClass = "block font-bold text-ink";
export const linkClass = "font-bold text-accent underline underline-offset-4";

export function PageTitle({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return <div className="mb-7"><h1 className="title text-[clamp(1.9rem,4vw,3rem)] text-ink">{children}</h1>{note && <p className="mt-2 max-w-[60ch]">{note}</p>}</div>;
}
export function Panel({ title, note, children, id, className }: { title: string; note?: ReactNode; children: ReactNode; id?: string; className?: string }) {
  return <section id={id} aria-label={title} className={cn("scroll-mt-6 border-t-2 border-ink pt-5 pb-12", className)}><h2 className="title text-2xl text-ink">{title}</h2>{note && <p className="mt-1.5 max-w-[60ch]">{note}</p>}<div className="mt-5">{children}</div></section>;
}
export const Empty = ({ children }: { children: ReactNode }) => <p className="border-y-2 border-ink/15 py-10 text-lg">{children}</p>;

/** The day of the lesson, set large, so a list of bookings reads like a tide table. */
export function DayMark({ date, className }: { date: string; className?: string }) {
  const d = new Date(`${date}T00:00:00Z`);
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(d);
  return <span className={cn("block w-14 shrink-0 text-center leading-tight", className)}><span className="block text-base">{part({ weekday: "short" })}</span><span className="title block text-[2.1rem] leading-none text-ink">{part({ day: "numeric" })}</span><span className="block text-base">{part({ month: "short" })}</span></span>;
}

export const shortDate = (date: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

/** Moments are shown in Sri Lankan time, wherever the server runs. */
export const moment = (utc: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Colombo" }).format(new Date(utc));

export function ago(utc: string) {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(utc)) / 60_000));
  if (minutes < 1) return "just now";
  const f = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  return minutes < 60 ? f.format(-minutes, "minute") : minutes < 60 * 36 ? f.format(-Math.round(minutes / 60), "hour") : f.format(-Math.round(minutes / 1440), "day");
}

export const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/** True when the guest should have been told about the latest change and has not been. */
export const untold = (b: BookingRecord) => ["failed", "off"].includes(b.events.at(-1)?.delivery ?? "");
