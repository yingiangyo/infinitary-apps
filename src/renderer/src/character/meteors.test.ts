// The first mate's part in the meteor fidgets (the captain's ask: "a meteor
// shower fidget animation ... it should look visually pleasing and inspire a
// sense of awe", and on the storm's preview: "the first mate can just fade").
import { describe, expect, it } from "vitest";
import {
  METEOR_SCHEDULE,
  METEORS,
  type MeteorVariant,
  meteorBody,
  meteorEyes,
  meteorLights,
  SHOWER_METEORS,
  STORM_DIR,
  stormFlights,
  stormGlints,
  stormPresence,
} from "./meteors";
import { TIGER_LANDINGS } from "./tiger/tigerPose";

const SIZE = 280;
const C = SIZE / 2;
const R = SIZE * 0.27;
const RANK = Array.from({ length: 16 }, (_, i) => i);
const VARIANTS: MeteorVariant[] = ["shower", "storm", "fireball"];

/** Where the storm's points land on a tiger whose face is the first mate's width, px from the center. */
function landings(): Float64Array {
  const home = new Float64Array(32);
  TIGER_LANDINGS.forEach(([fx, fy], i) => {
    home[2 * i] = fx * SIZE * 0.62;
    home[2 * i + 1] = fy * SIZE * 0.62;
  });
  return home;
}

describe("the storm's tiger", () => {
  it("fades where it stands from 4% to 16% of the storm, with no point flying off", () => {
    expect(stormPresence(0.04, RANK)).toBe(1);
    expect(stormPresence(0.16, RANK)).toBe(0);
    for (let et = 0; et <= METEOR_SCHEDULE.landAt; et += 0.005) {
      expect(stormFlights(et, RANK, landings()), `at ${et}`).toEqual([]);
    }
  });

  it("rains each point home onto its own place on the face", () => {
    const home = landings();
    const flying = stormFlights(0.7, RANK, home);
    expect(flying.length).toBeGreaterThan(0);
    for (const f of flying) {
      // Each falls along the storm's heading toward where it lands, to the millionth the tables are kept to
      // (meteors.ts, onGrid).
      const dx = (home[2 * f.i] ?? 0) - f.x;
      const dy = (home[2 * f.i + 1] ?? 0) - f.y;
      const d = Math.hypot(dx, dy);
      expect(d, `point ${f.i}`).toBeGreaterThan(0);
      expect((dx * STORM_DIR[0] + dy * STORM_DIR[1]) / d, `point ${f.i}`).toBeCloseTo(1, 5);
    }
    const late = stormFlights(0.9, RANK, home);
    expect(late).toEqual([]);
  });

  it("is whole again by 90% of the storm, its last glint gone by 92%", () => {
    for (const et of [0.9, 0.95, 1]) expect(stormPresence(et, RANK), `at ${et}`).toBe(1);
    for (const et of [0.92, 0.96, 1])
      expect(stormGlints(et, RANK, landings(), C), `at ${et}`).toEqual([]);
    expect(stormGlints(0.7, RANK, landings(), C).length).toBeGreaterThan(0);
  });

  it("lands its sixteen points on the face, not outside it", () => {
    const half = (SIZE * 0.62) / 2;
    for (const [fx, fy] of TIGER_LANDINGS) {
      expect(Math.abs(fx * SIZE * 0.62)).toBeLessThan(half);
      expect(Math.abs(fy * SIZE * 0.62)).toBeLessThan(half * 0.676);
    }
  });
});

describe("each meteor fidget", () => {
  for (const v of VARIANTS) {
    it(`${v} ends with the first mate exactly at rest`, () => {
      const body = meteorBody(v, 1);
      expect(body).toEqual({ hush: 0, spin: 1, follow: 0, wish: 0 });
      const watch = meteorLights(v, 1).watch;
      const eyes = meteorEyes(v, 1, watch, null, R);
      expect(eyes.look).toEqual([0, 0]);
      expect(eyes.lid).toBe(0);
      expect(eyes.wide).toBe(1);
      expect(eyes.happy).toBe(0);
    });

    it(`${v} casts no light beyond the sky's ${METEORS.reachPx} px reach`, () => {
      for (let et = 0; et <= 1; et += 0.002) {
        for (const l of meteorLights(v, et).lights) {
          expect(Math.hypot(l.x, l.y), `${v} at ${et}`).toBeLessThan(METEORS.reachPx);
        }
      }
    });
  }

  it("lights the sky at its height for the eyes to follow", () => {
    for (const v of VARIANTS) {
      let peak = 0;
      for (let et = 0; et <= 1; et += 0.002) peak = Math.max(peak, meteorLights(v, et).watch.v);
      expect(peak, v).toBeGreaterThan(0.45);
    }
  });
});

describe("the shower", () => {
  it("runs every meteor straight away from its radiant", () => {
    const rx = METEOR_SCHEDULE.radiant[0] * METEORS.reachPx;
    const ry = METEOR_SCHEDULE.radiant[1] * METEORS.reachPx;
    // The brightest, last, crosses the sky on its own path. The tables are kept
    // to the millionth (meteors.ts, onGrid), so the line holds to five places.
    for (const m of SHOWER_METEORS.slice(0, -1)) {
      const dx = m.x0 - rx;
      const dy = m.y0 - ry;
      const d = Math.hypot(dx, dy);
      expect((dx * m.uy - dy * m.ux) / d).toBeCloseTo(0, 5);
      expect(dx * m.ux + dy * m.uy).toBeGreaterThan(-m.L / 2);
    }
  });

  it("has one meteor brighter than the rest, and bows once for a wish", () => {
    const mags = SHOWER_METEORS.map((m) => m.mag);
    expect(mags.filter((m) => m >= Math.max(...mags))).toHaveLength(1);
    let wished = 0;
    for (let et = 0; et <= 1; et += 0.002) wished = Math.max(wished, meteorBody("shower", et).wish);
    expect(wished).toBeGreaterThan(0.9);
    expect(meteorBody("storm", METEOR_SCHEDULE.wishAt + 0.05).wish).toBe(0);
  });
});
