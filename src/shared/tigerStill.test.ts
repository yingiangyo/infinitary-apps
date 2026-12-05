import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { TIGER_STILL, tigerStill } from "./tigerStill";

const svg = readFileSync(
  join(import.meta.dirname, "../renderer/src/character/tiger/tiger.svg"),
  "utf8",
);

const pathOf = (id: string) => new RegExp(`<path id="${id}" d="([^"]+)"`).exec(svg)?.[1];

test("the still holds the one tiger drawing: its box, its face and its two eyes", () => {
  const { x, y, size } = TIGER_STILL.viewBox;
  expect(svg).toContain(`viewBox="${x} ${y} ${size} ${size}"`);
  expect(TIGER_STILL.face).toBe(pathOf("face"));
  expect(TIGER_STILL.eyes).toEqual([pathOf("eye-right"), pathOf("eye-left")]);
});

test("the still lands centered on its point, scaled to its size", () => {
  const still = tigerStill(100, 50, 223, "red", "blue", "x");
  expect(still).toContain(
    'data-look="x" data-inf-stage-still transform="translate(-11.5 -61.5) scale(0.5) translate(-76 -84)"',
  );
  expect(still.match(/fill:blue/g)).toHaveLength(2);
  expect(still).toContain('style="fill:red"');
});
