import type { Metadata, Viewport } from "next";
import { Archivo, Yaldevi } from "next/font/google";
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

/** Shared by the public site and the admin area. The public chrome is in SiteShell. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${yaldevi.variable} antialiased`} suppressHydrationWarning data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
