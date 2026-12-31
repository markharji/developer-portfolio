"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { VINTA, type Stripe } from "@/lib/vinta";

const FAR_SWELL = "M0 20 Q50 4 100 20 T200 20 T300 20 T400 20 T500 20 T600 20 T700 20 T800 20 V400 H0 Z";
const NEAR_SWELL = "M0 22 Q80 0 160 22 T320 22 T480 22 T640 22 T800 22 T960 22 V400 H0 Z";

/** Longest wait for the typeface once the boat is ready. */
const FONT_WAIT_MS = 1500;

const settled = (animations: Animation[]) => Promise.allSettled(animations.map((animation) => animation.finished));

/**
 * The loading screen: a vinta is built from the waterline up, one stripe per
 * role, then sails off and draws the page open behind it. It is plain markup
 * and CSS (see intro.css), so it moves before any script has loaded.
 */
export function Intro({ stripes }: { stripes: readonly Stripe[] }) {
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = document.documentElement;
    if (page.dataset.intro !== "build") return;

    const leave = async () => {
      if (page.dataset.intro !== "build") return;
      page.dataset.intro = "leave";
      await settled(scene.current?.getAnimations() ?? []);
      delete page.dataset.intro;
    };

    // The waves never end, so only the building counts.
    const building = (root.current?.getAnimations({ subtree: true }) ?? []).filter(
      (animation) => animation.effect?.getTiming().iterations !== Infinity,
    );
    const fonts = Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS))]);
    void Promise.all([settled(building), fonts]).then(leave);

    // Anyone in a hurry goes straight in.
    const listening = new AbortController();
    const options = { signal: listening.signal, passive: true };
    for (const type of ["pointerdown", "keydown", "wheel", "touchmove"]) window.addEventListener(type, leave, options);
    return () => listening.abort();
  }, []);

  return (
    <div ref={root} aria-hidden="true" data-testid="intro" className="intro">
      <div ref={scene} className="intro-scene">
        <div className="intro-sheet">
          <div className="intro-wake">
            {stripes.map((stripe) => (
              <span key={stripe.id} style={{ background: stripe.color }} />
            ))}
          </div>
          <div className="intro-sea">
            <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="intro-far">
              <path d={FAR_SWELL} />
            </svg>
          </div>
        </div>
        <svg viewBox={VINTA.viewBox} className="intro-boat">
          <defs>
            <clipPath id="intro-sail">
              <path d={VINTA.sail} />
            </clipPath>
          </defs>
          <g clipPath="url(#intro-sail)">
            {stripes.map((stripe, index) => (
              <rect
                key={stripe.id}
                className="intro-stripe"
                style={{ "--order": index } as CSSProperties}
                x={stripe.x}
                width={stripe.width + 0.75}
                height={390}
                fill={stripe.color}
              />
            ))}
          </g>
          <path d={VINTA.mast} pathLength={1} className="intro-mast" />
          <path d={VINTA.spar} pathLength={1} className="intro-spar" />
          <path d={VINTA.hull} className="intro-hull" />
        </svg>
        <div className="intro-sheet">
          <div className="intro-sea intro-sea-near">
            <svg viewBox="0 0 960 400" preserveAspectRatio="none" className="intro-near">
              <path d={NEAR_SWELL} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
