import Link from "next/link";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { BusyGrid, RankedBars, RevenueChart } from "@/components/admin/charts";
import { buttonLook, DayMark, Empty, linkClass, Panel, people } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/session";
import { RANGES, summarise } from "@/lib/admin/stats";
import { lessonName, placeName, slotText } from "@/lib/bookings/letters";
import { listBookings } from "@/lib/bookings/service";
import { cn, money, todayInSriLanka } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

const Change = ({ by, than }: { by: number | null; than: string }) => by === null ? null : <span className="block text-base">{by === 0 ? "The same as" : <><strong className={by > 0 ? "text-accent" : "text-danger"}>{by > 0 ? "Up" : "Down"} {Math.abs(by)}%</strong> on</>} {than}</span>;

export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const wanted = (await searchParams).range;
  const range = RANGES.find((r) => r.key === wanted) ?? RANGES[2];
  const today = todayInSriLanka();
  const all = await listBookings();
  const s = summarise(all, range.key, today);
  const open = all.filter((b) => b.status === "requested").length;
  const demo = all.filter((b) => b.demo).length;
  const next = all.filter((b) => b.status === "confirmed" && b.date >= today).toSorted((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const tile = "border-t-2 border-ink/15 pt-4";

  return (
    <>
      <AutoRefresh />
      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <h1 className="title text-[clamp(1.9rem,4vw,3rem)] text-ink">Dashboard</h1>
        {open > 0 && <Link href="/admin/bookings" className={buttonLook("main", "bg-sunset text-ocean hover:text-paper")}>{open} {open === 1 ? "request" : "requests"} to answer</Link>}
      </div>

      <nav aria-label="Period" className="no-bar -mx-5 mb-9 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-1">{RANGES.map((r) => <li key={r.key}><Link href={r.key === "year" ? "/admin" : `/admin?range=${r.key}`} aria-current={r.key === range.key ? "page" : undefined} className={cn("flex min-h-12 items-center rounded-full px-4 font-bold whitespace-nowrap max-sm:px-3", r.key === range.key ? "bg-ink text-paper" : "text-ink hover:bg-sand")}><span className="max-sm:sr-only">Last&nbsp;</span>{r.label}</Link></li>)}</ul>
      </nav>

      {all.length === 0 ? <Empty>Revenue and charts appear here once you have confirmed bookings.</Empty> : (
        <>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-7 pb-12 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
            <div className="col-span-2 border-t-2 border-ink pt-4 lg:col-span-1"><dt>Total revenue</dt><dd><span className="title block text-[clamp(3rem,7vw,4.6rem)] leading-none text-ink">{money(s.revenue)}</span><span className="mt-2 block"><Change by={s.revenueChange} than={range.before} /></span></dd></div>
            <div className={tile}><dt>Lessons taught</dt><dd><span className="title block text-4xl text-ink">{s.lessons.toLocaleString("en")}</span><Change by={s.lessonsChange} than={range.before} /></dd></div>
            <div className={tile}><dt>Guests taught</dt><dd><span className="title block text-4xl text-ink">{s.guests.toLocaleString("en")}</span><Change by={s.guestsChange} than={range.before} /></dd></div>
            <div className={cn(tile, "max-lg:col-span-2")}><dt>Still to come</dt><dd><span className="title block text-4xl text-ink">{money(s.ahead.amount)}</span><span className="block text-base">{s.ahead.lessons} confirmed {s.ahead.lessons === 1 ? "lesson" : "lessons"}, not in the total</span></dd></div>
          </dl>

          <Panel title="Revenue" note={`From confirmed lessons that have taken place, by the day of the lesson. On average ${money(s.average)} a booking.`}><RevenueChart key={range.key} columns={s.columns} /></Panel>

          <div className="grid gap-x-14 xl:grid-cols-2">
            <Panel title="Revenue by beach">{s.beaches.length ? <RankedBars bars={s.beaches} unit="money" /> : <p>No lessons in this period.</p>}</Panel>
            <Panel title="Revenue by lesson">{s.kinds.length ? <RankedBars bars={s.kinds} unit="money" /> : <p>No lessons in this period.</p>}</Panel>
            <Panel title="Busiest times" note="Guests taught, by weekday and time.">{s.busy.length ? <BusyGrid rows={s.busy} /> : <p>No lessons in this period.</p>}</Panel>
            <Panel title="What became of requests" note={`${s.asked} ${s.asked === 1 ? "request" : "requests"} came in during this period.`}><RankedBars bars={s.outcomes} unit="count" /></Panel>
          </div>

          <Panel title="Next lessons">
            {next.length === 0 ? <p>No confirmed lessons coming up.</p> : (
              <ul className="border-t-2 border-ink/15">{next.map((b) => <li key={b.reference} className="border-b-2 border-ink/15"><Link href={`/admin/bookings/${b.reference}`} className="flex items-center gap-4 py-3.5 hover:bg-sand/60 sm:gap-6 sm:px-3"><DayMark date={b.date} /><span className="min-w-0 flex-1"><strong className="block text-xl leading-snug break-words text-ink">{b.name}, {people(b.participants)}</strong><span className="block">{lessonName(b.lesson)} in {placeName(b.location)}, {slotText(b.time)}</span></span>{b.date === today && <strong className="text-accent">Today</strong>}</Link></li>)}</ul>
            )}
            <p className="mt-4"><Link href="/admin/calendar" className={linkClass}>Open the calendar</Link></p>
          </Panel>

          <p className="text-base">Revenue uses the price each guest was shown when they booked. It doesn&rsquo;t track payments.{demo > 0 && <> These figures include {demo} demo bookings. <Link href="/admin/setup" className={linkClass}>Remove them in Set-up</Link>.</>}</p>
        </>
      )}
    </>
  );
}
