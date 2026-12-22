import type { Metadata, Viewport } from "next";
import { Archivo, Yaldevi } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PageTransition } from "@/components/layout/PageTransition";
import { JsonLd } from "@/components/ui/JsonLd";
import { images } from "@/data/images";
import { site } from "@/data/site";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], display: "swap" });
const yaldevi = Yaldevi({ variable: "--font-yaldevi", subsets: ["latin"], display: "swap" });

const title = "Muhuda Surf | Surf lessons in Sri Lanka";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s | Muhuda Surf" },
  description: site.description,
  openGraph: {
    title, description: site.description, siteName: site.fullName, type: "website", locale: "en_GB", url: "/",
    images: [{ url: images.weligamaBayAerial.src.src, width: images.weligamaBayAerial.src.width, height: images.weligamaBayAerial.src.height, alt: images.weligamaBayAerial.alt }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#073B4C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${yaldevi.variable} antialiased`} data-scroll-behavior="smooth">
      <body>
        <noscript><style>{".tide{clip-path:none!important}.tide-inner{transform:none!important}.swell-l{opacity:1!important}"}</style></noscript>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:bg-foam focus:px-4 focus:py-2 focus:text-ocean">Skip to content</a>
        <Navbar />
        <PageTransition>{children}</PageTransition>
        <Footer />
        <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: site.fullName, url: site.url, description: site.description, logo: `${site.url}/icon.svg` }} />
      </body>
    </html>
  );
}
