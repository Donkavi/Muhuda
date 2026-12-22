"use client";
import { motion } from "framer-motion";
import { useSyncExternalStore } from "react";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { useSite } from "@/components/SiteProvider";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { SampleTag } from "@/components/ui/SampleTag";
import { Swell } from "@/components/ui/Swell";
import { getLesson } from "@/data/lessons";
import { getLocation } from "@/data/locations";
import { trainerLink, whatsappLink } from "@/data/site";
import { formatDate, money } from "@/lib/utils";
import { summaryRows } from "./BookingSummary";
import { readReceipt, type Receipt } from "./receipt";

export function Confirmation() {
  const { whatsapp } = useSite();
  const raw = useSyncExternalStore<string | null | undefined>(() => () => {}, readReceipt, () => undefined);
  if (raw === undefined) return <div className="min-h-[50vh]" />;
  if (raw === null) {
    return (
      <div className="min-h-[50vh]">
        <h1 className="title text-[clamp(2.2rem,5vw,4rem)] text-ink">No recent request found</h1>
        <p className="mt-4 max-w-[52ch] text-xl">Booking details stay in the tab you used to send them. If you have sent a request, check your email for our reply.</p>
        <ButtonLink href="/booking" className="mt-8">Start a booking request</ButtonLink>
      </div>
    );
  }
  const r: Receipt = JSON.parse(raw);
  const message = `Hi Muhuda, I've sent booking request ${r.reference}: ${getLesson(r.lesson)?.name} in ${getLocation(r.location)?.name} on ${formatDate(r.date)} for ${r.participants}.`;

  return (
    <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[1.2fr_1fr] lg:items-start">
      <div>
        <Swell as="h1" immediate delay={500} className="text-[clamp(3rem,8.4vw,8rem)] text-ink" lines={[{ text: "REQUEST", width: 112 }, { text: "SENT.", width: 125 }]} />
        <p className="mt-7 max-w-[44ch] text-2xl leading-normal">Thank you, {r.name.split(" ")[0]}. Your lesson is <strong>not confirmed yet</strong>. We&rsquo;ll check availability and the forecast, then write to {r.email}.</p>
        <ol className="mt-9 grid gap-4">
          {["We check instructors, the beach and the forecast.", "We reply to confirm, or suggest a better time or place.", "You turn up in swimwear. We bring the board."].map((t, i) => (
            <motion.li key={t} initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 1 + i * 0.15, duration: 0.6 }} className="grid grid-cols-[3rem_1fr] items-baseline text-xl"><span aria-hidden className="display text-3xl text-accent">{i + 1}</span>{t}</motion.li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonAnchor href={whatsappLink(message, whatsapp)}><WhatsAppIcon />Message us on WhatsApp</ButtonAnchor>
          <ButtonLink href={`/locations/${r.location}`} variant="outline" className="text-ink">Read about {getLocation(r.location)?.name}</ButtonLink>
          {r.token && <ButtonLink href={`/my-booking/${r.token}`} variant="outline" className="text-ink">Follow or cancel your request</ButtonLink>}
          <ButtonLink href={trainerLink.href} variant="outline" className="text-ink">Practise your pop-up</ButtonLink>
        </div>
      </div>
      <motion.section aria-label="Request details" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8, duration: 0.9, ease: [0.22, 0.8, 0.24, 1] }} className="bg-ocean p-8 text-foam">
        <p>Your booking reference</p>
        <p className="title mt-1 text-[clamp(1.9rem,3.4vw,2.7rem)] tracking-normal">{r.reference}</p>
        <dl className="mt-6 grid gap-3 border-t border-foam/25 pt-6">{summaryRows(r).map(([k, v]) => <div key={k} className="grid grid-cols-[5rem_1fr]"><dt className="text-foam/80">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
        <p className="mt-6 border-t border-foam/25 pt-6">Estimated total <strong className="title ml-2 text-3xl">{money(r.estimate.amount)}</strong></p>
        {r.estimate.isSample && <p className="mt-2"><SampleTag>Based on sample prices</SampleTag></p>}
      </motion.section>
    </div>
  );
}
