/**
 * The rules of the sailing game, with no drawing and no browser in them.
 * Distances are in course units: the view is always VIEW_HEIGHT tall.
 */

export const VIEW_HEIGHT = 560;
/** The water the boat can reach. */
export const WATER = { top: 205, bottom: 525 } as const;
const LEG_LENGTH = 1700;
const START_X = 120;

/** Runs in small fixed steps, so the game plays the same on any screen. */
const STEP = 1 / 120;
const PUSH = { x: 830, y: 980 } as const;
const DRAG = 2.6;
const BOAT_REACH = 20;
const PICKUP_REACH = 44;
const BOOST_SECONDS = 1.1;
const BOOST_PUSH = 620;
/** The water is seen at an angle, so up and down count for more than they look. */
const DEPTH = 1.45;

export interface Steering {
  /** -1 to 1, left to right. */
  x: number;
  /** -1 to 1, up to down. */
  y: number;
}

interface Point {
  x: number;
  y: number;
}

export interface Rock extends Point {
  radius: number;
}

/** A bug swims up and down across the channel. */
export interface Bug extends Point {
  range: number;
  speed: number;
  phase: number;
}

export interface Pickup extends Point {
  leg: number;
  /** Place in that leg's list of skills. */
  index: number;
  taken: boolean;
}

export interface Breeze extends Point {
  width: number;
  height: number;
}

export interface Voyage {
  rocks: Rock[];
  bugs: Bug[];
  pickups: Pickup[];
  breezes: Breeze[];
  /** Where each leg ends. The last one is the finish line. */
  gates: number[];
  /** A clear way through, as corners to steer between. */
  channel: Point[];
  boat: Point & { vx: number; vy: number };
  time: number;
  /** Legs completed. */
  passed: number;
  bumps: number;
  /** Seconds left of each effect. */
  stunned: number;
  safe: number;
  boosted: number;
  spare: number;
}

export type VoyageEvent =
  | { type: "pickup"; pickup: Pickup }
  | { type: "gate"; leg: number }
  | { type: "bump" }
  | { type: "breeze" }
  | { type: "finish" };

/** Small repeatable random numbers: everyone sails the same course. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Height of the channel at any point along the course. */
export function channelAt(channel: readonly Point[], x: number): number {
  const next = channel.findIndex((corner) => corner.x >= x);
  const to = channel[next === -1 ? channel.length - 1 : next];
  const from = channel[Math.max(0, next - 1)];
  if (!to || !from || to.x === from.x) return to?.y ?? (WATER.top + WATER.bottom) / 2;
  return from.y + ((to.y - from.y) * clamp(x - from.x, 0, to.x - from.x)) / (to.x - from.x);
}

/** Lays out the course: one leg per job, each holding that job's skills. */
export function createVoyage(skillsPerLeg: readonly number[]): Voyage {
  const random = seeded(2016);
  const between = (low: number, high: number) => low + random() * (high - low);
  const middle = (WATER.top + WATER.bottom) / 2;

  const rocks: Rock[] = [];
  const bugs: Bug[] = [];
  const pickups: Pickup[] = [];
  const breezes: Breeze[] = [];
  const channel: Point[] = [{ x: 0, y: middle }];
  const gates = skillsPerLeg.map((_, leg) => (leg + 1) * LEG_LENGTH);

  skillsPerLeg.forEach((count, leg) => {
    const start = leg * LEG_LENGTH + (leg === 0 ? 560 : 330);
    const end = (leg + 1) * LEG_LENGTH - 210;
    const gap = 225 - leg * 9;
    let y = channel.at(-1)?.y ?? middle;

    for (let x = start, column = 0; x <= end; x += gap, column += 1) {
      y = clamp(y + between(-130, 130), WATER.top + 45, WATER.bottom - 45);
      channel.push({ x, y });

      if (leg > 0 && column % 3 === 1) {
        bugs.push({ x: x + 20, y: middle, range: between(85, 125), speed: between(1.1, 1.6), phase: between(0, 6) });
        continue;
      }
      // Rocks go on whichever sides have room, never in the channel.
      for (const side of [-1, 1]) {
        const rockY = y + side * between(74, 135);
        const isInWater = rockY > WATER.top - 5 && rockY < WATER.bottom + 5;
        if (isInWater && (leg > 1 || random() < 0.8)) {
          rocks.push({ x: x + between(-35, 35), y: rockY, radius: between(20, 31) });
        }
      }
    }

    const breezeX = leg * LEG_LENGTH + 620 + between(0, 300);
    breezes.push({ x: breezeX, y: 0, width: 190, height: 62 });

    for (let index = 0; index < count; index += 1) {
      const x = start - 90 + ((index + 0.5) * (end - start + 140)) / count;
      pickups.push({ x, y: 0, leg, index, taken: false });
    }
  });
  channel.push({ x: gates.at(-1) ?? LEG_LENGTH, y: middle });

  for (const breeze of breezes) breeze.y = channelAt(channel, breeze.x + breeze.width / 2);
  pickups.forEach((pickup, index) => {
    // Most sit in the channel; every third asks for a small detour.
    const detour = index % 3 === 2 ? (index % 2 ? 62 : -62) : 0;
    pickup.y = clamp(channelAt(channel, pickup.x) + detour, WATER.top + 25, WATER.bottom - 20);
  });

  return {
    rocks,
    bugs,
    pickups,
    breezes,
    gates,
    channel,
    boat: { x: START_X, y: middle, vx: 0, vy: 0 },
    time: 0,
    passed: 0,
    bumps: 0,
    stunned: 0,
    safe: 0,
    boosted: 0,
    spare: 0,
  };
}

/** Where a bug is at a given moment. */
export const bugY = (bug: Bug, time: number): number => bug.y + Math.sin(time * bug.speed + bug.phase) * bug.range;

export const isFinished = (voyage: Voyage): boolean => voyage.passed === voyage.gates.length;

function bumpInto(voyage: Voyage, at: Point, reach: number): boolean {
  const { boat } = voyage;
  const dx = boat.x - at.x;
  const dy = (boat.y - at.y) * DEPTH;
  const distance = Math.hypot(dx, dy);
  if (distance >= reach) return false;

  const away = distance > 0.01 ? { x: dx / distance, y: dy / distance } : { x: -1, y: 0 };
  boat.x = at.x + away.x * reach;
  boat.y = clamp(at.y + (away.y * reach) / DEPTH, WATER.top, WATER.bottom);
  if (voyage.safe > 0) return false;

  boat.vx = away.x * 300;
  boat.vy = away.y * 300;
  voyage.stunned = 0.55;
  voyage.safe = 1.1;
  voyage.boosted = 0;
  voyage.bumps += 1;
  return true;
}

function step(voyage: Voyage, steering: Steering, events: VoyageEvent[]): void {
  const { boat } = voyage;
  voyage.time += STEP;
  voyage.stunned = Math.max(0, voyage.stunned - STEP);
  voyage.safe = Math.max(0, voyage.safe - STEP);
  voyage.boosted = Math.max(0, voyage.boosted - STEP);

  const canSteer = voyage.stunned === 0;
  const size = Math.max(1, Math.hypot(steering.x, steering.y));
  const pushX = canSteer ? (steering.x / size) * PUSH.x : 0;
  const pushY = canSteer ? (steering.y / size) * PUSH.y : 0;
  boat.vx += (pushX + (voyage.boosted > 0 ? BOOST_PUSH : 0) - boat.vx * DRAG) * STEP;
  boat.vy += (pushY - boat.vy * DRAG) * STEP;
  boat.x = Math.max(START_X / 2, boat.x + boat.vx * STEP);
  boat.y += boat.vy * STEP;
  if (boat.y < WATER.top || boat.y > WATER.bottom) {
    boat.y = clamp(boat.y, WATER.top, WATER.bottom);
    boat.vy = 0;
  }

  for (const rock of voyage.rocks) {
    if (Math.abs(rock.x - boat.x) < 80 && bumpInto(voyage, rock, rock.radius + BOAT_REACH)) events.push({ type: "bump" });
  }
  for (const bug of voyage.bugs) {
    if (Math.abs(bug.x - boat.x) > 80) continue;
    if (bumpInto(voyage, { x: bug.x, y: bugY(bug, voyage.time) }, 20 + BOAT_REACH)) events.push({ type: "bump" });
  }
  for (const breeze of voyage.breezes) {
    const isInside =
      boat.x > breeze.x && boat.x < breeze.x + breeze.width && Math.abs(boat.y - breeze.y) < breeze.height / 2;
    if (!isInside) continue;
    if (voyage.boosted === 0) events.push({ type: "breeze" });
    voyage.boosted = BOOST_SECONDS;
  }
  for (const pickup of voyage.pickups) {
    if (pickup.taken || Math.hypot(pickup.x - boat.x, pickup.y - boat.y) > PICKUP_REACH) continue;
    pickup.taken = true;
    events.push({ type: "pickup", pickup });
  }

  const gate = voyage.gates[voyage.passed];
  if (gate !== undefined && boat.x >= gate) {
    events.push({ type: "gate", leg: voyage.passed });
    voyage.passed += 1;
    if (isFinished(voyage)) events.push({ type: "finish" });
  }
}

/** Moves the game on by `seconds` and reports what happened. */
export function advance(voyage: Voyage, steering: Steering, seconds: number): VoyageEvent[] {
  const events: VoyageEvent[] = [];
  voyage.spare += Math.min(seconds, 0.1);
  while (voyage.spare >= STEP && !isFinished(voyage)) {
    step(voyage, steering, events);
    voyage.spare -= STEP;
  }
  return events;
}
