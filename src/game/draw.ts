import { VINTA, type Stripe } from "@/lib/vinta";
import { legs } from "./legs";
import { bugY, VIEW_HEIGHT, WATER, type Steering, type Voyage } from "./voyage";

const HORIZON = 168;
const INK = "#0b2529";
const FOAM = "#f1f4ec";
const BOAT_SCALE = 0.235;

/** Night at the first job, full daylight by today. */
const SKY = [
  { at: 0, top: "#0b2529", low: "#1f5760", far: "#1f5760", near: "#0f3a42" },
  { at: 0.38, top: "#14474f", low: "#4f938f", far: "#246a72", near: "#124850" },
  { at: 0.72, top: "#2f7f86", low: "#f2c66b", far: "#2f8288", near: "#155a62" },
  { at: 1, top: "#7cc4c0", low: "#fbeecb", far: "#3c9a9a", near: "#1a6a70" },
] as const;

/** Red, green and blue from "#rrggbb" or from mix()'s own "rgb(r g b)". */
const channels = (color: string): number[] =>
  color.startsWith("#")
    ? [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16))
    : color.slice(4, -1).split(" ").map(Number);

function mix(from: string, to: string, share: number): string {
  const end = channels(to);
  const parts = channels(from).map((value, index) => Math.round(value + ((end[index] ?? value) - value) * share));
  return `rgb(${parts.join(" ")})`;
}

const easeOut = (value: number) => 1 - (1 - Math.min(1, Math.max(0, value))) ** 4;

/** Repeatable scatter for waves and stars. */
const scatter = (seed: number) => {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
};

interface Floating {
  text: string;
  x: number;
  y: number;
  born: number;
}

/** What the picture remembers between frames. */
export interface Scene {
  paths: { sail: Path2D; mast: Path2D; spar: Path2D; hull: Path2D };
  stripes: readonly Stripe[];
  icons: ReadonlyMap<string, HTMLImageElement>;
  font: string;
  /** Seconds, running even before the game starts, for waves and the boat's sway. */
  clock: number;
  /** When each stripe was earned, on that clock. */
  unfurled: number[];
  wake: { x: number; y: number; born: number }[];
  words: Floating[];
  shake: number;
  tilt: number;
  still: boolean;
}

export function createScene(
  stripes: readonly Stripe[],
  icons: ReadonlyMap<string, HTMLImageElement>,
  font: string,
  still: boolean,
): Scene {
  return {
    paths: {
      sail: new Path2D(VINTA.sail),
      mast: new Path2D(VINTA.mast),
      spar: new Path2D(VINTA.spar),
      hull: new Path2D(VINTA.hull),
    },
    stripes,
    icons,
    font,
    clock: 0,
    unfurled: [],
    wake: [],
    words: [],
    shake: 0,
    tilt: 0,
    still,
  };
}

/** How far into the course the left edge of the view is. */
export const cameraAt = (voyage: Voyage, viewWidth: number): number =>
  Math.max(0, Math.min(voyage.boat.x - viewWidth * 0.27, (voyage.gates.at(-1) ?? 0) - viewWidth * 0.62));

function drawSky(ctx: CanvasRenderingContext2D, scene: Scene, width: number, camera: number, progress: number) {
  const next = Math.max(1, SKY.findIndex((stop) => stop.at >= progress));
  const to = SKY[next] ?? SKY[3];
  const from = SKY[next - 1] ?? SKY[0];
  const share = (progress - from.at) / (to.at - from.at);

  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, mix(from.top, to.top, share));
  sky.addColorStop(1, mix(from.low, to.low, share));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, HORIZON + 2);

  const night = 1 - progress * 2.4;
  if (night > 0) {
    ctx.fillStyle = FOAM;
    for (let index = 0; index < 46; index += 1) {
      const twinkle = scene.still ? 1 : 0.65 + 0.35 * Math.sin(scene.clock * 2 + index);
      ctx.globalAlpha = night * twinkle * (0.25 + scatter(index + 9) * 0.5);
      const x = (((scatter(index) * 1400 - camera * 0.03) % 1400) + 1400) % 1400;
      ctx.beginPath();
      ctx.arc(x, scatter(index + 50) * (HORIZON - 46), 0.8 + scatter(index + 3), 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // The sun climbs as the voyage goes on.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, HORIZON);
  ctx.clip();
  ctx.fillStyle = progress < 0.6 ? mix("#256069", "#f5b82e", progress / 0.6) : mix("#f5b82e", "#fff3c9", (progress - 0.6) / 0.4);
  ctx.beginPath();
  ctx.arc(width * 0.72, 190 - progress * 112, 64, 0, 7);
  ctx.fill();

  // Hills slide by slowly, so the land feels far away.
  for (const [speed, height, color] of [
    [0.05, 34, mix(mix(from.low, to.low, share), "#1a5058", 0.45)],
    [0.11, 20, mix(mix(from.far, to.far, share), "#0f3a42", 0.4)],
  ] as const) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, HORIZON);
    for (let x = 0; x <= width + 24; x += 24) {
      const at = (x + camera * speed) / 150;
      const rise = Math.sin(at) * 0.5 + Math.sin(at * 2.3 + 1) * 0.3 + Math.sin(at * 0.61 + 4) * 0.5;
      ctx.lineTo(x, HORIZON - Math.max(0, rise) * height);
    }
    ctx.lineTo(width + 24, HORIZON);
    ctx.fill();
  }
  ctx.restore();

  const sea = ctx.createLinearGradient(0, HORIZON, 0, VIEW_HEIGHT);
  sea.addColorStop(0, mix(from.far, to.far, share));
  sea.addColorStop(1, mix(from.near, to.near, share));
  ctx.fillStyle = sea;
  ctx.fillRect(0, HORIZON, width, VIEW_HEIGHT - HORIZON);
}

function drawWaves(ctx: CanvasRenderingContext2D, scene: Scene, width: number, camera: number) {
  ctx.strokeStyle = FOAM;
  ctx.lineCap = "round";
  for (let row = 0; row < 11; row += 1) {
    const depth = row / 10;
    const y = HORIZON + 14 + depth * depth * 190 + depth * 175;
    const spacing = 120 + depth * 70;
    const first = Math.floor(camera / spacing) - 1;
    ctx.lineWidth = 1.2 + depth * 1.8;
    for (let cell = first; cell * spacing < camera + width + spacing; cell += 1) {
      const seed = cell * 13 + row * 71;
      const sway = scene.still ? 0 : Math.sin(scene.clock * 1.3 + seed) * 7;
      const x = (cell + scatter(seed)) * spacing - camera + sway;
      const length = (14 + scatter(seed + 1) * 26) * (0.6 + depth * 0.7);
      ctx.globalAlpha = 0.1 + scatter(seed + 2) * 0.16;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + length / 2, y - 4 - depth * 4, x + length, y);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/** Flags strung over the water, as at a town fiesta. */
function drawGate(ctx: CanvasRenderingContext2D, scene: Scene, x: number, leg: number, isPassed: boolean) {
  const info = legs[leg];
  if (!info) return;
  const isLast = leg === legs.length - 1;
  const top = HORIZON + 6;
  const bottom = VIEW_HEIGHT - 14;
  const lean = 46;

  if (isLast) {
    // The finish line: a checked band across the water.
    const size = 19;
    for (let row = 0; top + row * size < bottom; row += 1) {
      for (let column = 0; column < 2; column += 1) {
        ctx.fillStyle = (row + column) % 2 ? INK : FOAM;
        const y = top + row * size;
        ctx.fillRect(x + column * size - ((y - top) / (bottom - top)) * lean, y, size + 0.5, Math.min(size, bottom - y) + 0.5);
      }
    }
  }

  ctx.strokeStyle = FOAM;
  ctx.lineWidth = 2;
  const sag = (share: number) => Math.sin(share * Math.PI) * 26;
  const postTop = { x, y: top - 62 };
  const postBottom = { x: x - lean, y: bottom - 78 };
  const along = (share: number) => ({
    x: postTop.x + (postBottom.x - postTop.x) * share,
    y: postTop.y + (postBottom.y - postTop.y) * share + sag(share),
  });
  ctx.beginPath();
  for (let share = 0; share <= 1.001; share += 0.05) {
    const point = along(share);
    ctx.lineTo(point.x, point.y);
  }
  ctx.stroke();
  for (let index = 0; index < 11; index += 1) {
    const point = along((index + 0.5) / 11);
    const flutter = scene.still ? 0 : Math.sin(scene.clock * 5 + index) * 3;
    const size = 11 + index * 0.7;
    ctx.fillStyle = isLast ? (legs[index % legs.length]?.color ?? info.color) : index % 2 ? FOAM : info.color;
    ctx.beginPath();
    ctx.moveTo(point.x - size * 0.55, point.y);
    ctx.lineTo(point.x + size * 0.55, point.y);
    ctx.lineTo(point.x + flutter, point.y + size * 1.5);
    ctx.fill();
  }
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (const [postX, from, to] of [[postTop.x, postTop.y, top + 4], [postBottom.x, postBottom.y, bottom]] as const) {
    ctx.beginPath();
    ctx.moveTo(postX, from);
    ctx.lineTo(postX, to);
    ctx.stroke();
  }

  ctx.font = `750 27px ${scene.font}`;
  ctx.textAlign = "right";
  const label = info.company;
  const wide = ctx.measureText(label).width;
  ctx.fillStyle = isPassed ? info.color : INK;
  ctx.beginPath();
  ctx.roundRect(x - wide - 46, top - 74, wide + 30, 42, 9);
  ctx.fill();
  ctx.fillStyle = isPassed ? INK : FOAM;
  ctx.fillText(label, x - 31, top - 44);
}

function drawRock(ctx: CanvasRenderingContext2D, scene: Scene, x: number, y: number, radius: number, seed: number) {
  const swell = scene.still ? 0 : Math.sin(scene.clock * 2 + seed) * 1.5;
  ctx.fillStyle = "rgb(241 244 236 / 0.38)";
  ctx.beginPath();
  ctx.ellipse(x, y + 5, radius * 1.32 + swell, radius * 0.55, 0, 0, 7);
  ctx.fill();
  const peak = radius * (1.25 + scatter(seed) * 0.5);
  const lean = (scatter(seed + 1) - 0.5) * radius * 0.7;
  ctx.fillStyle = "#16343a";
  ctx.beginPath();
  ctx.moveTo(x - radius, y + 6);
  ctx.lineTo(x - radius * 0.72, y - peak * 0.5);
  ctx.lineTo(x + lean, y - peak);
  ctx.lineTo(x + radius * 0.66, y - peak * 0.55);
  ctx.lineTo(x + radius, y + 6);
  ctx.quadraticCurveTo(x, y + radius * 0.5, x - radius, y + 6);
  ctx.fill();
  ctx.fillStyle = "#3b6a70";
  ctx.beginPath();
  ctx.moveTo(x + lean, y - peak);
  ctx.lineTo(x + radius * 0.66, y - peak * 0.55);
  ctx.lineTo(x + radius, y + 6);
  ctx.lineTo(x + radius * 0.2, y - peak * 0.12);
  ctx.fill();
}

function drawBug(ctx: CanvasRenderingContext2D, scene: Scene, x: number, y: number, heading: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgb(241 244 236 / 0.3)";
  ctx.beginPath();
  ctx.ellipse(0, 3, 30, 15, 0, 0, 7);
  ctx.fill();
  ctx.scale(1, heading < 0 ? 1 : -1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 3; leg += 1) {
      const kick = scene.still ? 0 : Math.sin(scene.clock * 14 + leg * 2 + side) * 4;
      ctx.beginPath();
      ctx.moveTo(side * 9, -7 + leg * 8);
      ctx.lineTo(side * 23, -11 + leg * 10 + kick);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(side * 3, -17);
    ctx.quadraticCurveTo(side * 6, -26, side * 12, -27);
    ctx.stroke();
  }
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(0, -13, 8.5, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#e84f33";
  ctx.beginPath();
  ctx.ellipse(0, 3, 14, 16.5, 0, 0, 7);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(0, 19);
  ctx.stroke();
  ctx.fillStyle = INK;
  for (const [dotX, dotY] of [[-7, -2], [7, -2], [-6, 9], [6, 9]] as const) {
    ctx.beginPath();
    ctx.arc(dotX, dotY, 2.6, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

function drawPickup(ctx: CanvasRenderingContext2D, scene: Scene, x: number, y: number, name: string, color: string, seed: number) {
  const bob = scene.still ? 0 : Math.sin(scene.clock * 2.4 + seed * 1.7) * 3.5;
  ctx.fillStyle = "rgb(11 37 41 / 0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y + 20, 17, 5.5, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = FOAM;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(x, y - 4 + bob, 20, 0, 7);
  ctx.fill();
  ctx.stroke();
  const icon = scene.icons.get(name);
  if (icon) ctx.drawImage(icon, x - 11.5, y - 15.5 + bob, 23, 23);
}

function drawBreeze(ctx: CanvasRenderingContext2D, scene: Scene, x: number, y: number, width: number, height: number) {
  ctx.strokeStyle = "#f5b82e";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const slide = scene.still ? 0 : (scene.clock * 1.6) % 1;
  for (let index = -1; index < 5; index += 1) {
    const at = (index + slide + 0.5) / 5;
    if (at < 0 || at > 1) continue;
    ctx.globalAlpha = Math.sin(at * Math.PI) * 0.9;
    const arrowX = x + at * width;
    ctx.beginPath();
    ctx.moveTo(arrowX - 9, y - height * 0.32);
    ctx.lineTo(arrowX + 9, y);
    ctx.lineTo(arrowX - 9, y + height * 0.32);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawBoat(ctx: CanvasRenderingContext2D, scene: Scene, voyage: Voyage, x: number, y: number) {
  const { paths, clock } = scene;
  const sway = scene.still ? 0 : Math.sin(clock * 2.1) * 0.025;
  const bob = scene.still ? 0 : Math.sin(clock * 2.8) * 1.8;

  ctx.save();
  // Blinks while it is safe after a bump.
  if (voyage.safe > 0 && Math.sin(voyage.time * 32) > 0.2) ctx.globalAlpha = 0.45;
  ctx.fillStyle = "rgb(241 244 236 / 0.35)";
  ctx.beginPath();
  ctx.ellipse(x - 3, y + 6, 50, 11, 0, 0, 7);
  ctx.fill();
  ctx.translate(x, y + bob);
  ctx.rotate(scene.tilt + sway);
  ctx.scale(BOAT_SCALE, BOAT_SCALE);
  ctx.translate(-205, -425);

  ctx.save();
  ctx.clip(paths.sail);
  scene.stripes.forEach((stripe, index) => {
    const earned = scene.unfurled[index];
    if (earned === undefined) return;
    ctx.fillStyle = legs[index]?.color ?? FOAM;
    ctx.fillRect(stripe.x, 0, stripe.width + 1, 390 * (scene.still ? 1 : easeOut((clock - earned) / 0.8)));
  });
  ctx.restore();
  ctx.strokeStyle = FOAM;
  ctx.lineCap = "round";
  ctx.lineWidth = 9;
  ctx.stroke(paths.mast);
  ctx.stroke(paths.spar);
  ctx.fillStyle = FOAM;
  ctx.fill(paths.hull);
  ctx.restore();
}

/** Paints one frame. `width` is how much of the course fits across the view. */
export function draw(ctx: CanvasRenderingContext2D, scene: Scene, voyage: Voyage, width: number): void {
  const camera = cameraAt(voyage, width);
  const progress = Math.min(1, voyage.boat.x / (voyage.gates.at(-1) ?? 1));
  const isNear = (x: number, margin = 90) => x > camera - margin && x < camera + width + margin;

  ctx.save();
  if (scene.shake > 0 && !scene.still) {
    ctx.translate(Math.sin(scene.clock * 90) * scene.shake * 9, Math.cos(scene.clock * 70) * scene.shake * 6);
  }
  drawSky(ctx, scene, width, camera, progress);
  drawWaves(ctx, scene, width, camera);
  for (const breeze of voyage.breezes) {
    if (isNear(breeze.x, 260)) drawBreeze(ctx, scene, breeze.x - camera, breeze.y, breeze.width, breeze.height);
  }

  for (const puff of scene.wake) {
    const age = (scene.clock - puff.born) / 0.9;
    ctx.globalAlpha = 0.42 * (1 - age);
    ctx.fillStyle = FOAM;
    ctx.beginPath();
    ctx.ellipse(puff.x - camera, puff.y + 5, 5 + age * 15, 2.5 + age * 6, 0, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Nearer things are lower on the water, so they go on top.
  const layers: { depth: number; paint: () => void }[] = [];
  voyage.gates.forEach((gate, leg) => {
    if (isNear(gate, 420)) layers.push({ depth: HORIZON, paint: () => drawGate(ctx, scene, gate - camera, leg, leg < voyage.passed) });
  });
  voyage.rocks.forEach((rock, index) => {
    if (isNear(rock.x)) layers.push({ depth: rock.y, paint: () => drawRock(ctx, scene, rock.x - camera, rock.y, rock.radius, index) });
  });
  for (const bug of voyage.bugs) {
    if (!isNear(bug.x)) continue;
    const y = bugY(bug, voyage.time);
    const heading = Math.cos(voyage.time * bug.speed + bug.phase);
    layers.push({ depth: y, paint: () => drawBug(ctx, scene, bug.x - camera, y, heading) });
  }
  for (const pickup of voyage.pickups) {
    const leg = legs[pickup.leg];
    const skill = leg?.skills[pickup.index];
    if (pickup.taken || !leg || !skill || !isNear(pickup.x)) continue;
    layers.push({
      depth: pickup.y,
      paint: () => drawPickup(ctx, scene, pickup.x - camera, pickup.y, skill.name, leg.color, pickup.x),
    });
  }
  layers.push({ depth: voyage.boat.y, paint: () => drawBoat(ctx, scene, voyage, voyage.boat.x - camera, voyage.boat.y) });
  layers.sort((a, b) => a.depth - b.depth);
  for (const layer of layers) layer.paint();

  ctx.textAlign = "center";
  ctx.font = `700 21px ${scene.font}`;
  ctx.lineJoin = "round";
  for (const word of scene.words) {
    const age = (scene.clock - word.born) / 1.1;
    ctx.globalAlpha = Math.min(1, (1 - age) * 2.5);
    const y = word.y - 40 - (scene.still ? 0 : easeOut(age) * 42);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.strokeText(word.text, word.x - camera, y);
    ctx.fillStyle = FOAM;
    ctx.fillText(word.text, word.x - camera, y);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** Moves the picture's own effects along: wake, words, shake and lean. */
export function animate(scene: Scene, voyage: Voyage, steering: Steering, seconds: number): void {
  scene.clock += seconds;
  scene.shake = Math.max(0, scene.shake - seconds * 2.6);
  const lean = scene.still ? 0 : -voyage.boat.vx * 0.00022 + steering.y * 0.05;
  scene.tilt += (lean - scene.tilt) * Math.min(1, seconds * 7);

  const last = scene.wake.at(-1);
  const speed = Math.hypot(voyage.boat.vx, voyage.boat.vy);
  if (!scene.still && speed > 60 && (!last || scene.clock - last.born > 0.045)) {
    scene.wake.push({ x: voyage.boat.x - 40, y: voyage.boat.y, born: scene.clock });
  }
  scene.wake = scene.wake.filter((puff) => scene.clock - puff.born < 0.9);
  scene.words = scene.words.filter((word) => scene.clock - word.born < 1.1);
}
