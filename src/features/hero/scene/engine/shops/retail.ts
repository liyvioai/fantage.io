import { CylinderGeometry, Group, Mesh, TorusGeometry, Vector3 } from "three";
import { pick } from "../math";
import type { ShopKit } from "./parts";
import type { Shop } from "./types";

/** Folded clothes on the shelves. */
const FOLDED = ["#C9A27E", "#34404B", "#B4532A", "#E8DECB"];

/** Fashion boutique: limestone, lit mannequins, giant shopping bags on the roof. */
export function createBoutique(kit: ShopKit): Shop {
  const {
    block,
    rounded,
    cylinder,
    sphere,
    matte,
    wallFace,
    framedWindow,
    coneMaterial,
    person,
    shrub,
    antenna,
    cornerRun,
    plinth,
    glassPane,
    mats,
  } = kit;
  const shop = new Group();
  const width = 3.4,
    depth = 1.9,
    ground = 1.28,
    upper = 0.8,
    front = depth / 2,
    base = 0.1;
  const upperY = base + ground,
    top = upperY + upper,
    roof = top + 0.06;
  plinth(shop, width, depth);
  block(
    shop,
    mats.stone,
    [width, ground, depth * 0.55],
    [0, base + ground / 2, -depth * 0.225],
  );
  block(
    shop,
    mats.black,
    [0.16, ground, depth],
    [-width / 2 + 0.08, base + ground / 2, 0],
  );
  block(
    shop,
    mats.black,
    [0.16, ground, depth],
    [width / 2 - 0.08, base + ground / 2, 0],
  );
  block(shop, mats.stone, [width, upper, depth], [0, upperY + upper / 2, 0]);
  rounded(
    shop,
    mats.black,
    [width + 0.1, 0.07, depth + 0.1],
    [0, upperY + 0.02, 0],
    0.015,
  );
  rounded(
    shop,
    mats.black,
    [width + 0.12, 0.06, depth + 0.12],
    [0, top + 0.03, 0],
    0.015,
  );
  const glassZ = front - 0.07;
  rounded(
    shop,
    mats.interior("#E8C496"),
    [width - 0.32, ground - 0.04, 0.03],
    [0, base + ground / 2, depth * 0.05 + 0.02],
    0.01,
  );
  block(
    shop,
    mats.oak,
    [width - 0.32, 0.02, glassZ - 0.08],
    [0, base + 0.01, (glassZ + 0.08) / 2],
  );
  glassPane(
    shop,
    [width - 0.32, ground - 0.06],
    [0, base + ground / 2, glassZ],
  );
  for (const x of [-width / 2 + 0.16, -0.34, 0.34, width / 2 - 0.16]) {
    rounded(
      shop,
      mats.black,
      [0.05, ground, 0.08],
      [x, base + ground / 2, glassZ + 0.02],
      0.01,
    );
  }
  rounded(
    shop,
    mats.black,
    [width - 0.3, 0.05, 0.08],
    [0, base + ground - 0.025, glassZ + 0.02],
    0.01,
  );
  rounded(
    shop,
    mats.black,
    [width - 0.3, 0.12, 0.08],
    [0, base + 0.06, glassZ + 0.02],
    0.01,
  );
  rounded(
    shop,
    mats.black,
    [0.68, 0.05, 0.08],
    [0, base + 0.86, glassZ + 0.02],
    0.01,
  );
  cylinder(
    shop,
    mats.metal,
    [0.01, 0.01, 0.3],
    [0.09, base + 0.46, glassZ + 0.08],
    6,
  );
  for (const x of [-0.94, 0.94]) {
    rounded(
      shop,
      mats.white,
      [1.1, 0.12, 0.42],
      [x, base + 0.06, glassZ - 0.24],
      0.02,
    );
  }
  const mannequins: { figure: Group; facing: number }[] = [];
  const mannequin = (x: number, z: number, dress: string, ry: number) => {
    const m = new Group();
    m.position.set(x, base + 0.12, z);
    m.rotation.y = ry;
    m.scale.setScalar(0.66);
    shop.add(m);
    cylinder(m, mats.chrome, [0.008, 0.008, 0.12], [0, 0.06, 0], 6);
    cylinder(m, matte(dress, 0.75), [0.045, 0.11, 0.26], [0, 0.25, 0], 18);
    cylinder(m, matte(dress, 0.75), [0.05, 0.045, 0.16], [0, 0.46, 0], 14);
    sphere(m, matte(dress, 0.75), 0.05, [0, 0.54, 0], 12, 8);
    cylinder(m, mats.mannequin, [0.016, 0.016, 0.05], [0, 0.6, 0], 8);
    sphere(m, mats.mannequin, 0.042, [0, 0.66, 0], 14, 10);
    for (const side of [-1, 1]) {
      const a = cylinder(
        m,
        mats.mannequin,
        [0.014, 0.012, 0.2],
        [side * 0.066, 0.43, 0],
        6,
      );
      a.rotation.z = side * 0.14;
    }
    mannequins.push({ figure: m, facing: ry });
  };
  mannequin(-1.22, glassZ - 0.22, "#7A2B25", 0.3);
  mannequin(-0.68, glassZ - 0.26, "#D9D2C3", -0.25);
  mannequin(1.2, glassZ - 0.22, "#2F4A3C", -0.2);
  const rail = cylinder(
    shop,
    mats.chrome,
    [0.008, 0.008, 0.95],
    [0.85, base + 0.76, glassZ - 0.44],
    6,
  );
  rail.rotation.z = Math.PI / 2;
  for (const x of [0.375, 1.325]) {
    cylinder(
      shop,
      mats.chrome,
      [0.006, 0.006, 0.64],
      [x, base + 0.44, glassZ - 0.44],
      6,
    );
  }
  for (const [k, color] of [
    "#C9A27E",
    "#34404B",
    "#B4532A",
    "#E8DECB",
    "#4E6A7A",
    "#6E7F5C",
  ].entries()) {
    rounded(
      shop,
      matte(color, 0.85),
      [0.11, 0.25, 0.015],
      [0.45 + k * 0.15, base + 0.6, glassZ - 0.44],
      0.008,
    );
  }
  for (const [r, y] of [0.32, 0.56, 0.8].entries()) {
    rounded(shop, mats.oak, [1.0, 0.02, 0.14], [-0.55, base + y, 0.2], 0.005);
    for (const [k, x] of [-0.91, -0.67, -0.43, -0.19].entries()) {
      rounded(
        shop,
        matte(pick(FOLDED, k + r), 0.85),
        [0.16, 0.07, 0.1],
        [x, base + y + 0.045, 0.2],
        0.01,
      );
    }
  }
  person(shop, [-0.1, base, 0.45], "#9C4F3D", { ry: -0.6 });
  for (const x of [-1.22, -0.68, 1.2]) {
    const downlight = cylinder(
      shop,
      mats.sign,
      [0.035, 0.035, 0.012],
      [x, base + ground - 0.09, glassZ - 0.22],
      12,
    );
    downlight.castShadow = false;
    const cone = new Mesh(
      new CylinderGeometry(0.03, 0.2, 0.9, 20, 1, true),
      coneMaterial("#FFF1DC", 0.09),
    );
    cone.position.set(x, base + ground - 0.54, glassZ - 0.22);
    shop.add(cone);
  }
  for (const x of [-0.94, 0.94]) {
    const a = rounded(
      shop,
      mats.black,
      [1.16, 0.025, 0.42],
      [x, upperY - 0.1, glassZ + 0.22],
      0.01,
    );
    a.rotation.x = 0.32;
  }
  const frontWall = wallFace(shop, [0, 0, front], 0);
  for (const x of [-1.2, -0.4, 0.4, 1.2]) {
    framedWindow(
      frontWall,
      mats.window,
      mats.black,
      [x, upperY + 0.42],
      [0.3, 0.44],
    );
  }
  const sideWall = wallFace(shop, [width / 2, 0, 0], Math.PI / 2);
  for (const x of [-0.45, 0.4]) {
    framedWindow(
      sideWall,
      mats.window,
      mats.black,
      [x, upperY + 0.42],
      [0.3, 0.44],
    );
  }
  const bag = (x: number, z: number, ry: number, color: string, s: number) => {
    const b = new Group();
    b.position.set(x, roof, z);
    b.rotation.y = ry;
    b.scale.setScalar(s);
    shop.add(b);
    rounded(b, matte(color, 0.85), [0.56, 0.62, 0.24], [0, 0.31, 0], 0.02);
    rounded(b, matte(color, 0.55), [0.56, 0.04, 0.246], [0, 0.56, 0], 0.01);
    for (const side of [-1, 1]) {
      const h = new Mesh(
        new TorusGeometry(0.13, 0.024, 10, 24, Math.PI),
        mats.black,
      );
      h.position.set(0, 0.62, side * 0.065);
      h.castShadow = true;
      b.add(h);
    }
  };
  bag(-0.6, front - 0.42, -0.2, "#E9E2D4", 1.0);
  bag(0.12, front - 0.55, 0.3, "#7A2B25", 0.8);
  for (const [k, x] of [-0.6, 0.6].entries()) {
    rounded(
      shop,
      mats.black,
      [0.22, 0.22, 0.22],
      [x, 0.11, front + 0.34],
      0.03,
    );
    cylinder(shop, mats.trunk, [0.012, 0.012, 0.2], [x, 0.32, front + 0.34], 6);
    shrub(shop, [x, 0.52, front + 0.34], 0.14, k);
  }
  const shopper = person(shop, [-1.05, 0, front + 0.5], "#4E6A7A", {
    ry: Math.PI + 0.25,
  });
  rounded(
    shopper.group,
    mats.kraft,
    [0.075, 0.09, 0.035],
    [0.088, 0.16, 0.01],
    0.008,
  );
  const mast = antenna(shop, [1.15, roof, -0.5]);
  const run = cornerRun(shop, -width / 2 - 0.06, front + 0.08, roof);

  return {
    group: shop,
    antenna: mast,
    run,
    door: new Vector3(0, 0.45, front + 0.3),
    light: "#FFE2BD",
    lightStrength: 1,
    chimneys: [],
    exit: "bags",
    rigid: mannequins.map(({ figure }) => figure),
    posed: [],
    onSale() {},
    reset() {},
    animate(time: number, still: boolean) {
      for (const [k, { figure, facing }] of mannequins.entries()) {
        const turn = still ? 0 : Math.sin(time * 0.45 + k * 2.1) * 0.35;
        figure.rotation.y = facing + turn;
      }
    },
  };
}
