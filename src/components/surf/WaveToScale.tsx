/** Pixels per metre, and the drawn distance between two crests. */
const METRE = 46;
const LENGTH = 460;

/** The swell drawn to scale beside a longboard. One crest passes for every real one, so the rhythm is true too. */
export function WaveToScale({ height, period }: { height: number; period: number }) {
  const amp = (height * METRE) / 2;
  const base = 168 - amp;
  let d = "M0 200";
  for (let x = 0; x <= LENGTH * 5; x += 10) {
    const a = (x / LENGTH) * 2 * Math.PI;
    // Sharper at the crest and flatter in the trough, as real waves are
    d += `L${x} ${(base - amp * (Math.cos(a) + 0.16 * Math.cos(2 * a))).toFixed(1)}`;
  }
  d += `L${LENGTH * 5} 200Z`;
  return (
    <svg viewBox="0 0 1200 200" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" className="block h-[clamp(8rem,17vw,15rem)] w-full overflow-visible">
      <path d="M1094 178C1080 150 1080 92 1096 64 1112 92 1112 150 1098 178Z" fill="var(--color-foam)" transform="rotate(5 1096 178)" />
      <path d="M1096 68V176" stroke="var(--color-sunset)" strokeWidth="3" transform="rotate(5 1096 178)" />
      <g className="passing" style={{ animationDuration: `${Math.max(4, period)}s`, "--length": `${-LENGTH}px` } as React.CSSProperties}><path d={d} fill="var(--color-teal)" /></g>
      <path d="M900 200C980 176 1060 170 1200 166V200Z" fill="var(--color-sand)" className="scale-sand" />
    </svg>
  );
}
