import { roles } from "@/data/portfolio";
import { formatRange, roleAnchor, sailVar } from "@/lib/roles";
import { findSkill, logoColor } from "@/lib/skills";
import { Icon } from "./Icon";
import { StaggerWords } from "./motion/StaggerWords";
import { RoleHighlights } from "./RoleHighlights";
import { RoleNav } from "./RoleNav";
import { Timeline, TimelineItem } from "./Timeline";

function TechTags({ names }: { names: readonly string[] }) {
  return (
    <ul aria-label="Technologies used" className="mt-6 flex flex-wrap gap-2">
      {names.map((name) => {
        const skill = findSkill(name);
        return (
          <li key={name} className="flex items-center gap-2 rounded-md bg-raised px-2.5 py-1 text-[0.875rem] font-medium">
            {skill && (
              <span style={{ color: logoColor(skill.color) }}>
                <Icon id={skill.icon} className="size-4" />
              </span>
            )}
            {name}
          </li>
        );
      })}
    </ul>
  );
}

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="shell pt-28 lg:pt-40">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <h2 id="experience-title" className="type-display text-[clamp(2.25rem,4.4vw,3.5rem)]">
            <StaggerWords text="Experience" on="view" />
          </h2>
          <RoleNav
            items={roles.map((role) => ({ anchor: roleAnchor(role.id), company: role.company, color: sailVar(role.color) }))}
          />
        </div>
        <div className="lg:col-span-8">
          <Timeline>
            {roles.map((role) => (
              <TimelineItem key={role.id} anchor={roleAnchor(role.id)} color={sailVar(role.color)}>
                <div className="grid gap-x-6 gap-y-1 xl:grid-cols-[8.5rem_1fr]">
                  <p className="text-[0.9375rem] text-soft xl:pt-1.5">{formatRange(role)}</p>
                  <div>
                    <h3 className="type-heading text-[clamp(1.375rem,2.2vw,1.75rem)]">
                      {role.title}, {role.company}
                    </h3>
                    <p className="mt-2 text-soft">
                      {role.context ? `${role.context}. ${role.location}` : role.location}
                    </p>
                    <RoleHighlights company={role.company} highlights={role.highlights} />
                    <TechTags names={role.tech} />
                  </div>
                </div>
              </TimelineItem>
            ))}
          </Timeline>
        </div>
      </div>
    </section>
  );
}
