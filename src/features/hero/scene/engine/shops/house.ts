import {
  BoxGeometry,
  CircleGeometry,
  ConeGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  type Object3D,
  Shape,
  Vector3,
} from "three";
import { EMERALD } from "../materials";
import { outBack, smooth } from "../math";
import type { ShopKit } from "./parts";
import type { Shop } from "./types";

/** Family house for sale: picket fence, driveway, an agent with two buyers. */
export function createHouse(kit: ShopKit): Shop {
  const {
    block,
    rounded,
    cylinder,
    sphere,
    matte,
    wallFace,
    framedWindow,
    person,
    car,
    antenna,
    cornerRun,
    mats,
  } = kit;
  const shop = new Group();
  const base = 0.1;
  const hx = -0.35,
    HW = 2.4,
    HD = 1.6,
    HG = 0.86,
    HU = 0.78;
  const wallTop = base + HG + HU;
  rounded(
    shop,
    mats.concrete,
    [HW + 0.12, base, HD + 0.12],
    [hx, base / 2, 0],
    0.01,
  );
  block(shop, mats.siding, [HW, HG + HU, HD], [hx, base + (HG + HU) / 2, 0]);
  rounded(
    shop,
    mats.white,
    [HW + 0.04, 0.04, HD + 0.04],
    [hx, base + HG, 0],
    0.008,
  );
  rounded(
    shop,
    mats.white,
    [HW + 0.04, 0.05, HD + 0.04],
    [hx, wallTop - 0.02, 0],
    0.008,
  );
  const rise = 0.62,
    runR = HD / 2 + 0.12;
  const slope = Math.atan2(rise, runR),
    len = Math.hypot(rise, runR) + 0.03;
  for (const side of [-1, 1]) {
    const r = block(
      shop,
      mats.shingle,
      [HW + 0.24, 0.05, len],
      [hx, wallTop + rise / 2 + 0.025, (side * runR) / 2],
    );
    r.rotation.x = side * slope;
  }
  const e = rise * (1 - HD / 2 / runR);
  const gable = new Shape();
  gable.moveTo(-HD / 2, 0);
  gable.lineTo(HD / 2, 0);
  gable.lineTo(HD / 2, e);
  gable.lineTo(0, rise);
  gable.lineTo(-HD / 2, e);
  gable.closePath();
  const gableMesh = new Mesh(
    new ExtrudeGeometry(gable, { depth: HW - 0.02, bevelEnabled: false }),
    mats.siding,
  );
  gableMesh.rotation.y = Math.PI / 2;
  gableMesh.position.set(hx - (HW - 0.02) / 2, wallTop, 0);
  gableMesh.castShadow = true;
  gableMesh.receiveShadow = true;
  shop.add(gableMesh);
  block(
    shop,
    mats.brick,
    [0.26, 0.95, 0.26],
    [hx + 0.78, wallTop + 0.35, -0.3],
  );
  rounded(
    shop,
    mats.concrete,
    [0.32, 0.05, 0.32],
    [hx + 0.78, wallTop + 0.85, -0.3],
    0.01,
  );
  const frontWall = wallFace(shop, [hx, 0, HD / 2], 0);
  const houseWindow = (f: Object3D, x: number, y: number) => {
    framedWindow(f, mats.window, mats.white, [x, y], [0.26, 0.32], 0.03);
    rounded(f, mats.white, [0.012, 0.32, 0.015], [x, y, 0.012], 0.004);
    rounded(f, mats.white, [0.26, 0.012, 0.015], [x, y, 0.012], 0.004);
    for (const side of [-1, 1]) {
      rounded(
        f,
        mats.shutter,
        [0.12, 0.36, 0.02],
        [x + side * 0.215, y, 0.02],
        0.006,
      );
    }
  };
  houseWindow(frontWall, -0.75, base + 0.45);
  houseWindow(frontWall, 0.75, base + 0.45);
  for (const x of [-0.75, 0, 0.75]) {
    houseWindow(frontWall, x, base + HG + 0.38);
  }
  const sideWall = wallFace(shop, [hx + HW / 2, 0, 0], Math.PI / 2);
  houseWindow(sideWall, -0.3, base + HG + 0.38);
  houseWindow(sideWall, 0.4, base + HG + 0.38);
  rounded(
    frontWall,
    mats.white,
    [0.3, 0.58, 0.03],
    [0, base + 0.29, 0.012],
    0.008,
  );
  rounded(
    frontWall,
    matte("#2C4F7C", 0.5),
    [0.24, 0.53, 0.035],
    [0, base + 0.265, 0.025],
    0.008,
  );
  sphere(frontWall, mats.metal, 0.013, [0.075, base + 0.27, 0.05], 6, 4);
  const pz = HD / 2;
  rounded(shop, mats.white, [0.92, 0.1, 0.42], [hx, 0.05, pz + 0.21], 0.01);
  rounded(shop, mats.concrete, [0.5, 0.05, 0.14], [hx, 0.025, pz + 0.49], 0.01);
  for (const x of [-0.38, 0.38]) {
    cylinder(
      shop,
      mats.white,
      [0.025, 0.025, 0.66],
      [hx + x, base + 0.33, pz + 0.38],
      10,
    );
  }
  const porchRoof = rounded(
    shop,
    mats.shingle,
    [1.02, 0.05, 0.5],
    [hx, base + 0.7, pz + 0.24],
    0.01,
  );
  porchRoof.rotation.x = 0.2;
  // garage, driveway, the family car
  const gx = 1.3,
    GW = 0.9,
    GD = 1.3,
    GH = 0.72,
    gz = HD / 2 - GD / 2;
  block(shop, mats.siding, [GW, GH, GD], [gx, base + GH / 2, gz]);
  rounded(
    shop,
    mats.shingle,
    [GW + 0.1, 0.05, GD + 0.1],
    [gx, base + GH + 0.025, gz],
    0.01,
  );
  block(
    shop,
    mats.garageDoor,
    [0.72, 0.56, 0.02],
    [gx, base + 0.28, HD / 2 + 0.005],
  );
  rounded(
    shop,
    mats.white,
    [0.78, 0.035, 0.03],
    [gx, base + 0.575, HD / 2 + 0.01],
    0.008,
  );
  const porchLight = sphere(
    shop,
    mats.bulb,
    0.025,
    [gx - 0.43, base + 0.48, HD / 2 + 0.04],
    8,
    6,
  );
  porchLight.castShadow = false;
  block(shop, mats.concrete, [0.78, 0.02, 1.72], [gx, 0.01, HD / 2 + 0.86]);
  const parked = car("#8A8F94", true);
  parked.position.set(gx, 0.02, 1.85);
  parked.rotation.y = -Math.PI / 2;
  shop.add(parked);
  // lawn, stepping stones, picket fence
  block(shop, mats.grass, [1.45, 0.03, 1.42], [-1.225, 0.015, 1.73]);
  block(shop, mats.grass, [1.0, 0.03, 1.42], [0.3, 0.015, 1.73]);
  for (const z of [1.36, 1.64, 1.92, 2.2, 2.46]) {
    rounded(shop, mats.stoneDark, [0.26, 0.02, 0.17], [hx, 0.035, z], 0.03);
  }
  const pickets = new InstancedMesh(
    new BoxGeometry(0.03, 0.2, 0.02),
    mats.white,
    40,
  );
  let count = 0;
  const matrix = new Matrix4();
  const fence = (x0: number, x1: number) => {
    for (let x = x0; x <= x1 + 1e-6 && count < 40; x += 0.1) {
      matrix.makeTranslation(x, 0.1, 2.44);
      pickets.setMatrixAt(count, matrix);
      count += 1;
    }
    rounded(
      shop,
      mats.white,
      [x1 - x0 + 0.06, 0.022, 0.014],
      [(x0 + x1) / 2, 0.15, 2.43],
      0.004,
    );
    rounded(
      shop,
      mats.white,
      [x1 - x0 + 0.06, 0.022, 0.014],
      [(x0 + x1) / 2, 0.07, 2.43],
      0.004,
    );
  };
  fence(-1.9, -0.58);
  fence(-0.12, 0.78);
  pickets.count = count;
  pickets.castShadow = true;
  shop.add(pickets);
  // the for-sale sign: red board with a house; it flips to emerald with a check when a deal closes
  const sign = new Group();
  sign.position.set(-1.2, 0.03, 2.02);
  sign.rotation.y = 0.3;
  shop.add(sign);
  rounded(sign, mats.white, [0.03, 0.66, 0.03], [0, 0.33, 0], 0.006);
  rounded(sign, mats.white, [0.34, 0.028, 0.028], [0.16, 0.63, 0], 0.006);
  const board = new Group();
  board.position.set(0.19, 0.615, 0);
  sign.add(board);
  for (const side of [-1, 1]) {
    cylinder(
      board,
      mats.dark,
      [0.003, 0.003, 0.05],
      [side * 0.1, -0.025, 0],
      4,
    );
  }
  rounded(
    board,
    matte("#B8432F", 0.55),
    [0.28, 0.18, 0.02],
    [0, -0.14, 0],
    0.012,
  );
  const pict = new Group();
  pict.position.set(0, -0.145, 0.012);
  board.add(pict);
  rounded(pict, mats.white, [0.075, 0.05, 0.005], [0, -0.012, 0], 0.002);
  for (const side of [-1, 1]) {
    const r = rounded(
      pict,
      mats.white,
      [0.06, 0.012, 0.005],
      [side * 0.022, 0.03, 0],
      0.002,
    );
    r.rotation.z = -side * 0.62;
  }
  rounded(board, mats.sold, [0.27, 0.17, 0.006], [0, -0.14, -0.0125], 0.003);
  const check = new Group();
  check.position.set(0, -0.14, -0.017);
  check.rotation.y = Math.PI;
  board.add(check);
  const short = rounded(
    check,
    mats.white,
    [0.045, 0.014, 0.005],
    [-0.035, -0.015, 0],
    0.002,
  );
  short.rotation.z = -0.785;
  const long = rounded(
    check,
    mats.white,
    [0.108, 0.014, 0.005],
    [0.0175, 0.0075, 0],
    0.002,
  );
  long.rotation.z = 0.785;
  // the listing pin over the roof
  const pinColor = mats.pin.color.clone();
  const pinGlow = mats.pin.emissive.clone();
  const pinY = wallTop + 1.12;
  const pin = new Group();
  pin.position.set(hx + 0.1, pinY, 0.2);
  shop.add(pin);
  sphere(pin, mats.pin, 0.13, [0, 0.12, 0], 24, 16);
  const tip = new Mesh(new ConeGeometry(0.112, 0.24, 24), mats.pin);
  tip.rotation.x = Math.PI;
  tip.position.y = -0.04;
  tip.castShadow = true;
  pin.add(tip);
  const dot = new Mesh(new CircleGeometry(0.048, 20), mats.white);
  dot.position.set(0, 0.125, 0.131);
  pin.add(dot);
  person(shop, [-0.88, 0.03, 2.18], "#2B3A55", { pants: "#2B3A55", ry: -0.5 });
  person(shop, [0.12, 0.03, 1.95], "#9C4F3D", { ry: Math.PI - 0.35 });
  person(shop, [0.3, 0.03, 2.0], "#D2C3A2", {
    ry: Math.PI + 0.25,
    hair: "#6B4A2E",
  });
  const mast = antenna(shop, [hx - 0.8, wallTop + 0.6, 0]);
  const run = cornerRun(shop, hx - HW / 2 - 0.05, HD / 2 + 0.05, wallTop);
  let soldT = -99;
  return {
    group: shop,
    antenna: mast,
    run,
    door: new Vector3(hx, 0.45, HD / 2 + 0.55),
    light: "#FFD9A8",
    lightStrength: 0.55,
    chimneys: [{ position: [hx + 0.78, wallTop + 0.92, -0.3], every: 0.36 }],
    exit: null,
    rigid: [board, pin],
    posed: [],
    onSale(time: number) {
      if (time - soldT > 3.0) soldT = time;
    },
    reset() {
      soldT = -99;
      board.rotation.y = 0;
    },
    animate(time: number, still: boolean) {
      pin.position.y = pinY + (still ? 0 : Math.sin(time * 1.6) * 0.05);
      pin.rotation.y = still ? 0 : Math.sin(time * 0.7) * 0.45;
      const u = time - soldT;
      const on = u >= 0 && u < 2.9 && !still;
      const flip =
        u < 0.45
          ? Math.PI * outBack(u / 0.45)
          : u < 2.4
            ? Math.PI
            : Math.PI * (1 - smooth((u - 2.4) / 0.5));
      board.rotation.y = on ? flip : 0;
      const glow = on
        ? Math.min(1, u / 0.3) *
          (u > 2.4 ? Math.max(0, 1 - (u - 2.4) / 0.5) : 1)
        : 0;
      mats.pin.color.copy(pinColor).lerp(EMERALD, glow);
      mats.pin.emissive.copy(pinGlow).lerp(EMERALD, glow);
      mats.pin.emissiveIntensity = 0.3 + 0.9 * glow;
      pin.scale.setScalar(
        1 + (on && u < 0.5 ? Math.sin((u / 0.5) * Math.PI) * 0.3 : 0),
      );
    },
  };
}
