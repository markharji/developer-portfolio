"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { PROJECT_LINKS, isLive, type Project } from "@/data/portfolio";
import { formatRange, getRole, sailVar } from "@/lib/roles";

interface ProjectDrawerProps {
  project: Project | null;
  onClose: () => void;
  /** Gets focus back when the drawer closes. */
  opener: RefObject<HTMLButtonElement | null>;
}

export function ProjectDrawer({ project, onClose, opener }: ProjectDrawerProps) {
  const isOpen = project !== null;
  // The portal target only exists in the browser, so wait for the first open.
  const [hasOpened, setHasOpened] = useState(false);
  if (isOpen && !hasOpened) setHasOpened(true);

  useEffect(() => {
    if (!isOpen) return;
    const site = document.getElementById("site");
    const root = document.documentElement;
    if (site) site.inert = true;
    // Hold the width the scrollbar took so the page behind does not jump.
    root.style.paddingRight = `${window.innerWidth - root.clientWidth}px`;
    root.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (site) site.inert = false;
      root.style.overflow = "";
      root.style.paddingRight = "";
      opener.current?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose, opener]);

  if (!hasOpened) return null;

  return createPortal(
    <AnimatePresence>{project && <Panel key={project.id} project={project} onClose={onClose} />}</AnimatePresence>,
    document.body,
  );
}

function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-3 grid gap-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden="true" className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-soft" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Panel({ project, onClose }: { project: Project; onClose: () => void }) {
  const reduced = useReducedMotion();
  const closeButton = useRef<HTMLButtonElement>(null);
  const role = getRole(project.roleId);
  const links = PROJECT_LINKS[project.id];
  const offscreen = reduced ? { opacity: 0 } : { x: "100%" };
  const onscreen = reduced ? { opacity: 1 } : { x: 0 };

  useEffect(() => {
    closeButton.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="fixed inset-0 z-50">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-[#04161a]/75"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : 0.25 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        className="absolute inset-y-0 right-0 w-full overflow-y-auto overscroll-contain bg-panel sm:max-w-[40rem] sm:rounded-l-3xl"
        initial={offscreen}
        animate={onscreen}
        exit={offscreen}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 36 }}
      >
        <div className="sticky top-0 z-10 flex justify-end bg-panel px-4 pt-4">
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            className="h-11 rounded-lg bg-raised px-5 font-semibold hover:brightness-110"
          >
            Close
          </button>
        </div>
        <div className="px-6 pb-14 sm:px-10">
          <span aria-hidden="true" className="pennant block h-14 w-11" style={{ background: sailVar(role.color) }} />
          <h2 id="case-title" className="type-heading mt-6 text-[clamp(1.75rem,4vw,2.5rem)]">
            {project.title}
          </h2>
          <p className="mt-3 text-soft">
            {role.title} at {role.company}, {formatRange(role)}
          </p>

          <div className="mt-10 grid gap-10">
            <section>
              <h3 className="type-heading text-xl">Problem</h3>
              <p className="mt-3">{project.problem}</p>
            </section>
            <section>
              <h3 className="type-heading text-xl">Architecture</h3>
              <BulletList items={project.architecture} />
            </section>
            <section>
              <h3 className="type-heading text-xl">Stack</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.stack.map((item) => (
                  <li key={item} className="rounded-md bg-raised px-3 py-1 text-[0.9375rem]">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
            <section className="rounded-2xl bg-marigold p-6 text-deep [&_.bg-soft]:bg-deep">
              <h3 className="type-heading text-xl">Impact</h3>
              <BulletList items={project.impact} />
            </section>
            {(isLive(links.live) || isLive(links.repo)) && (
              <div className="flex flex-wrap gap-6 font-semibold underline underline-offset-4">
                {isLive(links.live) && <a href={links.live}>Visit the site</a>}
                {isLive(links.repo) && <a href={links.repo}>View the code</a>}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
