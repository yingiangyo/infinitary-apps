import { TIGER } from "./tiger";
import type { TigerSegment } from "./tigerShape";

// The cub: the tiger redrawn for a face a dozen to forty pixels across, where the mark's own notches, nose and eyes
// close up into a blot. It keeps the tiger's outline and drops what cannot survive the size: the brow is closed
// between the ears, the nose is gone, and the eyes are the tiger's own, larger. The brow then carries the cub's
// stripes, straight bars cut across it, one for each step of the slot its crewmate runs on, so the mark that makes it
// a tiger is also what a person counts. The phone draws the same cub from these numbers (scripts/generate-phone-scene.ts).

/** The brow closes from the left ear's inner tip to the right's: the outline's own points nearest these, in the svg's units. */
const BROW = { from: [286, 188], to: [334, 186] } as const;

export const CUB = {
  /** The cub's eyes are this many times the tiger's own. */
  eye: 1.55,
  /**
   * The stripes, in the svg's units: bars `width` across and `height` tall, `gap` apart, stacked about (`x`, `y`).
   * Each of the three measures is drawn as a whole number of pixels, never less than one, so a bar has hard edges.
   */
  stripe: { x: 300, y: 263, width: 96, height: 16, gap: 15 },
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

/** The stripes' bars for a face `unit` px to the svg's unit whose middle is at (`x`, `y`), on a grid of `pixel` px. */
export function cubStripes(
  count: number,
  x: number,
  y: number,
  unit: number,
  pixel: number,
): Array<{ x: number; y: number; width: number; height: number }> {
  const whole = (value: number, least: number) =>
    Math.max(least, Math.round(value / pixel)) * pixel;
  const snap = (value: number) => Math.round(value / pixel) * pixel;
  const { stripe } = CUB;
  // A face too small to hold a bar and its gap carries none: it is still unfolding from a point.
  if (count < 1 || stripe.width * unit < 3 * pixel) return [];
  const width = whole(stripe.width * unit, 2);
  const height = whole(stripe.height * unit, 1);
  const gap = whole(stripe.gap * unit, 1);
  const middle = {
    x: TIGER.bounds.x + TIGER.bounds.width / 2,
    y: TIGER.bounds.y + TIGER.bounds.height / 2,
  };
  const left = snap(x + (stripe.x - middle.x) * unit - width / 2);
  const top = snap(y + (stripe.y - middle.y) * unit - (count * height + (count - 1) * gap) / 2);
  return Array.from({ length: count }, (_, index) => ({
    x: left,
    y: top + index * (height + gap),
    width,
    height,
  }));
}
