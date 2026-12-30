"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";

export interface Stripe {
  id: string;
  anchor: string;
  company: string;
  months: number;
  tenure: string;
  color: string;
}

const SAIL_LEFT = 24;
const SAIL_WIDTH = 356;

/**
 * A vinta, the striped sailboat of Zamboanga City. One stripe per role, oldest
 * first, each as wide as the time spent there. The boat leans toward the
 * pointer, and pointing at a role picks out its stripe.
 */
export function HeroSail({ stripes }: { stripes: readonly Stripe[] }) {
  const reduced = useReducedMotion();
  const container = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: container, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const lean = useMotionValue(0);
  const rotate = useSpring(lean, { stiffness: 60, damping: 9 });
  const [focused, setFocused] = useState<string | null>(null);

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    lean.set(((event.clientX - box.left) / box.width - 0.5) * 9);
  };

  const total = stripes.reduce((sum, stripe) => sum + stripe.months, 0);
  const bands = stripes.map((stripe, index) => {
    const before = stripes.slice(0, index).reduce((sum, item) => sum + item.months, 0);
    return {
      ...stripe,
      x: SAIL_LEFT + (before / total) * SAIL_WIDTH,
      width: (stripe.months / total) * SAIL_WIDTH,
    };
  });

  return (
    <figure
      ref={container}
      onPointerMove={onPointerMove}
      onPointerLeave={() => lean.set(0)}
      className="relative flex flex-col overflow-hidden rounded-3xl bg-panel p-6 sm:p-8 lg:col-span-5"
    >
      <motion.div style={{ y: reduced ? 0 : drift }} className="flex flex-1 items-center justify-center" data-testid="hero-visual">
        <motion.svg
          viewBox="0 0 400 460"
          aria-hidden="true"
          className="w-full max-w-[25rem] overflow-visible lg:max-w-[28rem]"
          style={{ rotate, originX: 0.5, originY: 0.95 }}
        >
          <defs>
            <clipPath id="sail-shape">
              <path d="M24 118 Q196 26 380 14 L352 336 Q196 376 58 350 Z" />
            </clipPath>
          </defs>
          <g clipPath="url(#sail-shape)">
            {bands.map((band, index) => (
              <motion.rect
                key={band.id}
                data-motion
                x={band.x}
                y={0}
                width={band.width + 0.75}
                height={390}
                fill={band.color}
                style={{ originX: 0.5, originY: 0 }}
                initial={{ scaleY: 0, opacity: 1 }}
                animate={{ scaleY: 1, opacity: focused && focused !== band.id ? 0.2 : 1 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : {
                        duration: 0.8,
                        delay: 0.25 + index * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                        opacity: { duration: 0.2 },
                      }
                }
                onPointerEnter={() => setFocused(band.id)}
                onPointerLeave={() => setFocused(null)}
              />
            ))}
          </g>
          <path d="M210 66 L204 412" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
          <path d="M20 121 Q196 26 386 12" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M8 392 Q200 420 392 384 Q352 446 206 446 Q60 446 8 392 Z" fill="var(--ink)" />
        </motion.svg>
      </motion.div>
      <figcaption className="relative mt-6">
        <p className="max-w-[44ch] text-[0.9375rem] text-soft">
          A vinta, the sailboat of Zamboanga City. Each stripe is a role, as wide as the time I spent in it.
        </p>
        <ul className="mt-4 flex flex-wrap -mx-2 gap-x-1 text-[0.9375rem]">
          {bands.map((band) => (
            <li key={band.id}>
              <a
                href={`#${band.anchor}`}
                className="flex h-9 items-center gap-2 rounded-md px-2 hover:bg-raised"
                onPointerEnter={() => setFocused(band.id)}
                onPointerLeave={() => setFocused(null)}
                onFocus={() => setFocused(band.id)}
                onBlur={() => setFocused(null)}
              >
                <span aria-hidden="true" className="pennant h-4 w-3" style={{ background: band.color }} />
                <span>
                  {band.company} <span className="text-soft">{band.tenure}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
