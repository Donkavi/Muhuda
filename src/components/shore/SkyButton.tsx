"use client";
import { Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { Popover } from "radix-ui";
import { chooseSky, useSky, type SkyChoice } from "@/lib/use-sky";
import { clock, type SkyNow, type SkyPhase } from "@/lib/sky";
import { cn } from "@/lib/utils";

const ICONS = { dawn: Sunrise, day: Sun, dusk: Sunset, night: Moon };
const NAMES: Record<SkyPhase, string> = { dawn: "Dawn", day: "Day", dusk: "Sunset", night: "Night" };
const LINES: Record<SkyPhase, string> = {
  dawn: "First light. The line-up is glassy.",
  day: "Sun’s up. Time for sunscreen.",
  dusk: "Golden hour. One more wave.",
  night: "Dark on the beach. See you at sunrise.",
};
const CHOICES: SkyChoice[] = ["auto", "dawn", "day", "dusk", "night"];

/** The sun's real path today, with the sun where it is right now. */
function SunPath({ sky }: { sky: SkyNow }) {
  const up = sky.now >= sky.sunrise && sky.now <= sky.sunset;
  const t = up ? (sky.now - sky.sunrise) / (sky.sunset - sky.sunrise) : ((sky.now - sky.sunset + 1440) % 1440) / (1440 - sky.sunset + sky.sunrise);
  const angle = Math.PI * (1 - t);
  const x = 120 + Math.cos(up ? angle : Math.PI - angle) * 92;
  const y = up ? 82 - Math.sin(angle) * 66 : 82 + Math.sin(angle) * 22;
  return (
    <svg viewBox="0 0 240 122" className="w-full" aria-hidden="true">
      <path d="M28 82A92 66 0 0 1 212 82" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
      {up ? <circle cx={x} cy={y} r="11" fill="var(--color-sunset)" /> : <circle cx={x} cy={y} r="8" fill="currentColor" fillOpacity="0.75" />}
      <path d="M0 82c10 0 10-4 20-4s10 4 20 4 10-4 20-4 10 4 20 4 10-4 20-4 10 4 20 4 10-4 20-4 10 4 20 4 10-4 20-4 10 4 20 4 10-4 20-4 10 4 20 4" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" />
      <text x="28" y="118" textAnchor="middle" fontSize="14" fill="currentColor">{clock(sky.sunrise)}</text>
      <text x="212" y="118" textAnchor="middle" fontSize="14" fill="currentColor">{clock(sky.sunset)}</text>
    </svg>
  );
}

function SkyPanel() {
  const state = useSky();
  if (!state) return null;
  return (
    <>
      <p className="text-base">Right now in Sri Lanka</p>
      <p className="title mt-1 text-4xl text-ink">{clock(state.sky.now)}</p>
      <p className="mt-1.5 text-base">{LINES[state.sky.phase]}</p>
      <div className="mt-4"><SunPath sky={state.sky} /></div>
      <fieldset className="mt-3">
        <legend className="mb-2 text-base font-bold text-ink">Site colours</legend>
        <div className="grid grid-cols-4 gap-1.5">
          {CHOICES.map((c) => {
            const on = state.choice === c;
            const Icon = c === "auto" ? null : ICONS[c];
            return (
              <button key={c} type="button" aria-pressed={on} onClick={() => chooseSky(c)} className={cn("flex min-h-11 items-center justify-center gap-2 rounded-sm px-1 py-2 text-[0.9375rem] leading-tight font-bold transition-colors", c === "auto" ? "col-span-4" : "flex-col gap-1", on ? "bg-ink text-paper" : "bg-ink/8 text-ink hover:bg-ink/18")}>
                {Icon && <Icon className="size-5" aria-hidden />}
                {c === "auto" ? "Follow the sun in Sri Lanka" : NAMES[c]}
              </button>
            );
          })}
        </div>
      </fieldset>
    </>
  );
}

export function SkyButton({ className, label = false }: { className?: string; label?: boolean }) {
  const state = useSky();
  const Icon = ICONS[state?.phase ?? "day"];
  const time = state ? clock(state.sky.now) : null;
  return (
    <Popover.Root>
      <Popover.Trigger aria-label={time ? `Time in Sri Lanka, ${time}. Change site colours` : "Site colours"} className={cn("inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors", label ? "min-h-12 gap-3 px-4 font-bold ring-2 ring-current/35 ring-inset" : "h-11 min-w-11 hover:bg-current/12 xl:px-3", className)}>
        <Icon className="size-[1.35rem]" aria-hidden />
        <span className={cn("tabular-nums", !label && "hidden min-w-[2.6rem] xl:inline")}>{time ?? ""}{label && " in Sri Lanka"}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={12} collisionPadding={16} className="z-[90] w-[19rem] rounded-md bg-card p-5 text-char shadow-[0_18px_50px_rgb(0_0_0/0.28)] outline-none">
          <SkyPanel />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
