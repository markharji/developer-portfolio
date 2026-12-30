"use client";

import { motion, useReducedMotion } from "motion/react";

interface ScaleXProps {
  from: number;
  to: number;
  origin: "left" | "right";
  duration: number;
  className?: string;
}

/** Stretches or retracts a block horizontally the first time it scrolls in. */
export function ScaleX({ from, to, origin, duration, className }: ScaleXProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      className={className}
      style={{ originX: origin === "left" ? 0 : 1 }}
      initial={{ scaleX: from }}
      whileInView={{ scaleX: to }}
      viewport={{ once: true, amount: 0 }}
      transition={reduced ? { duration: 0 } : { duration, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}
