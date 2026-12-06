import { useCallback, useMemo, useState } from "react";
import { MUTE_KEY } from "./game/constants.js";

let audioContext = null;

function getContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioContext) audioContext = new Ctx();
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function tone(muted, freq, dur = 0.08, type = "sine", gain = 0.035, slideTo) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

function pluck(muted, freq, delay = 0, gain = 0.04) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, t);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  osc.connect(env).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.33);
}

function shimmer(muted, freq, delay = 0) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 0.18);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.022, t + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  osc.connect(env).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.25);
}

function swoosh(muted) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.45);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    const env = Math.sin((i / len) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.8;
  filter.frequency.setValueAtTime(500, t);
  filter.frequency.exponentialRampToValueAtTime(2200, t + 0.4);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.1, t);
  src.connect(filter).connect(env).connect(ctx.destination);
  src.start(t);
}

function clearTone(muted, combo) {
  if (muted) return;
  const scale = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
  const start = Math.min(combo - 1, 2);
  pluck(muted, scale[start], 0, 0.05);
  pluck(muted, scale[start + 1], 0.055, 0.04);
  if (combo > 1) {
    shimmer(muted, scale[start + 2], 0.09);
    pluck(muted, scale[start + 2], 0.11, 0.035);
  }
}

function winTone(muted) {
  if (muted) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach(
    (freq, index) => pluck(muted, freq, index * 0.09, 0.045)
  );
  shimmer(muted, 2093, 0.6);
}

function loseTone(muted) {
  if (muted) return;
  [392, 329.63, 261.63, 196].forEach((freq, index) => {
    setTimeout(
      () => tone(muted, freq, 0.26, "triangle", 0.035, freq * 0.88),
      index * 105
    );
  });
  setTimeout(() => tone(muted, 98, 0.35, "sine", 0.03), 470);
}

export function useSound() {
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      return false;
    }
  });

  const toggle = useCallback(() => {
    const next = !muted;
    setMuted(next);
    try {
      localStorage.setItem(MUTE_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
    if (!next) pluck(false, 783.99, 0, 0.03);
  }, [muted]);

  const sound = useMemo(
    () => ({
      swap: () => tone(muted, 360, 0.07, "triangle", 0.028, 540),
      invalid: () => tone(muted, 150, 0.12, "square", 0.025, 110),
      clear: (combo) => clearTone(muted, combo),
      shuffle: () => swoosh(muted),
      win: () => winTone(muted),
      lose: () => loseTone(muted),
      reset: () => tone(muted, 600, 0.1, "triangle", 0.03, 980),
      tick: () => tone(muted, 740, 0.04, "sine", 0.02),
    }),
    [muted]
  );

  return { muted, toggle, sound };
}