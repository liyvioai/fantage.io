import {
  CylinderGeometry,
  Group,
  Mesh,
  type Object3D,
  PlaneGeometry,
  type PointLight,
} from "three";
import type { Kit } from "./kit";
import { clamp01, pick, visibleScale } from "./math";

function buildLampPost(
  kit: Kit,
  island: Object3D,
  [x, z, turn]: readonly [number, number, number],
  light: PointLight,
) {
  const { rounded, cylinder, sphere, coneMaterial, poolMaterial, mats } = kit;
  const { charcoal, lamp } = mats;
  const post = new Group();
  post.position.set(x, 0, z);
  post.rotation.y = turn;
  island.add(post);
  cylinder(post, charcoal, [0.05, 0.065, 0.1], [0, 0.05, 0], 12);
  cylinder(post, charcoal, [0.024, 0.026, 1.72], [0, 0.92, 0], 10);
  rounded(post, charcoal, [0.34, 0.03, 0.03], [0.15, 1.77, 0], 0.012);
  rounded(post, charcoal, [0.18, 0.06, 0.14], [0.29, 1.75, 0], 0.025);
  const bulb = sphere(post, lamp, 0.045, [0.29, 1.705, 0], 12, 8);
  bulb.castShadow = false;
  const cone = new Mesh(
    new CylinderGeometry(0.06, 0.62, 1.66, 28, 1, true),
    coneMaterial("#FFC98A", 0.11),
  );
  cone.position.set(0.29, 0.86, 0);
  const pool = new Mesh(
    new PlaneGeometry(1.7, 1.7),
    poolMaterial("#FFB86B", 0.3),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0.29, 0.065, 0);
  post.add(cone, pool);
  light.position.set(0.29, 1.6, 0).applyEuler(post.rotation).add(post.position);
}

export function buildStreet(
  kit: Kit,
  island: Object3D,
  lights: readonly [PointLight, PointLight],
) {
  const { block, rounded, cylinder, shrub, tree, mats } = kit;
  const { asphalt, line, curb, walk, bronzeDark, bollard } = mats;
  block(island, asphalt, [7.94, 0.04, 1.1], [0, 0, 2.42]);
  for (const x of [-3.3, -2.2, 0, 1.1, 2.2, 3.3]) {
    rounded(island, line, [0.42, 0.012, 0.05], [x, 0.026, 2.42], 0.005);
  }
  for (let k = 0; k < 6; k++) {
    const x = -1.45 + k * 0.2;
    rounded(island, line, [0.11, 0.012, 0.9], [x, 0.026, 2.42], 0.005);
  }
  rounded(island, curb, [7.94, 0.1, 0.09], [0, 0.04, 1.84], 0.03);
  block(island, walk, [7.94, 0.05, 0.55], [0, 0.02, 1.52]);
  for (const x of [-3.45, -2.62, 2.62, 3.45]) {
    cylinder(island, bronzeDark, [0.035, 0.042, 0.2], [x, 0.145, 1.33], 12);
    const top = [x, 0.255, 1.33] as const;
    const cap = cylinder(island, bollard, [0.037, 0.037, 0.02], top, 12);
    cap.castShadow = false;
  }

  buildLampPost(kit, island, [-2.3, 1.42, 0], lights[0]);
  buildLampPost(kit, island, [2.95, 1.42, Math.PI], lights[1]);

  tree(island, -3.3, -2.05, 1.15, 0);
  tree(island, -3.25, -0.45, 0.92, 1);
  tree(island, 3.4, -2.25, 1.05, 2);
  tree(island, 3.5, -0.85, 0.8, 0);
  shrub(island, [-2.9, 0.16, 0.75], 0.2, 1);
  shrub(island, [-3.2, 0.13, 0.95], 0.16, 2);
  shrub(island, [3.15, 0.15, 0.8], 0.18, 0);
  shrub(island, [3.5, 0.12, 0.55], 0.14, 1);
}

/** Seconds a car takes to cross the island. */
const CROSSING = 5.6;
/** Half the road, where cars appear and leave. */
const EDGE = 4.15;

/** One car at a time on the near lane. */
export function createTraffic({ car, beam }: Kit, island: Object3D) {
  const cars = ["#7E2A26", "#2E4766", "#BDB6A8"].map((color) => {
    const group = car(color);
    group.visible = false;
    group.rotation.y = Math.PI;
    island.add(group);
    return group;
  });
  let current: Group | null = null;
  let count = 0;
  let start = 0;
  let next = 2.2;

  const update = (time: number) => {
    if (!current) {
      if (time <= next) return;
      current = pick(cars, count++);
      current.visible = true;
      start = time;
    }
    const progress = (time - start) / CROSSING;
    if (progress >= 1) {
      current.visible = false;
      current = null;
      next = time + 2.5 + Math.random() * 4;
      return;
    }
    const x = EDGE - 2 * EDGE * progress;
    current.position.set(x, 0.02, 2.66);
    current.scale.setScalar(visibleScale(clamp01((EDGE - Math.abs(x)) / 0.5)));
    beam.opacity = 0.5 * clamp01((3.1 - Math.abs(x)) / 0.7);
  };

  return { cars, update };
}
