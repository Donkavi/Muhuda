import { cn } from "@/lib/utils";

/** Marks content that must be replaced with real business information before launch. */
export function SampleTag({ children = "Sample", className }: { children?: string; className?: string }) {
  return <span className={cn("inline-block rounded-sm border border-dashed border-current px-1.5 py-px align-middle text-[0.8125rem] leading-snug font-medium", className)}>{children}</span>;
}
