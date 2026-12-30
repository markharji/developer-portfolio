"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/** Thin bar showing how far down the page you are. */
export function ScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      data-testid="scroll-progress"
      className="fixed inset-x-0 top-0 z-40 h-1 origin-left bg-marigold"
      style={{ scaleX: reduced ? scrollYProgress : smooth }}
    />
  );
}
