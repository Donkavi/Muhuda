"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Check, LoaderCircle, Minus, Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { LevelWaves } from "@/components/brand/LevelWaves";
import { useSite } from "@/components/SiteProvider";
import { Button } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { SampleTag } from "@/components/ui/SampleTag";
import { getLesson, lessons } from "@/data/lessons";
import { coasts, getLocation, locations } from "@/data/locations";
import { quizLink } from "@/data/site";
import { bookingSchema, TIME_SLOTS, type BookingInput } from "@/lib/bookings/schema";
import { closureOn, priceOf } from "@/lib/settings/shared";
import { cn, money } from "@/lib/utils";
import type { Coast, Level } from "@/types";
import { BookingSummary, summaryRows } from "./BookingSummary";
import { DatePicker } from "./DatePicker";
import { ErrorText, Field, inputClass } from "./Field";
import { saveReceipt } from "./receipt";

const steps: { title: string; short: string; fields: FieldPath<BookingInput>[] }[] = [
  { title: "Where do you want to surf?", short: "Where", fields: ["location"] },
  { title: "What would you like to do?", short: "Lesson", fields: ["lesson"] },
  { title: "When are you free?", short: "Date", fields: ["date", "time"] },
  { title: "Who’s coming?", short: "People", fields: ["participants", "level"] },
  { title: "How do we reach you?", short: "Contact", fields: ["name", "email", "phone", "notes"] },
  { title: "Does this look right?", short: "Review", fields: [] },
];

const levelText: Record<Level, [string, string]> = {
  beginner: ["Beginner", "New to surfing, or still learning to catch waves"],
  intermediate: ["Intermediate", "I can catch waves and stand up without help"],
  advanced: ["Advanced", "I ride unbroken waves and make turns"],
};

const choice = "relative block cursor-pointer rounded-sm border-2 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-sunset";
const picked = "border-accent bg-accent/15";
const unpicked = "border-ink/20 bg-card hover:border-ink/60";

/** Reads what a visitor already picked from the address, e.g. /booking?location=weligama&lesson=group&people=3&level=beginner&month=1 */
export function BookingFormFromUrl() {
  const params = useSearchParams();
  return <BookingForm location={params.get("location") ?? ""} lesson={params.get("lesson") ?? ""} people={Number(params.get("people"))} level={params.get("level") ?? ""} month={Number(params.get("month"))} />;
}

export function BookingForm({ location: locationSlug = "", lesson: lessonSlug = "", people = 0, level: levelSlug = "", month = 0 }: { location?: string; lesson?: string; people?: number; level?: string; month?: number }) {
  const { prices, closures } = useSite();
  const router = useRouter();
  const presetLocation = getLocation(locationSlug);
  const presetLesson = getLesson(lessonSlug);
  const validLesson = presetLesson && (!presetLocation || presetLocation.lessons.includes(presetLesson.slug)) ? presetLesson : undefined;

  const [step, setStep] = useState(presetLocation ? (validLesson ? 2 : 1) : 0);
  const [reached, setReached] = useState(step);
  const [dir, setDir] = useState(1);
  const [serverError, setServerError] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  const { register, handleSubmit, setValue, setError, clearErrors, trigger, control, getValues, formState: { errors, isSubmitting } } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues: {
      location: presetLocation?.slug ?? "",
      lesson: validLesson?.slug ?? "",
      date: "", time: "",
      participants: validLesson ? Math.min(validLesson.maxPeople, Math.max(validLesson.minPeople, Number.isInteger(people) ? people : 0)) : 1,
      level: validLesson?.levels.length === 1 ? validLesson.levels[0] : (validLesson?.levels.find((l) => l === levelSlug) ?? ""),
      name: "", email: "", phone: "", notes: "", website: "",
    },
  });
  const v = useWatch({ control }) as BookingInput;
  const location = getLocation(v.location);
  const lesson = getLesson(v.lesson);

  const goTo = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    setReached((r) => Math.max(r, n));
    moveFocus.current = true;
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  };
  // The new step mounts only after the old one has left, so focus moves when its heading appears.
  const focusHeading = useCallback((el: HTMLHeadingElement | null) => {
    if (!el || !moveFocus.current) return;
    moveFocus.current = false;
    el.focus({ preventScroll: true });
  }, []);
  const next = async () => { if (await trigger(steps[step].fields, { shouldFocus: true })) goTo(step + 1); };

  const pickLocation = (slug: string) => {
    setValue("location", slug);
    clearErrors("location");
    if (closureOn(closures, slug, getValues("date"))) setValue("date", "");
    if (getValues("lesson") && !getLocation(slug)?.lessons.includes(getValues("lesson"))) setValue("lesson", "");
  };
  const pickLesson = (slug: string) => {
    const l = getLesson(slug)!;
    setValue("lesson", slug);
    clearErrors(["lesson", "participants", "level"]);
    setValue("participants", Math.min(l.maxPeople, Math.max(l.minPeople, getValues("participants"))));
    if (l.levels.length === 1) setValue("level", l.levels[0]);
    else if (!l.levels.includes(getValues("level") as Level)) setValue("level", "");
  };

  const submit = () => handleSubmit(
    async (data) => {
      setServerError(null);
      try {
        const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
        const body = await res.json();
        if (!res.ok) {
          for (const issue of body.issues ?? []) setError(issue.path, { message: issue.message });
          const bad = steps.findIndex((s) => s.fields.some((f) => body.issues?.some((i: { path: string }) => i.path === f)));
          if (bad >= 0) goTo(bad);
          setServerError(body.error);
          return;
        }
        saveReceipt({ reference: body.reference, token: body.token, estimate: body.estimate, location: data.location, lesson: data.lesson, date: data.date, time: data.time, participants: data.participants, name: data.name, email: data.email });
        router.push("/booking/confirmation");
      } catch {
        setServerError("We couldn't reach the server. Check your connection and send again. Your details are still here.");
      }
    },
    (invalid) => {
      const bad = steps.findIndex((s) => s.fields.some((f) => f in invalid));
      if (bad >= 0) goTo(bad);
    },
  )();

  return (
    <div ref={top} className="grid scroll-mt-24 gap-x-16 gap-y-10 lg:grid-cols-[1fr_22rem] lg:items-start">
      <form noValidate onSubmit={(e) => { e.preventDefault(); if (step === steps.length - 1) submit(); else next(); }}>
        <nav aria-label="Booking steps">
          <ol className="grid grid-cols-6 gap-1.5">
            {steps.map((s, i) => (
              <li key={s.short}>
                <button type="button" disabled={i > reached || i === step} aria-current={i === step ? "step" : undefined} onClick={() => (i < step ? goTo(i) : trigger(steps.slice(step, i).flatMap((x) => x.fields)).then((ok) => ok && goTo(i)))} className="block w-full pb-1 text-left">
                  <span className="block h-1.5 overflow-hidden rounded-full bg-ink/15"><span className={cn("block h-full origin-left rounded-full transition-transform duration-700 ease-swell", i < step ? "bg-teal" : "bg-sunset", i <= step ? "scale-x-100" : "scale-x-0")} /></span>
                  <span className={cn("mt-2 block text-base max-sm:sr-only", i === step ? "font-bold text-ink" : "text-char")}>{s.short}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-8 overflow-x-clip">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div key={step} custom={dir} variants={{ in: (d: number) => ({ x: d * 48, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (d: number) => ({ x: d * -48, opacity: 0 }) }} initial="in" animate="on" exit="out" transition={{ duration: 0.28, ease: "easeOut" }}>
              <h2 ref={focusHeading} tabIndex={-1} className="title text-[clamp(1.8rem,3.6vw,2.9rem)] text-ink outline-none"><span className="sr-only">Step {step + 1} of {steps.length}. </span>{steps[step].title}</h2>

              {step === 0 && (
                <fieldset className="mt-7"><legend className="sr-only">Surf location</legend>
                  <p className="mb-6">Not sure? <Link href={quizLink.href} className="font-bold text-accent underline underline-offset-4">Answer four quick questions</Link> and we&rsquo;ll pick a beach for you.</p>
                  {(Object.keys(coasts) as Coast[]).map((c) => (
                    <div key={c} className="mb-8">
                      <p className="mb-3"><strong className="text-lg text-ink">{coasts[c].name}</strong>, usually best {coasts[c].season}</p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {locations.filter((l) => l.coast === c).map((l) => (
                          <label key={l.slug} className={cn(choice, "flex items-center gap-4 overflow-hidden pr-4", v.location === l.slug ? picked : unpicked)}>
                            <input type="radio" className="sr-only" name="location" value={l.slug} checked={v.location === l.slug} onChange={() => pickLocation(l.slug)} />
                            <span className="relative size-20 shrink-0"><Photo image={l.hero} sizes="80px" alt="" /></span>
                            <span className="min-w-0"><strong className="block text-lg leading-tight text-ink">{l.name}</strong><span className="block text-base leading-snug">{l.levelLabel}</span></span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                  <ErrorText>{errors.location?.message}</ErrorText>
                </fieldset>
              )}

              {step === 1 && (
                <fieldset className="mt-7"><legend className="sr-only">Lesson type</legend>
                  <p className="mb-5">Lessons we run in {location?.name}.</p>
                  <div className="grid gap-2.5">
                    {lessons.filter((l) => location?.lessons.includes(l.slug)).map((l) => (
                      <label key={l.slug} className={cn(choice, "grid gap-x-6 gap-y-1 p-5 sm:grid-cols-[1fr_auto]", v.lesson === l.slug ? picked : unpicked)}>
                        <input type="radio" className="sr-only" name="lesson" value={l.slug} checked={v.lesson === l.slug} onChange={() => pickLesson(l.slug)} />
                        <strong className="text-xl leading-tight text-ink">{l.name}</strong>
                        <span className="font-bold text-ink">{money(priceOf(l, prices).amount)} each {priceOf(l, prices).isSample && <SampleTag>Sample</SampleTag>}</span>
                        <span className="sm:col-span-2">{l.bestFor}</span>
                        <span className="flex flex-wrap items-center gap-x-5 text-base sm:col-span-2"><LevelWaves levels={l.levels} className="h-5 text-accent" /><span>{l.duration}</span><span>{l.groupSize}</span></span>
                      </label>
                    ))}
                  </div>
                  <ErrorText>{errors.lesson?.message}</ErrorText>
                </fieldset>
              )}

              {step === 2 && location && (
                <div className="mt-7 grid gap-10 xl:grid-cols-[1fr_15rem]">
                  <div role="group" aria-label="Lesson date">
                    <DatePicker value={v.date} seasonMonths={location.seasonMonths} month={month} closedReason={(d) => closureOn(closures, location.slug, d)?.reason} onChange={(d) => { setValue("date", d); clearErrors("date"); }} />
                    <ErrorText>{errors.date?.message}</ErrorText>
                    {v.date && !location.seasonMonths.includes(Number(v.date.slice(5, 7))) && <p className="mt-4 max-w-[30rem] border-l-4 border-sunset pl-4">{location.name} is usually best {location.seasonLabel}. You can still ask for this date, and we&rsquo;ll suggest another beach if it suits you better.</p>}
                  </div>
                  <fieldset><legend className="text-lg font-bold text-ink">Preferred time</legend>
                    <div className="mt-3 grid grid-cols-2 gap-2.5 xl:grid-cols-1">
                      {TIME_SLOTS.map((t) => (
                        <label key={t.value} className={cn(choice, "px-4 py-3", v.time === t.value ? picked : unpicked)}>
                          <input type="radio" className="sr-only" name="time" value={t.value} checked={v.time === t.value} onChange={() => { setValue("time", t.value); clearErrors("time"); }} />
                          <strong className="block text-ink">{t.label}</strong><span className="block text-base leading-snug">{t.detail}</span>
                        </label>
                      ))}
                    </div>
                    <ErrorText>{errors.time?.message}</ErrorText>
                  </fieldset>
                </div>
              )}

              {step === 3 && lesson && (
                <div className="mt-7 grid gap-10">
                  <div role="group" aria-labelledby="people-label">
                    <p id="people-label" className="text-lg font-bold text-ink">Number of people</p>
                    <p className="text-base">This lesson takes {lesson.minPeople} to {lesson.maxPeople}.</p>
                    <div className="mt-3 flex items-center gap-5">
                      <button type="button" aria-label="One person fewer" disabled={v.participants <= lesson.minPeople} onClick={() => setValue("participants", v.participants - 1)} className="grid size-14 place-items-center rounded-full bg-ink text-paper transition-opacity disabled:opacity-25"><Minus className="size-6" aria-hidden /></button>
                      <output aria-live="polite" className="display w-20 text-center text-6xl text-ink">{v.participants}</output>
                      <button type="button" aria-label="One person more" disabled={v.participants >= lesson.maxPeople} onClick={() => setValue("participants", v.participants + 1)} className="grid size-14 place-items-center rounded-full bg-ink text-paper transition-opacity disabled:opacity-25"><Plus className="size-6" aria-hidden /></button>
                    </div>
                    <ErrorText>{errors.participants?.message}</ErrorText>
                  </div>
                  <fieldset><legend className="text-lg font-bold text-ink">Surfing level</legend>
                    <p className="text-base">For a mixed group, choose the least experienced person.</p>
                    <div className="mt-3 grid gap-2.5">
                      {lesson.levels.map((l) => (
                        <label key={l} className={cn(choice, "flex items-center gap-5 px-5 py-4", v.level === l ? picked : unpicked)}>
                          <input type="radio" className="sr-only" name="level" value={l} checked={v.level === l} onChange={() => { setValue("level", l); clearErrors("level"); }} />
                          <LevelWaves levels={[l]} className="text-accent" />
                          <span><strong className="block text-ink">{levelText[l][0]}</strong><span className="block text-base leading-snug">{levelText[l][1]}</span></span>
                        </label>
                      ))}
                    </div>
                    <ErrorText>{errors.level?.message}</ErrorText>
                  </fieldset>
                </div>
              )}

              {step === 4 && (
                <div className="mt-7 grid max-w-[36rem] gap-6">
                  <Field id="name" label="Full name" error={errors.name?.message}>{(a) => <input {...a} {...register("name")} autoComplete="name" className={inputClass} />}</Field>
                  <Field id="email" label="Email" hint="We send our reply here." error={errors.email?.message}>{(a) => <input {...a} {...register("email")} type="email" autoComplete="email" inputMode="email" className={inputClass} />}</Field>
                  <Field id="phone" label="Phone or WhatsApp" hint="Include your country code." error={errors.phone?.message}>{(a) => <input {...a} {...register("phone")} type="tel" autoComplete="tel" className={inputClass} />}</Field>
                  <Field id="notes" label="Anything we should know? (optional)" hint="Children's ages, injuries, swimming ability, where you're staying." error={errors.notes?.message}>{(a) => <textarea {...a} {...register("notes")} rows={4} className={inputClass} />}</Field>
                  <div aria-hidden="true" className="absolute -left-[999rem]"><label>Website<input {...register("website")} tabIndex={-1} autoComplete="off" /></label></div>
                </div>
              )}

              {step === 5 && (
                <div className="mt-7">
                  <dl className="border-t-2 border-ink">
                    {([...summaryRows(v).map(([k, val], i) => [k, val, [0, 1, 2, 2, 3][i]]), ["Level", levelText[v.level as Level]?.[0], 3], ["Name", v.name, 4], ["Email", v.email, 4], ["Phone", v.phone, 4], ["Notes", v.notes || "None", 4]] as [string, string, number][]).map(([k, val, s]) => (
                      <div key={k} className="grid grid-cols-[4rem_1fr_auto] sm:grid-cols-[5.5rem_1fr_auto] items-baseline gap-x-3 border-b border-ink/20 py-3"><dt>{k}</dt><dd className="min-w-0 font-bold break-words text-ink">{val}</dd><dd><button type="button" onClick={() => goTo(s)} className="font-bold text-accent underline underline-offset-4">Change<span className="sr-only"> {k.toLowerCase()}</span></button></dd></div>
                    ))}
                  </dl>
                  <p className="mt-6 max-w-[56ch] border-l-4 border-sunset pl-5">This sends a request, not a confirmed booking. We&rsquo;ll check instructors, beach and forecast, then reply by email or WhatsApp.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <ErrorText>{serverError}</ErrorText>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          {step < steps.length - 1 ? (
            <Button type="submit">Continue</Button>
          ) : (
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? <><LoaderCircle className="size-5 animate-spin" aria-hidden />Sending request</> : <><Check className="size-5" aria-hidden />Send booking request</>}</Button>
          )}
          {step > 0 && <button type="button" onClick={() => goTo(step - 1)} className="px-3 py-3 font-bold text-ink"><span className="wave-link">Back</span></button>}
          {step > 0 && lesson && <p className="ml-auto font-bold text-ink lg:hidden">Estimate {money(priceOf(lesson, prices).amount * v.participants)}</p>}
        </div>
      </form>

      <aside aria-label="Booking summary" className="bg-ocean p-7 text-foam max-lg:hidden lg:sticky lg:top-28"><BookingSummary values={v} /></aside>
    </div>
  );
}
