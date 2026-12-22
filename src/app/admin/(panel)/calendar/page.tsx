import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { DayMark, Empty, linkClass, PageTitle, people } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/session";
import { lessonName, placeName, slotText } from "@/lib/bookings/letters";
import { TIME_SLOTS } from "@/lib/bookings/schema";
import { listBookings } from "@/lib/bookings/service";
import { getSettings } from "@/lib/settings/server";
import { EVERYWHERE } from "@/lib/settings/shared";
import { cn, formatDate, MONTHS, todayInSriLanka } from "@/lib/utils";

export const metadata = { title: "Calendar" };

const pad = (n: number) => String(n).padStart(2, "0");
const shift = (y: number, m: number, by: number) => { const d = new Date(Date.UTC(y, m - 1 + by, 1)); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`; };

export default async function CalendarPage({ searchParams }: PageProps<"/admin/calendar">) {
  await requireAdmin();
  const wanted = (await searchParams).month;
  const today = todayInSriLanka();
  const month = typeof wanted === "string" && /^20\d{2}-(0[1-9]|1[0-2])$/.test(wanted) ? wanted : today.slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const [bookings, { closures }] = await Promise.all([listBookings(), getSettings()]);
  const order = TIME_SLOTS.map((t) => t.value as string);

  // An offer holds the new day. A request holds the day that was asked for.
  const entries = bookings.filter((b) => ["requested", "suggested", "confirmed"].includes(b.status))
    .map((b) => ({ ...b, ...(b.suggestion ? { date: b.suggestion.date, time: b.suggestion.time, location: b.suggestion.location } : {}) }))
    .toSorted((a, b) => order.indexOf(a.time) - order.indexOf(b.time));
  const days = Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, i) => {
    const date = `${month}-${pad(i + 1)}`;
    return { date, n: i + 1, entries: entries.filter((e) => e.date === date), closed: closures.filter((c) => c.from <= date && date <= c.to) };
  });
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const busy = days.filter((d) => d.entries.length || d.closed.length);
  const nav = "grid size-12 place-items-center rounded-full text-ink hover:bg-sand";
  const closedText = (c: (typeof closures)[number]) => `${c.location === EVERYWHERE ? "All beaches" : placeName(c.location)} closed`;
  const look = (status: string) => (status === "confirmed" ? "bg-ink text-paper" : "bg-card text-ink ring-2 ring-inset ring-ink/35");
  const said = (status: string) => (status === "confirmed" ? "Confirmed" : status === "requested" ? "To answer" : "Offered");

  return (
    <>
      <AutoRefresh />
      <PageTitle note={<>Solid is confirmed. Outlined still needs an answer. To block days out, go to <Link href="/admin/beaches#closed" className={linkClass}>Beaches</Link>.</>}>{MONTHS[m - 1]} {y}</PageTitle>
      <nav aria-label="Month" className="mb-5 flex items-center gap-2">
        <Link href={`/admin/calendar?month=${shift(y, m, -1)}`} aria-label="Previous month" className={nav}><ArrowLeft aria-hidden className="size-6" /></Link>
        <Link href={`/admin/calendar?month=${shift(y, m, 1)}`} aria-label="Next month" className={nav}><ArrowRight aria-hidden className="size-6" /></Link>
        {month !== today.slice(0, 7) && <Link href="/admin/calendar" className={cn(linkClass, "ml-2")}>This month</Link>}
      </nav>

      {/* Phones and tablets: only the days with something on */}
      <div className="xl:hidden">
        {busy.length === 0 ? <Empty>Nothing booked or closed this month.</Empty> : (
          <ol className="border-t-2 border-ink/15">
            {busy.map((d) => (
              <li key={d.date} className="flex gap-4 border-b-2 border-ink/15 py-4">
                <DayMark date={d.date} />
                <div className="grid min-w-0 flex-1 gap-2">
                  {d.date === today && <p className="font-bold text-accent">Today</p>}
                  {d.closed.map((c) => <p key={c.id} className="font-bold text-danger">{closedText(c)}{c.reason && `: ${c.reason}`}</p>)}
                  {d.entries.map((e) => <Link key={e.reference} href={`/admin/bookings/${e.reference}`} className={cn("block rounded-sm px-4 py-2.5", look(e.status))}><strong className="block text-lg leading-snug break-words">{e.name}, {people(e.participants)}</strong><span className="block text-base">{said(e.status)}. {lessonName(e.lesson)} in {placeName(e.location)}, {slotText(e.time)}</span></Link>)}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="hidden grid-cols-7 gap-px border-2 border-ink/15 bg-ink/15 xl:grid">
        {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => <p key={d} aria-hidden className="bg-paper px-2 py-1.5 text-base">{d}</p>)}
        {lead > 0 && <div aria-hidden className="bg-sand/50" style={{ gridColumn: `span ${lead}` }} />}
        {days.map((d) => (
          <section key={d.date} aria-label={formatDate(d.date)} className={cn("min-h-28 p-1.5", d.closed.some((c) => c.location === EVERYWHERE) ? "bg-sand" : "bg-paper")}>
            <p className={cn("mb-1 grid size-8 place-items-center rounded-full font-bold", d.date === today ? "bg-sunset text-ocean" : "text-ink")}>{d.n}</p>
            {d.closed.map((c) => <p key={c.id} title={c.reason || undefined} className="mb-1 text-base leading-tight font-bold text-danger">{closedText(c)}</p>)}
            <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
              {d.entries.map((e) => <Link key={e.reference} href={`/admin/bookings/${e.reference}`} className={cn("block rounded-sm px-2 py-1 text-base leading-tight", look(e.status))}><strong className="block truncate">{e.name}, {e.participants}</strong><span className="block truncate">{placeName(e.location)}</span><span className="sr-only">{said(e.status)}, {slotText(e.time)}</span></Link>)}
            </div>
          </section>
        ))}
        {(lead + days.length) % 7 > 0 && <div aria-hidden className="bg-sand/50" style={{ gridColumn: `span ${7 - ((lead + days.length) % 7)}` }} />}
      </div>
    </>
  );
}
