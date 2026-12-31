"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { film } from "@/data/portfolio";
import type { Stripe } from "@/lib/vinta";
import { Boat } from "./Boat";
import { StaggerWords } from "./motion/StaggerWords";

const SRC = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/film/mark-mating-film.mp4`;

/** Two swells drawn at different speeds, so the water has depth. */
const FAR_SWELL = "M0 34 Q100 10 200 34 T400 34 T600 34 T800 34 T1000 34 T1200 34 T1400 34 T1600 34 V400 H0 Z";
const NEAR_SWELL = "M0 40 Q133 8 266 40 T532 40 T798 40 T1064 40 T1330 40 T1596 40 T1862 40 V400 H0 Z";

/**
 * A short film about Mark. Until it plays, its first scene is drawn live: sea,
 * boat and moon move at their own speeds as the page scrolls, seen through a
 * sail that opens into the full frame. The film downloads only when played,
 * and the rest of the page dims while it runs.
 */
export function Film({ stripes }: { stripes: readonly Stripe[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasArrived, setHasArrived] = useState(false);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.intersectionRatio >= 0.3) setHasArrived(true);
        // Scrolled past: bring the lights back up.
        else video.current?.pause();
      },
      { threshold: [0, 0.3] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const play = () => {
    setIsOpen(true);
    // Centred, the mask is fully open and the controls are on screen.
    stage.current?.scrollIntoView({ block: "center" });
    video.current?.focus({ preventScroll: true });
    // Browsers may refuse to play; the native controls are there either way.
    video.current?.play().catch(() => undefined);
  };

  const finish = () => {
    setIsPlaying(false);
    if (document.fullscreenElement) return;
    const hadFocus = document.activeElement === video.current;
    setIsOpen(false);
    if (hadFocus) requestAnimationFrame(() => playButton.current?.focus({ preventScroll: true }));
  };

  // The scene is night in both themes, so its pale stripe stays pale.
  const night = { "--sail-shell": "#f1efe3", "--focus": "#f5b82e" } as CSSProperties;

  return (
    <section id="film" aria-labelledby="film-title" className="shell relative pt-4">
      <div aria-hidden="true" data-testid="house-lights" className="house-lights" data-down={isPlaying || undefined} />
      <div
        ref={stage}
        className="film-stage relative aspect-video rounded-3xl bg-[#0b2529] text-[#f1f4ec]"
        style={night}
        data-arrived={hasArrived || undefined}
      >
        <div aria-hidden="true" className="film-scene" data-hidden={isOpen || undefined}>
          <div className="film-layer film-moon">
            <span />
          </div>
          <div className="film-layer film-far">
            <svg viewBox="0 0 1600 400" preserveAspectRatio="none">
              <path d={FAR_SWELL} fill="#1f5760" />
            </svg>
          </div>
          <div className="film-layer film-boat">
            <Boat stripes={stripes} clipId="film-sail" color="#f1f4ec" lineWidth={5} className="film-hull" />
          </div>
          <div className="film-layer film-near">
            <svg viewBox="0 0 1862 400" preserveAspectRatio="none">
              <path d={NEAR_SWELL} fill="#123c43" />
            </svg>
          </div>
        </div>

        <video
          ref={video}
          src={SRC}
          preload="none"
          playsInline
          controls={isOpen}
          tabIndex={isOpen ? 0 : -1}
          aria-hidden={!isOpen}
          aria-label={film.title}
          aria-describedby="film-description"
          data-open={isOpen || undefined}
          className="film-video"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={finish}
        />

        <div className="film-title" data-hidden={isOpen || undefined} inert={isOpen}>
          <h2 id="film-title" className="type-display max-w-[12ch] text-section">
            <StaggerWords text={film.title} on="view" />
          </h2>
          <button
            ref={playButton}
            type="button"
            onClick={play}
            className="film-play mt-4 w-fit rounded-lg after:absolute after:inset-0 sm:mt-6"
          >
            <span className="flex h-11 items-center gap-2.5 rounded-lg bg-marigold px-4 font-semibold text-deep sm:h-12 sm:px-5">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-current">
                <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
              </svg>
              Play film
            </span>
          </button>
        </div>
      </div>
      <p id="film-description" className="sr-only">
        {film.description}
      </p>
    </section>
  );
}
