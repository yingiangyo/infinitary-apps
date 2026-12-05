import { describe, expect, it } from "vitest";
import { CUB, type CubPoint, cubMark } from "./cub";
import { TIGER } from "./tiger";

const AT = { x: 40.3, y: 27.6 };
/** The svg's units to px for a cub's face `width` px across. */
const unitFor = (width: number) => width / TIGER.bounds.width;
/** A cub's mark for a face `width` px across, on a screen of `ratio` pixels to the px. */
const markAt = (count: number, width: number, ratio: number) =>
  cubMark(count, AT.x, AT.y, unitFor(width), 1 / ratio);
const rows = (outline: readonly CubPoint[]) => outline.map(([, y]) => y);
const columns = (outline: readonly CubPoint[]) => outline.map(([x]) => x);
const span = (values: number[]) => Math.max(...values) - Math.min(...values);
/** Where the mark's axis stands for that cub. */
const axis = (width: number) =>
  AT.x + (CUB.mark.x - (TIGER.bounds.x + TIGER.bounds.width / 2)) * unitFor(width);
/** The top and bottom of a bar where it crosses the stroke. */
const crossing = (bar: readonly CubPoint[], width: number) => {
  const near = bar.filter(([x]) => Math.abs(x - axis(width)) < 26 * unitFor(width));
  return { top: Math.min(...rows(near)), bottom: Math.max(...rows(near)) };
};

describe("the cub's brow mark", () => {
  it("is traced from the tiger's own mark: a stroke and its two crossbars, drawn four times over", () => {
    const { stroke, bars } = CUB.mark;
    expect(bars).toHaveLength(4);
    expect(stroke.points.length).toBeGreaterThan(40);
    for (const bar of bars) {
      expect(bar.points.length).toBeGreaterThan(40);
      expect(bar.thick).toBeGreaterThan(8);
      // Every bar crosses the stroke, reaching out on both sides of it.
      expect(Math.min(...columns(bar.points))).toBeLessThan(CUB.mark.x - stroke.width / 2);
      expect(Math.max(...columns(bar.points))).toBeGreaterThan(CUB.mark.x + stroke.width / 2);
    }
    // The stroke ends in a point: its last twentieth is narrower than a third of its width.
    const tip = stroke.points.filter(([, along]) => along > 0.95).map(([off]) => off);
    expect(span(tip)).toBeLessThan(stroke.width / 3);
  });

  it("makes the top bar the longest and each one under it shorter, at gaps that are not all the same", () => {
    const { bars } = CUB.mark;
    const lengths = bars.map((bar) => span(columns(bar.points)));
    const gaps = bars.slice(1).map((bar, index) => bar.y - (bars[index]?.y ?? 0));
    for (let index = 1; index < bars.length; index++) {
      expect(lengths[index] ?? 0).toBeLessThan(lengths[index - 1] ?? 0);
      expect(gaps[index - 1] ?? 0).toBeGreaterThan(0);
    }
    expect(new Set(gaps).size).toBe(gaps.length);
  });

  it("crosses its stroke with one bar for each step of the slot, each slot's bars the start of the next one's", () => {
    const whole = markAt(4, 28, 2);
    for (const count of [1, 2, 3, 4]) {
      const mark = markAt(count, 28, 2);
      expect(mark.bars).toEqual(whole.bars.slice(0, count));
      expect(mark.stem.length).toBeGreaterThan(0);
    }
    expect(markAt(9, 28, 2).bars).toHaveLength(4);
    expect(markAt(0, 28, 2)).toEqual({ stem: [], bars: [] });
  });

  it("starts the stroke under the brow and ends it in a point past the slot's last bar, at every slot", () => {
    for (const count of [1, 2, 3, 4]) {
      const { stem, bars } = markAt(count, 28, 2);
      const brow =
        AT.y + (CUB.mark.brow - (TIGER.bounds.y + TIGER.bounds.height / 2)) * unitFor(28);
      expect(Math.min(...rows(stem))).toBeGreaterThanOrEqual(brow + 0.5 - 1e-9);
      expect(Math.min(...rows(stem))).toBeLessThan(crossing(bars[0] ?? [], 28).top);
      const last = crossing(bars[count - 1] ?? [], 28).bottom;
      expect(Math.max(...rows(stem))).toBeGreaterThan(last + 0.5);
    }
    const foot = (count: number) => Math.max(...rows(markAt(count, 28, 2).stem));
    expect(foot(1)).toBeLessThan(foot(2));
    expect(foot(3)).toBeLessThan(foot(4));
  });

  it("keeps every bar a pixel thick with a pixel of the face between two, down to the smallest cub on any screen", () => {
    for (const ratio of [1, 2, 3]) {
      for (const width of [14, 18, 22, 28, 40]) {
        const pixel = 1 / ratio;
        const { stem, bars } = markAt(4, width, ratio);
        expect(span(columns(stem))).toBeGreaterThanOrEqual(pixel - 1e-9);
        const crossings = bars.map((bar) => crossing(bar, width));
        crossings.forEach((bar, index) => {
          expect(bar.bottom - bar.top).toBeGreaterThanOrEqual(pixel - 1e-9);
          const above = crossings[index - 1];
          if (above) expect(bar.top - above.bottom).toBeGreaterThanOrEqual(pixel - 1e-9);
        });
      }
    }
  });

  it("leaves a face still unfolding from a point unmarked", () => {
    expect(markAt(4, 1, 1)).toEqual({ stem: [], bars: [] });
  });
});
