import { CUB, CUB_FACE, type CubPoint, cubMark } from "./cub";
import { TIGER } from "./tiger";
import { REST_BODY, type TigerBody, type TigerEyeShape, tigerEyes } from "./tigerPose";
import type { TigerSegment } from "./tigerShape";

// Paints the tiger and a cub. The outlines are made once, as Path2D where the canvas has it, and every frame only
// sets a transform and fills them, so a frame does no path building and the motion costs only matrix work.

type Shape = { path: Path2D | null; segments: readonly TigerSegment[] };

const shapeOf = (segments: readonly TigerSegment[]): Shape => {
  if (typeof Path2D === "undefined") return { path: null, segments };
  const path = new Path2D();
  for (const segment of segments) {
    if (segment[0] === "M") path.moveTo(segment[1], segment[2]);
    else if (segment[0] === "L") path.lineTo(segment[1], segment[2]);
    else if (segment[0] === "C")
      path.bezierCurveTo(segment[1], segment[2], segment[3], segment[4], segment[5], segment[6]);
    else path.closePath();
  }
  return { path, segments };
};

let shapes: { face: Shape; cub: Shape; right: Shape; left: Shape } | null = null;
const tigerShapes = () => {
  shapes ??= {
    face: shapeOf(TIGER.face),
    cub: shapeOf(CUB_FACE),
    right: shapeOf(TIGER.right.segments),
    left: shapeOf(TIGER.left.segments),
  };
  return shapes;
};

function traceShape(ctx: CanvasRenderingContext2D, shape: Shape): void {
  ctx.beginPath();
  for (const segment of shape.segments) {
    if (segment[0] === "M") ctx.moveTo(segment[1], segment[2]);
    else if (segment[0] === "L") ctx.lineTo(segment[1], segment[2]);
    else if (segment[0] === "C")
      ctx.bezierCurveTo(segment[1], segment[2], segment[3], segment[4], segment[5], segment[6]);
    else ctx.closePath();
  }
}

/** Fills a shape with the non-zero rule: the nose and the forehead's notches are holes in the face. */
function fillShape(ctx: CanvasRenderingContext2D, shape: Shape): void {
  if (shape.path) {
    ctx.fill(shape.path, "nonzero");
    return;
  }
  traceShape(ctx, shape);
  ctx.fill("nonzero");
}

function strokeShape(ctx: CanvasRenderingContext2D, shape: Shape): void {
  if (shape.path) {
    ctx.stroke(shape.path);
    return;
  }
  traceShape(ctx, shape);
  ctx.stroke();
}

/** How many canvas pixels one unit of the svg is, for a face `width` pixels across. */
export const unitFor = (width: number): number => width / TIGER.bounds.width;

/** The tiger's whole square, in pixels, for a face `width` pixels across: a body move's fractions are of this. */
export const squareFor = (width: number): number => TIGER.box.size * unitFor(width);

export type TigerLook = {
  /** Where the face's middle stands on the canvas. */
  cx: number;
  cy: number;
  /** The face's width in pixels. */
  width: number;
  body?: TigerBody;
  eyes: { right: TigerEyeShape; left: TigerEyeShape };
  /** The face's fill, and the eyes' (the app background, so they read as cut out). */
  face: string;
  cut: string;
  /**
   * A ring of `color`, `width` px wide, drawn round the face before it, so a tiger standing in front of another
   * reads as its own shape: the ring is the app background, and it is drawn at `alpha`, not the face's.
   */
  ring?: { color: string; width: number; alpha: number };
};

const faceMiddle = () => ({
  x: TIGER.bounds.x + TIGER.bounds.width / 2,
  y: TIGER.bounds.y + TIGER.bounds.height,
});

/** Where a point of the canvas goes when the body moves, about the middle of the face's base. */
export function movePoint(
  cx: number,
  cy: number,
  width: number,
  body: TigerBody,
  x: number,
  y: number,
): [number, number] {
  const square = squareFor(width);
  const baseY = cy + (TIGER.bounds.height * unitFor(width)) / 2;
  const dx = (x - cx) * body.sx;
  const dy = (y - baseY) * body.sy;
  const cos = Math.cos(body.rot);
  const sin = Math.sin(body.rot);
  return [
    cx + body.x * square + dx * cos - dy * sin,
    baseY + body.y * square + dx * sin + dy * cos,
  ];
}

/** Moves the canvas into the svg's own units for a look: its place, its body's turn and its size. */
function enterTiger(ctx: CanvasRenderingContext2D, look: TigerLook): number {
  const body = look.body ?? REST_BODY;
  const unit = unitFor(look.width);
  const square = squareFor(look.width);
  const base = faceMiddle();
  ctx.translate(
    look.cx + body.x * square,
    look.cy + (TIGER.bounds.height * unit) / 2 + body.y * square,
  );
  ctx.rotate(body.rot);
  ctx.scale(body.sx * unit, body.sy * unit);
  ctx.translate(-base.x, -base.y);
  return unit;
}

/** Fills both eyes with `color`, each scaled and moved about its own middle as the look has it. */
function fillEyes(ctx: CanvasRenderingContext2D, look: TigerLook, color: string): void {
  const { right, left } = tigerShapes();
  ctx.fillStyle = color;
  for (const [shape, eye, at] of [
    [right, look.eyes.right, TIGER.right.center],
    [left, look.eyes.left, TIGER.left.center],
  ] as const) {
    ctx.save();
    ctx.translate(at.x + eye.dx * TIGER.box.size, at.y + eye.dy * TIGER.box.size);
    ctx.scale(eye.sx, eye.sy);
    ctx.translate(-at.x, -at.y);
    fillShape(ctx, shape);
    ctx.restore();
  }
}

/** Paints the tiger: the face in one color, the eyes cut out of it in another. */
export function drawTiger(
  ctx: CanvasRenderingContext2D,
  look: TigerLook,
  outline: "face" | "cub" = "face",
): void {
  const body = look.body ?? REST_BODY;
  const { [outline]: face } = tigerShapes();
  ctx.save();
  const unit = enterTiger(ctx, look);
  if (look.ring) {
    const keep = ctx.globalAlpha;
    ctx.globalAlpha = look.ring.alpha;
    ctx.strokeStyle = look.ring.color;
    ctx.lineJoin = "round";
    // The line straddles the outline, and the face covers its inner half.
    ctx.lineWidth = (2 * look.ring.width) / (unit * Math.max(body.sx, body.sy));
    strokeShape(ctx, face);
    ctx.globalAlpha = keep;
  }
  ctx.fillStyle = look.face;
  fillShape(ctx, face);
  // The eyes are holes in the face, so they are the background at full strength however faded the face is.
  ctx.globalAlpha = 1;
  fillEyes(ctx, look, look.cut);
  ctx.restore();
}

/** Paints the two eyes alone in `color`, where the look has them: the eyes lit with no face round them. */
export function drawTigerEyes(ctx: CanvasRenderingContext2D, look: TigerLook, color: string): void {
  ctx.save();
  enterTiger(ctx, look);
  fillEyes(ctx, look, color);
  ctx.restore();
}

/** The middle of the face in the svg's units: the point a piece's two cuts meet at. */
const faceCenter = () => ({
  x: TIGER.bounds.x + TIGER.bounds.width / 2,
  y: TIGER.bounds.y + TIGER.bounds.height / 2,
});

/**
 * Paints one piece of the face, the wedge between the cuts at `from` and `to` (rad, about the middle of the face),
 * with no eyes: moved `out` px along the direction `mid`, and turned by `turn` about a point `pivot` px along it.
 */
export function drawTigerPiece(
  ctx: CanvasRenderingContext2D,
  look: TigerLook,
  piece: { from: number; to: number; mid: number },
  out: number,
  turn: number,
  pivot: number,
): void {
  const { face } = tigerShapes();
  const cos = Math.cos(piece.mid);
  const sin = Math.sin(piece.mid);
  const [mx, my] = movePoint(
    look.cx,
    look.cy,
    look.width,
    look.body ?? REST_BODY,
    look.cx,
    look.cy,
  );
  const px = mx + cos * (out + pivot);
  const py = my + sin * (out + pivot);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(turn);
  ctx.translate(cos * out - px, sin * out - py);
  enterTiger(ctx, look);
  const center = faceCenter();
  const far = 2 * TIGER.box.size;
  ctx.beginPath();
  ctx.moveTo(center.x, center.y);
  ctx.lineTo(center.x + Math.cos(piece.from) * far, center.y + Math.sin(piece.from) * far);
  ctx.lineTo(center.x + cos * far, center.y + sin * far);
  ctx.lineTo(center.x + Math.cos(piece.to) * far, center.y + Math.sin(piece.to) * far);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = look.face;
  fillShape(ctx, face);
  ctx.restore();
}

/** Where each eye's middle falls on the canvas for a look, for what is drawn on the eyes. */
export function eyeSpots(look: TigerLook): Array<{ side: number; x: number; y: number }> {
  const body = look.body ?? REST_BODY;
  const unit = unitFor(look.width);
  const middle = {
    x: TIGER.bounds.x + TIGER.bounds.width / 2,
    y: TIGER.bounds.y + TIGER.bounds.height / 2,
  };
  return (
    [
      [1, TIGER.right.center, look.eyes.right],
      [-1, TIGER.left.center, look.eyes.left],
    ] as const
  ).map(([side, at, eye]) => {
    const x = look.cx + (at.x + eye.dx * TIGER.box.size - middle.x) * unit;
    const y = look.cy + (at.y + eye.dy * TIGER.box.size - middle.y) * unit;
    const [px, py] = movePoint(look.cx, look.cy, look.width, body, x, y);
    return { side, x: px, y: py };
  });
}

/**
 * A cub (./cub): the tiger's outline with its brow closed, small and still, its eyes large and narrowed as far as it
 * is working (0 to 1), and the brow mark with `stripes` bars across it for the slot it runs on. The ring round it, when asked
 * for, keeps it apart from whatever it passes in front of.
 */
export function drawCub(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  working: number,
  face: string,
  cut: string,
  ring?: { alpha: number; width: number },
  stripes = 0,
): void {
  const eyes = tigerEyes({
    lid: 0.32 * working,
    happy: 0,
    wink: 0,
    wide: 1,
    askew: 0,
    lookX: 0,
    lookY: 0,
  });
  for (const eye of [eyes.right, eyes.left]) {
    eye.sx *= CUB.eye;
    eye.sy *= CUB.eye;
  }
  drawTiger(
    ctx,
    {
      cx: x,
      cy: y,
      width,
      eyes,
      face,
      cut,
      ...(ring ? { ring: { color: cut, width: ring.width, alpha: ring.alpha } } : {}),
    },
    "cub",
  );
  const pixel = 1 / ((typeof window === "undefined" ? 1 : window.devicePixelRatio) || 1);
  const mark = cubMark(stripes, x, y, unitFor(width), pixel);
  if (mark.bars.length === 0) return;
  // Like the eyes, the mark is cut out: the background at full strength however faded the face is.
  const keep = ctx.globalAlpha;
  ctx.globalAlpha = 1;
  ctx.fillStyle = cut;
  const cutOut = (outline: readonly CubPoint[]) => {
    ctx.beginPath();
    outline.forEach(([px, py], index) => {
      if (index) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
  };
  cutOut(mark.stem);
  for (const bar of mark.bars) cutOut(bar);
  ctx.globalAlpha = keep;
}
