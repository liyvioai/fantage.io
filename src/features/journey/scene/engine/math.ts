export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export const clamp01 = (value: number) => clamp(value, 0, 1);

export const lerp = (from: number, to: number, k: number) =>
  from + (to - from) * k;

/** Smoothstep: eases in and out between 0 and 1. */
export const smooth = (value: number) => {
  const v = clamp01(value);
  return v * v * (3 - 2 * v);
};

export const inCubic = (value: number) => clamp01(value) ** 3;

export const outCubic = (value: number) => 1 - (1 - clamp01(value)) ** 3;

/** Eases out past the target, then settles on it. */
export const outBack = (value: number) => {
  const v = clamp01(value) - 1;
  return 1 + 2.9 * v ** 3 + 1.9 * v ** 2;
};

/** Never zero: a zero scale gives three.js a matrix it cannot invert. */
export const visibleScale = (value: number) => Math.max(0.001, value);

/** The item at `index`, wrapping around the end of the list. */
export function pick<T>(list: readonly T[], index: number): T {
  const item = list[index % list.length];
  if (item === undefined) throw new Error("pick() needs a non-empty list");
  return item;
}
