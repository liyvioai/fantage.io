import type { Touched } from "../protocol";

/** Seconds on the scene's clock. */
const AUTO_ON = 6.5;
const TOUR_START = 26;
const TOUR_STEP = 10;

type Moment = {
  time: number;
  /** When the industry last changed. */
  changed: number;
  power: boolean;
  touched: Touched;
};

/**
 * Tells the story to a visitor who only watches: Fantage goes on after a few
 * seconds, and later the scene walks through the industries.
 */
export function tourStep({ time, changed, power, touched }: Moment) {
  if (!power) return !touched.power && time > AUTO_ON ? "power-on" : null;
  if (touched.industry || time <= TOUR_START) return null;
  return time - changed > TOUR_STEP ? "next-industry" : null;
}
