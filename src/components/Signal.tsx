import { ScaleX } from "./motion/ScaleX";

const WIDTH = 1200;
const MIDDLE = 80;

/** Loudness of the message being sent, from 0 to 1, at a point along the wave. */
const message = (x: number) => 0.56 + 0.3 * Math.sin((x / WIDTH) * Math.PI * 4 - 0.9) + 0.14 * Math.sin((x / WIDTH) * Math.PI * 10);

const points = Array.from({ length: 601 }, (_, index) => index * 2);
const toPath = (y: (x: number) => number) =>
  points.map((x, index) => `${index ? "L" : "M"}${x} ${(MIDDLE - y(x) * 68).toFixed(1)}`).join("");

const carrier = toPath((x) => message(x) * Math.sin((x / WIDTH) * Math.PI * 2 * 44));
const envelope = toPath(message);

/**
 * An amplitude-modulated radio wave, the first thing a communication
 * engineering student learns to draw: the bold line is the message, the fine
 * one is the carrier it rides on.
 */
export function Signal() {
  return (
    <div className="relative mt-8 sm:mt-10">
      <svg viewBox={`0 0 ${WIDTH} 160`} preserveAspectRatio="none" aria-hidden="true" className="block h-28 w-full sm:h-40">
        <path d={carrier} fill="none" stroke="var(--sail-green)" strokeWidth="1.75" vectorEffect="non-scaling-stroke" />
        <path d={envelope} fill="none" stroke="var(--sail-red)" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* Slides away so the wave draws itself from left to right. */}
      <ScaleX from={1} to={0} origin="right" duration={2.2} className="absolute -inset-px bg-panel" />
    </div>
  );
}
