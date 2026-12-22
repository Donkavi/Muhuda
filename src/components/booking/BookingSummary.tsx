"use client";
import { useSite } from "@/components/SiteProvider";
import { SampleTag } from "@/components/ui/SampleTag";
import { getLesson } from "@/data/lessons";
import { getLocation } from "@/data/locations";
import { estimate, TIME_SLOTS } from "@/lib/bookings/schema";
import { priceOf } from "@/lib/settings/shared";
import { formatDate, money } from "@/lib/utils";

export interface SummaryValues { location: string; lesson: string; date: string; time: string; participants: number }

export function summaryRows(v: SummaryValues) {
  return [
    ["Where", getLocation(v.location)?.name],
    ["Lesson", getLesson(v.lesson)?.name],
    ["Date", v.date && formatDate(v.date)],
    ["Time", TIME_SLOTS.find((t) => t.value === v.time)?.label],
    ["People", v.lesson ? String(v.participants) : undefined],
  ] as [string, string | undefined][];
}

export function BookingSummary({ values }: { values: SummaryValues }) {
  const { prices } = useSite();
  const price = estimate(values.lesson, values.participants, prices);
  const lesson = getLesson(values.lesson);
  return (
    <div>
      <h2 className="title text-2xl">Your surf day</h2>
      <dl className="mt-5 grid gap-3">
        {summaryRows(values).map(([k, v]) => <div key={k} className="grid grid-cols-[5rem_1fr]"><dt className="text-foam/80">{k}</dt><dd className={v ? "font-bold" : "text-foam/70"}>{v || "Not chosen yet"}</dd></div>)}
      </dl>
      <div className="mt-6 border-t border-foam/25 pt-5" aria-live="polite">
        <p className="text-foam/80">Estimated total</p>
        {price && lesson ? (
          <>
            <p className="title mt-1 text-4xl">{money(price.amount)}</p>
            <p className="mt-1 text-base">{money(priceOf(lesson, prices).amount)} x {values.participants} {values.participants === 1 ? "person" : "people"}</p>
            {price.isSample && <p className="mt-3"><SampleTag>Based on sample prices</SampleTag></p>}
          </>
        ) : <p className="mt-1">Choose a lesson to see a price.</p>}
      </div>
      <p className="mt-5 text-base text-foam/85">Nothing to pay now. We check availability and the forecast, then reply to confirm.</p>
    </div>
  );
}
