"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useRef, useState, type CSSProperties } from "react";
import { PROJECT_CATEGORIES, projects, type Project, type ProjectCategory } from "@/data/portfolio";
import { getRole, sailVar } from "@/lib/roles";
import { StaggerWords } from "./motion/StaggerWords";
import { ProjectDrawer } from "./ProjectDrawer";

type Filter = "All" | ProjectCategory;

const filters: readonly Filter[] = ["All", ...PROJECT_CATEGORIES];

const matches = (project: Project, filter: Filter): boolean =>
  filter === "All" || project.categories.includes(filter);

/** Column spans for a 6-column grid, so any number of cards fills its rows. */
function spanFor(index: number, count: number): string {
  if (count === 1) return "md:col-span-6";
  const lastOfOdd = count % 2 === 1 && index === count - 1;
  if (lastOfOdd) return "md:col-span-6";
  const wideFirst = Math.floor(index / 2) % 2 === 0;
  const isFirst = index % 2 === 0;
  return wideFirst === isFirst ? "md:col-span-4" : "md:col-span-2";
}

export function Projects() {
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("All");
  const [selected, setSelected] = useState<Project | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const visible = projects.filter((project) => matches(project, filter));
  const close = useCallback(() => setSelected(null), []);

  return (
    <section id="work" aria-labelledby="work-title" className="dissolve shell pt-24 lg:pt-32">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 id="work-title" className="type-display text-section">
          <StaggerWords text="Selected work" on="view" />
        </h2>
        <div role="group" aria-label="Filter projects by area" className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
              className="h-11 rounded-lg bg-panel px-3 sm:px-4 font-medium text-soft hover:text-ink aria-pressed:bg-ink aria-pressed:text-ground"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="sr-only">
        Showing {visible.length} of {projects.length} projects
      </p>

      <ul className="relative mt-8 grid gap-4 md:grid-cols-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project, index) => {
            const role = getRole(project.roleId);
            return (
              <motion.li
                key={project.id}
                layout="position"
                initial={{ opacity: 0, scale: reduced ? 1 : 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduced ? 1 : 0.96 }}
                transition={reduced ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={spanFor(index, visible.length)}
              >
                <motion.article
                  whileHover={reduced ? undefined : { y: -6 }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  className={`settle group relative isolate flex h-full min-h-64 flex-col rounded-3xl p-6 sm:p-8 ${index % 2 === 0 ? "[--travel:2.5rem]" : "[--travel:6.5rem]"}`}
                >
                  <span
                    aria-hidden="true"
                    className="role-tint absolute inset-0 -z-10 rounded-3xl"
                    style={{ "--role-color": sailVar(role.color) } as CSSProperties}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 shadow-(--lift) transition-opacity duration-200 group-hover:opacity-100 motion-reduce:transition-none"
                  />
                  <span
                    aria-hidden="true"
                    className="drift pennant h-11 w-9"
                    style={{ background: sailVar(role.color) }}
                  />
                  <h3 className="type-heading mt-auto max-w-[28ch] pt-10 text-card">
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      className="text-left after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-(--focus)"
                      onClick={(event) => {
                        opener.current = event.currentTarget;
                        setSelected(project);
                      }}
                    >
                      {project.title}
                    </button>
                  </h3>
                  <p className="mt-2 max-w-[46ch] text-soft">{project.teaser}</p>
                  <p className="mt-5 font-medium">{role.company}</p>
                </motion.article>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <ProjectDrawer project={selected} onClose={close} opener={opener} />
    </section>
  );
}
