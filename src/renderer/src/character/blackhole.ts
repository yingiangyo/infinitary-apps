import { band } from "./face";

// The pretend black hole fidget's schedule: the tiger squints with effort while the crew rush, and these are the
// moments both key off. The accretion disk the tesseract once wound its vertices into went with the tesseract.

/**
 * The envelope's schedule, as fractions of the fidget: the wind-up starts at
 * `windAt` and takes `windFor`, the unwind starts at `unwindAt` and takes
 * `unwindFor`. The crew's rush (./crew/rush.ts) keys off the same moments.
 */
export const BH_SCHEDULE = { windAt: 0.05, windFor: 0.25, unwindAt: 0.8, unwindFor: 0.17 };

/** The wind-up / hold / unwind envelope of the pretend black hole. */
export const bhEnvelope = (et: number): number =>
  band(et, BH_SCHEDULE.windAt, BH_SCHEDULE.windFor, BH_SCHEDULE.unwindAt, BH_SCHEDULE.unwindFor);
