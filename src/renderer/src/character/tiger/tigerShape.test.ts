import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { parsePathData, parseTigerSvg, type TigerSegment } from "./tigerShape";

const svg = readFileSync(join(import.meta.dirname, "tiger.svg"), "utf8");

/** Where the segments end up, in order, which is what a drawing of them visits. */
function endpoints(segments: readonly TigerSegment[]): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  for (const segment of segments) {
    if (segment[0] === "M" || segment[0] === "L") points.push([segment[1], segment[2]]);
    else if (segment[0] === "C") points.push([segment[5], segment[6]]);
  }
  return points;
}

test("relative, absolute and smooth commands become absolute cubics and lines", () => {
  expect(parsePathData("M1,2l3,4 5,6h-1V0z")).toEqual([
    ["M", 1, 2],
    ["L", 4, 6],
    ["L", 9, 12],
    ["L", 8, 12],
    ["L", 8, 0],
    ["Z"],
  ]);
  // A smooth curve reflects the last control point; the numbers run together as the svg writes them.
  expect(parsePathData("M0,0c1,1,2,1,3,0s2,-1,3,0")).toEqual([
    ["M", 0, 0],
    ["C", 1, 1, 2, 1, 3, 0],
    ["C", 4, -1, 5, -1, 6, 0],
  ]);
  expect(parsePathData("M0 0c.5-.5,1.5-.5,2,0")).toEqual([
    ["M", 0, 0],
    ["C", 0.5, -0.5, 1.5, -0.5, 2, 0],
  ]);
});

test("a subpath that starts with a relative move starts from where the last one closed", () => {
  expect(parsePathData("M10,10l5,0zm2,3l1,1")).toEqual([
    ["M", 10, 10],
    ["L", 15, 10],
    ["Z"],
    ["M", 12, 13],
    ["L", 13, 14],
  ]);
});

test("tiger.svg reads as one face with its nose, and two eyes on it", () => {
  const tiger = parseTigerSvg(svg);
  expect(tiger.box).toEqual({ x: 76, y: 84, size: 446 });
  // The outline and the nose are the face's two subpaths.
  expect(tiger.face.filter((segment) => segment[0] === "M")).toHaveLength(2);
  expect(tiger.face.filter((segment) => segment[0] === "Z")).toHaveLength(2);
  // Each path ends where it began, so the drawing closes on itself.
  const outline = endpoints(
    tiger.face.slice(
      0,
      tiger.face.findIndex((s) => s[0] === "Z"),
    ),
  );
  const [first] = outline;
  const last = outline[outline.length - 1];
  expect(
    Math.hypot((last?.[0] ?? 0) - (first?.[0] ?? 0), (last?.[1] ?? 0) - (first?.[1] ?? 0)),
  ).toBeLessThan(1);
  // The face's own box sits inside the square and is centered in it, so the tiger can be placed by it.
  const { bounds } = tiger;
  expect(bounds.x).toBeGreaterThanOrEqual(tiger.box.x);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(tiger.box.x + tiger.box.size);
  expect(bounds.width).toBeGreaterThan(bounds.height);
  expect(bounds.x + bounds.width / 2).toBeCloseTo(tiger.box.x + tiger.box.size / 2, 0);
  // The right eye is the one with the larger x, and both sit inside the box on the lower half of the face.
  expect(tiger.right.center.x).toBeGreaterThan(tiger.left.center.x);
  for (const eye of [tiger.right, tiger.left]) {
    expect(eye.center.x).toBeGreaterThan(tiger.box.x);
    expect(eye.center.x).toBeLessThan(tiger.box.x + tiger.box.size);
    expect(eye.center.y).toBeGreaterThan(tiger.box.y + tiger.box.size / 2);
  }
});

test("a path with a command it cannot draw is refused, not guessed at", () => {
  expect(() => parsePathData("M0,0A1,1,0,0,1,2,2")).toThrow(/unsupported/);
  expect(() => parseTigerSvg('<svg viewBox="0 0 10 20"></svg>')).toThrow(/square/);
});
