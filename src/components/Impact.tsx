import { metrics } from "@/data/portfolio";
import { ScaleX } from "./motion/ScaleX";

/** 1,000 marks with one missing: 99.9%, drawn to scale. */
function UptimeField() {
  return (
    <svg viewBox="0 0 50 20" aria-hidden="true" className="w-full">
      <defs>
        <pattern id="mark" width="1" height="1" patternUnits="userSpaceOnUse">
          <circle cx="0.5" cy="0.5" r="0.27" fill="var(--sail-marigold)" />
        </pattern>
      </defs>
      <rect width="50" height="20" fill="url(#mark)" />
      <rect x="36" y="13" width="1" height="1" fill="var(--panel)" />
      <circle cx="36.5" cy="13.5" r="0.27" fill="none" stroke="var(--ink-soft)" strokeWidth="0.09" />
    </svg>
  );
}

export function Impact() {
  const { uptime, coverage, experience } = metrics;

  return (
    <section aria-label="Impact" className="dissolve shell grid gap-4 pt-4 md:grid-cols-12">
      <div className="grid gap-8 rounded-3xl bg-panel p-6 sm:p-8 md:col-span-7 md:row-span-2">
        <div>
          <p className="type-display text-[clamp(2.5rem,2rem+2.2vw,3.75rem)] tabular-nums">{uptime.value}</p>
          <p className="mt-2 max-w-[34ch] text-soft">{uptime.label}</p>
        </div>
        <div className="relative self-end overflow-hidden">
          <UptimeField />
          {/* Slides away to draw the field from left to right. */}
          <ScaleX from={1} to={0} origin="right" duration={1.6} className="absolute -inset-px bg-panel" />
        </div>
      </div>
      <div className="flex flex-col justify-between gap-8 rounded-3xl bg-panel p-6 sm:p-8 md:col-span-5">
        <div>
          <p className="type-display text-section">{coverage.value}</p>
          <p className="mt-2 max-w-[34ch] text-soft">{coverage.label}</p>
        </div>
        <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-raised">
          <div className="h-full" style={{ width: `${coverage.percent}%` }}>
            <ScaleX from={0} to={1} origin="left" duration={1.2} className="h-full rounded-full bg-(--sail-red)" />
          </div>
        </div>
      </div>
      <div className="rounded-3xl bg-marigold p-6 text-deep sm:p-8 md:col-span-5">
        <p className="type-display text-section">{experience.value}</p>
        <p className="mt-2 max-w-[34ch]">{experience.label}</p>
      </div>
    </section>
  );
}
