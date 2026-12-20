let context: AudioContext | null = null;

/**
 * The bell of a typewriter at the end of a line, played when a card is
 * finished: a single soft strike with a few inharmonic partials, about a
 * second long. `volume` is the sound volume of the settings (0 to 1).
 */
export function playBell(volume: number): void {
  try {
    context ??= new AudioContext();
    const audio = context;
    void audio.resume().then(() => {
      if (audio.state !== "running") return;
      const start = audio.currentTime;
      const master = audio.createGain();
      master.gain.value = 0.22 * volume;
      master.connect(audio.destination);
      for (const [ratio, level, decay] of [
        [1, 1, 1.1],
        [2.76, 0.45, 0.6],
        [5.4, 0.2, 0.3],
      ] as const) {
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.type = "sine";
        tone.frequency.value = 2200 * ratio;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(level, start + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
        tone.connect(gain).connect(master);
        tone.start(start);
        tone.stop(start + decay + 0.05);
      }
    });
  } catch {
    // No audio: the card still turns over, just silently.
  }
}
