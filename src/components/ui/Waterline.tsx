import { cn } from "@/lib/utils";

const A = "M0 46C120 20 240 20 360 42S600 68 720 46 960 20 1080 42 1320 68 1440 46V100H0Z";
const B = "M0 34C160 60 300 58 480 36S820 14 960 36 1300 58 1440 34V100H0Z";

/** A slow moving water surface that joins two sections. Colour comes from the text colour. */
export function Waterline({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 h-[clamp(2.5rem,7vw,6.5rem)] overflow-hidden", flip ? "top-0 -translate-y-px rotate-180" : "bottom-0 translate-y-px", className)}>
      {[B, A].map((d, n) => (
        <svg key={d} viewBox="0 0 2880 100" preserveAspectRatio="none" className={cn("absolute inset-y-0 left-0 h-full w-[200%]", n ? "water-a" : "water-b")}>
          <g fill="currentColor" opacity={n ? 1 : 0.45}>
            <path d={d} />
            <path d={d} transform="translate(1440 0)" />
          </g>
        </svg>
      ))}
    </div>
  );
}
