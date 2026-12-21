/** Frames in one measurement, and the slowest average that is still fine. */
const FRAMES = 90;
const SLOW = 0.03;
/** A longer gap is a hidden tab or a busy page, not a slow graphics card. */
const PAUSE = 0.25;

/** Calls `lower` each time a device cannot keep up over 90 frames. */
export function createQualityGuard(lower: () => void) {
  let frames = 0;
  let total = 0;
  return (elapsed: number) => {
    if (elapsed <= 0 || elapsed >= PAUSE) return;
    frames += 1;
    total += elapsed;
    if (frames < FRAMES) return;
    if (total / frames > SLOW) lower();
    frames = 0;
    total = 0;
  };
}
