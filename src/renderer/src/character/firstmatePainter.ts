import { bhEnvelope } from "./blackhole";
import { CinchClock, cinchBody, cinchStill, drawCinchUnder } from "./cinch";
import { receiveFrame, sendoffFrame } from "./crew/cues";
import {
  Blinker,
  band,
  clamp01,
  DEFAULT_POINTER_GAZE,
  easeInOut,
  GAZE_REST_HZ,
  Gaze,
  PointerGaze,
  type PointerGazeOptions,
  pulse,
  TAU,
} from "./face";
import { flickerEnvelope } from "./flicker";
import type { FidgetVariant, FirstmateState, MachineSnapshot } from "./machine";
import {
  drawMeteorStormGlints,
  isMeteor,
  meteorBody,
  meteorEyes,
  meteorLights,
  meteorLitAt,
  stormFlights,
  stormGlints,
  stormLanded,
  stormPresence,
} from "./meteors";
import { noticeFrame } from "./notice";
import { prefersReducedMotion } from "./reducedMotion";
import { drawReplyGarnish, isReplyEmote, type ReplyFrame, replyFrame } from "./replies";
import { stageNow } from "./stageClock";
import { drawSupernovaRemnant, snScale, supernovaBody, supernovaEyes } from "./supernova";
import { FM_STATES, type StateTargets } from "./targets";
import { drawTiger, eyeSpots, movePoint, squareFor } from "./tiger/tigerPath";
import {
  blendBody,
  LISTENING_SCALE,
  REST_BODY,
  RETARGET_MS,
  TIGER_LANDINGS,
  type TigerBody,
  tigerEyes,
  tigerLean,
  tigerMove,
} from "./tiger/tigerPose";
import { drawWarpSphere, isWarp, warpJitter, warpPose } from "./warp";

// The Firstmate: the captain's tiger (./tiger), painted in the accent color with its eyes cut out of it. An explicit
// state machine (./machine) drives it, and each state is one move of the tiger (./tiger/tigerPose, from the design
// prototype): idle breathes, listening leans in and looks down, working narrows its eyes and scans side to side, and
// the emotes (greet, celebrate, ponder, confused, a fidget pool, and the reply emotes of ./replies) hop, wiggle, tilt
// and shuffle. The eyes follow the pointer (./face PointerGaze) and blink, and the whole tiger leans a little toward
// where they look. Heat rides the machine's busy parameter for the crew's warps and rush (the first mate itself stays
// in its one color), and like it neither the crystal nor the cinch changes the state, so the canvas's aria-label stays
// the state name. The warps (./warp), the supernova (./supernova) and the meteors (./meteors) lay their poses over the
// tiger; their light and their crew effects are painted on the crew canvases and in ./crew.
//
// A move changes from the pose the tiger is in (`blendBody`), never from the start of the next one, so a state that
// ends mid-hop or an emote that begins mid-breath does not pop.
//
// The eyes follow the pointer: wherever it moves in the window, the gaze is drawn toward it, bounded to the same small
// offset the wander already uses, on the same spring. A pointer that rests loses the eyes' interest after a moment and
// the state's own look (or the wander) takes over again; one that leaves the window lets go on the same ease.
// Choreographed emote looks (ponder, confused, the orbit / yawn / black hole fidgets) keep their gaze under the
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
/** The radius the character's own garnish and warps are sized by, as a share of the canvas. */
const BODY_RADIUS_SHARE = 0.27;
/** How much of the tiger is left while the meteor storm has faded it. */
const STORM_GHOST = 0.18;
/** The cinch's ring is sized by this share of the canvas, as the tesseract's radius once sized it. */
const CINCH_RING_SHARE = 0.3;
/** How fast the state's eyes and size ease in, per second: 95% of the way in 300 ms. */
const STATE_EASE_PER_SECOND = 10;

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
  /** When the last token flicker began, and its strength (usage-mapped). */
  flickerAt: number;
  flickerBoost: number;
  /** The cinch's own clock (./cinch), and how far the working state lets it show. */
  cinch: CinchClock;
  cinchGate: number;
  /** The storm's 16 points where they land on the tiger, x, y pairs from the center, for the crew canvas (./meteors). */
  stormHome: Float64Array;
  /** The move the body is making, the pose it was in when that began, and when. */
  moveKey: string;
  moveFrom: TigerBody;
  moveAt: number;
  /** The pose last drawn, which the next move blends from. */
  shown: TigerBody;
};

/** Each point's rank, which the storm's points come home by (./meteors): from the middle of the face out. */
export const FM_WINDING_RANK: readonly number[] = Array.from({ length: 16 }, (_, i) => i);

/** Where the storm's points land on a tiger whose face is `faceWidth` across, px from the middle of the face. */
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
    cinch: new CinchClock(foldStarts),
    cinchGate: 0,
    stormHome: stormLandingsFor(size * TIGER_FACE_SHARE),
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
  // The warps (./warp): the first mate's own carriage through the wormhole.
  const warpV = isWarp(fv) ? fv : null;
  const wp = warpV ? warpPose(warpV, et) : null;
  // The supernova (./supernova): the collapse, the bounce and the eyes.
  const snB = fv === "supernova" ? supernovaBody(et) : null;
  const snEyes = fv === "supernova" ? supernovaEyes(et) : null;
  // A meteor fidget (./meteors): the meteors' light on the frame and the eyes on the sky.
  const mv = isMeteor(fv) ? fv : null;
  const mtB = mv ? meteorBody(mv, et) : null;
  const mtSky = mv
    ? meteorLights(mv, et, mv === "storm" ? stormFlights(et, FM_WINDING_RANK, sim.stormHome) : [])
    : null;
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
  const mtLit = mtSky ? meteorLitAt(mtSky.lights, 0, 0) : 0;
  const reduced = prefersReducedMotion();
  const t = FM_STATES[state] ?? (FM_STATES.idle as StateTargets);
  const cur = sim.cur;
  // The state's eyes and size ease in on a transition (ease-out, retargeting from where they are); a reduced-motion
  // still stands in the state's own.
  const settle = reduced ? 1 : Math.min(dt * STATE_EASE_PER_SECOND, 1);
  for (const k of Object.keys(cur) as (keyof StateTargets)[]) cur[k] += (t[k] - cur[k]) * settle;
  // The ember rides the machine's busy parameter, easing so a turn ending mid-listening cools in place.
  sim.heat += ((snap.busy ? 1 : 0) - sim.heat) * Math.min(dt * 3, 1);
  // The cinch (./cinch) is a parameter over working: attention and emotes ease it out, and it comes back while the
  // shortening still runs. A reduced-motion still stands in the tight pose.
  const cinchF = reduced ? cinchStill(snap.folding) : sim.cinch.frame(now);
  const cinchTarget = state === "working" ? 1 : 0;
  sim.cinchGate = reduced
    ? cinchTarget
    : sim.cinchGate + (cinchTarget - sim.cinchGate) * Math.min(dt * 3, 1);
  const cinchB = cinchBody(cinchF ? cinchF.k * sim.cinchGate : 0);
  // The token flicker (./flicker): a completed request's usage lifts the tiger's light for a moment. It never changes
  // the state, and a reduced-motion still never catches one.
  const flick = reduced ? 0 : sim.flickerBoost * flickerEnvelope(now - sim.flickerAt);

  if (state === "listening") sim.gaze.look(0, 0.9);
  else if (state === "working") sim.gaze.look(cinchB.look[0], cinchB.look[1]);
  else if (state === "ponder") sim.gaze.look(-0.7, -0.8);
  else if (state === "confused") sim.gaze.look(0, 0);
  else if (state === "fidget") {
    if (fv === "orbit") {
      // The eyes follow the loose dot around.
      const ang = -Math.PI / 2 + easeInOut(clamp01((et - 0.1) / 0.75)) * TAU;
      sim.gaze.look(Math.cos(ang) * 0.9, Math.sin(ang) * 0.7);
    } else if (fv === "yawn") sim.gaze.look(0, -0.35 * pulse(et, 0.12, 0.62));
    else if (fv === "blackhole") sim.gaze.look(0, 0.12);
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
  // squints with effort.
  if (fv === "roll") sim.lid = Math.max(sim.lid, band(et, 0.3, 0.15, 0.6, 0.22));
  if (fv === "yawn") sim.lid = Math.max(sim.lid, pulse(et, 0.12, 0.62) * 0.95);
  if (fv === "blackhole") sim.lid = Math.max(sim.lid, bhEnvelope(et) * 0.3);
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
    // The poses the other modules ask for lay over the move, as they laid over the tesseract.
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
    if (snB) {
      // The tiger falls in to a point for the blast and grows back as its pieces come home.
      const fall = snScale(et);
      sx *= fall;
      sy *= fall;
    }
    moved = { x, y, rot, sx, sy };
    const retarget = (now - sim.moveAt) / RETARGET_MS;
    if (retarget < 1) moved = blendBody(sim.moveFrom, moved, retarget);
  }
  sim.shown = moved;
  let body = moved;
  if (!reduced) {
    // The gaze leans the whole tiger a little toward where it looks, and the state sizes it.
    const lean = tigerLean(looking.x, looking.y);
    const leanIn = state === "listening" ? LISTENING_SCALE : 1;
    const scale = leanIn * cur.scale * cinchB.scale * (1 + 0.035 * sendoff.exhale);
    body = {
      x: moved.x + lean.x,
      y: moved.y + lean.y,
      rot: moved.rot + lean.rot,
      sx: moved.sx * scale,
      sy: moved.sy * scale,
    };
  }

  const wide = cur.eyeScale * (snEyes?.wide ?? 1) * (mtEyes?.wide ?? 1);
  const eyes = tigerEyes({
    lid: Math.max(sim.lid, 0),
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

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  // The scene effects that sit behind the tiger.
  const sceneColors = { bright: faceRgb, bg: sim.bgRgb, boost: 1 };
  if (warpV === "sphere") drawWarpSphere(ctx, et, c, size * BODY_RADIUS_SHARE, tSec, sceneColors);
  if (cinchF && sim.cinchGate > 0.01)
    drawCinchUnder({
      ctx,
      frame: cinchF,
      k: cinchF.k * sim.cinchGate,
      gate: sim.cinchGate,
      c,
      R0: size * CINCH_RING_SHARE,
      size,
      still: reduced,
      colors: { dim: sim.accRgb, bright: faceRgb, boost: 1 },
    });
  if (snB)
    drawSupernovaRemnant(ctx, et, c, size * BODY_RADIUS_SHARE, {
      wire: faceRgb,
      bg: sim.bgRgb,
      boost: 1,
    });

  const faceShown =
    mv === "storm" ? STORM_GHOST + (1 - STORM_GHOST) * stormPresence(et, FM_WINDING_RANK) : 1;
  const look = {
    cx: c,
    cy: c,
    width: faceWidth,
    body,
    eyes,
    face: fmRgbaOf(faceRgb, faceShown),
    cut: fmRgbaOf(sim.bgRgb, 1),
  };
  drawTiger(ctx, look);
  if (mv === "storm")
    drawMeteorStormGlints(ctx, stormGlints(et, FM_WINDING_RANK, sim.stormHome, c), {
      wire: faceRgb,
      bg: sim.bgRgb,
      boost: 1,
    });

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
