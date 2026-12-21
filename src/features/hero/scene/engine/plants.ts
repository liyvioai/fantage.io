import { Group, Mesh, type Object3D, SphereGeometry } from "three";
import type { Builders } from "./builders";
import { pick, type Vec3 } from "./math";

/** A sphere pushed in and out into a clump of leaves. */
function clump(seed: number) {
  const geometry = new SphereGeometry(1, 16, 12);
  const positions = geometry.getAttribute("position");
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const size =
      0.86 +
      0.1 * Math.sin(x * 9 + seed) * Math.cos(z * 8 - seed) +
      0.06 * Math.sin(y * 11 + seed * 2);
    positions.setXYZ(i, x * size, y * size * 0.92, z * size);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Where each clump of a tree sits: x, y, z and size. */
const CROWN = [
  [0, 1.06, 0, 0.42],
  [0.27, 0.9, 0.1, 0.31],
  [-0.25, 0.93, -0.06, 0.31],
  [0.05, 1.32, -0.05, 0.29],
  [-0.1, 0.84, 0.23, 0.25],
  [0.12, 0.96, -0.26, 0.27],
] as const;

export function createPlants({ cylinder, mats }: Builders) {
  const clumps = [clump(1.3), clump(4.1), clump(7.7)];

  const leaves = (parent: Object3D, kind: number, position: Vec3) => {
    const mesh = new Mesh(pick(clumps, kind), pick(mats.leaves, kind));
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const shrub = (
    parent: Object3D,
    position: Vec3,
    size: number,
    kind: number,
  ) => {
    const mesh = leaves(parent, kind, position);
    mesh.scale.set(size, size * 0.82, size);
    mesh.rotation.y = kind;
  };

  const tree = (
    parent: Object3D,
    x: number,
    z: number,
    size: number,
    kind: number,
  ) => {
    const group = new Group();
    group.position.set(x, 0, z);
    group.scale.setScalar(size);
    parent.add(group);
    cylinder(group, mats.trunk, [0.045, 0.07, 0.8], [0, 0.4, 0], 10);
    const branch = cylinder(
      group,
      mats.trunk,
      [0.022, 0.034, 0.34],
      [0.1, 0.66, 0],
      8,
    );
    branch.rotation.z = -0.7;
    for (const [i, [cx, cy, cz, scale]] of CROWN.entries()) {
      const mesh = leaves(group, i + kind, [cx, cy, cz]);
      mesh.scale.setScalar(scale);
      mesh.rotation.y = i * 1.3 + kind;
    }
  };

  return { shrub, tree };
}
