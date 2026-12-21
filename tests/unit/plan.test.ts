import { describe, expect, it } from "vitest";
import { RESULTS } from "@/content/home";
import { CHANNELS, JOBS, WEEKS } from "@/content/launch";
import { areaOf, curveOf, HEIGHT, lineOf } from "@/features/results/curve";

describe("the launch plan", () => {
  it("spends exactly the whole budget in every week", () => {
    const splits = WEEKS.flatMap(({ split }) => (split ? [split] : []));
    expect(splits.length).toBeGreaterThan(0);
    for (const split of splits) {
      expect(split).toHaveLength(CHANNELS.length);
      expect(split.reduce((sum, share) => sum + share, 0)).toBe(100);
    }
  });

  it("keeps every job inside the plan", () => {
    for (const { from, to } of JOBS) {
      expect(from).toBeGreaterThanOrEqual(1);
      expect(to).toBeGreaterThanOrEqual(from);
      expect(to).toBeLessThanOrEqual(WEEKS.length);
    }
  });

  it("makes a customer cheaper every week", () => {
    const costs = WEEKS.flatMap(({ cost }) => cost ?? []);
    expect(costs).toEqual([...costs].sort((a, b) => b - a));
  });
});

describe("the curve of the results", () => {
  const { months } = RESULTS.measures[0];
  const curve = curveOf(months);
  const at = (month: number) => curve((month + 0.5) / months.length);

  it("goes higher on screen when the value is higher", () => {
    expect(at(11)).toBeLessThan(at(0));
    expect(at(0)).toBeLessThan(HEIGHT);
  });

  it("never swings past the months on either side", () => {
    for (let month = 0; month < months.length - 1; month++) {
      const [a, b] = [at(month), at(month + 1)];
      for (let t = 0; t <= 1; t += 0.1) {
        expect(at(month + t)).toBeGreaterThanOrEqual(Math.min(a, b) - 1e-6);
        expect(at(month + t)).toBeLessThanOrEqual(Math.max(a, b) + 1e-6);
      }
    }
  });

  it("keeps the same number of points, so shapes can turn into each other", () => {
    const other = curveOf(RESULTS.measures[2].months);
    const points = (shape: string) => shape.split(/[L,]/).length;
    expect(points(lineOf(curve, 0, 1))).toBe(points(lineOf(other, 0, 1)));
    expect(points(areaOf(curve, 0, 1))).toBe(points(areaOf(other, 0, 1)));
  });
});
