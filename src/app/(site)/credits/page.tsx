import { images } from "@/data/images";
import { pageMetadata } from "@/lib/seo";
import type { SiteImage } from "@/types";

export const metadata = pageMetadata({ title: "Photo and map credits", description: "Credits and licences for the photographs, video and map data used on this site.", path: "/credits", image: images.mirissaBeach });

const videos = [
  { alt: "Waves around rocks at Mirissa", place: "Mirissa", credit: "Eslam Mohammed Abdelmaksoud", source: "https://www.pexels.com/video/32504502/" },
  { alt: "Surfers walking Weligama Beach", place: "Weligama", credit: "Igor Deshkin", source: "https://www.pexels.com/video/39381796/" },
  { alt: "Headland and reef near Mirissa", place: "Mirissa", credit: "Eslam Mohammed Abdelmaksoud", source: "https://www.pexels.com/video/32613871/" },
];

export default function CreditsPage() {
  const all = Object.values(images) as SiteImage[];
  return (
    <section className="wrap pt-36 pb-[clamp(4rem,8vw,8rem)]">
      <h1 className="title text-[clamp(2.2rem,5vw,4rem)] text-ink">Photo and map credits</h1>
      <p className="mt-5 max-w-[65ch]">Every photograph and clip was taken in Sri Lanka, according to its source. Images have been resized, and video has been trimmed and colour graded. Photos under CC BY-SA 4.0 can be reused under <a className="font-bold text-accent underline" href="https://creativecommons.org/licenses/by-sa/4.0/">the same licence</a>.</p>
      <h2 className="title mt-12 text-2xl text-ink">Photographs</h2>
      <ul className="mt-4 columns-1 gap-12 md:columns-2">
        {all.map((p) => <li key={p.source} className="mb-3 break-inside-avoid text-base"><a href={p.source} className="font-bold text-accent underline" rel="noopener noreferrer" target="_blank">{p.alt}</a>. {p.credit}, {p.license}.</li>)}
      </ul>
      <h2 className="title mt-12 text-2xl text-ink">Video</h2>
      <ul className="mt-4">{videos.map((v) => <li key={v.source} className="mb-3 text-base"><a href={v.source} className="font-bold text-accent underline" rel="noopener noreferrer" target="_blank">{v.alt}</a>. {v.credit}, Pexels licence.</li>)}</ul>
      <h2 className="title mt-12 text-2xl text-ink">Map</h2>
      <p className="mt-4 text-base">Coastline from <a className="font-bold text-accent underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, via geoBoundaries, under the Open Database License. Map library: Leaflet.</p>
      <h2 className="title mt-12 text-2xl text-ink">Surf forecast</h2>
      <p className="mt-4 text-base">Wave, wind, tide and water temperature data by <a className="font-bold text-accent underline" href="https://open-meteo.com/">Open-Meteo</a>, under <a className="font-bold text-accent underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We average the hours, round the numbers and add our own verdict.</p>
    </section>
  );
}
