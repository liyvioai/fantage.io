import {
  BoxGeometry,
  CircleGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  type Object3D,
  SphereGeometry,
  TorusGeometry,
} from "three";
import type { Kit } from "./kit";
import type { Vec3 } from "./math";

/** The hole in the machine room floor that coins drop through: x and z. */
export const CHUTE = [2.3, 2.62] as const;

const COLUMNS = 23;
const ROWS = 5;

function buildDepositBoxes({ mats }: Kit, island: Object3D) {
  const count = COLUMNS * ROWS;
  const boxes = new InstancedMesh(
    new BoxGeometry(0.2, 0.135, 0.03),
    mats.depositBox,
    count,
  );
  const knobs = new InstancedMesh(
    new SphereGeometry(0.013, 6, 4),
    mats.gold,
    count,
  );
  const place = new Matrix4();
  for (let i = 0; i < count; i++) {
    const x = -2.08 + (i % COLUMNS) * 0.235;
    const y = -4.16 + Math.floor(i / COLUMNS) * 0.16;
    boxes.setMatrixAt(i, place.makeTranslation(x, y, 1.232));
    knobs.setMatrixAt(i, place.makeTranslation(x + 0.065, y, 1.25));
  }
  boxes.receiveShadow = true;
  island.add(boxes, knobs);
}

/** The heavy round door, standing open. */
function buildDoor({ rounded, cylinder, sphere, mats }: Kit, island: Object3D) {
  const { metal, steel, chrome, dark } = mats;
  const ring = (
    parent: Object3D,
    [radius, thickness, tubular]: Vec3,
    [x, y, z]: Vec3,
  ) => {
    const mesh = new Mesh(
      new TorusGeometry(radius, thickness, 10, tubular),
      metal,
    );
    mesh.position.set(x, y, z);
    parent.add(mesh);
  };

  ring(island, [0.44, 0.06, 56], [-2.75, -3.78, 1.25]);
  const opening = new Mesh(new CircleGeometry(0.42, 44), dark);
  opening.position.set(-2.75, -3.78, 1.222);
  island.add(opening);

  const hinge = new Group();
  hinge.position.set(-3.19, -3.78, 1.3);
  hinge.rotation.y = -0.7;
  island.add(hinge);
  const door = new Group();
  door.position.set(0.44, 0, 0);
  hinge.add(door);

  const disc = cylinder(door, steel, [0.42, 0.42, 0.12], [0, 0, 0], 48);
  disc.rotation.x = Math.PI / 2;
  const hub = cylinder(door, metal, [0.09, 0.09, 0.07], [0, 0, 0.09], 20);
  hub.rotation.x = Math.PI / 2;
  ring(door, [0.42, 0.026, 56], [0, 0, 0.06]);
  ring(door, [0.3, 0.014, 48], [0, 0, 0.062]);
  for (let k = 0; k < 3; k++) {
    const spoke = rounded(
      door,
      metal,
      [0.44, 0.028, 0.028],
      [0, 0, 0.12],
      0.012,
    );
    spoke.rotation.z = (k * Math.PI) / 3;
  }
  for (let k = 0; k < 12; k++) {
    const angle = (k / 12) * Math.PI * 2;
    const [x, y] = [Math.cos(angle) * 0.36, Math.sin(angle) * 0.36];
    sphere(door, metal, 0.018, [x, y, 0.065], 8, 6);
  }
  for (let k = 0; k < 6; k++) {
    const angle = (k / 6) * Math.PI * 2 + 0.3;
    const [x, y] = [Math.cos(angle) * 0.43, Math.sin(angle) * 0.43];
    const bolt = cylinder(door, chrome, [0.022, 0.022, 0.09], [x, y, 0], 10);
    bolt.rotation.z = angle - Math.PI / 2;
  }
}

/** Warm brass light, a polished floor and a wall of deposit boxes. */
export function buildVaultRoom(kit: Kit, island: Object3D) {
  const { rounded, cylinder, panel, glow, mats } = kit;
  const { vaultWall, vaultFloor, graphite, goldStrip, metal, dark } = mats;
  const quarter = Math.PI / 2;
  panel(island, vaultFloor, [6.98, 1.8], [0, -4.297, 2.09], [-quarter, 0]);
  panel(island, graphite, [6.98, 1.8], [0, -3.285, 2.09], [quarter, 0]);
  panel(island, vaultWall, [6.98, 1.02], [0, -3.79, 1.215]);
  rounded(island, goldStrip, [6.86, 0.035, 0.04], [0, -4.28, 1.25], 0.015);
  rounded(island, goldStrip, [6.8, 0.03, 0.06], [0, -3.31, 2.78], 0.012);
  for (const side of [-1, 1]) {
    panel(
      island,
      vaultWall,
      [1.8, 1.02],
      [side * 3.485, -3.79, 2.09],
      [0, -side * quarter],
    );
    rounded(
      island,
      goldStrip,
      [0.05, 0.92, 0.05],
      [side * 3.43, -3.79, 2.93],
      0.02,
    );
  }
  buildDepositBoxes(kit, island);
  buildDoor(kit, island);

  const [x, z] = CHUTE;
  const rim = new Mesh(new TorusGeometry(0.19, 0.03, 10, 40), metal);
  rim.rotation.x = -quarter;
  rim.position.set(x, -2.7, z);
  const hole = new Mesh(new CircleGeometry(0.18, 32), dark);
  hole.rotation.x = -quarter;
  hole.position.set(x, -2.708, z);
  island.add(rim, hole);
  cylinder(island, metal, [0.13, 0.13, 0.12], [x, -3.34, z], 24);

  const above = glow("#FFCF80", 0.8, 0);
  above.position.set(x, -2.6, z);
  const below = glow("#FFCF80", 0.7, 0);
  below.position.set(x, -3.42, z);
  island.add(above, below);
  return { chuteGlow: above, exitGlow: below };
}
