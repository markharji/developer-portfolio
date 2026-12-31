"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef, type CSSProperties, type ReactNode } from "react";

/** A vertical line that fills as the list scrolls past. */
export function Timeline({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: container, offset: ["start 65%", "end 65%"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  return (
    <div ref={container} className="relative">
      <div aria-hidden="true" className="absolute inset-y-2 left-[9px] w-0.5 bg-line">
        <motion.div
          data-testid="timeline-fill"
          className="h-full origin-top bg-ink motion-reduce:transform-none!"
          style={{ scaleY: reduced ? scrollYProgress : smooth }}
        />
      </div>
      <ol className="group/roles grid gap-10 lg:gap-2">{children}</ol>
    </div>
  );
}

interface TimelineItemProps {
  anchor: string;
  children: ReactNode;
  color: string;
}

/** On desktop, pointing at a role lifts it and quiets the others. */
export function TimelineItem({ anchor, children, color }: TimelineItemProps) {
  const reduced = useReducedMotion();

  return (
    <li
      id={anchor}
      className="group/role relative scroll-mt-24 pl-11 transition-opacity duration-200 sm:pl-14 lg:py-7 lg:pr-6 lg:group-hover/roles:opacity-45 lg:hover:opacity-100! motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-8 right-0 hidden scale-[0.985] role-tint rounded-2xl opacity-0 transition-[opacity,transform] duration-300 ease-out group-hover/role:scale-100 group-hover/role:opacity-100 motion-reduce:transition-none lg:block"
        style={{ "--role-color": color } as CSSProperties}
      />
      <span
        aria-hidden="true"
        className="pennant absolute left-0 top-0 h-6 w-5 origin-left transition-transform duration-300 ease-out lg:top-7 lg:group-hover/role:scale-150 motion-reduce:transition-none"
        style={{ background: color }}
      />
      <motion.div
        data-motion
        className="relative"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={reduced ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </li>
  );
}
