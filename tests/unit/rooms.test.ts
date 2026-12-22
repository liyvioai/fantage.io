import { describe, expect, it } from "vitest";
import { fitInto } from "@/features/journey/rooms";

const subject = { width: 10, up: 3, down: 1 };

describe("fitInto", () => {
  it("fills the width when there is height to spare", () => {
    const { across, middle } = fitInto(subject, { from: 200, to: 800 }, 400);
    expect(across).toBe(10);
    // 40px for a unit: 160px of subject in the middle of 600px.
    expect(middle).toBe(200 + 220 + 120);
  });

  it("steps back when the words leave little height", () => {
    const { across, middle } = fitInto(subject, { from: 300, to: 380 }, 400);
    expect(across).toBe(20);
    expect(middle).toBe(300 + 60);
  });
});
