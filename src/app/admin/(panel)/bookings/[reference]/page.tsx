import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteBooking, saveNote, sendAgain } from "@/app/admin/actions";
import { ActionForm, SaveButton, SureButton } from "@/components/admin/ActionForm";
import { Decide } from "@/components/admin/Decide";
import { buttonLook, ago, linkClass, moment, Panel, people, untold } from "@/components/admin/ui";
import { inputClass } from "@/components/booking/Field";
import { getLocation } from "@/data/locations";
import { requireAdmin } from "@/lib/admin/session";
import { currentLetter, guestWhatsApp, lessonName, placeName, slotText } from "@/lib/bookings/letters";
import { getRepository } from "@/lib/bookings/repository";
import { guestLink, listBookings, teamActions } from "@/lib/bookings/service";
import { mailReady } from "@/lib/mailer";
import { getSettings } from "@/lib/settings/server";
import { closureOn } from "@/lib/settings/shared";
import { getForecast } from "@/lib/surf/forecast";
import { callFor, partOfDay, windSide, windWord } from "@/lib/surf/verdict";
import { formatDate, money, todayInSriLanka } from "@/lib/utils";
import type { BookingEvent, BookingRecord } from "@/types";

export const metadata = { title: "Booking" };

const SAID: Record<BookingEvent["type"], string> = { requested: "Guest asked for this lesson", confirmed: "Confirmed", suggested: "Another time suggested", declined: "Declined", cancelled: "Cancelled", reopened: "Reopened", accepted: "Guest accepted the new time", refused: "Guest said the new time doesn’t work" };
const MAIL = { sent: "Email sent", failed: "The email failed", off: "No email, because email is not set up" };

function state(b: BookingRecord, today: string) {
  if (b.status === "requested") return b.date < today ? "This date passed before anyone answered." : `Asked ${ago(b.createdAt)}. Waiting for your answer.`;
  if (b.status === "suggested") return `Waiting for the guest to answer since ${moment(b.events.at(-1)!.at)}.`;
  if (b.status === "confirmed") return b.date < today ? "This lesson has taken place." : "Confirmed.";
  return b.status === "declined" ? "Declined." : `Cancelled by ${b.events.at(-1)?.by === "guest" ? "the guest" : "the team"}.`;
}

export default async function BookingPage({ params }: PageProps<"/admin/bookings/[reference]">) {
  await requireAdmin();
  const repo = getRepository();
  const b = await repo.get((await params).reference);
  if (!b) notFound();
  const [{ closures }, all, forecast] = await Promise.all([getSettings(), listBookings(), getForecast()]);
  const today = todayInSriLanka();
  const place = getLocation(b.location);
  const others = all.filter((x) => x.reference !== b.reference && x.date === b.date && x.location === b.location && x.status === "confirmed");
  const closed = closureOn(closures, b.location, b.date);
  const sea = place && forecast?.[b.location] ? partOfDay(place, forecast[b.location], b.date, b.time === "afternoon" ? "afternoon" : "morning") : null;
  const call = place && sea && callFor(b.level, place, sea);
  const words = currentLetter(b, guestLink(b));
  const facts: [string, React.ReactNode][] = [
    ["Lesson", lessonName(b.lesson)], ["Beach", placeName(b.location)], ["When", `${formatDate(b.date)}, ${slotText(b.time)}`],
    ["Who", `${people(b.participants)}, ${b.level}`],
    ["Price shown", <>{money(b.estimate.amount)}{b.estimate.isSample && ", from a sample price. Agree the real price with the guest."}</>],
  ];

  return (
    <>
      <Link href="/admin/bookings" className="mb-5 inline-flex min-h-12 items-center gap-2 font-bold text-ink"><ArrowLeft aria-hidden className="size-5" />All bookings</Link>
      <h1 className="title text-[clamp(1.9rem,4vw,3rem)] break-words text-ink">{b.name}</h1>
      <p className="mt-2 text-xl">{state(b, today)}</p>

      <div className="mt-8 grid gap-x-14 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div>
          <Panel title="The request">
            <dl className="grid gap-3">{facts.map(([k, v]) => <div key={k} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3"><dt>{k}</dt><dd className="font-bold text-ink">{v}</dd></div>)}</dl>
            {b.notes && <p className="mt-5 border-l-4 border-accent pl-4 break-words whitespace-pre-line">{b.notes}</p>}
            {b.suggestion && <p className="mt-5 bg-sand px-5 py-4">You offered <strong className="text-ink">{formatDate(b.suggestion.date)}, {slotText(b.suggestion.time)} in {placeName(b.suggestion.location)}</strong>.</p>}
          </Panel>

          <Panel title="Your answer" className="scroll-mt-4">
            <Decide key={b.reference} booking={b} actions={b.status === "confirmed" && b.date < today ? [] : teamActions(b.status)} closures={closures} link={guestLink(b)} mail={mailReady()} />
            {b.status === "confirmed" && b.date < today && <p>This lesson is over, so there is nothing left to decide.</p>}
            {untold(b) && words && (
              <div className="mt-6 border-2 border-danger p-5">
                <p className="font-bold text-danger">{b.name.split(" ")[0]} has not been told about the latest change.</p>
                <div className="mt-4 flex flex-wrap items-start gap-3">
                  <a href={guestWhatsApp(b.phone, words.text)} target="_blank" rel="noopener noreferrer" className={buttonLook()}>Send on WhatsApp<span className="sr-only"> (opens in a new tab)</span></a>
                  {mailReady() && <ActionForm action={sendAgain}><input type="hidden" name="reference" value={b.reference} /><input type="hidden" name="version" value={b.version} /><SaveButton look="quiet" busy="Sending">Send the email again</SaveButton></ActionForm>}
                </div>
              </div>
            )}
          </Panel>
        </div>

        <div>
          <Panel title="Contact">
            <ul className="grid gap-2">
              <li><a href={`mailto:${b.email}?subject=${encodeURIComponent(`Your surf lesson ${b.reference}`)}`} className={`${linkClass} break-all`}>{b.email}</a></li>
              <li><a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`} className={linkClass}>{b.phone}</a></li>
              <li><a href={guestWhatsApp(b.phone, `Hi ${b.name.split(" ")[0]}, `)} target="_blank" rel="noopener noreferrer" className={linkClass}>WhatsApp<span className="sr-only"> (opens in a new tab)</span></a></li>
              <li>Reference {b.reference}</li>
            </ul>
          </Panel>

          {b.date >= today && (
            <Panel title="That day">
              <ul className="grid gap-2">
                {closed && <li className="font-bold text-danger">You closed this day{closed.reason && `: ${closed.reason}`}.</li>}
                <li>{others.length ? `${others.length} other confirmed ${others.length === 1 ? "lesson" : "lessons"} at this beach, ${people(others.reduce((n, x) => n + x.participants, 0))}.` : "No other confirmed lessons at this beach."}</li>
                {sea && call && <li>Forecast: {sea.wave.toFixed(1)} m swell, {windWord(sea.wind).toLowerCase()} {windSide(place.faces, sea.windFrom)} wind. <strong className="text-ink">{{ good: "Good", fair: "Possible with care", poor: "Not suitable" }[call.call]} for this level.</strong></li>}
                {!sea && forecast && <li>The forecast reaches a week ahead, so it isn&rsquo;t out for this day yet.</li>}
              </ul>
            </Panel>
          )}

          <Panel title="Private note" note="Only your team sees this.">
            <ActionForm action={saveNote}><input type="hidden" name="reference" value={b.reference} /><label htmlFor="note" className="sr-only">Private note</label><textarea id="note" name="note" rows={3} maxLength={2000} defaultValue={b.note} className={inputClass} /><SaveButton look="quiet" className="mt-3">Save note</SaveButton></ActionForm>
          </Panel>

          <Panel title="History">
            <ol className="grid gap-4">
              {b.events.toReversed().map((e) => <li key={e.at + e.type}><strong className="block text-ink">{e.type === "cancelled" && e.by === "guest" ? "Guest cancelled" : SAID[e.type]}</strong><span className="block text-base">{moment(e.at)}{e.delivery && <>. <span className={e.delivery === "sent" ? undefined : "font-bold text-danger"}>{MAIL[e.delivery]}</span></>}</span>{e.message && <span className="mt-1 block break-words whitespace-pre-line">“{e.message}”</span>}</li>)}
            </ol>
          </Panel>

          <Panel title="Delete" note="Removes the guest’s details for good, for example when they ask you to. To call off a lesson, cancel it instead.">
            <ActionForm action={deleteBooking}><input type="hidden" name="reference" value={b.reference} /><SureButton question="Delete this booking for good? The guest is not told." yes="Delete">Delete booking</SureButton></ActionForm>
          </Panel>
        </div>
      </div>
    </>
  );
}
