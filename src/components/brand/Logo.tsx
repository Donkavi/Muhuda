import { cn } from "@/lib/utils";

/** Two waves breaking side by side. Together they draw the letter M. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 84 58" className={cn("h-8 w-auto", className)} fill="currentColor" aria-hidden="true">
      <path d="M1 56C3 28 14 4 31 4c9 0 14.500 6 14.500 13.200 0 5-3.300 8.600-7.700 8.600.6-5.600-2.600-9-6.600-9C22.500 16.800 20 36 27 56Z" />
      <path d="M36 56C38 28 49 4 65.500 4 76 4 83 11.500 83 21.500c0 7.300-4.700 12.500-10.700 12.500-4.600 0-7.300-3-6.800-6.400 4.200.5 6.500-1.700 6.500-5 0-3.400-2.600-5.800-6.300-5.800C57 16.800 54.500 36 61.500 56Z" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-7" />
      <span className="font-display text-[1.6rem] leading-none font-extrabold tracking-[-0.035em] [font-stretch:118%]">muhuda</span>
    </span>
  );
}
