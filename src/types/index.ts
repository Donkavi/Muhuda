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

export type BookingStatus = "requested" | "confirmed" | "declined" | "cancelled";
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
}
