"use client";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { LAST_STEP, popUpSteps } from "@/data/popup";
import { cn } from "@/lib/utils";
import { BoardFromAbove } from "./BoardFromAbove";
import { SurferStage } from "./SurferStage";
import { useStance } from "./stance";

export function LearnPopUp() {
  const target = useRef({ t: 0, speed: 2 });
  const run = useRef(0);
  const [pos, setPos] = useState(0);
  const { goofy, setGoofy } = useStance();
  const step = Math.round(pos);
  const info = popUpSteps[step];

  const moveTo = (t: number, speed: number) => {
    window.clearTimeout(run.current);
    target.current = { t, speed };
  };
  const play = (speed: number) => {
    moveTo(1, Infinity);
    run.current = window.setTimeout(() => { target.current = { t: LAST_STEP, speed }; }, 1100);
  };
  useEffect(() => () => window.clearTimeout(run.current), []);
  const onArrive = useCallback((t: number) => setPos(t), []);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
      <div>
        <div className="trainer-scene overflow-hidden"><SurferStage fit="slice" target={target} goofy={goofy} onArrive={onArrive} label={`Surfer, side view: ${info.title.toLowerCase()}`} className="aspect-[5/4] w-full sm:aspect-[8/4.6]" /></div>
        <div className="mt-5">
          <label htmlFor="pop-up-position" className="font-bold text-ink">Drag through the move</label>
          <input id="pop-up-position" type="range" min={0} max={LAST_STEP} step={0.01} value={pos} onChange={(e) => { const t = Number(e.target.value); moveTo(t, Infinity); setPos(t); }} onKeyDown={(e) => {
            const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
            if (!d) return;
            e.preventDefault();
            moveTo(Math.min(LAST_STEP, Math.max(0, step + d)), 2);
          }} aria-valuetext={`Step ${step + 1}, ${info.title}`} className="tide-range mt-1 w-full" style={{ "--at": `${(pos / LAST_STEP) * 100}%` } as React.CSSProperties} />
          <ol className="mt-1 flex justify-between">
            {popUpSteps.map((s, i) => (
              <li key={s.title}><button type="button" onClick={() => moveTo(i, 2)} aria-label={`Step ${i + 1}: ${s.title}`} aria-current={i === step ? "step" : undefined} className={cn("title grid size-11 place-items-center rounded-full text-xl transition-colors", i === step ? "bg-ink text-paper" : "text-ink hover:bg-ink/12")}>{i + 1}</button></li>
            ))}
          </ol>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button variant="ocean" onClick={() => play(0.85)}><Play className="size-5" aria-hidden />Slow motion</Button>
          <Button variant="outline" className="text-ink" onClick={() => play(3.4)}><Play className="size-5" aria-hidden />Real speed</Button>
        </div>
      </div>

      <div className="flex flex-col">
        <div aria-live="polite" className="lg:min-h-[25rem]">
          <h2 className="title text-[clamp(1.8rem,2.8vw,2.6rem)] text-ink"><span className="sr-only">Step {step + 1}: </span>{info.title}</h2>
          <ul className="mt-4 grid gap-2.5 text-xl leading-snug">{info.cues.map((c) => <li key={c}>{c}</li>)}</ul>
          <dl className="mt-6 grid gap-4 border-t border-ink/20 pt-5">
            <div><dt className="font-bold text-ink">Common mistake</dt><dd>{info.mistake}</dd></div>
            <div><dt className="font-bold text-ink">At home</dt><dd>{info.home}</dd></div>
          </dl>
        </div>
        <div className="mt-6 flex gap-2">
          <button type="button" disabled={step === 0} onClick={() => moveTo(step - 1, 2)} aria-label="Previous step" className="btn grid size-14 place-items-center rounded-full bg-ink text-paper transition-opacity [--fill:var(--color-accent)] disabled:opacity-25"><ArrowLeft className="size-6" aria-hidden /></button>
          <button type="button" disabled={step === LAST_STEP} onClick={() => moveTo(step + 1, 2)} aria-label="Next step" className="btn grid size-14 place-items-center rounded-full bg-ink text-paper transition-opacity [--fill:var(--color-accent)] disabled:opacity-25"><ArrowRight className="size-6" aria-hidden /></button>
        </div>
      </div>

      <div className="grid gap-x-16 gap-y-8 bg-sand p-[clamp(1.5rem,3vw,3rem)] md:grid-cols-2 md:items-center lg:col-span-2">
        <fieldset>
          <legend className="title text-3xl text-ink">Which foot goes in front?</legend>
          <p className="mt-3 max-w-[46ch]">Slide across a smooth floor in your socks. The foot you put forward is usually your front foot. Neither is better.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {[{ g: false, name: "Left foot", kind: "called regular" }, { g: true, name: "Right foot", kind: "called goofy" }].map((o) => (
              <button key={o.name} type="button" aria-pressed={goofy === o.g} onClick={() => setGoofy(o.g)} className={cn("min-h-14 rounded-full px-6 py-2 text-left leading-tight transition-colors", goofy === o.g ? "bg-ink text-paper" : "bg-ink/10 text-ink hover:bg-ink/20")}><strong>{o.name}</strong> <span className="text-base">{o.kind}</span></button>
            ))}
          </div>
        </fieldset>
        <BoardFromAbove step={step} goofy={goofy} />
      </div>
    </div>
  );
}
