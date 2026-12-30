"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef, type ReactNode } from "react";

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
      <ol className="grid gap-16">{children}</ol>
    </div>
  );
}

export function TimelineItem({ children, color }: { children: ReactNode; color: string }) {
  const reduced = useReducedMotion();

  return (
    <li className="relative pl-11 sm:pl-14">
      <span aria-hidden="true" className="pennant absolute left-0 top-1 h-6 w-5" style={{ background: color }} />
      <motion.div
        data-motion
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
