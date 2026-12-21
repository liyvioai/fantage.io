import { type Object3D, Sprite, SpriteMaterial } from "three";
import { clamp01 } from "./math";
import { smokeTexture } from "./textures";

type PuffOptions = {
  life?: number;
  size?: number;
  rise?: number;
  /** How far the puff drifts sideways during its life. */
  driftX?: number;
  driftZ?: number;
  opacity?: number;
  color?: string;
};

const DEFAULTS: Required<PuffOptions> = {
  life: 2.6,
  size: 0.28,
  rise: 0.42,
  driftX: 0.16,
  driftZ: 0.04,
  opacity: 0.42,
  color: "#8F9497",
};

/** Soft smoke: chimneys, exhausts, and the dust when a business swaps. */
export function createSmoke(parent: Object3D) {
  const map = smokeTexture();
  const puffs = Array.from({ length: 40 }, () => {
    const material = new SpriteMaterial({
      map,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new Sprite(material);
    sprite.visible = false;
    parent.add(sprite);
    return {
      sprite,
      material,
      start: 0,
      x: 0,
      y: 0,
      z: 0,
      turn: 0,
      look: DEFAULTS,
    };
  });

  const puff = (
    x: number,
    y: number,
    z: number,
    time: number,
    options: PuffOptions = {},
  ) => {
    const free = puffs.find(({ sprite }) => !sprite.visible);
    if (!free) return;
    const look = { ...DEFAULTS, ...options };
    Object.assign(free, { x, y, z, look, start: time });
    free.turn = Math.random() * 6;
    free.material.color.set(look.color);
    free.sprite.visible = true;
  };

  /** A ring of dust around a point on the ground. */
  const dust = (x: number, z: number, time: number) => {
    for (let k = 0; k < 14; k++) {
      const angle = (k / 14) * Math.PI * 2;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      puff(x + cos * 1.7, 0.14, z + sin * 1.2, time, {
        life: 0.9,
        size: 0.55,
        rise: 0.28,
        driftX: cos * 0.5,
        driftZ: sin * 0.4,
        color: "#8A7D6E",
        opacity: 0.5,
      });
    }
  };

  const update = (time: number) => {
    for (const { sprite, material, start, x, y, z, turn, look } of puffs) {
      if (!sprite.visible) continue;
      const age = (time - start) / look.life;
      if (age >= 1 || age < 0) {
        sprite.visible = false;
        continue;
      }
      sprite.position.set(
        x + look.driftX * age + Math.sin(age * 4 + turn) * 0.03,
        y + look.rise * age * look.life,
        z + look.driftZ * age,
      );
      const size = look.size * (0.55 + 1.5 * age);
      sprite.scale.set(size, size, 1);
      material.opacity = look.opacity * clamp01(age * 5) * (1 - age);
      material.rotation = turn + age * 0.8;
    }
  };

  return { puff, dust, update };
}

export type Smoke = ReturnType<typeof createSmoke>;
export type Puff = Smoke["puff"];
