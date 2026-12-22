"use client";
import { useInView } from "framer-motion";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Uncovers its children behind a rising waterline the first time they scroll into view. */
export function ImageReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.15 });
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <div className={cn("tide absolute inset-0", seen && "is-in")} style={{ "--delay": `${delay}ms` } as CSSProperties}>
        <div className="tide-inner absolute inset-0">{children}</div>
      </div>
    </div>
  );
}
