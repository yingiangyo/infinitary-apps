import type { FidgetVariant, FirstmateState } from "../machine";

// The tiger's moves: one for each of the first mate's states, from the portfolio's tiger (use-tiger.ts and its
// `.tiger` rules in globals.css) and the design prototype's table. Every number here is a fraction of the tiger's
// own square (the svg's view box), so the desktop painter and the phone's draw them at any size; the phone replays
// these through generated traces (scripts/generate-phone-scene.ts), so a move changes in one place.
//
// How each move is timed, from the emil animation rules: a move that enters the pose runs ease-out, a move between
// two poses on screen runs ease-in-out, a loop is a sine (an ease-in-out with no seam), and a pose that leaves runs
// shorter than the one that entered. A move that changes mid-flight is retargeted from where the tiger is
// (`blendBody`), never restarted.

/** Where the tiger stands and how it is squashed, about the middle of its base. */
export type TigerBody = {
  /** Fractions of the tiger's square: right and down. */
  x: number;
  y: number;
  /** Radians, positive leans clockwise. */
  rot: number;
  sx: number;
  sy: number;
};

export const REST_BODY: TigerBody = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };

const DEG = Math.PI / 180;

/** A css `cubic-bezier(x1, y1, x2, y2)`, solved the way a browser does, so a curve here is the curve a stylesheet names. */
export function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (progress: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number): number => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number): number => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number): number => (3 * ax * t + 2 * bx) * t + cx;
  return (progress) => {
    if (progress <= 0) return 0;
    if (progress >= 1) return 1;
    let t = progress;
    for (let step = 0; step < 8; step++) {
      const error = sampleX(t) - progress;
      if (Math.abs(error) < 1e-6) return sampleY(t);
      const slope = slopeX(t);
      if (Math.abs(slope) < 1e-6) break;
      t -= error / slope;
    }
    let low = 0;
    let high = 1;
    t = progress;
    for (let step = 0; step < 40 && low < high; step++) {
      const x = sampleX(t);
      if (Math.abs(x - progress) < 1e-6) break;
      if (progress > x) low = t;
      else high = t;
      t = (low + high) / 2;
    }
    return sampleY(t);
  };
}

/** The strong ease-out for a pose that is entered, and the strong ease-in-out for one that moves on screen. */
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const strongEaseOut = cubicBezier(...EASE_OUT);
export const strongEaseInOut = cubicBezier(...EASE_IN_OUT);

/**
 * The look rig (globals.css `.tiger`): the gaze, -1 to 1 on each axis, leans the whole tiger, slides it, and slides
 * its eyes a touch further. The lean and slide are the portfolio's, which the first mate takes at `GAIN`, since its
 * gaze also wanders on its own.
 */
export const TIGER_LOOK = {
  gain: 0.6,
  leanRad: 7 * DEG,
  /** The svg's own 2% and the face's 26 units of 446. */
  slideX: 0.02 + 26 / 446,
  slideY: 0.015 + 18 / 446,
  eyeX: 10 / 446,
  eyeY: 8 / 446,
} as const;

/** How far an eye closes: a lid of 1 leaves a slit, and a lid of 0.32 (working) halves the eye. */
export const TIGER_EYE = {
  lidGain: 1.5,
  slit: 0.12,
  happyClose: 0.6,
  confusedScale: 0.7,
  wideMin: 0.9,
  wideMax: 1.15,
} as const;

export type TigerEyeShape = { sx: number; sy: number; dx: number; dy: number };

/** The two eyes for a lid (0 open to 1 shut), happy arcs, a wink, a wide look and the gaze. */
export function tigerEyes(input: {
  lid: number;
  happy: number;
  wink: number;
  wide: number;
  /** One eye smaller, as in confusion: 0 to 1. */
  askew: number;
  lookX: number;
  lookY: number;
}): { right: TigerEyeShape; left: TigerEyeShape } {
  const closed = Math.max(TIGER_EYE.lidGain * input.lid, TIGER_EYE.happyClose * input.happy);
  const open = Math.max(TIGER_EYE.slit, 1 - closed);
  const wide = Math.min(TIGER_EYE.wideMax, Math.max(TIGER_EYE.wideMin, input.wide));
  const dx = input.lookX * TIGER_LOOK.eyeX;
  const dy = input.lookY * TIGER_LOOK.eyeY;
  const askew = 1 - (1 - TIGER_EYE.confusedScale) * input.askew;
  return {
    right: { sx: wide * askew, sy: Math.max(TIGER_EYE.slit, open * askew * wide), dx, dy },
    left: {
      sx: wide,
      sy: Math.max(TIGER_EYE.slit, Math.min(open, 1 - (1 - TIGER_EYE.slit) * input.wink) * wide),
      dx,
      dy,
    },
  };
}

/** The whole tiger's lean and slide for a gaze: added to the move it is making. */
export function tigerLean(lookX: number, lookY: number): Pick<TigerBody, "x" | "y" | "rot"> {
  return {
    x: lookX * TIGER_LOOK.slideX * TIGER_LOOK.gain,
    y: lookY * TIGER_LOOK.slideY * TIGER_LOOK.gain,
    rot: lookX * TIGER_LOOK.leanRad * TIGER_LOOK.gain,
  };
}

/**
 * Where the meteor storm's sixteen points land on the face, as fractions of the face's width from its middle: a
 * spiral from the middle out, so the first to land is the nose and the last are the cheeks. Rounded, so every
 * computer (and the phone, which reads them from the generated data) has the same places.
 */
export const TIGER_LANDINGS: ReadonlyArray<readonly [number, number]> = Array.from(
  { length: 16 },
  (_, i) => {
    const reach = Math.sqrt((i + 0.5) / 16);
    const angle = i * 2.399963;
    const round = (n: number) => Math.round(n * 1e6) / 1e6;
    return [round(Math.cos(angle) * reach * 0.4), round(Math.sin(angle) * reach * 0.27)] as const;
  },
);

const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));

type Frame = { at: number } & TigerBody;
const frame = (at: number, move: Partial<TigerBody>): Frame => ({ at, ...REST_BODY, ...move });

/** The prototype's `t-hop`: lands with a squash, springs up, comes down, settles. Each leg enters its pose ease-out. */
const HOP: readonly Frame[] = [
  frame(0, { sx: 1.08, sy: 0.9 }),
  frame(0.35, { y: -0.14, sx: 0.95, sy: 1.06 }),
  frame(0.7, { sx: 1.05, sy: 0.94 }),
  frame(1, {}),
];
const HOP_MS = { greet: 900, celebrate: 700 } as const;
/** `t-wiggle`, over celebrate's first 1.4 s: it turns at each end, so each leg is ease-in-out. */
const WIGGLE: readonly Frame[] = [
  frame(0, {}),
  frame(0.2, { rot: -8 * DEG }),
  frame(0.4, { rot: 7 * DEG }),
  frame(0.6, { rot: -5 * DEG }),
  frame(0.8, { rot: 3 * DEG }),
  frame(1, {}),
];
const WIGGLE_MS = 1400;
/** `t-fidget`: a shuffle left and right, run again for as long as the fidget lasts. */
const SHUFFLE: readonly Frame[] = [
  frame(0, {}),
  frame(0.2, { x: -0.04, rot: -3 * DEG }),
  frame(0.5, { x: 0.04, rot: 3 * DEG }),
  frame(0.8, { x: -0.02, rot: 1.2 * DEG }),
  frame(1, {}),
];
export const SHUFFLE_MS = 1200;
/** The fidgets that were a picture of the sky, which a tiger cannot paint: it shuffles for them. The rest carry a pose of their own. */
const SHUFFLES: ReadonlySet<FidgetVariant> = new Set([
  "orion",
  "dipper",
  "saturn",
  "galaxy",
  "algol",
]);
/** `t-breathe` and `t-scan`, in seconds, and how far each moves the body. */
const BREATHE_S = 4.2;
const BREATHE = { sx: 0.018, sy: 0.015 } as const;
const SCAN_S = 2.4;
const SCAN_SWAY = 0.015;
/** The roll's turn, from and over this share of the fidget. */
const ROLL = { from: 0.08, over: 0.75 } as const;
/** The tilts of ponder and confusion. */
const PONDER_ROT = -4 * DEG;
const CONFUSED_ROT = 9 * DEG;
/** A tilt or shuffle comes in over 18% of its emote and goes out over 14%: the way out is the shorter. */
const ENTER_SHARE = 0.18;
const EXIT_SHARE = 0.14;
/** The listening lean-in. */
export const LISTENING_SCALE = 1.04;
/** A change of move takes the tiger from the pose it is in, over this long (ms), ease-out. */
export const RETARGET_MS = 140;
/** With reduced motion the eyes still say the state, over this long (ms), and nothing else moves. */
export const STILL_FADE_MS = 160;

function through(
  frames: readonly Frame[],
  progress: number,
  ease: (t: number) => number,
): TigerBody {
  const p = clamp01(progress);
  for (let i = 1; i < frames.length; i++) {
    const to = frames[i] as Frame;
    if (p > to.at) continue;
    const from = frames[i - 1] as Frame;
    const k = ease((p - from.at) / (to.at - from.at));
    const mix = (a: number, b: number) => a + (b - a) * k;
    return {
      x: mix(from.x, to.x),
      y: mix(from.y, to.y),
      rot: mix(from.rot, to.rot),
      sx: mix(from.sx, to.sx),
      sy: mix(from.sy, to.sy),
    };
  }
  return REST_BODY;
}

/** 0 to 1 and back: in over the first of the emote and out over the last, each ease-out. */
const envelope = (et: number): number =>
  strongEaseOut(clamp01(et / ENTER_SHARE)) * strongEaseOut(clamp01((1 - et) / EXIT_SHARE));

export type TigerMove = {
  state: FirstmateState;
  variant: FidgetVariant | null;
  /** How far through the emote it is, 0 to 1. */
  et: number;
  /** How long the emote has played, ms. */
  ms: number;
  /** Stage time, seconds. */
  seconds: number;
};

/**
 * The body's move for a state: the prototype's one move for each. The reply emotes, the warps and the other fidgets
 * that already carry a pose of their own are laid over this by the painter, so for them this is the rest.
 */
export function tigerMove({ state, variant, et, ms, seconds }: TigerMove): TigerBody {
  if (state === "idle") {
    const breath = 0.5 - 0.5 * Math.cos((2 * Math.PI * seconds) / BREATHE_S);
    return { ...REST_BODY, sx: 1 + BREATHE.sx * breath, sy: 1 - BREATHE.sy * breath };
  }
  if (state === "working") {
    return { ...REST_BODY, x: -SCAN_SWAY * Math.cos((2 * Math.PI * seconds) / SCAN_S) };
  }
  if (state === "greet") return through(HOP, ms / HOP_MS.greet, strongEaseOut);
  if (state === "celebrate") {
    const hop = through(HOP, (ms % HOP_MS.celebrate) / HOP_MS.celebrate, strongEaseOut);
    const hopped = ms < 2 * HOP_MS.celebrate ? hop : REST_BODY;
    return { ...hopped, rot: through(WIGGLE, ms / WIGGLE_MS, strongEaseInOut).rot };
  }
  if (state === "ponder") return { ...REST_BODY, rot: PONDER_ROT * envelope(et) };
  if (state === "confused") return { ...REST_BODY, rot: CONFUSED_ROT * envelope(et) };
  if (state === "fidget") {
    if (variant === "roll") {
      // A turn all the way round, edge on at the half way.
      return {
        ...REST_BODY,
        sx: Math.cos(2 * Math.PI * strongEaseInOut(clamp01((et - ROLL.from) / ROLL.over))),
      };
    }
    if (variant === null || !SHUFFLES.has(variant)) return REST_BODY;
    const swing = through(SHUFFLE, (ms % SHUFFLE_MS) / SHUFFLE_MS, strongEaseInOut);
    const fade = envelope(et);
    return { ...REST_BODY, x: swing.x * fade, rot: swing.rot * fade };
  }
  return REST_BODY;
}

/** The tiger part of the way from one pose to another. */
export function blendBody(from: TigerBody, to: TigerBody, progress: number): TigerBody {
  const k = strongEaseOut(clamp01(progress));
  const mix = (a: number, b: number) => a + (b - a) * k;
  return {
    x: mix(from.x, to.x),
    y: mix(from.y, to.y),
    rot: mix(from.rot, to.rot),
    sx: mix(from.sx, to.sx),
    sy: mix(from.sy, to.sy),
  };
}

/** Every number the moves above are made of, which the phone reads (scripts/generate-phone-scene.ts) to move the same way. */
export const TIGER_MOVES = {
  hop: HOP,
  hopMs: HOP_MS,
  wiggle: WIGGLE,
  wiggleMs: WIGGLE_MS,
  shuffle: SHUFFLE,
  shuffleMs: SHUFFLE_MS,
  shuffles: [...SHUFFLES],
  breatheS: BREATHE_S,
  breathe: BREATHE,
  scanS: SCAN_S,
  scan: SCAN_SWAY,
  ponderRad: PONDER_ROT,
  confusedRad: CONFUSED_ROT,
  enterShare: ENTER_SHARE,
  exitShare: EXIT_SHARE,
  listeningScale: LISTENING_SCALE,
  retargetMs: RETARGET_MS,
  roll: ROLL,
  easeOut: EASE_OUT,
  easeInOut: EASE_IN_OUT,
  look: TIGER_LOOK,
  eye: TIGER_EYE,
  landings: TIGER_LANDINGS,
} as const;
