// The first mate's part in the supernova fidget (the approved preview's spec:
// "every vertex and crewmate ends where it started" and the blast's front
// stays inside the crew's canvas it is painted on). The tiger is the piece that
// ends where it started.
import { describe, expect, it } from "vitest";
import { CREW_FIT } from "./crew/CrewOrbit";
import { SN_POINT, SN_SCHEDULE, SN_SPARKS, SUPERNOVA, snFront, snScale } from "./supernova";

describe("the tiger through the supernova", () => {
  it("stands at its own size at the start and the end", () => {
    expect(snScale(0)).toBe(1);
    expect(snScale(1)).toBe(1);
  });

  it("falls in to a point, stays one through the blast and grows back as its pieces come home", () => {
    expect(snScale(SN_SCHEDULE.bounceAt - 0.001)).toBeCloseTo(SN_POINT, 2);
    expect(snScale(SN_SCHEDULE.bounceAt + 0.05)).toBe(SN_POINT);
    expect(snScale(SN_SCHEDULE.returnAt)).toBe(SN_POINT);
    const back = [0.25, 0.5, 0.75].map((u) =>
      snScale(SN_SCHEDULE.returnAt + u * SN_SCHEDULE.returnFor),
    );
    expect(back[0]).toBeGreaterThan(SN_POINT);
    expect(back[1]).toBeGreaterThan(back[0] ?? 0);
    expect(back[2]).toBeLessThan(1);
  });
});

describe("the blast's front", () => {
  it("runs out to its reach and never leaves the crew's square", () => {
    const edge = CREW_FIT.extentPx / 2;
    expect(snFront(0)).toBe(0);
    let peak = 0;
    for (let et = 0; et <= 1; et += 0.001) {
      const front = snFront(et) * SUPERNOVA.reachPx;
      peak = Math.max(peak, front);
      for (const s of SN_SPARKS) expect(front * s.f).toBeLessThan(edge);
    }
    expect(peak).toBeGreaterThan(SUPERNOVA.reachPx * 0.95);
    expect(peak).toBeLessThan(edge);
  });
});
