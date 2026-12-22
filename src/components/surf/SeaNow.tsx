"use client";
import { cn } from "@/lib/utils";
import type { Call, Conditions } from "@/lib/surf/verdict";
import { useSurf } from "./useSurf";
import { WaveToScale } from "./WaveToScale";

const CALL: Record<Call, string> = { good: "Good", fair: "With care", poor: "Skip it" };
const metres = (m: number) => `${m.toFixed(1)} m`;
const feet = (m: number) => `${Math.round(m * 3.281)} ft`;

/** Today's sea at one beach: a plain verdict first, the numbers behind it second. */
export function SeaNow({ slug, name }: { slug: string; name: string }) {
  const { data: c, failed, retry } = useSurf<Conditions>(`/api/surf?spot=${slug}`);

  return (
    <section aria-labelledby="sea-now" className="relative overflow-hidden bg-ocean text-foam">
      <div className="wrap relative z-10 pt-[clamp(3.5rem,7vw,7rem)]">
        <h2 id="sea-now" className="text-xl font-bold">The sea at {name}, right now</h2>
        <div aria-live="polite" className="min-h-[31rem] pb-9 sm:min-h-[27rem] lg:min-h-[26rem]">
          {!c && !failed && <p className="title mt-4 text-[clamp(2.1rem,5.4vw,4.8rem)] text-foam/60">Checking the swell</p>}
          {!c && failed && (
            <div>
              <p className="title mt-4 max-w-[18ch] text-[clamp(1.9rem,4.4vw,3.6rem)]">We can&rsquo;t reach the forecast just now</p>
              <p className="mt-4 max-w-[52ch]">The season guide below still applies, and we check the sea before every lesson.</p>
              <button type="button" onClick={retry} className="mt-6 min-h-12 rounded-full bg-foam px-6 font-bold text-ocean">Try again</button>
            </div>
          )}
          {c && (
            <div>
              <p className="title mt-4 max-w-[20ch] text-[clamp(2.1rem,5.4vw,4.8rem)] text-balance">{c.verdict.headline}</p>
              <p className="mt-4 text-lg">{c.verdict.from === "team" ? `Called by our team on the beach at ${c.verdict.at}.` : c.verdict.why}</p>
              <dl className="mt-9 grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
                <Fact label="Swell out at sea" value={metres(c.now.wave)} detail={`${feet(c.now.wave)}, a wave every ${c.now.period} seconds`} />
                <Fact label="Wind" value={`${c.now.wind} km/h`} detail={c.now.windText} />
                {c.tide && <Fact label="Tide" value={c.tide.rising ? "Rising" : "Falling"} detail={c.tide.next.map((t) => `${t.kind === "high" ? "High" : "Low"} about ${t.time}`).join(", ")} />}
                {c.now.temp !== null && <Fact label="Water" value={`${c.now.temp}°C`} detail={`${Math.round(c.now.temp * 1.8 + 32)}°F`} />}
              </dl>
            </div>
          )}
        </div>
      </div>

      {c && (
        <>
          <div className="wrap relative z-10">
            <ol aria-label="What’s next" className="grid grid-cols-2 border-t border-foam/25 lg:grid-cols-4">
              {c.parts.map((p) => (
                <li key={p.day + p.label} className="py-5 pr-5">
                  <p className="text-base text-foam/85">{p.day}, {p.label.toLowerCase()}</p>
                  <p className="mt-1 flex items-center gap-2.5 text-xl font-bold"><span aria-hidden className={cn("size-3.5 shrink-0 rounded-full border-2", p.call === "good" ? "border-sunset bg-sunset" : p.call === "fair" ? "border-sunset bg-[linear-gradient(to_top,var(--color-sunset)_50%,transparent_50%)]" : "border-foam/60")} />{CALL[p.call]}</p>
                  <p className="text-base">{metres(p.wave)}, {p.wind.toLowerCase()}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative -mt-2 -mb-px"><WaveToScale height={c.now.wave} period={c.now.period} /></div>
        </>
      )}
      <div className="bg-sand text-char"><p className="wrap py-4 text-base">{c && "The wave is drawn to scale beside a 2.4 m board. Size at the beach is usually smaller, and tide times are approximate. "}This is a forecast, not a safety check: ask your instructor before you paddle out. Data by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="font-bold text-accent underline underline-offset-4">Open-Meteo</a> (CC BY 4.0), simplified.</p></div>
    </section>
  );
}

function Fact({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <div><dt className="text-base text-foam/85">{label}</dt><dd><span className="title block text-[clamp(1.7rem,2.6vw,2.4rem)]">{value}</span><span className="mt-1 block text-base leading-snug">{detail}</span></dd></div>;
}
