/** The pictures in clouds.webp: see scripts/bake-clouds.ts. */
export const PICTURE = { columns: 2, rows: 4, shape: 320 / 768 };

/** The same sky on every visit. */
function createRandom(seed: number) {
  let state = seed;
  return (from: number, to: number) => {
    state = (state * 16807) % 2147483647;
    return from + ((to - from) * state) / 2147483647;
  };
}

/**
 * Rows of clouds, from the horizon to the visitor. `y` is the distance from the
 * foot of the logo, `size` the width of a cloud. Both are parts of the unit
 * that the drawing uses. `near` is 0 at the horizon and 1 in front.
 */
const ROWS = [
  { count: 7, y: -0.095, size: [0.24, 0.36], near: 0.06 },
  { count: 7, y: -0.065, size: [0.3, 0.46], near: 0.16 },
  { count: 6, y: -0.022, size: [0.42, 0.56], near: 0.32 },
  // The logo stands here.
  { count: 8, y: 0.008, size: [0.24, 0.36], near: 0.55 },
  { count: 6, y: 0.056, size: [0.42, 0.58], near: 0.75 },
  { count: 5, y: 0.145, size: [0.62, 0.84], near: 1 },
] as const;

const BEHIND = 3;

export function layOutClouds() {
  const between = createRandom(29);
  const places: number[] = [];
  const looks: number[] = [];
  let behind = 0;
  for (const [row, { count, y, size, near }] of ROWS.entries()) {
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5 + between(-0.3, 0.3)) / count - 0.5) * 1.5;
      places.push(
        x,
        y + between(-0.012, 0.012),
        between(size[0], size[1]),
        near,
      );
      looks.push(
        Math.floor(between(0, 7.99)),
        Math.round(between(0, 1)),
        between(0, 6.28),
        0,
      );
      if (row < BEHIND) behind++;
    }
  }
  return {
    count: places.length / 4,
    /** How many of them are behind the logo. They come first. */
    behind,
    places: new Float32Array(places),
    looks: new Float32Array(looks),
  };
}
