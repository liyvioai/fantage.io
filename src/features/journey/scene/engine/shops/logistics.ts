import { CylinderGeometry, Group, Mesh, Vector3 } from "three";
import { inCubic, outCubic, smooth, type Vec3, visibleScale } from "../math";
import type { ShopKit } from "./parts";
import type { Shop } from "./types";

/** Warehouse: loading docks, containers, a semi truck and a forklift. */
export function createWarehouse(kit: ShopKit): Shop {
  const {
    block,
    rounded,
    cylinder,
    matte,
    carPaint,
    wallFace,
    framedWindow,
    person,
    wheel,
    carLights,
    antenna,
    cornerRun,
    puff,
    mats,
  } = kit;
  const shop = new Group();
  const base = 0.08,
    H = 1.35,
    depth = 2.1,
    front = depth / 2;
  const hallX = -0.4,
    hallWidth = 2.8;
  rounded(
    shop,
    mats.concrete,
    [4.6, base, depth + 0.5],
    [-0.4, base / 2, 0.15],
    0.02,
  );
  block(shop, mats.corrugated, [hallWidth, H, depth], [hallX, base + H / 2, 0]);
  const vault = new Group();
  vault.position.set(hallX, base + H, 0);
  vault.scale.set(1, 0.4, 1);
  shop.add(vault);
  const roof = new Mesh(
    new CylinderGeometry(front + 0.06, front + 0.06, hallWidth + 0.1, 40),
    mats.corrugatedRoof,
  );
  roof.rotation.z = Math.PI / 2;
  roof.castShadow = true;
  roof.receiveShadow = true;
  vault.add(roof);
  const sky = rounded(
    shop,
    mats.cool,
    [hallWidth * 0.6, 0.03, 0.22],
    [hallX - 0.2, base + H + (front + 0.06) * 0.4 + 0.004, 0],
    0.01,
  );
  sky.castShadow = false;
  for (const [k, x] of [-1.35, -0.45, 0.45].entries()) {
    rounded(
      shop,
      mats.graphiteLight,
      [0.72, 0.88, 0.05],
      [x, base + 0.47, front + 0.01],
      0.01,
    );
    if (k === 0) {
      const opening = rounded(
        shop,
        mats.interior("#E8C79A"),
        [0.62, 0.76, 0.02],
        [x, base + 0.42, front + 0.03],
        0.005,
      );
      opening.castShadow = false;
      rounded(
        shop,
        mats.rollerDoor,
        [0.62, 0.12, 0.04],
        [x, base + 0.85, front + 0.05],
        0.005,
      );
    } else {
      rounded(
        shop,
        mats.rollerDoor,
        [0.62, 0.8, 0.03],
        [x, base + 0.44, front + 0.04],
        0.005,
      );
    }
    for (const side of [-1, 1]) {
      rounded(
        shop,
        mats.rubber,
        [0.05, 0.1, 0.05],
        [x + side * 0.27, base + 0.12, front + 0.07],
        0.01,
      );
    }
    cylinder(
      shop,
      mats.yellow,
      [0.028, 0.028, 0.3],
      [x - 0.42, base + 0.15, front + 0.24],
      8,
    );
  }
  rounded(
    shop,
    mats.graphiteLight,
    [2.5, 0.04, 0.42],
    [-0.45, base + 1.02, front + 0.2],
    0.01,
  );
  for (const [x, z] of [
    [-1.42, front + 0.22],
    [-1.2, front + 0.2],
  ] as const) {
    rounded(shop, mats.kraft, [0.2, 0.2, 0.2], [x, base + 0.1, z], 0.01);
  }
  const officeX = 1.42,
    officeWidth = 0.85,
    officeDepth = 1.2,
    officeHeight = 1.85,
    officeZ = front - officeDepth / 2 + 0.1;
  block(
    shop,
    mats.black,
    [officeWidth, officeHeight, officeDepth],
    [officeX, base + officeHeight / 2, officeZ],
  );
  const officeFront = wallFace(
    shop,
    [officeX, 0, officeZ + officeDepth / 2],
    0,
  );
  framedWindow(
    officeFront,
    mats.window,
    mats.bronze,
    [0, base + 0.52],
    [officeWidth - 0.16, 0.58],
    0.03,
  );
  framedWindow(
    officeFront,
    mats.window,
    mats.bronze,
    [0, base + 1.38],
    [officeWidth - 0.16, 0.58],
    0.03,
  );
  const officeSide = wallFace(
    shop,
    [officeX + officeWidth / 2, 0, officeZ],
    Math.PI / 2,
  );
  framedWindow(
    officeSide,
    mats.window,
    mats.bronze,
    [0, base + 0.52],
    [officeDepth - 0.2, 0.58],
    0.03,
  );
  framedWindow(
    officeSide,
    mats.window,
    mats.bronze,
    [0, base + 1.38],
    [officeDepth - 0.2, 0.58],
    0.03,
  );
  rounded(
    shop,
    mats.bronze,
    [officeWidth + 0.06, 0.05, officeDepth + 0.06],
    [officeX, base + officeHeight + 0.025, officeZ],
    0.012,
  );
  const container = (position: Vec3, color: string) => {
    const c = new Group();
    c.position.set(...position);
    shop.add(c);
    block(c, mats.container(color), [0.44, 0.44, 1.15], [0, 0.22, 0]);
    for (const x of [-0.1, 0.1]) {
      rounded(c, mats.steel, [0.014, 0.4, 0.014], [x, 0.22, 0.578], 0.004);
    }
  };
  container([-2.38, base, -0.55], "#8E3B2E");
  container([-2.38, base, 0.62], "#2F6F73");
  container([-2.38, base + 0.44, 0], "#2E3F5E");
  // semi truck at the curb
  const truck = new Group();
  truck.position.set(0.55, 0.02, 3.48);
  shop.add(truck);
  rounded(
    truck,
    matte("#D8D6D0", 0.55),
    [1.45, 0.46, 0.42],
    [-0.3, 0.38, 0],
    0.03,
  );
  rounded(truck, mats.dark, [1.45, 0.05, 0.36], [-0.3, 0.13, 0], 0.01);
  rounded(
    truck,
    carPaint("#2E4766"),
    [0.36, 0.38, 0.42],
    [0.66, 0.31, 0],
    0.06,
  );
  rounded(truck, mats.glassDark, [0.06, 0.16, 0.38], [0.83, 0.38, 0], 0.02);
  rounded(truck, mats.chrome, [0.03, 0.12, 0.3], [0.845, 0.2, 0], 0.01);
  cylinder(truck, mats.chrome, [0.014, 0.014, 0.32], [0.5, 0.56, 0.17], 6);
  for (const x of [-0.9, -0.72, 0.68]) {
    for (const z of [-0.18, 0.18]) {
      wheel(truck, x, z, 0.075, 0.06);
    }
  }
  carLights(truck, {
    front: 0.85,
    back: -1.03,
    height: 0.17,
    sides: [-0.15, 0.15],
  });
  // forklift with a pallet
  const fork = new Group();
  shop.add(fork);
  rounded(fork, mats.yellow, [0.26, 0.12, 0.17], [0, 0.13, 0], 0.03);
  rounded(fork, mats.dark, [0.07, 0.11, 0.17], [-0.13, 0.19, 0], 0.02);
  for (const side of [-1, 1]) {
    cylinder(
      fork,
      mats.dark,
      [0.007, 0.007, 0.26],
      [-0.03, 0.32, side * 0.07],
      6,
    );
    rounded(
      fork,
      mats.dark,
      [0.022, 0.36, 0.022],
      [0.14, 0.23, side * 0.05],
      0.005,
    );
    rounded(
      fork,
      mats.dark,
      [0.22, 0.012, 0.025],
      [0.26, 0.05, side * 0.05],
      0.004,
    );
  }
  rounded(fork, mats.dark, [0.16, 0.012, 0.17], [-0.03, 0.45, 0], 0.004);
  for (const x of [-0.08, 0.09]) {
    for (const z of [0.08, -0.08]) wheel(fork, x, z, 0.045, 0.035);
  }
  const driver = person(fork, [-0.04, 0.08, 0], "#E06A2C", {
    seated: true,
    ry: Math.PI / 2,
    hat: "hard",
  });
  for (const a of driver.arms) {
    a.rotation.x = -0.9;
  }
  const load = new Group();
  load.position.set(0.26, 0.07, 0);
  fork.add(load);
  rounded(load, mats.wood, [0.22, 0.03, 0.2], [0, 0, 0], 0.005);
  rounded(load, mats.kraft, [0.18, 0.16, 0.16], [0, 0.095, 0], 0.01);
  const dock = new Vector3(-1.35, base, front + 0.5);
  const curb = new Vector3(-0.75, 0.045, 2.6);
  fork.rotation.y = Math.atan2(-(curb.z - dock.z), curb.x - dock.x);
  person(shop, [-0.95, base, front + 0.32], "#D7E13A", {
    hat: "hard",
    ry: 0.5,
    pants: "#2B3A55",
  });
  person(shop, [0.15, base, front + 0.62], "#E06A2C", {
    hat: "hard",
    ry: -0.7,
    pants: "#2B3A55",
  });
  for (const [x, z] of [
    [0.1, front + 0.32],
    [0.38, front + 0.3],
  ] as const) {
    rounded(shop, mats.wood, [0.24, 0.03, 0.22], [x, base + 0.015, z], 0.005);
    rounded(shop, mats.kraft, [0.2, 0.18, 0.18], [x, base + 0.12, z], 0.01);
  }
  const mast = antenna(shop, [
    officeX - 0.15,
    base + officeHeight + 0.05,
    officeZ - 0.2,
  ]);
  const run = cornerRun(
    shop,
    officeX - officeWidth / 2 - 0.03,
    officeZ + officeDepth / 2 + 0.03,
    base + officeHeight + 0.05,
  );
  let driveT = -99;
  return {
    group: shop,
    antenna: mast,
    run,
    door: new Vector3(officeX, 0.45, officeZ + officeDepth / 2 + 0.3),
    light: "#FFD9A8",
    lightStrength: 1,
    chimneys: [],
    exit: null,
    rigid: [truck, fork, load],
    posed: [],
    onSale(time: number) {
      if (time - driveT > 4.6) driveT = time;
    },
    reset() {
      driveT = -99;
    },
    animate(time: number, still: boolean) {
      const c = still ? 0.5 : ((time % 7) + 7) % 7;
      let k = 0;
      if (c < 2.6) k = smooth(c / 2.6);
      else if (c < 3.4) k = 1;
      else if (c < 6.0) k = 1 - smooth((c - 3.4) / 2.6);
      fork.position.lerpVectors(dock, curb, k);
      load.visible = c < 3.0 || c > 6.4;
      const u = (time - driveT) / 4.4;
      if (u >= 0 && u < 1 && !still) {
        if (u < 0.42) {
          truck.position.x = 0.55 + inCubic(u / 0.42) * 3.6;
          truck.scale.setScalar(visibleScale(1 - smooth((u - 0.3) / 0.12)));
          if (u < 0.3 && Math.random() < 0.3)
            puff(truck.position.x + 0.5, 0.6, 3.65, time, {
              life: 1.2,
              size: 0.18,
              rise: 0.3,
              driftX: -0.3,
              opacity: 0.35,
              color: "#6F7477",
            });
        } else if (u < 0.55) {
          truck.scale.setScalar(0.001);
          truck.position.x = -3.95;
        } else {
          truck.position.x = -3.95 + outCubic((u - 0.55) / 0.45) * 4.5;
          truck.scale.setScalar(visibleScale(smooth((u - 0.55) / 0.1)));
        }
      } else {
        truck.position.x = 0.55;
        truck.scale.setScalar(1);
      }
    },
  };
}
