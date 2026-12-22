import type { ReactNode } from "react";
import { cn, fitLines } from "@/lib/utils";
import { Swell, type SwellLine } from "./Swell";

export function SectionHeading({ lines, children, className, size = "lg" }: { lines: SwellLine[]; children?: ReactNode; className?: string; size?: "lg" | "md" }) {
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] lg:items-end", className)}>
      <div className="@container" style={fitLines(lines)}><Swell lines={lines} className={size === "lg" ? "text-[min(clamp(2.6rem,6.9vw,6.4rem),100cqw/var(--em))]" : "text-[min(clamp(2.4rem,6vw,5.4rem),100cqw/var(--em))]"} /></div>
      {children && <div className="max-w-[42ch] text-xl leading-normal lg:pb-2">{children}</div>}
    </div>
  );
}
