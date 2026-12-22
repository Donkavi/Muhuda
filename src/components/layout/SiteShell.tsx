import type { ReactNode } from "react";
import { SiteProvider } from "@/components/SiteProvider";
import { JsonLd } from "@/components/ui/JsonLd";
import { site } from "@/data/site";
import { getSettings } from "@/lib/settings/server";
import { skyScript } from "@/lib/sky";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { PageTransition } from "./PageTransition";

/** Everything around a public page: sky colours, header, page transition and footer. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const { prices, closures, contact } = await getSettings();
  return (
    <SiteProvider value={{ prices, closures, whatsapp: contact.whatsapp }}>
      <script dangerouslySetInnerHTML={{ __html: skyScript }} />
      <noscript><style>{".tide{clip-path:none!important}.tide-inner{transform:none!important}.swell-l{opacity:1!important}"}</style></noscript>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:bg-paper focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <Navbar />
      <PageTransition>{children}</PageTransition>
      <Footer />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: site.fullName, url: site.url, description: site.description, logo: `${site.url}/icon.svg` }} />
    </SiteProvider>
  );
}
