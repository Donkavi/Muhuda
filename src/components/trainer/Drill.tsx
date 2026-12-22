"use client";
import { Dialog } from "radix-ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { audioContext } from "@/lib/audio";
import { cn } from "@/lib/utils";
import { SurferStage } from "./SurferStage";
import { useStance } from "./stance";

interface Cue { word: string; hint: string; rep: number }
const READY: Cue = { word: "Lie down", hint: "Put your phone where you can see it.", rep: 0 };

function chime(high: boolean) {
  const ctx = audioContext();
  (high ? [523, 784] : [392]).forEach((hz, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + i * 0.09;
    o.type = "triangle";
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.35, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + (high ? 0.5 : 0.25));
    o.connect(g).connect(ctx.destination);
    o.start(at);
    o.stop(at + 0.6);
  });
}

function say(text: string) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  u.rate = 1.05;
  speechSynthesis.speak(u);
}

/** Runs one set, hands free: calls each move aloud, with a surprise wait before every "Up!". */
function Session({ reps, sound, goofy, onDone }: { reps: number; sound: boolean; goofy: boolean; onDone: () => void }) {
  const target = useRef({ t: 0, speed: 2 });
  const [cue, setCue] = useState(READY);

  useEffect(() => {
    let over = false, timer = 0;
    let lock: WakeLockSentinel | undefined;
    navigator.wakeLock?.request("screen").then((l) => { if (over) void l.release(); else lock = l; }).catch(() => {});
    const wait = (ms: number) => new Promise<void>((r) => { timer = window.setTimeout(r, ms); });
    const call = (word: string, hint: string, rep: number, t: number, speed: number, high = false) => {
      setCue({ word, hint, rep });
      target.current = { t, speed };
      if (sound) { chime(high); say(word); }
    };
    (async () => {
      if (sound) say("Lie down. We start in five seconds.");
      await wait(5000);
      for (let rep = 1; rep <= reps && !over; rep++) {
        if (rep > 1) { call("Back down", "Reset. Feet together.", rep, 0, 2.4); await wait(3200); if (over) return; }
        call("Paddle", "Long, deep strokes. Listen for the call.", rep, 1, 2);
        await wait(2500 + Math.random() * 2500);
        if (over) return;
        call("Up!", "Hands, foot, stand.", rep, 4, 3.4, true);
        await wait(1700);
        if (over) return;
        call("Stay low", "Knees bent. Look ahead.", rep, 4, 3.4);
        await wait(3800);
      }
      if (!over) { if (sound) say("Done. Nice surfing."); onDone(); }
    })();
    return () => { over = true; window.clearTimeout(timer); void lock?.release(); if ("speechSynthesis" in window) speechSynthesis.cancel(); };
  }, [reps, sound, onDone]);

  return (
    <>
      <SurferStage target={target} goofy={goofy} label="Surfer showing the current move" className="absolute bottom-0 -left-[22vw] h-[86vw] max-h-[64%] w-[144vw] md:left-0 md:h-[66%] md:w-full" />
      <div className="relative text-[var(--scene-ink)]">
        <p className="text-xl font-bold tabular-nums">{cue.rep ? `Pop-up ${cue.rep} of ${reps}` : "Get ready"}</p>
        <p role="status" className={cn("display mt-7 md:mt-2 text-[clamp(4rem,17vw,13rem)] uppercase", cue.word === "Up!" ? "[font-stretch:125%]" : "[font-stretch:76%]")}>{cue.word}</p>
        <p className="mt-3 text-[clamp(1.4rem,2.6vw,2.2rem)] leading-snug">{cue.hint}</p>
      </div>
    </>
  );
}

export function Drill() {
  const [reps, setReps] = useState(5);
  const [sound, setSound] = useState(true);
  const [stage, setStage] = useState<"off" | "on" | "done">("off");
  const { goofy } = useStance();
  const finish = useCallback(() => setStage("done"), []);
  const begin = () => { if (sound) audioContext(); setStage("on"); };

  return (
    <Dialog.Root open={stage !== "off"} onOpenChange={(open) => { if (!open) setStage("off"); }}>
      <fieldset>
        <legend className="mb-3 text-lg font-bold">How many pop-ups?</legend>
        <div className="flex gap-2">
          {[5, 10, 15].map((n) => <button key={n} type="button" aria-pressed={reps === n} onClick={() => setReps(n)} className={cn("title grid size-16 place-items-center rounded-full text-2xl transition-colors", reps === n ? "bg-foam text-ocean" : "bg-foam/15 hover:bg-foam/30")}>{n}</button>)}
        </div>
      </fieldset>
      <label className="mt-6 flex cursor-pointer items-center gap-3 py-1 text-lg"><input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} className="size-6 accent-sunset" />Call each move out loud</label>
      <Button onClick={begin} className="mt-6 min-h-16 px-10 text-xl">Start the drill</Button>

      <Dialog.Portal>
        <Dialog.Content aria-describedby={undefined} className={cn("fixed inset-0 z-[80] overflow-hidden outline-none", stage === "done" ? "bg-ocean" : "trainer-scene")}>
          <Dialog.Title className="sr-only">Pop-up drill</Dialog.Title>
          <div className="relative flex h-dvh flex-col px-[var(--pad)] pt-[clamp(1.5rem,5vh,3.5rem)]">
            {stage === "on" && <Session reps={reps} sound={sound} goofy={goofy} onDone={finish} />}
            {stage === "done" && (
              <div className="my-auto text-foam">
                <p role="status" className="display text-[clamp(3.4rem,13vw,11rem)] uppercase">{reps} done.</p>
                <p className="mt-5 max-w-[40ch] text-[clamp(1.4rem,2.4vw,2rem)] leading-snug">Same move, softer landing: next time there will be water under the board.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink href="/booking?lesson=beginner">Book a beginner lesson</ButtonLink>
                  <Button variant="outline" onClick={begin}>Go again</Button>
                </div>
              </div>
            )}
            <Dialog.Close className="absolute top-[clamp(1rem,4vh,3rem)] right-[var(--pad)] z-10 min-h-12 rounded-full bg-foam px-6 font-bold text-ocean">{stage === "done" ? "Close" : "Stop"}</Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
