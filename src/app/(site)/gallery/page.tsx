import { InstagramIcon } from "@/components/brand/SocialIcons";
import { BookingCTA } from "@/components/home/BookingCTA";
import { PageHero } from "@/components/layout/PageHero";
import { GalleryBrowser, type GalleryGroup } from "@/components/pages/GalleryBrowser";
import { ButtonAnchor } from "@/components/ui/Button";
import { images as i } from "@/data/images";
import { instagramLink } from "@/data/site";
import { getSettings } from "@/lib/settings/server";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Sri Lanka surf and beach photo gallery",
  description: "Real photographs of surfing, beaches and coastal life in Weligama, Ahangama, Mirissa, Hiriketiya and Arugam Bay, Sri Lanka.",
  path: "/gallery",
  image: i.ahangamaSunsetRide,
});

const surfing = [i.ahangamaRide, i.surfSolo, i.ahangamaKickout, i.ahangamaSunsetRide, i.panamaBeach1, i.kidSurf, i.weligamaFloating, i.galleLineup, i.ahangamaSunsetSmall];
const beaches = [i.hiriketiyaBay, i.mirissaPalms, i.arugamAerial, i.mirissaCove, i.arugamWalk, i.weligamaBayAerial, i.hikkaduwaHammock, i.hiriketiyaTop, i.mirissaDusk, i.arugamPalms, i.unawatunaWave, i.ahangamaBeach];
const life = [i.streetBoards, i.boardsRow, i.weligamaFlag, i.boardsDog, i.ahangamaLesson, i.busSouthCoast, i.weligamaTwoSurfers, i.surfRescue, i.arugamNets, i.unawatunaLeap, i.boardsPalm, i.arugamDogs, i.weligamaBoatSunset];
const mixed = Array.from({ length: 13 }, (_, n) => [surfing[n], beaches[n], life[n]]).flat().filter(Boolean);

const groups: GalleryGroup[] = [
  { label: "Everything", photos: mixed },
  { label: "Surfing", photos: surfing },
  { label: "Beaches", photos: beaches },
  { label: "Surf life", photos: life },
];

export default async function GalleryPage() {
  const instagram = instagramLink((await getSettings()).social.instagram);
  return (
    <>
      <PageHero image={i.ahangamaSunsetRide} imageClassName="object-[50%_62%]" lines={[{ text: "NO FILTER", width: 74 }, { text: "NEEDED.", width: 118 }]}>
        <p>Every photo here was taken in Sri Lanka. Tap one to see where.</p>
      </PageHero>
      <section aria-label="Photos" className="py-[clamp(3.5rem,7vw,7rem)]"><GalleryBrowser groups={groups} /></section>
      <div className="wrap flex flex-wrap items-center justify-between gap-6 pb-[clamp(4rem,8vw,8rem)]">
        <h2 className="title text-[clamp(1.8rem,3.4vw,3rem)] text-ink">More from the water</h2>
        <ButtonAnchor href={instagram.href} variant="ocean"><InstagramIcon />{instagram.label}</ButtonAnchor>
      </div>
      <BookingCTA image={i.weligamaSurferSunset} lines={[{ text: "GET IN THE", width: 72 }, { text: "PICTURE.", width: 116 }]} />
    </>
  );
}
