import { describe, expect, it } from "vitest";
import { positionAt } from "@/features/journey/marks";
import { economyOf } from "@/features/journey/state";
import { clockAt, hourAt, stopIndex } from "@/features/journey/stops";

describe("economyOf", () => {
  it("matches the numbers in the design with Fantage on", () => {
    expect(economyOf(0, 1)).toEqual({
      revenue: 36000,
      cost: 15000,
      net: 21000,
    });
  });

  it("loses money without Fantage", () => {
    expect(economyOf(0, -0.15).net).toBeLessThan(0);
  });
});

describe("the night", () => {
  it("runs from dusk to seven in the morning", () => {
    expect(clockAt(0)).toBe("6:52 PM");
    expect(clockAt(stopIndex("room"))).toBe("11:30 PM");
    expect(clockAt(stopIndex("morning"))).toBe("7:00 AM");
  });

  it("never goes back", () => {
    for (let position = 0; position < stopIndex("day"); position += 0.1) {
      expect(hourAt(position + 0.1)).toBeGreaterThan(hourAt(position));
    }
  });
});

describe("positionAt", () => {
  const marks = [
    { stop: 0, scroll: 0 },
    { stop: 1, scroll: 1000 },
    { stop: 8, scroll: 2000 },
    { stop: 8, scroll: 3000 },
    { stop: 9, scroll: 4000 },
  ];

  it("moves between the stops with the scrollbar", () => {
    expect(positionAt(marks, 0)).toBe(0);
    expect(positionAt(marks, 500)).toBe(0.5);
    expect(positionAt(marks, 3500)).toBe(8.5);
  });

  it("holds a stop that is there twice, and stays inside the journey", () => {
    expect(positionAt(marks, 2500)).toBe(8);
    expect(positionAt(marks, -80)).toBe(0);
    expect(positionAt(marks, 9000)).toBe(9);
  });
});
