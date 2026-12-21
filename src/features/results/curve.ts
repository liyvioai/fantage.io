/** The curve is drawn in a box of this size, and stretched over the screen. */
export const WIDTH = 1200;
export const HEIGHT = 400;
/** Room above the highest value. */
const TOP = 56;
const BOTTOM = 26;
/** Straight pieces in one curve: enough to look round. */
const PIECES = 120;

const round = (value: number) => Math.round(value * 100) / 100;

/** A smooth curve through all months that never swings past any of them. */
export function curveOf(months: readonly number[]) {
  const steps = months.slice(1).map((value, i) => value - (months[i] ?? 0));
  const slopes = months.map((_, i) => {
    const before = steps[i - 1] ?? 0;
    const after = steps[i] ?? 0;
    // Flat at both ends, and at every peak.
    return before * after > 0 ? (2 * before * after) / (before + after) : 0;
  });
  const most = Math.max(...months);

  /** `x` goes from 0 to 1 over the whole year. */
  return (x: number) => {
    const at = Math.max(
      0,
      Math.min(months.length - 1, x * months.length - 0.5),
    );
    const i = Math.min(Math.floor(at), months.length - 2);
    const t = at - i;
    const value =
      (2 * t ** 3 - 3 * t ** 2 + 1) * (months[i] ?? 0) +
      (t ** 3 - 2 * t ** 2 + t) * (slopes[i] ?? 0) +
      (3 * t ** 2 - 2 * t ** 3) * (months[i + 1] ?? 0) +
      (t ** 3 - t ** 2) * (slopes[i + 1] ?? 0);
    return HEIGHT - BOTTOM - (value / most) * (HEIGHT - TOP - BOTTOM);
  };
}

type Curve = ReturnType<typeof curveOf>;

const sample = (curve: Curve, from: number, to: number) =>
  Array.from({ length: PIECES + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / PIECES;
    return [x, curve(x)] as const;
  });

/** The line from one share of the year to another, as an SVG path. */
export const lineOf = (curve: Curve, from: number, to: number) =>
  `M${sample(curve, from, to)
    .map(([x, y]) => `${round(x * WIDTH)} ${round(y)}`)
    .join("L")}`;

/** Everything below that line, as a CSS shape. */
export const areaOf = (curve: Curve, from: number, to: number) =>
  `polygon(${sample(curve, from, to)
    .map(([x, y]) => `${round(x * 100)}% ${round((y / HEIGHT) * 100)}%`)
    .join(",")},${round(to * 100)}% 100%,${round(from * 100)}% 100%)`;
