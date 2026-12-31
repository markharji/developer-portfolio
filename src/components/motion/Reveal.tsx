"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { usePageRevealed } from "@/lib/intro";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before starting. */
  delay?: number;
  /** "load" plays on mount; "view" plays the first time it scrolls in. */
  on?: "load" | "view";
}

const hidden = { opacity: 0, y: 20 };
const shown = { opacity: 1, y: 0 };

/**
 * Fades and lifts its children in once. The hidden state is the same for every
 * visitor so server and client markup match; reduced motion skips the tween.
 */
export function Reveal({ children, className, delay = 0, on = "view" }: RevealProps) {
  const reduced = useReducedMotion();
  const revealed = usePageRevealed();
  const transition = reduced ? { duration: 0 } : { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const };
  const trigger =
    on === "load" ? { animate: revealed ? shown : hidden } : { whileInView: shown, viewport: { once: true, amount: 0.25 } };

  return (
    <motion.div data-motion className={className} initial={hidden} transition={transition} {...trigger}>
      {children}
    </motion.div>
  );
}
