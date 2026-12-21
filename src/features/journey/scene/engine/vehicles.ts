import {
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  Shape,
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

const ARCH = 0.092;

/** The side of a car, without its wheel arches. Its nose points to the right. */
function bodyShape() {
  const shape = new Shape();
  shape.moveTo(-0.45, 0.085);
  shape.lineTo(-0.3 - ARCH, 0.075);
  shape.absarc(-0.3, 0.075, ARCH, Math.PI, 0, true);
  shape.lineTo(0.3 - ARCH, 0.07);
  shape.absarc(0.3, 0.075, ARCH, Math.PI, 0, true);
  shape.lineTo(0.45, 0.085);
  shape.quadraticCurveTo(0.475, 0.13, 0.455, 0.17);
  shape.quadraticCurveTo(0.4, 0.215, 0.2, 0.232);
  shape.lineTo(-0.34, 0.24);
  shape.quadraticCurveTo(-0.46, 0.238, -0.465, 0.19);
  shape.closePath();
  return shape;
}

function cabinShape() {
  const shape = new Shape();
  shape.moveTo(-0.36, 0.235);
  shape.quadraticCurveTo(-0.25, 0.34, -0.17, 0.352);
  shape.lineTo(0, 0.352);
  shape.quadraticCurveTo(0.09, 0.335, 0.22, 0.232);
  shape.closePath();
  return shape;
}

/** Pulls a side view out to the width of the car, with soft edges. */
function pullOut(shape: Shape, width: number, bevel: number) {
  const depth = width - 2 * bevel;
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    curveSegments: 10,
    bevelThickness: bevel,
    bevelSize: bevel * 0.6,
    bevelOffset: -bevel * 0.6,
    bevelSegments: 3,
  });
  return geometry.translate(0, 0, -depth / 2);
}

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

  const lower = pullOut(bodyShape(), 0.42, 0.035);
  const cabin = pullOut(cabinShape(), 0.355, 0.03);

  const car = (color: string, parked = false) => {
    const group = new Group();
    const body = carPaint(color);
    for (const [shape, material] of [
      [lower, body],
      [cabin, mats.glassDark],
    ] as const) {
      const mesh = new Mesh(shape, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    rounded(group, body, [0.25, 0.016, 0.31], [-0.09, 0.353, 0], 0.007);
    rounded(group, mats.dark, [0.8, 0.05, 0.34], [0, 0.075, 0], 0.02);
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
