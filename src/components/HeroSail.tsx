"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import { VINTA, type Stripe } from "@/lib/vinta";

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

  return (
    <figure
      ref={container}
      onPointerMove={onPointerMove}
      onPointerLeave={() => lean.set(0)}
      className="relative flex flex-col overflow-hidden rounded-3xl bg-panel p-6 sm:p-8 lg:col-span-5"
    >
      <motion.div style={{ y: reduced ? 0 : drift }} className="flex flex-1 items-center justify-center" data-testid="hero-visual">
        <motion.svg
          viewBox={VINTA.viewBox}
          aria-hidden="true"
          className="w-full max-w-[25rem] overflow-visible lg:max-w-[28rem]"
          style={{ rotate, originX: 0.5, originY: 0.95 }}
        >
          <defs>
            <clipPath id="sail-shape">
              <path d={VINTA.sail} />
            </clipPath>
          </defs>
          <g clipPath="url(#sail-shape)">
            {stripes.map((stripe, index) => (
              <motion.rect
                key={stripe.id}
                data-motion
                x={stripe.x}
                y={0}
                width={stripe.width + 0.75}
                height={390}
                fill={stripe.color}
                style={{ originX: 0.5, originY: 0 }}
                initial={{ scaleY: 0, opacity: 1 }}
                animate={{ scaleY: 1, opacity: focused && focused !== stripe.id ? 0.2 : 1 }}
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
                onPointerEnter={() => setFocused(stripe.id)}
                onPointerLeave={() => setFocused(null)}
              />
            ))}
          </g>
          <path d={VINTA.mast} stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
          <path d={VINTA.spar} stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d={VINTA.hull} fill="var(--ink)" />
        </motion.svg>
      </motion.div>
      <figcaption className="relative mt-6">
        <p className="max-w-[44ch] text-[0.9375rem] text-soft">
          A vinta, the sailboat of Zamboanga City. Each stripe is a role, as wide as the time I spent in it.
        </p>
        <ul className="mt-4 flex flex-wrap -mx-2 gap-x-1 text-[0.9375rem]">
          {stripes.map((stripe) => (
            <li key={stripe.id}>
              <a
                href={`#${stripe.anchor}`}
                className="flex h-9 items-center gap-2 rounded-md px-2 hover:bg-raised"
                onPointerEnter={() => setFocused(stripe.id)}
                onPointerLeave={() => setFocused(null)}
                onFocus={() => setFocused(stripe.id)}
                onBlur={() => setFocused(null)}
              >
                <span aria-hidden="true" className="pennant h-4 w-3" style={{ background: stripe.color }} />
                <span>
                  {stripe.company} <span className="text-soft">{stripe.tenure}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
