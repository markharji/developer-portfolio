"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { skillGroups } from "@/data/portfolio";

const tabId = (id: string) => `skill-tab-${id}`;
const PANEL_ID = "skill-panel";

export function SkillMatrix() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = skillGroups[active];

  const onKeyDown = (event: KeyboardEvent) => {
    const last = skillGroups.length - 1;
    const targets: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  if (!group) return null;

  return (
    <section id="skills" aria-labelledby="skills-title" className="shell pt-28 lg:pt-40">
      <h2 id="skills-title" className="type-display text-[clamp(2.25rem,5vw,4rem)]">
        Skills
      </h2>
      <div className="mt-10 grid gap-4 lg:grid-cols-12">
        <div
          role="tablist"
          aria-label="Skill groups"
          onKeyDown={onKeyDown}
          className="flex flex-wrap gap-1 self-start lg:col-span-4 lg:flex-col"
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
                onClick={() => setActive(index)}
                className="relative h-11 rounded-lg px-4 text-left font-medium text-soft hover:text-ink aria-selected:text-deep lg:h-12 lg:text-lg"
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
          className="min-h-[36rem] rounded-3xl bg-panel p-6 sm:min-h-[27rem] sm:p-8 lg:col-span-8"
        >
          <motion.ul
            key={group.id}
            initial={{ opacity: reduced ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
            className="grid gap-x-8 gap-y-4 sm:grid-cols-2 sm:gap-y-5"
          >
            {group.skills.map((skill) => (
              <li key={skill} className="type-heading text-xl lg:text-2xl">
                {skill}
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
