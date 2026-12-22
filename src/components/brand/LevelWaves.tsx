import type { Level } from "@/types";
import { cn } from "@/lib/utils";

const ORDER: Level[] = ["beginner", "intermediate", "advanced"];

/** Three waves of growing height. Filled waves mark the levels that suit the spot or lesson. */
export function LevelWaves({ levels, className }: { levels: Level[]; className?: string }) {
  return (
    <svg viewBox="0 0 66 24" className={cn("h-6 w-auto shrink-0", className)} aria-hidden="true">
      {ORDER.map((level, i) => {
        const h = 10 + i * 6;
        const x = i * 22;
        const on = levels.includes(level);
        return (
          <path
            key={level}
            d={`M${x + 1} 23C${x + 2} ${23 - h * 0.5} ${x + 5} ${23 - h} ${x + 11} ${23 - h}c4.500 0 7 2.600 7 5.600 0 2.200-1.500 3.700-3.500 3.700 0-2.200-1.300-3.600-3-3.600-3 0-3.500 ${h * 0.4} -1.500 ${h - 5.7}Z`}
            fill="currentColor"
            opacity={on ? 1 : 0.24}
          />
        );
      })}
    </svg>
  );
}
