import { cn } from "@/lib/utils";

/** Where hands and feet go, looking down on the board. Drawn in the same direction as the scene above it. */
export function BoardFromAbove({ step, goofy, className }: { step: number; goofy: boolean; className?: string }) {
  const x = (n: number) => (goofy ? 420 - n : n);
  const front = goofy ? "Right" : "Left";
  const back = goofy ? "Left" : "Right";
  const lying = step < 2, hands = step === 2 || step === 3, feet = step > 2;
  const show = (on: boolean) => cn("transition-opacity duration-500", on ? "opacity-100" : "opacity-0");
  const frontX = step > 3 ? 270 : 252;
  const text = lying ? "Body flat along the middle line" : step === 2 ? "Both palms flat, one either side of the middle line" : `${front} foot in front, ${back.toLowerCase()} foot near the tail, both across the middle line`;
  return (
    <figure className={className}>
      <svg viewBox="0 0 420 150" role="img" aria-label={`Board from above. ${text}`} className="w-full">
        <g transform={goofy ? "translate(420 0) scale(-1 1)" : undefined}>
          <path d="M12 75C12 44 60 30 190 30 310 30 380 48 410 75 380 102 310 120 190 120 60 120 12 106 12 75Z" className="fill-card stroke-ink" strokeWidth="2.5" />
          <path d="M14 75H408" className="stroke-ink" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="7 6" />
        </g>
        <g className={cn("fill-ink", show(lying))} fillOpacity="0.8">
          <circle cx={x(306)} cy="75" r="15" />
          <rect x={goofy ? 420 - 286 : 176} y="53" width="110" height="44" rx="20" />
          <rect x={goofy ? 420 - 186 : 48} y="60" width="138" height="30" rx="14" />
        </g>
        <g className={cn("fill-accent", show(hands))}>
          {[45, 105].map((y) => <ellipse key={y} cx={x(250)} cy={y} rx="16" ry="11" />)}
        </g>
        <g className={show(feet)}>
          {[{ at: frontX, name: front }, { at: 140, name: back }].map((f) => (
            <g key={f.name} style={{ transform: `translateX(${x(f.at)}px)`, transition: "transform 0.5s" }}>
              <rect x="-13" y="44" width="26" height="62" rx="13" fill="var(--color-sunset)" />
              <text x="0" y="146" textAnchor="middle" fontSize="17" fontWeight="700" className="fill-ink">{f.name}</text>
            </g>
          ))}
        </g>
      </svg>
      <figcaption className="mt-2 text-base">{text}.</figcaption>
    </figure>
  );
}
