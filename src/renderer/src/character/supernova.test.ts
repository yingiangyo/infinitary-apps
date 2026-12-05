// The first mate's part in the supernova fidget (the approved preview's spec:
// "every vertex and crewmate ends where it started", which its pieces now
// keep, and the blast's front stays inside the crew's canvas it is painted on).
import { describe, expect, it } from "vitest";
import { CREW_FIT } from "./crew/CrewOrbit";
import { TAU } from "./face";
import { TIGER_FACE_SHARE } from "./firstmatePainter";
import {
  SN_HOME_AT,
  SN_PIECES,
  SN_SCHEDULE,
  SN_SPARKS,
  SN_TIGER,
  SUPERNOVA,
  snFront,
  snLight,
  snPieceAt,
  snScale,
  snShattered,
} from "./supernova";

const SIZE = 280;
const R = SIZE * 0.27;

describe("the supernova's pieces", () => {
  it("are every part of the tiger: their cuts go once round its face", () => {
    expect(SN_PIECES).toHaveLength(SUPERNOVA.pieces);
    let turn = 0;
    SN_PIECES.forEach((piece, i) => {
      expect(piece.to, `piece ${i}`).toBeGreaterThan(piece.from);
      expect(piece.from, `piece ${i}`).toBeCloseTo(
        i === 0 ? (SN_PIECES.at(-1)?.to ?? 0) - TAU : (SN_PIECES[i - 1]?.to ?? 0),
        9,
      );
      turn += piece.to - piece.from;
    });
    expect(turn).toBeCloseTo(TAU, 9);
  });

  it("sit on their own places at the start and the end", () => {
    for (const et of [0, SN_SCHEDULE.bounceAt - 0.001, SN_HOME_AT, 1]) {
      SN_PIECES.forEach((piece, i) => {
        expect(snPieceAt(piece, et), `piece ${i} at ${et}`).toEqual({ out: 0, turn: 0 });
      });
    }
  });

  it("fly out of the tiger in the middle of the blast", () => {
    SN_PIECES.forEach((piece, i) => {
      expect(snPieceAt(piece, 0.5).out, `piece ${i}`).toBeGreaterThan(0.2);
    });
  });

  it("never fly past the edge of the character's own canvas", () => {
    const face = { x: (TIGER_FACE_SHARE / 2) * SIZE, y: (TIGER_FACE_SHARE / 2) * SIZE * 0.75 };
    for (const piece of SN_PIECES) {
      const cos = Math.abs(Math.cos(piece.mid));
      const sin = Math.abs(Math.sin(piece.mid));
      const edge = SIZE / 2 / Math.max(cos, sin);
      const faceEdge = 1 / Math.hypot(cos / face.x, sin / face.y);
      for (let et = 0; et <= 1; et += 0.002) {
        expect(snPieceAt(piece, et).out * R + faceEdge).toBeLessThanOrEqual(edge);
      }
    }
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

describe("the tiger through the supernova", () => {
  it("stands at its own size at the start and the end", () => {
    expect(snScale(0)).toBe(1);
    expect(snScale(1)).toBe(1);
  });

  it("braces smaller and goes dark before it breaks, is in pieces through the blast, and is whole again once they are home", () => {
    expect(snScale(SN_SCHEDULE.bounceAt - 0.001)).toBeCloseTo(1 - SN_TIGER.brace, 2);
    expect(snLight(SN_SCHEDULE.bounceAt - 0.001)).toBeCloseTo(1 - SN_TIGER.hush, 6);
    expect(snLight(SN_SCHEDULE.bounceAt)).toBe(1);
    expect(snShattered(SN_SCHEDULE.bounceAt - 0.001)).toBe(false);
    expect(snShattered(SN_SCHEDULE.bounceAt + 0.05)).toBe(true);
    expect(snShattered(SN_SCHEDULE.returnAt)).toBe(true);
    const away = (et: number) =>
      SN_PIECES.reduce((sum, piece) => sum + snPieceAt(piece, et).out, 0);
    const back = [0.25, 0.5, 0.75].map((u) =>
      away(SN_SCHEDULE.returnAt + u * SN_SCHEDULE.returnFor),
    );
    expect(back[0]).toBeLessThan(away(SN_SCHEDULE.returnAt));
    expect(back[1]).toBeLessThan(back[0] ?? 0);
    expect(back[2]).toBeLessThan(back[1] ?? 0);
    expect(back[2]).toBeGreaterThan(0);
    expect(snShattered(SN_HOME_AT)).toBe(false);
    // Its pieces have grown back to its own size by the time they are home.
    expect(snScale(SN_HOME_AT - 0.001)).toBeCloseTo(1, 6);
  });
});
