import "server-only";
import { cache } from "react";
import { getRepository } from "@/lib/bookings/repository";
import type { SiteSettings } from "@/types";
import { defaultSettings } from "./shared";

/**
 * What the team has saved, on top of the defaults. If storage is unreachable while the site is being built, the build
 * carries on with the defaults. On a running site the error is thrown instead, so the last good page stays up.
 */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    return { ...defaultSettings, ...(await getRepository().getSettings()) };
  } catch (error) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn("Settings could not be read during the build, using defaults.", error);
    return defaultSettings;
  }
});
