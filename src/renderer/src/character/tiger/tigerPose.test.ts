import { expect, test } from "vitest";
import {
  blendBody,
  cubicBezier,
  LISTENING_SCALE,
  REST_BODY,
  strongEaseInOut,
  strongEaseOut,
  TIGER_EYE,
  tigerEyes,
  tigerLean,
  tigerMove,
} from "./tigerPose";

const DEG = Math.PI / 180;
const move = (
  state: Parameters<typeof tigerMove>[0]["state"],
  ms: number,
  duration = 1,
  seconds = 0,
) => tigerMove({ state, variant: null, et: Math.min(1, ms / duration), ms, seconds });

test("a bezier curve runs from 0 to 1, and a strong ease-out is most of the way there by half", () => {
  const linear = cubicBezier(0, 0, 1, 1);
  expect(linear(0.3)).toBeCloseTo(0.3, 4);
  expect(strongEaseOut(0)).toBe(0);
  expect(strongEaseOut(1)).toBe(1);
  expect(strongEaseOut(0.5)).toBeGreaterThan(0.9);
  expect(strongEaseInOut(0.5)).toBeGreaterThan(0.4);
  expect(strongEaseInOut(0.5)).toBeLessThan(0.8);
  expect(strongEaseInOut(0.2)).toBeLessThan(0.1);
  for (let step = 1; step <= 20; step++) {
    expect(strongEaseOut(step / 20)).toBeGreaterThanOrEqual(strongEaseOut((step - 1) / 20));
  }
});

test("idle breathes in a loop with no seam, and never by more than the prototype's 1.8%", () => {
  const rest = move("idle", 0, 1, 0);
  const wrapped = move("idle", 0, 1, 4.2);
  expect(rest).toEqual(REST_BODY);
  expect(wrapped.sx).toBeCloseTo(1, 9);
  const halfway = move("idle", 0, 1, 2.1);
  expect(halfway.sx).toBeCloseTo(1.018, 6);
  expect(halfway.sy).toBeCloseTo(0.985, 6);
});

test("working scans side to side within 1.5% of its width, once every 2.4 s", () => {
  let widest = 0;
  for (let step = 0; step < 48; step++)
    widest = Math.max(widest, Math.abs(move("working", 0, 1, step * 0.05).x));
  expect(widest).toBeCloseTo(0.015, 3);
  expect(move("working", 0, 1, 0).x).toBeCloseTo(move("working", 0, 1, 2.4).x, 9);
});

test("greet hops once: squashed on landing, up at the top, and at rest when it is done", () => {
  expect(move("greet", 0).sy).toBeLessThan(1);
  const top = move("greet", 315, 900);
  expect(top.y).toBeLessThan(-0.1);
  expect(move("greet", 900, 900)).toEqual(REST_BODY);
  expect(move("greet", 4000, 900)).toEqual(REST_BODY);
});

test("celebrate hops twice and wiggles, then stands still", () => {
  const firstTop = move("celebrate", 245, 2300).y;
  const secondTop = move("celebrate", 700 + 245, 2300).y;
  expect(firstTop).toBeLessThan(-0.1);
  expect(secondTop).toBeLessThan(-0.1);
  expect(move("celebrate", 1500, 2300).y).toBe(0);
  expect(move("celebrate", 280, 2300).rot).toBeCloseTo(-8 * DEG, 6);
  expect(move("celebrate", 560, 2300).rot).toBeCloseTo(7 * DEG, 6);
  expect(move("celebrate", 1400, 2300)).toEqual(REST_BODY);
});

test("ponder and confusion tilt in, hold, and come back, going out faster than they came in", () => {
  for (const [state, tilt] of [
    ["ponder", -4 * DEG],
    ["confused", 9 * DEG],
  ] as const) {
    expect(move(state, 0, 2800).rot).toBeCloseTo(0, 9);
    expect(move(state, 1400, 2800).rot).toBeCloseTo(tilt, 9);
    expect(move(state, 2800, 2800).rot).toBeCloseTo(0, 9);
    const entered = Math.abs(move(state, 0.18 * 2800, 2800).rot);
    const left = Math.abs(move(state, 0.86 * 2800, 2800).rot);
    expect(entered).toBeCloseTo(Math.abs(tilt), 9);
    expect(left).toBeCloseTo(Math.abs(tilt), 9);
    expect(Math.abs(move(state, 0.93 * 2800, 2800).rot)).toBeLessThan(Math.abs(tilt));
  }
});

test("a shuffle fades in and out, and a roll turns edge on at the half way and ends face on", () => {
  const shuffle = (et: number) =>
    tigerMove({ state: "fidget", variant: "orion", et, ms: et * 3000, seconds: 0 });
  expect(shuffle(0).x).toBe(0);
  expect(shuffle(1).x).toBeCloseTo(0, 9);
  const roll = (et: number) =>
    tigerMove({ state: "fidget", variant: "roll", et, ms: et * 2300, seconds: 0 });
  expect(roll(0).sx).toBeCloseTo(1, 9);
  let edgeOn = 1;
  for (let step = 0; step <= 200; step++) edgeOn = Math.min(edgeOn, roll(step / 200).sx);
  expect(edgeOn).toBeLessThan(-0.99);
  expect(roll(1).sx).toBeCloseTo(1, 9);
  for (const variant of ["yawn", "orbit", "tunnel", "supernova", "storm", "blackhole"] as const)
    expect(tigerMove({ state: "fidget", variant, et: 0.5, ms: 1000, seconds: 0 })).toEqual(
      REST_BODY,
    );
});

test("listening, the reply emotes and a warp leave the body to the painter's own pose", () => {
  expect(move("listening", 100)).toEqual(REST_BODY);
  expect(move("nod", 100)).toEqual(REST_BODY);
  expect(LISTENING_SCALE).toBeGreaterThan(1);
});

test("the eyes open, narrow to a slit, wink and go askew", () => {
  const base = { lid: 0, happy: 0, wink: 0, wide: 1, askew: 0, lookX: 0, lookY: 0 };
  expect(tigerEyes(base).right.sy).toBe(1);
  expect(tigerEyes({ ...base, lid: 1 }).left.sy).toBe(TIGER_EYE.slit);
  const half = tigerEyes({ ...base, lid: 0.32 });
  expect(half.right.sy).toBeLessThan(0.6);
  expect(half.right.sy).toBeGreaterThan(0.4);
  const wink = tigerEyes({ ...base, wink: 1 });
  expect(wink.left.sy).toBe(TIGER_EYE.slit);
  expect(wink.right.sy).toBe(1);
  const askew = tigerEyes({ ...base, askew: 1 });
  expect(askew.right.sx).toBeCloseTo(0.7, 9);
  expect(askew.left.sx).toBe(1);
  const looking = tigerEyes({ ...base, lookX: 1, lookY: -1 });
  expect(looking.right.dx).toBeGreaterThan(0);
  expect(looking.right.dy).toBeLessThan(0);
});

test("the gaze leans the tiger toward it", () => {
  expect(tigerLean(0, 0)).toEqual({ x: 0, y: 0, rot: 0 });
  const right = tigerLean(1, 0);
  expect(right.rot).toBeGreaterThan(0);
  expect(right.x).toBeGreaterThan(0);
  expect(tigerLean(-1, 0).rot).toBeCloseTo(-right.rot, 12);
});

test("a change of move eases from the pose the tiger is in", () => {
  const from = { x: 0.1, y: -0.1, rot: 0.2, sx: 1.1, sy: 0.9 };
  expect(blendBody(from, REST_BODY, 0)).toEqual(from);
  expect(blendBody(from, REST_BODY, 1)).toEqual(REST_BODY);
  expect(blendBody(from, REST_BODY, 0.5).x).toBeLessThan(0.05);
});
