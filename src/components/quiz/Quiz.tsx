"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { LevelWaves } from "@/components/brand/LevelWaves";
import { useSite } from "@/components/SiteProvider";
import { ButtonLink } from "@/components/ui/Button";
import { Photo, placeLabel } from "@/components/ui/Photo";
import { SampleTag } from "@/components/ui/SampleTag";
import { Swell } from "@/components/ui/Swell";
import { coasts } from "@/data/locations";
import { match, type Answers } from "@/lib/quiz";
import { priceOf } from "@/lib/settings/shared";
import { cn, fitLines, money, MONTHS } from "@/lib/utils";
import type { Level } from "@/types";

type Key = keyof Answers;
const questions: { key: Key; title: string; help: string; options: { value: string; label: string; detail: string }[] }[] = [
  { key: "month", title: "When are you coming?", help: "The surf swaps coasts with the seasons.", options: MONTHS.map((m, i) => ({ value: String(i + 1), label: m, detail: coasts.south.months.includes(i + 1) ? "South coast" : coasts.east.months.includes(i + 1) ? "East coast" : "Between seasons" })) },
  { key: "level", title: "How much have you surfed?", help: "Be kind to yourself. Everyone starts somewhere.", options: [
    { value: "beginner", label: "Never, or a few times", detail: "Still learning to catch waves" },
    { value: "intermediate", label: "I can stand up", detail: "I catch waves without help" },
    { value: "advanced", label: "I surf regularly", detail: "I ride unbroken waves and make turns" },
  ] },
  { key: "company", title: "Who’s coming?", help: "You can change the numbers when you book.", options: [
    { value: "solo", label: "Just me", detail: "One person" },
    { value: "two", label: "Two of us", detail: "A couple or two friends" },
    { value: "group", label: "A group", detail: "Three or more" },
    { value: "family", label: "Family with children", detail: "We’ll find a kids’ lesson" },
  ] },
  { key: "vibe", title: "What’s your kind of day?", help: "Last one.", options: [
    { value: "easy", label: "Sand and easy waves", detail: "Nothing scary, please" },
    { value: "lively", label: "Surf, then somewhere to go", detail: "Cafes, people, an evening out" },
    { value: "quiet", label: "Palms and nobody else", detail: "As quiet as it gets" },
    { value: "push", label: "Waves that push me", detail: "I want to work for it" },
  ] },
];

/** Four questions, with the tide coming in as you answer. */
export function Quiz() {
  const [answers, setAnswers] = useState<Partial<Record<Key, string>>>({});
  const [step, setStep] = useState(0);
  const moved = useRef(false);
  const focusHeading = useCallback((el: HTMLElement | null) => {
    if (el && moved.current) { el.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "instant" }); }
  }, []);
  const go = (n: number) => { moved.current = true; setStep(n); };
  const q = questions[step];

  return (
    <section className="relative flex min-h-svh flex-col overflow-hidden pt-28 pb-24 lg:pt-36">
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-full text-accent/15 transition-transform duration-[1.4s] ease-swell" style={{ transform: `translateY(${[88, 70, 50, 30, 0][step]}%)` }}>
        <svg viewBox="0 0 2880 100" preserveAspectRatio="none" className="water-a absolute bottom-full left-0 -mb-px h-16 w-[200%]" fill="currentColor"><path d="M0 46C120 20 240 20 360 42S600 68 720 46 960 20 1080 42 1320 68 1440 46 1680 20 1800 42 2040 68 2160 46 2400 20 2520 42 2760 68 2880 46V100H0Z" /></svg>
        <div className="h-full bg-current" />
      </div>

      <div className="wrap relative flex flex-1 flex-col">
        <h1 className="text-lg font-bold text-ink">Find my wave</h1>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ y: 28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.3, ease: "easeOut" }} className="flex-1">
            {q ? (
              <div role="group" aria-labelledby="question">
                <h2 id="question" ref={focusHeading} tabIndex={-1} className="title mt-3 max-w-[16ch] text-[clamp(2.3rem,6.6vw,5.6rem)] text-ink outline-none"><span className="sr-only">Question {step + 1} of 4. </span>{q.title}</h2>
                <p className="mt-4 text-xl">{q.help}</p>
                <div className={cn("mt-8 grid gap-2.5", q.key === "month" ? "grid-cols-2 xs:grid-cols-3 lg:grid-cols-6" : "max-w-[58rem] sm:grid-cols-2")}>
                  {q.options.map((o) => (
                    <button key={o.value} type="button" aria-pressed={answers[q.key] === o.value} onClick={() => { setAnswers((a) => ({ ...a, [q.key]: o.value })); go(step + 1); }}
                      className={cn("rounded-sm border-2 text-left transition-colors", q.key === "month" ? "px-4 py-3" : "px-6 py-5", answers[q.key] === o.value ? "border-ink bg-ink text-paper" : "border-ink/20 bg-card text-char hover:border-ink")}>
                      {q.key === "level" && <LevelWaves levels={[o.value as Level]} className="mb-2 h-6 text-accent" />}
                      <strong className={cn("block leading-tight", q.key === "month" ? "text-xl" : "text-2xl", answers[q.key] !== o.value && "text-ink")}>{o.label}</strong>
                      <span className="mt-0.5 block text-base leading-snug">{o.detail}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <Result answers={{ ...answers, month: Number(answers.month) } as Answers} headingRef={focusHeading} />
            )}
            <div className="mt-8 flex flex-wrap items-center gap-6">
              {step > 0 && step < 4 && <button type="button" onClick={() => go(step - 1)} className="flex min-h-12 items-center gap-2 font-bold text-ink"><ArrowLeft className="size-5" aria-hidden />Back</button>}
              {step === 4 && <button type="button" onClick={() => { setAnswers({}); go(0); }} className="min-h-12 font-bold text-ink"><span className="wave-link">Start again</span></button>}
              {q && <p aria-hidden className="text-base">{step + 1} of 4</p>}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

function Result({ answers, headingRef }: { answers: Answers; headingRef: (el: HTMLElement | null) => void }) {
  const { prices } = useSite();
  const { best, second, grownUps } = match(answers);
  const price = priceOf(best.lesson, prices);
  const words = best.location.name.toUpperCase().split(" ");
  const lines = words.map((w, i) => ({ text: i === words.length - 1 ? `${w}.` : w, width: words.length > 1 ? 80 : 100 }));

  return (
    <div className="mt-3 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div>
        <p className="text-xl">Your wave is at</p>
        <div ref={headingRef} tabIndex={-1} className="@container mt-2 outline-none" style={fitLines(lines)}><Swell immediate lines={lines} className="text-[min(clamp(3rem,9vw,8rem),100cqw/var(--em))] text-ink" /></div>
        <ul className="mt-7 grid gap-3 text-xl">{best.reasons.map((r) => <li key={r} className="flex gap-3"><Check aria-hidden className="mt-1 size-6 shrink-0 text-accent" />{r}</li>)}</ul>
        <div className="mt-8 border-t-2 border-ink pt-5">
          <h3 className="title text-2xl text-ink">{best.lesson.name}</h3>
          <p className="mt-1">{best.lesson.duration}, {best.lesson.groupSize.toLowerCase()}. <strong className="text-ink">{money(price.amount)} each</strong> {price.isSample && <SampleTag>Sample price</SampleTag>}</p>
          {grownUps && <p className="mt-2">For the grown-ups, {grownUps.name.toLowerCase()} run here too.</p>}
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href={best.href}>Pick a date</ButtonLink>
          <ButtonLink href={`/locations/${best.location.slug}`} variant="outline" className="text-ink">See {best.location.name}</ButtonLink>
        </div>
      </div>
      <div>
        <div className="relative aspect-[4/3] overflow-hidden"><Photo image={best.location.hero} sizes="(max-width: 1024px) 92vw, 44vw" /></div>
        {best.location.heroNote && <p className="mt-2 text-base">Photo: {placeLabel(best.location.hero)}</p>}
        {second && <p className="mt-6 text-lg">Also a good match: <Link href={second.href} className="font-bold text-accent underline underline-offset-4">{second.lesson.name} in {second.location.name}</Link>. {second.vibe ?? second.location.tagline}.</p>}
      </div>
    </div>
  );
}
