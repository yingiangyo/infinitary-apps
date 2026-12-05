// Shared character targets; the native catalog generator reads the same owner as the desktop.
import type { FirstmateState } from "./machine";

export type StateTargets = {
  /** The tiger's size in this state, eased in. */
  scale: number;
  /** How far the eyes are narrowed all the while, 0 open to 1 shut. */
  lidBase: number;
  /** How wide the eyes are, 1 their own size. */
  eyeScale: number;
};

export const FM_STATES: Record<FirstmateState, StateTargets> = {
  idle: {
    scale: 1,
    lidBase: 0,
    eyeScale: 1,
  },
  listening: {
    scale: 1,
    lidBase: 0,
    eyeScale: 1.22,
  },
  working: {
    scale: 1,
    lidBase: 0.32,
    eyeScale: 0.95,
  },
  greet: {
    scale: 1,
    lidBase: 0,
    eyeScale: 1.1,
  },
  celebrate: {
    scale: 1,
    lidBase: 0,
    eyeScale: 1.1,
  },
  ponder: {
    scale: 1,
    lidBase: 0.28,
    eyeScale: 1,
  },
  confused: {
    scale: 1,
    lidBase: 0.1,
    eyeScale: 1,
  },
  fidget: {
    scale: 1,
    lidBase: 0,
    eyeScale: 1,
  },
  // Reply emotes (./replies).
  salute: {
    scale: 1.02,
    lidBase: 0,
    eyeScale: 1.14,
  },
  nod: {
    scale: 1.02,
    lidBase: 0,
    eyeScale: 1.06,
  },
  tick: {
    scale: 1,
    lidBase: 0,
    eyeScale: 1.06,
  },
  tuck: {
    scale: 1,
    lidBase: 0,
    eyeScale: 1.1,
  },
  aww: {
    scale: 0.98,
    lidBase: 0,
    eyeScale: 1.05,
  },
};
