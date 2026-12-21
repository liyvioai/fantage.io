import { Group, Mesh, TorusGeometry, Vector3 } from "three";
import type { Person } from "../people";
import type { ShopKit } from "./parts";
import type { Shop } from "./types";

/** Gym: glass front, runners on treadmills, a giant dumbbell on the roof. */
export function createGym(kit: ShopKit): Shop {
  const {
    block,
    rounded,
    cylinder,
    sphere,
    matte,
    wallFace,
    framedWindow,
    person,
    antenna,
    cornerRun,
    plinth,
    glassPane,
    mats,
  } = kit;
  const shop = new Group();
  const width = 3.4,
    depth = 1.9,
    ground = 1.3,
    upper = 0.85,
    front = depth / 2,
    base = 0.1;
  const upperY = base + ground,
    top = upperY + upper,
    roof = top + 0.06;
  plinth(shop, width, depth, mats.concrete);
  block(
    shop,
    mats.black,
    [width, ground, depth * 0.55],
    [0, base + ground / 2, -depth * 0.225],
  );
  block(
    shop,
    mats.black,
    [0.14, ground, depth],
    [-width / 2 + 0.07, base + ground / 2, 0],
  );
  block(
    shop,
    mats.black,
    [0.14, ground, depth],
    [width / 2 - 0.07, base + ground / 2, 0],
  );
  block(shop, mats.black, [width, upper, depth], [0, upperY + upper / 2, 0]);
  const frontWall = wallFace(shop, [0, 0, front], 0);
  for (const x of [-1.2, -0.4, 0.4, 1.2]) {
    framedWindow(
      frontWall,
      mats.studio,
      mats.bronze,
      [x, upperY + upper / 2],
      [0.64, 0.44],
      0.035,
    );
  }
  const sideWall = wallFace(shop, [width / 2, 0, 0], Math.PI / 2);
  for (const x of [-0.42, 0.42]) {
    framedWindow(
      sideWall,
      mats.studio,
      mats.bronze,
      [x, upperY + upper / 2],
      [0.64, 0.44],
      0.035,
    );
  }
  rounded(
    shop,
    mats.bronze,
    [width + 0.1, 0.06, depth + 0.1],
    [0, top + 0.03, 0],
    0.012,
  );
  const glassZ = front - 0.07;
  rounded(
    shop,
    mats.interior("#8FA2BB"),
    [width - 0.28, ground - 0.04, 0.03],
    [0, base + ground / 2, depth * 0.05 + 0.02],
    0.01,
  );
  block(
    shop,
    mats.rubber,
    [width - 0.28, 0.02, glassZ - 0.08],
    [0, base + 0.01, (glassZ + 0.08) / 2],
  );
  glassPane(
    shop,
    [width - 0.28, ground - 0.06],
    [0, base + ground / 2, glassZ],
  );
  const bay = (width - 0.28) / 4;
  for (let k = 0; k <= 4; k++)
    rounded(
      shop,
      mats.black,
      [0.04, ground, 0.07],
      [-width / 2 + 0.14 + k * bay, base + ground / 2, glassZ + 0.02],
      0.01,
    );
  rounded(
    shop,
    mats.black,
    [width - 0.26, 0.05, 0.07],
    [0, base + ground - 0.025, glassZ + 0.02],
    0.01,
  );
  rounded(
    shop,
    mats.black,
    [width - 0.26, 0.08, 0.07],
    [0, base + 0.04, glassZ + 0.02],
    0.01,
  );
  const doorX = -width / 2 + 0.14 + 3.5 * bay;
  rounded(
    shop,
    mats.black,
    [0.04, 0.82, 0.07],
    [doorX - 0.22, base + 0.41, glassZ + 0.04],
    0.01,
  );
  rounded(
    shop,
    mats.black,
    [0.04, 0.82, 0.07],
    [doorX + 0.22, base + 0.41, glassZ + 0.04],
    0.01,
  );
  rounded(
    shop,
    mats.black,
    [0.48, 0.04, 0.07],
    [doorX, base + 0.84, glassZ + 0.04],
    0.01,
  );
  for (const z of [0.3, 0.62]) {
    const s = rounded(
      shop,
      mats.cool,
      [width - 0.5, 0.02, 0.04],
      [0, upperY - 0.03, z],
      0.008,
    );
    s.castShadow = false;
  }
  const runners: Person[] = [];
  for (const [x, shirt] of [
    [-1.25, "#B4532A"],
    [-0.82, "#34404B"],
    [-0.39, "#6E7F5C"],
  ] as const) {
    rounded(shop, mats.dark, [0.17, 0.05, 0.36], [x, base + 0.045, 0.5], 0.01);
    rounded(
      shop,
      mats.rubber,
      [0.15, 0.012, 0.32],
      [x, base + 0.075, 0.5],
      0.004,
    );
    for (const side of [-1, 1]) {
      rounded(
        shop,
        mats.steel,
        [0.016, 0.3, 0.016],
        [x + side * 0.075, base + 0.22, 0.67],
        0.004,
      );
    }
    rounded(shop, mats.dark, [0.17, 0.07, 0.04], [x, base + 0.38, 0.67], 0.01);
    runners.push(
      person(shop, [x, base + 0.08, 0.47], shirt, {
        pants: "#1E2124",
      }),
    );
  }
  const bagPivot = new Group();
  bagPivot.position.set(0.42, base + ground - 0.06, 0.52);
  shop.add(bagPivot);
  cylinder(bagPivot, mats.steel, [0.004, 0.004, 0.3], [0, -0.15, 0], 4);
  cylinder(
    bagPivot,
    matte("#5C1F1C", 0.55),
    [0.075, 0.075, 0.36],
    [0, -0.48, 0],
    18,
  );
  const boxer = person(shop, [0.62, base, 0.52], "#2B2F36", {
    ry: -Math.PI / 2,
    pants: "#1E2124",
  });
  rounded(shop, mats.dark, [0.7, 0.04, 0.14], [-0.05, base + 0.3, 0.2], 0.01);
  for (const x of [-0.3, -0.15, 0.0, 0.15]) {
    const d2 = cylinder(
      shop,
      mats.steel,
      [0.025, 0.025, 0.09],
      [x, base + 0.345, 0.2],
      10,
    );
    d2.rotation.z = Math.PI / 2;
  }
  const dumbbell = new Group();
  dumbbell.position.set(0.05, roof + 0.44, -0.1);
  dumbbell.rotation.y = -0.16;
  shop.add(dumbbell);
  const bar = cylinder(dumbbell, mats.chrome, [0.05, 0.05, 1.5], [0, 0, 0], 14);
  bar.rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) {
    const p1 = cylinder(
      dumbbell,
      mats.black,
      [0.34, 0.34, 0.15],
      [side * 0.5, 0, 0],
      32,
    );
    p1.rotation.z = Math.PI / 2;
    const p2 = cylinder(
      dumbbell,
      mats.black,
      [0.26, 0.26, 0.11],
      [side * 0.64, 0, 0],
      28,
    );
    p2.rotation.z = Math.PI / 2;
    const ring = new Mesh(new TorusGeometry(0.34, 0.016, 8, 40), mats.haloCool);
    ring.position.set(side * 0.575, 0, 0);
    ring.rotation.y = Math.PI / 2;
    dumbbell.add(ring);
    rounded(
      dumbbell,
      mats.charcoal,
      [0.09, 0.42, 0.09],
      [side * 0.3, -0.3, 0],
      0.02,
    );
  }
  for (const [x, z] of [
    [-0.95, front + 0.34],
    [-0.78, front + 0.38],
  ] as const) {
    sphere(shop, mats.black, 0.06, [x, 0.06, z], 12, 8);
    const handle = new Mesh(
      new TorusGeometry(0.035, 0.01, 6, 14, Math.PI),
      mats.black,
    );
    handle.position.set(x, 0.11, z);
    shop.add(handle);
  }
  const bike = new Group();
  bike.position.set(-0.3, 0, front + 0.45);
  bike.rotation.y = 0.15;
  shop.add(bike);
  for (const x of [-0.13, 0.13]) {
    const wheel = new Mesh(new TorusGeometry(0.075, 0.008, 6, 22), mats.dark);
    wheel.position.set(x, 0.08, 0);
    bike.add(wheel);
  }
  const topTube = rounded(
    bike,
    mats.teal,
    [0.2, 0.012, 0.012],
    [0, 0.14, 0],
    0.004,
  );
  topTube.rotation.z = 0.1;
  const downTube = rounded(
    bike,
    mats.teal,
    [0.15, 0.012, 0.012],
    [-0.07, 0.11, 0],
    0.004,
  );
  downTube.rotation.z = -0.9;
  rounded(bike, mats.dark, [0.05, 0.012, 0.03], [-0.06, 0.2, 0], 0.004);
  rounded(bike, mats.dark, [0.012, 0.012, 0.09], [0.12, 0.21, 0], 0.004);
  const mast = antenna(shop, [-1.25, roof, -0.55]);
  const run = cornerRun(shop, -width / 2 - 0.06, front + 0.08, roof);

  return {
    group: shop,
    antenna: mast,
    run,
    door: new Vector3(doorX, 0.45, front + 0.3),
    light: "#DCE8FF",
    lightStrength: 0.7,
    chimneys: [],
    exit: "jog",
    rigid: [bagPivot],
    posed: [boxer.group, ...runners.map((runner) => runner.group)],
    onSale() {},
    reset() {},
    animate(time: number, still: boolean) {
      for (const [k, runner] of runners.entries()) {
        const phase = time * 11 + k * 1.7;
        const swing = still ? 0 : Math.sin(phase);
        runner.legs[0].rotation.x = swing * 0.7;
        runner.legs[1].rotation.x = -swing * 0.7;
        runner.arms[0].rotation.x = -swing * 0.6 - 0.25;
        runner.arms[1].rotation.x = swing * 0.6 - 0.25;
        runner.group.position.y = base + 0.08 + Math.abs(swing) * 0.018;
      }
      const hit = ((time % 0.95) + 0.95) % 0.95;
      bagPivot.rotation.z = still
        ? 0
        : -0.22 * Math.exp(-hit * 3) * Math.sin(hit * 9);
      boxer.arms[1].rotation.x =
        -0.9 -
        (!still && hit < 0.16 ? 0.7 * Math.sin((hit / 0.16) * Math.PI) : 0);
      boxer.arms[0].rotation.x = -1.0;
    },
  };
}
