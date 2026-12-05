import { band, clamp01, easeInOut, noise1, pulse, TAU } from "./face";

// The supernova fidget: the first mate braces, goes dark for a beat, and
// breaks. The captain's ask: "one more fidget animation added to the pool for
// the first mate character that's somewhat like a supernova explosion"; after
// the first preview, "the outer border doesn't look great. it makes it feel
// liquidy, not something celestial and space-y" and "the explosion can be a
// bit more explosive" - so the blast has no outline, ring or filled edge
// anywhere.
//
// It is told in four beats. Build-up: the tiger shrinks and trembles with its
// eyes shut while thin lines fall in toward it. A dark, still beat. Release:
// it breaks along straight cuts into pieces of itself, which fly apart and
// tumble, in a flash of straight rays and a shell of sparks that reaches
// through the crew. Aftermath: the pieces hang and drift, and the tiger's two
// eyes stay where they were, lit, looking left, right and down at what
// happened. Then the pieces fall home, the tiger lands with a small bump, and
// it blinks.
//
// The tiger's own part - the brace, its pieces and its eyes - is drawn by
// firstmatePainter.ts from the helpers here, inside the character's own
// canvas, so it plays wherever the first mate stands. The rest (the lines
// falling in, the flash, the rays and the sparks) is painted on the crew's
// far canvas (./crew/CrewOrbit.tsx), so it reaches through the crew's orbits
// and passes behind every crewmate and the character; the crew's kick is
// ./crew/supernova.ts.
//
// Everything is DOM-free apart from the CanvasRenderingContext2D it paints.

export const SUPERNOVA = {
  /** One supernova, brace to settle, ms. */
  durationMs: 6000,
  /** The flash's strength, 0..1. */
  flash: 1,
  /** Separate sparks in the shell. */
  sparks: 80,
  /** How far the passing front kicks a crewmate outward at its peak, px. */
  crewKickPx: 40,
  /** How far the front runs from the first mate's center, px: inside the crew's 560 px square. */
  reachPx: 264,
  /** Straight rays in the flash, beside its four spikes. */
  rays: 44,
  /** Pieces the tiger breaks into. */
  pieces: 9,
  /** Thin lines that fall in toward the tiger as it braces. */
  infall: 28,
  /** A spark's streak covers its travel over this long, ms. */
  streakMs: 90,
  /** A crewmate's kick swings out and settles over this long, ms. */
  kickMs: 750,
} as const;

/**
 * The schedule, as fractions of the fidget. The tiger braces from
 * `collapseAt` to `holdAt` and holds there, dark and still, until it breaks
 * at `bounceAt`: the flash lasts `flashFor`, the pieces fly out over
 * `outFor`, the front runs out over `frontFor`, the sparks fade from
 * `fadeAt` over `fadeFor`, and the pieces come home from `returnAt` over
 * `returnFor`, after which the tiger is whole and settles.
 */
export const SN_SCHEDULE = {
  collapseAt: 0.05,
  holdAt: 0.195,
  bounceAt: 0.22,
  flashFor: 0.11,
  outFor: 0.16,
  frontFor: 0.3,
  fadeAt: 0.5,
  fadeFor: 0.26,
  returnAt: 0.74,
  returnFor: 0.21,
} as const;

const S = SN_SCHEDULE;

/** How the tiger is sized and lit, and how its pieces fly. */
export const SN_TIGER = {
  /** How much smaller the tiger is when it has braced. */
  brace: 0.3,
  /** Its small swell before it braces. */
  swell: 0.06,
  /** How far it trembles as it braces, in units of R. */
  tremble: 0.02,
  /** How much of its light the dark beat takes. */
  hush: 0.65,
  /** How far its pieces drift on after their flight, as a share of the flight. */
  drift: 0.1,
  /** Each piece starts home this much later than the one before it in rank, as a share of the fidget. */
  stagger: 0.05,
  /** The bump as the tiger lands whole. */
  land: 0.035,
  /** Each piece turns about a point this far from the middle of the face, in units of R. */
  pivot: 0.5,
} as const;

const easeOut4 = (t: number): number => 1 - (1 - t) ** 4;
const frac = (v: number): number => v - Math.floor(v);
/** A fixed pseudo-random number in 0..1 for item `i`, stream `k`; the phone reads the tables built from it. */
const hash = (i: number, k: number): number => frac(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
/** The golden angle, so neighbours in a table spread round the circle. */
const GOLDEN = 2.399963;

/** How far the tiger has braced, 0..1, on a cubic curve. */
export const snCollapse = (et: number): number =>
  clamp01((et - S.collapseAt) / (S.holdAt - S.collapseAt)) ** 3;

/**
 * How far the blast's front has run, as a share of its reach: at full speed
 * at once and slowing to a stop on a quartic curve, then a slow 2% drift.
 */
export function snFront(et: number): number {
  const u = clamp01((et - S.bounceAt) / S.frontFor);
  return 1 - (1 - u) ** 4 + 0.02 * clamp01((et - S.bounceAt - S.frontFor) / 0.3);
}

/** When the front reaches `share` of its reach, as a fraction of the fidget. */
export const snFrontAt = (share: number): number =>
  S.bounceAt + S.frontFor * (1 - (1 - clamp01(share)) ** (1 / 4));

/** The blast's light, 1 until the sparks start to fade, 0 once they are gone. */
export const snFade = (et: number): number =>
  et < S.bounceAt ? 0 : 1 - easeInOut(clamp01((et - S.fadeAt) / S.fadeFor));

/** The flash, brightest in its first frame and gone by `flashFor`. */
export function snFlash(et: number): number {
  const u = (et - S.bounceAt) / S.flashFor;
  return u < 0 || u >= 1 ? 0 : (1 - u) ** 2 * SUPERNOVA.flash;
}

/** One spark of the shell: its direction, share of the front, depth and look. */
export type SnSpark = {
  /** Direction on the screen, rad. */
  a: number;
  /** Where it shows, as a share of the front: its speed times its depth's foreshortening. */
  f: number;
  /** 0 = flung away from the viewer, 1 = toward. */
  near: number;
  /** Radius, px. */
  size: number;
  /** Alpha before the fade and the twinkle. */
  alpha: number;
  /** One of the brighter sparks. */
  big: boolean;
  /** A bright spark that glints as a small cross once it slows. */
  glint: boolean;
};

/**
 * The shell: separate sparks flung in every direction in depth. Each has a
 * depth z, even from -1 to 1, and its own speed, 68% to 100% of the front's;
 * seen flat it shows at front x speed x sqrt(1 - z^2), so the sparks crowd
 * toward the edge without ever lining up along it.
 */
export const SN_SPARKS: readonly SnSpark[] = Array.from({ length: SUPERNOVA.sparks }, (_, k) => {
  const z = 1 - 2 * hash(k, 8);
  const near = 0.5 + 0.5 * z;
  const big = hash(k, 10) > 0.7;
  return {
    a: k * GOLDEN + hash(k, 7) * 1.3,
    f: (0.68 + 0.32 * Math.sqrt(hash(k, 13))) * Math.sqrt(1 - z * z),
    near,
    size: (0.65 + 1.2 * hash(k, 10)) * (0.8 + 0.4 * near),
    alpha: (0.4 + 0.6 * hash(k, 9)) * (0.6 + 0.4 * near),
    big,
    glint: big && hash(k, 12) < 0.5,
  };
});

/** One ray of the flash: four long spikes first, then the thin rays. */
export type SnRay = { a: number; len: number; alpha: number };

export const SN_RAYS: readonly SnRay[] = Array.from({ length: SUPERNOVA.rays + 4 }, (_, k) => {
  const spike = k < 4;
  return {
    a: spike ? (k / 4) * TAU + 0.12 : k * GOLDEN + hash(k, 30) * 0.6,
    len: spike ? (k % 2 ? 0.84 : 1) : 0.34 + 0.6 * hash(k, 31),
    alpha: spike ? 1 : 0.4 + 0.5 * hash(k, 32),
  };
});

/** One line of the build-up, falling in along its own ray. */
export type SnInfall = { a: number; start: number; speed: number };

export const SN_INFALL: readonly SnInfall[] = Array.from({ length: SUPERNOVA.infall }, (_, k) => ({
  a: k * GOLDEN,
  start: hash(k, 2),
  speed: 5 + 3 * hash(k, 4),
}));

/** The character's canvas is this many character radii from its middle to its edge, and the face this far each way. */
const CANVAS_HALF = 0.5 / 0.27;
const FACE_HALF = { x: 0.31 / 0.27, y: 0.23 / 0.27 } as const;

/** How far a piece may fly along `angle` before the face's edge would reach the canvas's, in units of R. */
function roomAlong(angle: number): number {
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  const edge = CANVAS_HALF / Math.max(cos, sin);
  const face = 1 / Math.hypot(cos / FACE_HALF.x, sin / FACE_HALF.y);
  return edge - face;
}

/** One piece of the tiger: the wedge of its face between two straight cuts from the middle. */
export type SnPiece = {
  /** The two cuts, rad, and the direction between them, which it flies along. */
  from: number;
  to: number;
  mid: number;
  /** How far it flies, in units of R: inside the character's own canvas. */
  far: number;
  /** How far it turns as it tumbles, rad. */
  spin: number;
  /** Its head start after the break, as a share of the fidget. */
  lag: number;
  /** When it starts home among the pieces, 0 first to 1 last. */
  rank: number;
};

export const SN_PIECES: readonly SnPiece[] = (() => {
  const count = SUPERNOVA.pieces;
  const cuts = Array.from(
    { length: count },
    (_, i) => (i / count) * TAU + (hash(i, 3) - 0.5) * 0.36 - 1.2,
  );
  return cuts.map((from, i) => {
    const to = i === count - 1 ? (cuts[0] as number) + TAU : (cuts[i + 1] as number);
    const mid = (from + to) / 2;
    return {
      from,
      to,
      mid,
      far: roomAlong(mid) * (0.5 + 0.4 * hash(i, 5)),
      spin: (hash(i, 6) - 0.5) * 1.1,
      lag: hash(i, 7) * 0.012,
      rank: hash(i, 8),
    };
  });
})();

/** The dark, still beat before the break, 0..1. */
export const snHush = (et: number): number =>
  et >= S.bounceAt ? 0 : clamp01((et - S.holdAt + 0.012) / 0.014);

/** The tiger is whole again from here on. */
export const SN_HOME_AT = S.returnAt + S.returnFor;

/** The tiger is in pieces: from the break until the last piece is home. */
export const snShattered = (et: number): boolean => et >= S.bounceAt && et < SN_HOME_AT;

/**
 * The whole tiger's size: a small swell, the brace, and, once its pieces
 * are home, the bump of its landing. Through the break it is the size its
 * pieces have grown back to.
 */
export function snScale(et: number): number {
  if (et < S.bounceAt)
    return 1 + SN_TIGER.swell * pulse(et, 0.03, 0.12) - SN_TIGER.brace * snCollapse(et);
  if (et < SN_HOME_AT)
    return 1 - SN_TIGER.brace * (1 - easeOut4(clamp01((et - S.bounceAt) / S.outFor)));
  return 1 + SN_TIGER.land * pulse(et, SN_HOME_AT, 1 - SN_HOME_AT);
}

/** How far the braced tiger trembles this frame, in units of R, each way. */
export function snTremble(et: number, tSec: number): [number, number] {
  const k = et < S.bounceAt ? snCollapse(et) * (1 - snHush(et)) * SN_TIGER.tremble : 0;
  return [noise1(tSec * 19) * k, noise1(tSec * 17 + 5.7) * k];
}

/** The tiger's light: full, but for the dark beat before the break. */
export const snLight = (et: number): number => 1 - SN_TIGER.hush * snHush(et);

/** Where a piece is: how far along its own direction, in units of R, and how far it has turned, rad. */
export function snPieceAt(piece: SnPiece, et: number): { out: number; turn: number } {
  if (!snShattered(et)) return { out: 0, turn: 0 };
  const flown = easeOut4(clamp01((et - S.bounceAt - piece.lag) / S.outFor));
  const drift = SN_TIGER.drift * clamp01((et - S.bounceAt) / (S.returnAt - S.bounceAt));
  const homeFrom = S.returnAt + SN_TIGER.stagger * piece.rank;
  const away = 1 - easeInOut(clamp01((et - homeFrom) / (S.returnFor - SN_TIGER.stagger)));
  const secs = ((et - S.bounceAt) * SUPERNOVA.durationMs) / 1000;
  return {
    out: piece.far * (flown + drift) * away,
    turn: piece.spin * (1 - Math.exp(-secs * 1.2)) * away,
  };
}

/**
 * The eyes: shut for the brace, then left behind, lit and wide (`wide`),
 * looking left, right and down. They shut as the last pieces cover them, so
 * the whole tiger lands with its eyes closed and opens them.
 */
export function supernovaEyes(et: number): { look: [number, number]; lid: number; wide: number } {
  let lid: number;
  let wide = 1;
  let look: [number, number] = [0, 0.1];
  if (et < S.bounceAt) {
    lid = easeInOut(clamp01((et - 0.07) / 0.1));
  } else {
    lid = 1 - easeOut4(clamp01((et - S.bounceAt - 0.05) / 0.05));
    wide = 1 + 0.3 * band(et, S.bounceAt + 0.05, 0.04, 0.62, 0.12);
    look =
      et < 0.46 ? [-0.85, -0.35] : et < 0.62 ? [0.85, 0.1] : et < S.returnAt ? [0, 0.55] : [0, 0];
  }
  return { look, lid: Math.max(lid, pulse(et, 0.925, 0.06)), wide };
}

export type Rgb = [number, number, number];

export type SnColors = {
  /** The tiger's own color this frame. */
  wire: Rgb;
  /** The app background: white light keeps its own ink on a light one. */
  bg: Rgb;
  /** Alpha multiplier from the theme. */
  boost: number;
};

const WHITE: Rgb = [255, 246, 230];
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const rgba = (c: Rgb, a: number): string =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${Math.max(0, Math.min(1, a))})`;

/** A light run toward white-hot. On a light background white would vanish, so it keeps its own ink. */
export const snBlaze = (col: SnColors, k: number): Rgb =>
  col.bg[0] + col.bg[1] + col.bg[2] > 380 ? col.wire : mixRgb(col.wire, WHITE, k);

/** One hairline: the weight every line of the blast is drawn with, from the first mate's radius. */
const hairline = (R: number): number => R * 0.0172;

/** One supernova on the crew's canvas this frame (./crew/supernova.ts). */
export type SupernovaFrame = {
  /** Progress through the fidget, 0..1, held where a cut-short one stopped. */
  et: number;
  /** Stage time, s: the sparks' twinkle. */
  t: number;
  /** 1 while it plays; a cut-short one falls to 0 over its release. */
  release: number;
  /** The first mate's radius, px. */
  coreR: number;
  /** 0..1 ember blend (busy). */
  heat: number;
};

/** Where each spark of the shell is this frame, px from the center, and its streak's length. */
export function snSparkAt(spark: SnSpark, et: number, reach: number): { r: number; tail: number } {
  const front = reach * snFront(et);
  const before = reach * snFront(et - SUPERNOVA.streakMs / SUPERNOVA.durationMs);
  return { r: front * spark.f, tail: (front - before) * spark.f };
}

/** How strongly the build-up's lines show, 0..1: they rise with the brace and stop for the dark beat. */
export const snInfall = (et: number): number => band(et, 0.03, 0.05, S.holdAt - 0.005, 0.02);

/** One line of the build-up this frame: how far from the center its inner end is and how long it is, in units of R, and its light. */
export function snInfallAt(line: SnInfall, et: number): { r: number; len: number; alpha: number } {
  const u = frac(line.start + (et - 0.03) * line.speed);
  return { r: 2.6 - 1.7 * u * u, len: 0.3 * (0.3 + u), alpha: Math.sin(Math.PI * u) };
}

/**
 * The blast, painted on the crew's far canvas behind every crewmate and the
 * first mate, in thin lines and no outline or ring anywhere: the lines that
 * fall in as the tiger braces; the flash's disk, its rays and spikes; and the
 * shell of sparks, each on its own straight line with a streak while it is
 * fast and, for the brightest, a glint once it slows.
 */
export function drawSupernovaBlast(
  ctx: CanvasRenderingContext2D,
  f: SupernovaFrame,
  cx: number,
  cy: number,
  col: SnColors,
): void {
  const { et, t, coreR: R } = f;
  const hair = hairline(R);
  ctx.lineCap = "round";
  ctx.lineWidth = hair;
  const falling = snInfall(et) * col.boost * f.release;
  if (falling > 0.01) {
    for (const line of SN_INFALL) {
      const at = snInfallAt(line, et);
      const cos = Math.cos(line.a);
      const sin = Math.sin(line.a);
      ctx.strokeStyle = rgba(col.wire, 0.9 * falling * at.alpha);
      ctx.beginPath();
      ctx.moveTo(cx + cos * at.r * R, cy + sin * at.r * R);
      ctx.lineTo(cx + cos * (at.r + at.len) * R, cy + sin * (at.r + at.len) * R);
      ctx.stroke();
    }
  }
  if (et < S.bounceAt) return;
  const reach = SUPERNOVA.reachPx;
  const fade = snFade(et) * col.boost * f.release;
  if (fade <= 0.004) return;
  const wire = col.wire;
  const bright = snBlaze(col, 0.6);
  const soft = snBlaze(col, 0.25);
  const fa = snFlash(et) * f.release;
  if (fa > 0.01) {
    const fu = (et - S.bounceAt) / S.flashFor;
    const hot = snBlaze(col, 0.9);
    ctx.fillStyle = rgba(hot, fa);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.12 * (1 - 0.6 * clamp01(fu)), 0, TAU);
    ctx.fill();
    const rayMax = reach * 1.05;
    for (const ray of SN_RAYS) {
      const cos = Math.cos(ray.a);
      const sin = Math.sin(ray.a);
      const alpha = Math.min(1, fa * ray.alpha * col.boost);
      ctx.strokeStyle = rgba(hot, alpha);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + cos * rayMax * ray.len * 0.5, cy + sin * rayMax * ray.len * 0.5);
      ctx.stroke();
      ctx.strokeStyle = rgba(wire, alpha * 0.4);
      ctx.beginPath();
      ctx.moveTo(cx + cos * rayMax * ray.len * 0.5, cy + sin * rayMax * ray.len * 0.5);
      ctx.lineTo(cx + cos * rayMax * ray.len, cy + sin * rayMax * ray.len);
      ctx.stroke();
    }
  }
  for (const [k, spark] of SN_SPARKS.entries()) {
    const { r, tail } = snSparkAt(spark, et, reach);
    const al = fade * (0.7 + 0.3 * noise1(t * 6 + k * 1.7)) * spark.alpha;
    const ux = Math.cos(spark.a);
    const uy = Math.sin(spark.a);
    const x = cx + ux * r;
    const y = cy + uy * r;
    const ink = spark.big ? bright : soft;
    if (tail > 1.5) {
      ctx.strokeStyle = rgba(ink, al * 0.45);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - ux * tail, y - uy * tail);
      ctx.stroke();
    }
    ctx.fillStyle = rgba(ink, al);
    ctx.beginPath();
    ctx.arc(x, y, spark.size, 0, TAU);
    ctx.fill();
    if (spark.glint && tail < 2.5) {
      const arm = spark.size * (2.4 + 1.6 * noise1(t * 4 + k));
      ctx.strokeStyle = rgba(bright, al * 0.6);
      ctx.beginPath();
      ctx.moveTo(x - arm, y);
      ctx.lineTo(x + arm, y);
      ctx.moveTo(x, y - arm);
      ctx.lineTo(x, y + arm);
      ctx.stroke();
    }
  }
}
