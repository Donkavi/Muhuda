"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { Closure } from "@/types";

/** The settings that interactive parts of the public site need. Never put private data here. */
export interface PublicSettings { prices: Record<string, number>; closures: Closure[]; whatsapp: string | null }

const Context = createContext<PublicSettings>({ prices: {}, closures: [], whatsapp: null });
export const useSite = () => useContext(Context);

export function SiteProvider({ value, children }: { value: PublicSettings; children: ReactNode }) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
