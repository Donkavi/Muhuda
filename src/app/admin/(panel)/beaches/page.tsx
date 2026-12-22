import Link from "next/link";
import { addClosure, clearReport, removeClosure, saveReport } from "@/app/admin/actions";
import { ActionForm, SaveButton } from "@/components/admin/ActionForm";
import { labelClass, linkClass, PageTitle, Panel, shortDate } from "@/components/admin/ui";
import { inputClass } from "@/components/booking/Field";
import { locations } from "@/data/locations";
import { requireAdmin } from "@/lib/admin/session";
import { placeName } from "@/lib/bookings/letters";
import { listBookings } from "@/lib/bookings/service";
import { getSettings } from "@/lib/settings/server";
import { closureOn, EVERYWHERE } from "@/lib/settings/shared";
import { conditionsNow, forecastMode, getForecast } from "@/lib/surf/forecast";
import { cn, todayInSriLanka } from "@/lib/utils";

export const metadata = { title: "Beaches" };

const CALLS = [["good", "Good"], ["fair", "With care"], ["poor", "Skip it"]] as const;

export default async function BeachesPage() {
  await requireAdmin();
  const today = todayInSriLanka();
  const [{ closures, reports }, forecast, bookings] = await Promise.all([getSettings(), getForecast(), listBookings()]);
  const month = Number(today.slice(5, 7));
  const beaches = locations.toSorted((a, b) => Number(b.seasonMonths.includes(month)) - Number(a.seasonMonths.includes(month)));
  const coming = closures.filter((c) => c.to >= today);
  const clash = (c: (typeof closures)[number]) => bookings.filter((b) => ["requested", "suggested", "confirmed"].includes(b.status) && closureOn([c], b.location, b.date)).length;
  const input = cn(inputClass, "mt-1.5");

  return (
    <>
      <PageTitle>Beaches</PageTitle>

      <Panel id="closed" title="Closed days" note="Guests can’t choose these days. Bookings you already have stay as they are, so tell those guests yourself.">
        {coming.length > 0 && (
          <ul className="mb-7 border-t-2 border-ink/15">
            {coming.map((c) => {
              const n = clash(c);
              return (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b-2 border-ink/15 py-3">
                  <p><strong className="block text-lg text-ink">{c.location === EVERYWHERE ? "All beaches" : placeName(c.location)}, {shortDate(c.from)}{c.to !== c.from && ` to ${shortDate(c.to)}`}</strong>{c.reason && <span className="block">{c.reason}</span>}{n > 0 && <Link href={`/admin/calendar?month=${c.from.slice(0, 7)}`} className="block font-bold text-danger underline underline-offset-4">{n} open {n === 1 ? "booking falls" : "bookings fall"} on these days</Link>}</p>
                  <ActionForm action={removeClosure}><input type="hidden" name="id" value={c.id} /><SaveButton look="quiet">Open again<span className="sr-only">, {placeName(c.location)} {shortDate(c.from)}</span></SaveButton></ActionForm>
                </li>
              );
            })}
          </ul>
        )}
        <ActionForm action={addClosure} clearWhenDone className="grid max-w-[44rem] gap-5 sm:grid-cols-2">
          <div><label htmlFor="c-place" className={labelClass}>Where</label><select id="c-place" name="location" className={input}><option value={EVERYWHERE}>All beaches</option>{locations.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}</select></div>
          <div><label htmlFor="c-reason" className={labelClass}>Reason guests see <span className="font-normal">(optional)</span></label><input id="c-reason" name="reason" maxLength={60} placeholder="Public holiday" className={input} /></div>
          <div><label htmlFor="c-from" className={labelClass}>First day</label><input id="c-from" name="from" type="date" min={today} required className={input} /></div>
          <div><label htmlFor="c-to" className={labelClass}>Last day <span className="font-normal">(empty for one day)</span></label><input id="c-to" name="to" type="date" min={today} className={input} /></div>
          <div className="sm:col-span-2"><SaveButton>Close these days</SaveButton></div>
        </ActionForm>
      </Panel>

      <Panel title="Today’s conditions" note={forecastMode() === "off" ? <>Live conditions are switched off on the website until a forecast key is added. See <Link href="/admin/setup" className={linkClass}>Set-up</Link>.</> : "Each beach page shows the forecast. If you can see something different from the sand, say so here. Your words replace the forecast until midnight."}>
        {forecastMode() !== "off" && (
          <ul className="border-t-2 border-ink/15">
            {beaches.map((l) => {
              const own = reports.find((r) => r.location === l.slug && r.date === today);
              const c = conditionsNow(l, forecast, own);
              return (
                <li key={l.slug} className="border-b-2 border-ink/15 py-4">
                  <p className="text-lg"><strong className="text-ink">{l.name}.</strong> {own ? own.text : c?.verdict.headline ?? "No forecast just now"}{own && <span className="font-bold text-accent"> (your call)</span>}</p>
                  {c && <p className="text-base">{c.now.wave.toFixed(1)} m every {c.now.period} s, wind {c.now.wind} km/h, {c.now.windText.toLowerCase()}</p>}
                  <div className="flex flex-wrap items-start gap-x-8">
                    <details className="min-w-0 flex-1">
                      <summary className="flex min-h-12 w-fit cursor-pointer items-center font-bold text-accent underline underline-offset-4">{own ? "Change your call" : "Make your own call"}<span className="sr-only"> for {l.name}</span></summary>
                      <ActionForm action={saveReport} className="max-w-[36rem] pt-2 pb-3">
                        <input type="hidden" name="location" value={l.slug} />
                        <fieldset><legend className={labelClass}>How does it look?</legend><div className="mt-2 flex flex-wrap gap-2.5">{CALLS.map(([v, t]) => <label key={v} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-2 border-ink/25 px-4 font-bold text-ink has-checked:border-ink has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-sunset"><input type="radio" name="call" value={v} required defaultChecked={own?.call === v} className="sr-only" />{t}</label>)}</div></fieldset>
                        <label htmlFor={`t-${l.slug}`} className={cn(labelClass, "mt-4")}>What guests read</label>
                        <input id={`t-${l.slug}`} name="text" required minLength={5} maxLength={90} defaultValue={own?.text} placeholder="Clean and small, great for first lessons" className={input} />
                        <SaveButton className="mt-4">Show on the website</SaveButton>
                      </ActionForm>
                    </details>
                    {own && <ActionForm action={clearReport}><input type="hidden" name="location" value={l.slug} /><SaveButton look="quiet">Use the forecast</SaveButton></ActionForm>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </>
  );
}
