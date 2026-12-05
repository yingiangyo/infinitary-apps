import { TIGER } from "./tiger";
import type { TigerSegment } from "./tigerShape";

// The cub: the tiger redrawn for a face a dozen to forty pixels across, where the mark's own notches, nose and eyes
// close up into a blot. It keeps the tiger's outline and drops what cannot survive the size: the brow is closed
// between the ears, the nose is gone, and the eyes are the tiger's own, larger. The tiger's brow mark is then drawn
// again in straight, whole pixels: the stroke down from under the brow to a point, and across it one tapered bar
// for each step of the slot its crewmate runs on, so the marking that makes it a tiger is also what a person counts.
// The phone draws the same cub from these numbers (scripts/generate-phone-scene.ts).

/** The brow closes from the left ear's inner tip to the right's: the outline's own points nearest these, in the svg's units. */
const BROW = { from: [286, 188], to: [334, 186] } as const;

export const CUB = {
  /** The cub's eyes are this many times the tiger's own. */
  eye: 1.55,
  /**
   * The brow mark, in the svg's units. The stroke is `stem` wide about `x`, from `top` down to `end`, then `tail` more
   * to its point, and starts at least a pixel under the outline's `brow`, so the outline and its ring stay whole. The bars cross it `pitch` apart from `first`, each `height` tall and as long as its
   * place in `lengths`, the lower the shorter as the tiger's own mark narrows, and each end comes to a point over the
   * outer `taper` of its reach. The stroke's width, a bar's height and reach, and the room between two bars are each
   * drawn as a whole number of pixels, never less than one, so the count holds at any size.
   */
  mark: {
    x: 310,
    brow: 188,
    top: 198,
    stem: 20,
    end: 322,
    tail: 26,
    first: 222,
    pitch: 28,
    height: 14,
    lengths: [124, 116, 102, 86],
    taper: 0.55,
  },
} as const;

const endOf = (segment: TigerSegment): readonly [number, number] | null =>
  segment[0] === "C"
    ? [segment[5], segment[6]]
    : segment[0] === "Z"
      ? null
      : [segment[1], segment[2]];

/** The tiger's outer outline with the brow closed: the run between the two ear tips becomes one line, and the nose is left out. */
export function cubFace(face: readonly TigerSegment[]): TigerSegment[] {
  const outer = face.slice(0, face.findIndex((segment) => segment[0] === "Z") + 1);
  const nearest = ([x, y]: readonly [number, number]): number => {
    let best = -1;
    let least = Number.POSITIVE_INFINITY;
    outer.forEach((segment, index) => {
      const end = endOf(segment);
      const far = end ? Math.hypot(end[0] - x, end[1] - y) : Number.POSITIVE_INFINITY;
      if (far < least) {
        least = far;
        best = index;
      }
    });
    return best;
  };
  const from = nearest(BROW.from);
  const to = nearest(BROW.to);
  const tip = endOf(outer[to] as TigerSegment);
  if (!tip || from >= to) throw new Error("the tiger's brow was not found between its ears");
  return [...outer.slice(0, from + 1), ["L", tip[0], tip[1]], ...outer.slice(to + 1)];
}

export const CUB_FACE: readonly TigerSegment[] = cubFace(TIGER.face);

export type CubPoint = readonly [number, number];

/**
 * The brow mark of a face `unit` px to the svg's unit whose middle is at (`x`, `y`), on a grid of `pixel` px: the
 * stroke's outline, and one outline for each of `count` bars, top to bottom.
 */
export function cubMark(
  count: number,
  x: number,
  y: number,
  unit: number,
  pixel: number,
): { stem: CubPoint[]; bars: CubPoint[][] } {
  const whole = (value: number, least: number) =>
    Math.max(least, Math.round(value / pixel)) * pixel;
  const snap = (value: number) => Math.round(value / pixel) * pixel;
  const { mark } = CUB;
  const bars = Math.min(Math.floor(count), mark.lengths.length);
  // A face too small to hold a bar and its gap carries none: it is still unfolding from a point.
  if (bars < 1 || (mark.lengths[0] ?? 0) * unit < 3 * pixel) return { stem: [], bars: [] };
  const middle = {
    x: TIGER.bounds.x + TIGER.bounds.width / 2,
    y: TIGER.bounds.y + TIGER.bounds.height / 2,
  };
  const down = (at: number) => y + (at - middle.y) * unit;
  const width = whole(mark.stem * unit, 1);
  const left = snap(x + (mark.x - middle.x) * unit - width / 2);
  const height = whole(mark.height * unit, 1);
  const pitch = Math.max(height + pixel, whole(mark.pitch * unit, 1));
  const top = Math.max(snap(down(mark.top)), (Math.ceil(down(mark.brow) / pixel) + 1) * pixel);
  const first = Math.max(snap(down(mark.first) - height / 2), top + pixel);
  const end = Math.max(snap(down(mark.end)), first + (bars - 1) * pitch + height);
  return {
    stem: [
      [left, top],
      [left + width, top],
      [left + width, end],
      [left + width / 2, end + whole(mark.tail * unit, 1)],
      [left, end],
    ],
    bars: Array.from({ length: bars }, (_, index) => {
      const top = first + index * pitch;
      const reach = whole(((mark.lengths[index] ?? 0) / 2) * unit - width / 2, 1);
      const flat = reach * (1 - mark.taper);
      return [
        [left - reach, top + height / 2],
        [left - flat, top],
        [left + width + flat, top],
        [left + width + reach, top + height / 2],
        [left + width + flat, top + height],
        [left - flat, top + height],
      ];
    }),
  };
}
