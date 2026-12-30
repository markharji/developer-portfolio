"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { Splash, trackSplash } from "./Splash";

interface MagneticLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  /** Colour that floods the button on hover, and the text colour on top of it. */
  splash: { color: string; ink: string };
}

const PULL = 0.35;
const spring = { stiffness: 220, damping: 16, mass: 0.4 };

/** A link that leans toward a nearby mouse pointer and springs back. */
export function MagneticLink({ href, children, className = "", splash }: MagneticLinkProps) {
  const reduced = useReducedMotion();
  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);
  const x = useSpring(pullX, spring);
  const y = useSpring(pullY, spring);
  // The label travels a little further than the button, which gives it depth.
  const labelX = useTransform(x, (value) => value * 0.4);
  const labelY = useTransform(y, (value) => value * 0.4);

  const colors = { "--splash-color": splash.color, "--splash-ink": splash.ink } as CSSProperties;

  const attract = (event: PointerEvent<HTMLSpanElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    pullX.set((event.clientX - box.left - box.width / 2) * PULL);
    pullY.set((event.clientY - box.top - box.height / 2) * PULL);
  };

  const release = () => {
    pullX.set(0);
    pullY.set(0);
  };

  return (
    // The padding is the magnetic field. It stays still while the link moves.
    <span
      className="-m-3 inline-block max-w-[calc(100%+1.5rem)] p-3"
      style={colors}
      onPointerMove={attract}
      onPointerLeave={release}
    >
      <motion.a
        href={href}
        data-testid="magnetic"
        className={`splash inline-flex max-w-full items-center ${className}`}
        style={{ x, y }}
        whileTap={reduced ? undefined : { scale: 0.96 }}
        onPointerEnter={trackSplash}
        onPointerLeave={trackSplash}
      >
        <Splash />
        <motion.span className="inline-flex min-w-0 items-center gap-2.5" style={{ x: labelX, y: labelY }}>
          {children}
        </motion.span>
      </motion.a>
    </span>
  );
}
