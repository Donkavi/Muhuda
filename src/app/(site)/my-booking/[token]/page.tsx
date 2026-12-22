import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuestAnswer } from "@/components/booking/GuestAnswer";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Swell, type SwellLine } from "@/components/ui/Swell";
import { getLocation } from "@/data/locations";
import { whatsappLink } from "@/data/site";
import { lessonName, placeName, slotText } from "@/lib/bookings/letters";
import { getRepository } from "@/lib/bookings/repository";
import { getSettings } from "@/lib/settings/server";
import { fitLines, formatDate, todayInSriLanka } from "@/lib/utils";
import type { BookingRecord } from "@/types";

/** Private: the address itself is the key, so it is kept out of search engines and never passed on to other sites. */
export const metadata: Metadata = { title: "Your surf lesson", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

function say(b: BookingRecord, today: string): { lines: SwellLine[]; text: string } {
  const past = (b.suggestion?.date ?? b.date) < today;
  switch (b.status) {
    case "requested": return { lines: [{ text: "WE’RE", width: 78 }, { text: "ON IT.", width: 116 }], text: past ? "This date passed before we could answer. We’re sorry. You’re welcome to ask for another." : "We have your request. Nothing is booked yet. We’ll reply when we’ve checked the sea and our instructors." };
    case "suggested": return { lines: [{ text: "HOW ABOUT", width: 72 }, { text: "THIS?", width: 118 }], text: past ? "This offer has passed. Tell us it doesn’t work and we’ll suggest another time." : "We can’t run your lesson at the time you asked for, but we can offer you this one." };
    case "confirmed": return past ? { lines: [{ text: "HOPE IT", width: 78 }, { text: "WAS FUN.", width: 100 }], text: "Thanks for surfing with us." } : { lines: [{ text: "YOU’RE", width: 78 }, { text: "BOOKED.", width: 108 }], text: "Come in swimwear. We bring the board. If the sea isn’t right on the day, we’ll tell you and find another time." };
    case "declined": return { lines: [{ text: "NOT THIS", width: 78 }, { text: "TIME.", width: 118 }], text: "We’re sorry, we can’t run this lesson. You’re welcome to ask for another date." };
    case "cancelled": return { lines: [{ text: "LESSON", width: 78 }, { text: "CANCELLED.", width: 88 }], text: "This booking is cancelled. The sea will still be here when you’re ready." };
  }
}

export default async function MyBookingPage({ params }: PageProps<"/my-booking/[token]">) {
  const { token } = await params;
  const b = token.length >= 20 ? await getRepository().getByToken(token) : null;
  if (!b) notFound();
  const { contact } = await getSettings();
  const today = todayInSriLanka();
  const { lines, text } = say(b, today);
  const at = b.suggestion ?? b;
  const place = getLocation(at.location);
  const said = b.suggestion?.message || (["confirmed", "declined", "cancelled"].includes(b.status) && b.events.at(-1)?.by === "team" ? b.events.at(-1)?.message : "");
  const ended = b.status === "declined" || b.status === "cancelled" || (b.status === "requested" && b.date < today);

  return (
    <section className="wrap grid min-h-svh gap-x-16 gap-y-12 pt-32 pb-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:pt-40">
      <div>
        <div key={b.status} className="@container" style={fitLines(lines)}><Swell as="h1" immediate lines={lines} className="text-[min(clamp(3rem,8.5vw,7.5rem),100cqw/var(--em))] text-ink" /></div>
        <p className="mt-6 max-w-[48ch] text-xl">{text}</p>
        {said && <blockquote className="mt-6 max-w-[52ch] border-l-4 border-sunset pl-5 text-lg break-words whitespace-pre-line">{said}</blockquote>}
        <dl className="mt-8 grid max-w-[40rem] gap-3 border-t-2 border-ink pt-6 text-lg">
          {[["Lesson", lessonName(b.lesson)], ["Beach", placeName(at.location)], ["When", `${formatDate(at.date)}, ${slotText(at.time)}`], ["People", String(b.participants)], ["Reference", b.reference]].map(([k, v]) => <div key={k} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4"><dt>{k}</dt><dd className="font-bold text-ink">{v}</dd></div>)}
          {b.suggestion && <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4"><dt>You asked for</dt><dd>{formatDate(b.date)}, {slotText(b.time)}, {placeName(b.location)}</dd></div>}
        </dl>
        <GuestAnswer token={b.token} version={b.version} offered={b.status === "suggested"} confirmed={b.status === "confirmed"} canCancel={["requested", "suggested", "confirmed"].includes(b.status) && (b.status !== "confirmed" || b.date >= today)} />
        <div className="mt-6 flex flex-wrap gap-3">
          {ended && <ButtonLink href={`/booking?location=${b.location}&lesson=${b.lesson}&people=${b.participants}&level=${b.level}`}>Ask for another date</ButtonLink>}
          {contact.whatsapp && <ButtonAnchor href={whatsappLink(`Hello Muhuda! It’s about my booking ${b.reference}.`, contact.whatsapp)} variant="outline" className="text-ink">Message us on WhatsApp</ButtonAnchor>}
        </div>
      </div>
      {place && <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:max-h-[42rem]"><Photo image={place.hero} sizes="(max-width: 1024px) 92vw, 42vw" /></div>}
    </section>
  );
}
