/**
 * Business details. Contact and social links are filled in from the admin area (Website), which overrides
 * the values here. While something is missing, the site shows a clear "to be added" note in its place.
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
export function whatsappLink(message: string, number: string | null) {
  const text = encodeURIComponent(message);
  return number ? `https://wa.me/${number}?text=${text}` : `https://wa.me/?text=${text}`;
}

/** Without a business profile this opens the public Sri Lankan surf hashtag. */
export const instagramLink = (profile: string | null) =>
  profile
    ? { href: profile, label: "Follow us on Instagram" }
    : { href: "https://www.instagram.com/explore/tags/surfsrilanka/", label: "See #surfsrilanka on Instagram" };

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/lessons", label: "Surf lessons" },
  { href: "/locations", label: "Locations" },
  { href: "/about", label: "Our story" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export const quizLink = { href: "/find-my-wave", label: "Find my wave" };
export const trainerLink = { href: "/pop-up-trainer", label: "Pop-up trainer" };
