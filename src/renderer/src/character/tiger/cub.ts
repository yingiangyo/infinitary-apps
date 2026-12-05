import { TIGER } from "./tiger";
import type { TigerSegment } from "./tigerShape";

// The cub: the tiger redrawn for a face a dozen to forty pixels across, where the mark's own notches, nose and eyes
// close up into a blot. It keeps the tiger's outline and drops what cannot survive the size: the brow is closed
// between the ears, the nose is gone, and the eyes are the tiger's own, larger. The tiger's brow mark is then drawn
// again from its own brushwork: the stroke down from under the brow to its point, and across it one bar for each step
// of the slot its crewmate runs on, each bar one of the mark's two real crossbars, so the marking that makes it a
// tiger is also what a person counts. The phone draws the same cub from these numbers (scripts/generate-phone-scene.ts).

/** The brow closes from the left ear's inner tip to the right's: the outline's own points nearest these, in the svg's units. */
const BROW = { from: [286, 188], to: [334, 186] } as const;

export type CubPoint = readonly [number, number];

const endOf = (segment: TigerSegment): readonly [number, number] | null =>
  segment[0] === "C"
    ? [segment[5], segment[6]]
    : segment[0] === "Z"
      ? null
      : [segment[1], segment[2]];

const outerOf = (face: readonly TigerSegment[]): TigerSegment[] =>
  face.slice(0, face.findIndex((segment) => segment[0] === "Z") + 1);

/** Where the brow's run starts and ends in the outer outline: the segments whose ends are nearest the two ear tips. */
function browOf(outer: readonly TigerSegment[]): { from: number; to: number } {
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
  if (from < 0 || from >= to) throw new Error("the tiger's brow was not found between its ears");
  return { from, to };
}

/** The tiger's outer outline with the brow closed: the run between the two ear tips becomes one line, and the nose is left out. */
export function cubFace(face: readonly TigerSegment[]): TigerSegment[] {
  const outer = outerOf(face);
  const { from, to } = browOf(outer);
  const tip = endOf(outer[to] as TigerSegment);
  if (!tip) throw new Error("the tiger's brow was not found between its ears");
  return [...outer.slice(0, from + 1), ["L", tip[0], tip[1]], ...outer.slice(to + 1)];
}

export const CUB_FACE: readonly TigerSegment[] = cubFace(TIGER.face);

/** Each curve of the brow's run is walked in this many straight steps. */
const STEPS = 8;

/** The tiger's own brow mark, the run of the outline the cub's brow closes over, as points in the svg's units. */
function browMark(face: readonly TigerSegment[]): CubPoint[] {
  const outer = outerOf(face);
  const { from, to } = browOf(outer);
  const start = endOf(outer[from] as TigerSegment);
  if (!start) throw new Error("the tiger's brow was not found between its ears");
  const points: CubPoint[] = [start];
  for (const segment of outer.slice(from + 1, to + 1)) {
    const [x0, y0] = points[points.length - 1] as CubPoint;
    if (segment[0] === "L") points.push([segment[1], segment[2]]);
    if (segment[0] !== "C") continue;
    for (let step = 1; step <= STEPS; step++) {
      const t = step / STEPS;
      const u = 1 - t;
      points.push([
        u * u * u * x0 +
          3 * u * u * t * segment[1] +
          3 * u * t * t * segment[3] +
          t * t * t * segment[5],
        u * u * u * y0 +
          3 * u * u * t * segment[2] +
          3 * u * t * t * segment[4] +
          t * t * t * segment[6],
      ]);
    }
  }
  return points;
}

// Where the mark's parts lie along that run, as places in its points: each crossbar's left half and right half, and
// the stroke's own sides between them. The svg's path decides them; the mark's test fails if the drawing changes.
const PARTS = {
  upper: [
    [24, 80],
    [266, 312],
  ],
  lower: [
    [96, 152],
    [200, 264],
  ],
  stroke: [
    [0, 24],
    [80, 96],
    [152, 200],
    [264, 266],
    [312, 336],
  ],
} as const;

// The cub's four bars, top to bottom: which of the tiger's two crossbars each one is, how long and how thick it is
// drawn against the original (a negative length turns it left to right), its lean in degrees and how far down it sits.
// The top bar is the longest and each one under it shorter and thinner, at gaps that are not quite even, as a brush
// leaves them. A slot shows the bars from the top, so each slot's mark is the start of the next one's.
const BARS = [
  { of: "lower", long: -0.98, thick: 0.5, lean: 2.5, y: 242 },
  { of: "upper", long: 0.88, thick: 0.47, lean: 2, y: 268 },
  { of: "lower", long: 0.72, thick: 0.42, lean: -1.5, y: 291 },
  { of: "upper", long: -0.56, thick: 0.4, lean: 3, y: 311 },
] as const;

/** The mark's axis, the outline's brow over it, where the stroke starts, and how wide it is drawn against the tiger's. */
const STROKE = { x: 310, brow: 188, top: 198, wide: 0.62 } as const;

const round = (value: number, places: number) => Number(value.toFixed(places));

function cubMarkShape(face: readonly TigerSegment[]) {
  const run = browMark(face);
  const part = (spans: readonly (readonly [number, number])[]) =>
    spans.flatMap(([from, to]) => run.slice(from, to + 1));
  const reach = (values: number[]) => Math.max(...values) - Math.min(...values);
  const bars = BARS.map((bar) => {
    const source = part(PARTS[bar.of]);
    const rows = source.map(([, y]) => y);
    const middle = (Math.min(...rows) + Math.max(...rows)) / 2;
    const turn = (bar.lean * Math.PI) / 180;
    const points = source.map(([x, y]): CubPoint => {
      const dx = (x - STROKE.x) * bar.long;
      const dy = (y - middle) * bar.thick;
      return [
        round(STROKE.x + dx * Math.cos(turn) - dy * Math.sin(turn), 2),
        round(bar.y + dx * Math.sin(turn) + dy * Math.cos(turn), 2),
      ];
    });
    // How thick the bar is where it crosses the stroke, which is what must stay a pixel tall.
    const crossing = points.filter(([x]) => Math.abs(x - STROKE.x) < 26).map(([, y]) => y);
    return { y: bar.y, thick: round(reach(crossing), 2), points };
  });
  const stroke = part(PARTS.stroke);
  const rows = stroke.map(([, y]) => y);
  const top = Math.min(...rows);
  const tall = reach(rows);
  // The stroke is kept as how far each point stands off the axis and how far down its length it is, so one drawing
  // serves every slot: it ends in its own point a little past whichever bar is the slot's last.
  const points = stroke.map(
    ([x, y]): CubPoint => [round((x - STROKE.x) * STROKE.wide, 2), round((y - top) / tall, 4)],
  );
  return {
    x: STROKE.x,
    brow: STROKE.brow,
    top: STROKE.top,
    /** The stroke runs this far past the slot's last bar to its point, in the svg's units. */
    tail: 34,
    /** Two bars keep at least this much of the face between them, in px, however small the cub. */
    room: 1.25,
    stroke: { width: round(reach(points.map(([x]) => x)), 2), points },
    bars,
  };
}

export const CUB = {
  /** The cub's eyes are this many times the tiger's own. */
  eye: 1.55,
  /** The brow mark, in the svg's units: the stroke about `x` from `top`, under the outline's `brow`, and its bars. */
  mark: cubMarkShape(TIGER.face),
} as const;

/**
 * The brow mark of a face `unit` px to the svg's unit whose middle is at (`x`, `y`), on a grid of `pixel` px: the
 * stroke's outline, and one outline for each of `count` bars, top to bottom. Each bar sits on a whole pixel, is never
 * less than a pixel thick where it crosses the stroke, and keeps `room` of the face above it, so a small cub's bars
 * spread down the face rather than run together; the stroke is never less than a pixel wide.
 */
export function cubMark(
  count: number,
  x: number,
  y: number,
  unit: number,
  pixel: number,
): { stem: CubPoint[]; bars: CubPoint[][] } {
  const { mark } = CUB;
  const shown = mark.bars.slice(0, Math.max(0, Math.floor(count)));
  // A face too small to hold a bar and its gap carries none: it is still unfolding from a point.
  if (shown.length === 0 || mark.stroke.width * unit * 5 < 3 * pixel) return { stem: [], bars: [] };
  const snap = (value: number) => Math.round(value / pixel) * pixel;
  const middle = {
    x: TIGER.bounds.x + TIGER.bounds.width / 2,
    y: TIGER.bounds.y + TIGER.bounds.height / 2,
  };
  const across = (at: number) => x + (at - middle.x) * unit;
  const down = (at: number) => y + (at - middle.y) * unit;
  const top = Math.max(snap(down(mark.top)), (Math.ceil(down(mark.brow) / pixel) + 1) * pixel);
  const rows: number[] = [];
  for (const bar of shown) {
    const at = snap(top + (bar.y - mark.top) * unit);
    const above = rows[rows.length - 1];
    const tall = Math.max(pixel, bar.thick * unit);
    rows.push(
      above === undefined
        ? Math.max(at, top + pixel)
        : Math.max(at, above + Math.ceil((tall + mark.room) / pixel) * pixel),
    );
  }
  const foot = (rows[rows.length - 1] ?? top) + Math.max(2 * pixel, mark.tail * unit);
  const wide = Math.max(1, pixel / (mark.stroke.width * unit));
  return {
    stem: mark.stroke.points.map(([off, along]) => [
      across(mark.x) + off * unit * wide,
      top + along * (foot - top),
    ]),
    bars: shown.map((bar, index) => {
      const thick = Math.max(1, pixel / (bar.thick * unit));
      const row = rows[index] ?? top;
      return bar.points.map(([px, py]) => [across(px), row + (py - bar.y) * unit * thick]);
    }),
  };
}
