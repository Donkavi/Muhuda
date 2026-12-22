import { SiteShell } from "@/components/layout/SiteShell";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { images } from "@/data/images";

export const metadata = { title: "Page not found", description: "This page does not exist. Find surf lessons and surf spots in Sri Lanka from the home page." };

export default function NotFound() {
  return (
    <SiteShell>
    <PageHero tall image={images.weligamaFloating} lines={[{ text: "NOTHING", width: 72 }, { text: "OUT", width: 100 }, { text: "HERE.", width: 100 }]}>
      <p>This page doesn&rsquo;t exist, or it has drifted off. Head back to shore, or pick a surf spot.</p>
      <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/">Back to home</ButtonLink><ButtonLink href="/locations" variant="outline">See locations</ButtonLink></div>
    </PageHero>
    </SiteShell>
  );
}
