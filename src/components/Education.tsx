import { education } from "@/data/portfolio";
import { StaggerWords } from "./motion/StaggerWords";
import { Signal } from "./Signal";

export function Education() {
  return (
    <section aria-labelledby="education-title" className="shell pt-28 lg:pt-36">
      <div className="grid gap-8 lg:grid-cols-12">
        <h2 id="education-title" className="type-display text-[clamp(2.25rem,4.4vw,3.5rem)] lg:col-span-4">
          <StaggerWords text="Education" on="view" />
        </h2>
        <div className="overflow-hidden rounded-3xl bg-panel lg:col-span-8">
          <div className="p-6 pb-0 sm:p-10 sm:pb-0">
            <h3 className="type-heading max-w-[20ch] text-[clamp(1.625rem,3.4vw,2.75rem)]">{education.degree}</h3>
            <p className="mt-5 font-medium">
              {education.school}, {education.year}
            </p>
            <p className="text-soft">{education.location}</p>
          </div>
          <Signal />
        </div>
      </div>
    </section>
  );
}
