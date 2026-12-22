import type { Viewport } from "../protocol";

/** Pixels for each pixel of the page, from best to lightest. */
const RATIOS = [1.75, 1.25, 1, 0.8, 0.65];
/** A picture with fewer pixels than this looks blurred, on any screen. */
const LEAST_PIXELS = 470_000;

export type Level = { pixelRatio: number; bloom: boolean };

/**
 * What a screen can choose from. Pixels cost the most, but a phone has few to
 * begin with: it gives up the glow before it gives up a sharp picture.
 */
export function levelsFor({
  width,
  height,
  pixelRatio,
}: Pick<Viewport, "width" | "height" | "pixelRatio">): Level[] {
  const least = Math.min(
    pixelRatio,
    // A soft picture is easy to see on a sharp screen.
    Math.max(
      pixelRatio >= 2 ? 1 : 0.65,
      Math.sqrt(LEAST_PIXELS / Math.max(1, width * height)),
    ),
  );
  const ratios = new Set(
    RATIOS.map((ratio) => Math.max(least, Math.min(ratio, pixelRatio))),
  );
  return [
    ...[...ratios].map((ratio) => ({ pixelRatio: ratio, bloom: true })),
    { pixelRatio: least, bloom: false },
  ];
}

/** One measurement: this many seconds, and at least this many frames. */
const SECONDS = 0.8;
const FRAMES = 8;
/** The slowest frame that still looks smooth. */
const SLOW = 1 / 38;
/** A longer gap is a hidden tab or a busy page, not a slow graphics card. */
const PAUSE = 0.4;

/** Asks for one step less when frames are slow, and two when far too slow. */
export function createQualityGuard(lower: (steps: number) => void) {
  let frames: number[] = [];
  // The first moments also load pictures and set up the page.
  let total = -SECONDS;
  return (elapsed: number) => {
    if (elapsed <= 0 || elapsed >= PAUSE) return;
    total += elapsed;
    if (total <= 0) return;
    frames.push(elapsed);
    if (total < SECONDS || frames.length < FRAMES) return;
    // The middle one: a busy page delays a few frames, a slow card all of them.
    frames.sort((a, b) => a - b);
    const typical = frames[frames.length >> 1] ?? 0;
    if (typical > SLOW) lower(typical > 2 * SLOW ? 2 : 1);
    frames = [];
    total = 0;
  };
}
