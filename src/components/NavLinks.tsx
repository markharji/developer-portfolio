"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const links = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "play", label: "Play" },
  { id: "contact", label: "Contact" },
] as const;

/** Main links, with a highlight that slides to the section being read. */
export function NavLinks() {
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const inView = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inView.add(target.id);
          else inView.delete(target.id);
        }
        setCurrent(links.findLast(({ id }) => inView.has(id))?.id ?? null);
      },
      // Only the middle of the screen counts.
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const { id } of links) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <ul className="flex sm:gap-1">
      {links.map(({ id, label }) => (
        <li key={id} className={id === "play" ? "hidden sm:block" : undefined}>
          <a
            href={`#${id}`}
            aria-current={current === id ? "true" : undefined}
            className="relative flex h-10 items-center rounded-xl px-2 text-small font-medium sm:px-3.5"
          >
            {current === id && (
              <motion.span
                layoutId="nav-highlight"
                aria-hidden="true"
                className="absolute inset-0 rounded-xl bg-ink/12"
                transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative">{label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
