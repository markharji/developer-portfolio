"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { VINTA, type Stripe } from "@/lib/vinta";

const SWELL = "M0 26 Q75 6 150 26 T300 26 T450 26 T600 26 T750 26 T900 26 T1050 26 T1200 26 V120 H0 Z";

/** The boat from the top of the page, sailing across as the page ends. */
export function HomewardBoat({ stripes }: { stripes: readonly Stripe[] }) {
  const reduced = useReducedMotion();
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: container, offset: ["start end", "end end"] });
  const x = useTransform(scrollYProgress, (value) => `${value * 58}%`);

  return (
    <div ref={container} aria-hidden="true" className="pointer-events-none relative h-40 sm:h-52">
      {/* As wide as the panel, so a percentage moves the boat along the water. */}
      <motion.div className="absolute inset-0 motion-reduce:translate-x-[55%]" style={reduced ? undefined : { x }}>
        <svg viewBox={VINTA.viewBox} className="absolute bottom-6 left-4 h-32 sm:bottom-8 sm:left-10 sm:h-44">
          <defs>
            <clipPath id="homeward-sail">
              <path d={VINTA.sail} />
            </clipPath>
          </defs>
          <g clipPath="url(#homeward-sail)">
            {stripes.map((stripe) => (
              <rect key={stripe.id} x={stripe.x} width={stripe.width + 0.75} height={390} fill={stripe.color} />
            ))}
          </g>
          <path d={VINTA.mast} stroke="#f1f4ec" strokeWidth="7" strokeLinecap="round" />
          <path d={VINTA.spar} stroke="#f1f4ec" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d={VINTA.hull} fill="#f1f4ec" />
        </svg>
      </motion.div>
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-14 w-full sm:h-16">
        <path d={SWELL} fill="var(--swell)" />
      </svg>
    </div>
  );
}
