import { expect, it } from "vitest";
import { estimate } from "@/features/calculator/estimate";

it("turns lost leads into lost revenue, with 1 in 5 becoming a customer", () => {
  expect(estimate({ leads: 200, percent: 30, value: 150 })).toEqual({
    lost: 60,
    won: 12,
    perMonth: 1800,
    perYear: 21600,
  });
});
