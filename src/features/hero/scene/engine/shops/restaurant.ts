import {
  CatmullRomCurve3,
  CircleGeometry,
  DoubleSide,
  Group,
  Mesh,
  type Object3D,
  PlaneGeometry,
  QuadraticBezierCurve3,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { standard } from "../materials";
import { inCubic, outCubic, smooth, type Vec3, visibleScale } from "../math";
import { awningTexture, valanceTexture } from "../textures";
import type { ShopKit } from "./parts";
import type { Shop } from "./types";

/** Bistro: arched windows, striped awning, a terrace under festoon lights. */
export function createRestaurant(kit: ShopKit): Shop {
  const {
    block,
    rounded,
    cylinder,
    sphere,
    carPaint,
    wallFace,
    glow,
    person,
    shrub,
    antenna,
    cornerRun,
    plinth,
    glassPane,
    mats,
  } = kit;
  const shop = new Group();
  const width = 3.2,
    depth = 1.9,
    ground = 1.12,
    upper = 0.95,
    front = depth / 2,
    base = 0.1;
  const upperY = base + ground,
    top = upperY + upper,
    roof = top + 0.09;
  plinth(shop, width, depth);
  block(
    shop,
    mats.brick,
    [width, ground, depth * 0.55],
    [0, base + ground / 2, -depth * 0.225],
  );
  block(
    shop,
    mats.brick,
    [0.18, ground, depth],
    [-width / 2 + 0.09, base + ground / 2, 0],
  );
  block(
    shop,
    mats.brick,
    [0.18, ground, depth],
    [width / 2 - 0.09, base + ground / 2, 0],
  );
  block(shop, mats.brick, [width, upper, depth], [0, upperY + upper / 2, 0]);
  rounded(
    shop,
    mats.cream,
    [width + 0.1, 0.06, depth + 0.1],
    [0, upperY + 0.01, 0],
    0.015,
  );
  rounded(
    shop,
    mats.cream,
    [width + 0.14, 0.09, depth + 0.14],
    [0, top + 0.045, 0],
    0.02,
  );
  block(
    shop,
    mats.brick,
    [width + 0.06, 0.13, 0.06],
    [0, roof + 0.065, front + 0.03],
  );
  block(
    shop,
    mats.brick,
    [width + 0.06, 0.13, 0.06],
    [0, roof + 0.065, -front - 0.03],
  );
  block(shop, mats.brick, [0.06, 0.13, depth], [-width / 2, roof + 0.065, 0]);
  block(shop, mats.brick, [0.06, 0.13, depth], [width / 2, roof + 0.065, 0]);
  // storefront: espresso wood, warm dining room behind the glass
  const glassZ = front - 0.07;
  const bay = (width - 0.36) / 3;
  const doorX = -width / 2 + 0.18 + 2.5 * bay;
  rounded(
    shop,
    mats.interior("#FFB061"),
    [width - 0.36, ground - 0.04, 0.03],
    [0, base + ground / 2, depth * 0.05 + 0.02],
    0.01,
  );
  block(
    shop,
    mats.deck,
    [width - 0.36, 0.02, glassZ - 0.08],
    [0, base + 0.01, (glassZ + 0.08) / 2],
  );
  glassPane(
    shop,
    [width - 0.36, ground - 0.06],
    [0, base + ground / 2, glassZ],
  );
  for (let k = 0; k <= 3; k++)
    rounded(
      shop,
      mats.espresso,
      [0.05, ground, 0.08],
      [-width / 2 + 0.18 + k * bay, base + ground / 2, glassZ + 0.02],
      0.01,
    );
  rounded(
    shop,
    mats.espresso,
    [width - 0.34, 0.05, 0.08],
    [0, base + 0.88, glassZ + 0.02],
    0.01,
  );
  rounded(
    shop,
    mats.espresso,
    [width - 0.34, 0.14, 0.08],
    [0, base + 0.07, glassZ + 0.02],
    0.01,
  );
  rounded(
    shop,
    mats.espresso,
    [width - 0.34, 0.06, 0.08],
    [0, base + ground - 0.03, glassZ + 0.02],
    0.01,
  );
  rounded(
    shop,
    mats.espresso,
    [0.04, 0.78, 0.08],
    [doorX - 0.21, base + 0.39, glassZ + 0.04],
    0.01,
  );
  rounded(
    shop,
    mats.espresso,
    [0.04, 0.78, 0.08],
    [doorX + 0.21, base + 0.39, glassZ + 0.04],
    0.01,
  );
  cylinder(
    shop,
    mats.metal,
    [0.01, 0.01, 0.26],
    [doorX + 0.14, base + 0.42, glassZ + 0.09],
    6,
  );
  for (const [x, left, right] of [
    [-1, "#5A6B7D", "#B69B72"],
    [-0.1, "#9C6B4E", "#4E5D4A"],
  ] as const) {
    cylinder(shop, mats.dark, [0.003, 0.003, 0.3], [x, upperY - 0.15, 0.5], 4);
    const pendant = sphere(
      shop,
      mats.bulb,
      0.04,
      [x, upperY - 0.32, 0.5],
      10,
      8,
    );
    pendant.castShadow = false;
    cylinder(shop, mats.cream, [0.11, 0.11, 0.02], [x, base + 0.25, 0.5], 14);
    cylinder(shop, mats.black, [0.012, 0.012, 0.24], [x, base + 0.125, 0.5], 6);
    person(shop, [x - 0.17, base, 0.5], left, {
      seated: true,
      ry: Math.PI / 2,
    });
    person(shop, [x + 0.17, base, 0.5], right, {
      seated: true,
      ry: -Math.PI / 2,
    });
  }
  block(shop, mats.espresso, [0.6, 0.26, 0.2], [0.95, base + 0.13, 0.27]);
  rounded(
    shop,
    mats.cream,
    [0.64, 0.03, 0.24],
    [0.95, base + 0.275, 0.27],
    0.01,
  );
  const chef = person(shop, [0.95, base, 0.13], "#F2F0EA", { hat: "chef" });
  // striped awning with a scalloped valance
  const awning = new Group();
  awning.position.set(0, upperY - 0.05, glassZ + 0.05);
  awning.rotation.x = 0.5;
  shop.add(awning);
  const canvas = new Mesh(
    new PlaneGeometry(width - 0.3, 0.6),
    standard("#FFFFFF", 0.9, 0, { map: awningTexture(), side: DoubleSide }),
  );
  canvas.rotation.x = -Math.PI / 2;
  canvas.position.z = 0.3;
  canvas.castShadow = true;
  canvas.receiveShadow = true;
  awning.add(canvas);
  const valance = new Mesh(
    new PlaneGeometry(width - 0.3, 0.13),
    standard("#FFFFFF", 0.9, 0, {
      map: valanceTexture(),
      side: DoubleSide,
      alphaTest: 0.5,
    }),
  );
  valance.position.set(0, -0.057, 0.631);
  valance.rotation.x = -0.5;
  valance.castShadow = true;
  awning.add(valance);
  // arched windows with frames and shutters
  const archedWindow = (
    f: Object3D,
    x: number,
    yb: number,
    w: number,
    h: number,
  ) => {
    const pane = new Mesh(new PlaneGeometry(w, h), mats.window);
    pane.position.set(x, yb + h / 2, 0.006);
    f.add(pane);
    const arch = new Mesh(
      new CircleGeometry(w / 2, 18, 0, Math.PI),
      mats.window,
    );
    arch.position.set(x, yb + h, 0.006);
    f.add(arch);
    rounded(f, mats.cream, [w + 0.1, 0.035, 0.07], [x, yb - 0.02, 0.03], 0.01);
    rounded(
      f,
      mats.cream,
      [0.035, h, 0.04],
      [x - w / 2 - 0.017, yb + h / 2, 0.018],
      0.01,
    );
    rounded(
      f,
      mats.cream,
      [0.035, h, 0.04],
      [x + w / 2 + 0.017, yb + h / 2, 0.018],
      0.01,
    );
    const ring = new Mesh(
      new TorusGeometry(w / 2 + 0.017, 0.019, 6, 18, Math.PI),
      mats.cream,
    );
    ring.position.set(x, yb + h, 0.018);
    f.add(ring);
    rounded(
      f,
      mats.espresso,
      [0.016, h + w / 2 - 0.02, 0.02],
      [x, yb + (h + w / 2) / 2, 0.012],
      0.006,
    );
    rounded(
      f,
      mats.espresso,
      [w, 0.016, 0.02],
      [x, yb + h * 0.55, 0.012],
      0.006,
    );
    for (const side of [-1, 1]) {
      rounded(
        f,
        mats.shutter,
        [w * 0.48, h + w * 0.42, 0.025],
        [x + side * (w * 0.74 + 0.04), yb + (h + w * 0.42) / 2 - 0.02, 0.02],
        0.008,
      );
    }
  };
  const frontWall = wallFace(shop, [0, 0, front], 0);
  for (const x of [-1.12, -0.37, 0.38, 1.13]) {
    archedWindow(frontWall, x, upperY + 0.2, 0.3, 0.38);
  }
  const sideWall = wallFace(shop, [width / 2, 0, 0], Math.PI / 2);
  for (const x of [-0.45, 0.4]) {
    archedWindow(sideWall, x, upperY + 0.2, 0.3, 0.38);
  }
  archedWindow(sideWall, -0.05, base + 0.32, 0.32, 0.4);
  // wood-fired oven chimney
  block(shop, mats.brick, [0.3, 0.62, 0.3], [1.05, roof + 0.31, -0.45]);
  rounded(
    shop,
    mats.concrete,
    [0.38, 0.05, 0.38],
    [1.05, roof + 0.645, -0.45],
    0.012,
  );
  // rooftop emblem: plate, fork and knife, backlit
  const emblem = new Group();
  emblem.position.set(-0.72, roof + 0.6, front - 0.28);
  shop.add(emblem);
  for (const x of [-0.17, 0.17]) {
    cylinder(
      emblem,
      mats.bronzeDark,
      [0.014, 0.014, 0.5],
      [x, -0.37, -0.03],
      8,
    );
  }
  const halo = new Mesh(new TorusGeometry(0.3, 0.018, 8, 48), mats.halo);
  halo.position.z = -0.035;
  emblem.add(halo);
  const plate = cylinder(emblem, mats.cream, [0.25, 0.25, 0.03], [0, 0, 0], 40);
  plate.rotation.x = Math.PI / 2;
  const plateRim = new Mesh(new TorusGeometry(0.18, 0.012, 6, 40), mats.white);
  plateRim.position.z = 0.016;
  emblem.add(plateRim);
  rounded(emblem, mats.chrome, [0.035, 0.26, 0.022], [-0.38, -0.08, 0], 0.012);
  rounded(emblem, mats.chrome, [0.075, 0.03, 0.022], [-0.38, 0.065, 0], 0.008);
  for (const x of [-0.026, 0, 0.026]) {
    rounded(
      emblem,
      mats.chrome,
      [0.013, 0.13, 0.022],
      [-0.38 + x, 0.14, 0],
      0.005,
    );
  }
  rounded(emblem, mats.chrome, [0.035, 0.16, 0.022], [0.38, -0.13, 0], 0.012);
  rounded(emblem, mats.chrome, [0.058, 0.25, 0.016], [0.385, 0.08, 0], 0.02);
  /** A sagging cable with `count` - 1 bulbs. */
  const festoon = (from: Vec3, to: Vec3, count: number, sag: number) => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const middle = a.clone().lerp(b, 0.5);
    middle.y -= sag;
    const curve = new QuadraticBezierCurve3(a, middle, b);
    shop.add(new Mesh(new TubeGeometry(curve, 18, 0.005, 4, false), mats.dark));
    for (let k = 1; k < count; k++) {
      const { x, y, z } = curve.getPoint(k / count);
      const bulb = sphere(shop, mats.bulb, 0.022, [x, y - 0.024, z], 8, 6);
      bulb.castShadow = false;
    }
  };

  // terrace: deck, bistro tables, diners, candles, festoon lights
  const terraceY = 0.03;
  block(shop, mats.deck, [2.1, 0.04, 1.3], [-0.72, 0.02, 1.8]);
  const bistroTable = (
    x: number,
    z: number,
    guests: readonly [string, string?],
  ) => {
    cylinder(shop, mats.cream, [0.12, 0.12, 0.02], [x, terraceY + 0.26, z], 18);
    cylinder(
      shop,
      mats.black,
      [0.012, 0.012, 0.25],
      [x, terraceY + 0.13, z],
      6,
    );
    cylinder(
      shop,
      mats.black,
      [0.07, 0.07, 0.012],
      [x, terraceY + 0.006, z],
      12,
    );
    const candle = cylinder(
      shop,
      mats.candle,
      [0.012, 0.012, 0.035],
      [x + 0.03, terraceY + 0.288, z - 0.02],
      6,
    );
    candle.castShadow = false;
    for (const [side, guest] of [
      [-1, guests[0]],
      [1, guests[1]],
    ] as const) {
      const cx = x + side * 0.2;
      rounded(
        shop,
        mats.black,
        [0.11, 0.016, 0.11],
        [cx, terraceY + 0.16, z],
        0.005,
      );
      rounded(
        shop,
        mats.black,
        [0.016, 0.15, 0.11],
        [cx + side * 0.055, terraceY + 0.235, z],
        0.005,
      );
      cylinder(
        shop,
        mats.black,
        [0.006, 0.006, 0.16],
        [cx, terraceY + 0.08, z],
        4,
      );
      if (guest) {
        person(shop, [cx, terraceY + 0.04, z], guest, {
          seated: true,
          ry: (-side * Math.PI) / 2,
        });
      }
    }
  };
  bistroTable(-1.15, 1.55, ["#4E6A7A", "#B69B72"]);
  bistroTable(-0.3, 1.55, ["#9C4F3D"]);
  bistroTable(-0.75, 2.12, ["#34404B", "#D2C3A2"]);
  for (const [k, x] of [-1.45, -0.45].entries()) {
    rounded(shop, mats.espresso, [0.62, 0.14, 0.14], [x, 0.07, 2.46], 0.02);
    shrub(shop, [x - 0.15, 0.17, 2.46], 0.1, k);
    shrub(shop, [x + 0.15, 0.17, 2.46], 0.11, k + 1);
  }
  for (const x of [-1.72, 0.28]) {
    cylinder(shop, mats.black, [0.012, 0.014, 0.92], [x, 0.46, 2.36], 6);
  }
  festoon([-1.72, 0.9, 2.36], [0.28, 0.9, 2.36], 9, 0.12);
  festoon([-1.45, 0.8, 1.47], [-1.72, 0.9, 2.36], 6, 0.08);
  festoon([0.22, 0.8, 1.47], [0.28, 0.9, 2.36], 6, 0.08);
  const waiter = person(shop, [0.6, terraceY, 1.3], "#F2F0EA", {
    pants: "#1E2124",
  });
  cylinder(
    waiter.group,
    mats.chrome,
    [0.07, 0.07, 0.01],
    [0.07, 0.34, 0.08],
    14,
  );
  sphere(waiter.group, mats.cream, 0.026, [0.07, 0.36, 0.08], 8, 6);
  const round = new CatmullRomCurve3(
    (
      [
        [0.62, 1.27],
        [-0.35, 1.24],
        [-1.6, 1.3],
        [-1.58, 1.86],
        [-0.75, 1.84],
        [0.1, 1.86],
        [0.55, 1.6],
      ] as const
    ).map(([x, z]) => new Vector3(x, terraceY, z)),
    true,
  );
  // delivery scooter at the curb
  const scooter = new Group();
  scooter.position.set(1.65, 0.02, 3.48);
  shop.add(scooter);
  const red = carPaint("#B8432F");
  rounded(scooter, red, [0.36, 0.09, 0.12], [0, 0.13, 0], 0.04);
  rounded(scooter, red, [0.09, 0.22, 0.11], [0.15, 0.25, 0], 0.035);
  rounded(scooter, mats.black, [0.16, 0.04, 0.1], [-0.06, 0.21, 0], 0.02);
  rounded(scooter, mats.black, [0.022, 0.022, 0.22], [0.18, 0.39, 0], 0.008);
  cylinder(scooter, mats.black, [0.01, 0.01, 0.14], [0.17, 0.32, 0], 6);
  for (const x of [-0.15, 0.15]) {
    const w = new Mesh(new TorusGeometry(0.052, 0.022, 8, 16), mats.tire);
    w.position.set(x, 0.074, 0);
    w.castShadow = true;
    scooter.add(w);
  }
  rounded(
    scooter,
    carPaint("#D9452B"),
    [0.17, 0.15, 0.17],
    [-0.17, 0.32, 0],
    0.02,
  );
  const rider = person(scooter, [-0.03, 0.08, 0], "#C9442F", {
    seated: true,
    ry: Math.PI / 2,
    hat: "helmet",
  });
  for (const a of rider.arms) {
    a.rotation.x = -1.2;
  }
  const headlight = rounded(
    scooter,
    mats.headlight,
    [0.02, 0.03, 0.05],
    [0.2, 0.3, 0],
    0.01,
  );
  headlight.castShadow = false;
  const headGlow = glow("#FFE6C0", 0.22, 0.45);
  headGlow.position.set(0.22, 0.3, 0);
  scooter.add(headGlow);
  const mast = antenna(shop, [-1.25, roof, -0.55]);
  const run = cornerRun(shop, -width / 2 - 0.06, front + 0.08, roof);
  const heading = new Vector3();
  let rideStart = -99;
  return {
    group: shop,
    antenna: mast,
    run,
    door: new Vector3(doorX, 0.45, front + 0.3),
    light: "#FFC98F",
    lightStrength: 1,
    chimneys: [{ position: [1.05, roof + 0.7, -0.45], every: 0.3 }],
    exit: null,
    rigid: [scooter],
    posed: [waiter.group, chef.group],
    onSale(time: number) {
      if (time - rideStart > 4.4) rideStart = time;
    },
    reset() {
      rideStart = -99;
    },
    animate(time: number, still: boolean) {
      if (!still) {
        const d = (((time * 0.075) % 1) + 1) % 1;
        round.getPointAt(d, waiter.group.position);
        round.getTangentAt(d, heading);
        waiter.group.rotation.y = Math.atan2(heading.x, heading.z);
        const phase = time * 8.5;
        waiter.legs[0].rotation.x = Math.sin(phase) * 0.45;
        waiter.legs[1].rotation.x = -Math.sin(phase) * 0.45;
        waiter.arms[0].rotation.x = Math.sin(phase) * 0.35;
        waiter.group.position.y = terraceY + Math.abs(Math.sin(phase)) * 0.012;
      }
      waiter.arms[1].rotation.x = -1.35;
      chef.arms[0].rotation.x = -0.9 + Math.sin(time * 6) * 0.25;
      chef.arms[1].rotation.x = -0.7 + Math.sin(time * 5 + 1) * 0.2;
      const u = (time - rideStart) / 4.2;
      if (u >= 0 && u < 1 && !still) {
        if (u < 0.4) {
          scooter.position.x = 1.65 + inCubic(u / 0.4) * 2.45;
          scooter.scale.setScalar(visibleScale(1 - smooth((u - 0.3) / 0.1)));
        } else if (u < 0.55) {
          scooter.scale.setScalar(0.001);
          scooter.position.x = -3.95;
        } else {
          scooter.position.x = -3.95 + outCubic((u - 0.55) / 0.45) * 5.6;
          scooter.scale.setScalar(visibleScale(smooth((u - 0.55) / 0.08)));
        }
      } else {
        scooter.position.x = 1.65;
        scooter.scale.setScalar(1);
      }
    },
  };
}
