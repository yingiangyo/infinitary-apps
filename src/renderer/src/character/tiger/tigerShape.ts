// The tiger's one shape, read from tiger.svg (the captain's own mark, its face, eyes and nose as one drawing)
// into absolute segments: a move, a line, a cubic curve or a close. The desktop paints these with Path2D
// (./tigerPath), and the phone's scene data carries the same numbers (scripts/generate-phone-scene.ts), so a
// change to tiger.svg reaches both the way it is drawn, with no second copy of the outline to drift.

export type TigerSegment =
  | readonly ["M", number, number]
  | readonly ["L", number, number]
  | readonly ["C", number, number, number, number, number, number]
  | readonly ["Z"];

export type TigerBounds = { x: number; y: number; width: number; height: number };

export type TigerEye = {
  segments: readonly TigerSegment[];
  /** The middle of the eye's own box, the point it blinks and looks about, in the svg's units. */
  center: { x: number; y: number };
};

export type TigerShape = {
  /** The svg's view box: the square the tiger is drawn in, in its own units. */
  box: { x: number; y: number; size: number };
  /** The head and its holes (the forehead's notches and the nose), drawn with the non-zero rule. */
  face: readonly TigerSegment[];
  /** The face's own box inside `box`, which the tiger is centered and sized by. */
  bounds: TigerBounds;
  /** The middle of the face's filled area, which sits below the middle of its box: what the eye takes as its center. */
  middle: { x: number; y: number };
  right: TigerEye;
  left: TigerEye;
};

const TOKEN = /[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g;
const ARGUMENTS: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, z: 0 };
const round = (value: number): number => Math.round(value * 1000) / 1000;

/** The segments an svg path's `d` draws, every command made absolute and every curve cubic. */
export function parsePathData(data: string): TigerSegment[] {
  const tokens = data.match(TOKEN) ?? [];
  const segments: TigerSegment[] = [];
  let at = 0;
  let command = "";
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  // The last control point, which a smooth curve reflects.
  let ctrlX = 0;
  let ctrlY = 0;
  let previous = "";
  const number = (): number => {
    const token = tokens[at++];
    if (token === undefined || Number.isNaN(Number(token)))
      throw new Error(`bad path data near "${token}"`);
    return Number(token);
  };
  while (at < tokens.length) {
    const next = tokens[at] as string;
    if (/^[a-zA-Z]$/.test(next)) {
      command = next;
      at += 1;
    } else if (command === "") throw new Error("path data starts without a command");
    else if (command === "M") command = "L";
    else if (command === "m") command = "l";
    const relative = command === command.toLowerCase();
    const kind = command.toLowerCase();
    if (!(kind in ARGUMENTS)) throw new Error(`unsupported path command "${command}"`);
    const ox = relative ? x : 0;
    const oy = relative ? y : 0;
    if (kind === "z") {
      segments.push(["Z"]);
      x = startX;
      y = startY;
    } else if (kind === "m") {
      x = ox + number();
      y = oy + number();
      startX = x;
      startY = y;
      segments.push(["M", round(x), round(y)]);
    } else if (kind === "l" || kind === "h" || kind === "v") {
      if (kind === "l") {
        x = ox + number();
        y = oy + number();
      } else if (kind === "h") x = ox + number();
      else y = oy + number();
      segments.push(["L", round(x), round(y)]);
    } else {
      let x1: number;
      let y1: number;
      let x2: number;
      let y2: number;
      if (kind === "c") {
        x1 = ox + number();
        y1 = oy + number();
        x2 = ox + number();
        y2 = oy + number();
      } else if (kind === "s") {
        const smooth = previous === "c" || previous === "s";
        x1 = smooth ? 2 * x - ctrlX : x;
        y1 = smooth ? 2 * y - ctrlY : y;
        x2 = ox + number();
        y2 = oy + number();
      } else {
        // A quadratic, raised to the cubic with the same curve.
        let qx: number;
        let qy: number;
        if (kind === "q") {
          qx = ox + number();
          qy = oy + number();
        } else {
          const smooth = previous === "q" || previous === "t";
          qx = smooth ? 2 * x - ctrlX : x;
          qy = smooth ? 2 * y - ctrlY : y;
        }
        const ex = ox + number();
        const ey = oy + number();
        x1 = x + (2 / 3) * (qx - x);
        y1 = y + (2 / 3) * (qy - y);
        x2 = ex + (2 / 3) * (qx - ex);
        y2 = ey + (2 / 3) * (qy - ey);
        ctrlX = qx;
        ctrlY = qy;
        x = ex;
        y = ey;
        segments.push(["C", round(x1), round(y1), round(x2), round(y2), round(x), round(y)]);
        previous = kind;
        continue;
      }
      const ex = ox + number();
      const ey = oy + number();
      segments.push(["C", round(x1), round(y1), round(x2), round(y2), round(ex), round(ey)]);
      ctrlX = x2;
      ctrlY = y2;
      x = ex;
      y = ey;
    }
    previous = kind;
  }
  return segments;
}

/** Every point a segment list passes through, each curve as sixteen chords, one list per closed outline. */
function outlinesOf(segments: readonly TigerSegment[]): Array<Array<[number, number]>> {
  const outlines: Array<Array<[number, number]>> = [];
  let x = 0;
  let y = 0;
  for (const segment of segments) {
    if (segment[0] === "M") outlines.push([]);
    const outline = outlines[outlines.length - 1];
    if (!outline || segment[0] === "Z") continue;
    if (segment[0] === "C") {
      const [, x1, y1, x2, y2, ex, ey] = segment;
      for (let step = 1; step <= 16; step++) {
        const t = step / 16;
        const u = 1 - t;
        outline.push([
          u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * ex,
          u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * ey,
        ]);
      }
      x = ex;
      y = ey;
    } else {
      x = segment[1];
      y = segment[2];
      outline.push([x, y]);
    }
  }
  return outlines;
}

/** The box a drawn segment list covers, its curves sampled. */
function boundsOf(segments: readonly TigerSegment[]): TigerBounds {
  const points = outlinesOf(segments).flat();
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const low = { x: Math.min(...xs), y: Math.min(...ys) };
  return {
    x: round(low.x),
    y: round(low.y),
    width: round(Math.max(...xs) - low.x),
    height: round(Math.max(...ys) - low.y),
  };
}

/** The middle of the area a segment list fills. A hole winds the other way, so its area comes off. */
function middleOf(segments: readonly TigerSegment[]): { x: number; y: number } {
  let area = 0;
  let sumX = 0;
  let sumY = 0;
  for (const outline of outlinesOf(segments)) {
    outline.forEach(([x, y], index) => {
      const [nextX, nextY] = outline[(index + 1) % outline.length] as [number, number];
      const cross = x * nextY - nextX * y;
      area += cross;
      sumX += (x + nextX) * cross;
      sumY += (y + nextY) * cross;
    });
  }
  return { x: round(sumX / (3 * area)), y: round(sumY / (3 * area)) };
}

function dataOf(svg: string, id: string): string {
  const element = new RegExp(`<path\\b[^>]*\\bid="${id}"[^>]*>`).exec(svg)?.[0];
  const data = element ? /\bd="([^"]+)"/.exec(element)?.[1] : undefined;
  if (!data) throw new Error(`tiger.svg has no path "${id}"`);
  return data;
}

/** The tiger as tiger.svg draws it: a path "face" and the eyes "eye-right" and "eye-left" on top of it. */
export function parseTigerSvg(svg: string): TigerShape {
  const box = /viewBox="\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)\s*"/.exec(svg);
  if (!box || box[3] !== box[4]) throw new Error("tiger.svg needs a square viewBox");
  const eye = (id: string): TigerEye => {
    const segments = parsePathData(dataOf(svg, id));
    const around = boundsOf(segments);
    return {
      segments,
      center: { x: round(around.x + around.width / 2), y: round(around.y + around.height / 2) },
    };
  };
  const face = parsePathData(dataOf(svg, "face"));
  return {
    box: { x: Number(box[1]), y: Number(box[2]), size: Number(box[3]) },
    face,
    bounds: boundsOf(face),
    middle: middleOf(face),
    right: eye("eye-right"),
    left: eye("eye-left"),
  };
}
