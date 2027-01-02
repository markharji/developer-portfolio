"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import { game, isLive, profile, PROFILE_LINKS } from "@/data/portfolio";
import { animate, cameraAt, createScene, draw, type Scene } from "@/game/draw";
import { loadIcons } from "@/game/icons";
import { legs, skillsPerLeg, totalSkills } from "@/game/legs";
import { createSounds, type Sounds } from "@/game/sounds";
import { advance, createVoyage, VIEW_HEIGHT, type Steering, type Voyage as Course, type VoyageEvent } from "@/game/voyage";
import type { Stripe } from "@/lib/vinta";
import { StaggerWords } from "./motion/StaggerWords";

type Phase = "ready" | "sailing" | "paused" | "finished";

const KEYS: Record<string, readonly [axis: "x" | "y", direction: 1 | -1]> = {
  ArrowRight: ["x", 1],
  ArrowLeft: ["x", -1],
  ArrowDown: ["y", 1],
  ArrowUp: ["y", -1],
  d: ["x", 1],
  a: ["x", -1],
  s: ["y", 1],
  w: ["y", -1],
};

const BEST_KEY = "voyage-best";

function readBest(): number | null {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || null;
  } catch {
    return null;
  }
}

const seconds = (time: number) => `${time.toFixed(1)} s`;

interface Result {
  time: number;
  isBest: boolean;
  best: number;
}

/** Everything the game loop changes many times a second, kept out of React. */
interface Engine {
  course: Course;
  scene: Scene | null;
  held: Set<string>;
  /** Where a finger or the mouse is pulling the boat, in view units. */
  pull: { x: number; y: number } | null;
  viewWidth: number;
  sounds: Sounds | null;
}

function steer({ held, pull, course, viewWidth }: Engine): Steering {
  if (pull) {
    const x = pull.x + cameraAt(course, viewWidth) - course.boat.x;
    const y = pull.y - course.boat.y;
    const distance = Math.hypot(x, y);
    return distance < 14 ? { x: 0, y: 0 } : { x: x / distance, y: y / distance };
  }
  const steering = { x: 0, y: 0 };
  for (const key of held) {
    const move = KEYS[key];
    if (move) steering[move[0]] += move[1];
  }
  return { x: Math.sign(steering.x), y: Math.sign(steering.y) };
}

const keyName = (event: KeyboardEvent) => (event.key.length === 1 ? event.key.toLowerCase() : event.key);

/**
 * A short sailing game about the jobs on this page. The boat starts with a bare
 * mast and earns a stripe at the end of each job's stretch of water.
 */
export function Voyage({ stripes }: { stripes: readonly Stripe[] }) {
  const reduced = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<Phase>("ready");
  const [passed, setPassed] = useState(0);
  const [collected, setCollected] = useState<readonly number[]>(() => legs.map(() => 0));
  const [result, setResult] = useState<Result | null>(null);
  const [hasSound, setHasSound] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const mainButton = useRef<HTMLButtonElement>(null);
  const engine = useRef<Engine>(null);
  engine.current ??= {
    course: createVoyage(skillsPerLeg),
    scene: null,
    held: new Set(),
    pull: null,
    viewWidth: 900,
    sounds: null,
  };

  const total = collected.reduce((sum, count) => sum + count, 0);

  const paint = useCallback(() => {
    const context = canvas.current?.getContext("2d");
    const { scene, course, viewWidth } = engine.current ?? {};
    if (!context || !scene || !course || !viewWidth) return;
    const scale = context.canvas.height / VIEW_HEIGHT;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    draw(context, scene, course, viewWidth);
  }, []);

  // Set the scene, and keep it sharp at any size.
  useEffect(() => {
    const node = canvas.current;
    const current = engine.current;
    if (!node || !current) return;
    const icons = new Map<string, HTMLImageElement>();
    current.scene = createScene(stripes, icons, getComputedStyle(node).fontFamily, reduced);
    // Before the first game the sail is whole.
    current.scene.unfurled = legs.map(() => -9);

    const resizing = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = node;
      if (!clientWidth || !clientHeight) return;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      node.width = Math.round(clientWidth * density);
      node.height = Math.round(clientHeight * density);
      current.viewWidth = (clientWidth / clientHeight) * VIEW_HEIGHT;
      paint();
    });
    resizing.observe(node);

    let isGone = false;
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        nearby.disconnect();
        loadIcons(icons)
          .then(() => !isGone && paint())
          // Without logos the skills are plain discs; the game still works.
          .catch(() => undefined);
      },
      { rootMargin: "600px 0px" },
    );
    nearby.observe(node);

    return () => {
      isGone = true;
      resizing.disconnect();
      nearby.disconnect();
    };
  }, [stripes, reduced, paint]);

  const pause = useCallback(() => {
    engine.current?.held.clear();
    if (engine.current) engine.current.pull = null;
    setPhase((now) => (now === "sailing" ? "paused" : now));
  }, []);

  // Out of sight, the game waits.
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVisible = (entry?.intersectionRatio ?? 0) >= 0.35;
        setIsInView(isVisible);
        if (!isVisible) pause();
      },
      { threshold: [0, 0.35] },
    );
    observer.observe(node);
    const onHide = () => document.hidden && pause();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [pause]);

  useEffect(() => {
    const current = engine.current;
    if (!current) return;
    if (!hasSound) return;
    current.sounds = createSounds();
    return () => {
      current.sounds?.close();
      current.sounds = null;
    };
  }, [hasSound]);

  const react = useCallback((event: VoyageEvent) => {
    const current = engine.current;
    const scene = current?.scene;
    if (!current || !scene) return;
    const { course, sounds } = current;
    switch (event.type) {
      case "pickup": {
        const { leg, index, x, y } = event.pickup;
        scene.words.push({ text: legs[leg]?.skills[index]?.name ?? "", x, y, born: scene.clock });
        sounds?.pickup(course.pickups.filter((pickup) => pickup.taken).length - 1);
        setCollected((counts) => counts.map((count, at) => (at === leg ? count + 1 : count)));
        break;
      }
      case "gate":
        scene.unfurled[event.leg] = scene.clock;
        sounds?.gate();
        setPassed(event.leg + 1);
        break;
      case "bump":
        scene.shake = 1;
        sounds?.bump();
        break;
      case "breeze":
        scene.words.push({ text: "Tailwind", x: course.boat.x + 40, y: course.boat.y, born: scene.clock });
        break;
      case "finish": {
        const before = readBest();
        const isBest = before === null || course.time < before;
        if (isBest) {
          try {
            localStorage.setItem(BEST_KEY, String(course.time));
          } catch {
            // Storage can be blocked; the best time is then not kept.
          }
        }
        sounds?.finish();
        setResult({ time: course.time, isBest, best: isBest ? course.time : before });
        setPhase("finished");
      }
    }
  }, []);

  // The loop. Ashore, only the water moves; reduced motion keeps even that still.
  const isMoving = phase === "sailing" || (isInView && !reduced && phase !== "paused");
  useEffect(() => {
    if (!isMoving) return;
    let frame = 0;
    let before = performance.now();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const current = engine.current;
      if (!current?.scene) return;
      const elapsed = Math.min((now - before) / 1000, 0.1);
      before = now;
      const steering = phase === "sailing" ? steer(current) : { x: 0, y: 0 };
      if (phase === "sailing") {
        for (const event of advance(current.course, steering, elapsed)) react(event);
        if (clock.current) clock.current.textContent = seconds(current.course.time);
      }
      animate(current.scene, current.course, steering, elapsed);
      paint();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isMoving, phase, paint, react]);

  // When the game stops, the next thing to press has the focus.
  useEffect(() => {
    if (phase === "finished" || (phase === "paused" && stage.current?.contains(document.activeElement))) {
      mainButton.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  const takeHelm = () => {
    stage.current?.scrollIntoView({ block: "center" });
    stage.current?.focus({ preventScroll: true });
    setPhase("sailing");
  };

  const start = () => {
    const current = engine.current;
    if (!current?.scene) return;
    current.course = createVoyage(skillsPerLeg);
    Object.assign(current.scene, { unfurled: [], words: [], wake: [], shake: 0, tilt: 0 });
    setPassed(0);
    setCollected(legs.map(() => 0));
    setResult(null);
    takeHelm();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (phase !== "sailing" || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = keyName(event);
    if (key === "Escape" || key === "p") {
      pause();
      return;
    }
    if (!(key in KEYS)) return;
    // The page stays put while the arrows steer.
    event.preventDefault();
    if (engine.current) engine.current.pull = null;
    engine.current?.held.add(key);
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) pause();
  };

  const pullTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const current = engine.current;
    if (!current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const scale = VIEW_HEIGHT / box.height;
    current.pull = { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
  };
  const letGo = () => {
    if (engine.current) engine.current.pull = null;
  };

  const leg = legs[Math.min(passed, legs.length - 1)];
  const isUnderWay = phase === "sailing" || phase === "paused";

  return (
    <section id="play" aria-labelledby="play-title" className="shell pt-28 lg:-scroll-mt-20 lg:pt-36">
      <div className="grid gap-3 lg:grid-cols-12 lg:gap-4">
        <h2 id="play-title" className="type-display text-section lg:col-span-5">
          <StaggerWords text={game.title} on="view" />
        </h2>
        <p className="max-w-[62ch] text-soft lg:col-span-7">{game.intro}</p>
      </div>

      <div
        ref={stage}
        role="application"
        aria-label="Sailing game"
        aria-describedby="play-keys"
        tabIndex={-1}
        data-phase={phase}
        onKeyDown={onKeyDown}
        onKeyUp={(event) => engine.current?.held.delete(keyName(event))}
        onBlur={onBlur}
        className="voyage mt-7"
      >
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="voyage-view"
          onPointerDown={(event) => {
            if (phase !== "sailing") return;
            event.currentTarget.setPointerCapture(event.pointerId);
            pullTo(event);
          }}
          onPointerMove={(event) => engine.current?.pull && pullTo(event)}
          onPointerUp={letGo}
          onPointerCancel={letGo}
        />

        {isUnderWay && leg && (
          <div className="voyage-top">
            <p className="voyage-chip min-w-0">
              <span aria-hidden="true" className="pennant size-3.5 shrink-0" style={{ background: leg.color }} />
              <span className="truncate font-semibold">{leg.company}</span>
              <span className="hidden opacity-80 sm:inline">{leg.range}</span>
            </p>
            <div className="flex shrink-0 gap-2">
              <p className="voyage-chip tabular-nums">
                <span>
                  {total}
                  <span className="opacity-75">/{totalSkills}</span>
                  <span className="sr-only sm:not-sr-only"> skills</span>
                </span>
                <span ref={clock} className="min-w-[3.6em] text-right" aria-hidden="true">
                  0.0 s
                </span>
              </p>
              <button type="button" onClick={pause} aria-label="Pause" className="voyage-chip voyage-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-current">
                  <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {phase !== "sailing" && (
          <div className="voyage-panel">
            {phase === "finished" && result ? (
              <div className="voyage-card">
                <h3 className="type-heading text-lead">You sailed all the way to today</h3>
                <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
                  {[
                    ["Your time", seconds(result.time)],
                    ["Skills", `${total} of ${totalSkills}`],
                    ["Best time", result.isBest ? "This one" : seconds(result.best)],
                  ].map(([name, value]) => (
                    <div key={name}>
                      <dt className="text-small opacity-80">{name}</dt>
                      <dd className="type-heading text-card tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button ref={mainButton} type="button" onClick={start} className="voyage-button voyage-main">
                    Sail again
                  </button>
                  <a href={`mailto:${profile.email}`} className="voyage-button">
                    Email Mark
                  </a>
                  {isLive(PROFILE_LINKS.resumePdf) && (
                    <a href={PROFILE_LINKS.resumePdf} className="voyage-button">
                      Download resume
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="voyage-card">
                <div id="play-keys" className="voyage-keys">
                  <span aria-hidden="true" className="voyage-arrows">
                    <kbd>↑</kbd>
                    <kbd>←</kbd>
                    <kbd>↓</kbd>
                    <kbd>→</kbd>
                  </span>
                  <span className="voyage-for-keys">Steer with the arrow keys. Press Esc to pause.</span>
                  <span className="voyage-for-touch">Touch and hold where you want to sail.</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    ref={mainButton}
                    type="button"
                    onClick={phase === "paused" ? takeHelm : start}
                    className="voyage-button voyage-main"
                  >
                    {phase === "paused" ? "Keep sailing" : "Set sail"}
                  </button>
                  {phase === "paused" && (
                    <button type="button" onClick={start} className="voyage-button">
                      Start over
                    </button>
                  )}
                  <button
                    type="button"
                    aria-pressed={hasSound}
                    onClick={() => setHasSound((isOn) => !isOn)}
                    className="voyage-button"
                  >
                    Sound {hasSound ? "on" : "off"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <p role="status" className="sr-only">
        {phase === "finished"
          ? `Finished with ${total} of ${totalSkills} skills.`
          : passed > 0 && `${legs[passed - 1]?.company} complete. ${passed} of ${legs.length} stripes earned.`}
      </p>

      <ol aria-label="Ship's log" className="mt-4 grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-5">
        {legs.map((entry, index) => (
          <li key={entry.id} className="voyage-log" data-done={index < passed || phase === "ready" || undefined}>
            <span aria-hidden="true" className="voyage-stripe" style={{ background: stripes[index]?.color }} />
            <div className="flex items-baseline justify-between gap-2">
              <a href={`#${entry.anchor}`} className="font-semibold underline-offset-4 hover:underline">
                {entry.company}
              </a>
              {phase !== "ready" && (
                <span className="shrink-0 text-small tabular-nums text-soft">
                  {collected[index]}/{entry.skills.length}
                  <span className="sr-only"> skills</span>
                </span>
              )}
            </div>
            <p className="mt-1 text-small text-soft">{entry.note}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
