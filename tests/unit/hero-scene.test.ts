import { Scene, ShaderChunk } from "three";
import { describe, expect, it } from "vitest";
import { createCity } from "@/features/hero/scene/engine/city";
import {
  nextLevel,
  profitCoins,
  reachRadius,
} from "@/features/hero/scene/engine/economy";
import { applyDesignLook } from "@/features/hero/scene/engine/look";
import { tourStep } from "@/features/hero/scene/engine/tour";
import { POSTER } from "@/features/hero/useHeroScene";

describe("tourStep", () => {
  const untouched = { power: false, industry: false };
  const moment = { time: 0, changed: 0, power: false, touched: untouched };

  it("throws the switch after a few seconds", () => {
    expect(tourStep({ ...moment, time: 6 })).toBeNull();
    expect(tourStep({ ...moment, time: 7 })).toBe("power-on");
  });

  it("then walks through the industries", () => {
    const on = { ...moment, power: true };
    expect(tourStep({ ...on, time: 25 })).toBeNull();
    expect(tourStep({ ...on, time: 27 })).toBe("next-industry");
    expect(tourStep({ ...on, time: 30, changed: 27 })).toBeNull();
  });

  it("never overrules the visitor", () => {
    const off = { ...untouched, power: true };
    expect(tourStep({ ...moment, time: 60, touched: off })).toBeNull();
    const picked = { ...untouched, industry: true };
    const on = { ...moment, power: true, time: 60 };
    expect(tourStep({ ...on, touched: picked })).toBeNull();
  });
});

describe("economy", () => {
  it("climbs with Fantage, slides without, and stays in range", () => {
    expect(nextLevel(0, true)).toBe(0.5);
    expect(nextLevel(0.8, true)).toBe(1);
    expect(nextLevel(-0.25, false)).toBe(-0.3);
  });

  it("stacks coins for profit and debt", () => {
    expect(profitCoins(1)).toBeGreaterThan(0);
    expect(profitCoins(-0.3)).toBeLessThan(0);
  });
});

describe("city", () => {
  it("reaches the numbers that the console shows next to the poster", () => {
    const city = createCity(new Scene());
    for (const [on, { level, people }] of [
      [true, POSTER.on],
      [false, POSTER.off],
    ] as const) {
      city.update(0, 0, level, on, true);
      expect(city.reach()).toBe(reachRadius(level));
      const step = people >= 10_000 ? 100 : 10;
      expect(Math.round(city.people() / step) * step).toBe(people);
    }
  });
});

describe("applyDesignLook", () => {
  it("still finds the shader code it replaces in this three.js version", () => {
    applyDesignLook();
    const { lights_pars_begin, lights_fragment_begin } = ShaderChunk;
    expect(lights_pars_begin).toContain("1.0 - lightDistance / cutoffDistance");
    expect(lights_fragment_begin).toContain("if ( directLight.visible ) RE_D");
    expect(ShaderChunk.common).toContain("heroToneMap");
  });
});
