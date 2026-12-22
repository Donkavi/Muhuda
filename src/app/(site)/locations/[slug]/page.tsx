import Link from "next/link";
import { notFound } from "next/navigation";
import { LevelWaves } from "@/components/brand/LevelWaves";
import { BookingCTA } from "@/components/home/BookingCTA";
import { SurfMap } from "@/components/home/SurfMap";
import { PageHero } from "@/components/layout/PageHero";
import { PhotoWall } from "@/components/pages/PhotoWall";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo } from "@/components/ui/Photo";
import { SeaNow } from "@/components/surf/SeaNow";
import { SampleTag } from "@/components/ui/SampleTag";
import { getLesson } from "@/data/lessons";
import { getLocation, locations } from "@/data/locations";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";
import { forecastMode } from "@/lib/surf/forecast";
import { getSettings } from "@/lib/settings/server";
import { withPrices } from "@/lib/settings/shared";
import { cn, money, MONTHS } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => locations.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const loc = getLocation((await params).slug);
  if (!loc) return {};
  return pageMetadata({ title: `${loc.name} surf lessons and surf guide`, description: `${loc.summary} Best season: ${loc.seasonLabel}. Level: ${loc.levelLabel}.`, path: `/locations/${loc.slug}`, image: loc.hero });
}

export default async function LocationPage({ params }: Props) {
  const loc = getLocation((await params).slug);
  if (!loc) notFound();
  const { prices } = await getSettings();
  const offered = withPrices(loc.lessons.map(getLesson).filter((l) => l !== undefined), prices);
  const nearby = loc.nearby.map(getLocation).filter((l) => l !== undefined);
  const words = loc.name.toUpperCase().split(" ");

  return (
    <>
      <PageHero tall image={loc.hero} note={loc.heroNote} lines={words.map((w, i) => ({ text: w, width: words.length > 1 && i === 0 ? 72 : w.length > 7 ? 84 : 108 }))}>
        <p className="text-2xl leading-snug">{loc.tagline}</p>
      </PageHero>

      <section className="wrap grid gap-x-20 gap-y-12 py-[clamp(4rem,8vw,8rem)] lg:grid-cols-[1.25fr_1fr]">
        <div>
          <p className="text-[clamp(1.5rem,2.7vw,2.25rem)] leading-snug text-ink">{loc.intro[0]}</p>
          <p className="mt-6 max-w-[60ch] text-xl leading-normal">{loc.intro[1]}</p>
        </div>
        <dl className="grid content-start border-t-2 border-ink">
          {[
            ["Suits", <span key="s" className="flex items-center gap-3"><LevelWaves levels={loc.levels} className="text-accent" />{loc.levelLabel}</span>],
            ["Wave", loc.waveType],
            ["Seafloor", loc.seafloor],
            ["Season", loc.seasonLabel],
          ].map(([k, v]) => (
            <div key={k as string} className="grid grid-cols-[6.5rem_1fr] border-b border-ink/20 py-3.5"><dt>{k}</dt><dd className="font-bold text-ink">{v}</dd></div>
          ))}
        </dl>
      </section>

      {forecastMode() !== "off" && <SeaNow slug={loc.slug} name={loc.name} />}

      <section aria-labelledby="conditions" className="bg-sand py-[clamp(4rem,8vw,8rem)]">
        <div className="wrap">
          <h2 id="conditions" className="title text-[clamp(1.9rem,4vw,3.4rem)] text-ink">When to come, and what to expect</h2>
          <ol aria-label="Best months" className="mt-10 grid grid-cols-12 items-end gap-1 sm:gap-2">
            {MONTHS.map((m, i) => {
              const on = loc.seasonMonths.includes(i + 1);
              return (
                <li key={m} className="text-center">
                  <span aria-hidden className={cn("block rounded-t-full", on ? "h-24 bg-teal sm:h-36" : "h-6 bg-ink/15 sm:h-9")} />
                  <span className={cn("mt-2 block text-[0.9375rem]", on && "font-bold text-ink")}><span aria-hidden className="sm:hidden">{m[0]}</span><span aria-hidden className="max-sm:hidden">{m.slice(0, 3)}</span><span className="sr-only">{m}: {on ? "usually good" : "off season"}</span></span>
                </li>
              );
            })}
          </ol>
          <p className="mt-6 max-w-[60ch]"><strong className="text-ink">Usually best {loc.seasonLabel}.</strong> {loc.seasonNote} This is a general guide. We check the live forecast before every session.</p>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {loc.conditions.map((c) => <div key={c.label}><h3 className="title text-2xl text-ink">{c.label}</h3><p className="mt-2">{c.text}</p></div>)}
          </div>
          <div className="mt-12 border-t border-ink/25 pt-6">
            <h3 className="text-xl font-bold text-ink">Around the beach</h3>
            <ul className="mt-2 flex flex-wrap gap-x-10 gap-y-1">{loc.facilities.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="lessons-here" className="wrap py-[clamp(4rem,8vw,8rem)]">
        <h2 id="lessons-here" className="title text-[clamp(1.9rem,4vw,3.4rem)] text-ink">Lessons in {loc.name}</h2>
        <ul className="mt-8">
          {offered.map((l) => (
            <li key={l.slug} className="group relative grid items-center gap-x-8 gap-y-2 border-t border-ink/20 py-5 last:border-b sm:grid-cols-[7rem_1fr_auto]">
              <span className="relative hidden aspect-[4/3] overflow-hidden sm:block"><Photo image={l.image} sizes="7rem" className="transition-transform duration-700 group-hover:scale-110" alt="" /></span>
              <div><h3 className="title text-2xl text-ink">{l.name}</h3><p className="mt-1">{l.duration}, {l.groupSize.toLowerCase()}</p></div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-bold"><span className="text-ink">{money(l.price.amount)} {l.price.isSample && <SampleTag>Sample price</SampleTag>}</span>
                <Link href={`/booking?location=${loc.slug}&lesson=${l.slug}`} className="text-accent after:absolute after:inset-0"><span className="wave-link">Book<span className="sr-only"> {l.name} in {loc.name}</span></span></Link></div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="photos" className="pb-[clamp(4rem,8vw,8rem)]">
        <h2 id="photos" className="wrap title mb-8 text-[clamp(1.9rem,4vw,3.4rem)] text-ink">Take a look around</h2>
        <PhotoWall photos={loc.gallery} />
      </section>

      <section aria-labelledby="map" className="bg-ocean py-[clamp(4rem,8vw,8rem)] text-foam">
        <div className="wrap"><h2 id="map" className="title mb-8 text-[clamp(1.9rem,4vw,3.4rem)]">Find it on the map</h2><SurfMap focus={loc.slug} /></div>
      </section>

      <section aria-labelledby="nearby" className="wrap py-[clamp(4rem,8vw,8rem)]">
        <h2 id="nearby" className="title text-[clamp(1.9rem,4vw,3.4rem)] text-ink">Nearby surf</h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {nearby.map((n, i) => (
            <li key={n.slug} className="group relative">
              <ImageReveal className="aspect-[4/3]" delay={i * 110}><div className="absolute inset-0 transition-transform duration-[1.2s] ease-swell group-hover:scale-105"><Photo image={n.hero} sizes="(max-width: 768px) 92vw, 30vw" alt="" /></div></ImageReveal>
              <h3 className="title mt-4 text-2xl text-ink"><Link href={`/locations/${n.slug}`} className="after:absolute after:inset-0"><span className="wave-link">{n.name}</span></Link></h3>
              <p className="mt-2">{n.tagline}</p>
            </li>
          ))}
        </ul>
      </section>

      <BookingCTA image={loc.hero} href={`/booking?location=${loc.slug}`} lines={[{ text: "SURF", width: 120 }, ...words.map((w, i) => ({ text: i === words.length - 1 ? `${w}.` : w, width: 74 }))]} text="Send a request with your dates. We'll check the forecast and get back to you." />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TouristAttraction", name: `${loc.name} surf spot`, description: loc.summary, url: `${site.url}/locations/${loc.slug}`, image: `${site.url}${loc.hero.src.src}`, geo: { "@type": "GeoCoordinates", latitude: loc.coords.lat, longitude: loc.coords.lng }, address: { "@type": "PostalAddress", addressCountry: "LK", addressLocality: loc.name } }} />
    </>
  );
}
