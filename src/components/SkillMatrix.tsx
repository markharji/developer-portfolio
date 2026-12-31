"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { skillGroups, type Skill } from "@/data/portfolio";
import { inkOn } from "@/lib/color";
import { CONCEPT_COLOR, logoColor } from "@/lib/skills";
import { Icon } from "./Icon";
import { Splash, tapSplash, trackSplash } from "./motion/Splash";
import { StaggerWords } from "./motion/StaggerWords";

const tabId = (id: string) => `skill-tab-${id}`;
const PANEL_ID = "skill-panel";

/** Widest row that divides the tiles evenly, so no group ends on stragglers. */
const columnsFor = (count: number) => [6, 5, 4].find((columns) => count % columns === 0) ?? 6;

/** Furthest a card leans, in degrees. */
const MAX_TILT = 18;
const tiltSpring = { stiffness: 220, damping: 14, mass: 0.6 };
/** How far the logo and name slide per degree, so they float above the card. */
const LOGO_DEPTH = 0.55;
const NAME_DEPTH = 0.3;

function SkillTile({ skill, index }: { skill: Skill; index: number }) {
  const reduced = useReducedMotion();
  const color = skill.color ?? CONCEPT_COLOR;
  const ink = inkOn(color);
  const colors = {
    "--splash-color": color,
    "--splash-ink": ink,
    "--glare-near": ink === "#fff" ? "transparent" : "rgb(255 255 255 / 0.4)",
    "--glare-far": ink === "#fff" ? "rgb(0 0 0 / 0.38)" : "transparent",
    "--logo": logoColor(skill.color),
  } as CSSProperties;
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, tiltSpring);
  const rotateY = useSpring(tiltY, tiltSpring);
  const lift = useMotionValue(1);
  const scale = useSpring(lift, tiltSpring);
  const logoX = useTransform(rotateY, (degrees) => degrees * LOGO_DEPTH);
  const logoY = useTransform(rotateX, (degrees) => degrees * -LOGO_DEPTH);
  const nameX = useTransform(rotateY, (degrees) => degrees * NAME_DEPTH);
  const nameY = useTransform(rotateX, (degrees) => degrees * -NAME_DEPTH);

  // Measured on the list item, which stays flat, so the card cannot tilt
  // itself out from under the pointer.
  const tilt = (event: PointerEvent<HTMLLIElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    tiltX.set((0.5 - y) * 2 * MAX_TILT);
    tiltY.set((x - 0.5) * 2 * MAX_TILT);
    lift.set(1.06);
    event.currentTarget.style.setProperty("--glare-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--glare-y", `${y * 100}%`);
  };
  const level = () => {
    tiltX.set(0);
    tiltY.set(0);
    lift.set(1);
  };

  return (
    <motion.li
      data-motion
      className="group/tile relative flex min-w-0 grow basis-[calc(50%-0.375rem)] sm:basis-44 lg:basis-[calc((100%-(var(--columns)-1)*0.75rem)/var(--columns)-1px)] hover:z-10"
      initial={{ opacity: 0, y: 24, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 22, delay: index * 0.03 }}
      onPointerMove={tilt}
      onPointerLeave={level}
    >
      <div className="flex w-full" style={colors}>
        <motion.div
          className="splash flex min-h-30 w-full flex-col justify-between gap-5 rounded-2xl bg-panel p-4 sm:min-h-36 sm:p-5"
          style={{ rotateX, rotateY, scale, transformPerspective: 600 }}
          onPointerEnter={trackSplash}
          onPointerLeave={trackSplash}
          onClick={tapSplash}
        >
          <Splash />
          <span aria-hidden="true" className="glare" />
          <motion.span className="w-fit" style={{ x: logoX, y: logoY }}>
            <span data-logo className="block w-fit">
              <Icon id={skill.icon} className="size-8 sm:size-9" />
            </span>
          </motion.span>
          <motion.span className="font-semibold leading-snug [overflow-wrap:anywhere]" style={{ x: nameX, y: nameY }}>
            {skill.name}
          </motion.span>
        </motion.div>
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
    <section id="skills" aria-labelledby="skills-title" className="dissolve shell pt-24 lg:pt-32">
      <h2 id="skills-title" className="type-display text-section">
        <StaggerWords text="Skills" on="view" />
      </h2>
      <div
        role="tablist"
        aria-label="Skill groups"
        onKeyDown={onKeyDown}
        className="no-scrollbar relative -mx-5 mt-5 flex gap-1 overflow-x-auto px-5 py-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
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
        className="mt-4 rounded-2xl lg:min-h-[18.75rem]"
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
