"use client";
import { useSyncExternalStore } from "react";

const never = () => () => {};

/** The visitor's current month (1 to 12), or null while rendering on the server. */
export const useCurrentMonth = () =>
  useSyncExternalStore<number | null>(never, () => new Date().getMonth() + 1, () => null);
