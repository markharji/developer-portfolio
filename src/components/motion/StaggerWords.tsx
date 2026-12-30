"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment } from "react";

export const WORD_DURATION = 0.55;
export const WORD_STAGGER = 0.05;

interface StaggerWordsProps {
  text: string;
  className?: string;
  /** Seconds before the first word starts. */
  delay?: number;
}

/** Reveals text word by word. Screen readers get the sentence in one piece. */
export function StaggerWords({ text, className, delay = 0 }: StaggerWordsProps) {
  const reduced = useReducedMotion();

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, index) => (
          <Fragment key={`${word}-${index}`}>
            <motion.span
              data-motion
              className="inline-block"
              initial={{ opacity: 0, y: "0.45em" }}
              animate={{ opacity: 1, y: "0em" }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: WORD_DURATION, delay: delay + index * WORD_STAGGER, ease: [0.22, 1, 0.36, 1] }
              }
            >
              {word}
            </motion.span>{" "}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
