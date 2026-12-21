import { describe, expect, it } from "vitest";
import {
  economyOf,
  type HeroState,
  heroReducer,
  INITIAL_STATE,
} from "@/features/hero/state";
import { cityOf } from "@/features/hero/useLocalTime";

const at = (level: number, change: Partial<HeroState> = {}) =>
  economyOf({ ...INITIAL_STATE, level, ...change });

describe("economyOf", () => {
  it("matches the numbers in the design with Fantage on", () => {
    expect(at(1)).toEqual({
      revenue: 36000,
      cost: 15000,
      net: 21000,
      growth: 100,
    });
  });

  it("loses money without Fantage", () => {
    expect(at(-0.15).net).toBeLessThan(0);
    expect(at(-0.15).growth).toBeLessThan(0);
  });
});

describe("heroReducer", () => {
  it("starts counting again for a new industry", () => {
    const busy = { ...INITIAL_STATE, handled: 4, missed: 2 };
    const next = heroReducer(busy, { type: "industry", index: 3, at: 5 });
    expect(next).toMatchObject({ industry: 3, handled: 0, missed: 0 });
    expect(next.event.id).toBe(INITIAL_STATE.event.id + 1);
  });

  it("keeps the same state when nothing changes", () => {
    const actions = [
      { type: "industry", index: 0, at: 9 },
      { type: "power", on: false, at: 9 },
      { type: "economy", level: 0.001 },
    ] as const;
    for (const action of actions) {
      expect(heroReducer(INITIAL_STATE, action)).toBe(INITIAL_STATE);
    }
  });

  it("counts every message but does not rush the ticker", () => {
    const missed = { type: "message", answered: false } as const;
    const first = heroReducer(INITIAL_STATE, { ...missed, at: 3 });
    const second = heroReducer(first, { ...missed, at: 4 });
    expect(second.missed).toBe(2);
    expect(second.event).toBe(first.event);
  });
});

describe("cityOf", () => {
  it("reads the city from a time zone", () => {
    expect(cityOf("America/New_York")).toBe("New York");
    expect(cityOf("America/Argentina/Buenos_Aires")).toBe("Buenos Aires");
    expect(cityOf("UTC")).toBe("your city");
  });
});
