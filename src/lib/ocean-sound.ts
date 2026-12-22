"use client";
import { useSyncExternalStore } from "react";
import { audioContext } from "./audio";

/**
 * A soft, wind-like whoosh of distant waves, made from filtered noise. Each one swells and fades with
 * its own timing, size and position, so the sound never repeats. Kept to this single layer on purpose:
 * no hiss of foam on top and no constant rumble underneath.
 */
let on = false;
let master: GainNode | null = null;
let timer = 0;
let nextWave = 0;
const listeners = new Set<() => void>();
const between = (a: number, b: number) => a + Math.random() * (b - a);

let noiseBuffer: AudioBuffer | null = null;
/** Ten seconds of pink noise: closer to moving water than plain white noise. */
function noise(ctx: AudioContext) {
  if (noiseBuffer) return noiseBuffer;
  noiseBuffer = ctx.createBuffer(2, ctx.sampleRate * 10, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = noiseBuffer.getChannelData(c);
    let a = 0, b = 0, d = 0;
    for (let i = 0; i < data.length; i++) {
      const w = Math.random() * 2 - 1;
      a = 0.99765 * a + w * 0.099;
      b = 0.963 * b + w * 0.2965;
      d = 0.57 * d + w * 1.0527;
      data[i] = (a + b + d + w * 0.1848) * 0.16;
    }
  }
  return noiseBuffer;
}

function wave(ctx: AudioContext, out: AudioNode, at: number) {
  const size = between(0.55, 1);
  const rise = between(2.2, 3.6);
  const fall = between(4.5, 7);
  const end = at + rise + fall;

  const body = ctx.createBufferSource();
  body.buffer = noise(ctx);
  body.loop = true;
  const low = ctx.createBiquadFilter();
  low.type = "lowpass";
  low.Q.value = 0.4;
  low.frequency.setValueAtTime(220, at);
  low.frequency.exponentialRampToValueAtTime(1500 + 1500 * size, at + rise);
  low.frequency.exponentialRampToValueAtTime(420, end);
  const loud = ctx.createGain();
  // Never fades far while sounding, so overlapping waves flow into each other without gaps
  loud.gain.setValueAtTime(0, at);
  loud.gain.linearRampToValueAtTime(0.06, at + 0.8);
  loud.gain.exponentialRampToValueAtTime(0.55 * size, at + rise);
  loud.gain.exponentialRampToValueAtTime(0.06, end - 1);
  loud.gain.linearRampToValueAtTime(0, end);

  const pan = ctx.createStereoPanner();
  const side = between(-0.6, 0.6);
  pan.pan.setValueAtTime(side, at);
  pan.pan.linearRampToValueAtTime(-side * 0.5, end);

  body.connect(low).connect(loud).connect(pan);
  pan.connect(out);
  body.start(at, between(0, 9));
  body.stop(end + 0.1);
  body.onended = () => pan.disconnect();
}

function start() {
  const ctx = audioContext();
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, ctx.currentTime);
  out.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.6);
  out.connect(ctx.destination);
  master = out;
  nextWave = ctx.currentTime + 0.1;
  const schedule = () => {
    while (nextWave < ctx.currentTime + 6) {
      wave(ctx, out, nextWave);
      nextWave += between(3, 4.8);
    }
  };
  schedule();
  timer = window.setInterval(schedule, 1500);
}

function stop() {
  window.clearInterval(timer);
  const out = master;
  if (!out) return;
  const ctx = out.context;
  out.gain.cancelScheduledValues(ctx.currentTime);
  out.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
  window.setTimeout(() => out.disconnect(), 1500);
  master = null;
}

function setOn(value: boolean) {
  if (value === on) return;
  on = value;
  if (on) start(); else stop();
  listeners.forEach((l) => l());
}

/** Quiet while the visitor is in another tab, back when they return. */
function onVisibility() {
  if (!on) return;
  if (document.hidden) stop(); else start();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) document.addEventListener("visibilitychange", onVisibility);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) document.removeEventListener("visibilitychange", onVisibility);
  };
}

export function useOceanSound() {
  const playing = useSyncExternalStore(subscribe, () => on, () => false);
  return { playing, toggle: () => setOn(!on) };
}
