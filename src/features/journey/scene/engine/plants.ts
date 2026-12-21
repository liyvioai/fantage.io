import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  type Object3D,
  Vector3,
} from "three";
import type { Builders } from "./builders";
import { pick, type Vec3 } from "./math";

const LEAVES = 210;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/**
 * A ball of leaves. Each one is a small rhombus that points away from the
 * middle, seen from both sides. `uv` holds its shade, and how far out it is:
 * the `leaf` pattern in surfaces.ts reads both.
 */
function clump(seed: number) {
  let state = seed;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  const positions: number[] = [];
  const normals: number[] = [];
  const data: number[] = [];
  const index: number[] = [];
  const out = new Vector3();
  const tip = new Vector3();
  const side = new Vector3();

  for (let i = 0; i < LEAVES; i++) {
    const y = 1 - (2 * (i + 0.5)) / LEAVES;
    const ring = Math.sqrt(1 - y * y);
    const angle = i * GOLDEN;
    out.set(Math.cos(angle) * ring, y, Math.sin(angle) * ring);
    // Three layers, so there is always a leaf behind a gap.
    const depth = [1, 0.8, 0.58][i % 3] ?? 1;
    const radius = depth * (0.88 + 0.2 * random());
    tip
      .set(random() - 0.5, random() - 0.7, random() - 0.5)
      .addScaledVector(out, 0.35)
      .normalize();
    side.crossVectors(tip, out).normalize();
    const length = 0.24 + 0.16 * random();
    const width = length * 0.42;
    const shade = random();
    const light = depth * (0.72 + 0.28 * y);
    const first = positions.length / 3;
    for (const [along, across] of [
      [-0.5, 0],
      [0.05, -1],
      [0.05, 1],
      [0.6, 0],
    ] as const) {
      positions.push(
        out.x * radius + tip.x * length * along + side.x * width * across,
        (out.y * radius + tip.y * length * along + side.y * width * across) *
          0.92,
        out.z * radius + tip.z * length * along + side.z * width * across,
      );
      normals.push(out.x, out.y, out.z);
      data.push(shade, light);
    }
    const [a, b, c, d] = [first, first + 1, first + 2, first + 3];
    index.push(a, b, c, b, d, c, a, c, b, b, c, d);
  }

  const geometry = new BufferGeometry();
  const attribute = (values: number[], size: number) =>
    new BufferAttribute(new Float32Array(values), size);
  geometry.setAttribute("position", attribute(positions, 3));
  geometry.setAttribute("normal", attribute(normals, 3));
  geometry.setAttribute("uv", attribute(data, 2));
  geometry.setIndex(index);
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
  const clumps = [clump(13), clump(41), clump(77)];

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
