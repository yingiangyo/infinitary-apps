import { afterEach, expect, test, vi } from "vitest";
import {
  createSim,
  drawFrame,
  resolvePointerSetup,
  type Sim,
} from "../../src/renderer/src/character/firstmatePainter";
import type { MachineSnapshot } from "../../src/renderer/src/character/machine";

/**
 * The first mate's calm listening (INF-8768's approved plan: "nothing turns,
 * tilts or changes size while listening", "a single keystroke or spoken word
 * changes nothing"; the captain then made it how the first mate always
 * listens), drawn by the real painter on a real canvas at a fixed frame clock
 * and a fixed random source. The tiger leans in and looks down once, and then
 * holds that.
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

/**
 * Draws `frames` listening frames from a fresh character, with keystrokes at
 * the frames `keysAt` names and the voice level `voice` gives, and returns the
 * last frame's pixels.
 */
function drawListening(frames: number, typing: Typing): Uint8ClampedArray {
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
  let kick = 0;
  const pointer = resolvePointerSetup(false);
  for (let frame = 1; frame <= frames; frame++) {
    if (typing.keysAt.includes(frame)) kick++;
    const t = frame * FRAME_MS;
    drawFrame(sim, canvas, t, t, listening, typing.voice(frame), kick, pointer);
  }
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  canvas.remove();
  vi.restoreAllMocks();
  return pixels;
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
  expect(differs(quiet, typed)).toBe(false);
});

test("the tiger holds still through listening, whatever was typed between", () => {
  // Two seconds in and eight seconds in: nothing breathes, tilts or changes size.
  const early = drawListening(120, TYPED);
  const late = drawListening(480, TYPED);
  expect(differs(early, late)).toBe(false);
});

test("the tiger stands in the middle of its canvas, face wider than tall", () => {
  const box = inked(drawListening(120, QUIET), SIZE * (window.devicePixelRatio || 1));
  const dpr = window.devicePixelRatio || 1;
  const middle = (box.left + box.right) / 2 / dpr;
  expect(Math.abs(middle - SIZE / 2)).toBeLessThan(3);
  expect((box.right - box.left) / dpr).toBeGreaterThan(SIZE * 0.5);
  expect(box.right - box.left).toBeGreaterThan(box.bottom - box.top);
});
