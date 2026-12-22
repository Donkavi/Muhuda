import { site } from "@/data/site";
import type { Closure, Lesson, SiteSettings } from "@/types";

export const EVERYWHERE = "all";

export const defaultSettings: SiteSettings = {
  contact: site.contact, social: site.social, prices: {}, closures: [], reports: [], team: [], reviews: [],
};

/** The confirmed price if the team has set one, otherwise the sample. */
export const priceOf = (lesson: Lesson, prices: Record<string, number>): Lesson["price"] =>
  prices[lesson.slug] === undefined ? lesson.price : { amount: prices[lesson.slug], isSample: false };

export const withPrices = (lessons: Lesson[], prices: Record<string, number>) => lessons.map((l) => ({ ...l, price: priceOf(l, prices) }));

/** The closure that rules out a date at a beach, if there is one. */
export const closureOn = (closures: Closure[], location: string, date: string) =>
  closures.find((c) => (c.location === EVERYWHERE || c.location === location) && c.from <= date && date <= c.to);
