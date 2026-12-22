"use client";
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { figureAt, type Figure } from "./poses";

const xy = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const line = (...p: [number, number][]) => `M${p.map(xy).join("L")}`;

/** A swell, drawn well past the edges so the scene can fill any screen. It stands up behind the surfer as `size` goes from 0 to 1. */
function surface(clock: number, size: number, base: number, speed: number, amp: number) {
  let d = `M-900 900`;
  for (let x = -900; x <= 1700; x += 25) {
    const hump = Math.exp(-(((x - 230) / 190) ** 2)) * 62 * size;
    d += `L${x} ${(base - hump + Math.sin(x / 74 - clock * speed) * amp).toFixed(1)}`;
  }
  return `${d}L1700 900Z`;
}

function paths(f: Figure) {
  const foot = (p: [number, number], len: number): [number, number] => [p[0] + len, p[1] + 1];
  const flat = f.hipF[0] - f.hipB[0] > 3;
  return {
    legB: line(f.hipB, f.kneeB, f.footB), legF: line(f.hipF, f.kneeF, f.footF),
    shortB: line(f.hipB, [f.hipB[0] + (f.kneeB[0] - f.hipB[0]) * 0.72, f.hipB[1] + (f.kneeB[1] - f.hipB[1]) * 0.72]),
    shortF: line(f.hipF, [f.hipF[0] + (f.kneeF[0] - f.hipF[0]) * 0.72, f.hipF[1] + (f.kneeF[1] - f.hipF[1]) * 0.72]),
    toeB: line(f.footB, foot(f.footB, flat ? 7 : -12)), toeF: line(f.footF, foot(f.footF, flat ? 9 : -12)),
    armB: line(f.shoulderB, f.elbowB, f.handB), armF: line(f.shoulderF, f.elbowF, f.handF),
    sleeveB: line(f.shoulderB, f.elbowB), sleeveF: line(f.shoulderF, f.elbowF),
    torso: `${line(f.shoulderB, f.shoulderF, f.hipF, f.hipB)}Z`,
    neck: line(f.chest, f.head),
  };
}
type Part = keyof ReturnType<typeof paths>;

/**
 * The surfer on a wave. Reads its position from `target` every frame, so dragging, steps and drills can all drive it.
 * `goofy` mirrors the scene: a right-foot-forward surfer facing us travels to the left.
 */
export function SurferStage({ target, goofy = false, className, label, onArrive, fit = "meet" }: { fit?: "meet" | "slice";  target: RefObject<{ t: number; speed: number }>; goofy?: boolean; className?: string; label: string; onArrive?: (t: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const part = (name: string) => root.querySelector<SVGElement>(`[data-p="${name}"]`);
    const parts = Object.fromEntries([...root.querySelectorAll<SVGElement>("[data-p]")].map((e) => [e.dataset.p!, e]));
    let frame = 0, last = performance.now(), clock = 0, t = target.current.t, shown = NaN, visible = true;

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      if (!still) clock += dt;
      const { t: goal, speed } = target.current;
      if (speed === Infinity || still) t = goal;
      else if (t !== goal) t = Math.abs(goal - t) <= speed * dt ? goal : t + Math.sign(goal - t) * speed * dt;
      if (still && t === shown) return;
      if (t !== shown) onArrive?.(t);
      shown = t;
      const f = figureAt(t, clock);
      const p = paths(f);
      for (const k in p) parts[k]?.setAttribute("d", p[k as Part]);
      part("head")?.setAttribute("transform", `translate(${xy(f.head)}) rotate(${(Math.min(40, Math.max(0, 3.4 - t)) * 5).toFixed(1)})`);
      parts.ride?.setAttribute("transform", `translate(0 ${f.lift.toFixed(1)}) rotate(${f.tilt.toFixed(2)} 400 345)`);
      const size = Math.min(1, Math.max(0, (t - 0.6) / 1.6));
      parts.back?.setAttribute("d", surface(clock, size, 330, 1.1, 5));
      parts.front?.setAttribute("d", surface(clock, size * 0.72, 372, 1.7, 5));
      parts.spray?.setAttribute("opacity", (size * 0.8).toFixed(2));
    };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    seen.observe(root);
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); };
  }, [target, still, onArrive]);

  const f = figureAt(0, 0);
  const p = paths(f);
  const limb = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg ref={svg} viewBox="0 0 800 480" preserveAspectRatio={`xMidYMax ${fit}`} role="img" aria-label={label} className={cn("block overflow-visible", className)}>
      <g transform={goofy ? "translate(800 0) scale(-1 1)" : undefined}>
        <circle className="t-sun" cx="680" cy="128" r="44" />
        <g className="t-shift">
        <path data-p="back" className="t-back" d={surface(0, 0, 330, 1, 5)} />
        <g data-p="ride">
          <g className="t-far">
            <path data-p="legB" d={p.legB} {...limb} strokeWidth="21" className="t-skin" />
            <path data-p="toeB" d={p.toeB} {...limb} strokeWidth="13" className="t-skin" />
            <path data-p="shortB" d={p.shortB} {...limb} strokeWidth="29" className="t-shorts" />
            <path data-p="armB" d={p.armB} {...limb} strokeWidth="15" className="t-skin" />
            <path data-p="sleeveB" d={p.sleeveB} {...limb} strokeWidth="19" className="t-vest" />
          </g>
          <path d="M176 338C210 331 300 334 420 335 540 336 610 330 652 316 640 342 560 354 430 355 300 356 200 352 176 338Z" className="t-board" />
          <path d="M184 340C300 347 520 348 640 324" fill="none" className="t-stripe" strokeWidth="4" />
          <path d="M214 353L208 382 240 354Z" className="t-fin" />
          <path data-p="legF" d={p.legF} {...limb} strokeWidth="22" className="t-skin" />
          <path data-p="toeF" d={p.toeF} {...limb} strokeWidth="13" className="t-skin" />
          <path data-p="neck" d={p.neck} {...limb} strokeWidth="16" className="t-skin" />
          <path data-p="torso" d={p.torso} strokeLinejoin="round" strokeWidth="33" className="t-vest t-fill" />
          <path data-p="shortF" d={p.shortF} {...limb} strokeWidth="31" className="t-shorts" />
          <g data-p="head" transform={`translate(${xy(f.head)}) rotate(17)`}>
            <circle r="20" className="t-face" />
            <path d="M16-3C24 0 27 4 25 7 23 9 19 8 17 8Z" className="t-face" />
            <path d="M-13 17C-24 12-28-2-23-13-17-26 0-30 12-24 20-20 22-12 18-8 10-12 2-12-2-7-6-2-6 3-8 7-9 11-10 14-13 17Z" className="t-hair" />
          </g>
          <path data-p="armF" d={p.armF} {...limb} strokeWidth="16" className="t-skin" />
          <path data-p="sleeveF" d={p.sleeveF} {...limb} strokeWidth="20" className="t-vest" />
          <g data-p="spray" opacity="0" className="t-spray"><circle cx="170" cy="346" r="7" /><circle cx="146" cy="330" r="5" /><circle cx="128" cy="350" r="8" /><circle cx="112" cy="322" r="3.500" /><circle cx="158" cy="312" r="3" /></g>
        </g>
        <path data-p="front" className="t-front" d={surface(0, 0, 372, 1, 5)} />
        </g>
      </g>
    </svg>
  );
}
