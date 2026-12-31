import { education } from "@/data/portfolio";
import { StaggerWords } from "./motion/StaggerWords";
import { Signal } from "./Signal";

export function Education() {
  return (
    <section aria-labelledby="education-title" className="dissolve shell pt-24 lg:pt-32">
      <div className="grid gap-8 lg:grid-cols-12">
        <h2 id="education-title" className="type-display text-section lg:col-span-4">
          <StaggerWords text="Education" on="view" />
        </h2>
        <div className="unfurl overflow-hidden rounded-3xl bg-panel lg:col-span-8">
          <div className="p-6 pb-0 sm:p-8 sm:pb-0">
            <h3 className="type-heading max-w-[30ch] text-lead">{education.degree}</h3>
            <p className="mt-3 font-medium">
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
