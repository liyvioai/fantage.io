/** From best to lightest. Pixels cost the most, and the words are not in them. */
export const LEVELS = [
  { pixelRatio: 1.75, bloom: true },
  { pixelRatio: 1.25, bloom: true },
  { pixelRatio: 1, bloom: true },
  { pixelRatio: 0.8, bloom: true },
  { pixelRatio: 0.65, bloom: false },
] as const;

/** The level after `steps`. Those a screen cannot tell apart do not count. */
export function lowerLevel(level: number, steps: number, pixelRatio: number) {
  const same = LEVELS.findLastIndex((it) => it.pixelRatio >= pixelRatio);
  return Math.min(Math.max(level, same) + steps, LEVELS.length - 1);
}

/** One measurement: this many seconds, and at least this many frames. */
const SECONDS = 0.8;
const FRAMES = 8;
/** The slowest average that still looks smooth. */
const SLOW = 1 / 38;
/** A longer gap is a hidden tab or a busy page, not a slow graphics card. */
const PAUSE = 0.4;

/** Asks for one step less when frames are slow, and two when far too slow. */
export function createQualityGuard(lower: (steps: number) => void) {
  let frames = 0;
  // The first moments also load pictures and set up the page.
  let total = -SECONDS;
  return (elapsed: number) => {
    if (elapsed <= 0 || elapsed >= PAUSE) return;
    total += elapsed;
    if (total <= 0) return;
    frames += 1;
    if (total < SECONDS || frames < FRAMES) return;
    const average = total / frames;
    if (average > SLOW) lower(average > 2 * SLOW ? 2 : 1);
    frames = 0;
    total = 0;
  };
}
