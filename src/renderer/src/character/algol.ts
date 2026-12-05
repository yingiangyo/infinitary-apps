import { band, clamp01, easeInOut, TAU } from "./face";
import { rgba, type SkyColors } from "./sky";

// Algol, the Demon Star: a bright star and a dark companion that passes in
// front of it every 2.87 days, so the star winks. Here the tiger is the star.
// The companion comes round from behind it as a small dot, swells as it
// nears, and crosses the face as a disk the color of the page with a
// hairline rim. While it crosses, the tiger's light drops to a ghost and its
// two eyes stay lit on the disk; at the middle of the eclipse one of them
// winks. Then the disk shrinks away round the other side.
//
// Honesty notes: Algol's real dip is about 1.3 magnitudes, and the far half
// of the orbit, where the star hides the companion, barely shows; here the
// light drops by four fifths and one turn stands in for the 2.87 day period.

export const ALGOL = {
  /** The turn runs over this share of the fidget. */
  from: 0.06,
  to: 0.94,
  /** How much slower the companion crosses the face than it rounds the back, 0 to 1. */
  linger: 0.75,
  /** How far to each side its orbit reaches, in units of R. */
  reach: 1.48,
  /** Its radius at the far edge of the orbit and at its nearest, in units of R. */
  farRadius: 0.045,
  nearRadius: 1,
  /** How late in its approach it swells: the power its nearness is raised to. */
  swell: 2.2,
  /** How high above the tiger's middle the orbit sits, and how much lower its near side hangs, in units of R. */
  rise: 0.074,
  sag: 0.044,
  /** The companion covers the tiger while it is within this of the middle, in units of R. */
  coverSpan: 1.11,
  /** How much of the tiger's light a whole eclipse takes. */
  dip: 0.82,
  /** The disk is still a solid dot at the first radius and wholly the page's color by the second, in units of R. */
  solidRadius: 0.06,
  hollowRadius: 0.2,
  /** The eyes light on the disk between these shares of cover. */
  eyesFrom: 0.55,
  eyesTo: 0.9,
  /** The wink: when it starts and how long it closes, holds and opens, as shares of the fidget. */
  winkAt: 0.5,
  winkClose: 0.03,
  winkHold: 0.03,
  winkOpen: 0.04,
} as const;

/** How far round its orbit the companion is, 0 to 1: behind the tiger at both ends, in front of it at one half. */
export function algolTurn(et: number): number {
  const u = clamp01((et - ALGOL.from) / (ALGOL.to - ALGOL.from));
  return u + (ALGOL.linger * Math.sin(TAU * u)) / TAU;
}

/** How near the viewer the companion is: 1 at its nearest, 0 from the orbit's edge back. */
const nearness = (turn: number): number => clamp01((0.15 - Math.cos(turn * TAU)) / 1.15);

/** How much of the tiger the companion covers, 0 to 1. */
export function algolCover(et: number): number {
  const turn = algolTurn(et);
  const off = Math.abs(Math.sin(turn * TAU)) * ALGOL.reach;
  return clamp01(1 - off / ALGOL.coverSpan) * nearness(turn) ** 2;
}

/** The tiger's light this frame, 1 = full: it drops as the companion covers it. */
export const algolDim = (et: number): number => 1 - ALGOL.dip * easeInOut(algolCover(et));

export type AlgolCompanion = {
  x: number;
  y: number;
  radius: number;
  /** In front of the tiger, where it is a disk; behind it, it is a dot the tiger hides. */
  front: boolean;
  /** How far it has come in, 0 to 1: it fades in at the start and out at the end. */
  shown: number;
};

/** Where the companion is and how big, on a canvas whose middle is `c` and whose character radius is `R`. */
export function algolCompanion(et: number, c: number, R: number): AlgolCompanion {
  const turn = algolTurn(et);
  const depth = -Math.cos(turn * TAU);
  const shown = band(et, 0.04, 0.1, 0.9, 0.08);
  const radius =
    R *
    shown *
    (ALGOL.farRadius + (ALGOL.nearRadius - ALGOL.farRadius) * nearness(turn) ** ALGOL.swell);
  return {
    x: c + Math.sin(turn * TAU) * ALGOL.reach * R,
    y: c - (ALGOL.rise + ALGOL.sag * depth) * R,
    radius,
    front: depth > 0,
    shown,
  };
}

/**
 * The eyes through the eclipse: how lit they are on the disk, how far the
 * right one is shut by its wink, and where they look, which is after the
 * companion while it is out to one side.
 */
export function algolEyes(et: number): { lit: number; wink: number; look: [number, number] } {
  const cover = algolCover(et);
  const turn = algolTurn(et);
  return {
    lit: easeInOut(clamp01((cover - ALGOL.eyesFrom) / (ALGOL.eyesTo - ALGOL.eyesFrom))),
    wink: band(
      et,
      ALGOL.winkAt,
      ALGOL.winkClose,
      ALGOL.winkAt + ALGOL.winkClose + ALGOL.winkHold,
      ALGOL.winkOpen,
    ),
    look: [Math.sin(turn * TAU) * 0.9 * (1 - cover), 0],
  };
}

export type AlgolEnv = {
  ctx: CanvasRenderingContext2D;
  et: number;
  c: number;
  R: number;
  size: number;
  colors: SkyColors;
};

/** Painted BEFORE the tiger: the companion on the far half of its orbit, a small dot. */
export function drawAlgolUnder(env: AlgolEnv): void {
  const { ctx, et, c, R, colors } = env;
  const companion = algolCompanion(et, c, R);
  if (companion.front || companion.shown <= 0.02) return;
  ctx.fillStyle = rgba(colors.acc, companion.shown * colors.boost);
  ctx.beginPath();
  ctx.arc(companion.x, companion.y, companion.radius, 0, TAU);
  ctx.fill();
}

/** Painted OVER the tiger: the companion on the near half, a disk the color of the page with a hairline rim. */
export function drawAlgolOver(env: AlgolEnv): void {
  const { ctx, et, c, R, colors } = env;
  const companion = algolCompanion(et, c, R);
  if (!companion.front || companion.shown <= 0.02) return;
  ctx.fillStyle = rgba(colors.bg, 1);
  ctx.beginPath();
  ctx.arc(companion.x, companion.y, companion.radius, 0, TAU);
  ctx.fill();
  const solid =
    1 -
    clamp01((companion.radius / R - ALGOL.solidRadius) / (ALGOL.hollowRadius - ALGOL.solidRadius));
  if (solid > 0) {
    ctx.fillStyle = rgba(colors.acc, solid * companion.shown * colors.boost);
    ctx.fill();
  }
  ctx.strokeStyle = rgba(colors.acc, companion.shown * colors.boost);
  ctx.lineWidth = (1.3 * env.size) / 280;
  ctx.stroke();
}
