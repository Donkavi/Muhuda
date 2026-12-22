/**
 * Business details. Everything set to null is still to be supplied by the business.
 * The site shows a clear "to be added" note in place of each missing detail.
 */
export const site = {
  name: "Muhuda",
  fullName: "Muhuda Surf",
  sinhala: "මුහුද",
  description:
    "Surf lessons and coaching with local instructors on Sri Lanka's south and east coasts, from first waves to advanced coaching.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  currency: "USD",
  contact: {
    /** International format, digits only, for example "94XXXXXXXXX". */
    whatsapp: null as string | null,
    email: null as string | null,
    address: null as string | null,
  },
  social: {
    /** Full profile URLs. */
    instagram: null as string | null,
    facebook: null as string | null,
  },
};

/** Without a business number this opens WhatsApp with the message ready and lets the sender pick a chat. */
export function whatsappLink(message: string) {
  const text = encodeURIComponent(message);
  return site.contact.whatsapp
    ? `https://wa.me/${site.contact.whatsapp}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

/** Without a business profile this opens the public Sri Lankan surf hashtag. */
export const instagram = site.social.instagram
  ? { href: site.social.instagram, label: "Follow us on Instagram" }
  : { href: "https://www.instagram.com/explore/tags/surfsrilanka/", label: "See #surfsrilanka on Instagram" };

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/lessons", label: "Surf lessons" },
  { href: "/locations", label: "Locations" },
  { href: "/about", label: "Our story" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];
