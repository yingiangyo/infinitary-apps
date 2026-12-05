import { describe, expect, it } from "vitest";
import { CUB, cubMark } from "./cub";
import { TIGER } from "./tiger";

/** A cub's face `width` px across, on a screen of `ratio` pixels to the px. */
const markAt = (count: number, width: number, ratio: number) =>
  cubMark(count, 40.3, 27.6, width / TIGER.bounds.width, 1 / ratio);
const rows = (outline: readonly (readonly [number, number])[]) => outline.map(([, y]) => y);
const columns = (outline: readonly (readonly [number, number])[]) => outline.map(([x]) => x);

describe("the cub's brow mark", () => {
  it("crosses its stroke with one bar for each step of the slot, up to four", () => {
    for (const count of [1, 2, 3, 4]) {
      const mark = markAt(count, 24, 2);
      expect(mark.stem.length).toBeGreaterThan(0);
      expect(mark.bars).toHaveLength(count);
    }
    expect(markAt(9, 24, 2).bars).toHaveLength(CUB.mark.lengths.length);
    expect(markAt(0, 24, 2)).toEqual({ stem: [], bars: [] });
  });

  it("keeps every bar a whole pixel tall with a whole pixel between two, down to the smallest cub on any screen", () => {
    for (const ratio of [1, 2, 3]) {
      for (const width of [12, 16, 22, 28, 40]) {
        const pixel = 1 / ratio;
        const whole = (value: number) =>
          expect(value / pixel).toBeCloseTo(Math.round(value / pixel), 9);
        const { stem, bars } = markAt(4, width, ratio);
        const tops = bars.map((bar) => Math.min(...rows(bar)));
        const bottoms = bars.map((bar) => Math.max(...rows(bar)));
        for (let index = 0; index < bars.length; index++) {
          whole(tops[index] ?? Number.NaN);
          expect((bottoms[index] ?? 0) - (tops[index] ?? 0)).toBeGreaterThanOrEqual(pixel - 1e-9);
          whole((bottoms[index] ?? 0) - (tops[index] ?? 0));
          if (index > 0) {
            expect((tops[index] ?? 0) - (bottoms[index - 1] ?? 0)).toBeGreaterThanOrEqual(
              pixel - 1e-9,
            );
          }
        }
        const left = Math.min(...columns(stem));
        const right = Math.max(...columns(stem));
        whole(left);
        expect(right - left).toBeGreaterThanOrEqual(pixel - 1e-9);
        // The stroke runs from above the first bar to below the last, so every bar crosses it.
        expect(Math.min(...rows(stem))).toBeLessThan(tops[0] ?? Number.NaN);
        expect(Math.max(...rows(stem))).toBeGreaterThan(bottoms.at(-1) ?? Number.NaN);
      }
    }
  });

  it("reaches as far each side of the stroke, the lower bars no further than the ones above", () => {
    const { stem, bars } = markAt(4, 28, 2);
    const left = Math.min(...columns(stem));
    const right = Math.max(...columns(stem));
    const reaches = bars.map((bar) => {
      const out = left - Math.min(...columns(bar));
      expect(Math.max(...columns(bar)) - right).toBeCloseTo(out, 9);
      expect(out).toBeGreaterThan(0);
      return out;
    });
    for (let index = 1; index < reaches.length; index++) {
      expect(reaches[index] ?? 0).toBeLessThanOrEqual(reaches[index - 1] ?? 0);
    }
  });

  it("leaves a face still unfolding from a point unmarked", () => {
    expect(markAt(4, 1, 1)).toEqual({ stem: [], bars: [] });
  });
});
