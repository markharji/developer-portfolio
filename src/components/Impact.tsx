import { metrics } from "@/data/portfolio";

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
    <section aria-label="Impact" className="shell grid gap-4 pt-4 md:grid-cols-12">
      <div className="grid gap-8 rounded-3xl bg-panel p-6 sm:p-8 md:col-span-7 md:row-span-2">
        <div>
          <p className="type-display text-[clamp(3.5rem,8vw,6.5rem)]">{uptime.value}</p>
          <p className="mt-3 max-w-[34ch] text-soft">{uptime.label}</p>
        </div>
        <div className="self-end">
          <UptimeField />
        </div>
      </div>
      <div className="flex flex-col justify-between gap-8 rounded-3xl bg-panel p-6 sm:p-8 md:col-span-5">
        <div>
          <p className="type-display text-5xl">{coverage.value}</p>
          <p className="mt-3 max-w-[34ch] text-soft">{coverage.label}</p>
        </div>
        <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-raised">
          <div className="h-full rounded-full" style={{ width: `${coverage.percent}%`, background: "var(--sail-red)" }} />
        </div>
      </div>
      <div className="rounded-3xl bg-marigold p-6 text-deep sm:p-8 md:col-span-5">
        <p className="type-display text-5xl">{experience.value}</p>
        <p className="mt-3 max-w-[34ch]">{experience.label}</p>
      </div>
    </section>
  );
}
