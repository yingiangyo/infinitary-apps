import { algolDim, algolEye, drawAlgolUnder } from "./algol";
import {
  type BhEnv,
  type BhLayout,
  bhEnvelope,
  blackholeEye,
  drawBlackholeOver,
  drawBlackholeUnder,
  placeBlackholeVertices,
} from "./blackhole";
import {
  CALM_REST,
  type CalmLights,
  createCalmLights,
  drawRingLight,
  stepCalmLights,
} from "./calm";
import {
  CinchClock,
  cinchBody,
  cinchMotes,
  cinchStill,
  drawCinchOver,
  drawCinchUnder,
} from "./cinch";
import {
  BIG_DIPPER,
  type Constellation,
  drawConstellationOver,
  ORION,
  placeConstellationVertices,
} from "./constellations";
import { receiveFrame, sendoffFrame } from "./crew/cues";
import { type CrLayout, crystalEdges, drawCrystalUnder, placeCrystalVertices } from "./crystal";
import {
  Blinker,
  band,
  clamp01,
  DEFAULT_POINTER_GAZE,
  easeInOut,
  GAZE_REST_HZ,
  Gaze,
  noise1,
  PointerGaze,
  type PointerGazeOptions,
  pulse,
  TAU,
} from "./face";
import { flickerEnvelope } from "./flicker";
import { drawGalaxyUnder, GALAXY, placeGalaxyVertices } from "./galaxy";
import type { FidgetVariant, FirstmateState, MachineSnapshot } from "./machine";
import {
  drawMeteorStormGlints,
  isMeteor,
  meteorBody,
  meteorEyes,
  meteorLights,
  meteorLitAt,
  placeStormVertices,
  type StormGlint,
  stormFlights,
  stormLanded,
} from "./meteors";
import { noticeFrame } from "./notice";
import { prefersReducedMotion } from "./reducedMotion";
import { drawReplyGarnish, isReplyEmote, type ReplyFrame, replyFrame } from "./replies";
import { drawSaturnOver, drawSaturnUnder, placeSaturnVertices, type SaturnLayout } from "./saturn";
import { type SkyDots, skyEnvelope } from "./sky";
import { stageNow } from "./stageClock";
import {
  drawSupernovaRemnant,
  drawSupernovaTrails,
  placeSupernovaVertices,
  SN_SCHEDULE,
  type SnTrail,
  snScale,
  supernovaBody,
  supernovaEyes,
} from "./supernova";
import { FM_STATES, type StateTargets } from "./targets";
import { TIGER } from "./tiger/tiger";
import { drawTiger, eyeSpots, movePoint, squareFor } from "./tiger/tigerPath";
import {
  blendBody,
  LISTENING_SCALE,
  REST_BODY,
  RETARGET_MS,
  TIGER_LANDINGS,
  type TigerBody,
  type TigerEyeShape,
  tigerEyes,
  tigerLean,
  tigerMove,
} from "./tiger/tigerPose";
import {
  drawWarpSphere,
  isWarp,
  placeSphereVertices,
  type WarpVariant,
  warpJitter,
  warpPose,
} from "./warp";

// The Firstmate: the captain's tiger (./tiger), painted in the accent color with its eyes cut out of it. An explicit
// state machine (./machine) drives it, and each state is one move of the tiger (./tiger/tigerPose, from the design
// prototype): idle breathes, listening leans in and looks down, working narrows its eyes and scans side to side, and
// the emotes (greet, celebrate, ponder, confused, a fidget pool, and the reply emotes of ./replies) hop, wiggle, tilt
// and shuffle. The eyes follow the pointer (./face PointerGaze) and blink, and the whole tiger leans a little toward
// where they look. Heat rides the machine's busy parameter for the crew's warps and rush (the first mate itself stays
// in its one color), and like it neither the crystal nor the cinch changes the state, so the canvas's aria-label stays
// the state name.
//
// The tiger carries sixteen points, TIGER_LANDINGS on its face, which move with its body. Every picture the first
// mate draws is those points taken somewhere: the pretend black hole winds them into its disk, the sky fidgets
// (./constellations, ./saturn, ./galaxy) settle them on a figure, the sphere warp rims the wormhole with them, the
// supernova flings them out and calls them home, the storm rains them down the stream, and the crystal stands them in
// a bipyramid. While they are away the tiger fades toward a ghost by how many have left it, and each is drawn as a
// dot where it is; the figure's own lines are drawn behind or in front (./blackhole, ./saturn, ...), in the tiger's
// color and no other. Algol (./algol) moves only the eyes. The calm listening (./calm) draws two thin rings that
// breathe round the tiger, and the cinch (./cinch) a ring drawn tight with its motes.
//
// A move changes from the pose the tiger is in (`blendBody`), never from the start of the next one, so a state that
// ends mid-hop or an emote that begins mid-breath does not pop.
//
// The eyes follow the pointer: wherever it moves in the window, the gaze is drawn toward it, bounded to the same small
// offset the wander already uses, on the same spring. A pointer that rests loses the eyes' interest after a moment and
// the state's own look (or the wander) takes over again; one that leaves the window lets go on the same ease.
// Choreographed emote looks (ponder, confused, the orbit / yawn / sky / black hole fidgets) keep their gaze under the
// default priority. Reduced motion is honored by the loop itself: it draws one static frame, so nothing moves, nothing
// tracks and the eyes show the state. A theme switch or a new pixel ratio (a size change, another display) draws that
// frame again from the same inputs, in the new theme's colors or at the new sharpness.
//
// Time is the stage clock's (./stageClock): the moves breathe, scan and emote on stage time, so the character slows
// and pauses with its crew. The eyes alone stay on real time - they keep blinking and following the pointer through a
// complete pause (captain, FI3-398), which is what tells a paused stage from a stopped app.

export type PointerGazeConfig = Partial<PointerGazeOptions> & {
  /**
   * Which looks the pointer may override. "natural" leaves the choreographed
   * emote looks alone; "always" lets the pointer win everywhere.
   */
  priority?: "natural" | "always";
  /**
   * How far the eye's bright core leads its light along the gaze, as a
   * fraction of the gaze offset (0 keeps the core centered - the pre-pointer
   * drawing).
   */
  pupilShift?: number;
};

export type PointerSetup = {
  enabled: boolean;
  priority: "natural" | "always";
  pupilShift: number;
  options: Partial<PointerGazeOptions>;
};

const DEFAULT_PUPIL_SHIFT = 0.5;

export function resolvePointerSetup(followPointer: boolean | PointerGazeConfig): PointerSetup {
  if (followPointer === false) {
    return { enabled: false, priority: "natural", pupilShift: 0, options: {} };
  }
  if (followPointer === true) {
    return { enabled: true, priority: "natural", pupilShift: DEFAULT_PUPIL_SHIFT, options: {} };
  }
  const { priority = "natural", pupilShift = DEFAULT_PUPIL_SHIFT, ...options } = followPointer;
  return { enabled: true, priority, pupilShift, options };
}

/**
 * Whether the pointer may direct the gaze in this state. The base states and
 * the open-eyed emotes are attentive - the eyes glance at whatever moves;
 * the choreographed looks (ponder's upward look, confusion, the orbit / yawn /
 * black hole fidgets) are the character's own business.
 */
function pointerMayDirect(
  state: FirstmateState,
  fv: FidgetVariant | null,
  priority: "natural" | "always",
  reply: ReplyFrame | null,
): boolean {
  if (priority === "always") return true;
  if (state === "ponder" || state === "confused") return false;
  if (reply) return reply.pointer;
  if (state === "fidget") return fv === "roll";
  return true;
}

type Rgb = [number, number, number];

function fmRgb(color: string): Rgb {
  const c = color.trim();
  if (c[0] === "#") {
    const n = Number.parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = c.match(/[\d.]+/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [127, 220, 255];
}

function fmMixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function fmRgbaOf(c: Rgb, alpha: number): string {
  return `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${alpha})`;
}

const WHITE_HOT: Rgb = [255, 244, 224];

/** How wide the tiger's face is drawn, as a share of the canvas. */
export const TIGER_FACE_SHARE = 0.62;
/** The radius the character's own garnish, figures and warps are sized by, as a share of the canvas. */
const BODY_RADIUS_SHARE = 0.27;
/** How much of the tiger is left once every one of its points has gone. */
const GHOST = 0.18;
/** The cinch's ring is sized by this share of the canvas. */
const CINCH_RING_SHARE = 0.3;
/** How fast the state's eyes and size ease in, per second: 95% of the way in 300 ms. */
const STATE_EASE_PER_SECOND = 10;
/** What a crystal asks of the working targets, blended in by the crystal amount: the eyes open a little. */
const CRYSTAL_TARGETS: Partial<StateTargets> = { lidBase: 0.12, eyeScale: 1.05 };
/** The calm rings: how far out each stands, as a share of the canvas, at the app icon's pose (./calm CALM_REST). */
const CALM_RING_RADIUS = [0.4, 0.248] as const;
/** The tiger's face is this share of its square tall: how far its middle stands above its base. */
const FACE_HALF_HEIGHT = (0.5 * TIGER.bounds.height) / TIGER.box.size;
/** The fireball's turn of the tiger's head to follow it, at most, in radians. */
const FIREBALL_TURN = 0.2;

/** The tiger's sixteen points, by how near the middle of its face each lands: the nose first, the cheeks last. */
const POINT_RANK: number[] = Array.from({ length: 16 }, (_, i) => i);
/** The three groups the figures lay their points in: the outer six, the middle six and the inner four. */
export const FM_RINGS: readonly (readonly number[])[] = [
  POINT_RANK.slice(10),
  POINT_RANK.slice(4, 10),
  POINT_RANK.slice(0, 4),
];
const BH_LAYOUT: BhLayout = { rank: POINT_RANK, order: POINT_RANK };
const CR_LAYOUT: CrLayout = {
  equator: FM_RINGS[0] as number[],
  inner: FM_RINGS[1] as number[],
  apexes: [FM_RINGS[2]?.[0] as number, FM_RINGS[2]?.[1] as number],
  sinks: (FM_RINGS[2] as number[]).slice(2),
};
const CR_EDGES = crystalEdges(CR_LAYOUT);
const SAT_LAYOUT: SaturnLayout = {
  outer: FM_RINGS[0] as number[],
  inner: FM_RINGS[1] as number[],
  belt: FM_RINGS[2] as number[],
};

/** A point of the tiger: screen x, screen y, depth scale, and the figure's own depth (1 and 0 at rest). */
type Pt = [number, number, number, number];

// Every figure places the points into these scratch buffers, and the dot pass reads them. drawFrame is synchronous,
// so one set serves every instance.
const windProgress = new Float64Array(16);
const stormProgress = new Float64Array(16);
const crystalProgress = new Float64Array(16);
const skyDots: SkyDots = {
  scale: new Float64Array(16),
  fade: new Float64Array(16),
  white: new Float64Array(16),
};
const crDepth = new Float64Array(16);

export type Sim = {
  size: number;
  accent: string;
  bg: string;
  accRgb: Rgb;
  bgRgb: Rgb;
  lastRead: number;
  last: number;
  /** The last frame's real time: the eyes' own clock. */
  lastReal: number;
  cur: StateTargets;
  /** Busy-driven ember, blended separately from the state targets; the crew's warps read it. */
  heat: number;
  blink: Blinker;
  gaze: Gaze;
  lid: number;
  wink: number;
  happy: number;
  eye: { x: number; y: number };
  pointer: PointerGaze;
  /** When the last "new card" notice pulse started (./notice). */
  noticeAt: number;
  /** When the last crew send-off cue started, and where it looked (./crew/cues). */
  sendoffAt: number;
  sendoffDir: { dx: number; dy: number };
  sendoffStrength: number;
  /** When the last receive cue (a report or a crewmate coming home) started. */
  receiveAt: number;
  /** Eased crystal amount: toward 1 while crystalActive in the working state. */
  crystal: number;
  /** The crystalActive input as last seen, for its edges. */
  crystalRaw: boolean;
  /** When the current crystal began (the climbing band's cadence). */
  crystalAt: number;
  /** When the last crystal ended (the answer's descending band). */
  answerAt: number;
  /** When the last token flicker began, and its strength (usage-mapped). */
  flickerAt: number;
  flickerBoost: number;
  /** The cinch's own clock (./cinch), and how far the working state lets it show. */
  cinch: CinchClock;
  cinchGate: number;
  /** The tiger's sixteen points where they last stood, x, y pairs from the center, for the crew canvas (./meteors). */
  stormHome: Float64Array;
  /** The rings' slow breath while listening (./calm), and how far the listening state lets them show. */
  calm: CalmLights;
  calmGate: number;
  /** The fireball's turn of the head last frame, so the turn is added as it changes (./meteors). */
  meteorFollow: number;
  /** The move the body is making, the pose it was in when that began, and when. */
  moveKey: string;
  moveFrom: TigerBody;
  moveAt: number;
  /** The pose last drawn, which the next move blends from. */
  shown: TigerBody;
};

/** Each point's rank, which the storm's points come home by (./meteors): from the middle of the face out. */
export const FM_WINDING_RANK: readonly number[] = POINT_RANK;

/** Where the tiger's points stand on a tiger whose face is `faceWidth` across, px from the middle of the face. */
function stormLandingsFor(faceWidth: number): Float64Array {
  const home = new Float64Array(32);
  TIGER_LANDINGS.forEach(([fx, fy], i) => {
    home[2 * i] = fx * faceWidth;
    home[2 * i + 1] = fy * faceWidth;
  });
  return home;
}

export function createSim(
  size: number,
  canvas: HTMLCanvasElement,
  _kick: number,
  foldStarts: number,
): Sim {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  return {
    size,
    accent: "",
    bg: "",
    accRgb: [127, 220, 255],
    bgRgb: [5, 7, 13],
    lastRead: 0,
    last: stageNow(),
    lastReal: performance.now(),
    cur: { ...(FM_STATES.idle as StateTargets) },
    heat: 0,
    blink: new Blinker(),
    gaze: new Gaze(),
    lid: 0,
    wink: 0,
    happy: 0,
    eye: { x: 0, y: 0 },
    pointer: new PointerGaze(),
    noticeAt: Number.NEGATIVE_INFINITY,
    sendoffAt: Number.NEGATIVE_INFINITY,
    sendoffDir: { dx: 1, dy: 0 },
    sendoffStrength: 1,
    receiveAt: Number.NEGATIVE_INFINITY,
    flickerAt: Number.NEGATIVE_INFINITY,
    flickerBoost: 0,
    crystal: 0,
    crystalRaw: false,
    crystalAt: Number.NEGATIVE_INFINITY,
    answerAt: Number.NEGATIVE_INFINITY,
    cinch: new CinchClock(foldStarts),
    cinchGate: 0,
    stormHome: stormLandingsFor(size * TIGER_FACE_SHARE),
    calm: createCalmLights(),
    calmGate: 0,
    meteorFollow: 0,
    moveKey: "idle",
    moveFrom: REST_BODY,
    moveAt: Number.NEGATIVE_INFINITY,
    shown: REST_BODY,
  };
}

/** Celebration ticks: short line sparks radiating outward, line-art only. */
function drawSparkles(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number,
  radius: number,
  col: Rgb,
): void {
  if (t <= 0 || t >= 1) return;
  const grow = 1 - (1 - t) * (1 - t);
  const fade = 1 - t * t;
  ctx.save();
  ctx.strokeStyle = fmRgbaOf(col, 0.85 * fade);
  ctx.lineWidth = 1.3;
  ctx.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 1.7 + (i % 2) * 0.2;
    const r0 = radius * (0.55 + 0.45 * grow);
    const len = radius * 0.1 * (1 - t * 0.6) * (0.7 + 0.3 * Math.sin(i * 2.7));
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * (r0 + len), cy + Math.sin(a) * (r0 + len));
    ctx.stroke();
  }
  ctx.restore();
}

const mean = (values: Float64Array): number => {
  let total = 0;
  for (let i = 0; i < 16; i++) total += values[i] as number;
  return total / 16;
};

/** An eye moved off its place by `dx`, `dy` (px) and sized by a depth and a light, as Algol's pair are. */
function moveEye(
  eye: TigerEyeShape,
  dx: number,
  dy: number,
  square: number,
  depth: number,
  light: number,
): TigerEyeShape {
  const size = depth * (0.35 + 0.65 * light);
  return {
    sx: eye.sx * size,
    sy: eye.sy * size,
    dx: eye.dx + dx / square,
    dy: eye.dy + dy / square,
  };
}

export function drawFrame(
  sim: Sim,
  canvas: HTMLCanvasElement,
  now: number,
  real: number,
  snap: MachineSnapshot,
  _level: number,
  _kick: number,
  pointerSetup: PointerSetup,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const size = sim.size;
  if (sim.lastRead === 0 || real - sim.lastRead > 400) {
    // Re-read theme colors so a live theme switch re-paints the character.
    const cs = getComputedStyle(canvas);
    sim.accent = (
      cs.getPropertyValue("--wire-accent") ||
      cs.getPropertyValue("--accent") ||
      sim.accent
    ).trim();
    sim.bg = (cs.getPropertyValue("--bg-0") || sim.bg).trim();
    sim.accRgb = fmRgb(sim.accent);
    sim.bgRgb = fmRgb(sim.bg || "#05070d");
    sim.lastRead = real;
  }
  const dt = Math.min((now - sim.last) / 1000, 0.05);
  sim.last = now;
  const eyeDt = Math.min(Math.max(0, real - sim.lastReal) / 1000, 0.05);
  sim.lastReal = real;
  const tSec = now / 1000;
  const state = snap.state;
  const et = snap.emoteT;
  const fv: FidgetVariant | null = state === "fidget" ? (snap.variant ?? "roll") : null;
  const reply: ReplyFrame | null = isReplyEmote(state) ? replyFrame(state, et) : null;
  // The sky fidgets (./sky): one envelope, the variant picking the figure.
  const skyK =
    fv === "orion" || fv === "dipper" || fv === "saturn" || fv === "galaxy" || fv === "algol"
      ? skyEnvelope(et)
      : 0;
  const con: Constellation | null = fv === "orion" ? ORION : fv === "dipper" ? BIG_DIPPER : null;
  // The warps (./warp): the first mate's own carriage through the wormhole.
  const warpV: WarpVariant | null = isWarp(fv) ? fv : null;
  const wp = warpV ? warpPose(warpV, et) : null;
  const sat = fv === "saturn" ? skyK : 0;
  const gal = fv === "galaxy" ? skyK : 0;
  const alg = fv === "algol" ? skyK : 0;
  // The supernova (./supernova): the collapse, the bounce and the eyes.
  const snB = fv === "supernova" ? supernovaBody(et) : null;
  const snEyes = fv === "supernova" ? supernovaEyes(et) : null;
  // A meteor fidget (./meteors): the hush, the meteors' light on the tiger and the eyes on the sky. The storm's points
  // falling home light it from where they were last drawn.
  const mv = isMeteor(fv) ? fv : null;
  const mtB = mv ? meteorBody(mv, et) : null;
  const mtSky = mv
    ? meteorLights(mv, et, mv === "storm" ? stormFlights(et, FM_WINDING_RANK, sim.stormHome) : [])
    : null;
  const mtLit = mtSky ? meteorLitAt(mtSky.lights, 0, 0) : 0;
  const mtHush = mtB?.hush ?? 0;
  const mtEyes =
    mv && mtSky
      ? meteorEyes(
          mv,
          et,
          mtSky.watch,
          mv === "storm" ? stormLanded(et, FM_WINDING_RANK, sim.stormHome) : null,
          size * BODY_RADIUS_SHARE,
        )
      : null;
  // Algol's eclipse dims the whole character's light (./algol).
  const dim = alg > 0.001 ? algolDim(alg, et) : 1;
  const reduced = prefersReducedMotion();
  // Crystal activation is a parameter over working: it eases in only while the character is working, so attention and
  // emotes unfold the crystal and it refolds when they end with the crystal still running. Its edges stamp the
  // climbing band's cadence and the answer. A reduced-motion still snaps to the pose.
  const crystalTarget = snap.crystalActive && state === "working" ? 1 : 0;
  sim.crystal = reduced
    ? crystalTarget
    : sim.crystal + (crystalTarget - sim.crystal) * Math.min(dt * 3, 1);
  if (snap.crystalActive !== sim.crystalRaw) {
    sim.crystalRaw = snap.crystalActive;
    if (snap.crystalActive) sim.crystalAt = now;
    else sim.answerAt = now;
  }
  const ck = sim.crystal;
  const t = FM_STATES[state] ?? (FM_STATES.idle as StateTargets);
  const cur = sim.cur;
  // The state's eyes and size ease in on a transition (ease-out, retargeting from where they are); a reduced-motion
  // still stands in the state's own.
  const settle = reduced ? 1 : Math.min(dt * STATE_EASE_PER_SECOND, 1);
  for (const k of Object.keys(cur) as (keyof StateTargets)[]) {
    const target = t[k] + ((CRYSTAL_TARGETS[k] ?? t[k]) - t[k]) * ck;
    cur[k] += (target - cur[k]) * settle;
  }
  // The ember rides the machine's busy parameter, easing so a turn ending mid-listening cools in place.
  sim.heat += ((snap.busy ? 1 : 0) - sim.heat) * Math.min(dt * 3, 1);
  // The cinch (./cinch) is a parameter over working: attention and emotes ease it out, and it comes back while the
  // shortening still runs. A reduced-motion still stands in the tight pose.
  const cinchF = reduced ? cinchStill(snap.folding) : sim.cinch.frame(now);
  const cinchTarget = state === "working" ? 1 : 0;
  sim.cinchGate = reduced
    ? cinchTarget
    : sim.cinchGate + (cinchTarget - sim.cinchGate) * Math.min(dt * 3, 1);
  const cinchK = cinchF ? cinchF.k * sim.cinchGate : 0;
  const cinchB = cinchBody(cinchK);
  const cinchFlight = cinchF && !reduced ? cinchMotes(cinchF) : { motes: [], arrival: 0 };
  // The token flicker (./flicker): a completed request's usage lifts the tiger's light for a moment. It never changes
  // the state, and a reduced-motion still never catches one.
  const flick = reduced ? 0 : sim.flickerBoost * flickerEnvelope(now - sim.flickerAt);
  // The calm rings (./calm): the light breathes while listening, and the rings are shown by the listening state.
  stepCalmLights(sim.calm, state === "listening" && !reduced, dt, now);
  sim.calmGate = reduced
    ? state === "listening"
      ? 1
      : 0
    : sim.calmGate + ((state === "listening" ? 1 : 0) - sim.calmGate) * Math.min(dt * 4, 1);

  if (state === "listening") sim.gaze.look(0, 0.9);
  else if (state === "working")
    sim.gaze.look(cinchB.look[0] * (1 - ck), cinchB.look[1] - 0.75 * ck);
  else if (state === "ponder") sim.gaze.look(-0.7, -0.8);
  else if (state === "confused") sim.gaze.look(0, 0);
  else if (state === "fidget") {
    if (fv === "orbit") {
      // The eyes follow the loose dot around.
      const ang = -Math.PI / 2 + easeInOut(clamp01((et - 0.1) / 0.75)) * TAU;
      sim.gaze.look(Math.cos(ang) * 0.9, Math.sin(ang) * 0.7);
    } else if (fv === "yawn") sim.gaze.look(0, -0.35 * pulse(et, 0.12, 0.62));
    else if (fv === "blackhole") sim.gaze.look(0, 0.12);
    else if (con) sim.gaze.look(con.gaze[0], con.gaze[1]);
    else if (fv === "saturn") sim.gaze.look(0, 0.1);
    else if (wp) sim.gaze.look(wp.look[0], wp.look[1]);
    else if (snEyes) sim.gaze.look(snEyes.look[0], snEyes.look[1]);
    else if (mtEyes) sim.gaze.look(mtEyes.look[0], mtEyes.look[1]);
    else sim.gaze.look(0, 0);
  } else if (reply?.gaze) sim.gaze.look(reply.gaze.x, reply.gaze.y);
  else sim.gaze.free();
  // The pointer's pull rides over whatever the state decided, by its attention weight; the spring quickens while it
  // holds the eyes.
  sim.pointer.configure(pointerSetup.options);
  const pull = sim.pointer.update(eyeDt);
  const pullW =
    pointerSetup.enabled && pointerMayDirect(state, fv, pointerSetup.priority, reply)
      ? pull.weight
      : 0;
  // A crew send-off: for its moment the character looks where it sent someone, over the pointer's pull.
  const sendoff = sendoffFrame(now - sim.sendoffAt, sim.sendoffStrength);
  if (sendoff.look > pullW) {
    sim.gaze.attract(sim.sendoffDir.dx * 0.9, sim.sendoffDir.dy * 0.8, sendoff.look);
  } else {
    sim.gaze.attract(pull.x, pull.y, pullW);
  }
  const trackHz = pointerSetup.options.trackHz ?? DEFAULT_POINTER_GAZE.trackHz;
  sim.gaze.setResponse(GAZE_REST_HZ + (trackHz - GAZE_REST_HZ) * Math.max(pullW, sendoff.look));
  sim.eye = sim.gaze.update(eyeDt);

  sim.lid = Math.max(
    cur.lidBase,
    sim.blink.update(
      eyeDt,
      state === "listening" || state === "celebrate" || (reply?.suppressBlink ?? false),
    ),
  );
  if (reply) sim.lid = Math.max(sim.lid, reply.lid);
  // The cinch narrows the eyes, and its end gives one slow blink.
  sim.lid = Math.max(sim.lid, cinchB.lid);
  if (cinchF?.phase === "out")
    sim.lid = Math.max(sim.lid, pulse(cinchF.u, 0.1, 0.65) * sim.cinchGate);
  // Variant lids: the roll closes its eyes through the turn; the yawn droops them with the stretch; the black hole
  // squints with effort; the galaxy half closes them.
  if (fv === "roll") sim.lid = Math.max(sim.lid, band(et, 0.3, 0.15, 0.6, 0.22));
  if (fv === "yawn") sim.lid = Math.max(sim.lid, pulse(et, 0.12, 0.62) * 0.95);
  if (fv === "blackhole") sim.lid = Math.max(sim.lid, bhEnvelope(et) * 0.3);
  if (fv === "galaxy") sim.lid = Math.max(sim.lid, gal * GALAXY.lid);
  if (wp) sim.lid = Math.max(sim.lid, wp.lid);
  if (snEyes) sim.lid = Math.max(sim.lid, snEyes.lid);
  if (mtEyes) sim.lid = Math.max(sim.lid, mtEyes.lid);
  sim.wink = state === "greet" ? band(et, 0.42, 0.1, 0.68, 0.12) : 0;
  sim.happy =
    state === "celebrate"
      ? band(et, 0.08, 0.15, 0.85, 0.15)
      : state === "greet"
        ? band(et, 0.12, 0.18, 0.82, 0.18)
        : Math.max(reply?.happy ?? 0, mtEyes?.happy ?? 0);

  const c = size / 2;
  const bh = fv === "blackhole" ? bhEnvelope(et) : 0;
  const R = size * BODY_RADIUS_SHARE * cur.scale * (wp?.scale ?? 1);
  const faceWidth = size * TIGER_FACE_SHARE;
  const square = squareFor(faceWidth);
  const looking = reduced ? { x: 0, y: 0 } : sim.eye;

  // The body's move for the state, retargeted from the pose it is in whenever the move changes.
  const moveKey = fv ? `fidget:${fv}` : state;
  if (moveKey !== sim.moveKey) {
    sim.moveKey = moveKey;
    sim.moveFrom = sim.shown;
    sim.moveAt = now;
  }
  const move = reduced
    ? REST_BODY
    : tigerMove({ state, variant: fv, et, ms: snap.phase, seconds: tSec });
  let moved: TigerBody = move;
  if (!reduced) {
    // The poses the other modules ask for lay over the move.
    let { x, y, rot, sx, sy } = move;
    if (fv === "yawn") {
      const stretch = pulse(et, 0.12, 0.62);
      sy *= 1 + 0.16 * stretch;
      sx *= 1 - 0.09 * stretch;
    } else if (wp) {
      rot += wp.rot;
      sx *= wp.sx;
      sy *= wp.sy;
      if (wp.jitter > 0.0005) {
        const [nx, ny] = warpJitter(tSec, 0);
        x += (nx * wp.jitter * R) / square;
        y += (ny * wp.jitter * R) / square;
      }
    } else if (mtB && mtB.wish > 0) {
      y += (mtB.wish * R * 0.07) / square;
    } else if (reply) {
      rot += reply.rot;
      x += (reply.tx * size) / square;
      y += (reply.ty * size) / square;
      sx *= reply.sx;
      sy *= reply.sy * (1 + 0.12 * reply.pitch);
    }
    // The fireball's crossing turns the tiger's head to follow it, and back.
    if (mv === "fireball" && mtB) rot += mtB.follow * FIREBALL_TURN;
    moved = { x, y, rot, sx, sy };
    const retarget = (now - sim.moveAt) / RETARGET_MS;
    if (retarget < 1) moved = blendBody(sim.moveFrom, moved, retarget);
  }
  sim.shown = moved;
  const lean = reduced ? { x: 0, y: 0, rot: 0 } : tigerLean(looking.x, looking.y);
  // The gaze leans the whole tiger a little toward where it looks, and the state sizes it.
  const sizeK = reduced
    ? 1
    : (state === "listening" ? LISTENING_SCALE : 1) *
      cur.scale *
      cinchB.scale *
      (1 + 0.035 * sendoff.exhale);
  // The supernova's fall: the tiger shrinks to a point about the middle of its face, not its base.
  const bodyAt = (fall: number): TigerBody => ({
    x: moved.x + lean.x,
    y: moved.y + lean.y + (fall - 1) * FACE_HALF_HEIGHT * moved.sy * sizeK,
    rot: moved.rot + lean.rot,
    sx: moved.sx * sizeK * fall,
    sy: moved.sy * sizeK * fall,
  });
  const body = bodyAt(snB ? snScale(et) : 1);
  // The points follow the tiger, except through the collapse, where the supernova draws them in itself.
  const homeBody = snB && et < SN_SCHEDULE.bounceAt ? bodyAt(1) : body;

  const wide = cur.eyeScale * (snEyes?.wide ?? 1) * (mtEyes?.wide ?? 1);
  const eyeBlackhole = bh > 0.001 ? Math.min(1, bh * 1.25) : 0;
  const eyes = tigerEyes({
    lid: Math.max(sim.lid, eyeBlackhole * 0.9, 0),
    happy: sim.happy > 0.5 ? sim.happy : 0,
    wink: sim.wink,
    wide,
    askew: state === "confused" ? band(et, 0.12, 0.12, 0.8, 0.14) : 0,
    lookX: looking.x,
    lookY: looking.y,
  });

  // Colors: the face is the accent, lifted a little toward white while a cue passes; the eyes are the app background.
  const notice = noticeFrame(now - sim.noticeAt);
  const receive = receiveFrame(now - sim.receiveAt);
  const lightBg = (sim.bgRgb[0] + sim.bgRgb[1] + sim.bgRgb[2]) / 3 > 128;
  const lift = lightBg
    ? 0
    : Math.min(
        0.6,
        flick * 0.5 +
          notice.strength * 0.35 +
          sendoff.glow * 0.25 +
          receive.glow * 0.3 +
          (reply?.glow ?? 0) * 0.25 +
          mtLit * 0.4 +
          (snB ? Math.min(1, snB.glow - 1) * 0.15 : 0),
      );
  const faceRgb = fmMixRgb(sim.accRgb, WHITE_HOT, Math.max(0, lift));
  const glowRgb = fmMixRgb(sim.accRgb, WHITE_HOT, 0.2);
  const dimRgb = fmMixRgb(faceRgb, sim.bgRgb, 0.5);

  // The tiger's sixteen points, where its body has them, and then where each figure takes them.
  const pts: Pt[] = TIGER_LANDINGS.map(([fx, fy]) => {
    const [x, y] = movePoint(c, c, faceWidth, homeBody, c + fx * faceWidth, c + fy * faceWidth);
    return [x, y, 1, 0];
  });
  skyDots.scale.fill(1);
  skyDots.fade.fill(1);
  skyDots.white.fill(0);
  placeBlackholeVertices(bh, BH_LAYOUT, pts, c, R, tSec, windProgress);
  if (con) placeConstellationVertices(skyK, con, pts, c, R, tSec, windProgress, skyDots);
  placeSaturnVertices(sat, SAT_LAYOUT, pts, c, R, tSec, windProgress, skyDots);
  placeGalaxyVertices(gal, pts, c, R, tSec, windProgress, skyDots);
  if (warpV === "sphere") placeSphereVertices(et, BH_LAYOUT.rank, pts, c, R, tSec, windProgress);
  const snTrails: SnTrail[] = snB
    ? placeSupernovaVertices(et, BH_LAYOUT.rank, pts, c, R, tSec, windProgress, skyDots)
    : [];
  stormProgress.fill(0);
  const stormGlints: StormGlint[] =
    mv === "storm"
      ? placeStormVertices(et, FM_WINDING_RANK, pts, c, stormProgress, skyDots, sim.stormHome)
      : [];
  // In the hush each point twinkles as a star on the tiger, and a meteor's light lights it.
  if (mtHush > 0.001 || mtLit > 0.001) {
    for (let i = 0; i < 16; i++) {
      const tw = mtHush * (0.5 + 0.5 * noise1(tSec * 3.1 + i * 2.3));
      skyDots.white[i] = Math.max(skyDots.white[i] as number, 0.55 * tw, 0.8 * mtLit);
    }
  }
  placeCrystalVertices(ck, CR_LAYOUT, pts, c, R, tSec, crDepth);
  for (let i = 0; i < 16; i++) {
    crystalProgress[i] = CR_LAYOUT.sinks.includes(i) ? 0 : ck;
  }
  // The tiger fades toward a ghost by how far its points have gone.
  const away = Math.min(
    1,
    Math.max(mean(windProgress), mean(stormProgress), mean(crystalProgress)),
  );
  const faceShown = (1 - (1 - GHOST) * away) * (1 - 0.58 * mtHush) * dim;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  // The figures that sit behind the tiger.
  const figureColors = { acc: faceRgb, dim: dimRgb, hot: faceRgb, bg: sim.bgRgb, boost: 1 };
  const bhEnv: BhEnv | null =
    bh > 0.001
      ? {
          ctx,
          bh,
          layout: BH_LAYOUT,
          pts,
          progress: windProgress,
          c,
          R,
          size,
          tSec,
          colors: { acc: faceRgb, dim: dimRgb, hot: faceRgb, bg: sim.bgRgb, heat: 0, boost: 1 },
        }
      : null;
  if (bhEnv) drawBlackholeUnder(bhEnv);
  if (snB) {
    const snCol = { wire: faceRgb, bg: sim.bgRgb, boost: 1 };
    drawSupernovaRemnant(ctx, et, c, R, snCol);
    drawSupernovaTrails(ctx, snTrails, R, snCol);
  }
  if (warpV === "sphere")
    drawWarpSphere(ctx, et, c, R, tSec, { bright: faceRgb, bg: sim.bgRgb, boost: 1 });
  if (sat > 0.001) drawSaturnUnder({ ctx, k: sat, c, R, size, colors: figureColors });
  if (gal > 0.001) drawGalaxyUnder({ ctx, k: gal, c, R, size, tSec, colors: figureColors });
  if (alg > 0.001) drawAlgolUnder({ ctx, k: alg, c, R, size, colors: figureColors });
  drawCrystalUnder({
    ctx,
    k: ck,
    layout: CR_LAYOUT,
    edges: CR_EDGES,
    pts,
    depth: crDepth,
    // The still pose reads at a settled age, past the transient cues.
    ageSec: reduced ? 3 : (now - sim.crystalAt) / 1000,
    sinceAnswerMs: snap.crystalActive ? Number.POSITIVE_INFINITY : now - sim.answerAt,
    colors: { dim: dimRgb, cool: faceRgb, coolCore: faceRgb, boost: 1 },
  });
  const cinchEnv = cinchF
    ? {
        ctx,
        frame: cinchF,
        k: cinchK,
        gate: sim.cinchGate,
        c,
        R0: size * CINCH_RING_SHARE,
        size,
        pts,
        still: reduced,
        colors: { dim: dimRgb, bright: faceRgb, boost: 1 },
      }
    : null;
  if (cinchEnv) drawCinchUnder(cinchEnv, cinchFlight.arrival);
  // The calm rings: the outer one round the tiger, behind it.
  const calmRing = (ri: 0 | 1): number[][] => {
    const group = FM_RINGS[ri] as readonly number[];
    return group.map((_, k) => {
      const ang = (CALM_REST[ri] as number) + (k / group.length) * TAU - Math.PI / 2;
      const radius = (CALM_RING_RADIUS[ri] as number) * size;
      return [c + Math.cos(ang) * radius, c + Math.sin(ang) * radius];
    });
  };
  if (sim.calmGate > 0.01) {
    drawRingLight(ctx, sim.calm, calmRing(0), 0, sim.calmGate, faceRgb, size / 280);
  }

  const look = {
    cx: c,
    cy: c,
    width: faceWidth,
    body,
    eyes,
    face: fmRgbaOf(faceRgb, faceShown),
    cut: fmRgbaOf(sim.bgRgb, 1),
  };
  // Algol's pair are the tiger's own eyes, moved onto the orbit; the covered one shrinks as it fades (./algol).
  if (alg > 0.001) {
    const spots = eyeSpots(look);
    const moved = spots.map((spot) => ({
      spot,
      to: algolEye(alg, spot.side, [spot.x, spot.y], c, R, et),
    }));
    for (const { spot, to } of moved) {
      const shape = spot.side === 1 ? look.eyes.right : look.eyes.left;
      const next = moveEye(shape, to.x - spot.x, to.y - spot.y, square, to.depthMul, to.alpha);
      if (spot.side === 1) look.eyes.right = next;
      else look.eyes.left = next;
    }
  }
  drawTiger(ctx, look);

  // The points that are away: each a dot where it is, lit while it is a lit star.
  const dotScale = size / 280;
  for (let i = 0; i < 16; i++) {
    const p = pts[i] as Pt;
    const gone = Math.max(
      windProgress[i] as number,
      stormProgress[i] as number,
      crystalProgress[i] as number,
    );
    const lit = skyDots.white[i] as number;
    const shown =
      Math.max(clamp01(gone * 3), clamp01(lit * 1.2)) * (skyDots.fade[i] as number) * dim;
    if (shown < 0.02) continue;
    const radius = 2.8 * dotScale * (skyDots.scale[i] as number) * (1 + 0.35 * lit);
    ctx.fillStyle = fmRgbaOf(faceRgb, Math.min(1, shown));
    ctx.beginPath();
    ctx.arc(p[0], p[1], radius, 0, TAU);
    ctx.fill();
    if (lit > 0.05) {
      ctx.strokeStyle = fmRgbaOf(faceRgb, Math.min(1, 0.5 * lit * shown));
      ctx.lineWidth = dotScale;
      ctx.beginPath();
      ctx.arc(p[0], p[1], radius * 2, 0, TAU);
      ctx.stroke();
    }
  }
  if (sim.calmGate > 0.01) {
    drawRingLight(ctx, sim.calm, calmRing(1), 1, sim.calmGate, sim.bgRgb, size / 280);
  }
  if (stormGlints.length > 0)
    drawMeteorStormGlints(ctx, stormGlints, { wire: faceRgb, bg: sim.bgRgb, boost: 1 });
  if (con && skyK > 0.001)
    drawConstellationOver({ ctx, k: skyK, et, con, c, R, size, colors: figureColors });
  if (sat > 0.001) drawSaturnOver({ ctx, k: sat, c, R, size, colors: figureColors });
  if (cinchEnv) drawCinchOver(cinchEnv, cinchFlight.motes);
  if (bhEnv) {
    // The black hole's two eye lights, caught in the disk: the far one rides up the lensed arc (./blackhole).
    drawBlackholeOver(bhEnv);
    ctx.fillStyle = fmRgbaOf(faceRgb, 1);
    for (const spot of eyeSpots(look)) {
      const to = blackholeEye(bh, spot.side, [spot.x, spot.y], c, R, tSec);
      ctx.beginPath();
      ctx.arc(to.x, to.y, faceWidth * 0.045 * to.depthMul * eyeBlackhole, 0, TAU);
      ctx.fill();
    }
  }

  // ---- emote garnish: loose dots and sparks, line-art only ----
  const Rg = size * 0.34;
  if (state === "ponder") {
    // One dot drifts up and orbits like a loose thought.
    const k = band(et, 0.1, 0.2, 0.85, 0.15);
    if (k > 0.01) {
      const ang = et * 9;
      const ox = c - Rg * 0.75 + Math.cos(ang) * Rg * 0.16;
      const oy = c - Rg * (0.95 + et * 0.25) + Math.sin(ang) * Rg * 0.08;
      ctx.fillStyle = fmRgbaOf(glowRgb, 0.9 * k);
      ctx.beginPath();
      ctx.arc(ox, oy, 2.2 * (size / 280), 0, TAU);
      ctx.fill();
    }
  }
  if (state === "celebrate")
    drawSparkles(ctx, c, c, band(et, 0.12, 0.1, 0.7, 0.3), Rg * 1.5, glowRgb);
  if (fv === "orbit") {
    // Orbit fidget: one loose dot laps the tiger with a short trail.
    const k = band(et, 0.08, 0.12, 0.88, 0.12);
    if (k > 0.01) {
      const ang = -Math.PI / 2 + easeInOut(clamp01((et - 0.1) / 0.75)) * TAU;
      for (let g2 = 0; g2 < 3; g2++) {
        const a2 = ang - g2 * 0.16;
        ctx.fillStyle = fmRgbaOf(glowRgb, (0.9 - g2 * 0.3) * k);
        ctx.beginPath();
        ctx.arc(
          c + Math.cos(a2) * Rg * 1.18,
          c + Math.sin(a2) * Rg * 0.85,
          (2.4 - g2 * 0.5) * (size / 280),
          0,
          TAU,
        );
        ctx.fill();
      }
    }
  }
  if (notice.strength > 0.005) {
    // The notice ring: line-art like every garnish, kept inside the canvas.
    ctx.strokeStyle = fmRgbaOf(glowRgb, 0.6 * notice.strength);
    ctx.lineWidth = 1.4 * (size / 280);
    ctx.beginPath();
    ctx.arc(c, c, Math.min(size * 0.48, Rg * (1.1 + 0.65 * notice.spread)), 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (reply && isReplyEmote(state)) {
    drawReplyGarnish({
      ctx,
      emote: state,
      et,
      c,
      R: Rg,
      size,
      col: glowRgb,
      eyes: eyeSpots(look),
      eyeR: faceWidth * 0.05,
      pose: (x, y) => movePoint(c, c, faceWidth, body, x, y),
    });
  }
}

/**
 * Zoom and display changes alter sharpness without changing CSS size.
 * Resize the backing only; keep the ongoing pose, gaze and emotes.
 * Says whether it resized, which leaves the canvas blank.
 */
export function fitBacking(canvas: HTMLCanvasElement, size: number): boolean {
  const backing = Math.round(size * (window.devicePixelRatio || 1));
  if (canvas.width === backing && canvas.height === backing) return false;
  canvas.width = backing;
  canvas.height = backing;
  return true;
}
