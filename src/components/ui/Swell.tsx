"use client";
import { useInView } from "framer-motion";
import { useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface SwellLine {
  text: string;
  /** Resting letter width, from 62 (narrow) to 125 (wide). */
  width?: number;
  className?: string;
}

/**
 * Display heading whose letters widen and settle as if a wave passed through them.
 * The heading keeps one plain accessible name; the split letters are hidden from assistive tech.
 */
export function Swell({
  as: Tag = "h2",
  lines,
  className,
  immediate = false,
  delay = 0,
  decorative = false,
}: {
  as?: "h1" | "h2" | "h3" | "span";
  lines: SwellLine[];
  className?: string;
  immediate?: boolean;
  delay?: number;
  /** Set when a parent element already provides the readable text. */
  decorative?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const label = lines.map((l) => l.text).join(" ");
  const offsets = lines.map((_, n) => lines.slice(0, n).reduce((sum, l) => sum + l.text.length, 0));

  return (
    <Tag ref={ref} className={cn("display swell block", (seen || immediate) && "is-in", className)} style={{ "--delay": `${delay}ms` } as CSSProperties}>
      {!decorative && <span className="sr-only">{label}</span>}
      {lines.map((line, n) => {
        const words = line.text.split(" ");
        return (
          <span key={n} aria-hidden="true" className={cn("swell-line", line.className)} style={{ "--rest": `${line.width ?? 100}%` } as CSSProperties}>
            {words.map((word, w) => {
              const start = offsets[n] + words.slice(0, w).reduce((s, x) => s + x.length + 1, 0);
              return (
                <span key={w}>
                  <span className="swell-word">
                    {[...word].map((ch, c) => (
                      <span key={c} className="swell-l" style={{ "--i": start + c } as CSSProperties}>{ch}</span>
                    ))}
                  </span>
                  {w < words.length - 1 && " "}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
