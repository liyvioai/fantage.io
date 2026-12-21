import {
  BoxGeometry,
  CatmullRomCurve3,
  DodecahedronGeometry,
  Mesh,
  type Object3D,
  TubeGeometry,
  Vector3,
} from "three";
import type { Kit } from "./kit";
import type { Vec3 } from "./math";

/** Position, size and flatness of the boulders under the island. */
const BOULDERS: readonly (readonly [Vec3, number, number])[] = [
  [[3.5, -4.92, 2.5], 0.4, 0.7],
  [[-3.35, -4.95, 2.45], 0.34, 0.75],
  [[3.68, -4.95, -0.6], 0.32, 0.8],
  [[1.25, -5.12, 2.45], 0.26, 0.7],
  [[-1.6, -5.1, 2.5], 0.22, 0.8],
  [[3.7, -4.9, 1.2], 0.22, 0.8],
];

/** Where roots hang from the bottom edge: x and z. */
const ROOTS = [
  [-3.1, 2.93],
  [-2.2, 2.97],
  [-0.7, 2.95],
  [0.6, 2.97],
  [2.0, 2.94],
  [2.9, 2.97],
  [3.97, 1.9],
  [3.95, 0.5],
  [3.97, -0.9],
  [3.94, -2.1],
] as const;

/** The rock under the block: a box whose lower rows are pulled in and bent. */
function keelGeometry() {
  const geometry = new BoxGeometry(7.5, 0.5, 5.5, 20, 3, 15);
  const positions = geometry.getAttribute("position");
  /** Corners are shared by up to three faces and must move together. */
  const moved = new Map<string, Vec3>();
  const jitter = () => Math.random() - 0.5;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const key = [x, y, z].map((value) => value.toFixed(2)).join();
    let point = moved.get(key);
    if (!point) {
      const depth = (0.25 - y) / 0.5;
      const bump =
        Math.sin(x * 2.3 + z * 1.1) * 0.5 +
        Math.sin(x * 5.1 - z * 3.7) * 0.3 +
        jitter() * 0.4;
      const pull = 1 - depth * (0.1 + 0.06 * bump);
      const shift = jitter() * 0.05 * depth;
      const drop = depth * (0.08 + 0.12 * (bump + 0.6));
      const rough = depth > 0 ? jitter() * 0.05 : 0;
      point = [x * pull + shift, y - drop + rough, z * pull + shift];
      moved.set(key, point);
    }
    const [px, py, pz] = point;
    positions.setXYZ(i, px, py, pz);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** The block, cut open like an architect's section, with rock underneath. */
export function buildIsland({ block, mats }: Kit, island: Object3D) {
  const { plaza, earth, concrete, grass, rock, root } = mats;
  block(island, plaza, [8, 0.16, 6], [0, -0.08, 0]);
  block(island, earth, [8, 0.26, 6], [0, -0.29, 0]);
  block(island, concrete, [7.34, 0.24, 5.67], [0, -0.54, 0.165]);
  block(island, earth, [7.34, 4.36, 0.33], [0, -2.6, -2.835]);
  block(island, concrete, [7.34, 0.56, 5.67], [0, -3, 0.165]);
  block(island, earth, [7.34, 1.22, 3.88], [0, -3.89, -0.73]);
  block(island, concrete, [7.34, 0.2, 1.79], [0, -4.4, 2.105]);
  block(island, earth, [7.34, 0.28, 5.67], [0, -4.64, 0.165]);
  for (const side of [-1, 1]) {
    block(island, earth, [0.33, 4.36, 6], [side * 3.835, -2.6, 0]);
    block(island, concrete, [0.18, 2.055, 5.67], [side * 3.58, -1.6875, 0.165]);
    block(island, concrete, [0.18, 1.02, 1.79], [side * 3.58, -3.79, 2.105]);
  }
  block(island, grass, [1.32, 0.04, 4.1], [-3.34, 0.02, -0.95]);
  block(island, grass, [1.39, 0.04, 4.1], [3.325, 0.02, -0.95]);

  const keel = new Mesh(keelGeometry(), rock);
  keel.position.set(0.05, -4.99, -0.1);
  keel.castShadow = true;
  keel.receiveShadow = true;
  island.add(keel);

  const boulderShape = new DodecahedronGeometry(1, 1);
  for (const [k, [position, size, flatness]] of BOULDERS.entries()) {
    const boulder = new Mesh(boulderShape, rock);
    boulder.position.set(...position);
    boulder.scale.set(size, size * flatness, size * 0.9);
    boulder.rotation.set(k, k * 2.1, k * 0.7);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    island.add(boulder);
  }

  for (const [k, [x, z]] of ROOTS.entries()) {
    const length = 0.22 + (((k * 37) % 10) / 10) * 0.42;
    const path = new CatmullRomCurve3([
      new Vector3(x, -4.74, z),
      new Vector3(x + 0.05 * Math.sin(k), -4.74 - length * 0.4, z - 0.03),
      new Vector3(x - 0.04, -4.74 - length * 0.75, z + 0.02),
      new Vector3(x + 0.03 * Math.cos(k), -4.74 - length, z),
    ]);
    const thickness = 0.011 + (k % 3) * 0.004;
    const strand = new Mesh(
      new TubeGeometry(path, 12, thickness, 5, false),
      root,
    );
    strand.castShadow = true;
    island.add(strand);
  }
}
