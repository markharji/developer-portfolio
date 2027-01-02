/** Short gong notes, like a kulintang, made on the spot. */
const SCALE = [293.66, 349.23, 392, 440, 523.25, 587.33] as const;

export interface Sounds {
  pickup: (count: number) => void;
  gate: () => void;
  bump: () => void;
  finish: () => void;
  close: () => void;
}

export function createSounds(): Sounds {
  const context = new AudioContext();
  const output = context.createGain();
  output.gain.value = 0.16;
  output.connect(context.destination);

  const strike = (pitch: number, delay = 0, length = 0.9, level = 1) => {
    const start = context.currentTime + delay;
    for (const [ratio, share] of [[1, 1], [2.02, 0.4], [2.98, 0.2]] as const) {
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.frequency.value = pitch * ratio;
      volume.gain.setValueAtTime(level * share, start);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + length / ratio);
      tone.connect(volume).connect(output);
      tone.start(start);
      tone.stop(start + length);
    }
  };

  return {
    pickup: (count) => strike(SCALE[count % SCALE.length] ?? SCALE[0], 0, 0.7),
    gate: () => [0, 2, 4].forEach((note, order) => strike(SCALE[note] ?? SCALE[0], order * 0.09, 1.2)),
    bump: () => strike(82, 0, 0.3, 1.6),
    finish: () => SCALE.forEach((pitch, order) => strike(pitch, order * 0.11, 1.8)),
    close: () => void context.close(),
  };
}
