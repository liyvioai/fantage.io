import { describe, expect, it } from "vitest";
import { turnAt } from "@/features/founders/turn";

const SCREEN = 730;
const HEIGHT = SCREEN * 2.6;
const REST = HEIGHT - SCREEN;

describe("turnAt", () => {
  it("shows the blank side before the section arrives", () => {
    expect(turnAt(SCREEN, HEIGHT, SCREEN)).toBe(-1);
  });

  it("holds the first founder longer than the second", () => {
    expect(turnAt(0, HEIGHT, SCREEN)).toBeCloseTo(0);
    expect(turnAt(-REST * 0.4, HEIGHT, SCREEN)).toBe(0);
    expect(turnAt(-REST * 0.62, HEIGHT, SCREEN)).toBeCloseTo(0.5);
    expect(turnAt(-REST * 0.82, HEIGHT, SCREEN)).toBe(1);
  });

  it("stays on the second founder after the section", () => {
    expect(turnAt(-HEIGHT * 2, HEIGHT, SCREEN)).toBe(1);
  });
});
