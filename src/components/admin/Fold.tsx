"use client";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { linkClass } from "./ui";

/** Opens and closes only when someone clicks it, so a "saved" message inside is never folded away by the save itself. */
export function Fold({ label, startOpen, children }: { label: string; startOpen: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(startOpen);
  return <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}><summary className={cn(linkClass, "flex min-h-12 w-fit cursor-pointer items-center")}>{label}</summary>{children}</details>;
}
