import type { StaticImageData } from "next/image";

export interface SiteImage {
  src: StaticImageData;
  alt: string;
  /** Place named by the original source. */
  place: string;
  /** False when the source confirms Sri Lanka but not the specific beach. */
  exact: boolean;
  credit: string;
  license: string;
  source: string;
}

export type Level = "beginner" | "intermediate" | "advanced";
export type Coast = "south" | "east";

export interface Lesson {
  slug: string;
  name: string;
  /** "level" lessons form the progression; "format" lessons describe who you surf with. */
  kind: "level" | "format";
  levels: Level[];
  levelLabel: string;
  summary: string;
  intro: string;
  duration: string;
  groupSize: string;
  minPeople: number;
  maxPeople: number;
  /** Per person. isSample stays true until the business confirms real pricing. */
  price: { amount: number; isSample: boolean };
  learn: string[];
  session: { title: string; text: string }[];
  included: string[];
  equipment: string;
  bestFor: string;
  image: SiteImage;
  detailImage: SiteImage;
}

export interface SurfLocation {
  slug: string;
  name: string;
  coast: Coast;
  coords: { lat: number; lng: number };
  /** Compass direction the beach looks out to, in degrees. Tells onshore wind from offshore. Approximate. */
  faces: number;
  /** The shape of the bay takes much of the size out of the swell. */
  sheltered: boolean;
  tagline: string;
  summary: string;
  intro: string[];
  levels: Level[];
  levelLabel: string;
  waveType: string;
  seafloor: string;
  /** Months (1 to 12) when the spot is usually at its best. Edit as conditions change. */
  seasonMonths: number[];
  seasonLabel: string;
  seasonNote: string;
  conditions: { label: string; text: string }[];
  facilities: string[];
  lessons: string[];
  nearby: string[];
  hero: SiteImage;
  /** Shown when the hero is not a photo of this exact beach. */
  heroNote?: string;
  gallery: SiteImage[];
}

export interface Instructor {
  id: string;
  name: string;
  isPlaceholder: boolean;
  role: string;
  experience: string;
  speciality: string;
  languages: string;
  intro: string;
  image: SiteImage;
}

export interface Testimonial {
  id: string;
  isSample: boolean;
  name: string;
  country: string;
  review: string;
  rating: number;
  lesson: string;
  avatar?: SiteImage;
}

/** "suggested" means the team offered another time and the guest has not answered yet. */
export type BookingStatus = "requested" | "suggested" | "confirmed" | "declined" | "cancelled";
export type PaymentStatus = "not_required" | "pending" | "paid" | "refunded";

export interface BookingRecord {
  reference: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  location: string;
  lesson: string;
  date: string;
  time: string;
  participants: number;
  level: Level;
  name: string;
  email: string;
  phone: string;
  notes: string;
  estimate: { amount: number; currency: string; isSample: boolean };
  createdAt: string;
  /** Goes up with every change, so two people can never overwrite each other. */
  version: number;
  /** Secret part of the guest's own booking link. */
  token: string;
  suggestion: Suggestion | null;
  /** Private note for the team. Never shown to the guest. */
  note: string;
  events: BookingEvent[];
  /** Made up by "npm run demo:add". Can be removed in one go. */
  demo?: boolean;
}

export interface Suggestion { location: string; date: string; time: string; message: string }
export type Delivery = "sent" | "failed" | "off";
export type BookingEventType = "requested" | "confirmed" | "suggested" | "declined" | "cancelled" | "reopened" | "accepted" | "refused";
export interface BookingEvent {
  at: string;
  by: "team" | "guest";
  type: BookingEventType;
  message: string;
  /** What happened to the email about this change. Absent when no email was due. */
  delivery?: Delivery;
}

export interface ContactMessage { id: string; name: string; email: string; message: string; createdAt: string; done: boolean; demo?: boolean }

/** Days without lessons at one beach, or everywhere. Dates are inclusive, YYYY-MM-DD. */
export interface Closure { id: string; location: string; from: string; to: string; reason: string }
/** The team's own call for a beach today. It replaces the forecast verdict until midnight in Sri Lanka. */
export interface BeachReport { location: string; date: string; call: "good" | "fair" | "poor"; text: string; at: string }
export interface TeamMember { id: string; name: string; role: string; experience: string; speciality: string; languages: string; intro: string; photo: string | null }
export interface Review { id: string; name: string; country: string; review: string; rating: number; lesson: string }

export interface SiteSettings {
  contact: { whatsapp: string | null; email: string | null; address: string | null };
  social: { instagram: string | null; facebook: string | null };
  /** Confirmed price per person, by lesson. A lesson that is missing here shows its sample price. */
  prices: Record<string, number>;
  closures: Closure[];
  reports: BeachReport[];
  team: TeamMember[];
  reviews: Review[];
}
