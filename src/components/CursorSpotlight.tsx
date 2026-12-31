"use client";

import { motion, useMotionValue } from "motion/react";
import { useEffect, useState } from "react";

/**
 * A soft pool of light under the mouse. Dark theme only (see `.spotlight` in
 * globals.css), and it never appears for touch, where there is no cursor.
 */
export function CursorSpotlight() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [isOn, setIsOn] = useState(false);

  useEffect(() => {
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set(event.clientX);
      y.set(event.clientY);
      setIsOn(true);
    };
    const hide = () => setIsOn(false);

    window.addEventListener("pointermove", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("pointermove", follow);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, [x, y]);

  return (
    <motion.div aria-hidden="true" data-testid="spotlight" className="spotlight" data-on={isOn || undefined} style={{ x, y }} />
  );
}
