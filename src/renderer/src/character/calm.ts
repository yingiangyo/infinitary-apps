// The first mate's calm listening (docs/renderer.md, "The character"): some
// people feel unwell watching it spin, so while it listens a frame stands
// still round the tiger and only its light moves, in a slow breath. Every
// other state moves as it always has.
//
// The frame is two broken hexagons about the middle of the tiger's face as it
// is filled, not of its box, both clear of the ears and the chin: six corner
// brackets near the face and, further out, the middles of the six sides. The
// corners take the light first and the sides follow, so the frame closes on
// the face as attention does, and each breath travels outward.
//
// - The light rises from off to full in no less than riseS and falls back in
//   no less than fallS, so nothing flashes however fast a key arrives.
// - The slow breath: the light rises to breathMax and back once every breathS
//   seconds, counted from when listening began; the sides breathe lagS later.
// - With reduced motion the frame is one still picture at `still`.
//
// The phone draws the same rules (ios/Infinitary/InfinitaryApp/CharacterCalm.swift),
// from the same numbers.

import { TIGER } from "./tiger/tiger";
import { LISTENING_LOOK, LISTENING_SCALE, TIGER_FACE_SHARE, tigerLean } from "./tiger/tigerPose";

export const CALM = {
  /** Seconds the light takes, at least, from off to full. */
  riseS: 1.2,
  /** Seconds the light takes, at least, from full to off. */
  fallS: 2.4,
  /** The slow breath: one breath every this many seconds... */
  breathS: 6,
  /** ...at most this much light. */
  breathMax: 0.35,
  /** The sides breathe this many seconds after the corners. */
  lagS: 0.9,
  /** The light of the one still picture reduced motion shows. */
  still: 0.2,
} as const;

/** The frame: how far out the corners and the sides stand, as shares of the canvas, and how much of each is drawn. */
export const CALM_FRAME = {
  corners: 0.405,
  sides: 0.455,
  /** A corner's two arms, as a share of the hexagon's side. */
  arm: 0.18,
  /** The middle share of each side that is drawn. */
  span: 0.6,
  /** The sides take this share of the corners' light. */
  sideShare: 0.55,
  /** The hairline, in px on a 280 px canvas. */
  line: 1.3,
} as const;

/** The breath tops out at `breathMax`; the line is drawn this many times stronger, so a hairline reads. */
export const RING_GAIN = 2.4;

/**
 * Where the frame's middle stands from the canvas's, as shares of the canvas: the middle of the face's filled area
 * (`TIGER.middle`) in the pose the tiger listens in, or at rest for reduced motion's `still` picture.
 */
export function calmCenter(still = false): readonly [number, number] {
  const unit = TIGER_FACE_SHARE / TIGER.bounds.width;
  const lean = still ? { x: 0, y: 0 } : tigerLean(LISTENING_LOOK[0], LISTENING_LOOK[1]);
  const scale = still ? 1 : LISTENING_SCALE;
  const baseX = TIGER.bounds.x + TIGER.bounds.width / 2;
  const baseY = TIGER.bounds.y + TIGER.bounds.height;
  return [
    (lean.x * TIGER.box.size + (TIGER.middle.x - baseX) * scale) * unit,
    (TIGER.bounds.height / 2 + lean.y * TIGER.box.size + (TIGER.middle.y - baseY) * scale) * unit,
  ];
}

/** One frame's step of a light toward where it is going, bounded by the fade rates. */
export function fadeToward(from: number, target: number, dt: number): number {
  const step = target - from;
  return from + Math.max(-dt / CALM.fallS, Math.min(dt / CALM.riseS, step));
}

/** The slow breath's ring light, `sinceS` seconds after listening began. */
export function breathTarget(sinceS: number): number {
  return CALM.breathMax * (0.5 - 0.5 * Math.cos((sinceS / CALM.breathS) * 2 * Math.PI));
}

/** The frame's light while listening. */
export type CalmLights = {
  /** The corners' light, 0..1, and the sides', which follows it. */
  ring: number;
  side: number;
  /** When listening began, ms on the stage clock, and whether it was listening last frame. */
  listenAt: number;
  wasListening: boolean;
};

export function createCalmLights(): CalmLights {
  return { ring: 0, side: 0, listenAt: 0, wasListening: false };
}

/** Step the rings' light once a frame: `now` in ms on the stage clock, `dt` in seconds. */
export function stepCalmLights(c: CalmLights, listening: boolean, dt: number, now: number): void {
  if (listening && !c.wasListening) c.listenAt = now;
  c.wasListening = listening;
  const since = (now - c.listenAt) / 1000;
  c.ring = fadeToward(c.ring, listening ? breathTarget(since) : 0, dt);
  c.side = fadeToward(c.side, listening ? breathTarget(Math.max(0, since - CALM.lagS)) : 0, dt);
}

const CENTER = { listening: calmCenter(), still: calmCenter(true) };

type Rgb = readonly [number, number, number] | readonly number[];
type Point = readonly [number, number];

const along = (from: Point, to: Point, share: number): Point => [
  from[0] + (to[0] - from[0]) * share,
  from[1] + (to[1] - from[1]) * share,
];

/** A hexagon's corners, a flat side up as the tiger's wide face asks, `radius` from its middle. */
function hexagon(cx: number, cy: number, radius: number): Point[] {
  return Array.from({ length: 6 }, (_, k) => {
    const angle = (k / 6) * 2 * Math.PI;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  });
}

/**
 * The frame's lines on a canvas `size` across whose middle is `c`: six corner brackets of three points each, then six
 * sides of two. `snap` puts a point on the pixel grid, so the upright lines are one crisp hairline.
 */
export function calmFrame(
  c: number,
  size: number,
  center: Point,
  snap: (value: number) => number = (value) => value,
): { corners: Point[][]; sides: Point[][] } {
  const cx = c + center[0] * size;
  const cy = c + center[1] * size;
  const on = ([x, y]: Point): Point => [snap(x), snap(y)];
  const inner = hexagon(cx, cy, CALM_FRAME.corners * size);
  const outer = hexagon(cx, cy, CALM_FRAME.sides * size);
  const trim = (1 - CALM_FRAME.span) / 2;
  return {
    corners: inner.map((corner, k) => [
      on(along(corner, inner[(k + 5) % 6] as Point, CALM_FRAME.arm)),
      on(corner),
      on(along(corner, inner[(k + 1) % 6] as Point, CALM_FRAME.arm)),
    ]),
    sides: outer.map((corner, k) => {
      const next = outer[(k + 1) % 6] as Point;
      return [on(along(corner, next, trim)), on(along(corner, next, 1 - trim))];
    }),
  };
}

/**
 * The lit frame, behind the tiger: hairlines in `color`, as strong as the light and the listening state's `gate` make
 * them. `still` is reduced motion's one picture.
 */
export function drawCalmFrame(
  ctx: CanvasRenderingContext2D,
  lights: CalmLights,
  env: { c: number; size: number; gate: number; color: Rgb; still: boolean },
): void {
  const corner = Math.min(1, (env.still ? CALM.still : lights.ring) * env.gate * RING_GAIN);
  const side = Math.min(1, (env.still ? CALM.still : lights.side) * env.gate * RING_GAIN);
  if (corner < 0.02 && side < 0.02) return;
  const pixel = 1 / ((typeof window === "undefined" ? 1 : window.devicePixelRatio) || 1);
  const width = Math.max(1, Math.round((CALM_FRAME.line * env.size) / 280 / pixel)) * pixel;
  // A line an odd number of pixels wide stands on a pixel's middle, an even one on its edge.
  const odd = Math.round(width / pixel) % 2 === 1;
  const snap = (value: number) =>
    (Math.round(value / pixel - (odd ? 0.5 : 0)) + (odd ? 0.5 : 0)) * pixel;
  const frame = calmFrame(env.c, env.size, env.still ? CENTER.still : CENTER.listening, snap);
  const [r, g, b] = env.color.map((channel) => Math.round(channel as number));
  ctx.save();
  ctx.lineJoin = "miter";
  ctx.lineCap = "butt";
  ctx.lineWidth = width;
  for (const [lines, light] of [
    [frame.corners, corner],
    [frame.sides, side * CALM_FRAME.sideShare],
  ] as const) {
    if (light < 0.02) continue;
    ctx.strokeStyle = `rgba(${r},${g},${b},${light})`;
    ctx.beginPath();
    for (const line of lines) {
      line.forEach(([x, y], k) => {
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
    }
    ctx.stroke();
  }
  ctx.restore();
}
