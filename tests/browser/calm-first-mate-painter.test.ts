import { afterEach, expect, test, vi } from "vitest";
import { CALM_FRAME, calmCenter } from "../../src/renderer/src/character/calm";
import {
  createSim,
  drawFrame,
  resolvePointerSetup,
  type Sim,
} from "../../src/renderer/src/character/firstmatePainter";
import type { MachineSnapshot } from "../../src/renderer/src/character/machine";
import type { TigerBody } from "../../src/renderer/src/character/tiger/tigerPose";

/**
 * The first mate's calm listening (INF-8768's approved plan: "nothing turns,
 * tilts or changes size while listening", "a single keystroke or spoken word
 * changes nothing"; the captain then made it how the first mate always
 * listens, and the frame round the tiger was redrawn clear of its face with a
 * flat side up), drawn by the real painter on a
 * real canvas at a fixed frame clock and a fixed random source.
 */

const SIZE = 300;
const FRAME_MS = 1000 / 60;

const listening: MachineSnapshot = {
  state: "listening",
  busy: false,
  phase: 0,
  emoteT: 0,
  variant: null,
  clip: "none",
  blendT: 1,
  crystalActive: false,
  folding: false,
};

/** mulberry32 at a fixed seed: the blink and the gaze draw the same numbers in every run. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Typing = { keysAt: readonly number[]; voice: (frame: number) => number };

/** Every vertex the painter's paths went through on the last frame, in order, and the pose the tiger stood in. */
type Drawn = { pixels: Uint8ClampedArray; points: number[][]; shown: TigerBody };

/**
 * Draws `frames` listening frames from a fresh character, with keystrokes at
 * the frames `keysAt` names and the voice level `voice` gives, and returns the
 * last frame's pixels and path points, and the pose of the tiger inside the frame.
 */
function drawListening(frames: number, typing: Typing): Drawn {
  vi.spyOn(Math, "random").mockImplementation(seeded(8768));
  const canvas = document.createElement("canvas");
  canvas.style.setProperty("--accent", "#7fdcff");
  canvas.style.setProperty("--fg-3", "#5d6884");
  canvas.style.setProperty("--wire-hot", "#ffa257");
  canvas.style.setProperty("--bg-0", "#05070d");
  document.body.append(canvas);
  const sim: Sim = createSim(SIZE, canvas, 0, 0);
  sim.last = 0;
  sim.lastReal = 0;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No 2D canvas");
  const points: number[][] = [];
  const moveTo = ctx.moveTo.bind(ctx);
  const lineTo = ctx.lineTo.bind(ctx);
  ctx.moveTo = (x, y) => {
    points.push([x, y]);
    moveTo(x, y);
  };
  ctx.lineTo = (x, y) => {
    points.push([x, y]);
    lineTo(x, y);
  };
  let kick = 0;
  const pointer = resolvePointerSetup(false);
  for (let frame = 1; frame <= frames; frame++) {
    if (typing.keysAt.includes(frame)) kick++;
    points.length = 0;
    const t = frame * FRAME_MS;
    drawFrame(sim, canvas, t, t, listening, typing.voice(frame), kick, pointer);
  }
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  canvas.remove();
  vi.restoreAllMocks();
  return { pixels, points: points.map(([x = 0, y = 0]) => [x, y]), shown: sim.shown };
}

const QUIET: Typing = { keysAt: [], voice: () => 0 };
/** A burst of typing and a few spoken words in the last second before the picture. */
const TYPED: Typing = {
  keysAt: [301, 309, 316, 322, 340, 341, 355],
  voice: (frame) => (frame > 320 && frame < 350 ? 0.8 : 0),
};

const differs = (a: Uint8ClampedArray, b: Uint8ClampedArray) => a.some((v, i) => v !== b[i]);

/** The box the painted pixels cover, in canvas pixels. */
function inked(pixels: Uint8ClampedArray, width: number) {
  let left = width;
  let right = 0;
  let top = width;
  let bottom = 0;
  for (let i = 3; i < pixels.length; i += 4) {
    if ((pixels[i] ?? 0) < 32) continue;
    const at = (i - 3) / 4;
    const x = at % width;
    const y = Math.floor(at / width);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  return { left, right, top, bottom };
}

afterEach(() => {
  vi.restoreAllMocks();
});

test("a keystroke or a spoken word changes nothing the first mate draws while listening", () => {
  const quiet = drawListening(360, QUIET);
  const typed = drawListening(360, TYPED);
  expect(differs(quiet.pixels, typed.pixels)).toBe(false);
  // A second later the slow breath has moved the rings' light, so the comparison sees a change.
  expect(differs(quiet.pixels, drawListening(420, QUIET).pixels)).toBe(true);
});

test("the frame holds its place round the tiger through listening", () => {
  // Two seconds in and eight seconds in, whatever was typed between.
  const early = drawListening(120, TYPED);
  const late = drawListening(480, TYPED);
  expect(early.points.length).toBeGreaterThan(0);
  expect(late.points).toHaveLength(early.points.length);
  late.points.forEach(([x = 0, y = 0], i) => {
    const [ex = 0, ey = 0] = early.points[i] ?? [];
    expect(Math.abs(x - ex) + Math.abs(y - ey)).toBeLessThan(0.01);
  });
  // The frame stands a flat side up about the middle of the tiger's face: one corner straight to the right of that
  // middle, at the corners' reach, on the pixel grid (so within a pixel of where the numbers put it).
  const [dx, dy] = calmCenter();
  const corner = [SIZE / 2 + (dx + CALM_FRAME.corners) * SIZE, SIZE / 2 + dy * SIZE] as const;
  const right = late.points.find(
    ([x = 0, y = 0]) => Math.abs(x - corner[0]) <= 1 && Math.abs(y - corner[1]) <= 1,
  );
  expect(right).toBeDefined();
  // Its six corners of three points and six sides of two all stand clear of the tiger: none comes nearer the
  // face's middle than a third of the canvas, and the face is 0.62 of it across.
  const middle = [corner[0] - CALM_FRAME.corners * SIZE, corner[1]] as const;
  expect(late.points).toHaveLength(6 * 3 + 6 * 2);
  for (const [x = 0, y = 0] of late.points) {
    expect(Math.hypot(x - middle[0], y - middle[1])).toBeGreaterThan(SIZE / 3);
  }
  // The tiger inside the frame holds its pose too: in six seconds it moves less than a ten-thousandth of its square.
  for (const key of ["x", "y", "rot", "sx", "sy"] as const) {
    expect(Math.abs(late.shown[key] - early.shown[key]), key).toBeLessThan(1e-4);
  }
});

test("the tiger stands in the middle of its canvas, face wider than tall", () => {
  // The first frames, before the rings' light has risen to where it shows: only the tiger is inked.
  const box = inked(drawListening(10, QUIET).pixels, SIZE * (window.devicePixelRatio || 1));
  const dpr = window.devicePixelRatio || 1;
  const middle = (box.left + box.right) / 2 / dpr;
  expect(Math.abs(middle - SIZE / 2)).toBeLessThan(3);
  expect((box.right - box.left) / dpr).toBeGreaterThan(SIZE * 0.5);
  expect(box.right - box.left).toBeGreaterThan(box.bottom - box.top);
});
