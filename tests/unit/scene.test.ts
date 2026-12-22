import { ShaderChunk } from "three";
import { describe, expect, it, vi } from "vitest";
import {
  nextLevel,
  profitCoins,
} from "@/features/journey/scene/engine/economy";
import { applyDesignLook } from "@/features/journey/scene/engine/look";
import {
  createQualityGuard,
  levelsFor,
} from "@/features/journey/scene/engine/quality";
import { SHOTS, shotAt } from "@/features/journey/scene/engine/shots";
import { layOutClouds } from "@/features/journey/scene/engine/sky/clouds";
import { createLook } from "@/features/journey/scene/engine/sky/looks";
import {
  isPowered,
  leverWorks,
  showNextShop,
} from "@/features/journey/scene/engine/tour";
import { STOPS, stopIndex } from "@/features/journey/stops";

describe("tour", () => {
  const dusk = { time: 0, changed: 0, position: 0, picked: false };

  it("shows one shop after another at dusk", () => {
    expect(showNextShop({ ...dusk, time: 5 })).toBe(false);
    expect(showNextShop({ ...dusk, time: 6 })).toBe(true);
    expect(showNextShop({ ...dusk, time: 8, changed: 6 })).toBe(false);
  });

  it("stays with one shop during the film, and with the visitor's pick", () => {
    expect(showNextShop({ ...dusk, time: 60, position: 1 })).toBe(false);
    expect(showNextShop({ ...dusk, time: 60, picked: true })).toBe(false);
  });

  it("starts the night shift between the missed messages and the room", () => {
    expect(isPowered(stopIndex("missed"), null)).toBe(false);
    expect(isPowered(stopIndex("room"), null)).toBe(true);
  });

  it("lets the visitor throw the switch in the morning only", () => {
    expect(leverWorks(stopIndex("vault"))).toBe(false);
    expect(isPowered(stopIndex("morning"), false)).toBe(false);
    expect(isPowered(stopIndex("vault"), false)).toBe(true);
  });
});

describe("shots", () => {
  it("has one for every stop, and stands still there", () => {
    expect(SHOTS).toHaveLength(STOPS.length);
    for (const [index, shot] of SHOTS.entries()) {
      expect(shotAt(index).distance).toBeCloseTo(shot.distance);
      expect(shotAt(index).at[1]).toBeCloseTo(shot.at[1]);
    }
  });

  it("never jumps on the way", () => {
    let before = shotAt(0);
    for (let position = 0; position <= STOPS.length; position += 0.02) {
      const shot = shotAt(position);
      expect(Math.abs(shot.distance - before.distance)).toBeLessThan(0.8);
      expect(Math.abs(shot.at[1] - before.at[1])).toBeLessThan(0.2);
      before = shot;
    }
  });
});

describe("sky", () => {
  it("has most stars at ten and none in the morning", () => {
    const look = createLook();
    expect(look.at(22).stars).toBe(1);
    expect(look.at(31).stars).toBe(0);
    expect(look.at(99).stars).toBe(0);
  });

  it("puts every cloud in the same place on every visit", () => {
    expect(layOutClouds()).toEqual(layOutClouds());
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

describe("quality", () => {
  const play = (fps: number, seconds: number) => {
    const lower = vi.fn();
    const guard = createQualityGuard(lower);
    for (let frame = 0; frame < fps * seconds; frame += 1) guard(1 / fps);
    return lower.mock.calls.flat();
  };

  it("leaves a smooth film alone", () => {
    expect(play(60, 10)).toEqual([]);
    expect(play(45, 10)).toEqual([]);
  });

  it("reacts within two seconds, and harder when it is very slow", () => {
    expect(play(30, 2)[0]).toBe(1);
    expect(play(10, 2)[0]).toBe(2);
  });

  it("does not mistake a busy page for a slow graphics card", () => {
    const lower = vi.fn();
    const guard = createQualityGuard(lower);
    for (let i = 0; i < 400; i += 1) guard(i % 4 === 0 ? 0.12 : 1 / 60);
    expect(lower).not.toHaveBeenCalled();
  });

  it("only offers levels that a screen can tell apart", () => {
    const laptop = levelsFor({ width: 1536, height: 730, pixelRatio: 1 });
    expect(laptop.map(({ pixelRatio }) => pixelRatio)).toEqual([
      1, 0.8, 0.65, 0.65,
    ]);
    expect(laptop.at(-1)?.bloom).toBe(false);
  });

  it("keeps the picture sharp on a phone", () => {
    const phone = levelsFor({ width: 390, height: 844, pixelRatio: 3 });
    expect(phone[0]?.pixelRatio).toBe(1.75);
    for (const { pixelRatio } of phone) expect(pixelRatio).toBeGreaterThan(1);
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
