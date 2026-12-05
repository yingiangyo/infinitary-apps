import { describe, expect, it } from "vitest";
import { ALGOL, algolCompanion, algolCover, algolDim, algolEyes, algolTurn } from "./algol";

const SIZE = 280;
const C = SIZE / 2;
const R = SIZE * 0.27;

/** The emote progress at which the companion is `turn` of the way round, inverting the schedule. */
function etAt(turn: number): number {
  let lo: number = ALGOL.from;
  let hi: number = ALGOL.to;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (algolTurn(mid) < turn) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

describe("Algol's eclipse", () => {
  it("dips the tiger's light by the eclipse depth at mid-eclipse and not while the companion is out to one side", () => {
    expect(algolDim(etAt(0.5))).toBeCloseTo(1 - ALGOL.dip, 6);
    expect(algolDim(etAt(0.25))).toBeCloseTo(1, 6);
    expect(algolDim(etAt(0.75))).toBeCloseTo(1, 6);
    // Outside the eclipse, no dip.
    expect(algolDim(0)).toBe(1);
    expect(algolDim(1)).toBe(1);
  });

  it("lingers in front of the tiger: the covered half of the fidget is longer than the time it takes to come round", () => {
    const covered = etAt(0.6) - etAt(0.4);
    const rounding = etAt(0.2) - etAt(0);
    expect(covered).toBeGreaterThan(rounding * 2);
  });
});

describe("Algol's companion", () => {
  it("is not there outside the emote", () => {
    for (const et of [0, 1]) {
      expect(algolCompanion(et, C, R).shown).toBe(0);
      expect(algolCompanion(et, C, R).radius).toBe(0);
      expect(algolCover(et)).toBeCloseTo(0, 9);
      expect(algolEyes(et)).toEqual({ lit: 0, wink: 0, look: [expect.closeTo(0, 9), 0] });
    }
  });

  it("crosses in front of the tiger at mid-eclipse as a disk as big as the character, and passes behind it at each end", () => {
    const middle = algolCompanion(etAt(0.5), C, R);
    expect(middle.front).toBe(true);
    expect(middle.x).toBeCloseTo(C, 6);
    expect(middle.radius).toBeCloseTo(ALGOL.nearRadius * R, 6);
    expect(algolCover(etAt(0.5))).toBeCloseTo(1, 6);
    // Out to one side it is a small dot that covers nothing.
    for (const turn of [0.25, 0.75]) {
      const side = algolCompanion(etAt(turn), C, R);
      expect(Math.abs(side.x - C)).toBeCloseTo(ALGOL.reach * R, 6);
      expect(side.radius).toBeLessThan(0.1 * R);
      expect(algolCover(etAt(turn))).toBeCloseTo(0, 6);
    }
    // On the far half of its orbit the tiger hides it.
    expect(algolCompanion(etAt(0.1), C, R).front).toBe(false);
    expect(algolCompanion(etAt(0.9), C, R).front).toBe(false);
  });

  it("never leaves the character's canvas", () => {
    for (let et = 0; et <= 1; et += 0.002) {
      const at = algolCompanion(et, C, R);
      expect(at.x - at.radius, `left at ${et}`).toBeGreaterThanOrEqual(0);
      expect(at.x + at.radius, `right at ${et}`).toBeLessThanOrEqual(SIZE);
      expect(at.y - at.radius, `top at ${et}`).toBeGreaterThanOrEqual(0);
      expect(at.y + at.radius, `bottom at ${et}`).toBeLessThanOrEqual(SIZE);
    }
  });
});

describe("Algol's eyes", () => {
  it("are lit on the disk at mid-eclipse and not while the companion is out to one side", () => {
    expect(algolEyes(etAt(0.5)).lit).toBeCloseTo(1, 6);
    for (const turn of [0.25, 0.75]) expect(algolEyes(etAt(turn)).lit).toBe(0);
  });

  it("wink once, in the middle of the eclipse, while they are lit", () => {
    const shut = ALGOL.winkAt + ALGOL.winkClose;
    expect(algolEyes(shut).wink).toBeCloseTo(1, 6);
    expect(algolEyes(shut).lit).toBeCloseTo(1, 2);
    expect(algolEyes(ALGOL.winkAt).wink).toBe(0);
    expect(algolEyes(shut + ALGOL.winkHold + ALGOL.winkOpen).wink).toBeCloseTo(0, 6);
  });

  it("follow the companion while it is out to one side and look ahead while it covers them", () => {
    expect(algolEyes(etAt(0.25)).look[0]).toBeGreaterThan(0.5);
    expect(algolEyes(etAt(0.75)).look[0]).toBeLessThan(-0.5);
    expect(algolEyes(etAt(0.5)).look[0]).toBeCloseTo(0, 6);
  });
});
