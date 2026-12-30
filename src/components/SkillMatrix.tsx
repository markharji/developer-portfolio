"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { skillGroups, type Skill } from "@/data/portfolio";
import { inkOn } from "@/lib/color";
import { logoColor } from "@/lib/skills";
import { Icon } from "./Icon";
import { Splash, trackSplash } from "./motion/Splash";
import { StaggerWords } from "./motion/StaggerWords";

const tabId = (id: string) => `skill-tab-${id}`;
const PANEL_ID = "skill-panel";

/** Black-and-white logos flood with the sail's yellow. */
const HOUSE_COLOR = "#f5b82e";

/** Widest row that divides the tiles evenly, so no group ends on stragglers. */
const columnsFor = (count: number) => [6, 5, 4].find((columns) => count % columns === 0) ?? 6;

function SkillTile({ skill, index }: { skill: Skill; index: number }) {
  const reduced = useReducedMotion();
  const color = skill.color ?? HOUSE_COLOR;

  return (
    <motion.li
      data-motion
      className="flex min-w-0 grow basis-[calc(50%-0.375rem)] sm:basis-44 lg:basis-[calc((100%-(var(--columns)-1)*0.75rem)/var(--columns)-1px)]"
      initial={{ opacity: 0, y: 24, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 22, delay: index * 0.03 }}
    >
      <div
        className="splash group flex min-h-34 w-full flex-col justify-between gap-5 rounded-2xl bg-panel p-4 sm:min-h-40 sm:p-5"
        style={{ "--splash-color": color, "--splash-ink": inkOn(color) } as CSSProperties}
        onPointerEnter={trackSplash}
        onPointerLeave={trackSplash}
      >
        <Splash />
        <span
          className="w-fit origin-bottom-left transition-transform duration-300 ease-out group-hover:scale-125 group-hover:text-(--splash-ink)! motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          style={{ color: logoColor(skill.color) }}
        >
          <Icon id={skill.icon} className="size-9 sm:size-11" />
        </span>
        <span className="font-semibold leading-snug [overflow-wrap:anywhere]">{skill.name}</span>
      </div>
    </motion.li>
  );
}

export function SkillMatrix() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = skillGroups[active];

  const select = (index: number) => {
    setActive(index);
    // On phones the tabs scroll sideways; keep the chosen one in sight.
    const tab = tabs.current[index];
    const list = tab?.parentElement;
    if (tab && list) {
      list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.clientWidth) / 2, behavior: reduced ? "auto" : "smooth" });
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = skillGroups.length - 1;
    const next = active === last ? 0 : active + 1;
    const previous = active === 0 ? last : active - 1;
    const targets: Record<string, number> = {
      ArrowRight: next,
      ArrowDown: next,
      ArrowLeft: previous,
      ArrowUp: previous,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
    tabs.current[target]?.focus({ preventScroll: true });
  };

  if (!group) return null;

  return (
    <section id="skills" aria-labelledby="skills-title" className="shell pt-28 lg:pt-40">
      <h2 id="skills-title" className="type-display text-[clamp(2.25rem,5vw,4rem)]">
        <StaggerWords text="Skills" on="view" />
      </h2>
      <div
        role="tablist"
        aria-label="Skill groups"
        onKeyDown={onKeyDown}
        className="no-scrollbar relative -mx-5 mt-8 flex gap-1 overflow-x-auto px-5 py-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {skillGroups.map((item, index) => {
          const isActive = index === active;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              id={tabId(item.id)}
              role="tab"
              type="button"
              aria-selected={isActive}
              aria-controls={PANEL_ID}
              tabIndex={isActive ? 0 : -1}
              onClick={() => select(index)}
              className="relative h-11 shrink-0 rounded-lg px-4 font-medium text-soft hover:text-ink aria-selected:text-deep lg:px-3"
            >
              {isActive && (
                <motion.span
                  layoutId="skill-indicator"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-lg bg-marigold"
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div
        id={PANEL_ID}
        role="tabpanel"
        aria-labelledby={tabId(group.id)}
        tabIndex={0}
        className="mt-4 rounded-2xl lg:min-h-[20.75rem]"
      >
        <ul key={group.id} className="flex flex-wrap gap-3" style={{ "--columns": columnsFor(group.skills.length) } as CSSProperties}>
          {group.skills.map((skill, index) => (
            <SkillTile key={skill.name} skill={skill} index={index} />
          ))}
        </ul>
      </div>
    </section>
  );
}
