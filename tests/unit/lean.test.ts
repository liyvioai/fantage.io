import { describe, expect, it } from "vitest";
import { lean } from "@/features/feel/lean";

const box = { left: 100, top: 100, width: 200, height: 50 };

describe("lean", () => {
  it("is zero at the centre", () => {
    expect(lean(box, 200, 125)).toBe("0.0px 0.0px");
  });

  it("reaches 7px and 4px at the corners", () => {
    expect(lean(box, 300, 150)).toBe("7.0px 4.0px");
    expect(lean(box, 100, 100)).toBe("-7.0px -4.0px");
  });

  it("never goes past the maximum", () => {
    expect(lean(box, 900, 900)).toBe("7.0px 4.0px");
  });
});
