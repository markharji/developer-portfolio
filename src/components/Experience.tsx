import { roles } from "@/data/portfolio";
import { formatRange, sailVar } from "@/lib/roles";
import { Timeline, TimelineItem } from "./Timeline";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="shell pt-28 lg:pt-40">
      <div className="grid gap-12 lg:grid-cols-12">
        <h2
          id="experience-title"
          className="type-display text-[clamp(2.25rem,5vw,4rem)] lg:sticky lg:top-24 lg:col-span-5 lg:self-start"
        >
          Experience
        </h2>
        <div className="lg:col-span-7">
          <Timeline>
            {roles.map((role) => (
              <TimelineItem key={role.id} color={sailVar(role.color)}>
                <h3 className="type-heading text-[clamp(1.5rem,2.6vw,2rem)]">{role.company}</h3>
                <p className="mt-2 font-medium">
                  {role.title}
                  {role.context && <span className="font-normal text-soft">, {role.context.toLowerCase().replace("google", "Google")}</span>}
                </p>
                <p className="text-soft">{formatRange(role)}</p>
                <p className="text-soft">{role.location}</p>
                <ul className="mt-5 grid max-w-[62ch] gap-3">
                  {role.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </TimelineItem>
            ))}
          </Timeline>
        </div>
      </div>
    </section>
  );
}
