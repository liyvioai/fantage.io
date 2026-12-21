import { INDUSTRIES } from "@/content/industries";
import { costFactor, revenueFactor } from "./scene/engine/economy";

const roundTo = (step: number, value: number) =>
  Math.round(value / step) * step;

/**
 * The simulated numbers in USD per month. `level` is how well the business
 * does, from -0.3 to 1.
 */
export function economyOf(industry: number, level: number) {
  const { revenue: base } = INDUSTRIES[industry] ?? INDUSTRIES[0];
  const steady = roundTo(0.01, level);
  const revenue = roundTo(100, base * revenueFactor(steady));
  const cost = roundTo(100, base * costFactor(steady));
  return { revenue, cost, net: revenue - cost };
}
