import { Points, type Scene } from "three";
import { clamp01 } from "../math";
import { type City, cityMaterial, geometryFrom } from ".";
import { CITY, inRiver, nearestLane } from "./layout";
import { SIGNAL_FRAGMENT, SIGNAL_VERTEX } from "./shaders";
import type { Sight } from "./sight";

const COUNT = 14;
/** Points in one comet: a head and its tail. */
const TAIL = 18;
/** Seconds a comet needs to fade after it lands. */
const FADE = 0.35;

export const signalMaterial = (city: City) =>
  cityMaterial(city.uniforms, SIGNAL_VERTEX, SIGNAL_FRAGMENT);

/** Signals that race down the streets and light up a home. */
export function createComets(
  scene: Scene,
  city: City,
  material: ReturnType<typeof signalMaterial>,
  canSee: Sight,
) {
  const { grid, neighbours, random } = city;
  const position = new Float32Array(COUNT * TAIL * 3);
  const strength = new Float32Array(COUNT * TAIL);
  const age = Float32Array.from(
    { length: COUNT * TAIL },
    (_, i) => (i % TAIL) / (TAIL - 1),
  );
  for (let i = 0; i < COUNT * TAIL; i++) position[i * 3 + 1] = CITY.y + 0.05;
  const geometry = geometryFrom({
    position: [position, 3],
    aA: [strength, 1],
    aK: [age, 1],
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  const comets = Array.from({ length: COUNT }, () => ({
    flying: false,
    landed: false,
    start: 0,
    duration: 1,
    length: 1,
    x: 0,
    z: 0,
    toX: 0,
    toZ: 0,
  }));

  /** Sends a signal to a visible home. Returns false if it found none. */
  const send = (time: number) => {
    const comet = comets.find(({ flying }) => !flying);
    const radius = city.reach();
    const known = neighbours.within(radius);
    if (!comet || known < 30) return false;

    for (let tries = 0; tries < 10; tries++) {
      const rank = Math.floor(known * (0.15 + 0.85 * random()));
      const [homeX, homeZ] = neighbours.at(Math.min(known - 1, rank));
      if (homeZ > -10 || !canSee(homeX, homeZ)) continue;

      // Follow the street that leads to the home, from the business outwards.
      let [x, z, toX, toZ] = [0, 0, 0, 0];
      if (random() < 0.62) {
        x = toX = nearestLane(grid.columns, homeX);
        toZ = homeZ;
        const inner = Math.sqrt(Math.max(0, radius * radius * 0.06 - x * x));
        z = Math.min(-6, -inner);
      } else {
        z = toZ = nearestLane(grid.rows, homeZ);
        toX = homeX;
        x = homeX - Math.sign(homeX || -1) * (12 + random() * 16);
      }
      const length = Math.hypot(toX - x, toZ - z);
      if (length < 12 || inRiver(toX, toZ, 0.4)) continue;
      const duration = length / (30 + random() * 14);
      Object.assign(comet, { x, z, toX, toZ, length, duration });
      Object.assign(comet, { flying: true, landed: false, start: time });
      return true;
    }
    return false;
  };

  const update = (time: number) => {
    for (const [k, comet] of comets.entries()) {
      const first = k * TAIL;
      const { flying, start, duration, length, x, z, toX, toZ } = comet;
      const progress = (time - start) / duration;
      const fade =
        progress < 1 ? 1 : Math.max(0, 1 - ((progress - 1) * duration) / FADE);
      if (!flying || fade === 0) {
        comet.flying = false;
        strength.fill(0, first, first + TAIL);
        continue;
      }
      if (progress >= 1 && !comet.landed) {
        comet.landed = true;
        city.land(toX, toZ, time);
      }
      const head = clamp01(progress) * length;
      for (let j = 0; j < TAIL; j++) {
        // The tail catches up once the head has landed.
        const along = head - j * 0.36 * fade;
        const share = Math.max(0, along) / length;
        position[(first + j) * 3] = x + (toX - x) * share;
        position[(first + j) * 3 + 2] = z + (toZ - z) * share;
        strength[first + j] = along < 0 ? 0 : (1 - j / TAIL) ** 1.4 * fade;
      }
      // The head swells for a moment as the home lights up.
      if (progress >= 1) {
        strength[first] = fade * (1 + 0.6 * Math.sin((1 - fade) * Math.PI));
      }
    }
    geometry.getAttribute("position").needsUpdate = true;
    geometry.getAttribute("aA").needsUpdate = true;
  };

  return { send, update };
}
