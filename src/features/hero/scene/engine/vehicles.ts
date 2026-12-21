import {
  Group,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
} from "three";
import type { Builders } from "./builders";
import { headlightBeamTexture } from "./textures";

type LightPlan = {
  /** Where the front and the back of the vehicle are. */
  front: number;
  back: number;
  height: number;
  /** One pair of lights at each of these distances from the centre line. */
  sides: readonly number[];
};

export function createVehicles({
  rounded,
  cylinder,
  carPaint,
  glow,
  additive,
  mats,
}: Builders) {
  /** Shared by all moving cars. Traffic fades it near the island's edge. */
  const beam = new MeshBasicMaterial({
    map: headlightBeamTexture(),
    color: "#FFE2B0",
    opacity: 0.5,
    ...additive,
  });

  const wheel = (
    parent: Object3D,
    x: number,
    z: number,
    radius: number,
    width: number,
  ) => {
    const tire = cylinder(
      parent,
      mats.tire,
      [radius, radius, width],
      [x, radius, z],
      16,
    );
    tire.rotation.x = Math.PI / 2;
    const hub = cylinder(
      parent,
      mats.steel,
      [radius * 0.5, radius * 0.5, width + 0.006],
      [x, radius, z],
      12,
    );
    hub.rotation.x = Math.PI / 2;
    hub.castShadow = false;
  };

  const carLights = (
    parent: Object3D,
    { front, back, height, sides }: LightPlan,
  ) => {
    for (const z of sides) {
      const head = rounded(
        parent,
        mats.headlight,
        [0.02, 0.035, 0.07],
        [front, height, z],
        0.01,
      );
      head.castShadow = false;
      const tail = rounded(
        parent,
        mats.taillight,
        [0.02, 0.03, 0.07],
        [back, height + 0.01, z],
        0.01,
      );
      tail.castShadow = false;
      const halo = glow("#FFE6C0", 0.3, 0.5);
      halo.position.set(front + 0.03, height, z);
      parent.add(halo);
    }
  };

  const car = (color: string, parked = false) => {
    const group = new Group();
    const body = carPaint(color);
    rounded(group, body, [0.94, 0.16, 0.42], [0, 0.15, 0], 0.07);
    rounded(group, body, [0.5, 0.15, 0.38], [-0.05, 0.285, 0], 0.07);
    rounded(group, mats.glassDark, [0.48, 0.11, 0.395], [-0.05, 0.29, 0], 0.04);
    for (const x of [-0.3, 0.3]) {
      for (const z of [0.19, -0.19]) wheel(group, x, z, 0.075, 0.06);
    }
    if (parked) {
      for (const z of [-0.13, 0.13]) {
        rounded(group, mats.chrome, [0.02, 0.035, 0.07], [0.47, 0.17, z], 0.01);
      }
      return group;
    }
    carLights(group, {
      front: 0.47,
      back: -0.47,
      height: 0.17,
      sides: [-0.13, 0.13],
    });
    const light = new Mesh(new PlaneGeometry(1.1, 0.55), beam);
    light.rotation.x = -Math.PI / 2;
    light.position.set(1.03, 0.014, 0);
    group.add(light);
    return group;
  };

  return { wheel, carLights, car, beam };
}
