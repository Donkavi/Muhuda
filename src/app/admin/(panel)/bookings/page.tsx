import { Search } from "lucide-react";
import Link from "next/link";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { ago, DayMark, Empty, linkClass, PageTitle, people, shortDate, untold } from "@/components/admin/ui";
import { inputClass } from "@/components/booking/Field";
import { requireAdmin } from "@/lib/admin/session";
import { lessonName, placeName, slotText } from "@/lib/bookings/letters";
import { listBookings } from "@/lib/bookings/service";
import { cn, todayInSriLanka } from "@/lib/utils";
import type { BookingRecord } from "@/types";

export const metadata = { title: "Bookings" };

const TABS = [
  { key: "answer", label: "To answer", empty: "Nothing to answer. New requests appear here by themselves." },
  { key: "waiting", label: "Waiting for guest", empty: "No guest is thinking over a new time." },
  { key: "confirmed", label: "Confirmed", empty: "No confirmed lessons coming up." },
  { key: "past", label: "Past", empty: "No lessons have been taught yet." },
  { key: "closed", label: "Closed", empty: "Declined and cancelled bookings appear here." },
] as const;
type Tab = (typeof TABS)[number]["key"];
const tabOf = (b: BookingRecord, today: string): Tab => (b.status === "requested" ? "answer" : b.status === "suggested" ? "waiting" : b.status === "confirmed" ? (b.date >= today ? "confirmed" : "past") : "closed");
const STATUS: Record<Tab, string> = { answer: "To answer", waiting: "Waiting for guest", confirmed: "Confirmed", past: "Taught", closed: "Closed" };

export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const all = await listBookings();
  const today = todayInSriLanka();
  const tab = TABS.find((t) => t.key === params.tab) ?? TABS[0];
  const needle = q.toLowerCase();
  const digits = q.replace(/\D/g, "");
  const shown = q
    ? all.filter((b) => [b.name, b.email, b.reference, placeName(b.location)].some((x) => x.toLowerCase().includes(needle)) || (digits.length > 3 && b.phone.replace(/\D/g, "").includes(digits)))
    : all.filter((b) => tabOf(b, today) === tab.key).toSorted((a, b) => (tab.key === "past" || tab.key === "closed" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  const open = all.filter((b) => b.status === "requested").length;
  const now = all.filter((b) => b.status === "confirmed" && b.date === today);

  return (
    <>
      <AutoRefresh />
      <PageTitle note={now.length ? `Today: ${now.length} confirmed ${now.length === 1 ? "lesson" : "lessons"}, ${people(now.reduce((n, b) => n + b.participants, 0))}.` : "No confirmed lessons today."}>{open ? `${open} ${open === 1 ? "request" : "requests"} to answer` : "All requests answered"}</PageTitle>

      <form role="search" action="/admin/bookings" className="relative max-w-[30rem]">
        <label htmlFor="q" className="sr-only">Search by name, email, phone or reference</label>
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink" />
        <input id="q" name="q" type="search" defaultValue={q} key={q} placeholder="Name, email, phone or reference" className={cn(inputClass, "pl-12")} />
      </form>

      {q ? (
        <p className="mt-6 mb-3 text-lg">{shown.length} {shown.length === 1 ? "booking matches" : "bookings match"} “{q}”. <Link href="/admin/bookings" className={linkClass}>Clear search</Link></p>
      ) : (
        <nav aria-label="Bookings by state" className="no-bar -mx-5 mt-6 mb-1 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <ul className="flex w-max gap-1">
            {TABS.map((t) => {
              const n = all.filter((b) => tabOf(b, today) === t.key).length;
              return <li key={t.key}><Link href={t.key === "answer" ? "/admin/bookings" : `/admin/bookings?tab=${t.key}`} aria-current={t.key === tab.key ? "page" : undefined} className={cn("flex min-h-12 items-center gap-2 rounded-full px-4 font-bold whitespace-nowrap", t.key === tab.key ? "bg-ink text-paper" : "text-ink hover:bg-sand")}>{t.label}<span className="font-normal">{n}</span></Link></li>;
            })}
          </ul>
        </nav>
      )}

      {shown.length === 0 ? <div className="mt-3"><Empty>{q ? "Try part of a name, or the reference from the guest’s message." : tab.empty}</Empty></div> : (
        <ul className="mt-3 border-t-2 border-ink/15">
          {shown.slice(0, 200).map((b) => {
            const s = b.suggestion;
            const late = (b.status === "requested" && b.date < today) || (s && s.date < today);
            return (
              <li key={b.reference} className="border-b-2 border-ink/15">
                <Link href={`/admin/bookings/${b.reference}`} className="flex items-center gap-4 py-4 hover:bg-sand/60 sm:gap-6 sm:px-3">
                  <DayMark date={b.date} />
                  <span className="min-w-0 flex-1 sm:grid sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] sm:items-center sm:gap-6">
                    <span className="block"><strong className="block text-xl leading-snug break-words text-ink">{b.name}, {people(b.participants)}</strong><span className="block">{lessonName(b.lesson)} in {placeName(b.location)}, {slotText(b.time)}</span></span>
                    <span className="mt-1 block sm:mt-0">
                      {q && <span className="block font-bold text-ink">{STATUS[tabOf(b, today)]}</span>}
                      {s ? <span className="block">Offered {shortDate(s.date)}{s.location !== b.location && ` in ${placeName(s.location)}`}</span> : <span className="block">{b.status === "requested" ? "Asked" : "Updated"} {ago(b.status === "requested" ? b.createdAt : (b.events.at(-1)?.at ?? b.createdAt))}</span>}
                      {late && <span className="block font-bold text-danger">This date has passed</span>}
                      {untold(b) && <span className="block font-bold text-danger">Guest not told yet</span>}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {shown.length > 200 && <p className="mt-4">Showing the first 200. Search to find an older booking.</p>}
    </>
  );
}
