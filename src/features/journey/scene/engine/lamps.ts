import type { Lights } from "./lights";
import { LIGHT } from "./look";
import type { Materials } from "./materials";
import type { Power } from "./power";

type Moment = {
  /** 1 when a customer reaches the antenna or the core, then fades to 0. */
  antenna: number;
  core: number;
  /** Gold coins in the vault. */
  gold: number;
  /** How bright the current shop's window is. */
  window: number;
};

/** Sets every lamp, sign and lit window for this moment. */
export function lightUp(
  mats: Materials,
  lights: Lights,
  { lit }: Power,
  time: number,
  { antenna, core, gold, window }: Moment,
) {
  const [ceiling, floor, back] = mats.strips;
  ceiling.emissiveIntensity = 1.9 * lit(0.12);
  floor.emissiveIntensity = 1.5 * lit(0.32);
  back.emissiveIntensity = 1.5 * lit(0.42);
  const room = lit(0.3);
  for (const light of lights.machineRoom) light.intensity = 2.3 * LIGHT * room;
  lights.core.intensity = (1.5 + 1.5 * core) * LIGHT * lit(0.55);
  mats.conduit.emissiveIntensity = 0.04 + 0.45 * lit(0.5);
  mats.antenna.emissiveIntensity = 0.12 + (0.5 + 2.6 * antenna) * lit(0.7);

  const shop = lit(0.9);
  mats.window.emissiveIntensity = 0.3 + 0.75 * shop;
  mats.windowAlt.emissiveIntensity = 0.3 + 0.75 * shop;
  mats.cool.emissiveIntensity = 0.2 + 0.5 * shop;
  mats.coolWindow.emissiveIntensity = 0.25 + 0.6 * shop;
  mats.tower.emissiveIntensity = 0.1 + 0.3 * shop;
  mats.studio.emissiveIntensity = 0.2 + 0.55 * shop;
  mats.bulb.emissiveIntensity = 0.8 + 1.1 * shop;
  for (const interior of mats.interiors) {
    interior.emissiveIntensity = 0.45 + 0.6 * shop;
  }
  lights.shopWindow.intensity = (0.5 + 0.8 * shop) * LIGHT * window;

  const sign = lit(0.95);
  mats.sign.emissiveIntensity = 0.4 + 0.9 * sign;
  mats.halo.emissiveIntensity = 0.45 + sign;
  mats.haloCool.emissiveIntensity = 0.45 + sign;
  mats.cross.emissiveIntensity = 0.4 + sign;
  mats.bollard.emissiveIntensity = 0.4 + 0.9 * lit(1);
  mats.candle.emissiveIntensity =
    1.1 + 0.35 * Math.sin(time * 13.1) * Math.sin(time * 7.7);
  const racks = lit(0.8);
  for (const [k, led] of mats.leds.entries()) {
    const bright = Math.sin(time * 2.3 + k * 2.1) > 0;
    led.emissiveIntensity = racks * (0.25 + (bright ? 1.1 : 0.3));
  }

  lights.vault.intensity = (0.5 + Math.min(2.4, gold * 0.05)) * LIGHT;
  mats.goldStrip.emissiveIntensity = 0.4 + Math.min(1.4, gold * 0.03);
}
