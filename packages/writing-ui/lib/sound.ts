import { useEffect, useRef } from "react";
import click1 from "./assets/typewriter2-click1.mp3";
import click2 from "./assets/typewriter2-click2.mp3";
import click3 from "./assets/typewriter2-click3.mp3";

export type WritingSound = "keystroke" | "card-complete";

const keys = [click1, click2, click3];

async function loadKey(context: AudioContext, url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Loading key sound: ${response.status}`);
  return context.decodeAudioData(await response.arrayBuffer());
}

// The Typewriter bell from Copytype, with a short attack and three partials.
function bell(audio: AudioContext, volume: number) {
  const start = audio.currentTime;
  for (const [ratio, level, decay] of [
    [1, 1, 0.9],
    [2.76, 0.3, 0.45],
    [5.4, 0.1, 0.2],
  ]) {
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.value = 2200 * ratio;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.09 * volume * level, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
    tone.connect(gain).connect(audio.destination);
    tone.start(start);
    tone.stop(start + decay + 0.05);
  }
}

export function useWritingSound(volume: number) {
  const audio = useRef<AudioContext | null>(null);
  const samples = useRef(new Map<string, Promise<AudioBuffer>>());
  const next = useRef(0);
  useEffect(
    () => () => {
      void audio.current?.close();
      audio.current = null;
    },
    [],
  );

  return async (event: WritingSound) => {
    if (volume === 0) return;
    const context = (audio.current ??= new AudioContext());
    await context.resume();
    if (event === "keystroke") {
      const url = keys[next.current++ % keys.length];
      const sample = samples.current.get(url) ?? loadKey(context, url);
      samples.current.set(url, sample);
      const key = context.createBufferSource();
      key.buffer = await sample;
      if (context.state === "closed") return;
      const gain = context.createGain();
      gain.gain.value = volume;
      key.connect(gain).connect(context.destination);
      key.start();
    } else {
      bell(context, volume);
    }
  };
}
