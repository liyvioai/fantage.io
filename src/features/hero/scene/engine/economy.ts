import { clamp, clamp01 } from "./math";

/** One simulated month, in seconds. */
export const MONTH = 2.6;

/**
 * `level` is how well the business does: it climbs to 1 with Fantage on and
 * slides to -0.3 without it.
 */
export const revenueFactor = (level: number) =>
  1 + (level >= 0 ? level : 0.5 * level);

export const costFactor = (level: number) =>
  1.07 * (1 - (level >= 0 ? 0.22 : 0.25) * level);

/** The level this month ends on. */
export const nextLevel = (level: number, on: boolean) =>
  clamp(level + (on ? 0.5 : -0.15), -0.3, 1);

/** The month's profit as coins on the vault chart. Negative means debt. */
export const profitCoins = (level: number) =>
  Math.round(17 * (revenueFactor(level) - costFactor(level)));

/** How far the business is known, in scene units from its door. */
export const reachRadius = (level: number) => 12 + 73 * clamp01(level);

/** Every home on the map stands for this many people. */
export const PEOPLE_PER_HOME = 7;
