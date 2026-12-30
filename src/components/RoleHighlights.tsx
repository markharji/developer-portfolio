"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";

const VISIBLE = 3;

/** Leads with the strongest points and folds the rest away on longer roles. */
export function RoleHighlights({ company, highlights }: { company: string; highlights: readonly string[] }) {
  const reduced = useReducedMotion();
  const listId = useId();
  const [expanded, setExpanded] = useState(false);
  // Folding away a single line would cost more than it saves.
  const folds = highlights.length > VISIBLE + 1;
  const shown = folds && !expanded ? highlights.slice(0, VISIBLE) : highlights;

  return (
    <>
      <ul id={listId} className="mt-4 grid max-w-[62ch] gap-2.5">
        {shown.map((highlight, index) =>
          index < VISIBLE || !folds ? (
            <li key={highlight}>{highlight}</li>
          ) : (
            <motion.li
              key={highlight}
              initial={{ opacity: 0, y: reduced ? 0 : -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.35, delay: (index - VISIBLE) * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              {highlight}
            </motion.li>
          ),
        )}
      </ul>
      {folds && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((value) => !value)}
          className="-ml-3 mt-2 flex h-11 items-center gap-2 rounded-lg px-3 font-semibold hover:bg-raised"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            className={`size-3 transition-transform duration-300 motion-reduce:transition-none ${expanded ? "rotate-45" : ""}`}
          >
            <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {expanded ? "Show less" : `Show ${highlights.length - VISIBLE} more`}
          <span className="sr-only"> about {company}</span>
        </button>
      )}
    </>
  );
}
